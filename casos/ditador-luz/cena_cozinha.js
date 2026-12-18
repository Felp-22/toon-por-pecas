/* Cozinha comunal à noite.
   P8 (15,03–16,30): por cima do ombro do "você" (borrado, à direita), ~1,5 m, lente ~28 mm, push lento; vizinho gesticula.
   P9 (16,30–18,33): vizinho em plano próximo, câmera na altura da mesa, lente ~50 mm, pão borrado em primeiro plano, push lento. */
import * as THREE from 'three';
import * as T from './texturas.js';
import { recorte } from './recortes.js';
import { lente, suave, bocaNarracao } from './luz.js';

const VIZINHO = { seed: 41, pele: '#efc29b', cabelo: 'curto', corCabelo: '#6a625a', roupa: 'sueter', humor: 'brava', velho: true, iris: '#5a7a3a', corSobrancelha: '#4a4038', sentado: true };
const VOCE = { seed: 7, pele: '#eebd96', cabelo: 'gorro', corCabelo: '#7b5a35', roupa: 'jaqueta', corRoupa: '#3f4d3a', costas: true, sentado: true };

let cache = null;
function montarCozinha() {
  if (cache) return cache;
  const scene = new THREE.Scene(); scene.background = new THREE.Color('#050403');
  const caixa = (w, h, d, mat, x, y, z, pai = scene) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat); m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; pai.add(m); return m; };
  /* piso */
  const piso = new THREE.Mesh(new THREE.PlaneGeometry(6, 6), T.material(T.repetir(T.ladrilhoOctogonal(11), 4, 4)));
  piso.rotation.x = -Math.PI / 2; piso.position.set(0, 0, 0.5); piso.receiveShadow = true; scene.add(piso);
  /* paredes: barra verde descascada embaixo, reboco claro manchado em cima */
  const verde = T.material(T.repetir(T.barraPintada(9, '#1d3125', '#9a8a62'), 2, 0.6), { roughness: 0.6 });
  const claro = T.material(T.repetir(T.rebocoClaro(7, '#b3a88e'), 2, 1));
  const parede = (larg, x, z, ry) => { const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; scene.add(g);
    caixa(larg, 1.22, 0.1, verde, 0, 0.61, 0, g); caixa(larg, 1.7, 0.1, claro, 0, 1.22 + 0.85, 0, g); return g; };
  const fundo = parede(5.2, 0, -2.25, 0); parede(5.5, -2.6, 0.5, Math.PI / 2); parede(5.5, 2.6, 0.5, -Math.PI / 2);
  caixa(5.2, 0.1, 5.6, new THREE.MeshStandardMaterial({ color: '#6b6355', roughness: 1 }), 0, 2.95, 0.5);
  /* janela no fundo à esquerda: vidro escuro, caixilho branco gasto, poste aceso lá fora */
  const jan = new THREE.Group(); jan.position.set(-1.05, 0, -2.18); scene.add(jan);
  const noite = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 1.55), new THREE.MeshStandardMaterial({ color: '#0b1220', roughness: 0.08, metalness: 0.5, emissive: '#0a1426', emissiveIntensity: 0.6 })); noite.position.set(0, 1.95, 0.02); jan.add(noite);
  const branco = new THREE.MeshStandardMaterial({ color: '#d8d0bf', roughness: 0.7 });
  for (const x of [-0.75, 0, 0.75]) caixa(0.07, 1.6, 0.08, branco, x, 1.95, 0.05, jan);
  for (const y of [1.17, 1.72, 2.25, 2.73]) caixa(1.57, 0.07, 0.08, branco, 0, y, 0.05, jan);
  caixa(1.75, 0.05, 0.22, branco, 0, 1.16, 0.1, jan);
  const posteFora = new THREE.Mesh(new THREE.SphereGeometry(0.035, 10, 8), new THREE.MeshBasicMaterial({ color: new THREE.Color('#ffe3b0').multiplyScalar(14) })); posteFora.position.set(-0.42, 2.18, 0.03); jan.add(posteFora);
  const vela = new THREE.MeshStandardMaterial({ color: '#e8dfca', roughness: 0.6 });
  for (const x of [-0.38, -0.05, 0.28]) { const v = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.13, 14), vela); v.position.set(x, 1.25, 0.12); v.castShadow = true; jan.add(v); }
  /* armários altos brancos */
  caixa(1.2, 0.7, 0.4, branco, -1.9, 2.55, -1.95); caixa(1.0, 0.7, 0.4, branco, 1.3, 2.55, -1.95);
  /* fogão branco lascado com chaleira */
  const fogaoMat = T.material(T.repetir(T.barraPintada(21, '#d8d3c6', '#2a221c'), 0.6, 0.6), { roughness: 0.45 });
  caixa(0.75, 0.86, 0.62, fogaoMat, 1.75, 0.43, -1.85);
  caixa(0.77, 0.04, 0.64, new THREE.MeshStandardMaterial({ color: '#1b1d22', roughness: 0.4 }), 1.75, 0.88, -1.85);
  caixa(0.5, 0.3, 0.02, new THREE.MeshStandardMaterial({ color: '#101012', roughness: 0.3, metalness: 0.4 }), 1.75, 0.5, -1.53);
  const chal = new THREE.Mesh(new THREE.SphereGeometry(0.12, 20, 14), new THREE.MeshStandardMaterial({ color: '#2a2c30', roughness: 0.25, metalness: 0.8 })); chal.scale.y = 0.85; chal.position.set(1.62, 1.0, -1.9); chal.castShadow = true; scene.add(chal);
  const lata = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.2, 20), fogaoMat); lata.position.set(1.95, 1.0, -1.95); scene.add(lata);
  /* mesa com toalha xadrez */
  const toalha = T.material(T.repetir(T.xadrez(13), 2.2, 1.6), { roughness: 0.85 });
  const madeira = T.material(T.madeira(23, [50, 30, 18]));
  caixa(1.16, 0.04, 0.86, toalha, 0, 0.76, -0.3); caixa(1.18, 0.16, 0.88, toalha, 0, 0.67, -0.3);
  for (const [x, z] of [[-0.52, -0.68], [0.52, -0.68], [-0.52, 0.08], [0.52, 0.08]]) caixa(0.06, 0.6, 0.06, madeira, x, 0.3, z);
  /* coisas na mesa */
  const garrafa = new THREE.Group(); garrafa.position.set(-0.12, 0.78, -0.12); scene.add(garrafa);
  const gm = new THREE.MeshStandardMaterial({ color: '#3c4a40', roughness: 0.15, metalness: 0.2 });
  const g1 = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.055, 0.24, 20), gm); g1.position.y = 0.12; g1.castShadow = true; garrafa.add(g1);
  const g2 = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.045, 0.1, 16), gm); g2.position.y = 0.29; garrafa.add(g2);
  const caneca = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.09, 18), new THREE.MeshStandardMaterial({ color: '#2a2b30', roughness: 0.4 })); caneca.position.set(-0.36, 0.83, -0.2); caneca.castShadow = true; scene.add(caneca);
  const pratoMat = new THREE.MeshStandardMaterial({ color: '#e6e0d2', roughness: 0.35 });
  for (const [x, z] of [[0.18, -0.42], [0.3, 0.0]]) { const p = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.1, 0.015, 28), pratoMat); p.position.set(x, 0.786, z); p.castShadow = p.receiveShadow = true; scene.add(p); }
  const pao = new THREE.Mesh(new THREE.SphereGeometry(0.15, 24, 16), new THREE.MeshStandardMaterial({ color: '#9b5a22', roughness: 0.7 })); pao.scale.set(1.25, 0.45, 0.8); pao.position.set(0.42, 0.83, -0.28); pao.castShadow = true; scene.add(pao);
  /* luz: plafon no teto, quente, com sombra; janela fria fraca; um rebote baixo */
  const plafon = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.32, 0.06, 32), new THREE.MeshBasicMaterial({ color: new THREE.Color('#ffe7bf').multiplyScalar(5) })); plafon.position.set(0.15, 2.89, -0.25); scene.add(plafon);
  const spot = new THREE.SpotLight('#ffd49a', 7, 9, 1.25, 0.85, 1.4); spot.position.set(0.15, 2.85, -0.25); spot.target.position.set(0.1, 0, -0.3); spot.castShadow = true; spot.shadow.mapSize.set(2048, 2048); spot.shadow.radius = 5; spot.shadow.bias = -0.0008; spot.shadow.normalBias = 0.03; scene.add(spot, spot.target);
  const enche = new THREE.PointLight('#ffcf98', 3, 7, 1.8); enche.position.set(0.15, 2.4, 0.6);
  const nuca = new THREE.PointLight('#ffd2a0', 1.6, 2.2, 2); nuca.position.set(0.3, 2.3, 1.3); scene.add(nuca); scene.add(enche);
  const fria = new THREE.PointLight('#7d97d8', 1.2, 4, 2); fria.position.set(-1.05, 1.9, -1.7); scene.add(fria);
  scene.add(new THREE.HemisphereLight('#4a4238', '#1c140c', 0.5));
  /* personagens */
  const viz = recorte(VIZINHO, { altura: 1.7, corte: 0.66, res: 2.2, largura: 900 });
  viz.mesh.position.set(-0.02, 0.5, -0.86); viz.mesh.receiveShadow = false; scene.add(viz.mesh);
  const voce = recorte(VOCE, { altura: 1.7, corte: 0.66, res: 1.4, desfoque: 9 });
  voce.mesh.position.set(0.62, 0.3, 1.55); voce.mesh.rotation.y = -0.35; scene.add(voce.mesh);
  /* pão em primeiro plano do P9: recorte pintado e borrado (profundidade de campo) */
  const paoFrente = recorte({ desenho: (c) => { const g = c.createRadialGradient(250, 470, 20, 250, 520, 260); g.addColorStop(0, '#d88a3a'); g.addColorStop(0.6, '#a85e22'); g.addColorStop(1, '#5a2c10'); c.fillStyle = g; c.beginPath(); c.ellipse(250, 560, 240, 120, 0, 0, Math.PI * 2); c.fill(); c.fillStyle = 'rgba(40,18,6,0.8)'; c.beginPath(); c.ellipse(250, 640, 240, 50, 0, 0, Math.PI); c.fill(); } }, { altura: 0.35, res: 1, desfoque: 22, sombra: false });
  paoFrente.mesh.visible = false; scene.add(paoFrente.mesh);
  cache = { scene, viz, voce, paoFrente, garrafa };
  return cache;
}

function animarVizinho(viz, t, gesto) {
  const boca = bocaNarracao(t, 15.0, 18.6);
  const piscar = ((t % 3.1) > 2.95) ? 1 : 0;
  const braco = gesto ? [0.14, -0.35, 1.32 + Math.sin(t * 2.2) * 0.12, 0.25 + Math.sin(t * 2.2 + 1) * 0.1] : [0.14, -0.35, 0.14, -0.35];
  viz.redesenhar({ boca, piscar, olhar: gesto ? 0.35 : 0.1, braco });
}

export const cozinhaOmbro = {
  ini: 15.03, fim: 16.3,
  montar() {
    const c = montarCozinha();
    const camera = new THREE.PerspectiveCamera(lente(28), 9 / 16, 0.05, 50);
    return {
      scene: c.scene, camera, ao: 0.8, aoRaio: 0.35, bloom: { forca: 0.55, raio: 0.5, limiar: 1.3 }, vinheta: 0.55,
      mover(cam, tl, t) {
        c.voce.mesh.visible = true; c.paoFrente.mesh.visible = false; c.garrafa.visible = true; animarVizinho(c.viz, t, true);
        const u = tl / 1.27; /* original: zoom constante ~+9,8%/s, sem frear */
        cam.position.set(0.5, 1.78 - u * 0.06, 2.55 - u * 0.32); cam.lookAt(-0.08, 1.05, -0.8);
      },
    };
  },
};

export const cozinhaProximo = {
  ini: 16.3, fim: 18.33,
  montar() {
    const c = montarCozinha();
    const camera = new THREE.PerspectiveCamera(lente(50), 9 / 16, 0.05, 50);
    return {
      scene: c.scene, camera, ao: false, bloom: { forca: 0.8, raio: 0.6, limiar: 1.15 }, vinheta: 0.5,
      mover(cam, tl, t) {
        c.voce.mesh.visible = false; c.paoFrente.mesh.visible = true; c.garrafa.visible = false; animarVizinho(c.viz, t, false);
        const u = tl / 2.03; /* original: zoom constante ~+9,3%/s */
        cam.position.set(0.04, 1.02, 1.05 - u * 0.24); cam.lookAt(0.0, 1.17, -0.86);
        c.paoFrente.mesh.position.set(-0.11, 0.8, 0.45); c.paoFrente.mesh.lookAt(cam.position.x, 0.86, cam.position.z);
      },
    };
  },
};

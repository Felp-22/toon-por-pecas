/* Apartamento comunal: corredor (P4, P34), cozinha (P5, P8, P9, P23, P24, P26, P27) e retratos (P6, P7, P25, P37).
   Todas as câmeras usam o avanço medido no original (camMedida via plano()). */
import * as THREE from 'three';
import * as T from './texturas.js';
import { recorte, bracoAte } from './recortes.js';
import { plano, bocaNarracao, suave } from './luz.js';
import * as E from './elenco.js';
import { retrato, cadeiraGeo } from './cena_salao.js';

const caixaEm = (scene) => (w, h, d, mat, x, y, z, pai = scene) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat); m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; pai.add(m); return m; };
const emissor = (cor, k) => new THREE.MeshBasicMaterial({ color: new THREE.Color(cor).multiplyScalar(k) });
const piscar = (t, f = 0) => ((t + f) % 3.1) > 2.96 ? 1 : 0;

/* ================= COZINHA ================= */
let K = null;
function montarCozinha() {
  if (K) return K;
  const scene = new THREE.Scene(); scene.background = new THREE.Color('#050403');
  const caixa = caixaEm(scene), TETO = 3.7;
  const piso = new THREE.Mesh(new THREE.PlaneGeometry(6, 6), T.material(T.repetir(T.ladrilhoOctogonal(11), 4, 4)));
  piso.rotation.x = -Math.PI / 2; piso.position.set(0, 0, 0.5); piso.receiveShadow = true; scene.add(piso);
  /* paredes: barra verde descascada embaixo, reboco claro manchado até o teto alto */
  const verde = T.material(T.repetir(T.barraPintada(9, '#1d3125', '#9a8a62'), 2, 0.6), { roughness: 0.6 });
  const claro = T.material(T.repetir(T.rebocoClaro(7, '#b3a88e'), 2, 1.4));
  const parede = (larg, x, z, ry) => { const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; scene.add(g);
    caixa(larg, 1.22, 0.1, verde, 0, 0.61, 0, g); caixa(larg, TETO - 1.22, 0.1, claro, 0, 1.22 + (TETO - 1.22) / 2, 0, g); return g; };
  parede(5.2, 0, -2.25, 0); parede(5.6, -2.6, 0.5, Math.PI / 2); parede(5.6, 2.6, 0.5, -Math.PI / 2); parede(5.2, 0, 3.25, Math.PI);
  caixa(5.2, 0.1, 5.6, new THREE.MeshStandardMaterial({ color: '#6b6355', roughness: 1 }), 0, TETO, 0.5);
  /* janela no fundo à esquerda */
  const jan = new THREE.Group(); jan.position.set(-1.05, 0, -2.18); scene.add(jan);
  const noite = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 1.55), new THREE.MeshStandardMaterial({ color: '#0b1220', roughness: 0.08, metalness: 0.5, emissive: '#0a1426', emissiveIntensity: 0.6 })); noite.position.set(0, 1.95, 0.02); jan.add(noite);
  const branco = new THREE.MeshStandardMaterial({ color: '#d8d0bf', roughness: 0.7 });
  for (const x of [-0.75, 0, 0.75]) caixa(0.07, 1.6, 0.08, branco, x, 1.95, 0.05, jan);
  for (const y of [1.17, 1.72, 2.25, 2.73]) caixa(1.57, 0.07, 0.08, branco, 0, y, 0.05, jan);
  caixa(1.75, 0.05, 0.22, branco, 0, 1.16, 0.1, jan);
  const posteFora = new THREE.Mesh(new THREE.SphereGeometry(0.035, 10, 8), emissor('#ffe3b0', 14)); posteFora.position.set(-0.42, 2.18, 0.03); jan.add(posteFora);
  /* armários, fogão, chaleira */
  caixa(1.0, 0.7, 0.4, branco, 1.3, 2.55, -1.95);
  const fogaoMat = T.material(T.repetir(T.barraPintada(21, '#d8d3c6', '#2a221c'), 0.6, 0.6), { roughness: 0.45 });
  caixa(0.75, 0.86, 0.62, fogaoMat, 1.75, 0.43, -1.85); caixa(0.77, 0.04, 0.64, new THREE.MeshStandardMaterial({ color: '#1b1d22', roughness: 0.4 }), 1.75, 0.88, -1.85);
  const chal = new THREE.Mesh(new THREE.SphereGeometry(0.12, 20, 14), new THREE.MeshStandardMaterial({ color: '#2a2c30', roughness: 0.25, metalness: 0.8 })); chal.scale.y = 0.85; chal.position.set(1.62, 1.0, -1.9); chal.castShadow = true; scene.add(chal);
  /* segunda mesinha encostada na parede direita (outra família) */
  const madeira = T.material(T.madeira(23, [50, 30, 18]));
  caixa(0.7, 0.04, 1.0, madeira, 2.15, 0.76, 0.6); for (const [x, z] of [[1.85, 0.15], [2.45, 0.15], [1.85, 1.05], [2.45, 1.05]]) caixa(0.05, 0.74, 0.05, madeira, x, 0.37, z);
  /* varal no alto com lençóis escuros e um varal menor com roupinhas claras junto da janela */
  const fio = new THREE.MeshStandardMaterial({ color: '#2a2620', roughness: 0.8 });
  for (const z of [-0.4, 0.7]) caixa(5.2, 0.012, 0.012, fio, 0, 3.32, z);
  const panoEsc = new THREE.MeshStandardMaterial({ color: '#1e1c1c', roughness: 1, side: THREE.DoubleSide });
  for (const [x, z, w, h] of [[-1.8, -0.4, 0.5, 0.75], [-1.0, -0.4, 0.42, 0.6], [0.9, -0.4, 0.5, 0.7], [1.8, 0.7, 0.45, 0.6], [-0.3, 0.7, 0.5, 0.65], [0.4, -0.4, 0.3, 0.45]]) {
    const p = new THREE.Mesh(new THREE.PlaneGeometry(w, h), panoEsc); p.position.set(x, 3.32 - h / 2, z); p.castShadow = true; scene.add(p); }
  caixa(1.8, 0.01, 0.01, fio, -1.05, 2.92, -1.95);
  const panoClaro = new THREE.MeshStandardMaterial({ color: '#e4ddcc', roughness: 1, side: THREE.DoubleSide });
  for (let i = 0; i < 6; i++) { const p = new THREE.Mesh(new THREE.PlaneGeometry(0.16, 0.24 + (i % 2) * 0.08), panoClaro); p.position.set(-1.8 + i * 0.3, 2.78 - (i % 2) * 0.04, -1.94); scene.add(p); }
  /* retratinho na parede esquerda */
  const rp = new THREE.Mesh(new THREE.PlaneGeometry(0.34, 0.45), new THREE.MeshStandardMaterial({ map: retrato(), roughness: 0.6 })); rp.position.set(-2.53, 1.9, 1.4); rp.rotation.y = Math.PI / 2; scene.add(rp);
  caixa(0.03, 0.52, 0.42, new THREE.MeshStandardMaterial({ color: '#8a6a2a', roughness: 0.5, metalness: 0.4 }), -2.55, 1.9, 1.4);
  /* mesa com toalha xadrez */
  const toalha = T.material(T.repetir(T.xadrez(13), 2.2, 1.6), { roughness: 0.85 });
  caixa(1.16, 0.04, 0.86, toalha, 0, 0.76, -0.3); caixa(1.18, 0.16, 0.88, toalha, 0, 0.67, -0.3);
  for (const [x, z] of [[-0.52, -0.68], [0.52, -0.68], [-0.52, 0.08], [0.52, 0.08]]) caixa(0.06, 0.6, 0.06, madeira, x, 0.3, z);
  const cad = new THREE.Mesh(cadeiraGeo(), madeira); cad.position.set(0.05, 0, -1.1); cad.rotation.y = Math.PI; cad.castShadow = true; scene.add(cad);
  const garrafa = new THREE.Group(); garrafa.position.set(-0.4, 0.78, -0.3); scene.add(garrafa);
  const gm = new THREE.MeshStandardMaterial({ color: '#3c4a40', roughness: 0.15, metalness: 0.2 });
  const g1 = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.055, 0.24, 20), gm); g1.position.y = 0.12; g1.castShadow = true; garrafa.add(g1);
  const g2 = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.045, 0.1, 16), gm); g2.position.y = 0.29; garrafa.add(g2);
  const pratoMat = new THREE.MeshStandardMaterial({ color: '#e6e0d2', roughness: 0.35 });
  /* rodada 4: o jantar servido. Prato com tigela de sopa vermelha (borsch) e creme para o vizinho e para você;
     batatas e pão fatiado no meio; um prato com batatas para a terceira família */
  const tigelaGeo = new THREE.LatheGeometry([[0.0, 0], [0.055, 0], [0.085, 0.02], [0.1, 0.06], [0.096, 0.064]].map(([x, y]) => new THREE.Vector2(x, y)), 28);
  const tigelaMat = new THREE.MeshStandardMaterial({ color: '#e9e2d0', roughness: 0.35, side: THREE.DoubleSide });
  const sopaMat = new THREE.MeshStandardMaterial({ color: '#9c2a22', roughness: 0.25 }), cremeMat = new THREE.MeshStandardMaterial({ color: '#f4efe2', roughness: 0.5 });
  const batataMat = new THREE.MeshStandardMaterial({ color: '#d9b25a', roughness: 0.6 });
  const prato = (x, z, sopa) => { const p = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.1, 0.015, 28), pratoMat); p.position.set(x, 0.786, z); p.castShadow = p.receiveShadow = true; scene.add(p);
    if (sopa) { const tg = new THREE.Mesh(tigelaGeo, tigelaMat); tg.position.set(x, 0.794, z); tg.castShadow = true; scene.add(tg);
      const sp = new THREE.Mesh(new THREE.CircleGeometry(0.088, 28), sopaMat); sp.rotation.x = -Math.PI / 2; sp.position.set(x, 0.846, z); scene.add(sp);
      const cr = new THREE.Mesh(new THREE.SphereGeometry(0.025, 12, 8), cremeMat); cr.scale.y = 0.35; cr.position.set(x + 0.02, 0.848, z - 0.01); scene.add(cr); }
    else for (const [dx, dz] of [[-0.04, 0.02], [0.04, -0.01], [0.0, -0.05]]) { const b = new THREE.Mesh(new THREE.SphereGeometry(0.035, 12, 10), batataMat); b.scale.y = 0.8; b.position.set(x + dx, 0.81, z + dz); b.castShadow = true; scene.add(b); } };
  prato(-0.02, -0.52, true); prato(0.05, -0.04, true); prato(0.38, -0.3, false);
  /* pão no meio da mesa, já cortado */
  const pao = new THREE.Mesh(new THREE.SphereGeometry(0.12, 24, 16), new THREE.MeshStandardMaterial({ color: '#9b5a22', roughness: 0.7 })); pao.scale.set(1.25, 0.5, 0.8); pao.position.set(-0.32, 0.81, 0.0); pao.castShadow = true; scene.add(pao);
  const miolo = new THREE.MeshStandardMaterial({ color: '#e8d2a2', roughness: 0.8 });
  for (let i = 0; i < 2; i++) { const f = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.018, 18), miolo); f.rotation.z = 1.2; f.position.set(-0.13 + i * 0.03, 0.81, 0.02 + i * 0.01); f.castShadow = true; scene.add(f); }
  /* luz: pendente no meio do cômodo (fio, cúpula, lâmpada) com sombra; janela fria fraca */
  caixa(0.01, TETO - 2.55, 0.01, fio, 0.12, (TETO + 2.55) / 2, -0.3);
  const cupula = new THREE.Mesh(new THREE.ConeGeometry(0.26, 0.18, 24, 1, true), new THREE.MeshStandardMaterial({ color: '#d9d3c3', roughness: 0.5, side: THREE.DoubleSide })); cupula.position.set(0.12, 2.5, -0.3); scene.add(cupula);
  const bulbo = new THREE.Mesh(new THREE.SphereGeometry(0.06, 12, 8), emissor('#ffe7bf', 6)); bulbo.position.set(0.12, 2.42, -0.3); scene.add(bulbo);
  const spot = new THREE.SpotLight('#ffd49a', 9, 10, 1.3, 0.85, 1.4); spot.position.set(0.12, 2.4, -0.3); spot.target.position.set(0.1, 0, -0.3); spot.castShadow = true; spot.shadow.mapSize.set(2048, 2048); spot.shadow.radius = 5; spot.shadow.bias = -0.0008; spot.shadow.normalBias = 0.03; scene.add(spot, spot.target);
  const teto = new THREE.PointLight('#ffcf98', 4, 6, 1.6); teto.position.set(0.12, 2.75, -0.3); scene.add(teto);
  const enche = new THREE.PointLight('#ffcf98', 2.5, 7, 1.8); enche.position.set(0.15, 2.2, 1.2); scene.add(enche);
  const fria = new THREE.PointLight('#7d97d8', 1.2, 4, 2); fria.position.set(-1.05, 1.9, -1.7); scene.add(fria);
  scene.add(new THREE.HemisphereLight('#4a4238', '#1c140c', 0.55));
  /* gente: vizinho e você à mesa; as outras famílias em volta (todas diferentes) */
  const viz = recorte({ ...E.VIZINHO, sentado: true }, { altura: 1.7, corte: 0.66, res: 2.0, largura: 900 });
  viz.mesh.position.set(-0.02, 0.5, -0.86); viz.mesh.receiveShadow = false; scene.add(viz.mesh);
  const voceCostas = recorte({ ...E.VOCE, costas: true, sentado: true }, { altura: 1.7, corte: 0.66, res: 1.4, desfoque: 9 });
  voceCostas.mesh.position.set(0.62, 0.3, 1.55); voceCostas.mesh.rotation.y = -0.35; scene.add(voceCostas.mesh);
  /* de costas para a lampada: luz propria leve para nao virar mancha preta no celular */
  voceCostas.mesh.material.emissive = new THREE.Color(0xffffff); voceCostas.mesh.material.emissiveMap = voceCostas.mesh.material.map; voceCostas.mesh.material.emissiveIntensity = 0.45; voceCostas.mesh.material.needsUpdate = true;
  /* você do outro lado da mesa, de frente (P26 e plano geral) */
  const voceFrente = recorte({ ...E.VOCE, sentado: true }, { altura: 1.7, corte: 0.66, res: 2.0, largura: 900 });
  voceFrente.mesh.position.set(0.05, 0.5, 0.55); voceFrente.mesh.rotation.y = Math.PI; scene.add(voceFrente.mesh);
  const voceGeral = recorte({ ...E.VOCE, costas: true, sentado: true }, { altura: 1.7, corte: 0.66, res: 0.8 });
  voceGeral.mesh.position.set(0.12, 0.42, 0.45); scene.add(voceGeral.mesh);
  const outros = [[E.VIZINHA, -2.0, -1.2, 0.5], [E.IDOSA, 2.15, 0.1, -0.9], [E.MENINO, 1.25, -1.45, -0.2], [E.OPERARIO, -1.7, 1.2, 0.9]].map(([o, x, z, ry]) => {
    const p = recorte(o, { altura: o === E.MENINO ? 1.3 : 1.68, res: 0.8 }); p.mesh.position.set(x, 0, z); p.mesh.rotation.y = ry; scene.add(p.mesh); return { p, o, fase: x }; });
  /* pão borrado em primeiro plano do P9 */
  const paoFrente = recorte({ desenho: (c) => { const g = c.createRadialGradient(250, 470, 20, 250, 520, 260); g.addColorStop(0, '#d88a3a'); g.addColorStop(0.6, '#a85e22'); g.addColorStop(1, '#5a2c10'); c.fillStyle = g; c.beginPath(); c.ellipse(250, 560, 240, 120, 0, 0, Math.PI * 2); c.fill(); c.fillStyle = 'rgba(40,18,6,0.8)'; c.beginPath(); c.ellipse(250, 640, 240, 50, 0, 0, Math.PI); c.fill(); } }, { altura: 0.35, res: 1, desfoque: 22, sombra: false });
  scene.add(paoFrente.mesh);
  K = { scene, viz, voceCostas, voceFrente, voceGeral, outros, paoFrente, garrafa, visual: { ao: 0.75, aoRaio: 0.4, bloom: { forca: 0.55, raio: 0.5, limiar: 1.2 }, vinheta: 0.55 } };
  return K;
}

/* quem aparece em cada tipo de plano; silencio = todos olham para a mesa (P27) */
function cozinhaEstado(K, t, tipo, { silencio = false } = {}) {
  const geral = tipo === 'geral';
  K.voceCostas.mesh.visible = tipo === 'ombro'; K.voceFrente.mesh.visible = tipo === 'rindo'; K.voceGeral.mesh.visible = geral;
  K.viz.mesh.visible = tipo !== 'rindo'; K.paoFrente.mesh.visible = tipo === 'proximo'; K.garrafa.visible = tipo !== 'proximo' && tipo !== 'rindo';
  K.outros.forEach(x => { x.p.mesh.visible = geral; });
  if (geral && K._q !== Math.floor(t * 12)) { K._q = Math.floor(t * 12); K.outros.forEach(x => x.p.redesenhar({ piscar: piscar(t, x.fase), olhar: silencio ? 0.6 : 0 })); }
}
/* rodada 4: comer de verdade. Ciclo de 2,4 s: colher no prato, sobe cheia até a boca, boca abre, desce e mastiga.
   Pontos na figura (500 x 1000): mesa na altura ~495 nos recortes sentados; boca em (250, 245). */
const lerpN = (a, b, u) => a + (b - a) * u;
function comer(t, fase = 0, { parado = -1 } = {}) {
  const P = 2.4, u = parado >= 0 ? parado : (((t + fase) % P) + P) % P / P;
  const sobe = suave((u - 0.28) / 0.2) * (1 - suave((u - 0.64) / 0.2));
  const [a1, a2] = bracoAte(1, lerpN(300, 296, sobe), lerpN(468, 318, sobe));
  const cheia = u > 0.26 && u < 0.6;
  const naBoca = u > 0.5 && u < 0.64, mastiga = u > 0.66 || u < 0.2;
  const boca = parado >= 0 ? 0 : naBoca ? 0.55 : mastiga ? 0.08 + 0.18 * Math.abs(Math.sin((t + fase) * 9)) : 0;
  return { braco: [...bracoAte(-1, 196, 478), a1, a2], maoD: cheia ? 'colherCheia' : 'colher', frente: true, boca };
}
function falaVizinho(K, t, { gesto = false, sussurro = false, come = false, parado = -1 } = {}) {
  K.viz.mesh.rotation.x = sussurro ? 0.1 : 0;
  if (come || parado >= 0) { K.viz.redesenhar({ ...comer(t, 0.3, { parado }), piscar: piscar(t), olhar: 0.1 }); return; }
  const boca = sussurro ? bocaNarracao(t, 39.7, 42.5) * 0.45 : bocaNarracao(t, 15.0, 18.6);
  /* falando: segura a colher; no gesto a mão da colher acompanha a fala; no sussurro a outra mão tapa o lado da boca */
  const braco = gesto ? [...bracoAte(-1, 196, 478), 1.32 + Math.sin(t * 2.2) * 0.12, 0.25 + Math.sin(t * 2.2 + 1) * 0.1]
    : sussurro ? [...bracoAte(-1, 168, 262), ...bracoAte(1, 300, 468)] : [...bracoAte(-1, 196, 478), ...bracoAte(1, 300, 468)];
  K.viz.redesenhar({ boca, piscar: piscar(t), olhar: gesto ? 0.35 : sussurro ? 0.5 : 0.1, braco, maoD: 'colher', frente: true });
}
/* você à mesa visto de costas no plano geral: só o ombro sobe e desce com a colher */
function voceComeCostas(K, t) { K.voceGeral.mesh.position.y = 0.42 + Math.max(0, Math.sin((t + 1.1) / 2.4 * Math.PI * 2)) * 0.012; }
const GERAL_K = { pos: [2.35, 2.85, 3.1], alvo: [-0.6, 0.8, -1.0], mm: 20 };
const OMBRO = { pos: [0.5, 1.78, 2.55], alvo: [-0.08, 1.05, -0.8], mm: 28 };
const kz = () => montarCozinha();
const cozinhaPlanos = [
  /* P5: geral do canto alto; as famílias em volta */
  plano(5, kz, GERAL_K, (K, t) => { cozinhaEstado(K, t, 'geral'); falaVizinho(K, t, { come: true }); voceComeCostas(K, t); }),
  /* P8: por cima do ombro do você; vizinho gesticula */
  plano(8, kz, OMBRO, (K, t) => { cozinhaEstado(K, t, 'ombro'); falaVizinho(K, t, { gesto: true }); }),
  /* P9: vizinho de perto (cabeça ~45% da largura), pão borrado na frente */
  plano(9, kz, { pos: [0.04, 1.02, 1.15], alvo: [0, 1.17, -0.86], mm: 38 }, (K, t, tl, c) => {
    cozinhaEstado(K, t, 'proximo'); falaVizinho(K, t);
    K.paoFrente.mesh.position.set(-0.11, 0.8, 0.45); K.paoFrente.mesh.lookAt(c.position.x, 0.86, c.position.z); }),
  /* P23: geral (ninguém pergunta) */
  plano(23, kz, GERAL_K, (K, t) => { cozinhaEstado(K, t, 'geral'); falaVizinho(K, t, { come: true }); voceComeCostas(K, t); }),
  /* P24: ombro, o vizinho sussurra */
  plano(24, kz, OMBRO, (K, t) => { cozinhaEstado(K, t, 'ombro'); falaVizinho(K, t, { sussurro: true }); }),
  /* P26: você ri (olhos fechados de riso), depois se assusta */
  plano(26, kz, { pos: [0.05, 1.05, -1.2], alvo: [0.05, 1.12, 0.55], mm: 35 }, (K, t, tl) => {
    cozinhaEstado(K, t, 'rindo');
    const rindo = tl < 0.55;
    K.voceFrente.redesenhar({ boca: 0, olhar: 0, piscar: 0, braco: [...bracoAte(-1, 196, 478), ...bracoAte(1, 300, 468)], maoD: 'colher', frente: true });
  }, { plano: {} }),
  /* P27: geral, silêncio */
  plano(27, kz, GERAL_K, (K, t) => { cozinhaEstado(K, t, 'geral', { silencio: true }); falaVizinho(K, t, { parado: 0.45 }); K.voceGeral.mesh.position.y = 0.42; }),
];
/* rodada 4: o riso dura a frase "Você ri, só uma vez" (42,60–43,4 s); depois para de repente */
const RISO = 0.85;
/* no P26 o você de frente precisa do humor alegre só no riso: um recorte com humor alegre troca com o neutro */
{
  const p26 = cozinhaPlanos[5], montar0 = p26.montar;
  p26.montar = (ctx) => { const m = montar0(ctx); const K = montarCozinha();
    if (!K.voceRindo) { K.voceRindo = recorte({ ...E.VOCE, sentado: true, humor: 'alegre' }, { altura: 1.7, corte: 0.66, res: 2.0, largura: 900 }); K.voceRindo.mesh.position.copy(K.voceFrente.mesh.position); K.voceRindo.mesh.rotation.y = Math.PI; K.scene.add(K.voceRindo.mesh); }
    const mover0 = m.mover; m.mover = (c, tl, t) => { mover0(c, tl, t); const rindo = tl < RISO;
      K.voceRindo.mesh.visible = rindo; K.voceFrente.mesh.visible = !rindo;
      K.voceRindo.mesh.position.y = 0.5 + (rindo ? Math.abs(Math.sin(tl * 13)) * 0.014 : 0);
      if (rindo) K.voceRindo.redesenhar({ boca: 0.7 + 0.3 * Math.abs(Math.sin(tl * 13)), piscar: 1, braco: [...bracoAte(-1, 196, 478), ...bracoAte(1, 300, 468)], maoD: 'colher', frente: true }); };
    return m; };
}
/* esconde o você rindo nos outros planos da cozinha */
for (const p of cozinhaPlanos) if (p.n !== 26) { const m0 = p.montar; p.montar = (ctx) => { const m = m0(ctx); const K = montarCozinha(); const mv = m.mover; m.mover = (c, tl, t) => { if (K.voceRindo) K.voceRindo.mesh.visible = false; mv(c, tl, t); }; return m; }; }

/* ================= CORREDOR ================= */
let C = null;
function montarCorredor() {
  if (C) return C;
  const scene = new THREE.Scene(); scene.background = new THREE.Color('#040404');
  scene.fog = new THREE.FogExp2('#0c0a08', 0.05);
  const caixa = caixaEm(scene), L = 16, LARG = 1.7, TETO = 3.0, z0 = 2.5;
  const verde = T.material(T.repetir(T.barraPintada(37, '#1f3424', '#8e7e58'), 6, 0.6), { roughness: 0.6 });
  const claro = T.material(T.repetir(T.rebocoClaro(39, '#a89a7c'), 6, 1));
  for (const s of [-1, 1]) { caixa(0.1, 1.3, L, verde, s * LARG / 2, 0.65, z0 - L / 2); caixa(0.1, TETO - 1.3, L, claro, s * LARG / 2, 1.3 + (TETO - 1.3) / 2, z0 - L / 2); }
  caixa(LARG, 0.1, L, new THREE.MeshStandardMaterial({ color: '#5a5246', roughness: 1 }), 0, TETO, z0 - L / 2);
  caixa(LARG, TETO, 0.1, claro, 0, TETO / 2, z0 - L); caixa(LARG, TETO, 0.1, claro, 0, TETO / 2, z0 + 0.05);
  const piso = new THREE.Mesh(new THREE.PlaneGeometry(LARG, L), T.material(T.repetir(T.espinhaDePeixe(43, [0.78, 0.4, 0.28]), 2, 14), { roughness: 0.55 }));
  piso.rotation.x = -Math.PI / 2; piso.position.set(0, 0, z0 - L / 2); piso.receiveShadow = true; scene.add(piso);
  /* portas dos quartos dos dois lados; a do vizinho é verde (P34) */
  const portaMat = T.material(T.repetir(T.rebocoClaro(45, '#6e5a40'), 0.5, 1), { roughness: 0.7 });
  const verdePorta = new THREE.MeshStandardMaterial({ color: '#2e4a32', roughness: 0.55 });
  const portas = [];
  for (const [s, z, cor] of [[1, -1.6, verdePorta], [-1, -3.8, portaMat], [1, -6.2, portaMat], [-1, -8.4, portaMat], [1, -10.6, portaMat]]) {
    const p = caixa(0.06, 2.1, 0.95, cor, s * (LARG / 2 - 0.06), 1.05, z); portas.push(p);
    const mac = new THREE.Mesh(new THREE.SphereGeometry(0.035, 10, 8), new THREE.MeshStandardMaterial({ color: '#b39a5a', metalness: 0.8, roughness: 0.3 })); mac.position.set(s * (LARG / 2 - 0.1), 1.0, z + 0.36); scene.add(mac);
  }
  /* lâmpadas no teto, a cada 3 m, uma delas pendurada no fio (P34) */
  const lamp = (x, y, z, k) => { const b = new THREE.Mesh(new THREE.SphereGeometry(0.06, 12, 8), emissor('#ffe2b0', 7)); b.position.set(x, y, z); scene.add(b);
    caixa(0.008, TETO - y, 0.008, new THREE.MeshStandardMaterial({ color: '#222' }), x, (TETO + y) / 2, z);
    const l = new THREE.PointLight('#ffd29a', k, 7, 1.7); l.position.set(x, y - 0.1, z); scene.add(l); return l; };
  const luzes = [];
  for (let z = 0.6; z > -13; z -= 3) { const l = lamp(0, TETO - 0.25, z, 3.2); luzes.push(l); }
  const pendurada = lamp(0.25, 2.25, -2.2, 0); pendurada.castShadow = true; pendurada.shadow.mapSize.set(1024, 1024); pendurada.shadow.bias = -0.002;
  const princ = new THREE.SpotLight('#ffd6a0', 10, 9, 1.1, 0.9, 1.5); princ.position.set(0.1, TETO - 0.3, 2.3); princ.target.position.set(0, 0, -3); princ.castShadow = true; princ.shadow.mapSize.set(1024, 1024); princ.shadow.bias = -0.001; scene.add(princ, princ.target);
  const hemi = new THREE.HemisphereLight('#4a4236', '#140e08', 0.35); scene.add(hemi);
  const voce = recorte({ ...E.VOCE, costas: true }, { altura: 1.72, res: 1.2 }); voce.mesh.position.set(-0.12, 0, -0.7); scene.add(voce.mesh);
  const fundo = recorte(E.IDOSA, { altura: 1.66, res: 0.6 }); fundo.mesh.position.set(0.2, 0, -9.5); scene.add(fundo.mesh);
  /* agentes batendo na porta verde (P34): de lado para a câmera, virados para a porta */
  const ag = [E.AGENTE_A, E.AGENTE_B].map((o, i) => { const p = recorte({ ...o, costas: true }, { altura: 1.8, res: 1.0 }); p.mesh.position.set(0.18 - i * 0.05, 0, -2.05 - i * 0.55); p.mesh.rotation.y = 0.9; scene.add(p.mesh); return { p, o }; });
  C = { scene, voce, fundo, ag, luzes, pendurada, princ, hemi, visual: { ao: 0.7, aoRaio: 0.4, bloom: { forca: 0.6, raio: 0.5, limiar: 1.1 }, vinheta: 0.6 } };
  return C;
}
function corredorEstado(C, t, noite) {
  C.voce.mesh.visible = !noite; C.fundo.mesh.visible = !noite; C.ag.forEach(a => a.p.mesh.visible = noite);
  C.luzes.forEach((l, i) => l.intensity = noite ? 0 : 3.2); C.pendurada.intensity = noite ? 12 : 0; C.princ.intensity = noite ? 4 : 10; C.hemi.intensity = noite ? 0.9 : 0.35; /* rodada 4: agentes legíveis */
  if (!noite) { const passo = Math.sin(t * 7) * 0.01; C.voce.mesh.position.y = Math.abs(passo); C.fundo.mesh.position.z = -9.5 + (t - 10) * 0.25; }
  else { /* rodada 4: no P34 os agentes ainda chegam andando até a porta do vizinho (pisadas em 54,40/54,55/54,85/55,00, iguais ao som) */
    const u = suave((t - 54.23) / 0.95); C.ag.forEach((a, i) => { a.p.mesh.position.z = -2.05 - i * 0.55 + 0.8 * (1 - u); a.p.mesh.position.y = u < 1 ? Math.abs(Math.sin(t * Math.PI * 2.2 + i)) * 0.025 : 0; });
    /* batidas na porta: o braço do agente da frente bate três vezes a partir de 55,45 s */
    const q = Math.floor(t * 15); if (C._q !== q) { C._q = q; const k = t - 55.45, bate = k > 0 && k < 1.2 ? Math.max(0, Math.sin(k * Math.PI * 2 * 2.5)) : 0;
      C.ag[0].p.redesenhar({ braco: [0.12, 0.05, 1.2 + 0.35 * bate, 1.1] }); } }
}
const cr = () => montarCorredor();
const corredorPlanos = [
  /* P4: você de costas no corredor, alguém ao fundo */
  plano(4, cr, { pos: [0.18, 1.55, 1.85], alvo: [0, 1.25, -10], mm: 24 }, (C, t) => corredorEstado(C, t, false)),
  /* P34: corredor à noite, agentes na porta verde do vizinho, lâmpada pendurada */
  plano(34, cr, { pos: [-0.55, 1.45, 1.4], alvo: [0.55, 1.35, -2.8], mm: 26 }, (C, t) => corredorEstado(C, t, true)),
];

/* ================= RETRATOS NA PAREDE ================= */
const RT = {};
function montarRetrato(tipo) {
  if (RT[tipo]) return RT[tipo];
  const scene = new THREE.Scene(); scene.background = new THREE.Color('#050404');
  const caixa = caixaEm(scene);
  const claro = tipo === 'ouro';
  const parede = T.material(T.repetir(T.rebocoClaro(claro ? 51 : 53, claro ? '#b5a58a' : tipo === 'vermelho' ? '#5a3a40' : '#4a4a50'), 2, 2));
  caixa(8, 6, 0.1, parede, 0, 2, -0.1);
  if (tipo !== 'escuro') caixa(8, 0.9, 0.12, T.material(T.repetir(T.barraPintada(55, '#1d3125', '#9a8a62'), 3, 0.5)), 0, 0.45 - 1.2, -0.05);
  const W = 1.0, H = 1.32;
  const tela = new THREE.Mesh(new THREE.PlaneGeometry(W, H), new THREE.MeshStandardMaterial({ map: retrato(), roughness: 0.55 })); tela.position.set(0, 1.0, 0.04); scene.add(tela);
  const moldMat = tipo === 'ouro' ? new THREE.MeshStandardMaterial({ color: '#c49a3a', roughness: 0.35, metalness: 0.75 }) : new THREE.MeshStandardMaterial({ color: '#5a3e1c', roughness: 0.5, metalness: 0.3 });
  const b = tipo === 'ouro' ? 0.16 : 0.09;
  caixa(W + 2 * b, b, 0.07, moldMat, 0, 1.0 + H / 2 + b / 2, 0.03); caixa(W + 2 * b, b, 0.07, moldMat, 0, 1.0 - H / 2 - b / 2, 0.03);
  caixa(b, H, 0.07, moldMat, -W / 2 - b / 2, 1.0, 0.03); caixa(b, H, 0.07, moldMat, W / 2 + b / 2, 1.0, 0.03);
  if (tipo === 'ouro') for (let i = 0; i < 7; i++) for (const y of [1.0 + H / 2 + b / 2, 1.0 - H / 2 - b / 2]) { const o = new THREE.Mesh(new THREE.SphereGeometry(0.035, 10, 8), moldMat); o.scale.z = 0.5; o.position.set(-0.5 + i * (1 / 6), y, 0.075); scene.add(o); }
  const cor = tipo === 'vermelho' ? '#ff7a5a' : '#ffd8a0';
  const spot = new THREE.SpotLight(cor, tipo === 'vermelho' ? 26 : tipo === 'escuro' ? 13 : 14, 8, 0.5, 0.75, 1.5); spot.position.set(tipo === 'vermelho' ? 1.4 : 0.3, 3.0, 1.6); spot.target.position.set(0, 1.0, 0); spot.castShadow = true; spot.shadow.mapSize.set(1024, 1024); spot.shadow.bias = -0.001; scene.add(spot, spot.target);
  scene.add(new THREE.HemisphereLight(tipo === 'vermelho' ? '#3a1414' : '#5a5040', '#100806', tipo === 'escuro' ? 0.6 : tipo === 'vermelho' ? 0.9 : 0.45));
  RT[tipo] = { scene, visual: { exposicao: tipo === 'ouro' ? 1 : 1.35, ao: 0.6, aoRaio: 0.3, bloom: { forca: 0.5, raio: 0.5, limiar: 1.1 }, vinheta: tipo === 'ouro' ? 0.5 : 0.75 } };
  return RT[tipo];
}
const retratoPlanos = [
  plano(6, () => montarRetrato('ouro'), { pos: [0, 1.0, 2.6], alvo: [0, 1.0, 0], mm: 35 }),
  plano(7, () => montarRetrato('escuro'), { pos: [0, 1.25, 3.0], alvo: [0, 1.0, 0], mm: 35 }),
  plano(25, () => montarRetrato('ouro'), { pos: [0, 1.05, 2.9], alvo: [0, 1.0, 0], mm: 35 }),
  /* P37: luz vermelha, avanço forte até o rosto (+96%) */
  plano(37, () => montarRetrato('vermelho'), { pos: [0, 1.15, 2.6], alvo: [0, 1.3, 0], mm: 35 }),
];

export const planos = [...cozinhaPlanos, ...corredorPlanos, ...retratoPlanos];

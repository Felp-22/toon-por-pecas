/* Escada e hall de entrada do prédio. Um só cenário:
   P19: seus filhos descem a escada com malas e etiqueta; sua esposa e você acenam do patamar.
   P20: a família judia do térreo sai pela porta do prédio, de costas, com malas; um policial na porta; você olha da escada.
   P21: a porta do apartamento deles fica aberta, vazia; na madeira, a marca clara onde ficava a plaqueta do nome.
   Ninguém das vítimas tem o rosto exposto; nada de piada. */
import * as THREE from 'three';
import * as T from './texturas.js';
import { recorte, bracoAte } from './recortes.js';
import { plano, suave } from './luz.js';
import * as E from './elenco.js';
import { caixaEm, emissor, piscar, lerp, pendente, mala } from './objetos.js';

const PASSO = 0.18, PISO = 0.3, X0 = 0.7, X1 = 1.9, Z0 = 1.6; /* degrau i: y = (i+1)*PASSO, z = Z0 - i*PISO */
const degrau = (i) => ({ y: (i + 1) * PASSO, z: Z0 - i * PISO - PISO / 2 });
let K = null;
function montar() {
  if (K) return K;
  const scene = new THREE.Scene(); scene.background = new THREE.Color('#050404');
  const caixa = caixaEm(scene);
  const piso = new THREE.Mesh(new THREE.PlaneGeometry(4.4, 9), T.material(T.repetir(T.ladrilhoOctogonal(11), 3, 6), { roughness: 0.4 })); piso.rotation.x = -Math.PI / 2; piso.position.set(0, 0, 0); piso.receiveShadow = true; scene.add(piso);
  const barra = T.material(T.repetir(T.barraPintada(9, '#5a2a22', '#c9b48a'), 3, 1)), reb = T.material(T.repetir(T.rebocoClaro(7, '#c8b48e'), 3, 2), { roughness: 0.9 });
  /* paredes: barra pintada embaixo, reboco ocre em cima */
  for (const s of [-1, 1]) { caixa(0.1, 1.2, 9, barra, s * 2.2, 0.6, 0); caixa(0.1, 3.8, 9, reb, s * 2.2, 3.1, 0); }
  caixa(4.4, 1.2, 0.1, barra, 0, 0.6, -4.5); caixa(4.4, 3.8, 0.1, reb, 0, 3.1, -4.5); caixa(4.4, 0.1, 9, T.material(T.repetir(T.rebocoClaro(8, '#b8a888'), 2, 4)), 0, 5.0, 0);
  /* parede da frente com a porta da rua aberta (dia lá fora, muito claro) */
  caixa(1.6, 5, 0.12, reb, -1.4, 2.5, 4.5); caixa(1.6, 5, 0.12, reb, 1.4, 2.5, 4.5); caixa(1.2, 2.6, 0.12, reb, 0, 3.7, 4.5);
  const fora = new THREE.Mesh(new THREE.PlaneGeometry(1.2, 2.4), new THREE.MeshBasicMaterial({ color: new THREE.Color('#e8eef4').multiplyScalar(2.2) })); fora.position.set(0, 1.2, 4.8); scene.add(fora);
  const portaRua = new THREE.Group(); portaRua.position.set(-0.6, 0, 4.5); scene.add(portaRua); caixaEm(portaRua)(1.18, 2.38, 0.06, T.material(T.madeira(43, [70, 40, 22])), 0.59, 1.19, 0); portaRua.rotation.y = 1.9;
  const luzRua = new THREE.SpotLight('#eef2ff', 60, 12, 0.6, 0.6, 1.2); luzRua.position.set(0, 1.6, 5.2); luzRua.target.position.set(0, 0, 1); scene.add(luzRua, luzRua.target);
  /* escada à direita subindo para o fundo, com corrimão de madeira e balaústres */
  const pedra = new THREE.MeshStandardMaterial({ color: '#8a7a68', roughness: 0.6 }), mad = T.material(T.madeira(45, [80, 46, 24]));
  for (let i = 0; i < 12; i++) { const d = degrau(i); caixa(X1 - X0, PASSO, PISO, pedra, (X0 + X1) / 2, d.y - PASSO / 2, d.z); caixa(X1 - X0, 0.03, PISO + 0.03, mad, (X0 + X1) / 2, d.y + 0.015, d.z); }
  const zL = Z0 - 12 * PISO; caixa(X1 - X0 + 0.3, 0.2, 1.6, pedra, (X0 + X1) / 2 + 0.15, 12 * PASSO - 0.1, zL - 0.8); /* patamar */
  for (let i = 0; i < 12; i += 1) { const d = degrau(i); caixa(0.03, 0.9, 0.03, mad, X0 + 0.03, d.y + 0.45, d.z); }
  const cor = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.07, 12 * PISO / Math.cos(Math.atan(PASSO / PISO))), mad); cor.position.set(X0 + 0.03, 6 * PASSO + 0.95, Z0 - 6 * PISO); cor.rotation.x = Math.atan(PASSO / PISO); cor.castShadow = true; scene.add(cor);
  /* porta do apartamento do térreo, à esquerda; plaqueta de nome tirada (marca clara) */
  const batente = T.material(T.madeira(47, [60, 34, 18]));
  caixa(0.14, 2.3, 0.12, batente, -2.12, 1.15, -0.45); caixa(0.14, 2.3, 0.12, batente, -2.12, 1.15, -1.55); caixa(0.14, 0.12, 1.22, batente, -2.12, 2.36, -1.0);
  const interior = new THREE.Mesh(new THREE.PlaneGeometry(1.0, 2.2), new THREE.MeshBasicMaterial({ color: '#0b0908' })); interior.position.set(-2.14, 1.1, -1.0); interior.rotation.y = Math.PI / 2; scene.add(interior);
  const portaT = new THREE.Group(); portaT.position.set(-2.1, 0, -0.5); scene.add(portaT); const cpt = caixaEm(portaT);
  cpt(0.06, 2.2, 1.0, T.material(T.madeira(49, [96, 56, 30])), 0, 1.1, -0.5);
  const marca = new THREE.Mesh(new THREE.PlaneGeometry(0.26, 0.09), new THREE.MeshStandardMaterial({ color: '#c89a62', roughness: 0.7 })); marca.position.set(0.035, 1.55, -0.5); marca.rotation.y = Math.PI / 2; portaT.add(marca);
  for (const [dx, dy] of [[-0.11, 0.03], [0.11, 0.03], [-0.11, -0.03], [0.11, -0.03]]) { const f = new THREE.Mesh(new THREE.CircleGeometry(0.006, 8), new THREE.MeshBasicMaterial({ color: '#1a1008' })); f.position.set(0.037, 1.55 + dy, -0.5 + dx); f.rotation.y = Math.PI / 2; portaT.add(f); }
  /* um sapatinho de criança esquecido no chão de dentro e a luz fraca lá dentro */
  const sap = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.06, 0.06), new THREE.MeshStandardMaterial({ color: '#8a2a2a', roughness: 0.6 })); sap.position.set(-2.0, 0.03, -1.2); scene.add(sap);
  /* luz: pendente do hall, arandela no patamar */
  pendente(scene, -0.2, 3.4, 0.6, 5.0, { k: 14 });
  const ar = new THREE.Mesh(new THREE.SphereGeometry(0.08, 12, 8), emissor('#ffe2b0', 8)); ar.position.set(2.12, 3.6, zL - 0.8); scene.add(ar);
  const arl = new THREE.PointLight('#ffcf98', 10, 6, 1.6); arl.position.set(1.8, 3.5, zL - 0.8); scene.add(arl);
  scene.add(new THREE.HemisphereLight('#6a6050', '#1c140c', 0.9));
  /* gente */
  const filho = recorte({ ...E.FILHO, humor: 'preocupada' }, { altura: 1.3, res: 1.4 }), filha = recorte({ ...E.FILHA, humor: 'preocupada' }, { altura: 1.36, res: 1.4 });
  const esposa = recorte({ ...E.ESPOSA, humor: 'preocupada' }, { altura: 1.66, res: 1.4 }), voce = recorte({ ...E.VOCE, humor: 'preocupada' }, { altura: 1.75, res: 1.4 });
  const voceCostas = recorte({ ...E.VOCE, costas: true }, { altura: 1.75, res: 1.4 });
  const malas = [mala('#6a4a2a'), mala('#3a4a6a')]; malas.forEach(m => scene.add(m));
  /* etiquetas de papel no peito dos filhos */
  const etiq = [0, 1].map(() => { const m = new THREE.Mesh(new THREE.PlaneGeometry(0.1, 0.06), new THREE.MeshStandardMaterial({ color: '#f4ecd0', roughness: 0.8 })); scene.add(m); return m; });
  const terreo = E.TERREO.map((o, i) => recorte({ ...o, costas: true }, { altura: i === 2 ? 1.25 : 1.68, res: 1.2 }));
  const malasT = [mala('#4a3a2a'), mala('#5a2a2a'), mala('#2a2a3a')]; malasT.forEach(m => scene.add(m));
  const policial = recorte(E.POLICIAL, { altura: 1.8, res: 1.2 });
  for (const r of [filho, filha, esposa, voce, voceCostas, ...terreo, policial]) scene.add(r.mesh);
  K = { scene, filho, filha, esposa, voce, voceCostas, malas, etiq, terreo, malasT, policial, portaT, zL,
    visual: { exposicao: 1.0, bloom: { forca: 0.7, raio: 0.55, limiar: 0.95 }, vinheta: 0.5 } };
  return K;
}
const desenha = (r, a, t, f = 0) => { const q = Math.floor(t * 15); if (r._q === q) return; r._q = q; r.redesenhar({ piscar: piscar(t, f), ...a }); };
function momento(K, m) {
  const filhos = m === 'filhos', terreo = m === 'terreo' || m === 'vazio';
  [K.filho, K.filha, K.esposa, K.voce].forEach(r => r.mesh.visible = filhos); K.malas.forEach(x => x.visible = filhos); K.etiq.forEach(x => x.visible = filhos);
  K.voceCostas.mesh.visible = m === 'terreo'; K.terreo.forEach(r => r.mesh.visible = m === 'terreo'); K.malasT.forEach(x => x.visible = m === 'terreo'); K.policial.mesh.visible = m === 'terreo';
  K.portaT.rotation.y = terreo ? -1.3 : 0;
}
/* P19 */
const p19 = plano(19, montar, { pos: [-0.4, 1.55, 3.9], alvo: [1.0, 1.5, -0.6], mm: 26 }, (K, t, tl) => {
  momento(K, 'filhos');
  const u = tl / 2.3;
  [[K.filho, 9, 0], [K.filha, 11, 0.35]].forEach(([r, i0, f], k) => {
    const s = Math.max(0, i0 - u * 7), i = Math.floor(s), fr = s - i, d0 = degrau(i), d1 = degrau(Math.max(0, i - 1));
    const y = lerp(d0.y, d1.y, suave(fr < 0.5 ? 0 : (fr - 0.5) * 2)) , z = lerp(d0.z, d1.z, fr), x = 1.05 + k * 0.45;
    r.mesh.position.set(x, y, z); desenha(r, { braco: [0.12, 0.05, ...bracoAte(1, 400, 640)], olhar: -0.6 }, t, f);
    K.malas[k].position.set(x + 0.36 * (k ? 0.9 : 0.85), y + 0.02, z + 0.06); K.malas[k].scale.setScalar(k ? 0.8 : 0.75); K.malas[k].rotation.y = Math.PI / 2;
    K.etiq[k].position.set(x - 0.05, y + (k ? 0.95 : 0.9), z + 0.03);
  });
  /* no patamar: sua esposa acena (mão na altura do ombro, de um lado para o outro); você com a mão no ombro dela */
  K.esposa.mesh.position.set(1.05, 12 * PASSO, K.zL - 0.6); K.voce.mesh.position.set(1.55, 12 * PASSO, K.zL - 0.75);
  desenha(K.esposa, { braco: [0.12, 0.05, ...bracoAte(1, 400 + 40 * Math.sin(t * 7), 230)], maoD: 'aberta', olhar: 0.3 }, t, 0.5);
  desenha(K.voce, { braco: [...bracoAte(-1, 90, 330), 0.12, 0.05], olhar: -0.3 }, t, 1.1);
});
/* P20 */
const p20 = plano(20, montar, { pos: [1.1, 3.0, -2.0], alvo: [0.0, 0.9, 4.0], mm: 26 }, (K, t, tl) => {
  momento(K, 'terreo');
  const u = tl / 1.5;
  K.terreo.forEach((r, i) => { const z = 2.2 + u * 1.0 - i * 0.55, x = -0.35 + i * 0.32; r.mesh.position.set(x, 0, z); r.mesh.rotation.y = Math.PI; desenha(r, { braco: [0.12, 0.05, 0.12, 0.05] }, t, i);
    K.malasT[i].position.set(x - 0.3, 0, z); K.malasT[i].rotation.y = Math.PI / 2; K.malasT[i].scale.setScalar(i === 2 ? 0.6 : 0.85); });
  K.policial.mesh.position.set(0.55, 0, 4.25); K.policial.mesh.rotation.y = Math.PI; desenha(K.policial, { braco: [0.12, 0.05, 0.12, 0.05], olhar: -0.4 }, t);
  /* você na escada, de costas para a câmera, olhando */
  const d = degrau(3); K.voceCostas.mesh.position.set(1.15, d.y, d.z + 0.1); K.voceCostas.mesh.rotation.y = Math.PI; desenha(K.voceCostas, { braco: [0.12, 0.05, ...bracoAte(1, 130, 520)] }, t);
});
/* P21: a porta aberta e vazia; câmera avança devagar */
const p21 = plano(21, montar, { pos: [-0.4, 1.55, 0.6], alvo: [-2.1, 1.3, -1.0], mm: 30 }, (K) => momento(K, 'vazio'));
export const planos = [p19, p20, p21];

/* Cela da PIDE (tortura do sono): P22 você no banco sob a lâmpada nua, o olho fecha e o agente bate na mesa;
   P23 o relógio da parede gira rápido, a luz da janela acende e apaga (dias) e os riscos dos dias aumentam na parede.
   Sem violência mostrada além da batida na mesa. Escala (erro 7): mesa 0,76 m, banco 0,45 m, porta 2,0 x 0,8 m, gente 1,72-1,8 m. */
import * as THREE from 'three';
import * as T from './texturas.js';
import { recorte, bracoAte } from './recortes.js';
import { plano, suave } from './luz.js';
import * as E from './elenco.js';
import { caixaEm, emissor, lerp, tela, texDe, papel, pendente } from './objetos.js';

const TETO = 2.8, MESA = 0.76;
let C = null;
function montar() {
  if (C) return C;
  const scene = new THREE.Scene(); scene.background = new THREE.Color('#040404');
  const caixa = caixaEm(scene);
  /* paredes de reboco ocre manchado com barra verde-escura até 1,1 m (nada de cinza chapado); chão de cimento queimado */
  const reb = T.material(T.repetir(T.rebocoClaro(61, '#a8915e'), 2, 1.4), { roughness: 0.9 });
  const barra = T.material(T.repetir(T.barraPintada(63, '#24402e', '#7a6a4a'), 2, 1), { roughness: 0.6 });
  const chao = new THREE.Mesh(new THREE.PlaneGeometry(5, 5), T.material(T.repetir(T.rebocoClaro(65, '#6a5642'), 3, 3), { roughness: 0.8 }));
  chao.rotation.x = -Math.PI / 2; chao.position.set(0, 0, 0); chao.receiveShadow = true; scene.add(chao);
  caixa(3.6, TETO, 0.1, reb, 0, TETO / 2, -1.55); caixa(3.6, 1.1, 0.03, barra, 0, 0.55, -1.49);
  caixa(0.1, TETO, 4, reb, -1.8, TETO / 2, 0.4); caixa(0.03, 1.1, 4, barra, -1.74, 0.55, 0.4);
  caixa(0.1, TETO, 4, reb, 1.8, TETO / 2, 0.4); caixa(0.03, 1.1, 4, barra, 1.74, 0.55, 0.4);
  caixa(3.6, 0.1, 4, T.material(T.repetir(T.rebocoClaro(67, '#8a7a5a'), 2, 2)), 0, TETO, 0.4);
  /* porta de ferro verde com postigo (parede esquerda) */
  const ferro = new THREE.MeshStandardMaterial({ color: '#2f4a38', metalness: 0.6, roughness: 0.45 });
  caixa(0.08, 2.0, 0.8, ferro, -1.73, 1.0, 0.2); caixa(0.1, 0.16, 0.3, new THREE.MeshStandardMaterial({ color: '#151a16', metalness: 0.7, roughness: 0.4 }), -1.71, 1.55, 0.2);
  for (const y of [0.4, 1.0, 1.75]) caixa(0.1, 0.05, 0.82, ferro, -1.7, y, 0.2);
  /* janela alta com grades: céu (de dia azul, de noite escuro) */
  const ceuCv = tela(256, 128), cc = ceuCv.getContext('2d'), ceuT = texDe(ceuCv);
  const desenharCeu = (dia) => { const g = cc.createLinearGradient(0, 0, 0, 128); g.addColorStop(0, dia ? '#7ab4ec' : '#0a1230'); g.addColorStop(1, dia ? '#d8ecfa' : '#1e2a50'); cc.fillStyle = g; cc.fillRect(0, 0, 256, 128); ceuT.needsUpdate = true; };
  desenharCeu(true);
  const ceu = new THREE.Mesh(new THREE.PlaneGeometry(0.8, 0.4), new THREE.MeshBasicMaterial({ map: ceuT, color: new THREE.Color(1.3, 1.3, 1.3) })); ceu.position.set(0.9, 2.3, -1.49); scene.add(ceu);
  const grade = new THREE.MeshStandardMaterial({ color: '#1a1a1a', metalness: 0.7, roughness: 0.4 });
  for (let i = 0; i < 6; i++) caixa(0.025, 0.42, 0.03, grade, 0.9 - 0.33 + i * 0.132, 2.3, -1.47);
  /* sol da janela (acende e apaga com os dias) */
  const sol = new THREE.SpotLight('#fff0d0', 0, 7, 0.5, 0.4, 1.2); sol.position.set(0.9, 2.3, -1.6); sol.target.position.set(0.2, 0, 0.6); sol.castShadow = true; sol.shadow.mapSize.set(1024, 1024); scene.add(sol, sol.target);
  /* mesa de ferro e madeira, banco, caneca de lata */
  const mad = T.material(T.madeira(71, [92, 60, 34]));
  caixa(0.9, 0.04, 0.6, mad, 0.1, MESA - 0.02, -0.35);
  for (const [x, z] of [[-0.3, -0.6], [0.5, -0.6], [-0.3, -0.1], [0.5, -0.1]]) caixa(0.04, MESA - 0.04, 0.04, grade, x, (MESA - 0.04) / 2, z);
  caixa(0.34, 0.04, 0.34, mad, -0.55, 0.43, -0.3); for (const [x, z] of [[-0.68, -0.43], [-0.42, -0.43], [-0.68, -0.17], [-0.42, -0.17]]) caixa(0.035, 0.42, 0.035, grade, x, 0.21, z);
  const caneca = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.04, 0.1, 16), new THREE.MeshStandardMaterial({ color: '#c8ccd0', metalness: 0.8, roughness: 0.3 })); caneca.position.set(0.35, MESA + 0.05, -0.45); caneca.castShadow = true; scene.add(caneca);
  /* parede do fundo: relógio e os riscos dos dias (giz) */
  const relCv = tela(256, 256), rc = relCv.getContext('2d'), relT = texDe(relCv);
  const desenharRel = (am) => { rc.clearRect(0, 0, 256, 256); rc.fillStyle = '#f4efe2'; rc.beginPath(); rc.arc(128, 128, 120, 0, 7); rc.fill(); rc.lineWidth = 12; rc.strokeStyle = '#2a2a2a'; rc.stroke();
    for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; rc.fillStyle = '#1a1a1a'; rc.fillRect(128 + Math.sin(a) * 96 - 5, 128 - Math.cos(a) * 96 - 5, 10, 10); }
    rc.lineCap = 'round'; const ah = am / 12; rc.strokeStyle = '#1a1a1a';
    rc.lineWidth = 11; rc.beginPath(); rc.moveTo(128, 128); rc.lineTo(128 + Math.sin(ah) * 55, 128 - Math.cos(ah) * 55); rc.stroke();
    rc.lineWidth = 6; rc.strokeStyle = '#b01a1a'; rc.beginPath(); rc.moveTo(128, 128); rc.lineTo(128 + Math.sin(am) * 88, 128 - Math.cos(am) * 88); rc.stroke(); relT.needsUpdate = true; };
  desenharRel(0.6);
  const rel = new THREE.Mesh(new THREE.CircleGeometry(0.2, 32), papel(relT, 0.08)); rel.position.set(-0.75, 2.05, -1.49); scene.add(rel);
  const risCv = tela(1024, 512), ri = risCv.getContext('2d'), risT = texDe(risCv);
  const desenharRiscos = (n) => { ri.clearRect(0, 0, 1024, 512); ri.strokeStyle = 'rgba(250,248,236,0.95)'; ri.lineCap = 'round'; ri.lineWidth = 14;
    const r = T.rng(5);
    for (let i = 0; i < n; i++) { const g = Math.floor(i / 5), k = i % 5, gx = 60 + (g % 5) * 190, gy = 70 + Math.floor(g / 5) * 220;
      ri.beginPath(); if (k < 4) { ri.moveTo(gx + k * 34 + r() * 6, gy + r() * 8); ri.lineTo(gx + k * 34 + r() * 6, gy + 150 + r() * 8); } else { ri.moveTo(gx - 16, gy + 130); ri.lineTo(gx + 132, gy + 20); } ri.stroke(); }
    risT.needsUpdate = true; };
  desenharRiscos(3);
  const ris = new THREE.Mesh(new THREE.PlaneGeometry(1.2, 0.6), new THREE.MeshStandardMaterial({ map: risT, transparent: true, roughness: 0.9, emissive: '#ffffff', emissiveMap: risT, emissiveIntensity: 0.06 })); ris.position.set(-0.1, 1.45, -1.49); scene.add(ris);
  /* lâmpada nua (halo) sobre a mesa; luz fria fraca de enchimento para ninguém virar mancha preta */
  const luz = pendente(scene, 0.1, 1.95, -0.35, TETO, { k: 9, nua: true, cor: '#ffe2b0' });
  scene.add(new THREE.HemisphereLight('#a8b4c8', '#3a2a1a', 0.55));
  const enche = new THREE.PointLight('#cfd8ff', 1.6, 6, 1.5); enche.position.set(0.6, 1.6, 1.8); scene.add(enche);
  /* gente: você sentado no banco; agente de pé do outro lado da mesa */
  const voce = { o: { ...E.VOCE, sentado: true, humor: 'preocupada' }, h: 1.72 }; voce.r = recorte(voce.o, { altura: 1.72, corte: 0.66, res: 1.6, largura: 800 }); scene.add(voce.r.mesh);
  const ag = { o: { ...E.AGENTES[0], humor: 'brava' }, h: 1.8 }; ag.r = recorte(ag.o, { altura: 1.8, res: 1.6, largura: 700 }); scene.add(ag.r.mesh);
  C = { scene, sol, ceu, desenharCeu, desenharRel, desenharRiscos, luz, voce, ag, caneca, _n: -1, _dia: null,
    visual: { exposicao: 1.0, bloom: { forca: 0.65, raio: 0.5, limiar: 1.0 }, vinheta: 0.6 } };
  return C;
}
const BATE = 43.3; /* "não deixam": o agente bate na mesa (tranco na câmera em ritmo.js) */
function rede(p, a, t) { const q = Math.floor(t * 15); if (p._q === q) return; p._q = q; p.r.redesenhar(a); }
const ESTADOS = {
  /* P22: você cochila (olho fecha, cabeça pende); o agente levanta o braço e bate na mesa em "não deixam"; você acorda assustado */
  cochila(C, t, tl) {
    C.voce.r.mesh.position.set(-0.55, 0.47, -0.3); C.voce.r.mesh.rotation.set(0, 0.55, 0); C.voce.r.mesh.visible = true;
    C.ag.r.mesh.position.set(0.75, 0, -0.55); C.ag.r.mesh.rotation.set(0, -0.6, 0); C.ag.r.mesh.visible = true;
    const dorme = t < BATE, susto = t >= BATE;
    C.voce.r.mesh.rotation.z = dorme ? -0.07 * suave((t - 42.5) / 0.5) : 0;
    rede(C.voce, { piscar: dorme && t > 42.6 ? 1 : 0, suor: susto, boca: susto ? 0.5 : 0, olhar: susto ? 1 : 0, braco: [...bracoAte(-1, 150, 500), ...bracoAte(1, 340, 500)], frente: true }, t);
    const sobe = suave((t - 42.75) / 0.35), desce = suave((t - (BATE - 0.08)) / 0.08);
    const hy = lerp(lerp(560, 230, sobe), 585, desce);
    rede(C.ag, { braco: [0.12, 0.05, ...bracoAte(-1, 90, hy)], olhar: -1, boca: susto ? 0.4 : 0 }, t);
    C.caneca.position.y = MESA + 0.05 + (t > BATE && t < BATE + 0.2 ? 0.04 * Math.sin((t - BATE) * Math.PI / 0.2) : 0);
    C.sol.intensity = 0; C.desenharCeu(false);
  },
  /* P23: dias passando: o relógio gira, a janela acende e apaga, os riscos aumentam de 3 para 23; você ao fundo, de olhos abertos e suando */
  dias(C, t, tl) {
    C.voce.r.mesh.position.set(0.42, 0.47, -0.95); C.voce.r.mesh.rotation.set(0, -0.25, 0.05); C.voce.r.mesh.visible = true; C.ag.r.mesh.visible = false;
    const u = Math.min(1, tl / 1.6), n = Math.round(lerp(3, 23, u));
    if (n !== C._n) { C._n = n; C.desenharRiscos(n); }
    C.desenharRel(0.6 + tl * 26);
    const dia = Math.sin(tl * 9) > 0; if (dia !== C._dia) { C._dia = dia; C.desenharCeu(dia); }
    C.sol.intensity = dia ? 9 : 0;
    rede(C.voce, { piscar: 0, suor: true, boca: 0, olhar: -1, braco: [...bracoAte(-1, 160, 520), ...bracoAte(1, 330, 520)], frente: true }, t);
  },
};
const P = (n, est, cam, op) => plano(n, montar, cam, (K, t, tl) => ESTADOS[est](K, t, tl), op);
export const planos = [
  /* contraplongée lateral, a mesa entre os dois; a lâmpada nua no alto do quadro */
  P(22, 'cochila', { pos: [0.15, 0.95, 1.75], alvo: [0.05, 1.05, -0.4], mm: 26 }),
  /* parede do fundo: riscos e relógio; você à direita; a lâmpada desfocada na frente (camada próxima) */
  P(23, 'dias', { pos: [0.05, 1.45, 0.75], alvo: [0.1, 1.3, -1.5], mm: 26 }),
];

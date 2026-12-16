/* Peças do caso cartucho. Unidade: centímetro. Um mundo só: palco (parede de furinhos + piso de lajotas) e, da
   esquerda para a direita, as estações que a referência mostra em ordem:
   A (x 0)    cartucho em pé, paquímetro, régua, pólvora caindo, explosão riscada, monte queimando (x 4)
   B (x 6,5)  cartucho deitado em corte, pavio, percussor; depois o bloco do cano em volta, manômetro
   D (x 20 a 66) voo da bala, bola oval, cano raiado em corte, bala girando
   E (x 80)   olhos, manômetro e cano comprido (menos de um milésimo de segundo)
   C2 (x 100) segundo bloco em corte: gás para todo lado, estojo inchando, garrafa com rolha
   F (x 130)  pistola em corte com carregador, mola recuperadora, extrator e ejetor
   Cortes: seção extrudada com hachura na frente (z = 0) e metade de trás mais escura, como a referência. */
import { THREE, RAMP, addOutline, lathe, cyl, sph, box, grp, ctex, rnd, setSeed } from '../../../nucleo/core.js';
import { PALETA as P } from '../estilo.js';

const V2 = (p) => new THREE.Vector2(p[0], p[1]);
const esp = (pts) => pts.map(([x, y]) => [-x, y]).reverse();
const espY = (pts) => pts.map(([x, y]) => [x, -y]).reverse();
const ret = (x0, y0, x1, y1) => [[x0, y0], [x1, y0], [x1, y1], [x0, y1]];
export const toon = (cor, o = {}) => new THREE.MeshToonMaterial({ color: cor, gradientMap: RAMP, ...o });

/* hachura diagonal (corte) */
const hachCache = new Map();
export function hach(cor, risco, dens = 4) {
  const k = cor + risco + dens; if (hachCache.has(k)) return hachCache.get(k);
  const t = ctex(64, 64, (x, w, h) => { x.fillStyle = cor; x.fillRect(0, 0, w, h); x.strokeStyle = risco; x.lineWidth = 7;
    for (let c = -w; c <= 2 * w; c += w / 2) { x.beginPath(); x.moveTo(c, h); x.lineTo(c + h, 0); x.stroke(); } });
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(dens, dens);
  const m = toon('#ffffff', { map: t }); hachCache.set(k, m); return m;
}
/* seção extrudada: frente em z = zf, espessura prof para trás */
export function secao(pts, prof, mat, o = {}) {
  const s = new THREE.Shape(pts.map(V2)); for (const f of o.furos || []) s.holes.push(new THREE.Path(f.map(V2)));
  const g = new THREE.ExtrudeGeometry(s, { depth: prof, bevelEnabled: false, curveSegments: 16 }); g.translate(0, 0, (o.zf ?? 0) - prof);
  const m = new THREE.Mesh(g, mat.isMaterial ? mat : toon(mat)); m.castShadow = true; m.receiveShadow = true;
  if (o.out !== false) addOutline(m, true); if (o.pos) m.position.set(...o.pos); if (o.parent) o.parent.add(m); return m;
}
function fundo(w, h, cor, pos, parent) { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), toon(cor)); m.position.set(...pos); m.receiveShadow = true; parent.add(m); return m; }

/* ---------- palco ---------- */
function palco(scene) {
  setSeed(11);
  const furos = ctex(256, 256, (x, w, h) => { x.fillStyle = P.parede; x.fillRect(0, 0, w, h); x.fillStyle = P.paredeFuro;
    for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) { x.beginPath(); x.arc((i + 0.5) * w / 8, (j + 0.5) * h / 8, 4.2, 0, 7); x.fill(); } }, { rep: [60, 24] });
  const parede = new THREE.Mesh(new THREE.PlaneGeometry(300, 120), toon('#ffffff', { map: furos })); parede.position.set(70, 40, -30); parede.receiveShadow = true; scene.add(parede);
  const laj = ctex(256, 256, (x, w, h) => { x.fillStyle = P.piso; x.fillRect(0, 0, w, h); x.strokeStyle = P.pisoJunta; x.lineWidth = 6; x.strokeRect(0, 0, w, h);
    for (let i = 0; i < 40; i++) { x.fillStyle = 'rgba(160,140,100,0.12)'; x.beginPath(); x.arc(rnd() * w, rnd() * h, 3 + rnd() * 10, 0, 7); x.fill(); } }, { rep: [30, 6] });
  const piso = new THREE.Mesh(new THREE.PlaneGeometry(300, 60), toon('#ffffff', { map: laj })); piso.rotation.x = -Math.PI / 2; piso.position.set(70, 0, 0); piso.receiveShadow = true; scene.add(piso);
  scene.background = new THREE.Color(P.parede);
  scene.add(new THREE.HemisphereLight('#fffaf0', '#c9b994', 1.25));
  const sol = new THREE.DirectionalLight('#ffffff', 1.9); sol.position.set(-20, 60, 50); sol.castShadow = true;
  sol.shadow.mapSize.set(2048, 2048); Object.assign(sol.shadow.camera, { left: -40, right: 40, top: 40, bottom: -40, near: 1, far: 200 }); sol.shadow.bias = -0.0008; sol.shadow.normalBias = 0.02;
  scene.add(sol, sol.target); return sol;
}

/* ---------- cartucho 9 x 19 (medidas reais em cm) ---------- */
const ESTOJO_EXT = [[0.001, 0], [0.4825, 0], [0.4825, 0.12], [0.40, 0.16], [0.40, 0.20], [0.4825, 0.25], [0.4765, 1.915], [0.4365, 1.915], [0.4365, 1.7]];
const ESTOJO_INT = [[0.04, 0.35], [0.38, 0.35], [0.44, 0.45], [0.4365, 1.915]];
const SEC_DIR = [[0.04, 0.35], [0.04, 0.12], [0.22, 0.12], [0.22, 0.0], [0.4825, 0.0], [0.4825, 0.12], [0.40, 0.16], [0.40, 0.20], [0.4825, 0.25], [0.4765, 1.915], [0.4365, 1.915], [0.44, 0.45], [0.38, 0.35]];
const BALA_P = [[0.001, 0], [0.4505, 0], [0.4505, 0.85], [0.44, 0.95], [0.40, 1.12], [0.33, 1.28], [0.23, 1.42], [0.12, 1.51], [0.001, 1.555]];
export const BASE_BALA = 1.415, COMPR = 2.97, BOCA = 1.915;
export const bala = (cor = P.bala) => lathe(BALA_P, cor, { seg: 40 });
export const estojoInteiro = () => { const g = new THREE.Group(); g.add(lathe(ESTOJO_EXT, P.latao, { seg: 40 })); cyl(0.2, 0.2, 0.02, P.espoleta, { pos: [0, -0.004, 0], parent: g, out: false }); return g; };
export function cartuchoInteiro(parent) {
  const g = grp(parent); const estojo = estojoInteiro(); g.add(estojo); const b = bala(); b.position.y = BASE_BALA; g.add(b); return { g, estojo, bala: b };
}
/* grãos (pólvora que vira gás): InstancedMesh com posições guardadas; ordem de baixo para cima */
function graos(n, r, gerar, parent) {
  const m = new THREE.InstancedMesh(new THREE.SphereGeometry(r, 8, 6), toon('#ffffff'), n); m.castShadow = false;
  const pos = []; for (let i = 0; i < n; i++) pos.push(gerar(i)); pos.sort((a, b) => a[1] - b[1]);
  const M4 = new THREE.Matrix4(); const C = new THREE.Color();
  pos.forEach((p, i) => { M4.makeTranslation(...p); m.setMatrixAt(i, M4); m.setColorAt(i, C.set(i % 3 ? P.polvora : P.polvoraClara)); });
  m.userData.pos = pos; parent.add(m); return m;
}
/* cartucho em corte, em pé (eixo y, fundo em y = 0) */
export function cartuchoCorte(parent) {
  const g = grp(parent); const corpo = grp(g);
  const hL = hach(P.lataoCorte, P.lataoEsc, 7);
  secao(SEC_DIR, 0.06, hL, { parent: corpo, zf: 0.03 }); secao(esp(SEC_DIR), 0.06, hL, { parent: corpo, zf: 0.03 });
  const tras = new THREE.Mesh(new THREE.LatheGeometry(ESTOJO_INT.map(V2), 32, Math.PI / 2, Math.PI), toon(P.lataoFundo, { side: THREE.DoubleSide })); corpo.add(tras);
  const trasExt = new THREE.Mesh(new THREE.LatheGeometry(ESTOJO_EXT.map(V2), 32, Math.PI / 2, Math.PI), toon(P.latao, { side: THREE.DoubleSide })); trasExt.scale.setScalar(0.999); corpo.add(trasExt);
  const espoleta = grp(g); secao(ret(-0.2, 0.004, 0.2, 0.115), 0.08, hach(P.espoleta, '#9aa1a8', 7), { parent: espoleta, zf: 0.04 });
  secao(ret(-0.14, 0.075, 0.14, 0.112), 0.02, toon(P.espoletaMassa), { parent: espoleta, zf: 0.06, out: false });
  setSeed(5);
  const polvora = graos(170, 0.05, () => { const y = 0.39 + rnd() * 1.0; const rr = (y < 0.45 ? 0.3 : 0.38) * Math.sqrt(rnd()); const a = Math.PI / 2 + rnd() * Math.PI; return [Math.sin(a) * rr, y, Math.min(0.0, Math.cos(a) * rr)]; }, g);
  const b = bala(); b.position.y = BASE_BALA; g.add(b);
  return { g, corpo, espoleta, polvora, bala: b };
}

/* ---------- ferramentas de medir ---------- */
export function paquimetro(parent) {
  const g = grp(parent); const aco = P.paquimetro;
  box(5.2, 0.42, 0.12, aco, { pos: [0.4, 0, 0], parent: g, r: 0.03 });
  for (let i = 0; i < 24; i++) box(0.015, i % 5 ? 0.1 : 0.18, 0.01, P.reguaRisco, { pos: [-1.6 + i * 0.18, 0.12, 0.065], parent: g, out: false, r: 0 });
  const fixa = grp(g, [-1.95, 0, 0]); box(0.28, 1.5, 0.12, aco, { pos: [0, -0.62, 0], parent: fixa, r: 0.03 });
  const movel = grp(g, [0, 0, 0]); box(0.28, 1.5, 0.12, aco, { pos: [0, -0.62, 0], parent: movel, r: 0.03 });
  box(1.5, 0.8, 0.22, P.paquimetroEsc, { pos: [0.75, 0.05, 0.05], parent: movel, r: 0.08 });
  box(0.95, 0.38, 0.02, '#cfe3c8', { pos: [0.75, 0.1, 0.17], parent: movel, out: false, r: 0 });
  return { g, fixa, movel };
}
export function regua(parent) {
  const g = grp(parent); box(0.55, 2.6, 0.1, P.regua, { pos: [0, 1.3, 0], parent: g, r: 0.03 });
  for (let i = 0; i <= 25; i++) box(i % 5 ? 0.14 : 0.26, 0.012, 0.01, P.reguaRisco, { pos: [0.27 - (i % 5 ? 0.07 : 0.13), i * 0.1, 0.055], parent: g, out: false, r: 0 });
  return g;
}

/* ---------- pólvora no chão, explosão, fumaça, jato de grãos ---------- */
export function montePolvora(parent) { setSeed(9); return graos(110, 0.07, () => { const r = Math.sqrt(rnd()) * 0.9, a = rnd() * 7; return [Math.cos(a) * r, 0.05 + (0.9 - r) * 0.45 * rnd(), Math.sin(a) * r * 0.6]; }, parent); }
export function explosao(parent) {
  const g = grp(parent); const estrela = (n, r1, r2) => { const pts = []; for (let i = 0; i < n * 2; i++) { const a = i * Math.PI / n, r = i % 2 ? r2 : r1 * (0.85 + 0.3 * ((i * 37) % 7) / 7); pts.push([Math.cos(a) * r, Math.sin(a) * r]); } return pts; };
  secao(estrela(11, 2.4, 1.45), 0.2, toon(P.explosao3), { parent: g, zf: 0 }); secao(estrela(9, 1.7, 1.05), 0.2, toon(P.explosao2), { parent: g, zf: 0.2 });
  secao(estrela(7, 1.0, 0.6), 0.2, toon(P.explosao1), { parent: g, zf: 0.4 }); return g;
}
export function fumacas(parent, n = 7) { const l = []; for (let i = 0; i < n; i++) l.push(sph(0.35 + (i % 3) * 0.12, P.fumaca, { parent, seg: 14, seg2: 10 })); return l; }
export function jatoGraos(parent) { setSeed(21); return graos(70, 0.05, (i) => [(rnd() - 0.5) * 0.18, i * 0.07, (rnd() - 0.5) * 0.1], parent); }

/* ---------- bloco do cano em corte (eixo x, fundo do estojo em x = 0) ---------- */
export function blocoCano(parent, { cano = 12, raiado = false } = {}) {
  const g = grp(parent); const hB = hach(P.bloco, P.blocoHach, 1.6), hF = hach(P.ferrolho, P.ferrolhoHach, 1.6);
  const fim = 3.6 + cano;
  const cima = [[0, 0.49], [1.95, 0.49], [2.1, 0.455], [3.6, 0.455], [3.6, 1.6], [0, 1.6]];
  secao(cima, 1.0, hB, { parent: g }); secao(espY(cima), 1.0, hB, { parent: g });
  const caneC = [[3.6, 0.455], [fim, 0.455], [fim, 0.85], [3.6, 0.85]]; secao(caneC, 1.0, hB, { parent: g }); secao(espY(caneC), 1.0, hB, { parent: g });
  /* ferrolho (culatra) à esquerda, com o canal do percussor */
  const culatra = grp(g);
  secao(ret(-5, 0.15, 0, 1.6), 1.0, hF, { parent: culatra }); secao(ret(-5, -1.6, 0, -0.15), 1.0, hF, { parent: culatra }); secao(ret(-5, -0.15, -4.4, 0.15), 1.0, hF, { parent: culatra });
  fundo(5, 0.3, P.ferrolhoFundo, [-2.5, 0, -0.9], culatra);
  const percussor = grp(culatra, [0, 0, 0]); cyl(0.11, 0.11, 3.9, P.laranja, { rot: [0, 0, Math.PI / 2], pos: [-2.4, 0, -0.2], parent: percussor });
  cyl(0.06, 0.11, 0.12, P.laranja, { rot: [0, 0, -Math.PI / 2], pos: [-0.4, 0, -0.2], parent: percussor, out: false });
  /* fundo do furo (metade de trás) */
  const alma = raiado ? toon('#ffffff', { map: raias() }) : toon(P.alma);
  const almaM = new THREE.Mesh(new THREE.PlaneGeometry(fim, 0.98), alma); almaM.position.set(fim / 2, 0, -0.55); almaM.receiveShadow = true; g.add(almaM);
  if (raiado) { almaM.material.map.repeat.set(fim / 1.2, 1); }
  /* came de baixo (a peça cinza curva da referência) */
  secao([[0.4, -1.6], [2.6, -1.6], [2.4, -2.3], [1.6, -2.6], [0.8, -2.3]], 1.0, hach(P.ferrolho, P.ferrolhoHach, 1.6), { parent: g });
  return { g, culatra, percussor, fim, alma: almaM };
}
function raias() {
  const t = ctex(128, 64, (x, w, h) => { x.fillStyle = P.alma; x.fillRect(0, 0, w, h); x.fillStyle = P.raia;
    for (let k = -1; k < 3; k++) { x.beginPath(); x.moveTo(k * w / 2, h); x.lineTo(k * w / 2 + w * 0.18, h); x.lineTo(k * w / 2 + w * 0.18 + w * 0.5, 0); x.lineTo(k * w / 2 + w * 0.5, 0); x.closePath(); x.fill(); } });
  t.wrapS = t.wrapT = THREE.RepeatWrapping; return t;
}
/* manômetro: cano fino, mostrador com faixas verde / amarela / vermelha, ponteiro */
export function manometro(parent, altura = 2.2) {
  const g = grp(parent); cyl(0.22, 0.22, altura, P.manometro, { pos: [0, altura / 2, -0.4], parent: g });
  const caixa = grp(g, [0, altura + 1.3, -0.4]); cyl(1.4, 1.4, 0.5, P.manometro, { rot: [Math.PI / 2, 0, 0], parent: caixa });
  const face = ctex(256, 256, (x, w) => { const c = w / 2; x.fillStyle = P.mostrador; x.beginPath(); x.arc(c, c, c, 0, 7); x.fill();
    const arco = (a0, a1, cor) => { x.strokeStyle = cor; x.lineWidth = 22; x.beginPath(); x.arc(c, c, c * 0.72, a0, a1); x.stroke(); };
    const A0 = Math.PI * 0.75, A1 = Math.PI * 2.25, L = A1 - A0; arco(A0, A0 + L * 0.5, P.verde); arco(A0 + L * 0.5, A0 + L * 0.75, P.amarelo); arco(A0 + L * 0.75, A1, P.vermelho);
    x.strokeStyle = '#2a2a30'; x.lineWidth = 5; for (let i = 0; i <= 10; i++) { const a = A0 + L * i / 10; x.beginPath(); x.moveTo(c + Math.cos(a) * c * 0.5, c + Math.sin(a) * c * 0.5); x.lineTo(c + Math.cos(a) * c * 0.6, c + Math.sin(a) * c * 0.6); x.stroke(); } });
  const fm = new THREE.Mesh(new THREE.CircleGeometry(1.25, 40), toon('#ffffff', { map: face })); fm.position.z = 0.26; caixa.add(fm);
  const ponteiro = grp(caixa, [0, 0, 0.3]); box(0.12, 1.05, 0.04, P.ponteiro, { pos: [0, 0.45, 0], parent: ponteiro, out: false, r: 0 }); cyl(0.16, 0.16, 0.08, '#2a2a30', { rot: [Math.PI / 2, 0, 0], parent: ponteiro, out: false });
  return { g, ponteiro };
}
/* nuvem de gás: bolinhas vermelhas, laranja e amarelas */
export function nuvemGas(parent, n = 90) {
  const m = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 10, 8), toon('#ffffff'), n); const C = new THREE.Color(); const cores = [P.gas1, P.gas2, P.gas3];
  setSeed(31); m.userData.sem = []; for (let i = 0; i < n; i++) { m.setColorAt(i, C.set(cores[i % 3])); m.userData.sem.push([rnd(), rnd(), rnd(), rnd()]); }
  m.count = 0; parent.add(m); return m;
}

/* ---------- voo: bola oval, cano raiado, olhos ---------- */
export function bolaOval(parent) {
  const pts = []; for (let i = 0; i <= 18; i++) { const y = -2.0 + 4.0 * i / 18; pts.push([Math.max(0.001, 1.25 * Math.pow(1 - (y / 2.0) ** 2, 0.62)), y]); }
  const g = grp(parent); lathe(pts, P.bola, { parent: g, seg: 32 }); box(0.12, 1.5, 0.12, P.bolaCost, { pos: [0, 0, 1.2], parent: g, r: 0.04 });
  for (let i = 0; i < 5; i++) box(0.5, 0.08, 0.1, P.bolaCost, { pos: [0, -0.6 + i * 0.3, 1.22], parent: g, r: 0.02 }); return g;
}
export function olhos(parent) {
  const g = grp(parent); const l = [];
  for (const s of [-1, 1]) { const o = grp(g, [s * 2.3, 0, 0]); sph(1.9, P.olhoBranco, { parent: o, seg: 32, seg2: 24 });
    const iris = grp(o); cyl(0.95, 0.95, 0.1, P.iris, { rot: [Math.PI / 2, 0, 0], pos: [0, 0, 1.82], parent: iris, out: false }); cyl(0.5, 0.5, 0.12, P.pupila, { rot: [Math.PI / 2, 0, 0], pos: [0, 0, 1.86], parent: iris, out: false });
    sph(0.18, '#ffffff', { pos: [0.3, 0.32, 1.95], parent: iris, out: false });
    const palp = grp(o); sph(1.97, P.palpebra, { parent: palp, theta: Math.PI * 0.5, seg: 32 }); palp.rotation.x = -Math.PI * 0.62;
    const sob = grp(o, [0, 2.4, 0.6]); box(2.6, 0.38, 0.4, P.sobrancelha, { parent: sob, r: 0.16 });
    l.push({ o, iris, palp, sob }); }
  return { g, l };
}

/* ---------- garrafa com rolha ---------- */
export function garrafa(parent) {
  const g = grp(parent); lathe([[0.001, 0], [1.4, 0], [1.45, 0.2], [1.45, 4.2], [1.2, 5.0], [0.55, 5.6], [0.5, 7.0], [0.58, 7.15], [0.5, 7.25], [0.4, 7.25], [0.4, 6.0]], P.garrafa, { parent: g, seg: 32 });
  const rolha = grp(g, [0, 7.0, 0]); cyl(0.44, 0.38, 1.0, P.rolha, { pos: [0, 0.35, 0], parent: rolha }); return { g, rolha };
}

/* ---------- pistola em corte (origem = fundo da câmara, cano na horizontal) ---------- */
const QM = 0.1714; /* inclinação do cabo: x anda 0,1714 por cm descido */
const xf = (y) => 0.6 + (y + 1) * QM, xb = (y) => -3.0 + (y + 1) * QM;
export const FERROLHO_CURSO = 3.3;
export function pistola(parent) {
  const g = grp(parent);
  const hA = hach(P.armacao, P.armacaoHach, 0.9), hS = hach(P.ferrolho, P.ferrolhoHach, 0.9), hB = hach(P.bloco, P.blocoHach, 0.9), hC = hach(P.carregador, '#2c3038', 0.9);
  /* armação (verde): fundo inteiro atrás + seções na frente */
  const arm = grp(g);
  secao([[-6.3, -1.0], [10.2, -1.0], [10.2, -2.4], [1.5, -2.4], [-0.3, -11.5], [-6.3, -11.5], [-5.7, -5]], 0.3, toon(P.armacaoFundo), { parent: arm, zf: -1.3, out: false });
  secao([[0.6, -1], [1.0, -1], [1.0, -2.05], [10.2, -2.05], [10.2, -2.4], [1.5, -2.4], [-0.3, -11.5], [-1.2, -11.5]], 1.0, hA, { parent: arm });
  secao([[-6.3, -1.0], [-3.0, -1.0], [-4.8, -11.5], [-6.3, -11.5], [-5.7, -5]], 1.0, hA, { parent: arm });
  secao([[6.6, -2.4], [7.2, -2.4], [7.2, -4.7], [6.4, -5.4], [1.1, -5.4], [1.0, -4.8], [6.0, -4.8], [6.6, -4.3]], 1.0, hA, { parent: arm });
  secao([[3.0, -2.4], [3.6, -2.4], [4.0, -3.4], [3.8, -4.4], [3.4, -4.4], [3.4, -3.5]], 0.6, toon(P.armacaoFundo), { parent: arm, zf: -0.2 });
  const ejetor = secao([[-2.9, -1.0], [-2.2, -1.0], [-2.2, -0.42], [-2.5, -0.3], [-2.9, -0.55]], 0.4, toon(P.laranja), { parent: arm, zf: 0.25 });
  cyl(0.12, 0.12, 7.4, P.aco, { rot: [0, 0, Math.PI / 2], pos: [6.2, -1.55, -0.5], parent: arm }); /* guia da mola */
  box(0.3, 1.0, 1.0, P.aco, { pos: [2.6, -1.55, -0.5], parent: arm, r: 0.04 });
  /* carregador e cartuchos */
  const car = grp(g);
  secao([[xb(-1.2), -1.2], [xb(-1.2) + 0.25, -1.2], [xb(-11.5) + 0.25, -11.5], [xb(-11.5), -11.5]], 0.8, hC, { parent: car, zf: 0.05 });
  secao([[xf(-1.6) - 0.25, -1.6], [xf(-1.6), -1.6], [xf(-11.5), -11.5], [xf(-11.5) - 0.25, -11.5]], 0.8, hC, { parent: car, zf: 0.05 });
  secao(ret(xb(-11.5) - 0.3, -12.3, xf(-11.5) + 0.3, -11.5), 1.2, toon(P.carregador), { parent: car, zf: 0.2 });
  secao([[xb(-1.2), -1.2], [xf(-1.6), -1.6], [xf(-11.5), -11.5], [xb(-11.5), -11.5]], 0.2, toon(P.carregadorFundo), { parent: car, zf: -1.1, out: false });
  const pilha = grp(car); const cartuchos = [];
  for (let k = 0; k < 9; k++) { const c = deitado(); const y = -1.6 - k * 0.86; c.position.set((xf(y) + xb(y)) / 2 - COMPR / 2 + (k % 2 ? -0.12 : 0.12), y, 0); pilha.add(c); cartuchos.push(c); }
  const transportador = secao(ret(-1.6, -0.18, 1.6, 0.18), 0.9, toon(P.transportador), { parent: car }); transportador.position.set((xf(-9.6) + xb(-9.6)) / 2, -9.6, 0);
  const molaCar = grp(car);
  /* cano (pivô perto da boca) */
  const canoPiv = grp(g, [7, 0, 0]); const cano = grp(canoPiv, [-7, 0, 0]);
  const cc = [[0, 0.49], [1.95, 0.49], [2.1, 0.455], [10.5, 0.455], [10.5, 0.72], [1.7, 0.72], [1.6, 1.0], [0, 1.0]]; secao(cc, 1.0, hB, { parent: cano });
  secao([[0, -0.49], [1.95, -0.49], [2.1, -0.455], [10.5, -0.455], [10.5, -0.72], [2.4, -0.72], [2.2, -1.3], [1.2, -1.45], [0.4, -0.95], [0, -0.95]].reverse(), 1.0, hB, { parent: cano });
  fundo(10.5, 0.98, P.alma, [5.25, 0, -0.55], cano);
  /* ferrolho */
  const fer = grp(g);
  secao([[-6.0, -1], [0, -1], [0, 1], [0.5, 1], [0.5, 2], [-6.0, 2]], 1.1, hS, { parent: fer, zf: 0.15, furos: [ret(-4.6, -0.14, -0.4, 0.14)] });
  secao(ret(-0.9, -1.38, 0, -1.0), 1.1, hS, { parent: fer, zf: 0.15 });
  secao([[4.5, 1], [10.3, 1], [10.3, 0.75], [11.3, 0.75], [11.3, 2], [4.5, 2]], 1.1, hS, { parent: fer, zf: 0.15 });
  secao(ret(10.3, -2.1, 11.3, -0.75), 1.1, hS, { parent: fer, zf: 0.15 });
  secao(ret(-6.0, -1, 11.3, 2), 0.2, toon(P.ferrolhoFundo), { parent: fer, zf: -1.15, out: false });
  const percussor = cyl(0.1, 0.1, 4.0, P.laranja, { rot: [0, 0, Math.PI / 2], pos: [-2.5, 0, 0.0], parent: fer });
  const extrator = secao([[-1.6, 0.5], [0.15, 0.5], [0.15, 0.34], [0.02, 0.34], [0.0, 0.44], [-1.6, 0.66]], 0.4, toon(P.laranja), { parent: fer, zf: 0.3 });
  box(0.5, 0.35, 0.6, P.ferrolhoFundo, { pos: [-5.2, 2.15, -0.5], parent: fer, r: 0.05 }); box(0.5, 0.3, 0.6, P.ferrolhoFundo, { pos: [10.8, 2.12, -0.5], parent: fer, r: 0.05 });
  /* estojo vazio e mola recuperadora */
  const estojo = estojoInteiro(); estojo.rotation.z = -Math.PI / 2; g.add(estojo);
  const mola = new THREE.Mesh(new THREE.BufferGeometry(), toon(P.mola)); mola.castShadow = true; mola.position.set(2.75, -1.55, -0.5); g.add(mola); mola.userData.L = 0;
  return { g, arm, ejetor, car, pilha, cartuchos, transportador, molaCar, canoPiv, cano, fer, percussor, extrator, estojo, mola };
}
export function deitado() { const g = new THREE.Group(); const c = cartuchoInteiro(g); c.g.rotation.z = -Math.PI / 2; return g; }
/* mola em hélice refeita só quando o comprimento muda (escala esticada deforma o arame) */
export function molaComprimento(m, L, { r = 0.42, voltas = 14, fio = 0.07 } = {}) {
  if (Math.abs(m.userData.L - L) < 0.01) return; m.userData.L = L;
  const pts = []; for (let i = 0; i <= voltas * 16; i++) { const u = i / (voltas * 16), a = u * voltas * Math.PI * 2; pts.push(new THREE.Vector3(u * L, Math.sin(a) * r, Math.cos(a) * r)); }
  m.geometry.dispose(); m.geometry = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), voltas * 16, fio, 6, false);
}

/* ---------- mundo ---------- */
import { B_POS, C2_POS, F_POS, E_POS, RAIADO_POS, GIRO_POS } from './posicoes.js';
export { B_POS, C2_POS, F_POS, E_POS, RAIADO_POS, GIRO_POS };
export function montarMundo(renderer) {
  const scene = new THREE.Scene(); const sol = palco(scene); const M = { scene, sol };
  M.inteiro = cartuchoInteiro(scene);
  M.corte = cartuchoCorte(scene);
  M.paq = paquimetro(scene); M.regua = regua(scene);
  M.monte = grp(scene, [4.2, 0, 0.6]); M.monteG = montePolvora(M.monte);
  M.expl = explosao(scene); M.fumacas = fumacas(scene); M.jato = grp(scene); M.jatoG = jatoGraos(M.jato);
  M.pavio = new THREE.Mesh(new THREE.BufferGeometry(), toon(P.pavio)); M.pavio.castShadow = true; scene.add(M.pavio);
  M.faisca = grp(scene); for (let i = 0; i < 8; i++) { const s = box(0.06, 0.32, 0.04, P.amarelo, { parent: M.faisca, r: 0, out: false }); s.rotation.z = i * Math.PI / 4; s.position.set(Math.sin(-i * Math.PI / 4) * 0.35, Math.cos(i * Math.PI / 4) * 0.35, 0.1); }
  M.bloco = blocoCano(scene, { cano: 12 }); M.bloco.g.position.set(...B_POS);
  M.mano = manometro(M.bloco.g, 2.0); M.mano.g.position.set(1.2, 1.6, 0);
  M.gas = nuvemGas(scene, 110);
  M.balaVoo = bala(); scene.add(M.balaVoo);
  M.bolaOval = bolaOval(scene);
  M.raiado = blocoCano(scene, { cano: 8, raiado: true }); M.raiado.g.position.set(...RAIADO_POS); M.raiado.culatra.visible = false;
  M.balaGiro = bala(); scene.add(M.balaGiro); { const m = M.balaGiro; for (let i = 0; i < 6; i++) { const r = box(0.05, 0.86, 0.03, P.balaEsc, { r: 0, out: false }); const a = i * Math.PI / 3; r.position.set(Math.sin(a) * 0.452, 0.42, Math.cos(a) * 0.452); r.rotation.set(0, a, 0.12); m.add(r); } }
  M.redemoinho = new THREE.Mesh(new THREE.BufferGeometry(), toon(P.gas3)); scene.add(M.redemoinho);
  M.E = grp(scene, E_POS); M.olhos = olhos(M.E); M.olhos.g.position.set(1, 8.0, 0); M.olhos.g.scale.setScalar(0.6);
  M.canoLongo = blocoCano(M.E, { cano: 16 }); M.canoLongo.g.position.set(-5, 0, 0); M.manoE = manometro(M.canoLongo.g, 1.8); M.manoE.g.position.set(1.2, 1.6, 0);
  M.balaE = bala(); M.E.add(M.balaE);
  M.c2 = blocoCano(scene, { cano: 12 }); M.c2.g.position.set(...C2_POS); M.manoC2 = manometro(M.c2.g, 2.0); M.manoC2.g.position.set(1.2, 1.6, 0);
  M.corte2 = cartuchoCorte(M.c2.g); M.corte2.g.rotation.z = -Math.PI / 2; M.corte2.bala.visible = false; M.corte2.polvora.visible = false;
  M.gas2 = nuvemGas(M.c2.g, 120);
  M.garrafa = garrafa(scene); M.garrafa.g.position.set(C2_POS[0] + 5.5, 0, 3);
  M.pist = pistola(scene); M.pist.g.position.set(...F_POS);
  M.todos = [M.inteiro.g, M.corte.g, M.paq.g, M.regua, M.monte, M.expl, M.jato, M.pavio, M.faisca, M.bloco.g, M.gas, M.balaVoo, M.bolaOval, M.raiado.g, M.balaGiro, M.redemoinho, M.E, M.c2.g, M.garrafa.g, M.pist.g, ...M.fumacas];
  return M;
}

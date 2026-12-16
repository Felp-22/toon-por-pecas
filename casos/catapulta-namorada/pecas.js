/* Peças do caso catapulta-namorada: personagens (Caio e Bia), parque e a catapulta.
   Tudo feito com as primitivas do núcleo; nenhuma imagem de fora. */
import { THREE, T, B, box, cyl, sph, capsule, cone, lathe, torus, grp, plane, ctex, speckle, fitText, Tube, FONT, rnd, setSeed, addOutline, RAMP } from '../../nucleo/core.js';
import { PALETA as C, TEXTOS } from './estilo.js';
export { C };

/* ============================ personagem ============================
   Boneco de brinquedo de 1,2 m, olhando para +z, pés em y=0.
   Pose: { la/ra: [frente, lado, cotovelo], ll/rl: [frente, joelho], cab: [vira, acena, inclina], tronco: [inclina, vira],
           sob: -1 brava .. 0 .. 1 triste, boca: 'sorriso'|'triste'|'neutra'|'aberta', abre: 0..1, olhar: [x,y], lagrima: 0..1, olhos: 1 aberto .. 0 fechado } */
export const POSE_EM_PE = { la: [0.05, 0.12, 0.15], ra: [0.05, 0.12, 0.15], ll: [0, 0], rl: [0, 0], cab: [0, 0, 0], tronco: [0, 0], sob: 0, boca: 'neutra', abre: 0, olhar: [0, 0], lagrima: 0, olhos: 1 };
export const POSE_SENTADO = { ...POSE_EM_PE, ll: [1.5, 1.5], rl: [1.5, 1.5], la: [0.75, 0.15, 0.55], ra: [0.75, 0.15, 0.55] };

export function boneco(o) {
  const raiz = grp(); const corpo = grp(raiz);
  const pele = o.pele || C.pele;
  /* pernas: quadril -> joelho -> tornozelo */
  const perna = (s) => {
    const q = grp(corpo, [s * 0.088, 0.5, 0]); const j = grp(q, [0, -0.215, 0]); const t = grp(j, [0, -0.215, 0]);
    const pe = grp(t, [0, -0.025, 0.035]);
    box(0.12, 0.085, 0.2, o.tenis, { parent: pe, r: 0.035 });
    box(0.125, 0.025, 0.205, o.sola || C.sola, { parent: pe, pos: [0, -0.045, 0], r: 0.01 });
    const coxa = new Tube(T(o.calca), 8, 12), canela = new Tube(T(o.calca), 8, 12); raiz.add(coxa.mesh, canela.mesh);
    return { q, j, t, coxa, canela };
  };
  const L = perna(1), R = perna(-1);
  /* tronco */
  const tr = grp(corpo, [0, 0.5, 0]);
  lathe([[0, -0.1], [0.135, -0.1], [0.162, -0.04], [0.16, 0.05]], o.calca, { parent: tr });
  lathe([[0, 0.02], [0.163, 0.02], [0.172, 0.12], [0.166, 0.24], [0.145, 0.32], [0.085, 0.37], [0, 0.375]], o.camisa, { parent: tr });
  if (o.gola) torus(0.075, 0.018, o.gola, { parent: tr, pos: [0, 0.365, 0], rot: [Math.PI / 2, 0, 0], seg: 20 });
  cyl(0.05, 0.055, 0.08, pele, { parent: tr, pos: [0, 0.39, 0] });
  /* braços: ombro -> cotovelo -> punho */
  const braco = (s) => {
    const om = grp(tr, [s * 0.185, 0.3, 0]); const giro = grp(om); const co = grp(giro, [0, -0.165, 0]); const pu = grp(co, [0, -0.155, 0]);
    sph(0.058, pele, { parent: pu, pos: [0, -0.035, 0] });
    sph(0.022, pele, { parent: pu, pos: [-s * 0.045, -0.02, 0.02] });
    const sup = new Tube(T(o.manga || o.camisa), 8, 12), ant = new Tube(T(o.mangaLonga ? (o.manga || o.camisa) : pele), 8, 12); raiz.add(sup.mesh, ant.mesh);
    if (!o.mangaLonga) torus(0.05, 0.014, o.manga || o.camisa, { parent: co, pos: [0, 0.07, 0], rot: [Math.PI / 2, 0, 0], seg: 16, out: false });
    return { om, giro, co, pu, sup, ant, s };
  };
  const LA = braco(1), RA = braco(-1);
  /* cabeça (gira no pescoço) */
  const pesc = grp(tr, [0, 0.4, 0]); const cab = grp(pesc, [0, 0.27, 0]);
  sph(0.28, pele, { parent: cab, seg: 40, seg2: 28 });
  for (const s of [1, -1]) sph(0.06, pele, { parent: cab, pos: [s * 0.272, -0.01, 0], scl: [0.55, 1, 0.8] });
  sph(0.03, pele, { parent: cab, pos: [0, -0.04, 0.282], scl: [1.1, 0.9, 0.8], out: false });
  /* olhos */
  const olhos = [];
  for (const s of [1, -1]) {
    const g = grp(cab, [s * 0.098, 0.035, 0.232]);
    const esc = sph(0.062, '#ffffff', { parent: g, scl: [0.85, 1, 0.55] });
    const iris = sph(0.04, C.olhoIris, { parent: g, pos: [0, 0, 0.027], scl: [1, 1.05, 0.45], out: false });
    sph(0.012, '#ffffff', { parent: iris, pos: [0.012, 0.014, 0.035], out: false }).material = B('#ffffff');
    const palp = sph(0.066, pele, { parent: g, theta: Math.PI / 2, scl: [0.9, 1.05, 0.62], out: false }); palp.rotation.x = -Math.PI / 2; palp.visible = false;
    if (o.cilios) for (const k of [0, 1]) box(0.05, 0.012, 0.012, C.cabelo, { parent: g, pos: [s * (0.045 + k * 0.012), 0.045 + k * 0.012, 0.02], rot: [0, 0, s * (0.5 + k * 0.4)], r: 0.004, out: false });
    const sob = grp(cab, [s * 0.098, 0.13, 0.245]);
    box(0.1, 0.024, 0.024, o.sobrancelha || C.cabelo, { parent: sob, r: 0.01 });
    olhos.push({ g, iris, palp, sob, s });
  }
  if (o.bochecha) for (const s of [1, -1]) { const b = sph(0.045, o.bochecha, { parent: cab, pos: [s * 0.17, -0.08, 0.215], scl: [1, 0.6, 0.3], out: false }); b.material = T(o.bochecha, { transparent: true, opacity: 0.55 }); }
  /* boca */
  const boca = grp(cab, [0, -0.135, 0.243]);
  const corBoca = o.labio || C.boca;
  const sorriso = torus(0.065, 0.013, corBoca, { parent: boca, rot: [0.25, 0, Math.PI], arc: Math.PI, seg: 20, out: false });
  sorriso.rotation.z = Math.PI * 1.08; sorriso.position.y = 0.04;
  const triste = torus(0.05, 0.012, corBoca, { parent: boca, rot: [0.1, 0, 0.14], arc: Math.PI * 0.85, seg: 20, out: false }); triste.position.y = -0.04;
  const neutra = box(0.06, 0.014, 0.014, corBoca, { parent: boca, r: 0.006, out: false });
  const aberta = sph(0.05, '#3a1012', { parent: boca, scl: [1.1, 0.8, 0.35], out: false });
  const lingua = sph(0.03, '#e46a6a', { parent: aberta, pos: [0, -0.35, 0.3], scl: [1, 0.5, 0.5], out: false });
  const lagrima = sph(0.022, C.lagrima, { parent: cab, pos: [0.12, -0.02, 0.25], scl: [0.9, 1.25, 0.7], out: false }); lagrima.material = T(C.lagrima); lagrima.visible = false;
  /* cabelo */
  if (o.cabelo) o.cabelo(cab);
  const P = { raiz, corpo, tr, cab, pesc, L, R, LA, RA, olhos, sorriso, triste, neutra, aberta, lagrima };
  raiz.traverse((m) => { if (m.isMesh) m.receiveShadow = false; });
  raiz.userData.p = P;
  raiz.userData.pose = (p) => aplicarPose(P, p);
  aplicarPose(P, POSE_EM_PE);
  return raiz;
}
const _v = [new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3()];
function pontos(raiz, a, b, c) {
  const pa = raiz.worldToLocal(a.getWorldPosition(new THREE.Vector3())), pb = raiz.worldToLocal(b.getWorldPosition(new THREE.Vector3())), pc = raiz.worldToLocal(c.getWorldPosition(new THREE.Vector3()));
  return [pa, pb, pc];
}
function aplicarPose(P, p) {
  const g = (k, d) => (p[k] !== undefined ? p[k] : d);
  for (const [A, k] of [[P.LA, 'la'], [P.RA, 'ra']]) {
    const v = g(k, [0, 0.1, 0]);
    A.om.rotation.set(-v[0], 0, A.s * v[1], 'XYZ'); A.giro.rotation.y = -A.s * (v[3] || 0); A.co.rotation.set(-v[2], 0, 0);
  }
  for (const [Lg, k] of [[P.L, 'll'], [P.R, 'rl']]) { const v = g(k, [0, 0]); Lg.q.rotation.set(-v[0], 0, 0); Lg.j.rotation.set(v[1], 0, 0); Lg.t.rotation.set(-Math.max(0, v[1] - v[0]) * 0.5, 0, 0); }
  const tr = g('tronco', [0, 0]); P.tr.rotation.set(tr[0], tr[1], 0);
  const c = g('cab', [0, 0, 0]); P.pesc.rotation.set(c[1], c[0], c[2]);
  const sob = g('sob', 0);
  for (const O of P.olhos) {
    O.sob.rotation.z = O.s * (sob < 0 ? sob * 0.45 : sob * 0.5) * -1; O.sob.position.y = 0.13 + (sob < 0 ? sob * 0.018 : sob * 0.02);
    const ol = g('olhar', [0, 0]); O.iris.position.set(ol[0] * 0.02, ol[1] * 0.02, 0.027);
    const ab = g('olhos', 1); O.g.scale.y = 0.08 + 0.92 * ab;
  }
  const b = g('boca', 'neutra'), ab = g('abre', 0);
  P.sorriso.visible = b === 'sorriso'; P.triste.visible = b === 'triste'; P.neutra.visible = b === 'neutra' && ab < 0.08;
  P.aberta.visible = b === 'aberta' || (b === 'neutra' && ab >= 0.08);
  const aa = b === 'aberta' ? Math.max(ab, 0.35) : ab; P.aberta.scale.set(0.9 + aa * 0.3, 0.25 + aa * 0.9, 0.35);
  const lg = g('lagrima', 0); P.lagrima.visible = lg > 0.02; P.lagrima.position.set(0.125, -0.02 - lg * 0.12, 0.248 - lg * 0.02);
  P.raiz.updateMatrixWorld(true);
  for (const A of [P.LA, P.RA]) {
    const [a, b2, c2] = pontos(P.raiz, A.om, A.co, A.pu);
    A.sup.update([a, a.clone().lerp(b2, 0.5), b2], (u) => 0.05 - u * 0.006);
    A.ant.update([b2, b2.clone().lerp(c2, 0.5), c2], (u) => 0.042 - u * 0.006);
  }
  for (const Lg of [P.L, P.R]) {
    const [a, b2, c2] = pontos(P.raiz, Lg.q, Lg.j, Lg.t);
    Lg.coxa.update([a, a.clone().lerp(b2, 0.5), b2], (u) => 0.07 - u * 0.008);
    Lg.canela.update([b2, b2.clone().lerp(c2, 0.5), c2], (u) => 0.06 - u * 0.012);
  }
}

export function caio() {
  return boneco({
    camisa: C.caioCamisa, gola: '#167570', calca: C.caioCalca, tenis: C.caioTenis, pele: C.pele,
    cabelo: (cab) => {
      const cap = sph(0.297, C.cabelo, { parent: cab, theta: 1.32, seg: 36 }); cap.rotation.x = -0.42; cap.position.set(0, 0.005, -0.012);
      sph(0.1, C.cabelo, { parent: cab, pos: [0.04, 0.24, 0.17], scl: [1.5, 0.75, 1] }).rotation.z = -0.3;
      sph(0.07, C.cabelo, { parent: cab, pos: [-0.1, 0.22, 0.17], scl: [1.3, 0.7, 1] });
      for (const s of [1, -1]) box(0.03, 0.09, 0.06, C.cabelo, { parent: cab, pos: [s * 0.262, 0.04, 0.06], r: 0.012, out: false });
    },
  });
}
export function bia() {
  return boneco({
    camisa: C.biaBlusa, manga: C.biaBlusa, mangaLonga: true, gola: '#d14b43', calca: C.biaCalca, tenis: C.biaTenis, pele: C.peleBia,
    cilios: true, bochecha: C.bochecha, labio: C.batom,
    cabelo: (cab) => {
      const cap = sph(0.3, C.cabelo, { parent: cab, theta: 1.4, seg: 36 }); cap.rotation.x = -0.34; cap.position.set(0, 0.005, -0.01);
      sph(0.272, C.cabelo, { parent: cab, pos: [0, -0.02, -0.06], scl: [1.08, 1.05, 1] });
      for (const [x, r] of [[-0.12, 0.6], [0.0, 0.1], [0.13, -0.45]]) sph(0.095, C.cabelo, { parent: cab, pos: [x, 0.2, 0.2], scl: [1.25, 0.6, 0.7] }).rotation.z = r;
      const rab = grp(cab, [0, 0.3, -0.2], [-0.5, 0, 0]);
      torus(0.055, 0.025, C.prendedor, { parent: rab, rot: [Math.PI / 2, 0, 0], seg: 18 });
      capsule(0.075, 0.2, C.cabelo, { parent: rab, pos: [0, -0.06, -0.1], rot: [1.15, 0, 0] });
      sph(0.08, C.cabelo, { parent: rab, pos: [0, -0.15, -0.2], scl: [1, 1.2, 1] });
    },
  });
}

/* ============================ parque ============================ */
export function ceu() {
  const tex = ctex(16, 512, (x, w, h) => { const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, C.ceuTopo); g.addColorStop(0.42, C.ceuMeio); g.addColorStop(0.5, C.ceuBaixo); g.addColorStop(1, C.ceuBaixo); x.fillStyle = g; x.fillRect(0, 0, w, h); });
  return new THREE.Mesh(new THREE.SphereGeometry(500, 32, 24), new THREE.MeshBasicMaterial({ map: tex, side: THREE.BackSide, fog: false, depthWrite: false }));
}
export function nuvem(n = 9, s = 1) {
  const g = grp(); const m = T(C.nuvem, { emissive: '#9fb7d6', emissiveIntensity: 0.35 });
  for (let i = 0; i < n; i++) { const r = (4 + rnd() * 5) * s; const k = new THREE.Mesh(new THREE.SphereGeometry(r, 18, 12), m); k.position.set((i - n / 2) * 4.2 * s + rnd() * 3, rnd() * 3 * s + (i % 3 === 1 ? 3 * s : 0), rnd() * 4); k.scale.y = 0.7; g.add(k); }
  return g;
}
export function arvore(h = 3, s = 1) {
  const g = grp();
  cyl(0.11 * s, 0.16 * s, h, C.tronco, { parent: g, pos: [0, h / 2, 0], seg: 12 });
  const n = 6; for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2 + rnd(); const r = (0.75 + rnd() * 0.35) * s; sph(r, i % 2 ? C.copa : C.copaClara, { parent: g, pos: [Math.cos(a) * 0.65 * s, h + 0.2 * s + rnd() * 0.7 * s, Math.sin(a) * 0.65 * s], seg: 16, seg2: 12 }); }
  sph(0.95 * s, C.copa, { parent: g, pos: [0, h + 0.95 * s, 0], seg: 16, seg2: 12 });
  return g;
}
/* anel de árvores ao fundo, sem contorno (só silhueta) */
export function floresta(n, r0, r1, evitar = () => false) {
  const g = grp(); const tronco = new THREE.CylinderGeometry(0.15, 0.22, 1, 8), copa = new THREE.SphereGeometry(1, 12, 9);
  const mT = T(C.tronco), mC = T(C.copaLonge), mC2 = T(C.copa);
  const it = new THREE.InstancedMesh(tronco, mT, n), ic = new THREE.InstancedMesh(copa, mC, n * 2);
  const m = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Vector3(); let k = 0, kc = 0;
  for (let i = 0; i < n * 3 && k < n; i++) {
    const a = rnd() * Math.PI * 2, r = r0 + rnd() * (r1 - r0), x = Math.cos(a) * r, z = Math.sin(a) * r; if (evitar(x, z)) continue;
    const h = 3 + rnd() * 3, s = 1.2 + rnd() * 1.2;
    m.compose(new THREE.Vector3(x, h / 2, z), q, e.set(1, h, 1)); it.setMatrixAt(k, m);
    m.compose(new THREE.Vector3(x, h + s * 0.6, z), q, e.set(s * 1.2, s * 1.1, s * 1.2)); ic.setMatrixAt(kc++, m);
    m.compose(new THREE.Vector3(x + s * 0.5, h + s * 0.1, z), q, e.set(s, s * 0.9, s)); ic.setMatrixAt(kc++, m); k++;
  }
  it.count = k; ic.count = kc; it.castShadow = ic.castShadow = false; g.add(it, ic); return g;
}
export function banco() {
  const g = grp();
  for (let i = 0; i < 4; i++) box(1.5, 0.04, 0.1, C.bancoMadeira, { parent: g, pos: [0, 0.4, -0.16 + i * 0.115], r: 0.015 });
  for (let i = 0; i < 3; i++) box(1.5, 0.1, 0.035, C.bancoMadeira, { parent: g, pos: [0, 0.55 + i * 0.13, -0.27 - i * 0.025], rot: [-0.18, 0, 0], r: 0.012 });
  for (const s of [-0.65, 0.65]) {
    box(0.05, 0.4, 0.05, C.bancoFerro, { parent: g, pos: [s, 0.2, 0.15], r: 0.01 });
    box(0.05, 0.85, 0.05, C.bancoFerro, { parent: g, pos: [s, 0.42, -0.27], rot: [-0.18, 0, 0], r: 0.01 });
    box(0.05, 0.04, 0.5, C.bancoFerro, { parent: g, pos: [s, 0.36, -0.05], r: 0.01 });
    box(0.05, 0.04, 0.42, C.bancoFerro, { parent: g, pos: [s, 0.62, -0.02], r: 0.01 });
  }
  return g;
}
export function poste(h = 3.2) {
  const g = grp();
  cyl(0.09, 0.12, 0.3, C.poste, { parent: g, pos: [0, 0.15, 0] });
  cyl(0.045, 0.055, h, C.poste, { parent: g, pos: [0, h / 2, 0], seg: 12 });
  const gl = sph(0.18, C.globo, { parent: g, pos: [0, h + 0.15, 0] }); gl.material = T(C.globo, { emissive: '#fffbe0', emissiveIntensity: 0.4 });
  cyl(0.07, 0.1, 0.08, C.poste, { parent: g, pos: [0, h - 0.02, 0] });
  return g;
}
export function chao(tam, cor, pintas, rep, o = {}) {
  const tex = ctex(512, 512, speckle(cor, pintas, o.n || 1600, 512, o.rmax || 5), { rep: [rep, rep] });
  const m = plane(tam, tam, T(cor, { map: tex, color: '#ffffff' }), { rot: [-Math.PI / 2, 0, 0] }); return m;
}

/* ============================ catapulta ============================
   Base amarela "95 t" com motor vermelho e chaminés; trilho inclinado com faixas magnéticas;
   carrinho com a cápsula; pistões duplos e mola de titânio no pé do trilho. Unidades: metros. */
export const MAQ = { baseX: -2.5, baseZ: -9, baseW: 7, baseH: 2.2, baseD: 3.2, laje: 0.15, ang: 32 * Math.PI / 180, comp: 18, x0: -3.2, sRep: 3.2, sRec: 2.2 };
MAQ.topoBase = MAQ.laje + MAQ.baseH;
export function placaBase(w, h, texto) {
  return ctex(1400, Math.round(1400 * h / w), (x, W, H) => {
    x.fillStyle = C.amarelo; x.fillRect(0, 0, W, H);
    const faixa = (y0, hh) => { x.save(); x.beginPath(); x.rect(0, y0, W, hh); x.clip(); x.fillStyle = C.amarelo; x.fillRect(0, y0, W, hh); x.fillStyle = C.preto; for (let i = -4; i < 60; i++) { x.beginPath(); x.moveTo(i * 56, y0); x.lineTo(i * 56 + 26, y0); x.lineTo(i * 56 + 26 - hh * 0.6, y0 + hh); x.lineTo(i * 56 - hh * 0.6, y0 + hh); x.fill(); } x.restore(); };
    faixa(H * 0.09, H * 0.1); faixa(H * 0.8, H * 0.1);
    x.fillStyle = C.preto; x.textAlign = 'center'; x.textBaseline = 'middle'; const fs = fitText(x, texto, W * 0.3, H * 0.5, 800); x.font = `800 ${fs}px ${FONT}`; x.fillText(texto, W * 0.5, H * 0.5);
    x.fillStyle = 'rgba(0,0,0,0.12)'; for (let i = 0; i < 400; i++) x.fillRect(rnd() * W, rnd() * H, 2 + rnd() * 3, 2 + rnd() * 3);
  });
}
export function catapulta() {
  setSeed(31);
  const g = grp(); const M = MAQ;
  /* base */
  const base = grp(g, [M.baseX, M.laje, M.baseZ]);
  box(M.baseW, M.baseH, M.baseD, C.amarelo, { parent: base, pos: [0, M.baseH / 2, 0], r: 0.06 });
  const face = plane(M.baseW - 0.1, M.baseH - 0.1, T('#ffffff', { map: placaBase(M.baseW, M.baseH, TEXTOS.peso) }), { parent: base, pos: [0, M.baseH / 2, M.baseD / 2 + 0.004] });
  for (const xx of [-2.4, -0.8, 0.8, 2.4]) box(0.12, M.baseH, 0.12, C.preto, { parent: base, pos: [xx + (xx > 0 ? 0.35 : -0.35), M.baseH / 2, M.baseD / 2 + 0.05], r: 0.02 });
  box(M.baseW + 0.08, 0.12, M.baseD + 0.08, C.amareloEsc, { parent: base, pos: [0, M.baseH, 0], r: 0.03 });
  /* motor 7.500 CV */
  const motor = grp(g, [M.baseX - 2.0, M.topoBase + 0.06, M.baseZ - 0.4]);
  box(2.4, 1.35, 1.8, C.vermelho, { parent: motor, pos: [0, 0.675, 0], r: 0.05 });
  box(2.5, 0.14, 1.9, C.preto, { parent: motor, pos: [0, 1.38, 0], r: 0.03 });
  const pl = ctex(1024, 400, (x, W, H) => { x.fillStyle = '#f4f4f0'; x.fillRect(0, 0, W, H); x.strokeStyle = C.preto; x.lineWidth = 26; x.strokeRect(18, 18, W - 36, H - 36); x.fillStyle = C.preto; x.textAlign = 'center'; x.textBaseline = 'middle'; const fs = fitText(x, TEXTOS.motor, W * 0.82, H * 0.6, 800); x.font = `800 ${fs}px ${FONT}`; x.fillText(TEXTOS.motor, W / 2, H / 2 + fs * 0.05); });
  plane(1.6, 0.62, T('#ffffff', { map: pl }), { parent: motor, pos: [0, 0.62, 0.905] });
  for (const xx of [-0.7, 0.7]) box(0.5, 0.12, 0.4, C.vermelhoEsc, { parent: motor, pos: [xx, 1.5, 0.3], r: 0.02 });
  const chamines = [];
  for (let i = 0; i < 4; i++) { const xx = -0.84 + i * 0.56; box(0.36, 0.14, 0.36, '#7a8088', { parent: motor, pos: [xx, 1.5, -0.35], r: 0.03 }); const c = cyl(0.12, 0.12, 1.8, C.aco, { parent: motor, pos: [xx, 2.4, -0.35] }); torus(0.12, 0.025, '#8a929b', { parent: motor, pos: [xx, 3.3, -0.35], rot: [Math.PI / 2, 0, 0], seg: 18 }); chamines.push(motor.localToWorld(new THREE.Vector3(xx, 3.32, -0.35))); }
  g.updateMatrixWorld(true); for (let i = 0; i < 4; i++) chamines[i] = motor.localToWorld(new THREE.Vector3(-0.84 + i * 0.56, 3.32, -0.35));
  /* trilho (espaço local: x ao longo do trilho, y para cima do trilho, z de lado) */
  const tri = grp(g, [M.x0, M.topoBase + 0.3, M.baseZ]); tri.rotation.z = M.ang;
  for (const s of [-1, 1]) { box(M.comp, 0.32, 0.18, C.trilho, { parent: tri, pos: [M.comp / 2, 0.02, s * 0.56], r: 0.03 }); box(M.comp, 0.06, 0.24, C.trilhoEsc, { parent: tri, pos: [M.comp / 2, 0.2, s * 0.56], r: 0.02 }); }
  box(M.comp, 0.12, 1.3, C.trilhoEsc, { parent: tri, pos: [M.comp / 2, -0.2, 0], r: 0.03 });
  const ims = [];
  for (let x = 0.6; x < M.comp - 0.3; x += 0.62) { const m = box(0.46, 0.06, 0.78, C.magnetoApagado, { parent: tri, pos: [x, -0.13, 0], r: 0.015, out: false }); m.material = T(C.magnetoApagado, { noCache: true }); ims.push({ m, x }); }
  box(0.3, 0.5, 1.3, C.trilhoEsc, { parent: tri, pos: [M.comp + 0.1, 0.05, 0], r: 0.04 });
  /* batente, mola e pistões */
  box(0.16, 0.75, 1.3, C.acoEsc, { parent: tri, pos: [0.12, 0.3, 0], r: 0.03 });
  const mola = grp(tri, [0.22, 0.42, 0]);
  { const pts = []; const voltas = 8, N = 220; for (let i = 0; i <= N; i++) { const u = i / N, a = u * voltas * Math.PI * 2; pts.push(new THREE.Vector3(u, Math.cos(a) * 0.27, Math.sin(a) * 0.27)); }
    const geo = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 600, 0.052, 12, false); const mm = new THREE.Mesh(geo, T(C.mola, { noCache: true })); mm.castShadow = true; addOutline(mm, true); mola.add(mm); }
  const placa = box(0.14, 0.72, 1.85, C.acoEsc, { parent: tri, pos: [1.95, 0.35, 0], r: 0.03 });
  const pist = [];
  for (const s of [-1, 1]) {
    cyl(0.14, 0.14, 0.75, C.amarelo, { parent: tri, pos: [0.55, 0.35, s * 0.92], rot: [0, 0, Math.PI / 2] });
    cyl(0.16, 0.16, 0.08, C.preto, { parent: tri, pos: [0.92, 0.35, s * 0.92], rot: [0, 0, Math.PI / 2] });
    cyl(0.16, 0.16, 0.08, C.preto, { parent: tri, pos: [0.2, 0.35, s * 0.92], rot: [0, 0, Math.PI / 2] });
    const haste = cyl(0.055, 0.055, 1, C.aco, { parent: tri, pos: [1.4, 0.35, s * 0.92], rot: [0, 0, Math.PI / 2] });
    const mang = cyl(0.025, 0.025, 0.9, C.preto, { parent: tri, pos: [0.5, 0.05, s * 0.92], rot: [0, 0, Math.PI / 2], out: false });
    pist.push(haste);
  }
  /* carrinho + cápsula */
  const car = grp(tri, [M.sRep, 0, 0]);
  box(2.4, 0.22, 0.9, C.amarelo, { parent: car, pos: [0, 0.03, 0], r: 0.04 });
  for (const xx of [-0.7, 0.7]) box(0.35, 0.28, 0.95, C.preto, { parent: car, pos: [xx, 0.24, 0], r: 0.05 });
  const cap = grp(car, [0, 0.95, 0]);
  const corpoCap = capsule(0.62, 1.45, C.capsula, { parent: cap, rot: [0, 0, -Math.PI / 2] });
  corpoCap.material = T(C.capsula, { noCache: true });
  for (const xx of [-0.42, 0.62]) cyl(0.628, 0.628, 0.17, C.capsulaFaixa, { parent: cap, pos: [xx, 0, 0], rot: [0, 0, Math.PI / 2], open: true, seg: 40, out: false });
  /* escotilha (vidro mostra o interior por textura) */
  const esc = grp(cap, [-0.0, 0.02, 0.655]);
  torus(0.29, 0.055, C.escotilha, { parent: esc, seg: 40 });
  const vidro = new THREE.Mesh(new THREE.CircleGeometry(0.29, 48), new THREE.MeshBasicMaterial({ color: '#ffffff' })); vidro.position.z = -0.005; esc.add(vidro);
  const brilho = new THREE.Mesh(new THREE.RingGeometry(0.17, 0.215, 32, 1, 0.35, 0.95), new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.55 })); brilho.position.z = 0.002; esc.add(brilho);
  for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; sph(0.018, C.acoEsc, { parent: esc, pos: [Math.cos(a) * 0.38, Math.sin(a) * 0.38, -0.03], out: false }); }
  /* válvula de volante */
  const val = grp(cap, [0.72, 0.36, 0.48], [-0.65, 0, 0]);
  cyl(0.05, 0.06, 0.12, C.acoEsc, { parent: val, rot: [Math.PI / 2, 0, 0] });
  const volante = grp(val, [0, 0, 0.08]);
  torus(0.13, 0.024, C.vermelho, { parent: volante, seg: 28 });
  for (let i = 0; i < 3; i++) box(0.25, 0.025, 0.025, C.vermelho, { parent: volante, rot: [0, 0, i * Math.PI / 3], r: 0.008 });
  /* PRESSURIZADA (placa em cima da escotilha, tangente ao casco) */
  const tx = ctex(1024, 150, (x, W, H) => { x.clearRect(0, 0, W, H); x.fillStyle = C.capsulaFaixa; x.textAlign = 'center'; x.textBaseline = 'middle'; const fs = fitText(x, TEXTOS.cabine, W * 0.95, H * 0.85, 800); x.font = `800 ${fs}px ${FONT}`; x.fillText(TEXTOS.cabine, W / 2, H / 2 + fs * 0.06); });
  const ang = 0.95; plane(1.2, 0.18, T('#ffffff', { map: tx, transparent: true }), { parent: cap, pos: [-0.05, Math.sin(ang) * 0.633, Math.cos(ang) * 0.633], rot: [-ang, 0, 0], recv: false });
  for (let i = 0; i < 9; i++) { const xx = -0.95 + i * 0.24; for (const a of [0.15, -0.55]) sph(0.016, '#9aa3ad', { parent: cap, pos: [xx, Math.sin(a) * 0.62, Math.cos(a) * 0.62], out: false }); }
  /* pernas em A */
  g.updateMatrixWorld(true);
  const pernas = [];
  for (const lx of [5.5, 8.6, 11.7, 14.8, 17.4]) {
    const p = tri.localToWorld(new THREE.Vector3(lx, -0.26, 0));
    for (const s of [-1, 1]) {
      const h = p.y; box(0.16, h, 0.16, C.preto, { parent: g, pos: [p.x, h / 2, p.z + s * 0.7], r: 0.02 });
      box(0.16, h * 0.96, 0.12, C.preto, { parent: g, pos: [p.x - 0.35, h * 0.48, p.z + s * 0.7], rot: [0, 0, -0.1], r: 0.02 });
    }
    for (let k = 1; k <= Math.floor(p.y / 3); k++) box(0.1, 0.1, 1.5, C.preto, { parent: g, pos: [p.x, k * 3, p.z], r: 0.01 });
    pernas.push(p);
  }
  return { g, base, motor, chamines, tri, ims, mola, placa, pist, car, cap, esc, vidro, volante, corpoCap };
}
/* posiciona o sistema de lançamento: s = centro do carrinho no trilho; pl = posição da placa de empurrar */
export function poseLancador(K, s, pl) {
  K.car.position.x = s; K.placa.position.x = pl;
  const L = Math.max(0.2, pl - 0.07 - 0.22); K.mola.scale.set(L, 1, 1);
  for (const h of K.pist) { const a = 0.96, b = pl - 0.07; h.position.x = (a + b) / 2; h.scale.y = Math.max(0.05, b - a); }
}

export function mesaControle() {
  const g = grp();
  box(1.3, 0.66, 0.5, C.mesa, { parent: g, pos: [0, 0.33, 0], r: 0.04 });
  box(1.38, 0.06, 0.58, C.mesaTampo, { parent: g, pos: [0, 0.69, 0], r: 0.02 });
  cyl(0.05, 0.05, 0.05, C.botaoVerde, { parent: g, pos: [-0.45, 0.745, 0.05] });
  cyl(0.05, 0.05, 0.05, C.botaoAmarelo, { parent: g, pos: [-0.28, 0.745, 0.05] });
  box(0.3, 0.06, 0.3, C.preto, { parent: g, pos: [0.25, 0.75, 0.08], r: 0.02 });
  const botao = cyl(0.11, 0.11, 0.07, C.vermelho, { parent: g, pos: [0.25, 0.81, 0.08] });
  box(0.05, 0.35, 0.05, C.preto, { parent: g, pos: [-0.42, 0.9, -0.16], r: 0.01 });
  const mon = box(0.5, 0.34, 0.06, C.monitor, { parent: g, pos: [-0.42, 1.12, -0.16], r: 0.02 });
  plane(0.44, 0.28, T(C.tela, { emissive: '#1d6aa5', emissiveIntensity: 0.5 }), { parent: g, pos: [-0.42, 1.12, -0.125] });
  box(0.12, 0.5, 0.12, C.preto, { parent: g, pos: [0, 0.25, -0.5] });
  /* frente com chapa listrada */
  const fr = ctex(512, 256, (x, W, H) => { x.fillStyle = C.mesa; x.fillRect(0, 0, W, H); x.fillStyle = C.amarelo; for (let i = -4; i < 20; i++) { x.beginPath(); x.moveTo(i * 40, H * 0.78); x.lineTo(i * 40 + 20, H * 0.78); x.lineTo(i * 40, H); x.lineTo(i * 40 - 20, H); x.fill(); } });
  for (const s of [-1, 1]) plane(1.3, 0.66, T('#ffffff', { map: fr }), { parent: g, pos: [0, 0.33, s * 0.252], rot: [0, s > 0 ? 0 : Math.PI, 0] });
  return { g, botao };
}
export function placar() {
  const g = grp(); const cv = document.createElement('canvas'); cv.width = 512; cv.height = 280; const x = cv.getContext('2d');
  const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace;
  for (const s of [-1, 1]) box(0.16, 4.4, 0.16, C.preto, { parent: g, pos: [s * 1.0, 2.2, -0.05], r: 0.02 });
  box(2.9, 1.6, 0.25, C.preto, { parent: g, pos: [0, 4.9, 0], r: 0.05 });
  const tela = plane(2.6, 1.36, new THREE.MeshBasicMaterial({ map: tex }), { parent: g, pos: [0, 4.9, 0.13], recv: false });
  const set = (v) => { x.fillStyle = C.placar; x.fillRect(0, 0, 512, 280); x.fillStyle = C.led; x.textAlign = 'center'; x.textBaseline = 'middle'; x.shadowColor = C.led; x.shadowBlur = 18; x.font = `800 150px ${FONT}`; x.fillText(String(v), 256, 118); x.font = `700 52px ${FONT}`; x.fillText(TEXTOS.unidade, 256, 232); tex.needsUpdate = true; };
  set(0); return { g, set };
}
/* bonequinha do interior da cápsula (vista pela escotilha), cena própria renderizada em textura */
export function interiorCapsula(renderer, figura) {
  const cena = new THREE.Scene(); cena.background = new THREE.Color(C.vidroFundo);
  cena.add(new THREE.HemisphereLight('#ffffff', '#40506a', 0.9)); const d = new THREE.DirectionalLight('#fff3e6', 1.1); d.position.set(1, 2, 3); cena.add(d);
  const fundo = new THREE.Mesh(new THREE.SphereGeometry(1.4, 24, 16), T('#41566e', { side: THREE.BackSide })); fundo.position.set(0, 1.0, 0); cena.add(fundo);
  for (let i = 0; i < 6; i++) { const r = box(0.06, 0.06, 0.06, '#8798ab', { out: false }); r.position.set(-0.6 + i * 0.24, 1.75, -0.8); cena.add(r); }
  cena.add(figura); const cam = new THREE.PerspectiveCamera(34, 1, 0.05, 20); cam.position.set(0.05, 1.12, 1.7); cam.lookAt(0, 1.0, 0);
  const rt = new THREE.WebGLRenderTarget(512, 512, { samples: 4 }); rt.texture.colorSpace = THREE.SRGBColorSpace;
  return { cena, cam, rt, desenhar: () => { const old = renderer.getRenderTarget(); renderer.setRenderTarget(rt); renderer.render(cena, cam); renderer.setRenderTarget(old); } };
}

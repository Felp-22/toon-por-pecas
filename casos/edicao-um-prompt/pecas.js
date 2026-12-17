/* Peças do caso edicao-um-prompt: o criador (boneco), outras pessoas, o quarto e a cidade. Tudo modelado do zero. */
import { THREE, T, B, box, cyl, sph, capsule, cone, lathe, torus, grp, plane, ctex, Tube, lerp, clamp, setSeed, rnd } from '../../nucleo/core.js';
import { PALETA as C } from './estilo.js';
export { C };

/* ---------- pessoa (o criador e todas as outras pessoas usam a mesma peça) ----------
   o: { pele, cabelo, estilo: 'ondulado'|'curto'|'longo'|'careca'|'coque', barba, oculos, roupa, fone, terno } */
const V = (x, y, z) => new THREE.Vector3(x, y, z);
function ik(S, Wt, L1, L2, pole) {
  const d0 = Wt.clone().sub(S); const d = Math.min(d0.length(), L1 + L2 - 1e-3); const dir = d0.normalize();
  const a = (L1 * L1 - L2 * L2 + d * d) / (2 * d); const h = Math.sqrt(Math.max(0, L1 * L1 - a * a));
  const p = pole.clone().sub(S); p.sub(dir.clone().multiplyScalar(p.dot(dir))).normalize();
  return S.clone().add(dir.clone().multiplyScalar(a)).add(p.multiplyScalar(h));
}
function mao(cor, parent, lado = 1) {
  const g = grp(parent); const palma = box(0.12, 0.13, 0.05, cor, { parent: g, pos: [0, 0.03, 0], r: 0.022 });
  const dedos = []; const xs = [-0.042, -0.014, 0.014, 0.042], ls = [0.062, 0.072, 0.068, 0.055];
  for (let i = 0; i < 4; i++) { const b = grp(g, [xs[i], 0.095, 0]); capsule(0.016, ls[i], cor, { parent: b, pos: [0, ls[i] / 2 + 0.01, 0] }); dedos.push(b); }
  const pol = grp(g, [-lado * 0.065, 0.02, 0.01], [0, 0, lado * 0.7]); capsule(0.018, 0.05, cor, { parent: pol, pos: [0, 0.035, 0] });
  g.dedos = dedos; g.polegar = pol; g.palma = palma; g.lado = lado; return g;
}
/* curvatura de cada dedo: 0 esticado, 1 fechado; [polegar, indicador, médio, anelar, mínimo] */
function dobrar(m, c) { m.polegar.rotation.set(c[0] * 0.5, 0, m.lado * (0.7 - c[0] * 1.3)); m.dedos.forEach((d, i) => d.rotation.x = c[i + 1] * 2.3); }

export function pessoa(o = {}) {
  const pele = o.pele || C.pele, cab = o.cabelo || C.cabelo, roupa = o.roupa || C.camiseta;
  const g = grp(); g.o = o;
  /* tronco */
  const tronco = lathe([[0, 0.05], [0.4, 0.05], [0.46, 0.55], [0.46, 0.82], [0.36, 0.97], [0.15, 1.03], [0, 1.03]], roupa, { parent: g, scl: [1, 1, 0.58] });
  if (o.terno) { box(0.16, 0.5, 0.05, '#f2f2f2', { parent: g, pos: [0, 0.75, 0.24], r: 0.02 }); box(0.06, 0.42, 0.03, '#7a1d2a', { parent: g, pos: [0, 0.72, 0.27], r: 0.01 }); }
  else torus(0.13, 0.025, o.gola || C.gola, { parent: g, pos: [0, 1.02, 0.01], rot: [Math.PI / 2, 0, 0], out: false });
  cyl(0.1, 0.11, 0.22, pele, { parent: g, pos: [0, 1.1, 0] });
  /* cabeça */
  const cab0 = grp(g, [0, 1.2, 0]); const cabeca = grp(cab0, [0, 0.3, 0]); g.cabeca = cab0;
  sph(0.36, pele, { parent: cabeca, scl: [0.95, 1.1, 0.98] });
  sph(0.07, pele, { parent: cabeca, pos: [-0.34, -0.02, 0] }); sph(0.07, pele, { parent: cabeca, pos: [0.34, -0.02, 0] });
  sph(0.045, C.peleSombra, { parent: cabeca, pos: [0, -0.04, 0.35], scl: [1, 1, 0.8] });
  /* olhos */
  const olhos = [];
  for (const s of [-1, 1]) {
    const e = grp(cabeca, [s * 0.13, 0.05, 0.3]);
    sph(0.075, C.olhoBranco, { parent: e, scl: [1, 1.1, 0.55], out: true });
    const iris = sph(0.046, C.iris, { parent: e, pos: [0, -0.005, 0.035], scl: [1, 1, 0.5], out: false });
    const pup = sph(0.026, C.pupila, { parent: e, pos: [0, -0.005, 0.055], scl: [1, 1, 0.4], out: false });
    const bri = new THREE.Mesh(new THREE.SphereGeometry(0.011, 10, 8), B('#ffffff')); bri.position.set(0.016, 0.018, 0.064); e.add(bri);
    const sob = capsule(0.014, 0.09, o.sobrancelha || C.sobrancelha, { parent: cabeca, pos: [s * 0.13, 0.17, 0.32], rot: [0, 0, Math.PI / 2 - s * 0.12], out: false });
    olhos.push({ e, iris, pup, sob, s });
  }
  g.olhos = olhos;
  /* boca */
  const boca = grp(cabeca, [0, -0.17, 0.315]);
  const bocaIn = sph(0.075, C.boca, { parent: boca, scl: [1.1, 0.12, 0.35], out: false });
  const dente = box(0.09, 0.022, 0.02, C.dente, { parent: boca, pos: [0, 0.012, 0.018], out: false, r: 0.008 });
  g.boca = (a) => { bocaIn.scale.set(1.1 - a * 0.25, 0.12 + a * 0.55, 0.35); dente.visible = a > 0.25; dente.position.y = 0.01 + a * 0.02; };
  /* cabelo */
  setSeed(o.semente || 11);
  const est = o.estilo || 'ondulado';
  if (est !== 'careca') {
    sph(0.385, cab, { parent: cabeca, pos: [0, 0.02, -0.02], theta: 1.35, scl: [1, 1.08, 1.02], rot: [-0.25, 0, 0] });
    const n = est === 'curto' ? 10 : 18;
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2, r = est === 'curto' ? 0.07 : 0.1 + rnd() * 0.05;
      const y = 0.24 + rnd() * 0.12, rr = 0.3;
      sph(r, i % 3 ? cab : (o.cabeloEsc || C.cabeloEsc), { parent: cabeca, pos: [Math.cos(a) * rr * 0.9, y, Math.sin(a) * rr * 0.85 - 0.03], scl: [1, 0.8, 1] });
    }
    if (est === 'ondulado') { /* franja caindo na testa */
      for (const [x, y, z, r] of [[-0.17, 0.27, 0.24, 0.1], [-0.04, 0.3, 0.27, 0.11], [0.1, 0.28, 0.26, 0.1], [0.22, 0.24, 0.2, 0.09], [0.02, 0.22, 0.3, 0.07]]) sph(r, cab, { parent: cabeca, pos: [x, y, z], scl: [1.1, 0.75, 0.8] });
    }
    if (est === 'longo') { box(0.68, 0.6, 0.3, cab, { parent: cabeca, pos: [0, -0.12, -0.14], r: 0.13 }); for (const s of [-1, 1]) box(0.12, 0.55, 0.2, cab, { parent: cabeca, pos: [s * 0.33, -0.12, 0.05], r: 0.05 }); }
    if (est === 'coque') sph(0.13, cab, { parent: cabeca, pos: [0, 0.42, -0.12] });
  }
  if (o.barba) { const b = sph(0.3, o.barba, { parent: cabeca, pos: [0, -0.14, 0.06], theta: Math.PI * 0.55, scl: [1, 0.75, 0.95] }); b.rotation.x = Math.PI; const bocaB = boca; bocaB.position.z = 0.33; }
  if (o.oculos) for (const s of [-1, 1]) torus(0.075, 0.012, o.oculos, { parent: cabeca, pos: [s * 0.13, 0.05, 0.34], out: false });
  /* fone */
  if (o.fone) {
    const f = grp(cabeca, [0, 0, -0.01]);
    const arco = torus(0.43, 0.035, C.foneCorpo, { parent: f, pos: [0, 0.02, 0], arc: Math.PI, scl: [1, 1.08, 1] });
    for (const s of [-1, 1]) {
      const c = grp(f, [s * 0.4, -0.03, 0], [0, 0, s * Math.PI / 2]);
      cyl(0.19, 0.19, 0.17, C.foneCorpo, { parent: c, seg: 32 });
      cyl(0.17, 0.17, 0.06, C.foneAlmofada, { parent: c, pos: [0, s * 0.1, 0], seg: 32 });
      torus(0.18, 0.022, C.foneAro, { parent: c, pos: [0, -s * 0.088, 0], rot: [Math.PI / 2, 0, 0], out: false });
    }
  }
  /* braços: ombro → cotovelo (manga) e cotovelo → pulso (pele), resolvidos a partir do pulso */
  const bracos = [];
  for (const s of [-1, 1]) {
    const sup = new Tube(T(roupa), 10, 12), ant = new Tube(T(pele), 10, 12); g.add(sup.mesh, ant.mesh);
    const m = mao(pele, g, s); bracos.push({ s, sup, ant, m, ombro: V(s * 0.36, 0.9, 0) });
  }
  g.bracos = bracos;
  /* pose: { cab: [x, y, z] (rotação da cabeça), maoE/maoD: { p: [x, y, z], r: [x, y, z], d: [5 curvas] } } */
  g.pose = (p) => {
    const c = p.cab || [0, 0, 0]; cab0.rotation.set(c[0], c[1], c[2]);
    for (const b of bracos) {
      const q = (b.s > 0 ? p.maoE : p.maoD) || { p: [b.s * 0.42, 0.2, 0.12], r: [0, 0, 0], d: [0.3, 0.3, 0.3, 0.3, 0.3] };
      const W = V(...q.p); const E = ik(b.ombro, W, 0.36, 0.34, V(b.s * 0.9, -0.6, -0.6));
      b.sup.update([b.ombro, b.ombro.clone().lerp(E, 0.5), E], u => lerp(0.085, 0.07, u));
      b.ant.update([E, E.clone().lerp(W, 0.5), W], u => lerp(0.06, 0.048, u));
      b.m.position.copy(W); b.m.rotation.set(...q.r); dobrar(b.m, q.d || [0, 0, 0, 0, 0]);
    }
  };
  g.piscar = (u) => { for (const e of olhos) e.e.scale.y = 1 - 0.9 * u; };
  g.olhar = (x, y) => { for (const e of olhos) { e.iris.position.x = x * 0.02; e.pup.position.x = x * 0.02; e.iris.position.y = -0.005 + y * 0.015; e.pup.position.y = -0.005 + y * 0.015; } };
  g.pose({});
  return g;
}
/* chifres e olhos vermelhos */
export function chifres(p) {
  const g = grp(p.cabeca.children[0]); g.visible = false;
  for (const s of [-1, 1]) {
    const h = grp(g, [s * 0.2, 0.36, 0.1], [0.2, 0, -s * 0.45]);
    const pts = []; for (let i = 0; i <= 10; i++) { const u = i / 10; pts.push(V(s * u * u * 0.08, u * 0.3, 0)); }
    const tb = new Tube(T('#d81b1b'), 10, 12); tb.update(pts, u => 0.07 * (1 - u) + 0.004); h.add(tb.mesh); h.cresce = u => h.scale.setScalar(Math.max(0.001, u));
  }
  g.cresce = u => g.children.forEach(h => h.cresce(u));
  return g;
}
export function olhosVermelhos(p, liga) { for (const e of p.olhos) { e.iris.material = liga ? B('#ff1a1a') : T(C.iris); e.pup.material = liga ? B('#ff9a9a') : T(C.pupila); } }

/* ---------- o quarto ---------- */
export function quarto() {
  const g = grp();
  plane(9, 5, T(C.parede), { parent: g, pos: [0, 1.6, -2.4] });
  plane(6, 5, T(C.paredeLado), { parent: g, pos: [2.6, 1.6, 0.2], rot: [0, -Math.PI / 2, 0] });
  plane(9, 6, T(C.teto), { parent: g, pos: [0, 3.2, 0], rot: [Math.PI / 2, 0, 0] });
  /* cama atrás à esquerda */
  box(2.6, 0.5, 2.2, C.cama, { parent: g, pos: [-2.0, 0.35, -1.2] });
  box(2.65, 0.28, 2.25, C.coberta, { parent: g, pos: [-2.0, 0.72, -1.15], r: 0.12 });
  for (let i = 0; i < 4; i++) box(0.6, 0.12, 0.5, C.cobertaEsc, { parent: g, pos: [-2.6 + i * 0.4, 0.88, -0.6 - (i % 2) * 0.5], rot: [0, i, 0.1], r: 0.06 });
  box(0.9, 0.3, 0.45, C.travesseiro, { parent: g, pos: [-2.4, 0.98, -2.0], rot: [0.3, 0.1, 0], r: 0.12 });
  box(2.7, 1.1, 0.12, C.cama, { parent: g, pos: [-2.0, 1.05, -2.32] });
  /* prateleira, planta e quadro à direita */
  box(1.2, 0.05, 0.3, C.prateleira, { parent: g, pos: [1.6, 1.9, -2.25] });
  cyl(0.09, 0.07, 0.16, C.vaso, { parent: g, pos: [1.3, 2.0, -2.25] });
  for (let i = 0; i < 5; i++) sph(0.08, C.planta, { parent: g, pos: [1.3 + Math.cos(i * 1.3) * 0.08, 2.14 + (i % 2) * 0.05, -2.25 + Math.sin(i * 1.3) * 0.06], scl: [1, 1.4, 1] });
  box(0.18, 0.24, 0.15, '#5a6f8a', { parent: g, pos: [1.75, 2.04, -2.25] }); box(0.14, 0.2, 0.15, '#c9a86a', { parent: g, pos: [1.95, 2.02, -2.25] });
  const arte = ctex(256, 320, (x, w, h) => { x.fillStyle = C.quadro; x.fillRect(0, 0, w, h); x.fillStyle = '#d98b5f'; x.beginPath(); x.arc(w * 0.5, h * 0.42, w * 0.26, 0, 7); x.fill(); x.fillStyle = '#5b7da1'; x.fillRect(0, h * 0.62, w, h * 0.38); });
  const q = sign('', 0.7, 0.88, { parent: g, pos: [1.0, 1.25, -2.35], bg: C.quadro, borderW: 0 }); q.face.material = new THREE.MeshToonMaterial({ map: arte });
  /* janela de luz na parede da direita */
  plane(1.3, 1.6, B(C.janelaLuz), { parent: g, pos: [2.58, 1.7, -0.6], rot: [0, -Math.PI / 2, 0] });
  return g;
}
function sign(t, w, h, o) { const g = grp(o.parent, o.pos); box(w + 0.06, h + 0.06, 0.04, '#2b2a2a', { parent: g, pos: [0, 0, -0.02], r: 0.01 }); g.face = plane(w, h, T(o.bg), { parent: g, pos: [0, 0, 0.002] }); return g; }

/* ---------- cidade vista do alto ao pôr do sol ---------- */
export function cidade() {
  const g = grp(); setSeed(5);
  plane(900, 900, T(C.chaoCidade), { parent: g, rot: [-Math.PI / 2, 0, 0] });
  const geo = new THREE.BoxGeometry(1, 1, 1); geo.translate(0, 0.5, 0);
  const mats = C.predio.map(c => T(c)); const n = 2600; const inst = mats.map(m => new THREE.InstancedMesh(geo, m, n)); const cnt = mats.map(() => 0);
  const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), S = new THREE.Vector3(), P = new THREE.Vector3();
  for (let i = -60; i < 60; i++) for (let j = -70; j < 10; j++) {
    if (i % 5 === 0 || j % 6 === 0 || rnd() < 0.25) continue; const k = Math.floor(rnd() * mats.length); if (cnt[k] >= n) continue;
    const h = 1 + rnd() * rnd() * (Math.abs(i) < 15 && j > -30 ? 14 : 5);
    P.set(i * 4 + rnd(), 0, j * 4 + rnd()); S.set(2.6 + rnd() * 0.8, h, 2.6 + rnd() * 0.8); M.compose(P, Q, S); inst[k].setMatrixAt(cnt[k]++, M);
  }
  inst.forEach((m, k) => { m.count = cnt[k]; m.castShadow = m.receiveShadow = true; g.add(m); });
  /* luzes das janelas */
  const lg = new THREE.InstancedMesh(new THREE.BoxGeometry(0.5, 0.3, 0.5), B('#ffd98a'), 1500); let nl = 0;
  for (let i = 0; i < 1500; i++) { P.set((rnd() - 0.5) * 480, 0.4 + rnd() * 3, -rnd() * 280); S.set(1, 1, 1); M.compose(P, Q, S); lg.setMatrixAt(nl++, M); } lg.count = nl; g.add(lg);
  return g;
}
export function ceuPorDoSol() {
  return ctex(64, 512, (x, w, h) => { const gr = x.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, C.ceuTopo); gr.addColorStop(0.55, C.ceuMeio); gr.addColorStop(0.85, C.ceuBaixo); gr.addColorStop(1, '#ffd9a0'); x.fillStyle = gr; x.fillRect(0, 0, w, h); });
}

/* ---------- elenco de pessoas (retratos para colagens) ---------- */
export const ELENCO = [
  { pele: '#f2c9a8', cabelo: '#2b2420', estilo: 'curto', barba: '#2b2420', roupa: '#2f3b4a', fundo: '#6c7f95', semente: 3 },
  { pele: '#e8b48f', cabelo: '#c9a165', estilo: 'longo', roupa: '#d9d4cc', fundo: '#b9a58e', semente: 4 },
  { pele: '#8d5a3b', cabelo: '#1c1715', estilo: 'curto', barba: '#1c1715', roupa: '#3f6a52', fundo: '#4a5a4f', semente: 5 },
  { pele: '#f5d2b8', cabelo: '#7a3d22', estilo: 'coque', oculos: '#1d1d1d', roupa: '#8c2f3a', fundo: '#d9c2b0', semente: 6 },
  { pele: '#c99470', cabelo: '#141414', estilo: 'curto', roupa: '#1d1f26', oculos: '#1d1d1d', fundo: '#283447', semente: 7 },
  { pele: '#f0c4a4', cabelo: '#9a9a9a', estilo: 'careca', barba: '#9a9a9a', roupa: '#555b66', fundo: '#8d8f94', semente: 8 },
  { pele: '#6e4630', cabelo: '#1a1412', estilo: 'longo', roupa: '#c78a3a', fundo: '#a06a4c', semente: 9 },
  { pele: '#f2c9a8', cabelo: '#b5562e', estilo: 'ondulado', roupa: '#2c4c7a', fundo: '#556f93', semente: 10 },
];

/* ---------- mesa de trabalho com notebook (vai junto do criador; a tela do notebook brilha) ---------- */
export function mesa() {
  const g = grp(); g.visible = false;
  box(1.7, 0.05, 0.8, '#8a6a4f', { parent: g, pos: [0, 0.7, 0.5], r: 0.01 });
  for (const [lx, lz] of [[-0.8, 0.15], [0.8, 0.15], [-0.8, 0.85], [0.8, 0.85]]) cyl(0.025, 0.025, 0.68, '#6e533d', { parent: g, pos: [lx, 0.34, lz] });
  const nb = grp(g, [0, 0.725, 0.5]);
  const tecl = ctex(512, 340, (x, w, h) => { x.fillStyle = '#2b2f36'; x.fillRect(0, 0, w, h); x.fillStyle = '#41464f';
    for (let r = 0; r < 5; r++) for (let c = 0; c < 13; c++) x.fillRect(18 + c * 37, 20 + r * 38, 32, 32); x.fillRect(120, 20 + 5 * 38, 270, 30); x.fillStyle = '#383c44'; x.fillRect(176, 255, 160, 70); });
  box(0.56, 0.022, 0.38, '#3a3e46', { parent: nb, pos: [0, 0.011, 0], r: 0.008 });
  plane(0.52, 0.34, new THREE.MeshBasicMaterial({ map: tecl, color: '#aaaaaa' }), { parent: nb, pos: [0, 0.023, 0.005], rot: [-Math.PI / 2, 0, 0] });
  const dob = grp(nb, [0, 0.02, -0.19], [-0.32, 0, 0]);
  box(0.56, 0.36, 0.016, '#3a3e46', { parent: dob, pos: [0, 0.18, -0.008], r: 0.008 });
  const brilho = ctex(512, 320, (x, w, h) => { x.fillStyle = '#10141c'; x.fillRect(0, 0, w, h); x.fillStyle = '#1d2533'; x.fillRect(16, 16, w * 0.62, h * 0.55);
    x.fillStyle = '#4ff0ff'; x.fillRect(16, h * 0.7, w * 0.3, 14); x.fillStyle = '#ff9a3c'; x.fillRect(w * 0.36, h * 0.7, w * 0.22, 14); x.fillStyle = '#7d6cff'; x.fillRect(16, h * 0.8, w * 0.5, 14); x.fillStyle = '#3ddc84'; x.fillRect(w * 0.2, h * 0.9, w * 0.6, 12); });
  plane(0.52, 0.32, B('#ffffff', { map: brilho }), { parent: dob, pos: [0, 0.18, 0.001] });
  g.teclado = [0, 0.75, 0.5];
  return g;
}

/* ---------- sala de agência: fileiras de editores, cada um no seu monitor ---------- */
export function agencia() {
  const g = grp(); plane(40, 40, T('#9aa1ab'), { parent: g, rot: [-Math.PI / 2, 0, 0] });
  plane(24, 8, T('#c9ccd1'), { parent: g, pos: [0, 4, -6] });
  for (let i = 0; i < 6; i++) plane(1.6, 2.2, B('#eef4ff'), { parent: g, pos: [-8 + i * 3.2, 3.2, -5.98] });
  const pessoas = []; let n = 0;
  for (let r = 0; r < 3; r++) for (let c = 0; c < 4; c++) {
    const x = (c - 1.5) * 2.2 + (r % 2) * 0.5, z = -r * 2.4; const o = ELENCO[(n++) % ELENCO.length];
    const p = pessoa({ ...o, semente: o.semente + 20 * r }); p.position.set(x, 0, z); g.add(p);
    p.pose({ maoE: { p: [0.2, 0.74, 0.45], r: [1.5, 0, 0], d: [0.3, 0.3, 0.3, 0.3, 0.3] }, maoD: { p: [-0.2, 0.74, 0.45], r: [1.5, 0, 0], d: [0.3, 0.3, 0.3, 0.3, 0.3] }, cab: [0.12, 0, 0] });
    pessoas.push(p);
    box(1.6, 0.05, 0.7, '#e7e2da', { parent: g, pos: [x, 0.7, z + 0.55], r: 0.01 });
    const m = grp(g, [x, 0.73, z + 0.75]); cyl(0.03, 0.03, 0.22, '#30343b', { parent: m, pos: [0, 0.11, 0] });
    box(0.7, 0.42, 0.04, '#23262c', { parent: m, pos: [0, 0.42, 0], r: 0.01 });
  }
  g.pessoas = pessoas; return g;
}

/* ---------- quarto escuro: um editor de costas, iluminado pelo monitor ---------- */
export function quartoEscuro() {
  const g = grp(); plane(12, 12, T('#1a1d26'), { parent: g, rot: [-Math.PI / 2, 0, 0] });
  plane(12, 6, T('#20242f'), { parent: g, pos: [0, 3, -1.6] });
  plane(0.9, 1.3, B('#2c3e66'), { parent: g, pos: [1.7, 1.9, -1.58] });
  box(2.0, 0.06, 0.9, '#3b3530', { parent: g, pos: [0, 0.7, -0.75], r: 0.01 });
  const mon = grp(g, [0, 0.73, -1.05]); cyl(0.04, 0.05, 0.3, '#22252b', { parent: mon, pos: [0, 0.15, 0] });
  box(1.2, 0.7, 0.05, '#15171b', { parent: mon, pos: [0, 0.68, 0], r: 0.015 });
  const ui = ctex(640, 360, (x, w, h) => { x.fillStyle = '#0e1118'; x.fillRect(0, 0, w, h); x.fillStyle = '#26324a'; x.fillRect(20, 20, w * 0.6, h * 0.55); x.fillStyle = '#1a2130'; x.fillRect(w * 0.66, 20, w * 0.3, h * 0.55);
    const cs = ['#4ff0ff', '#ff9a3c', '#7d6cff', '#3ddc84']; for (let r = 0; r < 4; r++) for (let c = 0; c < 6; c++) { x.fillStyle = cs[(r + c) % 4]; x.fillRect(20 + c * 98 + (r % 2) * 30, h * 0.66 + r * 26, 80, 18); } });
  const tela = plane(1.14, 0.64, B('#ffffff', { map: ui }), { parent: mon, pos: [0, 0.68, 0.027] });
  const editor = pessoa({ pele: '#e8b48f', cabelo: '#2b2420', estilo: 'curto', roupa: '#3a3f4a', fone: true, semente: 33 });
  editor.rotation.y = Math.PI; editor.position.set(0, 0, 0.1); g.add(editor);
  editor.pose({ maoE: { p: [0.22, 0.75, 0.45], r: [1.5, 0, 0], d: [0.3, 0.3, 0.3, 0.3, 0.3] }, maoD: { p: [-0.22, 0.75, 0.45], r: [1.5, 0, 0], d: [0.3, 0.3, 0.3, 0.3, 0.3] } });
  g.tela = tela; g.editor = editor; return g;
}

/* ---------- natureza: trilha na floresta e lago ao pôr do sol ---------- */
function arvore(parent, x, z, s, cor) { const a = grp(parent, [x, 0, z]); cyl(0.12 * s, 0.16 * s, 1.2 * s, '#5a3d2b', { parent: a, pos: [0, 0.6 * s, 0], out: false });
  for (let i = 0; i < 3; i++) cone((1.1 - i * 0.25) * s, 1.5 * s, cor, { parent: a, pos: [0, (1.5 + i * 0.85) * s, 0], out: false }); return a; }
export function trilheiro() {
  const g = grp(); const p = pessoa({ pele: '#e8b48f', cabelo: '#4a3222', estilo: 'curto', roupa: '#3f6a52', semente: 44 }); p.position.y = 0.78; g.add(p);
  box(0.55, 0.62, 0.3, '#b8562e', { parent: p, pos: [0, 0.68, -0.38], r: 0.08 });
  const pernas = [-1, 1].map(s => { const q = grp(g, [s * 0.17, 0.86, 0]); capsule(0.1, 0.62, '#3b3f4a', { parent: q, pos: [0, -0.42, 0] }); box(0.17, 0.09, 0.28, '#2a2320', { parent: q, pos: [0, -0.82, 0.05], r: 0.03 }); return q; });
  g.andar = (t, v = 1) => { const f = Math.sin(t * 7) * v; pernas[0].rotation.x = 0.45 * f; pernas[1].rotation.x = -0.45 * f; p.position.y = 0.78 + 0.025 * Math.abs(Math.cos(t * 7)) * v;
    p.pose({ maoE: { p: [0.42, 0.3, 0.08 - 0.15 * f], r: [0, 0, 0.2], d: [0.3, 0.3, 0.3, 0.3, 0.3] }, maoD: { p: [-0.42, 0.3, 0.08 + 0.15 * f], r: [0, 0, -0.2], d: [0.3, 0.3, 0.3, 0.3, 0.3] } }); };
  g.andar(0, 0); return g;
}
export function trilha() {
  const g = grp(); setSeed(77);
  plane(200, 200, T('#5f8f4a'), { parent: g, rot: [-Math.PI / 2, 0, 0] });
  for (let i = 0; i < 40; i++) { const z = -i * 1.5; plane(1.5, 1.7, T('#b08a5c'), { parent: g, pos: [Math.sin(i * 0.18) * 1.2, 0.01, z], rot: [-Math.PI / 2, 0, Math.cos(i * 0.18) * 0.2] }); }
  const cores = ['#2f6b3c', '#3b7d45', '#285c35'];
  for (let i = 0; i < 140; i++) { const z = -rnd() * 70 + 6, lado = rnd() < 0.5 ? -1 : 1; const x = Math.sin(-z / 1.5 * 0.18) * 1.2 + lado * (2.2 + rnd() * 14); arvore(g, x, z, 0.8 + rnd() * 1.2, cores[i % 3]); }
  const p = trilheiro(); p.rotation.y = Math.PI; g.add(p); g.pessoa = p; return g;
}
export function lago() {
  const g = grp(); setSeed(91);
  const agua = ctex(64, 512, (x, w, h) => { const gr = x.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#ffb064'); gr.addColorStop(0.3, '#c8708a'); gr.addColorStop(1, '#2f3f6e'); x.fillStyle = gr; x.fillRect(0, 0, w, h); });
  plane(400, 300, B('#ffffff', { map: agua }), { parent: g, pos: [0, 0, -140], rot: [-Math.PI / 2, 0, 0] });
  plane(60, 14, T('#3c5a34'), { parent: g, pos: [0, 0.02, 4], rot: [-Math.PI / 2, 0, 0] });
  const sol = new THREE.Mesh(new THREE.CircleGeometry(9, 40), B('#ffe2a8')); sol.position.set(-14, 8, -200); g.add(sol);
  for (let i = 0; i < 9; i++) cone(18 + rnd() * 14, 14 + rnd() * 12, i % 2 ? '#4b3a5c' : '#3a2f4c', { parent: g, pos: [-110 + i * 28, 6, -230 - rnd() * 20], out: false });
  for (let i = 0; i < 16; i++) arvore(g, (i < 8 ? -1 : 1) * (6 + rnd() * 12), -2 - rnd() * 10, 1 + rnd(), '#22402a');
  const p = trilheiro(); p.rotation.y = Math.PI; p.position.set(0.8, 0, 1.5); g.add(p); g.pessoa = p; return g;
}

/* ---------- "cena de filme": homem de terno numa mesa de jogo, sob uma luminária ---------- */
export function mesaJogo() {
  const g = grp(); const fundo = grp(g);
  plane(14, 8, T('#2a1a1a'), { parent: fundo, pos: [0, 3, -3] }); plane(20, 20, T('#1d1414'), { parent: fundo, rot: [-Math.PI / 2, 0, 0] });
  cyl(1.4, 1.4, 0.08, '#1f6b45', { parent: fundo, pos: [0, 0.74, 1.75], seg: 48 }); cyl(1.45, 1.45, 0.06, '#5a3524', { parent: fundo, pos: [0, 0.69, 1.75], seg: 48 });
  for (let i = 0; i < 5; i++) box(0.12, 0.004, 0.17, '#f4f1ea', { parent: fundo, pos: [-0.3 + i * 0.15, 0.785, 0.75], rot: [0, (i - 2) * 0.12, 0], r: 0.004, out: false });
  for (let i = 0; i < 4; i++) for (let k = 0; k < 3 + i; k++) cyl(0.06, 0.06, 0.02, ['#c9302c', '#e8e2d0', '#2a5bff', '#1d1d1d'][i], { parent: fundo, pos: [0.45 + i * 0.15, 0.79 + k * 0.022, 0.62], out: false });
  const lum = grp(g, [0, 2.35, 1.1]); cyl(0.01, 0.01, 0.8, '#111', { parent: lum, pos: [0, 0.4, 0] }); cone(0.45, 0.3, '#2b3b2b', { parent: lum, pos: [0, 0, 0], out: false });
  const luz = new THREE.Mesh(new THREE.CircleGeometry(0.4, 32), B('#fff2c4')); luz.rotation.x = Math.PI / 2; luz.position.y = -0.151; lum.add(luz);
  const homem = pessoa({ pele: '#e3b08f', cabelo: '#1c1715', estilo: 'curto', roupa: '#1b1d22', terno: true, barba: '#1c1715', semente: 55 }); g.add(homem);
  homem.pose({ maoE: { p: [0.3, 0.83, 0.5], r: [1.5, 0, 0.3], d: [0.4, 0.4, 0.4, 0.4, 0.4] }, maoD: { p: [-0.32, 0.83, 0.45], r: [1.5, 0, -0.3], d: [0.6, 0.6, 0.6, 0.6, 0.6] }, cab: [0.08, 0, 0] });
  g.fundo = fundo; g.homem = homem; g.lum = lum; return g;
}

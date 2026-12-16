/* Papel Elementos: personagens do caso patos. Cada um é uma hierarquia de juntas (nada solto): o braço do fazendeiro
   é ombro -> cotovelo -> mão, então nunca some; a camisa xadrez é uma textura limpa só nas peças da camisa.
   Cada personagem expõe userData.pose(p) com ângulos em radianos. */
import { THREE, T, box, cyl, sph, capsule, cone, torus, grp, ctex } from '../../../nucleo/core.js';
import { PALETA as P } from '../estilo.js';

const xadrez = ctex(256, 256, (x, w, h) => {
  x.fillStyle = P.camisa; x.fillRect(0, 0, w, h);
  x.globalAlpha = 0.5; x.fillStyle = P.camisaXadrez; for (let i = 0; i < 4; i++) { x.fillRect(i * 64, 0, 26, h); x.fillRect(0, i * 64, w, 26); }
  x.globalAlpha = 0.45; x.fillStyle = '#f0d2bd'; for (let i = 0; i < 4; i++) { x.fillRect(i * 64 + 44, 0, 4, h); x.fillRect(0, i * 64 + 44, w, 4); }
}, { rep: [2, 2] });
const mCamisa = T('#ffffff', { map: xadrez });
const vestir = (m, mat) => { m.material = mat; return m; };

export function fazendeiro() {
  const g = new THREE.Group(); g.name = 'fazendeiro';
  const quadril = grp(g, [0, 0.92, 0]);
  const pernas = [-1, 1].map(s => {
    const hip = grp(quadril, [s * 0.105, 0, 0]);
    capsule(0.088, 0.27, P.jeans, { parent: hip, pos: [0, -0.2, 0] });
    const joelho = grp(hip, [0, -0.43, 0]); sph(0.08, P.jeans, { parent: joelho, out: false });
    capsule(0.078, 0.27, P.jeans, { parent: joelho, pos: [0, -0.2, 0] });
    const pe = grp(joelho, [0, -0.43, 0]); box(0.14, 0.11, 0.27, P.bota, { parent: pe, pos: [0, 0.0, 0.05], r: 0.045 });
    return { hip, joelho, pe };
  });
  const tronco = grp(quadril, [0, 0, 0]);
  vestir(capsule(0.2, 0.3, P.camisa, { parent: tronco, pos: [0, 0.34, 0], scl: [1, 1, 0.74] }), mCamisa);
  capsule(0.207, 0.06, P.jeans, { parent: tronco, pos: [0, 0.03, 0], scl: [1, 1, 0.76] });
  box(0.27, 0.27, 0.05, P.jeans, { parent: tronco, pos: [0, 0.3, 0.135], r: 0.02 });
  for (const s of [-1, 1]) {
    box(0.05, 0.36, 0.03, P.jeansEsc, { parent: tronco, pos: [s * 0.1, 0.48, 0.1], rot: [-0.35, 0, 0], r: 0.01 });
    box(0.05, 0.36, 0.03, P.jeansEsc, { parent: tronco, pos: [s * 0.1, 0.42, -0.13], rot: [0.25, 0, 0], r: 0.01 });
    sph(0.02, P.fivela, { parent: tronco, pos: [s * 0.095, 0.41, 0.165], out: false });
  }
  box(0.1, 0.07, 0.02, P.jeansEsc, { parent: tronco, pos: [0, 0.3, 0.166], r: 0.008, out: false });
  cyl(0.065, 0.07, 0.13, P.pele, { parent: tronco, pos: [0, 0.72, 0] });
  const cabeca = grp(tronco, [0, 0.86, 0]);
  sph(0.15, P.pele, { parent: cabeca, scl: [0.95, 1.05, 1] });
  sph(0.152, '#6b4a2e', { parent: cabeca, pos: [0, 0.01, -0.02], theta: Math.PI * 0.55, rot: [-0.5, 0, 0], out: false });
  sph(0.157, P.bone, { parent: cabeca, pos: [0, 0.035, 0], theta: Math.PI / 2 });
  box(0.24, 0.018, 0.15, P.boneAba, { parent: cabeca, pos: [0, 0.04, 0.17], r: 0.008 });
  const olhos = [-1, 1].map(s => sph(0.019, P.olho, { parent: cabeca, pos: [s * 0.052, 0.015, 0.138], out: false }));
  const sobr = [-1, 1].map(s => box(0.05, 0.012, 0.012, '#4a3220', { parent: cabeca, pos: [s * 0.055, 0.058, 0.14], rot: [0, 0, s * -0.12], r: 0, out: false }));
  sph(0.032, '#e09f78', { parent: cabeca, pos: [0, -0.015, 0.152] });
  for (const s of [-1, 1]) sph(0.035, P.pele, { parent: cabeca, pos: [s * 0.148, 0, 0] });
  const boca = box(0.06, 0.012, 0.012, '#6b2a20', { parent: cabeca, pos: [0, -0.07, 0.135], r: 0, out: false });
  const bracos = [-1, 1].map(s => {
    const ombro = grp(tronco, [s * 0.25, 0.58, 0]);
    vestir(sph(0.078, P.camisa, { parent: ombro }), mCamisa);
    vestir(capsule(0.066, 0.2, P.camisa, { parent: ombro, pos: [0, -0.15, 0] }), mCamisa);
    const cotovelo = grp(ombro, [0, -0.3, 0]); vestir(sph(0.064, P.camisa, { parent: cotovelo, out: false }), mCamisa);
    capsule(0.054, 0.18, P.pele, { parent: cotovelo, pos: [0, -0.14, 0] });
    const mao = grp(cotovelo, [0, -0.29, 0]); sph(0.062, P.pele, { parent: mao, scl: [0.9, 1.1, 0.9] });
    return { ombro, cotovelo, mao };
  });
  /* ferramentas na mão direita */
  const pa = grp(bracos[1].mao, [0, 0, 0]);
  cyl(0.02, 0.02, 1.15, P.madeira, { parent: pa, pos: [0, 0, 0.15], rot: [Math.PI / 2, 0, 0] });
  box(0.2, 0.26, 0.025, '#9aa3ad', { parent: pa, pos: [0, 0, 0.82], rot: [Math.PI / 2, 0, 0], r: 0.01 });
  const bico = grp(bracos[1].mao, [0, -0.02, 0.04]); cyl(0.03, 0.025, 0.16, '#3a9a4a', { parent: bico, rot: [Math.PI / 2, 0, 0], pos: [0, 0, 0.06] });
  const conta = grp(bracos[1].mao, [0, 0.05, 0.06]);
  const texConta = (valor, seta) => ctex(256, 340, (x, w, h) => {
    x.fillStyle = P.conta; x.fillRect(0, 0, w, h); x.fillStyle = '#1e3a6e'; x.fillRect(0, 0, w, 64); x.fillStyle = '#fff'; x.textAlign = 'center';
    x.font = '800 30px Poppins'; x.fillText('CONTA DE LUZ', w / 2, 44);
    x.fillStyle = '#9aa0a8'; for (let i = 0; i < 4; i++) x.fillRect(30, 90 + i * 26, 196 - i * 30, 10);
    x.fillStyle = seta ? P.erro : P.ok; x.font = '800 64px Poppins'; x.fillText(valor, w / 2, 270);
    if (seta) { x.beginPath(); x.moveTo(205, 190); x.lineTo(240, 225); x.lineTo(220, 225); x.lineTo(220, 280); x.lineTo(190, 280); x.lineTo(190, 225); x.lineTo(170, 225); x.closePath(); x.fill(); }
  });
  const folha = new THREE.Mesh(new THREE.PlaneGeometry(0.24, 0.32), new THREE.MeshToonMaterial({ map: texConta('R$ 480', true), side: THREE.DoubleSide }));
  folha.position.set(0, 0.1, 0.02); folha.rotation.set(-1.25, 0, 0); conta.add(folha);
  const tools = { pa, bico, conta };
  g.userData.pose = (p = {}) => {
    g.position.set(p.x ?? 0, p.y ?? 0, p.z ?? 0); g.rotation.y = p.ry ?? 0;
    const ag = p.agacha || 0; quadril.position.y = 0.92 - ag * 0.12;
    tronco.rotation.x = p.inclina || 0; tronco.rotation.z = p.lado || 0;
    pernas.forEach((L, i) => {
      const s = i ? 1 : -1; let h = -0.45 * ag, k = 0.9 * ag;
      if (p.passo != null) { const ph = p.passo + (i ? Math.PI : 0); h += Math.sin(ph) * 0.42 * (p.amp ?? 1); k += Math.max(0, -Math.cos(ph)) * 0.75 * (p.amp ?? 1); }
      L.hip.rotation.x = -h; L.joelho.rotation.x = k; L.pe.rotation.x = -(k - h) * 0.4 - (p.inclina || 0) * 0;
      L.hip.rotation.z = s * 0.03;
    });
    const br = p.bracos || [[0.08, 0.12, 0.25], [0.08, 0.12, 0.25]];
    bracos.forEach((A, i) => { const s = i ? 1 : -1; const [f, o, c] = br[i]; let ff = f;
      if (p.passo != null && !p.bracosFixos) ff += Math.sin(p.passo + (i ? 0 : Math.PI)) * 0.35 * (p.amp ?? 1);
      A.ombro.rotation.set(-ff, 0, s * o); A.cotovelo.rotation.x = -c; A.mao.rotation.x = p.punho?.[i] || 0; });
    cabeca.rotation.set(p.cabeca?.[0] || 0, p.cabeca?.[1] || 0, p.cabeca?.[2] || 0);
    const oe = p.olhos ?? 1; olhos.forEach(o => o.scale.set(oe, oe, oe)); sobr.forEach(b => { b.position.y = 0.058 + (oe - 1) * 0.02; });
    boca.scale.set(1 - (p.boca || 0) * 0.4, 1 + (p.boca || 0) * 3.5, 1);
    for (const k in tools) tools[k].visible = p.ferramenta === k;
  };
  g.userData.conta = (valor, seta) => { folha.material.map = texConta(valor, seta); folha.material.needsUpdate = true; };
  g.userData.maoDireita = bracos[1].mao; g.userData.bico = bico;
  g.userData.pose({});
  return g;
}

export function pato(macho = false) {
  const g = new THREE.Group(); const corpoCor = macho ? P.machoCorpo : P.pataCorpo;
  const corpo = grp(g, [0, 0, 0]);
  sph(0.16, corpoCor, { parent: corpo, pos: [0, 0.03, 0], scl: [0.82, 0.62, 1.3] });
  if (macho) sph(0.1, P.machoPeito, { parent: corpo, pos: [0, 0.055, 0.14], scl: [1.05, 1, 0.8] });
  cone(0.065, 0.15, macho ? P.machoRabo : P.pataEsc, { parent: corpo, pos: [0, 0.085, -0.22], rot: [-2.0, 0, 0] });
  const asas = [-1, 1].map(s => { const a = grp(corpo, [s * 0.105, 0.085, 0.02]);
    sph(0.1, macho ? P.machoCostas : P.pataEsc, { parent: a, pos: [s * 0.015, 0, -0.06], scl: [0.32, 0.5, 1.15] });
    box(0.012, 0.035, 0.06, P.espelho, { parent: a, pos: [s * 0.05, -0.005, -0.1], r: 0.004, out: false }); return a; });
  const pescoco = grp(corpo, [0, 0.1, 0.15]);
  capsule(0.048, 0.1, macho ? P.machoCabeca : corpoCor, { parent: pescoco, pos: [0, 0.06, 0], rot: [0.3, 0, 0] });
  if (macho) torus(0.05, 0.011, P.machoColar, { parent: pescoco, pos: [0, 0.03, 0.005], rot: [Math.PI / 2 + 0.3, 0, 0], out: false });
  const cab = grp(pescoco, [0, 0.15, 0.04]);
  sph(0.078, macho ? P.machoCabeca : P.pataClara, { parent: cab, scl: [0.88, 0.95, 1.1] });
  sph(0.044, macho ? P.bicoMacho : P.bico, { parent: cab, pos: [0, -0.02, 0.1], scl: [0.95, 0.38, 1.5] });
  for (const s of [-1, 1]) sph(0.014, P.olho, { parent: cab, pos: [s * 0.056, 0.018, 0.035], out: false });
  const pes = [-1, 1].map(s => { const p = grp(g, [s * 0.06, -0.05, 0.02]);
    cyl(0.011, 0.011, 0.09, P.pe, { parent: p, pos: [0, -0.045, 0], out: false });
    box(0.08, 0.012, 0.085, P.pe, { parent: p, pos: [0, -0.095, 0.03], r: 0.004 }); return p; });
  g.userData.pose = (p = {}) => {
    g.position.set(p.x ?? 0, p.y ?? 0, p.z ?? 0); g.rotation.y = p.ry ?? 0;
    const nd = p.nado ?? 0; corpo.position.y = Math.sin(nd * 2) * 0.008; corpo.rotation.x = p.pitch || 0;
    pescoco.rotation.x = (p.bica || 0) * 1.25 + Math.sin(nd) * 0.06; cab.rotation.x = -(p.bica || 0) * 0.4;
    cab.rotation.y = p.olha || 0;
    if (p.voo != null) { asas.forEach((a, i) => { const s = i ? 1 : -1; a.rotation.z = s * (0.6 + Math.sin(p.voo) * 0.9); a.rotation.x = 0; });
      pes.forEach(f => { f.rotation.x = 1.3; }); }
    else { asas.forEach((a, i) => { a.rotation.z = (i ? 1 : -1) * (p.abre || 0); a.rotation.x = 0; });
      pes.forEach((f, i) => { f.rotation.x = Math.sin(nd * (p.anda ? 1 : 1) + i * Math.PI) * (p.anda ? 0.5 : 0.6); }); }
  };
  g.userData.pose({}); return g;
}

export function patinho() {
  const g = new THREE.Group(); const corpo = grp(g, [0, 0.07, 0]);
  sph(0.06, P.patinho, { parent: corpo, scl: [0.85, 0.8, 1.12] });
  for (const s of [-1, 1]) sph(0.03, P.patinhoAsa, { parent: corpo, pos: [s * 0.045, 0.005, -0.01], scl: [0.4, 0.7, 1.1], out: false });
  const cab = grp(corpo, [0, 0.065, 0.045]); sph(0.045, P.patinho, { parent: cab });
  sph(0.022, P.bico, { parent: cab, pos: [0, -0.008, 0.048], scl: [1, 0.45, 1.3] });
  for (const s of [-1, 1]) sph(0.009, P.olho, { parent: cab, pos: [s * 0.03, 0.012, 0.03], out: false });
  const pes = [-1, 1].map(s => { const p = grp(g, [s * 0.03, 0.03, 0.01]); box(0.04, 0.008, 0.045, P.pe, { parent: p, pos: [0, -0.025, 0.012], r: 0.002 }); cyl(0.006, 0.006, 0.03, P.pe, { parent: p, pos: [0, -0.01, 0], out: false }); return p; });
  g.userData.pose = (p = {}) => { g.position.set(p.x ?? 0, p.y ?? 0, p.z ?? 0); g.rotation.y = p.ry ?? 0; const ph = p.passo ?? 0;
    corpo.position.y = 0.07 + Math.abs(Math.sin(ph)) * 0.03 * (p.amp ?? 1); pes.forEach((f, i) => { f.rotation.x = Math.sin(ph + i * Math.PI) * 0.6 * (p.amp ?? 1); }); cab.rotation.x = p.bica || 0; };
  g.userData.pose({}); return g;
}

export function peixe() {
  const g = new THREE.Group();
  sph(0.1, P.peixe, { parent: g, scl: [0.42, 0.72, 1.35] });
  sph(0.07, P.peixeBarriga, { parent: g, pos: [0, -0.03, 0.02], scl: [0.47, 0.5, 1.3], out: false });
  for (let i = 0; i < 4; i++) box(0.086, 0.01, 0.01, P.peixeEsc, { parent: g, pos: [0, 0.02, -0.06 + i * 0.04], rot: [0, 0, Math.PI / 2], scl: [0.9, 1, 1], r: 0, out: false });
  const rabo = grp(g, [0, 0, -0.13]); cone(0.075, 0.11, P.peixeEsc, { parent: rabo, pos: [0, 0, -0.04], rot: [Math.PI / 2, 0, 0], scl: [0.22, 1, 1] });
  cone(0.045, 0.08, P.peixeEsc, { parent: g, pos: [0, 0.08, -0.01], scl: [0.2, 1, 1.6] });
  for (const s of [-1, 1]) sph(0.013, P.olho, { parent: g, pos: [s * 0.036, 0.02, 0.09], out: false });
  g.userData.pose = (p = {}) => { g.position.set(p.x ?? 0, p.y ?? 0, p.z ?? 0); g.rotation.set(p.rx || 0, p.ry ?? 0, 0); rabo.rotation.y = Math.sin(p.nado ?? 0) * 0.5; };
  return g;
}

export function raposa() {
  const g = new THREE.Group(); const corpo = grp(g, [0, 0, 0]);
  capsule(0.115, 0.3, P.raposa, { parent: corpo, pos: [0, 0.33, 0], rot: [Math.PI / 2, 0, 0] });
  sph(0.085, P.raposaBranco, { parent: corpo, pos: [0, 0.3, 0.17], out: false });
  const cab = grp(corpo, [0, 0.45, 0.28]); sph(0.1, P.raposa, { parent: cab, scl: [1, 0.92, 1] });
  cone(0.065, 0.15, P.raposaBranco, { parent: cab, pos: [0, -0.03, 0.12], rot: [Math.PI / 2, 0, 0] });
  sph(0.022, P.raposaEsc, { parent: cab, pos: [0, -0.03, 0.2] });
  for (const s of [-1, 1]) { cone(0.04, 0.1, P.raposa, { parent: cab, pos: [s * 0.06, 0.1, -0.01] }); sph(0.014, P.olho, { parent: cab, pos: [s * 0.05, 0.03, 0.08], out: false }); }
  const cauda = grp(corpo, [0, 0.38, -0.27]); capsule(0.07, 0.22, P.raposa, { parent: cauda, pos: [0, 0, -0.14], rot: [-1.0, 0, 0] });
  sph(0.07, P.raposaBranco, { parent: cauda, pos: [0, -0.1, -0.3] });
  const pernas = [[-1, 1], [1, 1], [-1, -1], [1, -1]].map(([s, f]) => { const p = grp(corpo, [s * 0.07, 0.25, f * 0.15]); capsule(0.035, 0.16, P.raposaEsc, { parent: p, pos: [0, -0.12, 0] }); return p; });
  g.userData.pose = (p = {}) => { g.position.set(p.x ?? 0, p.y ?? 0, p.z ?? 0); g.rotation.y = p.ry ?? 0;
    corpo.rotation.x = p.cava ? 0.25 : 0; cab.rotation.x = p.cava ? 0.4 : 0; const ph = p.passo ?? 0;
    pernas.forEach((L, i) => { const fr = i < 2; if (p.cava && fr) L.rotation.x = -0.8 + Math.sin(ph * 2 + i * Math.PI) * 0.7; else L.rotation.x = Math.sin(ph + (i === 0 || i === 3 ? 0 : Math.PI)) * 0.55 * (p.amp ?? 1); });
    cauda.rotation.y = Math.sin(ph * 0.5) * 0.25; };
  g.userData.pose({}); return g;
}

/* Peças do caso bomba-saudade: personagens (Caio e Bia, versão com mais acabamento), parque, casa da Bia,
   celular, corações, arsenal com a bomba, bombardeiro, chão visto do alto e fumaça em sprites macios.
   Tudo feito com as primitivas do núcleo; nenhuma imagem de fora. */
import { THREE, T, B, box, cyl, sph, capsule, cone, lathe, torus, grp, plane, ctex, speckle, fitText, Tube, FONT, rnd, setSeed, addOutline, RAMP, clamp, lerp, ease, easeOut, back } from '../../nucleo/core.js';
import { PALETA as C, TEXTOS } from './estilo.js';
export { C };

/* ============================ tecidos ============================
   Textura de pano desenhada em canvas: cor-base, fios finos e pintas (malha, brim). Multiplica a rampa toon. */
const tecCache = new Map();
export function tecido(cor, tipo = 'malha', rep = [3, 3]) {
  const k = cor + tipo + rep; if (tecCache.has(k)) return tecCache.get(k);
  const tex = ctex(256, 256, (x, w, h) => {
    x.fillStyle = cor; x.fillRect(0, 0, w, h);
    const esc = 'rgba(0,0,0,0.10)', cla = 'rgba(255,255,255,0.10)';
    if (tipo === 'malha') { for (let i = 0; i < w; i += 8) { x.fillStyle = i % 16 ? esc : cla; x.fillRect(i, 0, 3, h); } for (let j = 0; j < h; j += 6) { x.fillStyle = 'rgba(0,0,0,0.05)'; x.fillRect(0, j, w, 1); } }
    if (tipo === 'brim') { x.strokeStyle = esc; x.lineWidth = 2; for (let i = -h; i < w; i += 6) { x.beginPath(); x.moveTo(i, h); x.lineTo(i + h, 0); x.stroke(); } x.strokeStyle = 'rgba(255,240,200,0.25)'; x.setLineDash([6, 5]); x.lineWidth = 2; x.beginPath(); x.moveTo(w * 0.5, 0); x.lineTo(w * 0.5, h); x.stroke(); x.setLineDash([]); }
    if (tipo === 'moletom') { for (let i = 0; i < 2600; i++) { x.fillStyle = i % 2 ? esc : cla; x.fillRect(rnd() * w, rnd() * h, 2, 2); } }
  }, { rep });
  const m = new THREE.MeshToonMaterial({ color: '#ffffff', map: tex, gradientMap: RAMP }); tecCache.set(k, m); return m;
}

/* ============================ personagem ============================
   Boneco de brinquedo de 1,2 m, olhando para +z, pés em y=0.
   Pose: { la/ra: [frente, lado, cotovelo, giro], ll/rl: [frente, joelho], cab: [vira, acena, inclina], tronco: [inclina, vira],
           sob: -1 brava .. 0 .. 1 triste, boca: 'sorriso'|'triste'|'neutra'|'aberta', abre, olhar: [x,y], lagrima: 0..1, olhos: 1..0,
           maoE/maoD: 0 aberta .. 1 fechada } */
export const POSE_EM_PE = { la: [0.05, 0.12, 0.15], ra: [0.05, 0.12, 0.15], ll: [0, 0], rl: [0, 0], cab: [0, 0, 0], tronco: [0, 0], sob: 0, boca: 'neutra', abre: 0, olhar: [0, 0], lagrima: 0, olhos: 1, maoE: 0.35, maoD: 0.35 };
export const POSE_SENTADO = { ...POSE_EM_PE, ll: [1.5, 1.5], rl: [1.5, 1.5], la: [0.75, 0.15, 0.55], ra: [0.75, 0.15, 0.55] };

export function boneco(o) {
  const raiz = grp(); const corpo = grp(raiz);
  const pele = o.pele || C.pele;
  const panoCamisa = tecido(o.camisa, o.tipoCamisa || 'malha', [4, 3]), panoCalca = tecido(o.calca, 'brim', [2, 3]);
  /* pernas: quadril -> joelho -> tornozelo; tênis com sola, biqueira, cadarço e listra */
  const perna = (s) => {
    const q = grp(corpo, [s * 0.088, 0.5, 0]); const j = grp(q, [0, -0.215, 0]); const t = grp(j, [0, -0.215, 0]);
    const pe = grp(t, [0, -0.025, 0.035]);
    box(0.12, 0.08, 0.2, o.tenis, { parent: pe, pos: [0, 0.005, 0], r: 0.035 });
    box(0.128, 0.03, 0.212, o.sola || C.sola, { parent: pe, pos: [0, -0.045, 0.002], r: 0.012 });
    box(0.11, 0.035, 0.05, o.sola || C.sola, { parent: pe, pos: [0, -0.02, 0.085], r: 0.015, out: false });
    for (let k = 0; k < 3; k++) box(0.06, 0.008, 0.012, C.cadarco, { parent: pe, pos: [0, 0.047, 0.01 + k * 0.025], r: 0.003, out: false });
    box(0.004, 0.028, 0.09, o.listra || '#ffffff', { parent: pe, pos: [s * 0.061, 0.0, -0.01], rot: [0.3, 0, 0], r: 0.001, out: false });
    torus(0.058, 0.014, o.calca, { parent: t, pos: [0, 0.03, 0], rot: [Math.PI / 2, 0, 0], seg: 16, out: false });
    const coxa = new Tube(panoCalca, 8, 12), canela = new Tube(panoCalca, 8, 12); raiz.add(coxa.mesh, canela.mesh);
    return { q, j, t, coxa, canela };
  };
  const L = perna(1), R = perna(-1);
  /* tronco com barra canelada, costura de ombro e (opcional) capuz, bolso e cordões */
  const tr = grp(corpo, [0, 0.5, 0]);
  lathe([[0, -0.1], [0.135, -0.1], [0.162, -0.04], [0.16, 0.05]], panoCalca, { parent: tr });
  box(0.012, 0.05, 0.03, '#d9b45a', { parent: tr, pos: [0, -0.02, 0.16], r: 0.004, out: false });
  lathe([[0, 0.02], [0.163, 0.02], [0.172, 0.12], [0.166, 0.24], [0.145, 0.32], [0.085, 0.37], [0, 0.375]], panoCamisa, { parent: tr });
  torus(0.163, 0.02, o.camisaEsc || o.camisa, { parent: tr, pos: [0, 0.035, 0], rot: [Math.PI / 2, 0, 0], seg: 36 });
  if (o.capuz) {
    const cz = sph(0.15, o.camisaEsc || o.camisa, { parent: tr, pos: [0, 0.37, -0.08], scl: [1.15, 0.65, 0.8] });
    torus(0.1, 0.026, o.camisaEsc || o.camisa, { parent: tr, pos: [0, 0.37, 0.0], rot: [Math.PI / 2 + 0.25, 0, 0], seg: 24 });
    for (const s of [1, -1]) { cyl(0.006, 0.006, 0.13, '#f4f4f0', { parent: tr, pos: [s * 0.035, 0.3, 0.155], rot: [0.15, 0, 0], out: false }); cyl(0.009, 0.009, 0.022, '#9aa3ad', { parent: tr, pos: [s * 0.035, 0.232, 0.164], out: false }); }
    box(0.2, 0.1, 0.03, o.camisaEsc || o.camisa, { parent: tr, pos: [0, 0.11, 0.16], r: 0.02 });
  }
  if (o.gola) for (const s of [1, -1]) box(0.085, 0.012, 0.06, o.gola, { parent: tr, pos: [s * 0.04, 0.37, 0.07], rot: [0.5, s * 0.5, s * 0.5], r: 0.005 });
  cyl(0.05, 0.055, 0.08, pele, { parent: tr, pos: [0, 0.39, 0] });
  /* braços: ombro -> giro -> cotovelo -> punho; mão com palma, 4 dedos e polegar */
  const braco = (s) => {
    const om = grp(tr, [s * 0.185, 0.3, 0]); const giro = grp(om); const co = grp(giro, [0, -0.165, 0]); const pu = grp(co, [0, -0.155, 0]);
    sph(0.055, o.camisa, { parent: om, pos: [0, 0.0, 0], out: false });
    const mao = grp(pu, [0, -0.012, 0]);
    box(0.042, 0.07, 0.072, pele, { parent: mao, pos: [0, -0.04, 0], r: 0.019 });
    const dedos = [];
    [[0.025, 0.032], [0.0085, 0.036], [-0.0085, 0.034], [-0.025, 0.028]].forEach(([z, len]) => {
      const d = grp(mao, [0, -0.07, z]); capsule(0.0095, len, pele, { parent: d, pos: [0, -len / 2 - 0.006, 0] }); dedos.push(d);
    });
    const pol = grp(mao, [-s * 0.008, -0.03, 0.036]); capsule(0.011, 0.03, pele, { parent: pol, pos: [0, -0.02, 0] });
    torus(0.044, 0.014, o.camisaEsc || o.camisa, { parent: pu, pos: [0, 0.02, 0], rot: [Math.PI / 2, 0, 0], seg: 18 });
    const sup = new Tube(panoCamisa, 8, 12), ant = new Tube(panoCamisa, 8, 12); raiz.add(sup.mesh, ant.mesh);
    return { om, giro, co, pu, mao, dedos, pol, sup, ant, s };
  };
  const LA = braco(1), RA = braco(-1);
  /* cabeça (gira no pescoço) */
  const pesc = grp(tr, [0, 0.4, 0]); const cab = grp(pesc, [0, 0.27, 0]);
  sph(0.28, pele, { parent: cab, seg: 40, seg2: 28 });
  for (const s of [1, -1]) { const or = grp(cab, [s * 0.272, -0.01, 0]); sph(0.06, pele, { parent: or, scl: [0.55, 1, 0.8] }); sph(0.032, o.bochecha || '#e6a98a', { parent: or, pos: [s * 0.012, 0, 0.01], scl: [0.5, 1, 0.8], out: false }); }
  sph(0.038, pele, { parent: cab, pos: [0, -0.035, 0.28], scl: [1.1, 0.9, 0.85] });
  /* olhos: esclera, íris com pupila e dois brilhos, linha de pálpebra */
  const olhos = [];
  for (const s of [1, -1]) {
    const g = grp(cab, [s * 0.098, 0.035, 0.232]);
    sph(0.062, '#ffffff', { parent: g, scl: [0.85, 1, 0.55] });
    const iris = sph(0.04, C.olhoIris, { parent: g, pos: [0, 0, 0.027], scl: [1, 1.05, 0.45], out: false });
    sph(0.022, '#0e0a08', { parent: iris, pos: [0, 0, 0.03], scl: [1, 1, 0.5], out: false });
    sph(0.012, '#ffffff', { parent: iris, pos: [0.013, 0.015, 0.04], out: false }).material = B('#ffffff');
    sph(0.006, '#ffffff', { parent: iris, pos: [-0.012, -0.012, 0.04], out: false }).material = B('#ffffff');
    torus(0.052, 0.008, '#20160f', { parent: g, pos: [0, 0.0, 0.018], rot: [0.0, 0, 0.35], arc: Math.PI * 0.75, seg: 18, out: false }).scale.set(1, 1.15, 1);
    if (o.cilios) for (const k of [0, 1]) box(0.04, 0.01, 0.01, '#20160f', { parent: g, pos: [s * (0.045 + k * 0.01), 0.045 + k * 0.012, 0.02], rot: [0, 0, s * (0.5 + k * 0.4)], r: 0.004, out: false });
    const sob = grp(cab, [s * 0.098, 0.13, 0.245]);
    capsule(0.013, 0.07, o.sobrancelha || C.cabelo, { parent: sob, rot: [0, 0, Math.PI / 2 - s * 0.12] });
    olhos.push({ g, iris, sob, s });
  }
  if (o.bochecha) for (const s of [1, -1]) { const b = sph(0.045, o.bochecha, { parent: cab, pos: [s * 0.17, -0.08, 0.215], scl: [1, 0.6, 0.3], out: false }); b.material = T(o.bochecha, { transparent: true, opacity: 0.55 }); }
  if (o.brinco) for (const s of [1, -1]) sph(0.018, o.brinco, { parent: cab, pos: [s * 0.285, -0.07, 0.01] });
  /* boca */
  const boca = grp(cab, [0, -0.135, 0.243]);
  const corBoca = o.labio || C.boca;
  const sorriso = grp(boca);
  const arco = torus(0.065, 0.013, corBoca, { parent: sorriso, rot: [0.25, 0, Math.PI], arc: Math.PI, seg: 20, out: false }); arco.rotation.z = Math.PI * 1.08; arco.position.y = 0.04;
  const triste = torus(0.05, 0.012, corBoca, { parent: boca, rot: [0.1, 0, 0.14], arc: Math.PI * 0.85, seg: 20, out: false }); triste.position.y = -0.04;
  const neutra = box(0.06, 0.014, 0.014, corBoca, { parent: boca, r: 0.006, out: false });
  const aberta = sph(0.05, '#3a1012', { parent: boca, scl: [1.1, 0.8, 0.35], out: false });
  sph(0.03, '#e46a6a', { parent: aberta, pos: [0, -0.024, 0.02], scl: [1, 0.5, 0.5], out: false }); /* posição em metros dentro da boca (antes ia parar na barriga) */
  box(0.06, 0.018, 0.02, '#ffffff', { parent: aberta, pos: [0, 0.032, 0.02], r: 0.006, out: false });
  const lagrimas = [];
  for (const s of [1, -1]) { const l = sph(0.022, C.lagrima, { parent: cab, scl: [0.9, 1.25, 0.7], out: false }); l.material = T(C.lagrima, { emissive: '#3a7fc0', emissiveIntensity: 0.25 }); l.visible = false; lagrimas.push({ l, s }); }
  if (o.cabelo) o.cabelo(cab);
  const P = { raiz, corpo, tr, cab, pesc, L, R, LA, RA, olhos, sorriso, triste, neutra, aberta, lagrimas };
  raiz.traverse((m) => { if (m.isMesh) m.receiveShadow = false; });
  raiz.userData.p = P;
  raiz.userData.pose = (p) => aplicarPose(P, p);
  aplicarPose(P, POSE_EM_PE);
  return raiz;
}
function pontos(raiz, a, b, c) {
  return [a, b, c].map((n) => raiz.worldToLocal(n.getWorldPosition(new THREE.Vector3())));
}
function aplicarPose(P, p) {
  const g = (k, d) => (p[k] !== undefined ? p[k] : d);
  for (const [A, k, km] of [[P.LA, 'la', 'maoE'], [P.RA, 'ra', 'maoD']]) {
    const v = g(k, [0, 0.1, 0]);
    A.om.rotation.set(-v[0], 0, A.s * v[1], 'XYZ'); A.giro.rotation.y = -A.s * (v[3] || 0); A.co.rotation.set(-v[2], 0, 0);
    A.pu.rotation.set(v[4] || 0, 0, 0);
    const f = g(km, 0.35); A.dedos.forEach((d, i) => { d.rotation.z = -A.s * f * (1.5 + i * 0.05); }); A.pol.rotation.set(-0.5 - f * 0.4, 0, -A.s * f * 0.7);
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
  const lg = g('lagrima', 0);
  for (const { l, s } of P.lagrimas) { l.visible = lg > 0.02; const u = (lg * 1.0 + (s > 0 ? 0 : 0.35)) % 1; l.position.set(s * 0.12, -0.02 - u * 0.14, 0.25 - u * 0.025); l.scale.setScalar(0.7 + 0.5 * Math.min(1, lg * 3)); }
  P.raiz.updateMatrixWorld(true);
  for (const A of [P.LA, P.RA]) {
    const [a, b2, c2] = pontos(P.raiz, A.om, A.co, A.pu);
    A.sup.update([a, a.clone().lerp(b2, 0.5), b2], (u) => 0.052 - u * 0.006);
    A.ant.update([b2, b2.clone().lerp(c2, 0.5), c2], (u) => 0.045 - u * 0.004);
  }
  for (const Lg of [P.L, P.R]) {
    const [a, b2, c2] = pontos(P.raiz, Lg.q, Lg.j, Lg.t);
    Lg.coxa.update([a, a.clone().lerp(b2, 0.5), b2], (u) => 0.072 - u * 0.008);
    Lg.canela.update([b2, b2.clone().lerp(c2, 0.5), c2], (u) => 0.063 - u * 0.01);
  }
}

/* cabelo em mechas: tufos (esferas achatadas) espalhados na calota, com dois tons */
function tufos(cab, n, cor, corLuz, raio, o = {}) {
  setSeed(o.semente || 3);
  for (let i = 0; i < n; i++) {
    const th = (o.th0 ?? 0) + rnd() * (o.th1 ?? 1.15), ph = rnd() * Math.PI * 2;
    if (o.evitar && o.evitar(th, ph)) continue;
    const dir = new THREE.Vector3(Math.sin(th) * Math.sin(ph), Math.cos(th), Math.sin(th) * Math.cos(ph));
    const r = raio * (0.7 + rnd() * 0.5);
    const m = sph(r, i % 3 ? cor : corLuz, { parent: cab, pos: dir.clone().multiplyScalar(o.dist || 0.29).toArray(), scl: [1.25, 0.7, 1.05], seg: 14, seg2: 10, out: i % 2 === 0 });
    m.lookAt(cab.localToWorld(dir.clone().multiplyScalar(2))); m.rotateX(Math.PI / 2);
  }
}
export function caio() {
  return boneco({
    camisa: C.caioMoletom, camisaEsc: C.caioMoletomEsc, tipoCamisa: 'moletom', capuz: true, calca: C.caioCalca, tenis: C.caioTenis, pele: C.pele,
    cabelo: (cab) => {
      const cap = sph(0.297, C.cabelo, { parent: cab, theta: 1.32, seg: 36 }); cap.rotation.x = -0.42; cap.position.set(0, 0.005, -0.012);
      cab.updateMatrixWorld(true);
      tufos(cab, 46, C.cabelo, C.cabeloLuz, 0.075, { th1: 1.25, evitar: (th, ph) => th > 0.75 && Math.cos(ph) > 0.35, semente: 9 });
      for (const [x, r] of [[-0.12, 0.5], [0.0, 0.0], [0.12, -0.5]]) sph(0.075, C.cabelo, { parent: cab, pos: [x, 0.215, 0.17], scl: [1.3, 0.62, 0.9] }).rotation.z = r;
      for (const s of [1, -1]) box(0.03, 0.09, 0.06, C.cabelo, { parent: cab, pos: [s * 0.262, 0.04, 0.06], r: 0.012, out: false });
    },
  });
}
export function bia() {
  return boneco({
    camisa: C.biaSueter, camisaEsc: C.biaSueterEsc, tipoCamisa: 'malha', gola: C.biaGola, calca: C.biaCalca, tenis: C.biaTenis, pele: C.peleBia, listra: C.biaSueter,
    cilios: true, bochecha: C.bochecha, labio: C.batom, brinco: C.brinco, sobrancelha: C.cabeloBia,
    cabelo: (cab) => {
      const cap = sph(0.3, C.cabeloBia, { parent: cab, theta: 1.4, seg: 36 }); cap.rotation.x = -0.34; cap.position.set(0, 0.005, -0.01);
      sph(0.275, C.cabeloBia, { parent: cab, pos: [0, -0.03, -0.06], scl: [1.1, 1.08, 1] });
      cab.updateMatrixWorld(true);
      tufos(cab, 30, C.cabeloBia, C.cabeloBiaLuz, 0.07, { th1: 1.1, evitar: (th, ph) => th > 0.7 && Math.cos(ph) > 0.3, semente: 4 });
      /* franja de lado */
      for (const [x, y, r] of [[-0.14, 0.2, 0.9], [-0.04, 0.23, 0.6], [0.07, 0.22, 0.25], [0.16, 0.17, -0.1]]) capsule(0.045, 0.12, x < 0 ? C.cabeloBia : C.cabeloBiaLuz, { parent: cab, pos: [x, y, 0.2], rot: [0.35, 0, r] });
      /* mechas compridas caindo nas costas e dos lados, com leve onda */
      for (let i = 0; i < 13; i++) {
        const a = -1.75 + i * (3.5 / 12); const x = Math.sin(a) * 0.27, z = -Math.cos(a) * 0.25 - 0.02;
        const m = grp(cab, [x, -0.02, z]); const lado = Math.abs(a) > 1.2;
        capsule(0.06, lado ? 0.36 : 0.44, i % 3 ? C.cabeloBia : C.cabeloBiaLuz, { parent: m, pos: [0, -0.2, 0], rot: [0.1 * Math.cos(i), 0, 0.05 * Math.sin(i * 2)] });
        sph(0.06, C.cabeloBia, { parent: m, pos: [Math.sin(a) * 0.02, lado ? -0.4 : -0.45, -0.02], scl: [1, 0.8, 1] });
      }
      const pre = grp(cab, [0.2, 0.18, 0.12], [0, 0, -0.6]); box(0.08, 0.025, 0.025, C.brinco, { parent: pre, r: 0.01 });
    },
  });
}

/* ============================ celular ============================
   Corpo preto com borda; tela é um canvas redesenhado pelo filme (estado). */
export function celular() {
  const g = grp();
  box(0.075, 0.15, 0.011, C.celular, { parent: g, r: 0.008 });
  box(0.079, 0.154, 0.007, C.celularBorda, { parent: g, pos: [0, 0, -0.001], r: 0.006, out: false });
  const cv = document.createElement('canvas'); cv.width = 360; cv.height = 720; const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace;
  const tela = plane(0.067, 0.138, new THREE.MeshBasicMaterial({ map: tex }), { parent: g, pos: [0, 0, 0.0058], recv: false });
  box(0.02, 0.022, 0.004, '#2a2d33', { parent: g, pos: [-0.018, 0.055, -0.0065], r: 0.004, out: false });
  return { g, cv, x: cv.getContext('2d'), tex, tela };
}
function rr(x, a, b, w, h, r) { x.beginPath(); x.roundRect(a, b, w, h, r); }
export function desenharTela(F, estado, o = {}) {
  const x = F.x, W = 360, H = 720;
  const g = x.createLinearGradient(0, 0, 0, H);
  if (estado === 'ligacao') {
    g.addColorStop(0, '#2b3a67'); g.addColorStop(1, '#5a3a6e'); x.fillStyle = g; x.fillRect(0, 0, W, H);
    x.fillStyle = '#ffffff'; x.textAlign = 'center'; x.font = `600 26px ${FONT}`; x.fillText('chamada em andamento', W / 2, 120);
    x.fillStyle = o.corAvatar || '#f0645a'; x.beginPath(); x.arc(W / 2, 260, 80, 0, 7); x.fill();
    x.fillStyle = '#fff'; x.font = `800 90px ${FONT}`; x.textBaseline = 'middle'; x.fillText(o.inicial || 'B', W / 2, 266); x.textBaseline = 'alphabetic';
    x.font = `800 44px ${FONT}`; x.fillText(o.nome || 'Bia', W / 2, 410); x.font = `600 30px ${FONT}`; x.fillText(o.tempo || '02:14', W / 2, 460);
    x.fillStyle = '#e53935'; x.beginPath(); x.arc(W / 2, 610, 48, 0, 7); x.fill();
  } else if (estado === 'app' || estado === 'enviando') {
    x.fillStyle = '#f3f4f6'; x.fillRect(0, 0, W, H);
    x.fillStyle = '#ff6a00'; x.fillRect(0, 0, W, 110); x.fillStyle = '#fff'; x.textAlign = 'center'; x.font = `800 44px ${FONT}`; x.fillText(TEXTOS.app, W / 2, 74);
    rr(x, 24, 140, W - 48, 330, 26); x.fillStyle = '#ffffff'; x.fill();
    /* desenho da bomba no cartão */
    x.save(); x.translate(W / 2, 260); x.fillStyle = C.bombaCorpo; x.strokeStyle = '#18181d'; x.lineWidth = 6; x.beginPath(); x.ellipse(0, 0, 120, 44, 0, 0, 7); x.fill(); x.stroke();
    x.fillStyle = C.bombaFaixa; x.fillRect(-30, -42, 18, 84); x.fillStyle = C.bombaNariz; x.beginPath(); x.ellipse(96, 0, 30, 34, 0, -1.4, 1.4); x.fill();
    x.fillStyle = '#18181d'; x.beginPath(); x.moveTo(-118, 0); x.lineTo(-160, -46); x.lineTo(-140, 0); x.lineTo(-160, 46); x.fill(); x.restore();
    x.fillStyle = '#c62828'; x.font = `800 38px ${FONT}`; x.fillText(TEXTOS.item, W / 2, 380); x.fillStyle = '#555'; x.font = `600 26px ${FONT}`; x.fillText('para: Bia', W / 2, 428);
    const k = o.aperto || 0; const R = 92 - 8 * k;
    x.fillStyle = estado === 'enviando' ? '#9e9e9e' : '#e53935'; x.beginPath(); x.arc(W / 2, 580, R, 0, 7); x.fill();
    x.fillStyle = '#fff'; x.font = `800 ${estado === 'enviando' ? 30 : 40}px ${FONT}`; x.textBaseline = 'middle'; x.fillText(estado === 'enviando' ? TEXTOS.enviando : TEXTOS.botao, W / 2, 582); x.textBaseline = 'alphabetic';
  } else if (estado === 'compartilhar') {
    x.fillStyle = '#ffffff'; x.fillRect(0, 0, W, H);
    x.fillStyle = '#18181d'; x.textAlign = 'center'; x.font = `800 40px ${FONT}`; x.fillText(TEXTOS.compartilhar, W / 2, 150);
    x.fillStyle = '#2f80ed'; x.beginPath(); x.arc(W / 2, 330, 95, 0, 7); x.fill();
    x.fillStyle = '#fff'; x.beginPath(); x.arc(W / 2, 300, 34, 0, 7); x.fill(); x.beginPath(); x.ellipse(W / 2, 385, 58, 40, 0, Math.PI, 0); x.fill();
    x.fillStyle = '#18181d'; x.font = `800 44px ${FONT}`; x.fillText(TEXTOS.amigo, W / 2, 500);
    rr(x, 60, 560, W - 120, 90, 45); x.fillStyle = o.aperto ? '#1b5fc0' : '#2f80ed'; x.fill(); x.fillStyle = '#fff'; x.font = `800 36px ${FONT}`; x.fillText(TEXTOS.botao, W / 2, 618);
  }
  F.tex.needsUpdate = true;
}

/* ============================ corações (sprites com contorno) ============================ */
export function texCoracao() {
  return ctex(128, 128, (x) => {
    const p = () => { x.beginPath(); x.moveTo(64, 112); x.bezierCurveTo(4, 70, 8, 16, 40, 16); x.bezierCurveTo(54, 16, 62, 26, 64, 36); x.bezierCurveTo(66, 26, 74, 16, 88, 16); x.bezierCurveTo(120, 16, 124, 70, 64, 112); x.closePath(); };
    p(); x.fillStyle = C.coracao; x.fill(); x.lineWidth = 7; x.strokeStyle = '#3a1020'; x.stroke();
    x.save(); p(); x.clip(); x.fillStyle = '#c92c58'; x.beginPath(); x.ellipse(80, 96, 60, 40, -0.4, 0, 7); x.fill(); x.restore();
    x.fillStyle = 'rgba(255,255,255,0.85)'; x.beginPath(); x.ellipse(40, 40, 12, 8, -0.7, 0, 7); x.fill();
  });
}

/* ============================ fumaça em sprites (substitui as bolhas) ============================
   Cada sprite é um "tufo": vários círculos somados, com 3 faixas de tom (luz de cima), contorno fino e borda macia.
   Sem esferas: de qualquer ângulo o tufo é um recorte macio, como fumaça de desenho. */
export function texTufo(semente, tons = [C.fumacaClara, C.fumacaMeio, C.fumacaSombra], o = {}) {
  setSeed(semente);
  const N = 256, cv = document.createElement('canvas'); cv.width = cv.height = N; const x = cv.getContext('2d');
  const bolas = [[128, 132, 70]]; for (let i = 0; i < 7; i++) { const a = rnd() * Math.PI * 2, d = 30 + rnd() * 30; bolas.push([128 + Math.cos(a) * d, 128 + Math.sin(a) * d * 0.8, 34 + rnd() * 22]); }
  const forma = (dx, dy, s) => { x.beginPath(); for (const [bx, by, r] of bolas) { x.moveTo(128 + (bx - 128) * s + dx + r * s, 128 + (by - 128) * s + dy); x.arc(128 + (bx - 128) * s + dx, 128 + (by - 128) * s + dy, r * s, 0, 7); } };
  const tmp = document.createElement('canvas'); tmp.width = tmp.height = N; const y = tmp.getContext('2d');
  /* contorno: forma um pouco maior em tom escuro */
  x.save(); x.fillStyle = o.contorno || 'rgba(60,48,44,0.75)'; x.translate(128, 128); x.scale(1.035, 1.035); x.translate(-128, -128); forma(0, 0, 1); x.fill(); x.restore();
  forma(0, 0, 1); x.fillStyle = tons[2]; x.fill();
  x.save(); forma(0, 0, 1); x.clip(); forma(-10, -16, 0.94); x.fillStyle = tons[1]; x.fill(); forma(-22, -32, 0.8); x.fillStyle = tons[0]; x.fill(); x.restore();
  /* borda macia */
  y.filter = `blur(${o.blur ?? 2.5}px)`; y.drawImage(cv, 0, 0);
  const tex = new THREE.CanvasTexture(tmp); tex.colorSpace = THREE.SRGBColorSpace; return tex;
}
export function tufo(tex, o = {}) {
  const m = new THREE.SpriteMaterial({ map: tex, transparent: true, depthWrite: false, fog: o.fog ?? true, color: o.cor || '#ffffff', rotation: o.rot ?? 0 });
  const s = new THREE.Sprite(m); return s;
}
/* nuvem de céu feita de tufos (sprites) */
export function nuvemTufos(texs, n = 8, tam = 30) {
  const g = grp(); for (let i = 0; i < n; i++) { const s = tufo(texs[i % texs.length], { rot: rnd() * 0.6 - 0.3 }); const k = tam * (0.6 + rnd() * 0.6); s.scale.set(k * 1.3, k, 1); s.position.set((i - n / 2) * tam * 0.45 + rnd() * tam * 0.2, rnd() * tam * 0.25 + (i % 3 === 1 ? tam * 0.2 : 0), rnd() * 2); g.add(s); } return g;
}
/* cogumelo da explosão: tronco que sobe, chapéu que rola e se abre, saia de poeira no chão.
   atualizar(idade): idade em segundos desde o clarão. Escala em metros (altura final ~ 260 m). */
export function cogumelo(texs) {
  const g = grp(); const partes = [];
  setSeed(77);
  const add = (tipo, i, n) => { const s = tufo(texs[(i + tipo.length) % texs.length], { rot: rnd() * 6 }); g.add(s); partes.push({ s, tipo, i, n, j: rnd(), a: rnd() * Math.PI * 2 }); };
  for (let i = 0; i < 18; i++) add('tronco', i, 18);
  for (let i = 0; i < 26; i++) add('anel', i, 26);
  for (let i = 0; i < 10; i++) add('topo', i, 10);
  for (let i = 0; i < 22; i++) add('saia', i, 22);
  for (let i = 0; i < 6; i++) add('bola', i, 6);
  const corFogo = new THREE.Color(C.fogo), corFogoF = new THREE.Color(C.fogoForte), corFumo = new THREE.Color('#ffffff'), corBase = new THREE.Color('#e7d2bd'), tmp = new THREE.Color();
  function atualizar(idade) {
    g.visible = idade >= 0; if (idade < 0) return;
    const sobe = easeOut(idade / 1.6), Hc = 40 + 220 * sobe, Rc = 30 + 70 * easeOut(idade / 1.4), quente = Math.max(0, 1 - idade / 0.9);
    for (const p of partes) {
      const s = p.s; let k = 1;
      if (p.tipo === 'bola') { s.visible = idade < 0.7; const r = 20 + 60 * easeOut(idade / 0.4); s.position.set(Math.cos(p.a) * r * 0.4, r * 0.6 + p.j * 20, Math.sin(p.a) * r * 0.3); k = r * 1.4; s.material.color.copy(corFogo).lerp(corFogoF, p.j); s.material.opacity = 1 - clamp((idade - 0.4) / 0.3); }
      else if (p.tipo === 'tronco') { const u = p.i / p.n; s.visible = u * Hc < Hc * 0.98; s.position.set(Math.sin(p.i * 2.1) * 8, u * Hc * 0.92, Math.cos(p.i * 1.7) * 6); k = 34 + 16 * p.j + 10 * (1 - u); tmp.copy(corFumo).lerp(corBase, 0.4 + 0.4 * (1 - u)); s.material.color.copy(tmp).lerp(corFogo, quente * (1 - u)); }
      else if (p.tipo === 'anel') { const a = p.a + idade * 0.15, rola = Math.sin(p.i * 1.3 + idade * 2.2); s.position.set(Math.cos(a) * Rc, Hc + rola * Rc * 0.25, Math.sin(a) * Rc * 0.8); k = Rc * (0.75 + 0.3 * p.j); tmp.copy(corFumo).lerp(corBase, 0.25 + 0.35 * (rola < 0 ? 1 : 0)); s.material.color.copy(tmp).lerp(corFogoF, quente * 0.9 * (rola < 0 ? 1 : 0.5)); }
      else if (p.tipo === 'topo') { const a = p.a; s.position.set(Math.cos(a) * Rc * 0.45, Hc + Rc * 0.35 + p.j * 10, Math.sin(a) * Rc * 0.35); k = Rc * 0.95; s.material.color.copy(corFumo).lerp(corFogo, quente * 0.6); }
      else if (p.tipo === 'saia') { const r = 20 + 180 * easeOut(idade / 2.2), a = p.a; s.position.set(Math.cos(a) * r, 10 + p.j * 8, Math.sin(a) * r * 0.6); k = 30 + 30 * p.j + r * 0.12; s.material.color.copy(corBase); s.material.opacity = clamp(idade / 0.3) * (1 - clamp((idade - 3) / 2)); }
      s.scale.set(k * 1.15, k, 1);
    }
  }
  atualizar(-1); return { g, atualizar };
}

/* ============================ parque (mesmo parque do canal) ============================ */
export function ceu(cores = [C.ceuTopo, C.ceuMeio, C.ceuBaixo]) {
  const tex = ctex(16, 512, (x, w, h) => { const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, cores[0]); g.addColorStop(0.42, cores[1]); g.addColorStop(0.5, cores[2]); g.addColorStop(1, cores[2]); x.fillStyle = g; x.fillRect(0, 0, w, h); });
  return new THREE.Mesh(new THREE.SphereGeometry(4000, 32, 24), new THREE.MeshBasicMaterial({ map: tex, side: THREE.BackSide, fog: false, depthWrite: false }));
}
export function arvore(h = 3, s = 1) {
  const g = grp();
  cyl(0.11 * s, 0.16 * s, h, C.tronco, { parent: g, pos: [0, h / 2, 0], seg: 12 });
  const n = 6; for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2 + rnd(); const r = (0.75 + rnd() * 0.35) * s; sph(r, i % 2 ? C.copa : C.copaClara, { parent: g, pos: [Math.cos(a) * 0.65 * s, h + 0.2 * s + rnd() * 0.7 * s, Math.sin(a) * 0.65 * s], seg: 16, seg2: 12 }); }
  sph(0.95 * s, C.copa, { parent: g, pos: [0, h + 0.95 * s, 0], seg: 16, seg2: 12 });
  return g;
}
export function floresta(n, r0, r1, evitar = () => false) {
  const g = grp(); const tronco = new THREE.CylinderGeometry(0.15, 0.22, 1, 8), copa = new THREE.SphereGeometry(1, 12, 9);
  const mT = T(C.tronco), mC = T(C.copaLonge);
  const it = new THREE.InstancedMesh(tronco, mT, n), ic = new THREE.InstancedMesh(copa, mC, n * 2);
  const m = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Vector3(); let k = 0, kc = 0;
  for (let i = 0; i < n * 4 && k < n; i++) {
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
  return plane(tam, tam, T(cor, { map: tex, color: '#ffffff' }), { rot: [-Math.PI / 2, 0, 0] });
}
/* casinhas de uma cidade distante (silhuetas simples, sem contorno) */
export function cidade(n, raio, cores = C.telhadoCidade) {
  const g = grp(); const parede = new THREE.BoxGeometry(1, 1, 1), teto = new THREE.ConeGeometry(0.75, 0.6, 4);
  for (let i = 0; i < n; i++) {
    const a = rnd() * Math.PI * 2, r = Math.sqrt(rnd()) * raio, w = 6 + rnd() * 6, h = 5 + rnd() * 6;
    const p = new THREE.Mesh(parede, T(i % 3 ? '#efe7d8' : '#d9e4ea')); p.scale.set(w, h, w); p.position.set(Math.cos(a) * r, h / 2, Math.sin(a) * r * 0.5); g.add(p);
    const t = new THREE.Mesh(teto, T(cores[i % cores.length])); t.scale.set(w, w * 0.7, w); t.position.set(p.position.x, h + w * 0.2, p.position.z); t.rotation.y = Math.PI / 4; g.add(t);
  }
  return g;
}

/* cidade vista do alto: quadras com ruas, casas alinhadas de frente para a rua, telhados de cores variadas,
   sombra embaixo de cada casa e árvores no miolo da quadra. nx × nz quadras de `q` m, ruas de `rua` m. */
export function cidadeQuadras(nx = 8, nz = 8, q = 60, rua = 14, cores = C.telhadoCidade) {
  const g = grp(); const passo = q + rua, L = nx * passo + rua, P = nz * passo + rua;
  const asfalto = ctex(512, 512, (x, w, h) => {
    x.fillStyle = '#7c7f86'; x.fillRect(0, 0, w, h);
    const sx = w / L, sz = h / P; x.fillStyle = '#e8e2d0';
    for (let i = 0; i <= nx; i++) for (let k = 0; k < h; k += 10) x.fillRect((i * passo + rua / 2) * sx - 0.6, k, 1.2, 5);
    for (let j = 0; j <= nz; j++) for (let k = 0; k < w; k += 10) x.fillRect(k, (j * passo + rua / 2) * sz - 0.6, 5, 1.2);
  });
  g.add(plane(L, P, new THREE.MeshBasicMaterial({ map: asfalto }), { pos: [0, 0.3, 0], rot: [-Math.PI / 2, 0, 0] }));
  const parede = new THREE.BoxGeometry(1, 1, 1), teto = new THREE.ConeGeometry(0.72, 0.55, 4), copa = new THREE.SphereGeometry(1, 10, 8);
  const lote = [new THREE.MeshBasicMaterial({ color: '#9cc46e' }), new THREE.MeshBasicMaterial({ color: '#b5cf84' }), new THREE.MeshBasicMaterial({ color: '#d6cdb4' })];
  const sombra = new THREE.MeshBasicMaterial({ color: '#000000', transparent: true, opacity: 0.28, depthWrite: false });
  const paredes = ['#f1e9da', '#e4ecef', '#f3dfc8', '#e9e2f0'];
  for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) {
    const cx = -L / 2 + rua + i * passo + q / 2, cz = -P / 2 + rua + j * passo + q / 2;
    g.add(plane(q, q, lote[(i * 3 + j * 5) % 3], { pos: [cx, 0.6, cz], rot: [-Math.PI / 2, 0, 0] }));
    /* casas nas quatro bordas da quadra, de frente para a rua */
    for (let lado = 0; lado < 4; lado++) for (let k = 0; k < 4; k++) {
      if (rnd() < 0.12) continue;
      const w = 9 + rnd() * 4, d = 9 + rnd() * 3, h = 5 + rnd() * 5, u = -q / 2 + 8 + k * (q - 16) / 3, v = q / 2 - d / 2 - 2;
      const [px, pz, ry] = [[u, v, 0], [v, -u, Math.PI / 2], [-u, -v, Math.PI], [-v, u, -Math.PI / 2]][lado];
      const casa = grp(g, [cx + px, 0.6, cz + pz], [0, ry, 0]);
      const s = new THREE.Mesh(parede, sombra); s.scale.set(w + 3, 0.1, d + 3); s.position.set(1.5, 0.05, 1.5); casa.add(s);
      const p = new THREE.Mesh(parede, T(paredes[(i + j + k + lado) % 4])); p.scale.set(w, h, d); p.position.y = h / 2; casa.add(p);
      const t = new THREE.Mesh(teto, T(cores[(i * 5 + j * 3 + k + lado) % cores.length])); t.scale.set(w * 1.05, Math.min(w, d) * 0.55, d * 1.05); t.position.y = h + Math.min(w, d) * 0.27; t.rotation.y = Math.PI / 4; casa.add(t);
    }
    /* árvores no miolo */
    for (let a = 0; a < 3; a++) { const r = 4 + rnd() * 3, m = new THREE.Mesh(copa, T(a % 2 ? '#4f8a3a' : '#679f45')); m.scale.setScalar(r); m.position.set(cx + (rnd() - 0.5) * q * 0.35, 0.6 + r, cz + (rnd() - 0.5) * q * 0.35); g.add(m); }
  }
  return g;
}

/* ============================ casa da Bia ============================
   Fachada de ripas verde-água, porta coral com janelinha redonda, luminária, vasos, caixa de correio e janela com cortina. */
export function casa() {
  const g = grp();
  const ripas = ctex(512, 512, (x, w, h) => { x.fillStyle = C.parede; x.fillRect(0, 0, w, h); for (let j = 0; j < h; j += 32) { x.fillStyle = C.paredeRipa; x.fillRect(0, j + 26, w, 6); x.fillStyle = 'rgba(255,255,255,0.18)'; x.fillRect(0, j, w, 3); } }, { rep: [4, 3] });
  plane(9, 4.6, T('#ffffff', { map: ripas }), { parent: g, pos: [0, 2.3, 0] });
  box(9.4, 0.25, 0.6, C.telhado, { parent: g, pos: [0, 4.6, 0.2], r: 0.04 });
  box(9.2, 0.2, 0.2, C.portaQuadro, { parent: g, pos: [0, 0.1, 0.06], r: 0.03 });
  /* porta */
  const pt = grp(g, [-1.5, 0, 0.02]);
  box(1.22, 2.32, 0.1, C.portaQuadro, { parent: pt, pos: [0, 1.16 + 0.15, 0], r: 0.03 });
  box(1.0, 2.15, 0.08, C.porta, { parent: pt, pos: [0, 1.08 + 0.15, 0.03], r: 0.02 });
  for (const yy of [0.75, 1.45]) box(0.8, 0.02, 0.02, '#c84f3d', { parent: pt, pos: [0, yy + 0.15, 0.08], r: 0.008, out: false });
  torus(0.17, 0.03, C.portaQuadro, { parent: pt, pos: [0, 1.85, 0.08], seg: 28 });
  const vj = new THREE.Mesh(new THREE.CircleGeometry(0.17, 28), T('#2d4a66', { emissive: '#1b2f45', emissiveIntensity: 0.3 })); vj.position.set(0, 1.85, 0.075); pt.add(vj);
  sph(0.045, '#d9b45a', { parent: pt, pos: [0.38, 1.2, 0.1] });
  box(1.6, 0.15, 0.7, C.degrau, { parent: g, pos: [-1.5, 0.075, 0.35], r: 0.03 });
  /* luminária de parede */
  const lu = grp(g, [-0.65, 2.2, 0.08]); box(0.12, 0.2, 0.06, C.preto, { parent: lu, r: 0.02 }); cyl(0.07, 0.09, 0.22, '#fff6d6', { parent: lu, pos: [0, -0.02, 0.1] }).material = T('#fff6d6', { emissive: '#ffe9a6', emissiveIntensity: 0.5 });
  /* janela com cortina */
  const ja = grp(g, [2.1, 1.9, 0.03]);
  box(1.6, 1.4, 0.1, C.portaQuadro, { parent: ja, r: 0.03 });
  plane(1.4, 1.2, T('#3f6585', { emissive: '#223a52', emissiveIntensity: 0.3 }), { parent: ja, pos: [0, 0, 0.051] });
  for (const s of [-1, 1]) box(0.38, 1.15, 0.03, '#f7d9e3', { parent: ja, pos: [s * 0.5, 0.02, 0.07], r: 0.012, out: false });
  box(0.06, 1.2, 0.04, C.portaQuadro, { parent: ja, pos: [0, 0, 0.08], r: 0.01 }); box(1.4, 0.06, 0.04, C.portaQuadro, { parent: ja, pos: [0, 0, 0.08], r: 0.01 });
  box(1.8, 0.08, 0.2, C.portaQuadro, { parent: ja, pos: [0, -0.74, 0.08], r: 0.02 });
  /* vasos */
  for (const [x, z, s] of [[-2.55, 0.5, 1], [-0.45, 0.45, 0.85], [3.4, 0.5, 1.1]]) {
    const v = grp(g, [x, 0, z]); lathe([[0, 0], [0.18 * s, 0], [0.24 * s, 0.4 * s], [0.26 * s, 0.42 * s], [0, 0.42 * s]], C.vaso, { parent: v });
    for (let i = 0; i < 5; i++) sph(0.15 * s, C.arbusto, { parent: v, pos: [Math.cos(i * 1.3) * 0.1 * s, 0.52 * s + (i % 2) * 0.1 * s, Math.sin(i * 1.3) * 0.1 * s], seg: 12, seg2: 9 });
    for (let i = 0; i < 4; i++) sph(0.045 * s, C.flor[i % 4], { parent: v, pos: [Math.cos(i * 1.6 + 0.4) * 0.16 * s, 0.62 * s + (i % 2) * 0.06 * s, Math.sin(i * 1.6 + 0.4) * 0.12 * s + 0.08 * s], out: false });
  }
  /* caixa de correio */
  const cc = grp(g, [4.0, 0, 1.6]); box(0.08, 1.0, 0.08, '#3a3d46', { parent: cc, pos: [0, 0.5, 0] });
  box(0.3, 0.26, 0.45, C.caixaCorreio, { parent: cc, pos: [0, 1.1, 0], r: 0.1 }); box(0.03, 0.18, 0.06, '#e53935', { parent: cc, pos: [0.17, 1.2, -0.1], r: 0.01 });
  return g;
}

/* ============================ bomba ============================
   8 m de comprimento (eixo x, cauda em -4, ponta em +4), diâmetro 1,6 m. Casco claro, faixa amarela, nariz escuro, 4 aletas com anel.
   aberta=true: a seção da frente (x de 0 a 4) é feita em duas metades; a metade virada para +z sai (tampa) e mostra
   os 3 estágios da ogiva e o núcleo dentro do vidro. */
const PERFIL = [[0, -4.0], [0.42, -4.0], [0.62, -3.6], [0.8, -2.9], [0.8, 1.6], [0.74, 2.4], [0.58, 3.1], [0.34, 3.65], [0.08, 3.97], [0, 4.0]];
function perfilEntre(a, b) { /* recorta o perfil entre x=a e x=b (em y do lathe) */
  const pts = []; const rAt = (y) => { for (let i = 0; i < PERFIL.length - 1; i++) { const [r0, y0] = PERFIL[i], [r1, y1] = PERFIL[i + 1]; if (y >= y0 && y <= y1 && y1 > y0) return r0 + (r1 - r0) * (y - y0) / (y1 - y0); } return 0; };
  pts.push([0, a], [rAt(a), a]); for (const [r, y] of PERFIL) if (y > a && y < b) pts.push([r, y]); pts.push([rAt(b), b]); if (rAt(b) > 0.001) pts.push([0, b]); return pts;
}
export function texCasco(texto, larg = 1024, alt = 256, o = {}) {
  return ctex(larg, alt, (x, W, H) => { x.clearRect(0, 0, W, H); x.fillStyle = o.cor || '#18181d'; x.textAlign = 'center'; x.textBaseline = 'middle'; const fs = fitText(x, texto, W * 0.9, H * 0.8, 800); x.font = `800 ${fs}px ${FONT}`; x.fillText(texto, W / 2, H / 2 + fs * 0.06); });
}
export function bomba(o = {}) {
  const g = grp(); const eixo = grp(g); eixo.rotation.z = -Math.PI / 2; /* y do lathe vira +x do mundo */
  const mCasco = T(C.bombaCorpo, { side: THREE.DoubleSide, noCache: true });
  const L = (pts, mat, phiS = 0, phiL = Math.PI * 2, out = true) => { const geo = new THREE.LatheGeometry(pts.map((p) => new THREE.Vector2(p[0], p[1])), 48, phiS, phiL); const m = new THREE.Mesh(geo, mat); m.castShadow = true; if (out) addOutline(m, true); eixo.add(m); return m; };
  L(perfilEntre(-4, o.aberta ? 0 : 2.4), mCasco);
  let tampa = null; const metades = [];
  if (o.aberta) {
    for (const phiS of [-Math.PI / 2, Math.PI / 2]) { const m = L(perfilEntre(0, 2.4), mCasco, phiS, Math.PI, false); metades.push(m); }
    const n1 = L(perfilEntre(2.4, 4), T(C.bombaNariz, { side: THREE.DoubleSide }), -Math.PI / 2, Math.PI, false), n2 = L(perfilEntre(2.4, 4), T(C.bombaNariz, { side: THREE.DoubleSide }), Math.PI / 2, Math.PI, false);
    metades[0].userData.nariz = n1; metades[1].userData.nariz = n2;
  } else L(perfilEntre(2.4, 4), T(C.bombaNariz));
  /* faixas */
  for (const [x, cor] of [[-2.6, C.bombaFaixa], [-2.3, C.preto], [-0.08, C.bombaFaixa]]) cyl(0.812, 0.812, 0.18, cor, { parent: g, pos: [x, 0, 0], rot: [0, 0, Math.PI / 2], open: true, seg: 48, out: false });
  /* aletas em X com anel */
  for (let i = 0; i < 4; i++) { const a = Math.PI / 4 + i * Math.PI / 2; const f = grp(g, [-3.5, 0, 0], [a, 0, 0]); box(1.1, 0.06, 1.0, C.bombaAleta, { parent: f, pos: [-0.1, 0, 0.9], r: 0.02 }); }
  cyl(1.42, 1.42, 0.5, C.bombaAleta, { parent: g, pos: [-3.65, 0, 0], rot: [0, 0, Math.PI / 2], open: true, seg: 48 }).material = T(C.bombaAleta, { side: THREE.DoubleSide });
  /* inscrições no casco (cilindro aberto um pouco maior, só o arco da frente) */
  const decal = (tex, x, larg, arc, rr = 0.806, th0 = 0) => { const geo = new THREE.CylinderGeometry(rr, rr, larg, 24, 1, true, th0 - arc / 2, arc); const m = new THREE.Mesh(geo, T('#ffffff', { map: tex, transparent: true, noCache: true })); m.rotation.set(0, 0, Math.PI / 2); m.position.x = x; g.add(m); return m; };
  if (o.inscricoes !== false) {
    const t27 = texCasco(TEXTOS.peso, 512, 256); t27.center.set(0.5, 0.5); t27.rotation = -Math.PI / 2;
    decal(t27, -0.9, 1.3, 1.1, 0.806, 0.3);
    const tri = ctex(256, 256, (x, W) => { x.fillStyle = '#18181d'; x.beginPath(); x.arc(128, 128, 120, 0, 7); x.fill(); x.fillStyle = C.bombaFaixa; x.beginPath(); x.arc(128, 128, 104, 0, 7); x.fill(); x.fillStyle = '#18181d'; for (let i = 0; i < 3; i++) { x.beginPath(); x.moveTo(128, 128); x.arc(128, 128, 90, -Math.PI / 2 + i * 2.094 - 0.52, -Math.PI / 2 + i * 2.094 + 0.52); x.fill(); } x.fillStyle = C.bombaFaixa; x.beginPath(); x.arc(128, 128, 24, 0, 7); x.fill(); x.fillStyle = '#18181d'; x.beginPath(); x.arc(128, 128, 16, 0, 7); x.fill(); });
    decal(tri, -1.95, 0.6, 0.75, 0.806, 0.3);
  }
  /* interior da ogiva: 3 estágios e núcleo no vidro */
  const estagios = []; let nucleo = null, halo = null;
  if (o.aberta) {
    cyl(0.07, 0.07, 3.4, C.acoEsc, { parent: g, pos: [1.75, 0, 0], rot: [0, 0, Math.PI / 2] });
    const xs = [3.05, 2.3, 1.55]; const tam = [0.36, 0.52, 0.6];
    xs.forEach((x, i) => {
      const e = grp(g, [x, 0, 0]);
      const c = cyl(tam[i], tam[i], 0.5, C.estagioApagado, { parent: e, rot: [0, 0, Math.PI / 2], seg: 32 }); c.material = T(C.estagioApagado, { noCache: true });
      for (const s of [-1, 1]) cyl(tam[i] + 0.03, tam[i] + 0.03, 0.06, C.acoEsc, { parent: e, pos: [s * 0.24, 0, 0], rot: [0, 0, Math.PI / 2], seg: 32 });
      const num = ctex(128, 128, (x2) => { x2.fillStyle = '#ffffff'; x2.beginPath(); x2.arc(64, 64, 60, 0, 7); x2.fill(); x2.lineWidth = 8; x2.strokeStyle = '#18181d'; x2.stroke(); x2.fillStyle = '#18181d'; x2.textAlign = 'center'; x2.textBaseline = 'middle'; x2.font = `800 78px ${FONT}`; x2.fillText(String(i + 1), 64, 68); });
      const d = new THREE.Mesh(new THREE.CircleGeometry(0.13, 32), new THREE.MeshBasicMaterial({ map: num })); d.position.set(0, 0, tam[i] + 0.004); e.add(d);
      estagios.push({ e, c, d });
    });
    /* núcleo de plutônio: esfera que brilha dentro de um globo de vidro com anéis */
    const nu = grp(g, [0.55, 0, 0]);
    nucleo = sph(0.24, C.nucleo, { parent: nu, seg: 32 }); nucleo.material = T(C.nucleo, { emissive: '#3dff8a', emissiveIntensity: 0.9, noCache: true });
    const vidro = new THREE.Mesh(new THREE.SphereGeometry(0.42, 32, 24), new THREE.MeshToonMaterial({ color: C.vidro, gradientMap: RAMP, transparent: true, opacity: 0.25, depthWrite: false })); nu.add(vidro);
    const reflexo = new THREE.Mesh(new THREE.RingGeometry(0.28, 0.33, 32, 1, 0.5, 1.1), new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.6, side: THREE.DoubleSide })); reflexo.position.z = 0.4; nu.add(reflexo);
    for (const r of [0, Math.PI / 2]) torus(0.43, 0.025, C.acoEsc, { parent: nu, rot: [0, r, 0], seg: 40 });
    const ht = ctex(256, 256, (x) => { const gg = x.createRadialGradient(128, 128, 0, 128, 128, 128); gg.addColorStop(0, 'rgba(200,255,220,0.9)'); gg.addColorStop(0.35, 'rgba(90,255,150,0.45)'); gg.addColorStop(1, 'rgba(90,255,150,0)'); x.fillStyle = gg; x.fillRect(0, 0, 256, 256); });
    halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: ht, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })); halo.scale.setScalar(1.3); nu.add(halo);
    const luz = new THREE.PointLight('#6dff9d', 2.5, 3, 2); nu.add(luz); nu.userData.luz = luz;
  }
  /* qual metade da frente está virada para a câmera (+z) vira a tampa */
  g.updateMatrixWorld(true);
  if (o.aberta) {
    const centro = (m) => { m.geometry.computeBoundingBox(); return m.geometry.boundingBox.getCenter(new THREE.Vector3()).applyMatrix4(m.matrixWorld); };
    const [m0, m1] = metades; const frente = centro(m0).z > centro(m1).z ? m0 : m1;
    tampa = grp(g); for (const m of [frente, frente.userData.nariz]) { tampa.attach(m); }
  }
  g.traverse((m) => { if (m.isMesh) m.receiveShadow = false; });
  return { g, tampa, estagios, nucleo, halo };
}

/* ============================ arsenal ============================ */
export function arsenal() {
  const g = grp();
  const piso = ctex(512, 512, speckle(C.piso, C.pisoPinta, 1400, 512, 3), { rep: [8, 8] });
  plane(60, 60, T('#ffffff', { map: piso }), { parent: g, rot: [-Math.PI / 2, 0, 0] });
  for (const z of [-3.2, 3.2]) plane(16, 0.18, T(C.faixaPiso), { parent: g, pos: [0, 0.006, z], rot: [-Math.PI / 2, 0, 0] });
  /* paredes com nervuras e teto */
  const pd = ctex(512, 512, (x, w, h) => { x.fillStyle = C.paredeArsenal; x.fillRect(0, 0, w, h); for (let i = 0; i < w; i += 64) { x.fillStyle = C.nervura; x.fillRect(i, 0, 14, h); x.fillStyle = 'rgba(255,255,255,0.08)'; x.fillRect(i + 14, 0, 4, h); } x.fillStyle = 'rgba(0,0,0,0.18)'; x.fillRect(0, h * 0.82, w, h * 0.18); }, { rep: [6, 1] });
  plane(40, 10, T('#ffffff', { map: pd }), { parent: g, pos: [0, 5, -8] });
  plane(30, 10, T('#ffffff', { map: pd }), { parent: g, pos: [-12, 5, 0], rot: [0, Math.PI / 2, 0] });
  plane(30, 10, T('#ffffff', { map: pd }), { parent: g, pos: [12, 5, 0], rot: [0, -Math.PI / 2, 0] });
  plane(40, 10, T('#ffffff', { map: pd }), { parent: g, pos: [0, 5, 12], rot: [0, Math.PI, 0] });
  plane(40, 30, T(C.teto), { parent: g, pos: [0, 9, 0], rot: [Math.PI / 2, 0, 0] });
  /* luminárias de teto */
  for (const x of [-6, 0, 6]) for (const z of [-4, 3]) { box(2.2, 0.12, 0.4, '#30363e', { parent: g, pos: [x, 8.3, z], r: 0.03 }); plane(2.0, 0.3, new THREE.MeshBasicMaterial({ color: '#fff8e0' }), { parent: g, pos: [x, 8.23, z], rot: [Math.PI / 2, 0, 0], recv: false }); }
  /* ponte rolante amarela */
  for (const z of [-1.2, 1.2]) box(22, 0.5, 0.35, C.ponte, { parent: g, pos: [0, 7.6, z], r: 0.04 });
  const carro = grp(g, [2.5, 7.25, 0]); box(1.2, 0.5, 2.8, C.ponteEsc, { parent: carro, r: 0.05 });
  /* listras de perigo na parede */
  const lp = ctex(512, 64, (x, w, h) => { x.fillStyle = C.faixaPiso; x.fillRect(0, 0, w, h); x.fillStyle = '#18181d'; for (let i = -2; i < 20; i++) { x.beginPath(); x.moveTo(i * 40, 0); x.lineTo(i * 40 + 20, 0); x.lineTo(i * 40 - 10, h); x.lineTo(i * 40 - 30, h); x.fill(); } }, { rep: [6, 1] });
  plane(40, 0.4, T('#ffffff', { map: lp }), { parent: g, pos: [0, 1.2, -7.98] });
  /* caixas e tambores no fundo */
  for (const [x, z] of [[-8, -6.5], [-6.6, -6.8], [7.5, -6.6], [8.7, -6.2]]) box(1.2, 1.0, 1.0, '#7a5a3a', { parent: g, pos: [x, 0.5, z], r: 0.04 });
  for (const [x, z] of [[-9.5, -4], [9.5, -3.5], [9.8, -2.4]]) cyl(0.35, 0.35, 0.95, '#3d6b48', { parent: g, pos: [x, 0.475, z] });
  return { g, carro };
}
/* berço vermelho com duas selas */
export function berco() {
  const g = grp();
  box(6.4, 0.25, 1.4, C.bercoEsc, { parent: g, pos: [0, 0.3, 0], r: 0.04 });
  for (const x of [-3.0, -0.5]) { box(0.5, 0.75, 1.5, C.berco, { parent: g, pos: [x, 0.75, 0], r: 0.05 }); const s = cyl(0.84, 0.84, 0.5, C.preto, { parent: g, pos: [x, 1.6, 0], rot: [0, 0, Math.PI / 2], seg: 32, open: true }); s.scale.set(1, 1, 1); }
  for (const x of [-2.9, 2.9]) for (const z of [-0.55, 0.55]) cyl(0.16, 0.16, 0.12, '#222', { parent: g, pos: [x, 0.16, z], rot: [Math.PI / 2, 0, 0] });
  return g;
}
/* trena: caixa vermelha e fita amarela com marcas de metro */
export function trena(comp = 8) {
  const g = grp();
  const caixa = grp(g); box(0.32, 0.32, 0.14, C.trenaCaixa, { parent: caixa, r: 0.06 }); cyl(0.07, 0.07, 0.15, '#333', { parent: caixa, rot: [Math.PI / 2, 0, 0] });
  const tex = ctex(2048, 64, (x, w, h) => { x.fillStyle = C.trena; x.fillRect(0, 0, w, h); x.fillStyle = '#18181d'; for (let i = 0; i <= 80; i++) { const xx = i / 80 * w; x.fillRect(xx, 0, i % 10 ? 2 : 5, i % 10 ? h * 0.35 : h * 0.6); if (i % 10 === 0 && i) { x.font = `800 26px ${FONT}`; x.fillText(String(i / 10), xx - 22, h * 0.92); } } });
  tex.wrapS = THREE.ClampToEdgeWrapping;
  const fita = new THREE.Mesh(new THREE.PlaneGeometry(1, 0.1), T('#ffffff', { map: tex, side: THREE.DoubleSide, noCache: true })); fita.rotation.x = -Math.PI / 2 + 0.2; g.add(fita);
  const ponta = box(0.02, 0.09, 0.12, '#9aa3ad', { parent: g, r: 0.005 });
  /* ext: comprimento esticado em metros; a textura mostra só o trecho esticado */
  const ext = (m) => { m = Math.max(0.001, m); fita.scale.x = m; fita.position.x = 0.16 + m / 2; tex.repeat.set(m / comp, 1); tex.offset.set(0, 0); ponta.position.x = 0.17 + m; };
  ext(0.01); return { g, ext, caixa };
}
/* placa em pé (texto em canvas) */
export function placa(linhas, w, h, o = {}) {
  const g = grp(); const tex = ctex(512, Math.round(512 * h / w), (x, W, H) => {
    x.fillStyle = o.fundo || '#ffffff'; x.fillRect(0, 0, W, H); x.lineWidth = W * 0.04; x.strokeStyle = o.borda || '#18181d'; x.strokeRect(x.lineWidth / 2, x.lineWidth / 2, W - x.lineWidth, H - x.lineWidth);
    if (o.desenho) o.desenho(x, W, H);
    x.fillStyle = o.cor || '#18181d'; x.textAlign = 'center'; x.textBaseline = 'middle';
    linhas.forEach(([txt, y, tam, peso], i) => { const fs = fitText(x, txt, W * 0.86, H * tam, peso || 800); x.font = `${peso || 800} ${fs}px ${FONT}`; x.fillText(txt, W / 2, H * y); });
  });
  box(w + 0.06, h + 0.06, 0.05, '#2b2f36', { parent: g, pos: [0, 0, -0.03], r: 0.01 });
  plane(w, h, T('#ffffff', { map: tex }), { parent: g, pos: [0, 0, 0.001], recv: false });
  if (o.haste) { cyl(0.03, 0.03, o.haste, '#4a525d', { parent: g, pos: [0, -h / 2 - o.haste / 2, -0.03] }); cyl(0.2, 0.22, 0.05, '#4a525d', { parent: g, pos: [0, -h / 2 - o.haste, -0.03] }); }
  return g;
}
/* console com mostrador de potência (0 a 50 MT) */
export function consolePotencia() {
  const g = grp();
  box(1.0, 1.1, 0.6, C.painel, { parent: g, pos: [0, 0.55, 0], r: 0.05 });
  const cabeca = grp(g, [0, 1.45, 0.05], [-0.25, 0, 0]);
  box(1.05, 0.85, 0.22, C.painel, { parent: cabeca, r: 0.06 });
  torus(0.36, 0.04, C.aco, { parent: cabeca, pos: [0, 0.03, 0.12], seg: 40 });
  const tex = ctex(512, 512, (x, W, H) => {
    x.fillStyle = C.mostrador; x.beginPath(); x.arc(256, 256, 250, 0, 7); x.fill();
    const a0 = Math.PI * 0.8, a1 = Math.PI * 2.2;
    x.lineWidth = 34; x.strokeStyle = '#4caf50'; x.beginPath(); x.arc(256, 256, 200, a0, a0 + (a1 - a0) * 0.5); x.stroke(); x.strokeStyle = '#ffb300'; x.beginPath(); x.arc(256, 256, 200, a0 + (a1 - a0) * 0.5, a0 + (a1 - a0) * 0.8); x.stroke(); x.strokeStyle = '#e53935'; x.beginPath(); x.arc(256, 256, 200, a0 + (a1 - a0) * 0.8, a1); x.stroke();
    x.fillStyle = '#18181d'; x.textAlign = 'center'; x.textBaseline = 'middle';
    for (let i = 0; i <= 10; i++) { const a = a0 + (a1 - a0) * i / 10; x.save(); x.translate(256 + Math.cos(a) * 172, 256 + Math.sin(a) * 172); x.rotate(a + Math.PI / 2); x.fillRect(-3, -14, 6, i % 2 ? 16 : 28); x.restore(); if (i % 2 === 0) { x.font = `800 38px ${FONT}`; x.fillText(String(i * 5), 256 + Math.cos(a) * 122, 256 + Math.sin(a) * 122); } }
    x.font = `800 40px ${FONT}`; x.fillText(TEXTOS.potencia, 256, 360); x.font = `800 34px ${FONT}`; x.fillText(TEXTOS.unidadePot, 256, 405);
  });
  plane(0.72, 0.72, T('#ffffff', { map: tex }), { parent: cabeca, pos: [0, 0.03, 0.115], recv: false });
  const pont = grp(cabeca, [0, 0.03, 0.135]); box(0.3, 0.025, 0.012, C.ponteiro, { parent: pont, pos: [0.13, 0, 0], r: 0.006, out: false }); cyl(0.035, 0.035, 0.02, '#18181d', { parent: pont, rot: [Math.PI / 2, 0, 0], out: false });
  const set = (mt) => { const a0 = Math.PI * 0.8, a1 = Math.PI * 2.2; pont.rotation.z = -(a0 + (a1 - a0) * mt / 50); };
  set(0);
  const lamp = cyl(0.06, 0.06, 0.05, '#5a1a1a', { parent: cabeca, pos: [0.4, -0.32, 0.12], rot: [Math.PI / 2, 0, 0] }); lamp.material = T('#5a1a1a', { noCache: true });
  cyl(0.06, 0.06, 1.2, '#18181d', { parent: g, pos: [-0.3, 0.1, -0.6], rot: [Math.PI / 2, 0, 0], out: false });
  return { g, set, lamp };
}

/* ============================ bombardeiro ============================
   Nariz em +x, 30 m. Fuselagem em lathe, asas enflechadas por extrusão, 4 motores, deriva, baia com duas portas. */
export function bombardeiro() {
  const g = grp(); const eixo = grp(g); eixo.rotation.z = -Math.PI / 2;
  const fus = lathe([[0, -15], [0.6, -15], [1.3, -12], [1.75, -8], [1.8, 6], [1.6, 9.5], [1.1, 12.5], [0.4, 14.6], [0, 15]], C.aviao, { parent: eixo, seg: 40 });
  /* vidros da cabine */
  const vc = ctex(512, 128, (x, w, h) => { x.clearRect(0, 0, w, h); x.fillStyle = C.cabine; for (let i = 0; i < 5; i++) { x.beginPath(); x.roundRect(30 + i * 92, 20, 78, 70, 14); x.fill(); } });
  box(1.4, 0.5, 2.2, C.cabine, { parent: g, pos: [11.3, 1.05, 0], rot: [0, 0, -0.45], r: 0.2 });
  const asa = (s) => { const sh = new THREE.Shape(); sh.moveTo(4, 0); sh.lineTo(-6, s * 21); sh.lineTo(-9, s * 21); sh.lineTo(-6, 0); sh.closePath(); const geo = new THREE.ExtrudeGeometry(sh, { depth: 0.45, bevelEnabled: true, bevelThickness: 0.1, bevelSize: 0.1, bevelSegments: 2 }); const m = new THREE.Mesh(geo, T(C.aviao)); m.rotation.x = Math.PI / 2; m.position.set(0, -0.4, 0); addOutline(m, true); m.castShadow = true; g.add(m); return m; };
  asa(1); asa(-1);
  const motores = [];
  for (const z of [-11, -6, 6, 11]) { const x = 4 - 10 * Math.abs(z) / 21 - 1.5; const p = grp(g, [x, -1.4, z]); cyl(0.75, 0.65, 4.6, C.motor, { parent: p, rot: [0, 0, Math.PI / 2] }); cyl(0.55, 0.55, 0.1, '#20242a', { parent: p, pos: [2.31, 0, 0], rot: [0, 0, Math.PI / 2], out: false }); box(2.0, 0.9, 0.25, C.aviaoEsc, { parent: p, pos: [0.3, 0.7, 0], r: 0.08 }); motores.push(p.localToWorld(new THREE.Vector3(-2.4, 0, 0))); g.updateMatrixWorld(true); motores[motores.length - 1] = p.localToWorld(new THREE.Vector3(-2.4, 0, 0)); }
  /* deriva e profundores */
  { const sh = new THREE.Shape(); sh.moveTo(-9, 0); sh.lineTo(-14.6, 6.5); sh.lineTo(-16.2, 6.5); sh.lineTo(-15, 0); sh.closePath(); const geo = new THREE.ExtrudeGeometry(sh, { depth: 0.35, bevelEnabled: true, bevelThickness: 0.08, bevelSize: 0.08, bevelSegments: 2 }); const m = new THREE.Mesh(geo, T(C.aviao)); m.position.set(0, 1.0, -0.17); addOutline(m, true); g.add(m); }
  for (const s of [1, -1]) { const sh = new THREE.Shape(); sh.moveTo(-11, 0); sh.lineTo(-14.5, s * 7); sh.lineTo(-15.8, s * 7); sh.lineTo(-14.8, 0); sh.closePath(); const geo = new THREE.ExtrudeGeometry(sh, { depth: 0.25, bevelEnabled: false }); const m = new THREE.Mesh(geo, T(C.aviao)); m.rotation.x = Math.PI / 2; m.position.set(0, 0.9, 0); addOutline(m, true); g.add(m); }
  /* faixa e números */
  cyl(1.805, 1.805, 0.6, '#c9302c', { parent: g, pos: [-10, 0, 0], rot: [0, 0, Math.PI / 2], open: true, seg: 40, out: false });
  /* baia de bombas: abertura escura e duas portas com dobradiça nas laterais */
  const baia = new THREE.Mesh(new THREE.PlaneGeometry(9.4, 1.9), T('#1a1d22')); baia.rotation.x = Math.PI / 2; baia.position.set(-0.5, -1.62, 0); g.add(baia);
  const portas = [];
  for (const s of [1, -1]) { const d = grp(g, [-0.5, -1.62, s * 0.98]); box(9.4, 0.08, 0.98, C.aviaoClaro, { parent: d, pos: [0, -0.02, -s * 0.49], r: 0.02 }); portas.push({ d, s }); }
  const abrir = (u) => { for (const { d, s } of portas) d.rotation.x = -s * 1.45 * u; };
  g.traverse((m) => { if (m.isMesh) m.receiveShadow = false; });
  return { g, motores, abrir };
}
/* chão visto do alto: colcha de lavouras com estradas e uma cidade */
export function terreno(tam) {
  const tex = ctex(2048, 2048, (x, w, h) => {
    const cores = [C.camposA, C.camposB, C.camposC, C.camposD];
    for (let i = 0; i < 16; i++) for (let j = 0; j < 16; j++) { x.fillStyle = cores[(i * 7 + j * 3 + (i * j) % 5) % 4]; x.fillRect(i * 128, j * 128, 128, 128); x.strokeStyle = 'rgba(40,60,20,0.35)'; x.lineWidth = 3; x.strokeRect(i * 128 + 2, j * 128 + 2, 124, 124); }
    x.strokeStyle = C.estrada; x.lineWidth = 14; x.beginPath(); x.moveTo(0, 900); x.bezierCurveTo(700, 1100, 1300, 700, 2048, 1000); x.stroke(); x.beginPath(); x.moveTo(1000, 0); x.bezierCurveTo(1100, 700, 900, 1300, 1050, 2048); x.stroke();
    /* chão da cidade (as quadras em 3D ficam por cima; antes eram quadradinhos soltos pintados aqui) */
    x.fillStyle = '#8d8f94'; x.fillRect(1024 - 100, 1024 - 100, 200, 200);
  });
  return plane(tam, tam, new THREE.MeshBasicMaterial({ map: tex }), { rot: [-Math.PI / 2, 0, 0] });
}

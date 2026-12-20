/* Peças v2 do caso segredo-jiraiya. Tudo desenhado do zero em canvas 2D, sem nenhuma imagem de fora.
   Estilo (medido na folha de estudo): contorno preto grosso, cor em blocos com sombra dura (2 a 3 tons) e brilho.
   Coordenadas locais: origem no centro do rosto, rosto com ~370 de largura na escala 1. O traço é em unidades locais,
   então fica fino nos medalhões e grosso nos closes, como na referência. */
export const K = '#130f17';
export const COR = {
  pele: '#f8c9a0', peleS: '#e5a47b', peleL: '#ffe0c2',
  laranja: '#f5871e', laranjaS: '#cf5d14', laranjaL: '#ffb24a',
  metal: '#cfd3de', metalS: '#9a9fb2', metalL: '#f2f4f8', pano: '#2b2f40',
  preto: '#24212c', pretoS: '#16141b', pretoL: '#3a3646', vermelho: '#bf2633', vermelhoS: '#8f1a26',
  branco: '#f4f4f7', brancoS: '#c4c6d4', lil: '#b29cec',
};

/* ---------- utilidades ---------- */
export const rnd = s => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
export function P(c, pts) { c.beginPath(); c.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) c.lineTo(pts[i][0], pts[i][1]); c.closePath(); }
export function S(c, pts) { // curva suave fechada
  const n = pts.length; c.beginPath(); c.moveTo((pts[n - 1][0] + pts[0][0]) / 2, (pts[n - 1][1] + pts[0][1]) / 2);
  for (let i = 0; i < n; i++) { const p = pts[i], q = pts[(i + 1) % n]; c.quadraticCurveTo(p[0], p[1], (p[0] + q[0]) / 2, (p[1] + q[1]) / 2); } c.closePath();
}
export const esp = pts => pts.map(([x, y]) => [-x, y]);
export function circ(c, x, y, r) { c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2); }
export function traco(c, pts, lw = 8, cor = K) { c.beginPath(); c.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) c.lineTo(pts[i][0], pts[i][1]); c.lineWidth = lw; c.strokeStyle = cor; c.lineCap = 'round'; c.lineJoin = 'round'; c.stroke(); }
export function curva(c, pts, lw = 8, cor = K) { c.beginPath(); c.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length - 1; i++) c.quadraticCurveTo(pts[i][0], pts[i][1], (pts[i][0] + pts[i + 1][0]) / 2, (pts[i][1] + pts[i + 1][1]) / 2); const l = pts[pts.length - 1]; c.lineTo(l[0], l[1]); c.lineWidth = lw; c.strokeStyle = cor; c.lineCap = 'round'; c.lineJoin = 'round'; c.stroke(); }
/* pinta uma forma: base, sombra e brilho recortados dentro dela, contorno grosso por cima.
   o.s/o.l = função que monta o caminho da sombra/brilho; o.rim = [dx,dy] faz a sombra pela borda (cel shading). */
export function tinta(c, cam, cor, o = {}) {
  cam(); c.fillStyle = cor; c.fill();
  if (o.rim) { c.save(); cam(); c.clip(); c.fillStyle = o.cs; c.fillRect(-4000, -4000, 8000, 8000); c.translate(o.rim[0], o.rim[1]); cam(); c.fillStyle = cor; c.fill(); c.restore(); }
  for (const [f, cr] of [[o.s, o.cs], [o.s2, o.cs2], [o.l, o.cl]]) if (f) { c.save(); cam(); c.clip(); f(); c.fillStyle = cr; c.fill(); c.restore(); }
  if (o.lw !== 0) { cam(); c.lineWidth = o.lw || 10; c.strokeStyle = K; c.lineJoin = 'round'; c.lineCap = 'round'; c.stroke(); }
}
/* cabelo espetado: espinhos num arco (graus; -90 = para cima) */
export function estrela(cx, cy, rIn, rOut, n, a0, a1, seed = 1, jit = 0.22, fecha = []) {
  const r = rnd(seed), R = d => d * Math.PI / 180, pts = [];
  for (let i = 0; i <= n; i++) {
    const a = a0 + (a1 - a0) * i / n; pts.push([cx + Math.cos(R(a)) * rIn, cy + Math.sin(R(a)) * rIn]);
    if (i < n) { const am = a + (a1 - a0) / n * (0.35 + 0.3 * r()); const L = rOut * (1 - jit * r()); pts.push([cx + Math.cos(R(am)) * L, cy + Math.sin(R(am)) * L]); }
  }
  return pts.concat(fecha);
}

/* ---------- olhos ---------- */
function amendoa(w, h) { return [[-w / 2, h * 0.05], [-w * 0.3, -h * 0.48], [w * 0.15, -h * 0.55], [w / 2, -h * 0.12], [w * 0.28, h * 0.45], [-w * 0.2, h * 0.45]]; }
/* olho do rosto. tipo: rinnegan | castanho | sabio. lado: -1 esquerda da tela, 1 direita */
export function olho(c, x, y, w, h, lado, tipo = 'rinnegan', o = {}) {
  c.save(); c.translate(x, y); c.scale(lado, 1);
  const pts = amendoa(w, h).map(([a, b]) => [-a, b]); // canto de fora para o lado de fora
  const cam = () => S(c, pts);
  cam(); c.fillStyle = tipo === 'rinnegan' ? '#d6c9f4' : tipo === 'sabio' ? '#fbfbf2' : '#ffffff'; c.fill();
  c.save(); cam(); c.clip();
  const R = h * (o.iris || 0.6), cx = (o.olha || 0) * lado, cy = h * 0.04;
  if (tipo === 'rinnegan') {
    circ(c, cx, cy, R); c.fillStyle = '#a586e6'; c.fill();
    c.strokeStyle = '#4a2c8c'; c.lineWidth = Math.max(1.2, h * 0.05);
    for (const k of [0.3, 0.55, 0.8, 1.04]) { circ(c, cx, cy, R * k); c.stroke(); }
    circ(c, cx, cy, R * 0.13); c.fillStyle = '#25133f'; c.fill();
  } else if (tipo === 'castanho') {
    circ(c, cx, cy, R); c.fillStyle = o.cor || '#7a4420'; c.fill(); circ(c, cx, cy + R * 0.25, R * 0.75); c.fillStyle = o.cor2 || '#9c5c2c'; c.fill();
    circ(c, cx, cy, R * 0.45); c.fillStyle = '#1a0f0a'; c.fill(); c.lineWidth = Math.max(1, h * 0.05); circ(c, cx, cy, R); c.strokeStyle = K; c.stroke();
  } else if (tipo === 'sabio') { circ(c, cx, cy, h * 0.16); c.fillStyle = K; c.fill(); }
  if (tipo !== 'sabio') { circ(c, cx - R * 0.35 * lado, cy - R * 0.4, R * 0.2); c.fillStyle = '#fff'; c.fill(); circ(c, cx + R * 0.35 * lado, cy + R * 0.3, R * 0.08); c.fill(); }
  c.fillStyle = 'rgba(40,20,80,0.28)'; c.fillRect(-w, -h, w * 2, h * 0.42); // sombra da pálpebra
  c.restore();
  cam(); c.lineWidth = h * 0.08; c.strokeStyle = K; c.stroke();
  // pálpebra de cima grossa, com ponta no canto de fora
  c.beginPath(); c.moveTo(w / 2 + w * 0.06, h * 0.12); c.quadraticCurveTo(w * 0.32, -h * 0.62, -w * 0.15, -h * 0.55); c.quadraticCurveTo(-w * 0.42, -h * 0.5, -w * 0.58, -h * 0.02);
  c.lineWidth = h * (o.palpebra || 0.2); c.lineCap = 'round'; c.stroke();
  c.restore();
}
/* olho grande do Rinnegan (planos 12, 17, 19): branco com estrias, íris com anéis, pálpebras grossas */
export function rinneganGrande(c, x, y, w, h, o = {}) {
  c.save(); c.translate(x, y);
  const cam = () => { c.beginPath(); c.moveTo(-w / 2, 0); c.bezierCurveTo(-w * 0.25, -h * 0.75, w * 0.25, -h * 0.75, w / 2, 0); c.bezierCurveTo(w * 0.25, h * 0.7, -w * 0.25, h * 0.7, -w / 2, 0); c.closePath(); };
  cam(); c.fillStyle = '#efeaf9'; c.fill();
  c.save(); cam(); c.clip();
  const R = h * 0.5;
  c.strokeStyle = 'rgba(120,100,160,0.55)'; c.lineWidth = Math.max(1, h * 0.022);
  for (let i = 0; i < 34; i++) { const a = i / 34 * Math.PI * 2; c.beginPath(); c.moveTo(Math.cos(a) * R * 1.05, Math.sin(a) * R * 1.05); c.lineTo(Math.cos(a) * w, Math.sin(a) * w); c.stroke(); }
  const g = c.createRadialGradient(-R * 0.2, -R * 0.3, R * 0.1, 0, 0, R); g.addColorStop(0, '#c9b4f6'); g.addColorStop(1, '#8a66d8');
  circ(c, 0, 0, R); c.fillStyle = g; c.fill();
  c.strokeStyle = '#4a2c8c'; c.lineWidth = Math.max(1.5, h * 0.035); for (const k of [0.25, 0.5, 0.75, 1.0]) { circ(c, 0, 0, R * k); c.stroke(); }
  circ(c, 0, 0, R * 0.12); c.fillStyle = '#25133f'; c.fill();
  c.fillStyle = 'rgba(255,255,255,0.92)'; c.beginPath(); c.ellipse(-R * 0.38, -R * 0.42, R * 0.2, R * 0.13, -0.5, 0, 7); c.fill(); circ(c, R * 0.42, R * 0.35, R * 0.07); c.fill();
  c.fillStyle = 'rgba(40,20,80,0.25)'; c.fillRect(-w, -h, w * 2, h * 0.62);
  c.restore();
  cam(); c.lineWidth = h * 0.06; c.strokeStyle = K; c.stroke();
  c.beginPath(); c.moveTo(-w * 0.56, h * 0.06); c.bezierCurveTo(-w * 0.28, -h * 0.82, w * 0.28, -h * 0.82, w * 0.56, h * 0.02); c.lineWidth = h * 0.13; c.stroke();
  if (o.cilio) { c.beginPath(); c.moveTo(-w * 0.4, -h * 0.98); c.bezierCurveTo(-w * 0.15, -h * 1.2, w * 0.15, -h * 1.2, w * 0.42, -h * 0.98); c.lineWidth = h * 0.05; c.stroke(); }
  c.restore();
}

/* ---------- partes do rosto ---------- */
function sobrancelha(c, lado, expr, y = -62, k = 1) {
  const f = { serio: [[30, -6], [150, -14]], raiva: [[28, 6], [150, -22]], surpreso: [[34, -30], [150, -34]], triste: [[30, -26], [150, -4]], sorriso: [[30, -12], [150, -18]] }[expr] || [[30, -6], [150, -14]];
  c.save(); c.translate(0, y); c.scale(lado * k, k);
  P(c, [[f[0][0], f[0][1] - 9], [f[1][0], f[1][1] - 12], [f[1][0] + 4, f[1][1] + 4], [f[0][0], f[0][1] + 9]]); c.fillStyle = K; c.fill();
  c.restore();
}
function orelha(c, lado, furos = 0, pele = COR.pele, peleS = COR.peleS) {
  const pts = [[172, -40], [216, -62], [234, 6], [220, 86], [174, 106]].map(([x, y]) => [x * lado, y]);
  tinta(c, () => S(c, pts), pele, { s: () => P(c, [[198 * lado, -90], [270 * lado, -90], [270 * lado, 130], [198 * lado, 130]]), cs: peleS, lw: 9 });
  curva(c, [[190 * lado, -20], [212 * lado, 0], [200 * lado, 60]].map(p => p), 6);
  for (let i = 0; i < furos; i++) { const yy = -36 + i * 30; c.save(); c.translate(228 * lado - (i > 2 ? 6 * lado : 0), yy); P(c, [[-7, -6], [7, -6], [7, 6], [-7, 6]]); c.fillStyle = '#8f93a6'; c.fill(); c.lineWidth = 4; c.strokeStyle = K; c.stroke(); c.restore(); }
}
/* protetor de testa: metal com o símbolo. simbolo: 'chuva-risco' | 'oleo' */
function protetor(c, simbolo, y = -118, larg = 172) {
  const top = y - 62, bot = y + 46;
  tinta(c, () => P(c, [[-larg - 26, top + 18], [larg + 26, top + 18], [larg + 22, bot - 8], [-larg - 22, bot - 8]]), COR.pano, { lw: 9 });
  tinta(c, () => P(c, [[-larg, top], [larg, top], [larg - 6, bot], [-larg + 6, bot]]), COR.metal,
    { s: () => P(c, [[-400, y + 14], [400, y + 14], [400, 400], [-400, 400]]), cs: COR.metalS, l: () => P(c, [[-larg + 14, top + 10], [larg - 14, top + 10], [larg - 18, top + 22], [-larg + 18, top + 22]]), cl: COR.metalL, lw: 10 });
  for (const sx of [-1, 1]) { circ(c, sx * (larg - 20), top + 18, 5); c.fillStyle = COR.metalS; c.fill(); circ(c, sx * (larg - 20), bot - 16, 5); c.fill(); }
  if (simbolo === 'chuva-risco') {
    for (const x of [-48, -16, 16, 48]) traco(c, [[x, y - 40], [x, y + 26]], 11);
    traco(c, [[-86, y - 6], [86, y - 12]], 9);
  } else if (simbolo === 'oleo') {
    c.save(); c.fillStyle = K; c.font = `900 ${110}px "Yu Gothic", "Meiryo", "MS Gothic", sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('油', 0, y - 6); c.restore();
  }
}
function rostoBase(c, pts, pele = COR.pele, peleS = COR.peleS) {
  tinta(c, () => P(c, pts), pele, { s: () => P(c, [[95, -400], [400, -400], [400, 400], [30, 400], [118, 160], [150, 20], [130, -100]]), cs: peleS, lw: 10 });
}
const ROSTO = [[-180, -150], [180, -150], [186, 30], [160, 132], [84, 214], [-84, 214], [-160, 132], [-186, 30]];
const ROSTO_FINO = [[-170, -150], [170, -150], [176, 34], [148, 136], [70, 206], [-70, 206], [-148, 136], [-176, 34]];

/* ---------- corpo: manto da Akatsuki ---------- */
export function nuvem(c, x, y, s = 1) {
  c.save(); c.translate(x, y); c.scale(s, s);
  const B = [[-62, 6, 36], [-24, -22, 44], [30, -16, 40], [66, 10, 30], [-30, 22, 30], [24, 22, 32]];
  for (const [r0, cor] of [[16, K], [10, '#f3eef0'], [0, '#c92a39']]) { c.fillStyle = cor; for (const [bx, by, br] of B) { circ(c, bx, by, br + r0); c.fill(); } }
  c.fillStyle = '#a51e2d'; for (const [bx, by, br] of B.slice(4)) { circ(c, bx, by + 6, br * 0.8); c.fill(); }
  c.restore();
}
export function mantoAkatsuki(c, o = {}) {
  // pescoço
  tinta(c, () => P(c, [[-72, 150], [72, 150], [80, 300], [-80, 300]]), COR.pele, { s: () => P(c, [[-90, 150], [90, 150], [90, 236], [-90, 200]]), cs: COR.peleS, lw: 10 });
  // forro vermelho atrás do pescoço
  tinta(c, () => P(c, [[-150, 196], [150, 196], [180, 300], [-180, 300]]), COR.vermelho, { lw: 10 });
  // gola alta preta e ombros
  const gola = [[-150, 196], [-120, 320], [0, 340], [120, 320], [150, 196], [300, 250], [470, 330], [640, 470], [640, 1400], [-640, 1400], [-640, 470], [-470, 330], [-300, 250]];
  tinta(c, () => P(c, gola), COR.preto, { s: () => P(c, [[-640, 420], [-250, 300], [-170, 1400], [-640, 1400]]), cs: COR.pretoS, l: () => P(c, [[180, 260], [300, 260], [460, 360], [380, 380]]), cl: COR.pretoL, lw: 11 });
  traco(c, [[-150, 196], [-120, 320], [0, 340], [120, 320], [150, 196]], 11);
  // dobra da gola
  traco(c, [[-260, 300], [-200, 520]], 7, '#0c0a10'); traco(c, [[260, 300], [210, 540]], 7, '#0c0a10');
  // costura vermelha do meio
  c.fillStyle = COR.vermelho; c.fillRect(-11, 340, 22, 1100); c.lineWidth = 6; c.strokeStyle = K; c.strokeRect(-11, 340, 22, 1100);
  if (o.nuvem !== false) nuvem(c, o.nx || 250, o.ny || 640, o.ns || 1.5);
}

/* ---------- Pain (seis corpos) ---------- */
export const SEIS = ['deva', 'animal', 'humano', 'preta', 'naraka', 'asura'];
export function pain(c, tipo = 'deva', o = {}) {
  const expr = o.expr || (tipo === 'preta' ? 'sorriso' : tipo === 'asura' ? 'raiva' : 'serio');
  const fem = tipo === 'animal';
  const rosto = fem ? ROSTO_FINO : ROSTO;
  // cabelo de trás
  if (tipo === 'deva' || tipo === 'naraka') {
    const pts = estrela(0, -170, 175, 345, 13, -208, 28, tipo === 'deva' ? 7 : 11, 0.24, [[150, 40], [-150, 40]]);
    tinta(c, () => P(c, pts), COR.laranja, { rim: [-16, -20], cs: COR.laranjaS, l: () => P(c, [[-120, -420], [-40, -420], [-90, -260], [-150, -250]]), cl: COR.laranjaL, lw: 11 });
  } else if (tipo === 'asura') {
    const pts = estrela(0, -150, 175, 280, 9, -190, 10, 23, 0.2, [[160, 40], [-160, 40]]);
    tinta(c, () => P(c, pts), COR.laranja, { rim: [-14, -18], cs: COR.laranjaS, lw: 11 });
  } else if (tipo === 'humano') {
    tinta(c, () => S(c, [[-240, 330], [-260, -120], [-200, -300], [0, -350], [200, -300], [260, -120], [240, 330], [150, 300], [0, 200], [-150, 300]]), COR.laranja, { rim: [18, -10], cs: COR.laranjaS, lw: 11 });
  } else if (tipo === 'animal') {
    tinta(c, () => P(c, [[60, -280], [220, -420], [300, -400], [250, -330], [330, -300], [200, -230]]), COR.laranja, { rim: [-10, -12], cs: COR.laranjaS, lw: 11 }); // rabo de cavalo
    tinta(c, () => S(c, [[-215, 120], [-230, -150], [-170, -290], [0, -330], [170, -290], [230, -150], [215, 120]]), COR.laranja, { rim: [-14, -14], cs: COR.laranjaS, lw: 11 });
  } else if (tipo === 'preta') {
    tinta(c, () => S(c, [[-182, -100], [-180, -250], [-100, -320], [0, -336], [100, -320], [180, -250], [182, -100]]), COR.pele, { s: () => P(c, [[70, -400], [300, -400], [300, 0], [120, 0]]), cs: COR.peleS, l: () => S(c, [[-120, -260], [-60, -310], [-20, -300], [-90, -250]]), cl: COR.peleL, lw: 11 });
    for (const [x, y] of [[-150, -230], [-95, -290], [-30, -318], [30, -318], [95, -290], [150, -230]]) { c.save(); c.translate(x, y); c.rotate(Math.atan2(y + 120, x) + Math.PI / 2); tinta(c, () => P(c, [[-9, 4], [9, 4], [7, -34], [-7, -34]]), COR.metal, { lw: 6 }); c.restore(); }
  }
  orelha(c, -1, tipo === 'humano' || fem ? 0 : 4); orelha(c, 1, tipo === 'humano' || fem ? 0 : 4);
  rostoBase(c, rosto);
  if (tipo === 'naraka') { curva(c, [[-150, 60], [-120, 80], [-120, 120]], 6); curva(c, [[150, 60], [120, 80], [120, 120]], 6); traco(c, [[-110, -40], [-50, -40]], 5); curva(c, [[-60, 150], [0, 140], [60, 150]], 5); }
  protetor(c, 'chuva-risco');
  // olhos e sobrancelhas
  const ey = -18, ex = 92;
  olho(c, -ex, ey, 128, 66, -1, 'rinnegan', { palpebra: 0.24 }); olho(c, ex, ey, 128, 66, 1, 'rinnegan', { palpebra: 0.24 });
  sobrancelha(c, -1, expr, -64); sobrancelha(c, 1, expr, -64);
  // nariz
  if (tipo !== 'deva') curva(c, [[4, 6], [-10, 74], [10, 84]], 7); else traco(c, [[0, 4], [-6, 22]], 6);
  // piercings
  const pin = (x, y, w = 18, h = 14) => { c.save(); c.translate(x, y); P(c, [[-w / 2, -h / 2], [w / 2, -h / 2], [w / 2, h / 2], [-w / 2, h / 2]]); c.fillStyle = K; c.fill(); c.restore(); };
  if (tipo === 'deva') { for (const y of [36, 70, 104]) { pin(-18, y); pin(18, y); } }
  if (tipo === 'animal') { pin(0, 30, 16, 16); for (const y of [64, 96]) { pin(-16, y, 14, 12); pin(16, y, 14, 12); } }
  if (tipo === 'humano') { for (const s of [-1, 1]) for (const k of [0, 1, 2]) pin(s * (110 + k * 6), 40 + k * 24, 12, 18); }
  if (tipo === 'asura' || tipo === 'naraka') { for (const s of [-1, 1]) { pin(s * 40, 20, 12, 12); pin(s * 120, 70, 12, 12); } }
  // boca
  if (expr === 'sorriso') { tinta(c, () => S(c, [[-80, 140], [80, 140], [60, 186], [0, 198], [-60, 186]]), '#fdfdfd', { lw: 8 }); traco(c, [[-76, 156], [76, 156]], 4); }
  else if (expr === 'raiva') { tinta(c, () => P(c, [[-50, 150], [50, 150], [40, 170], [-40, 170]]), '#5b1a20', { lw: 7 }); }
  else traco(c, [[-38, 158], [38, 158]], 8);
  // furos do queixo
  if (tipo === 'deva' || tipo === 'preta' || tipo === 'naraka') { for (const x of [-12, 12]) { c.save(); c.translate(x, 196); P(c, [[-4, -10], [4, -10], [4, 10], [-4, 10]]); c.fillStyle = K; c.fill(); c.restore(); } }
  // cabelo da frente
  if (tipo === 'humano') { for (const s of [-1, 1]) tinta(c, () => P(c, [[s * 170, -160], [s * 250, -150], [s * 260, 120], [s * 230, 330], [s * 190, 250], [s * 176, 0]]), COR.laranja, { rim: [-6 * s, 0], cs: COR.laranjaS, lw: 11 }); }
  if (fem) { for (const s of [-1, 1]) tinta(c, () => P(c, [[s * 160, -175], [s * 230, -150], [s * 224, 40], [s * 196, 140], [s * 176, 20]]), COR.laranja, { cs: COR.laranjaS, rim: [-6 * s, 0], lw: 11 }); }
}
/* para desenhar o corpo atrás da cabeça: chame mantoAkatsuki antes e pain com corpo:false.
   pain() desenha o manto depois por simplicidade; por isso o close usa painBusto(). */
export function painBusto(c, tipo, o = {}) { mantoAkatsuki(c, o); pain(c, tipo, { ...o, corpo: false }); }

/* ---------- Yahiko ---------- */
export function casacoYahiko(c) {
  tinta(c, () => P(c, [[-70, 150], [70, 150], [78, 300], [-78, 300]]), COR.pele, { s: () => P(c, [[-90, 150], [90, 150], [90, 230], [-90, 200]]), cs: COR.peleS, lw: 10 });
  tinta(c, () => P(c, [[-120, 230], [-330, 300], [-640, 470], [-640, 1400], [640, 1400], [640, 470], [330, 300], [120, 230]]), '#6e6a45', { s: () => P(c, [[-640, 420], [-260, 320], [-120, 1400], [-640, 1400]]), cs: '#56532f', l: () => P(c, [[200, 300], [330, 300], [480, 380], [400, 400]]), cl: '#8a8558', lw: 11 });
  tinta(c, () => P(c, [[-160, 200], [-230, 280], [-190, 420], [0, 470], [190, 420], [230, 280], [160, 200], [0, 340]]), '#2c3346', { s: () => P(c, [[0, 300], [300, 300], [300, 500], [0, 500]]), cs: '#20263a', lw: 11 });
  traco(c, [[-150, 330], [0, 420], [150, 330]], 7, '#8d93a8'); traco(c, [[0, 470], [0, 1400]], 7, '#3c3a24');
}
export function yahiko(c, o = {}) {
  const expr = o.expr || 'serio';
  const pts = estrela(0, -160, 175, 330, 12, -205, 25, 41, 0.25, [[150, 30], [-150, 30]]);
  tinta(c, () => P(c, pts), COR.laranja, { rim: [-16, -20], cs: COR.laranjaS, l: () => P(c, [[-140, -400], [-70, -410], [-110, -270], [-160, -260]]), cl: COR.laranjaL, lw: 11 });
  orelha(c, -1); orelha(c, 1);
  rostoBase(c, ROSTO_FINO);
  // franja espetada sobre a testa
  const fr = [[-190, -150], [-150, -250], [0, -280], [150, -250], [196, -140], [170, -40], [140, -110], [110, -30], [70, -120], [20, -40], [-20, -130], [-70, -50], [-100, -130], [-150, -30], [-160, -120]];
  tinta(c, () => P(c, fr), COR.laranja, { rim: [-10, -16], cs: COR.laranjaS, lw: 11 });
  olho(c, -88, -2, 112, 62, -1, 'castanho', { iris: 0.62, palpebra: 0.24 }); olho(c, 88, -2, 112, 62, 1, 'castanho', { iris: 0.62, palpebra: 0.24 });
  sobrancelha(c, -1, expr === 'sorriso' ? 'raiva' : expr, -52, 0.9); sobrancelha(c, 1, expr === 'sorriso' ? 'raiva' : expr, -52, 0.9);
  curva(c, [[2, 20], [-8, 80], [8, 88]], 6);
  if (expr === 'sorriso') curva(c, [[-40, 140], [0, 156], [44, 136]], 8); else traco(c, [[-34, 146], [34, 146]], 8);
}
export function yahikoBusto(c, o = {}) { casacoYahiko(c); yahiko(c, { ...o, corpo: false }); }

/* ---------- Nagato (cabelo escuro cobrindo um olho, gola alta, manto marrom com pedra roxa) ---------- */
const CAB_N = '#3a2c48', CAB_NS = '#251c31', CAB_NL = '#6c5a86';
export function mantoNagato(c) {
  tinta(c, () => P(c, [[-130, 220], [-360, 320], [-640, 480], [-640, 1400], [640, 1400], [640, 480], [360, 320], [130, 220]]), '#7c4f30', { s: () => P(c, [[-640, 440], [-280, 330], [-150, 1400], [-640, 1400]]), cs: '#5c3922', l: () => P(c, [[210, 320], [350, 320], [500, 410], [420, 430]]), cl: '#9a6a42', lw: 11 });
  // golas de dourado
  tinta(c, () => P(c, [[-250, 300], [-60, 560], [0, 600], [60, 560], [250, 300], [300, 330], [0, 700], [-300, 330]]), '#5a3620', { lw: 10 });
  traco(c, [[-275, 318], [0, 650], [275, 318]], 9, '#d8a752');
  // cachecol azul-escuro alto
  tinta(c, () => S(c, [[-170, 120], [-230, 300], [-150, 420], [0, 450], [150, 420], [230, 300], [170, 120], [0, 200]]), '#252a3e', { s: () => P(c, [[20, 0], [400, 0], [400, 500], [20, 500]]), cs: '#1a1e2e', l: () => P(c, [[-200, 260], [-120, 250], [-100, 300], [-190, 320]]), cl: '#3a4260', lw: 11 });
  // pedra roxa com moldura dourada
  c.save(); c.translate(0, 610); tinta(c, () => P(c, [[0, -60], [46, 0], [0, 60], [-46, 0]]), '#d8a752', { lw: 8 }); tinta(c, () => P(c, [[0, -36], [26, 0], [0, 36], [-26, 0]]), '#5b3fa0', { l: () => P(c, [[0, -36], [26, 0], [0, 0]]), cl: '#8f74d6', lw: 6 }); c.restore();
}
export function nagato(c, o = {}) {
  // cabelo de trás
  tinta(c, () => S(c, [[-230, 230], [-250, -120], [-190, -300], [0, -350], [190, -300], [250, -120], [230, 230], [150, 200], [0, 120], [-150, 200]]), CAB_N, { rim: [14, -10], cs: CAB_NS, lw: 11 });
  rostoBase(c, ROSTO_FINO, '#f9d6b8', '#e8b48e');
  // olho visível (lado direito da tela): Rinnegan
  olho(c, 92, -6, 116, 66, 1, o.olhos || 'rinnegan', { iris: 0.64, palpebra: 0.22 });
  sobrancelha(c, 1, 'triste', -60, 0.85);
  curva(c, [[14, 30], [4, 86], [20, 92]], 6);
  curva(c, [[-26, 152], [0, 144], [28, 152]], 7);
  // franja que cobre o olho esquerdo e mechas laterais
  const fr = [[-240, -110], [-200, -280], [0, -330], [200, -280], [236, -120], [210, -40], [176, -150], [120, -170], [60, -120], [20, -40], [-10, 30], [-40, 120], [-120, 210], [-200, 260], [-210, 130]];
  tinta(c, () => P(c, fr), CAB_N, { s: () => P(c, [[-300, 0], [0, 0], [-60, 300], [-300, 300]]), cs: CAB_NS, l: () => S(c, [[-150, -250], [-40, -300], [100, -290], [150, -260], [60, -270], [-60, -270]]), cl: CAB_NL, lw: 11 });
  tinta(c, () => P(c, [[186, -120], [240, -100], [236, 140], [200, 240], [180, 80]]), CAB_N, { cs: CAB_NS, rim: [-8, 0], lw: 11 });
  traco(c, [[-30, -230], [-90, 60]], 5, CAB_NS); traco(c, [[60, -250], [10, -60]], 5, CAB_NS);
}
export function nagatoBusto(c, o = {}) { mantoNagato(c); nagato(c, { ...o, corpo: false }); }

/* ---------- sapos ---------- */
export function sapoOmbro(c, femea = false, o = {}) { // rosto do sapo de frente, origem no centro
  const verde = femea ? '#9fb257' : '#8ea24a', vS = femea ? '#7b8c3a' : '#6c7f30';
  if (!femea) for (const s of [-1, 1]) tinta(c, () => P(c, [[s * 30, -70], [s * 70, -150], [s * 90, -95], [s * 130, -140], [s * 120, -70]]), COR.branco, { cs: COR.brancoS, rim: [6 * s, 6], lw: 8 });
  else tinta(c, () => S(c, [[-90, -60], [-80, -140], [0, -170], [80, -140], [90, -60]]), '#7a5aa6', { rim: [8, 8], cs: '#5a3f80', lw: 8 });
  tinta(c, () => S(c, [[-150, 20], [-140, -70], [-80, -100], [0, -96], [80, -100], [140, -70], [150, 20], [120, 90], [0, 110], [-120, 90]]), verde, { s: () => P(c, [[40, -200], [300, -200], [300, 200], [-40, 200]]), cs: vS, lw: 9 });
  for (const s of [-1, 1]) { tinta(c, () => S(c, [[s * 30, -40], [s * 50, -84], [s * 100, -84], [s * 116, -40], [s * 90, -10], [s * 46, -10]]), '#f0c234', { lw: 7 }); c.fillStyle = K; c.fillRect(s * 73 - 16, -50, 32, 9); }
  if (!femea) { for (const s of [-1, 1]) tinta(c, () => P(c, [[s * 20, 30], [s * 110, 40], [s * 120, 110], [s * 80, 70], [s * 50, 100], [s * 30, 60]]), COR.branco, { lw: 7 }); traco(c, [[-60, 30], [60, 30]], 7); }
  else { curva(c, [[-60, 40], [0, 30], [60, 40]], 8, '#b0405a'); }
  if (o.corpo) tinta(c, () => S(c, [[-150, 90], [-170, 300], [170, 300], [150, 90], [0, 120]]), verde, { s: () => P(c, [[40, 0], [300, 0], [300, 400], [40, 400]]), cs: vS, lw: 9 });
}
export function costasSapo(c) { // Fukasaku de costas, origem no centro das costas
  const verde = '#a6b453', vS = '#86943a', vL = '#bfcc6c';
  for (const s of [-1, 1]) { // pernas e mãos da frente
    tinta(c, () => S(c, [[s * 250, 230], [s * 430, 260], [s * 470, 420], [s * 360, 470], [s * 260, 400]]), verde, { cs: vS, rim: [-12 * s, -10], lw: 10 });
    for (let k = 0; k < 3; k++) tinta(c, () => S(c, [[s * (300 + k * 50), 430], [s * (330 + k * 50), 500], [s * (300 + k * 50), 520], [s * (280 + k * 50), 470]]), vL, { lw: 8 });
  }
  for (const s of [-1, 1]) { // olhos saltados vistos de trás
    tinta(c, () => S(c, [[s * 180, -330], [s * 230, -430], [s * 380, -430], [s * 420, -330], [s * 300, -290]]), verde, { cs: vS, rim: [-10 * s, -10], lw: 10 });
    tinta(c, () => P(c, [[s * 240, -400], [s * 270, -500], [s * 300, -440], [s * 330, -520], [s * 350, -430], [s * 400, -470], [s * 380, -390]]), COR.branco, { cs: COR.brancoS, rim: [-6, -6], lw: 9 });
  }
  const corpo = [[-400, -80], [-390, -290], [-250, -360], [0, -380], [250, -360], [390, -290], [400, -80], [410, 200], [330, 350], [0, 390], [-330, 350], [-410, 200]];
  tinta(c, () => S(c, corpo), verde, { rim: [-26, -30], cs: vS, l: () => S(c, [[-300, -300], [-120, -350], [100, -350], [-200, -310]]), cl: vL, lw: 12 });
  tinta(c, () => P(c, [[-80, -390], [-40, -500], [0, -420], [40, -520], [70, -410], [120, -470], [100, -370]]), COR.branco, { cs: COR.brancoS, rim: [-6, -6], lw: 9 });
  const r = rnd(5); c.fillStyle = '#7f8e34';
  for (const [x, y, rr] of [[-330, -120, 22], [-300, 80, 26], [-350, 220, 18], [330, -60, 20], [300, 160, 26], [240, 300, 18], [-200, 300, 16], [360, 250, 14], [-250, -250, 14], [260, -240, 16]]) { circ(c, x, y, rr); c.fill(); }
  curva(c, [[-260, -320], [0, -340], [260, -320]], 5, 'rgba(255,255,255,0.35)');
}

/* ---------- Jiraiya ---------- */
export function corpoJiraiya(c) {
  tinta(c, () => P(c, [[-80, 170], [80, 170], [90, 330], [-90, 330]]), '#efb184', { s: () => P(c, [[-100, 170], [100, 170], [100, 250], [-100, 220]]), cs: '#d38f63', lw: 10 });
  tinta(c, () => P(c, [[-130, 250], [-400, 330], [-660, 470], [-660, 1400], [660, 1400], [660, 470], [400, 330], [130, 250]]), '#c8352f', { s: () => P(c, [[-660, 430], [-300, 330], [-170, 1400], [-660, 1400]]), cs: '#9f2622', l: () => P(c, [[220, 320], [380, 330], [540, 430], [430, 440]]), cl: '#e25848', lw: 11 });
  tinta(c, () => P(c, [[-140, 250], [-250, 330], [-80, 1400], [80, 1400], [250, 330], [140, 250], [0, 560]]), '#7f7c55', { s: () => P(c, [[0, 300], [400, 300], [400, 1400], [0, 1400]]), cs: '#66633f', lw: 11 });
  // rede no pescoço
  c.save(); P(c, [[-120, 250], [120, 250], [0, 520]]); c.fillStyle = '#3d3c44'; c.fill(); c.clip(); c.strokeStyle = '#25242b'; c.lineWidth = 4;
  for (let i = -300; i < 300; i += 22) { traco(c, [[i, 240], [i + 300, 540]], 4, '#25242b'); traco(c, [[i, 240], [i - 300, 540]], 4, '#25242b'); } c.restore();
  P(c, [[-120, 250], [120, 250], [0, 520]]); c.lineWidth = 10; c.strokeStyle = K; c.stroke();
  for (const s of [-1, 1]) { circ(c, s * 430, 680, 62); c.fillStyle = '#e8b53a'; c.fill(); c.lineWidth = 10; c.strokeStyle = K; c.stroke(); c.save(); circ(c, s * 430, 680, 62); c.clip(); circ(c, s * 430 + 22, 698, 60); c.fillStyle = '#c4912a'; c.fill(); c.restore(); circ(c, s * 430, 680, 62); c.stroke(); }
}
function cabeloJiraiyaTras(c) {
  const pts = estrela(0, -190, 190, 360, 14, -212, 32, 3, 0.2, [[160, 60], [-160, 60]]);
  tinta(c, () => P(c, pts), COR.branco, { rim: [-18, -22], cs: COR.brancoS, l: () => P(c, [[-140, -440], [-60, -460], [-110, -300], [-170, -300]]), cl: '#ffffff', lw: 11 });
}
function mechasJiraiya(c) { // cabelo longo caindo dos dois lados, na frente dos ombros
  for (const s of [-1, 1]) {
    tinta(c, () => P(c, [[s * 160, -150], [s * 250, -130], [s * 290, 250], [s * 284, 560], [s * 250, 430], [s * 232, 620], [s * 200, 420], [s * 178, 180]]), COR.branco, { s: () => P(c, [[s * 250, -200], [s * 400, -200], [s * 400, 900], [s * 262, 900]]), cs: COR.brancoS, lw: 11 });
  }
}
export function jiraiya(c, o = {}) {
  const sabio = o.sabio !== false, expr = o.expr || 'serio';
  cabeloJiraiyaTras(c);
  if (o.corpo !== false) corpoJiraiya(c);
  rostoBase(c, [[-170, -150], [170, -150], [178, 50], [140, 180], [64, 250], [-64, 250], [-140, 180], [-178, 50]], '#f0b68a', '#d6936a');
  if (sabio) { // máscara vermelha do modo sábio
    c.save(); P(c, [[-170, -150], [170, -150], [178, 50], [140, 180], [64, 250], [-64, 250], [-140, 180], [-178, 50]]); c.clip();
    tinta(c, () => P(c, [[-190, -90], [190, -90], [190, 70], [130, 150], [60, 70], [-60, 70], [-130, 150], [-190, 70]]), '#a8242c', { s: () => P(c, [[90, -100], [300, -100], [300, 200], [70, 200]]), cs: '#86191f', lw: 9 });
    c.restore();
  }
  // olhos
  if (sabio) {
    for (const s of [-1, 1]) {
      const wide = expr === 'surpreso' ? 1.25 : 1;
      c.save(); c.translate(s * 86, -18); c.scale(s, wide);
      tinta(c, () => P(c, [[-52, 16], [-40, -18], [60, -30], [54, 18]]), '#fbfbf2', { lw: 9 });
      circ(c, -4, -2, expr === 'surpreso' ? 9 : 12); c.fillStyle = K; c.fill();
      traco(c, [[-58, -22], [66, -38]], 14); c.restore();
    }
  } else {
    for (const s of [-1, 1]) { olho(c, s * 84, -14, 100, 46, s, 'castanho', { cor: '#2a1d18', cor2: '#3b2a22', iris: 0.6, palpebra: 0.3 }); }
    for (const s of [-1, 1]) { c.save(); c.translate(s * 84, 0); P(c, [[-s * 10, 18], [s * 14, 18], [s * 18, 190], [-s * 2, 196]]); c.fillStyle = '#c3242b'; c.fill(); c.lineWidth = 5; c.strokeStyle = K; c.stroke(); c.restore(); }
    sobrancelha(c, -1, 'serio', -58, 0.8); sobrancelha(c, 1, 'serio', -58, 0.8);
  }
  // nariz grande
  tinta(c, () => S(c, [[-6, -10], [30, 40], [44, 92], [10, 110], [-36, 104], [-44, 82], [-20, 50]]), '#f0b68a', { s: () => P(c, [[10, 60], [80, 60], [80, 140], [10, 140]]), cs: '#d6936a', lw: 8 });
  // boca
  if (expr === 'surpreso') tinta(c, () => S(c, [[-50, 150], [0, 136], [50, 150], [40, 196], [0, 206], [-40, 196]]), '#5d1820', { l: () => S(c, [[-30, 186], [0, 176], [30, 186], [0, 204]]), cl: '#c45666', lw: 8 });
  else if (expr === 'sorriso') curva(c, [[-60, 150], [0, 170], [60, 146]], 8);
  else traco(c, [[-56, 160], [56, 160]], 9);
  // cavanhaque branco
  tinta(c, () => P(c, [[-90, 190], [-40, 214], [0, 196], [40, 214], [90, 190], [110, 250], [70, 236], [56, 300], [20, 262], [0, 320], [-20, 262], [-56, 300], [-70, 236], [-110, 250]]), COR.branco, { s: () => P(c, [[20, 180], [200, 180], [200, 340], [20, 340]]), cs: COR.brancoS, lw: 9 });
  // protetor com chifres e o 油
  for (const s of [-1, 1]) tinta(c, () => S(c, [[s * 100, -176], [s * 126, -250], [s * 160, -300], [s * 150, -250], [s * 152, -176]]), '#bcc0cc', { cs: '#8c90a2', rim: [-6 * s, 4], lw: 9 });
  protetor(c, 'oleo', -128, 168);
  mechasJiraiya(c);
}

/* ---------- medalhão (cabeça do Pain dentro de um círculo) ---------- */
export function medalhao(c, x, y, r, tipo, o = {}) {
  c.save(); c.translate(x, y);
  circ(c, 0, 0, r); const g = c.createRadialGradient(0, -r * 0.3, r * 0.1, 0, 0, r); g.addColorStop(0, o.dourado ? '#f6d68a' : '#6b55aa'); g.addColorStop(1, o.dourado ? '#b9852d' : '#2d2352'); c.fillStyle = g; c.fill();
  c.save(); circ(c, 0, 0, r); c.clip(); const s = r / 300; c.translate(0, r * 0.2); c.scale(s, s); painBusto(c, tipo, { nuvem: false }); c.restore();
  circ(c, 0, 0, r); c.lineWidth = r * 0.07; c.strokeStyle = o.dourado ? '#f3c75a' : '#a592e0'; c.stroke();
  circ(c, 0, 0, r + r * 0.05); c.lineWidth = r * 0.03; c.strokeStyle = K; c.stroke();
  c.restore();
}

/* ---------- ícone de chuva e disco "?" ---------- */
export function iconeChuva(c, x, y, r) {
  c.save(); c.translate(x, y);
  const g = c.createRadialGradient(0, -r * 0.3, r * 0.1, 0, 0, r); g.addColorStop(0, 'rgba(190,225,235,0.42)'); g.addColorStop(1, 'rgba(120,170,190,0.22)');
  circ(c, 0, 0, r); c.fillStyle = g; c.fill();
  for (const dx of [-0.5, -0.17, 0.17, 0.5]) traco(c, [[dx * r + r * 0.12, -r * 0.5], [dx * r - r * 0.12, r * 0.5]], r * 0.09, '#f2e6a8');
  c.restore();
}
export function discoPergunta(c, x, y, r, cor = '#ffffff', fundo = true) {
  c.save(); c.translate(x, y);
  if (fundo) { circ(c, 0, 0, r); c.fillStyle = '#161226'; c.fill(); c.lineWidth = r * 0.05; c.strokeStyle = '#a592e0'; c.stroke(); }
  c.font = `800 ${r * 1.25}px Poppins`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineWidth = r * 0.12; c.strokeStyle = K; c.lineJoin = 'round';
  c.strokeText('?', 0, r * 0.06); c.fillStyle = cor; c.fillText('?', 0, r * 0.06); c.restore();
}

/* ---------- fundos: gradiente, cidade em blocos, quadriculado, bokeh, chuva e vinheta ---------- */
const FUNDOS = {
  noite: { a: '#2b6a78', b: '#0b1f2a', bok: '190,240,255', chuva: true, cidade: true },
  inimigo: { a: '#5c48a3', b: '#18122f', bok: '205,185,255', chuva: true },
  ouro: { a: '#e0aa5a', b: '#7a4f22', bok: '255,235,190', grade: true },
  marrom: { a: '#8c5b36', b: '#2e1c12', bok: '255,215,170', grade: true },
};
const BOK = (() => { const r = rnd(77); return Array.from({ length: 46 }, () => ({ x: r() * 1300 - 110, y: r() * 2100 - 90, r: 12 + r() ** 2 * 70, a: 0.05 + r() * 0.12, v: 4 + r() * 10 })); })();
const GOTAS = (() => { const r = rnd(99); return Array.from({ length: 150 }, () => ({ x: r() * 1400 - 160, y: r() * 1920, l: 30 + r() * 60, a: 0.12 + r() * 0.25, v: 1300 + r() * 900, w: 1 + r() * 2 })); })();
const PREDIOS = (() => { const r = rnd(31), out = []; for (const [cam, base, hmin, hmax, cor] of [[0, 1500, 500, 1100, '#1a4553'], [1, 1700, 300, 800, '#0f2b36']]) { let x = -160; while (x < 1240) { const w = 80 + r() * 140, h = hmin + r() * (hmax - hmin); const jan = []; if (cam === 1 || r() < 0.6) for (let k = 0; k < 18; k++) jan.push([x + 10 + r() * (w - 24), base - h + 20 + r() * (h - 40), r()]); out.push({ cam, x, w, y: base - h, cor, jan }); x += w + r() * 20; } } return out; })();
export function fundo(c, tipo, T, o = {}) {
  const f = FUNDOS[tipo];
  const g = c.createRadialGradient(540, o.luzY || 760, 60, 540, 900, 1300); g.addColorStop(0, f.a); g.addColorStop(1, f.b);
  c.fillStyle = g; c.fillRect(-200, -200, 1480, 2320);
  if (f.cidade) for (const p of PREDIOS) { const par = p.cam ? 14 : 6; c.fillStyle = p.cor; c.globalAlpha = p.cam ? 0.95 : 0.7; c.fillRect(p.x + Math.sin(T * 0.3) * par, p.y, p.w, 2400 - p.y); c.globalAlpha = 1;
    for (const [jx, jy, k] of p.jan) { c.fillStyle = k < 0.25 ? 'rgba(245,200,95,0.75)' : 'rgba(120,200,215,0.22)'; c.fillRect(jx + Math.sin(T * 0.3) * par, jy, 9, 9); } }
  if (f.grade) { c.strokeStyle = 'rgba(255,240,210,0.10)'; c.lineWidth = 3; for (let x = -60; x < 1200; x += 120) { c.beginPath(); c.moveTo(x, -200); c.lineTo(x, 2200); c.stroke(); } for (let y = -60; y < 2200; y += 120) { c.beginPath(); c.moveTo(-200, y); c.lineTo(1300, y); c.stroke(); } }
  for (const b of BOK) { const y = ((b.y - T * b.v) % 2100 + 2100) % 2100 - 90; const gg = c.createRadialGradient(b.x, y, b.r * 0.2, b.x, y, b.r); gg.addColorStop(0, `rgba(${f.bok},${b.a})`); gg.addColorStop(0.8, `rgba(${f.bok},${b.a * 0.8})`); gg.addColorStop(1, `rgba(${f.bok},0)`); c.fillStyle = gg; circ(c, b.x, y, b.r); c.fill(); }
  if (f.chuva && o.chuva !== 0) { c.lineCap = 'round'; for (const d of GOTAS) { const y = ((d.y + T * d.v) % 2100) - 100; const x = d.x + y * 0.08; c.strokeStyle = `rgba(210,230,255,${d.a * (o.chuva || 1)})`; c.lineWidth = d.w; c.beginPath(); c.moveTo(x, y); c.lineTo(x + d.l * 0.08, y + d.l); c.stroke(); } }
  if (!f.chuva && tipo !== 'noite') { const r = rnd(12); c.fillStyle = 'rgba(255,240,200,0.5)'; for (let i = 0; i < 40; i++) { const x = r() * 1080, y = ((r() * 1920 - T * 30 * (0.5 + r())) % 1920 + 1920) % 1920; c.fillRect(x, y, 3, 3); } }
  const v = c.createRadialGradient(540, 860, 500, 540, 960, 1250); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(0,0,0,0.55)'); c.fillStyle = v; c.fillRect(-200, -200, 1480, 2320);
}

/* Peças 2D do caso segredo-jiraiya: personagens em busto, fundos e gráficos. Tudo desenhado em canvas, sem imagem de fora.
   Coordenadas locais: cabeça com centro em (0,0) e raio ~100. Traço constante de ESTILO.traco px na tela de 1080. */
import { ESTILO as E } from './estilo.js';
const PRETO = E.preto;
let BASE = 1; export const definirBase = b => { BASE = b; };
const esc = c => { const m = c.getTransform(); return Math.hypot(m.a, m.b) / BASE; };
export const lw = (c, k = 1) => (E.traco * k) / esc(c);

/* ---------- formas ---------- */
export function liso(c, pts, fechar = true) {
  const n = pts.length; c.beginPath();
  if (!fechar) { c.moveTo(...pts[0]); for (let i = 1; i < n - 1; i++) c.quadraticCurveTo(pts[i][0], pts[i][1], (pts[i][0] + pts[i + 1][0]) / 2, (pts[i][1] + pts[i + 1][1]) / 2); c.lineTo(...pts[n - 1]); return; }
  c.moveTo((pts[n - 1][0] + pts[0][0]) / 2, (pts[n - 1][1] + pts[0][1]) / 2);
  for (let i = 0; i < n; i++) { const p = pts[i], q = pts[(i + 1) % n]; c.quadraticCurveTo(p[0], p[1], (p[0] + q[0]) / 2, (p[1] + q[1]) / 2); }
  c.closePath();
}
export function poli(c, pts) { c.beginPath(); c.moveTo(...pts[0]); for (let i = 1; i < pts.length; i++) c.lineTo(...pts[i]); c.closePath(); }
export const espelho = pts => pts.map(([x, y]) => [-x, y]);
/* pinta a forma: cor base, sombra recortada dentro dela, contorno por cima */
export function forma(c, caminho, cor, sombra, corSombra, k = 1) {
  caminho(); c.fillStyle = cor; c.fill();
  if (sombra) { c.save(); caminho(); c.clip(); c.fillStyle = corSombra; sombra(); c.fill(); c.restore(); }
  caminho(); c.lineWidth = lw(c, k); c.strokeStyle = PRETO; c.lineJoin = 'round'; c.lineCap = 'round'; c.stroke();
}
export function linha(c, pts, k = 1, cor = PRETO) { liso(c, pts, false); c.lineWidth = lw(c, k); c.strokeStyle = cor; c.lineCap = 'round'; c.lineJoin = 'round'; c.stroke(); }
export function bola(c, x, y, r, cor, k = 1) { c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2); c.fillStyle = cor; c.fill(); if (k) { c.lineWidth = lw(c, k); c.strokeStyle = PRETO; c.stroke(); } }
/* cabelo espetado: espinhos ao longo de um arco (graus, 0 = direita, 90 = baixo) */
export function espinhos(c, cx, cy, r, a0, a1, n, comp, torce = 0) {
  const pts = []; const R = d => d * Math.PI / 180;
  for (let i = 0; i <= n; i++) {
    const a = a0 + (a1 - a0) * i / n; pts.push([cx + Math.cos(R(a)) * r, cy + Math.sin(R(a)) * r]);
    if (i < n) { const am = a + (a1 - a0) / n / 2 + torce; const L = typeof comp === 'function' ? comp(i / n) : comp; pts.push([cx + Math.cos(R(am)) * (r + L), cy + Math.sin(R(am)) * (r + L)]); }
  }
  return pts;
}

/* ---------- rosto ---------- */
const ROSTO = [[0, -112], [62, -102], [92, -48], [90, 14], [74, 68], [40, 110], [0, 124], [-40, 110], [-74, 68], [-90, 14], [-92, -48], [-62, -102]];
const ROSTO_JOVEM = [[0, -112], [64, -102], [94, -46], [92, 18], [70, 70], [34, 104], [0, 112], [-34, 104], [-70, 70], [-92, 18], [-94, -46], [-64, -102]];
const OLHO = [[-28, 2], [-14, -14], [12, -15], [28, -4], [16, 10], [-12, 11]];
function olho(c, lado, o) {
  c.save(); c.translate(40 * lado, 10); c.scale(lado, 1);
  const tipo = o.olhos || 'normal', s = o.expr === 'surpreso' ? 1.18 : 1;
  c.scale(1, s);
  const cam = () => liso(c, OLHO);
  if (tipo === 'sapo') { // pigmento do modo sábio em volta do olho
    c.save(); liso(c, [[-38, 6], [-22, -26], [18, -28], [40, -8], [26, 22], [-18, 22]]); c.fillStyle = '#d9542e'; c.fill(); c.restore();
  }
  cam(); c.fillStyle = tipo === 'rinnegan' ? '#e9e3f5' : tipo === 'sapo' ? '#f2c230' : '#ffffff'; c.fill();
  c.save(); cam(); c.clip();
  if (tipo === 'normal') { const r = o.expr === 'surpreso' ? 6 : 10.5; bola(c, 2, 0, r, o.iris || '#3a2c2a', 0); bola(c, 2, 0, r * 0.5, '#0d0a0c', 0); bola(c, 5, -4, r * 0.32, '#fff', 0); }
  if (tipo === 'rinnegan') { bola(c, 2, -1, 14, '#a993d8', 0); c.strokeStyle = '#3b2b62'; c.lineWidth = lw(c, 0.35); for (const r of [11, 7.5, 4.2]) { c.beginPath(); c.arc(2, -1, r, 0, 7); c.stroke(); } bola(c, 2, -1, 1.8, '#2a1e47', 0); }
  if (tipo === 'sapo') { c.fillStyle = '#0d0a0c'; c.fillRect(-12, -3.5, 26, 7); }
  c.restore();
  cam(); c.lineWidth = lw(c, 0.45); c.strokeStyle = PRETO; c.stroke();
  linha(c, [[-28, 2], [-14, -15], [12, -16], [30, -5]], 0.9); // cílio de cima
  c.restore();
  // sobrancelha
  c.save(); c.translate(40 * lado, 0); c.scale(lado, 1);
  const sb = { serio: [[-24, -24], [4, -28], [26, -36]], raiva: [[-22, -18], [6, -28], [26, -40]], surpreso: [[-24, -40], [2, -48], [26, -44]], sorriso: [[-24, -34], [2, -40], [26, -36]], triste: [[-24, -40], [2, -34], [26, -26]] }[o.expr || 'serio'];
  linha(c, sb.map(([x, y]) => [-x, y]), o.sobrancelha || 1.4, o.corSobrancelha || PRETO);
  c.restore();
}
function boca(c, o) {
  const e = o.expr || 'serio';
  if (e === 'sorriso') { forma(c, () => liso(c, [[-28, 78], [0, 84], [28, 78], [18, 98], [0, 104], [-18, 98]]), '#5a1c22', null, null, 0.6); c.save(); liso(c, [[-12, 96], [0, 92], [12, 96], [0, 102]]); c.fillStyle = '#d96a6a'; c.fill(); c.restore(); }
  else if (e === 'surpreso') forma(c, () => liso(c, [[-11, 82], [0, 76], [11, 82], [10, 100], [0, 106], [-10, 100]]), '#4a161c', null, null, 0.6);
  else if (e === 'triste') linha(c, [[-16, 92], [0, 86], [16, 92]], 0.6);
  else linha(c, [[-18, 88], [0, 86], [18, 87]], 0.6);
}
/* cabeça com rosto: o.atras e o.frente desenham o cabelo; o.marcas desenha o que vai sobre a pele */
export function cabeca(c, o) {
  const pele = o.pele || E.pele.clara, somb = o.sombra || E.pele.sombra, R = o.jovem ? ROSTO_JOVEM : ROSTO;
  o.atras && o.atras(c);
  for (const l of [-1, 1]) forma(c, () => { c.beginPath(); c.ellipse(92 * l, 14, 16, 26, 0, 0, 7); }, pele, null, null, 0.8);
  forma(c, () => liso(c, R), pele, () => liso(c, [[48, -130], [130, -130], [130, 140], [10, 140], [52, 70], [66, 0]]), somb);
  o.marcas && o.marcas(c);
  olho(c, -1, o); olho(c, 1, o);
  linha(c, [[3, 38], [9, 56], [1, 60]], 0.5);
  boca(c, o);
  o.frente && o.frente(c);
}

/* ---------- roupas ---------- */
export function pescoco(c, pele = E.pele.clara, somb = E.pele.sombra) {
  forma(c, () => poli(c, [[-34, 90], [34, 90], [38, 190], [-38, 190]]), pele, () => poli(c, [[-40, 90], [40, 90], [40, 140], [-40, 120]]), somb);
}
function tronco(c, cor, somb) {
  forma(c, () => liso(c, [[-50, 150], [50, 150], [170, 190], [250, 260], [290, 520], [300, 1100], [-300, 1100], [-290, 520], [-250, 260], [-170, 190]]), cor, () => poli(c, [[90, 150], [400, 150], [400, 1200], [150, 1200], [170, 400]]), somb);
}
export function nuvemVermelha(c, x, y, s) {
  c.save(); c.translate(x, y); c.scale(s, s);
  const cam = () => { c.beginPath(); for (const [a, b, r] of [[-22, 6, 16], [0, -4, 20], [24, 6, 15], [4, 12, 16]]) { c.moveTo(a + r, b); c.arc(a, b, r, 0, 7); } };
  cam(); c.lineWidth = lw(c, 1.6); c.strokeStyle = '#ffffff'; c.stroke(); cam(); c.fillStyle = '#c8282e'; c.fill();
  c.restore();
}
export function capaAkatsuki(c) {
  tronco(c, '#1d1b24', '#121118');
  forma(c, () => poli(c, [[-100, 30], [-62, 140], [0, 168], [62, 140], [100, 30], [150, 120], [128, 220], [0, 258], [-128, 220], [-150, 120]]), '#1d1b24', () => poli(c, [[0, 160], [200, 0], [200, 300], [0, 300]]), '#121118');
  forma(c, () => poli(c, [[-62, 140], [0, 168], [62, 140], [40, 200], [0, 214], [-40, 200]]), '#a82230', null, null, 0.7);
  nuvemVermelha(c, -175, 420, 2.2); nuvemVermelha(c, 160, 640, 2.4); nuvemVermelha(c, -60, 900, 2.2);
}
function roupaJiraiya(c) {
  tronco(c, '#4e7d4a', '#3a6238');
  forma(c, () => poli(c, [[-40, 150], [0, 300], [40, 150], [70, 160], [0, 420], [-70, 160]]), '#e9e2cf', null, null, 0.8); // gola clara
  for (const l of [-1, 1]) forma(c, () => liso(c, [[90 * l, 165], [250 * l, 250], [292 * l, 540], [300 * l, 1100], [150 * l, 1100], [110 * l, 400]]), '#b8352f', () => poli(c, [[230 * l, 200], [400 * l, 200], [400 * l, 1200], [260 * l, 1200]]), '#8e2622');
}
function roupaSimples(c, cor, somb) { tronco(c, cor, somb); forma(c, () => liso(c, [[-46, 150], [0, 196], [46, 150], [30, 176], [0, 210], [-30, 176]]), somb, null, null, 0.6); }
function casacoMenino(c) {
  tronco(c, '#b59d78', '#93805f');
  forma(c, () => poli(c, [[-96, 110], [-40, 190], [0, 230], [40, 190], [96, 110], [130, 200], [0, 290], [-130, 200]]), '#a38b66', null, null, 0.9);
  for (const y of [360, 520]) bola(c, 22, y, 9, '#5b4a35', 0.6);
}
export function corpo(c, tipo) {
  if (tipo === 'akatsuki') capaAkatsuki(c);
  else if (tipo === 'jiraiya') roupaJiraiya(c);
  else if (tipo === 'casaco') casacoMenino(c);
  else roupaSimples(c, ...(tipo || ['#c9c3b5', '#a49d8e']));
}

/* ---------- cabelos ---------- */
const LARANJA = ['#f07d2c', '#c7581e'], VERMELHO = ['#c92a3c', '#8d1b2b'], BRANCO = ['#f1f2f4', '#c3c9d2'];
function cabeloLaranja(c, cores = LARANJA) {
  return {
    atras: c => forma(c, () => poli(c, espinhos(c, 0, -20, 96, 170, 370, 9, i => 60 + 30 * Math.sin(i * Math.PI)), 0), cores[0], () => poli(c, [[30, -200], [220, -200], [220, 100], [60, 60]]), cores[1]),
    frente: c => forma(c, () => poli(c, [[-96, -40], [-70, -96], [0, -118], [70, -96], [96, -40], [70, -70], [58, -24], [36, -64], [14, -30], [-6, -66], [-30, -28], [-44, -70], [-64, -22], [-74, -70]]), cores[0], () => poli(c, [[30, -140], [120, -140], [120, 0], [50, -40]]), cores[1]),
  };
}
function cabeloNagato() {
  return {
    atras: c => forma(c, () => liso(c, [[-118, 40], [-110, -80], [-50, -136], [40, -138], [108, -84], [118, 40], [112, 120], [60, 126], [-60, 126], [-112, 120]]), VERMELHO[0], () => poli(c, [[40, -200], [200, -200], [200, 200], [70, 140]]), VERMELHO[1]),
    frente: c => forma(c, () => poli(c, [[-104, 10], [-98, -70], [-40, -122], [40, -120], [100, -70], [104, 20], [86, 96], [72, 40], [62, -36], [30, -56], [10, -30], [-20, -60], [-34, 60], [-50, 108], [-66, 40], [-86, 100]]), VERMELHO[0], () => poli(c, [[40, -160], [160, -160], [160, 140], [70, 60]]), VERMELHO[1]),
  };
}
function cabeloJiraiya() {
  return {
    atras: c => {
      forma(c, () => poli(c, espinhos(c, 0, 10, 112, 120, 420, 13, i => 70 + 80 * Math.abs(Math.cos(i * Math.PI)), 6)), BRANCO[0], () => poli(c, [[40, -300], [400, -300], [400, 400], [80, 120]]), BRANCO[1]);
      for (const l of [-1, 1]) forma(c, () => poli(c, [[96 * l, -30], [138 * l, 60], [150 * l, 200], [120 * l, 330], [110 * l, 210], [90 * l, 110]]), BRANCO[0], null, null);
    },
    frente: c => {
      forma(c, () => liso(c, [[-100, -60], [-96, -88], [0, -102], [96, -88], [100, -60], [96, -34], [0, -46], [-96, -34]]), '#7a7f88', null, null, 0.8); // faixa
      forma(c, () => liso(c, [[-58, -86], [58, -86], [62, -60], [58, -34], [-58, -34], [-62, -60]]), '#c2c7cf', () => poli(c, [[20, -100], [80, -100], [80, -20], [30, -20]]), '#9aa1ab', 0.9);
      for (const l of [-1, 1]) forma(c, () => poli(c, [[22 * l, -86], [44 * l, -150], [50 * l, -86]]), '#c9443a', null, null, 0.8); // chifres
      c.save(); c.font = `900 40px "Yu Gothic", "Meiryo", sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#25212b'; c.fillText('油', 0, -60); c.restore();
      forma(c, () => poli(c, [[-90, -40], [-104, 40], [-94, 150], [-78, 40]]), BRANCO[0], null, null, 0.8); // mechas ao lado do rosto
      forma(c, () => poli(c, [[90, -40], [104, 40], [94, 150], [78, 40]]), BRANCO[0], null, null, 0.8);
    },
    marcas: c => { for (const l of [-1, 1]) { linha(c, [[(26) * l, 24], [(30) * l, 70]], 1.1, '#c0302b'); } },
  };
}
const careca = (cor = E.pele.clara) => ({ atras: c => {}, frente: c => {} });
function rabo(cor) { return { atras: c => forma(c, () => liso(c, [[-20, -110], [20, -110], [60, -170], [110, -160], [60, -130], [30, -96]]), cor[0], null, null), frente: c => forma(c, () => liso(c, [[-92, -30], [-70, -98], [0, -116], [70, -98], [92, -30], [40, -82], [0, -88], [-40, -82]]), cor[0], null, null) }; }
function cabeloLongo(cor) { return { atras: c => forma(c, () => liso(c, [[-110, -40], [-60, -130], [60, -130], [110, -40], [120, 200], [70, 230], [-70, 230], [-120, 200]]), cor[0], () => poli(c, [[40, -200], [200, -200], [200, 300], [60, 300]]), cor[1]), frente: c => forma(c, () => liso(c, [[-100, -20], [-80, -100], [0, -120], [80, -100], [100, -20], [70, -60], [0, -74], [-70, -60]]), cor[0], null, null) }; }
function coque(cor) { return { atras: c => {}, frente: c => bola(c, 0, -122, 28, cor) }; }
/* piercings: lista de [x,y] */
const furos = (c, pts, barra) => { for (const [x, y] of pts) { if (barra) { forma(c, () => { c.beginPath(); c.roundRect(x - 8, y - 3, 16, 6, 3); }, '#cdd2da', null, null, 0.4); } else bola(c, x, y, 4.5, '#cdd2da', 0.5); } };
const NARIZ = [[-11, 28], [-12, 40], [-13, 52], [11, 28], [12, 40], [13, 52]];

/* ---------- personagens ---------- */
/* cada função desenha um busto com o centro da cabeça em (0,0); o: { expr, olhos, sangue } */
export const PERS = {
  jiraiya(c, o = {}) {
    const h = cabeloJiraiya();
    forma(c, () => poli(c, [[-150, -10], [-215, 260], [-190, 520], [-150, 430], [-120, 560], [120, 560], [150, 430], [190, 520], [215, 260], [150, -10]]), BRANCO[0], () => poli(c, [[60, -40], [300, -40], [300, 600], [100, 600]]), BRANCO[1]); // juba que cai nas costas
    corpo(c, 'jiraiya'); pescoco(c);
    cabeca(c, { expr: o.expr || 'serio', olhos: o.olhos || 'sapo', atras: h.atras, frente: h.frente, iris: '#3b2c25',
      marcas: c => { h.marcas(c); if (o.olhos !== 'normal') { bola(c, -2, 50, 6, '#e0a982', 0.4); } if (o.sangue) for (const l of [-1, 1]) { c.save(); liso(c, [[34 * l, 20], [42 * l, 20], [46 * l, 70 + o.sangue * 40], [40 * l, 80 + o.sangue * 44], [34 * l, 68]]); c.fillStyle = '#b3121f'; c.fill(); c.restore(); } },
      corSobrancelha: '#e8e8ea', sobrancelha: 1.6 });
  },
  yahiko(c, o = {}) { const h = cabeloLaranja(); corpo(c, o.casaco ? 'casaco' : ['#7d8fa3', '#62738a']); pescoco(c); cabeca(c, { expr: o.expr || 'sorriso', jovem: true, atras: h.atras, frente: h.frente, iris: '#5a3a24' }); },
  nagato(c, o = {}) { const h = cabeloNagato(); corpo(c, ['#a9b3c4', '#8792a6']); pescoco(c, '#f8dcc4', '#e3b89a'); cabeca(c, { expr: o.expr || 'triste', jovem: true, olhos: 'rinnegan', pele: '#f8dcc4', sombra: '#e3b89a', atras: h.atras, frente: h.frente }); },
  pain(c, o = {}) {
    const k = o.tipo || 'deva';
    const cab = { deva: cabeloLaranja(), asura: rabo(['#b5673a', '#8a4b28']), humano: cabeloLongo(['#3a2a28', '#251a19']), animal: rabo(LARANJA), preta: careca(), naraka: coque('#4a3b36') }[k];
    const pele = { deva: '#efc6a2', asura: '#e2b48e', humano: '#f0cfb0', animal: '#f3d0b4', preta: '#e8c4a2', naraka: '#e6bf9b' }[k];
    corpo(c, 'akatsuki'); pescoco(c, pele);
    cabeca(c, { expr: o.expr || 'serio', olhos: 'rinnegan', pele, atras: cab.atras, frente: cab.frente, jovem: k === 'animal',
      marcas: c => { furos(c, { deva: NARIZ, asura: [[-70, -40], [70, -40], [-60, 0], [60, 0]], humano: [[-62, 40], [62, 40], [-56, 70], [56, 70]], animal: [[-14, 40], [14, 40], [-16, 58], [16, 58]], preta: [[-10, 108], [10, 108], [0, 116], [-60, -70], [60, -70]], naraka: [[-40, -90], [0, -100], [40, -90]] }[k], k === 'deva'); if (k === 'deva') furos(c, [[-10, 104], [10, 104]]); } });
  },
};
export const SEIS = ['deva', 'asura', 'humano', 'animal', 'preta', 'naraka'];
/* desenha um personagem em (x,y) com escala s */
export function busto(c, nome, x, y, s, o) { c.save(); c.translate(x, y); c.scale(s, s); PERS[nome](c, o); c.restore(); }

/* sapo velho pequeno (Fukasaku / Shima), centro da base em (0,0), altura ~200 */
export function sapo(c, x, y, s, o = {}) {
  c.save(); c.translate(x, y); c.scale(s, s);
  const pele = o.femea ? ['#a9a06e', '#868056'] : ['#8fa36c', '#6f8452'];
  forma(c, () => liso(c, [[-90, 0], [-100, -70], [-70, -150], [0, -170], [70, -150], [100, -70], [90, 0]]), pele[0], () => poli(c, [[30, -200], [140, -200], [140, 20], [50, 20]]), pele[1]);
  forma(c, () => liso(c, [[-60, 0], [-64, -50], [0, -70], [64, -50], [60, 0]]), '#e9e0b8', null, null, 0.8);
  forma(c, () => liso(c, [[-96, -40], [-110, 0], [-60, 4], [-50, -20]]), '#3b3946', null, null, 0.8); // capa
  forma(c, () => liso(c, [[96, -40], [110, 0], [60, 4], [50, -20]]), '#3b3946', null, null, 0.8);
  for (const l of [-1, 1]) { bola(c, 38 * l, -150, 26, pele[0]); bola(c, 38 * l, -150, 17, '#f2c230', 0.6); c.fillStyle = '#0d0a0c'; c.fillRect(38 * l - 11, -153, 22, 6); forma(c, () => liso(c, [[18 * l, -176], [40 * l, -196], [66 * l, -180], [44 * l, -170]]), '#f4f4f4', null, null, 0.6); }
  linha(c, [[-50, -104], [0, -96], [50, -104]], 0.8);
  if (o.femea) { forma(c, () => liso(c, [[-24, -98], [0, -92], [24, -98], [0, -88]]), '#c46a8a', null, null, 0.5); forma(c, () => liso(c, [[-14, -172], [0, -200], [14, -172]]), '#d7cfb0', null, null, 0.6); }
  else forma(c, () => liso(c, [[-14, -92], [0, -64], [14, -92]]), '#f4f4f4', null, null, 0.6); // barbicha
  c.restore();
}
/* costas do Fukasaku em close, com espaço para o código */
export function costasSapo(c, x, y, s) {
  c.save(); c.translate(x, y); c.scale(s, s);
  forma(c, () => liso(c, [[-330, 520], [-360, 100], [-300, -200], [-150, -330], [0, -350], [150, -330], [300, -200], [360, 100], [330, 520]]), '#8fa36c', () => poli(c, [[160, -400], [500, -400], [500, 600], [220, 600]]), '#6f8452');
  for (const [a, b, r] of [[-200, -160, 30], [220, 40, 26], [-240, 260, 22], [160, 330, 30], [0, -260, 18]]) { c.beginPath(); c.ellipse(a, b, r, r * 0.7, 0, 0, 7); c.fillStyle = 'rgba(70,90,50,0.45)'; c.fill(); }
  for (const l of [-1, 1]) { bola(c, 110 * l, -318, 70, '#8fa36c'); c.save(); c.beginPath(); c.arc(110 * l, -318, 70, 0, 7); c.clip(); c.fillStyle = '#6f8452'; c.fillRect(110 * l + 20, -400, 120, 200); c.restore(); c.beginPath(); c.arc(110 * l, -318, 70, 0, 7); c.lineWidth = lw(c); c.strokeStyle = PRETO; c.stroke(); forma(c, () => liso(c, [[60 * l, -360], [110 * l, -410], [170 * l, -380], [120 * l, -366]]), '#f4f4f4', null, null, 0.7); } // olhos saltados vistos de trás
  forma(c, () => liso(c, [[-120, -330], [0, -420], [120, -330], [0, -300]]), '#8fa36c', null, null);
  forma(c, () => liso(c, [[-30, -400], [0, -450], [30, -400]]), '#f4f4f4', null, null, 0.7);
  c.restore();
}

/* ---------- olhos grandes e gráficos ---------- */
export function rinneganGrande(c, x, y, s, o = {}) {
  c.save(); c.translate(x, y); c.scale(s, s);
  const cam = () => liso(c, [[-300, 10], [-170, -120], [0, -150], [180, -120], [300, -10], [170, 100], [0, 130], [-170, 100]]);
  forma(c, cam, '#ebe5f6', null, null, 1.4);
  c.save(); cam(); c.clip();
  bola(c, 0, 0, 125, '#a58fd6', 0); c.lineWidth = lw(c, 1); c.strokeStyle = '#3b2b62';
  for (const r of [105, 78, 52]) { c.beginPath(); c.arc(0, 0, r, 0, 7); c.stroke(); }
  bola(c, 0, 0, o.pupila || 22, '#2a1e47', 0);
  c.restore();
  linha(c, [[-300, 10], [-170, -126], [0, -156], [180, -126], [306, -14]], 3);
  c.restore();
}
/* par de olhos Rinnegan numa faixa de pele (para as multiplicações e as faixas) */
export function parDeOlhos(c, x, y, s, pele = E.pele.clara, cabelo) {
  c.save(); c.translate(x, y); c.scale(s, s);
  forma(c, () => liso(c, [[-150, -50], [150, -50], [160, 0], [150, 50], [-150, 50], [-160, 0]]), pele, null, null, 0.8);
  if (cabelo) { c.save(); liso(c, [[-150, -50], [150, -50], [160, 0], [150, 50], [-150, 50], [-160, 0]]); c.clip(); c.fillStyle = cabelo; poli(c, [[-170, -60], [170, -60], [170, -34], [120, -20], [60, -38], [0, -22], [-60, -38], [-120, -20], [-170, -34]]); c.fill(); c.restore(); }
  for (const l of [-1, 1]) { c.save(); c.translate(70 * l, 6); c.scale(l * 1.5, 1.5); const cam = () => liso(c, OLHO); cam(); c.fillStyle = '#e9e3f5'; c.fill(); c.save(); cam(); c.clip(); bola(c, 2, -1, 14, '#a993d8', 0); c.strokeStyle = '#3b2b62'; c.lineWidth = lw(c, 0.35); for (const r of [11, 7.5, 4.2]) { c.beginPath(); c.arc(2, -1, r, 0, 7); c.stroke(); } bola(c, 2, -1, 1.8, '#2a1e47', 0); c.restore(); linha(c, [[-28, 2], [-14, -15], [12, -16], [30, -5]], 0.9); c.restore(); }
  c.restore();
}
export function medalhao(c, x, y, r, tipo, aceso = 1) {
  c.save(); c.translate(x, y);
  c.beginPath(); c.arc(0, 0, r, 0, 7); const g = c.createRadialGradient(0, -r * 0.3, r * 0.1, 0, 0, r); g.addColorStop(0, '#5a3f96'); g.addColorStop(1, '#241840'); c.fillStyle = g; c.fill();
  c.save(); c.beginPath(); c.arc(0, 0, r, 0, 7); c.clip(); busto(c, 'pain', 0, r * 0.12, r / 160, { tipo }); c.restore();
  c.beginPath(); c.arc(0, 0, r, 0, 7); c.lineWidth = r * 0.09; c.strokeStyle = `rgba(244,185,46,${aceso})`; c.stroke();
  c.beginPath(); c.arc(0, 0, r * 1.045, 0, 7); c.lineWidth = lw(c, 0.8); c.strokeStyle = PRETO; c.stroke();
  c.restore();
}
export function discoPergunta(c, x, y, r) {
  c.save(); c.translate(x, y);
  bola(c, 0, 0, r, '#0e0b14', 1.2); c.beginPath(); c.arc(0, 0, r * 0.86, 0, 7); c.lineWidth = r * 0.05; c.strokeStyle = E.cores.ouro; c.stroke();
  c.font = `800 ${r * 1.3}px Poppins`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#ffffff'; c.fillText('?', 0, r * 0.06);
  c.restore();
}
export function iconeChuva(c, x, y, s) {
  c.save(); c.translate(x, y); c.scale(s, s);
  c.beginPath(); c.roundRect(-90, -80, 180, 170, 36); c.fillStyle = 'rgba(15,32,50,0.85)'; c.fill(); c.lineWidth = 6; c.strokeStyle = E.cores.ciano; c.stroke();
  c.beginPath(); for (const [a, b, r] of [[-30, -10, 30], [10, -26, 36], [44, -6, 26]]) { c.moveTo(a + r, b); c.arc(a, b, r, 0, 7); } c.rect(-58, -10, 128, 30); c.fillStyle = '#ffffff'; c.fill();
  c.strokeStyle = E.cores.ciano; c.lineWidth = 8; c.lineCap = 'round'; for (const a of [-36, 0, 36]) { c.beginPath(); c.moveTo(a, 38); c.lineTo(a - 10, 64); c.stroke(); }
  c.restore();
}

/* ---------- fundos ---------- */
export function fundo(c, nome, W = 1080, H = 1920) {
  const f = E.fundos[nome]; const g = c.createRadialGradient(W / 2, H * 0.38, 40, W / 2, H * 0.42, H * 0.75);
  g.addColorStop(0, f.centro); g.addColorStop(1, f.borda); c.fillStyle = g; c.fillRect(0, 0, W, H);
}
export function grade(c, t, cor = 'rgba(255,255,255,0.10)', passo = 96) {
  c.save(); c.strokeStyle = cor; c.lineWidth = 3; const d = (t * 20) % passo;
  for (let x = -passo + d; x < 1080 + passo; x += passo) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, 1920); c.stroke(); }
  for (let y = -passo + d; y < 1920 + passo; y += passo) { c.beginPath(); c.moveTo(0, y); c.lineTo(1080, y); c.stroke(); }
  c.restore();
}
const rnd = s => () => (s = (s * 16807) % 2147483647) / 2147483647;
export function bokeh(c, t, cor = 'rgba(190,160,255,0.16)') { const r = rnd(11); c.save(); for (let i = 0; i < 26; i++) { const x = r() * 1080, y = (r() * 1920 - t * (20 + r() * 30) + 1920) % 1920, s = 20 + r() * 70; c.beginPath(); c.arc(x, y, s, 0, 7); c.fillStyle = cor; c.fill(); } c.restore(); }
export function poeiraOuro(c, t) { const r = rnd(5); c.save(); for (let i = 0; i < 60; i++) { const x = r() * 1080, y = (r() * 1920 - t * (15 + r() * 25) + 1920) % 1920; c.globalAlpha = 0.35 + 0.4 * r(); c.fillStyle = '#f4c95e'; c.beginPath(); c.arc(x, y, 2 + r() * 4, 0, 7); c.fill(); } c.restore(); }
/* cidade da chuva: torres escuras com canos e poucas janelas */
export function cidade(c, t, chao = 1500) {
  const r = rnd(3); c.save();
  for (let camada = 0; camada < 2; camada++) {
    c.fillStyle = camada ? '#0a1520' : '#132a3c';
    for (let i = 0; i < 9; i++) {
      const w = 110 + r() * 90, x = -60 + i * 140 + r() * 40, h = (camada ? 500 : 750) + r() * 500;
      c.fillRect(x, chao - h, w, h + 500);
      c.fillRect(x + w * 0.3, chao - h - 90, 14, 90); // cano
      if (camada) for (let k = 0; k < 6; k++) if (r() > 0.55) { c.fillStyle = 'rgba(255,207,106,0.55)'; c.fillRect(x + 14 + r() * (w - 40), chao - h + 40 + k * 70, 16, 22); c.fillStyle = '#0a1520'; }
    }
  }
  c.restore();
}
export function chuva(c, t, forca = 1) {
  const r = rnd(9); c.save(); c.strokeStyle = 'rgba(190,225,255,0.35)'; c.lineWidth = 3; c.lineCap = 'round';
  for (let i = 0; i < 140 * forca; i++) { const x0 = r() * 1300 - 100, v = 1700 + r() * 700, y = ((r() * 2200 + t * v) % 2200) - 140, x = x0 - (y * 0.12); c.beginPath(); c.moveTo(x, y); c.lineTo(x - 7, y + 46); c.stroke(); }
  c.restore();
}

/* Caso mergulhador-60h, parte 1 (Harrison Okene, rebocador Jascon 4). Cada frase da narração é um ou mais planos em tela cheia
   (canvas 2D, 1080x1920). Os cortes caem nos tempos da voz (narracao/encaixe.json). Desenho próprio. */
import { blocosDeLegenda, desenharLegenda, carregarFonte } from '../../../nucleo/legenda.js';
import * as G from '../../pescador-cenote/graficos.js';
import { LEGENDA as LEG0, FONTES, C } from '../../pescador-cenote/estilo.js';

const LEGENDA = { ...LEG0, destaques: { fundo: C.destaque, corpos: '#ff5a4a', corpo: '#ff5a4a', acreditar: C.destaque, onda: C.destaque, ninguém: '#ff5a4a', nenhum: '#ff5a4a', alagado: C.destaque, escuro: C.destaque, mão: C.destaque, mexer: C.destaque, quem: C.destaque, vivo: C.destaque } };
const Q = new URLSearchParams(location.search); const W = +(Q.get('w') || 1080), H = +(Q.get('h') || 1920);
const tela = document.createElement('canvas'); tela.width = W; tela.height = H; document.body.appendChild(tela);
const c = tela.getContext('2d');
const TEMPO = await (await fetch('../narracao/tempo.json')).json();
const S = await (await fetch('../narracao/encaixe.json')).json();
const DUR = TEMPO.dur;
let PAL = [], blocos = [];
const ini = n => n === 1 ? 0 : S[n - 1][0] - 0.12;
const fim = n => n === S.length ? DUR : S[n][0] - 0.12;
const mei = (n, f) => ini(n) + (fim(n) - ini(n)) * f;
const pal = (alvo, n) => (PAL.find(p => p.a >= ini(n) - 0.05 && p.w.toLowerCase().startsWith(alvo)) || { a: ini(n) + 1 }).a;
const cl = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const lerp = (a, b, u) => a + (b - a) * u;
const ease = u => { u = cl(u); return u * u * (3 - 2 * u); };
const seg = (t, a, b) => ease((t - a) / (b - a));
const J = G.janela;
const ESC = '#0b0c12', VERM = '#c73a2e', CREME = '#f2efe2';

/* ---------- formas ---------- */
function pinta(cor, lw = 8) { if (cor) { c.fillStyle = cor; c.fill(); } if (lw) { c.lineWidth = lw; c.strokeStyle = ESC; c.lineJoin = 'round'; c.lineCap = 'round'; c.stroke(); } }
function poli(p, cor, lw) { c.beginPath(); p.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); c.closePath(); pinta(cor, lw); }
function ret(x, y, w, h, r, cor, lw) { c.beginPath(); c.roundRect(x, y, w, h, r); pinta(cor, lw); }
function circ(x, y, r, cor, lw) { c.beginPath(); c.arc(x, y, Math.max(0, r), 0, 7); pinta(cor, lw); }
function elip(x, y, rx, ry, cor, lw, rot = 0) { c.beginPath(); c.ellipse(x, y, Math.max(0, rx), Math.max(0, ry), rot, 0, 7); pinta(cor, lw); }
function linha(p, cor, lw) { c.beginPath(); p.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); c.lineWidth = lw; c.strokeStyle = cor; c.lineCap = 'round'; c.lineJoin = 'round'; c.stroke(); }
function membro(p, cor, lw) { linha(p, ESC, lw + 14); linha(p, cor, lw); }
function com(x, y, s, rot, f, flip = 1) { c.save(); c.translate(x, y); c.rotate(rot); c.scale(s * flip, s); f(); c.restore(); }
function txt(s, x, y, fs, cor = '#fff', borda = 0.24) { c.font = `800 ${fs}px Poppins`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round'; if (borda) { c.strokeStyle = ESC; c.lineWidth = fs * borda; c.strokeText(s, x, y); } c.fillStyle = cor; c.fillText(s, x, y); }
function fundo(a, b) { const g = c.createLinearGradient(0, 0, 0, 1920); g.addColorStop(0, a); g.addColorStop(1, b); c.fillStyle = g; c.fillRect(-200, -200, 1480, 2320); }
function lampada(x, y, r, a = 0.5) { const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, `rgba(255,242,190,${a})`); g.addColorStop(1, 'rgba(255,242,190,0)'); c.save(); c.globalCompositeOperation = 'lighter'; c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2); c.restore(); }
function facho(x, y, ang, L, ab = 0.28, a = 0.2) { c.save(); c.globalCompositeOperation = 'lighter'; c.translate(x, y); c.rotate(ang); for (let k = 0; k < 3; k++) { const h = L * Math.tan(ab * (1 - k * 0.28)); const g = c.createLinearGradient(0, 0, L, 0); g.addColorStop(0, `rgba(255,240,180,${a})`); g.addColorStop(1, 'rgba(255,240,180,0)'); c.fillStyle = g; c.beginPath(); c.moveTo(0, -8); c.lineTo(L, -h); c.lineTo(L, h); c.lineTo(0, 8); c.fill(); } c.restore(); }
function bolhas(x, y, t, n = 10, alt = 500, larg = 90) { for (let i = 0; i < n; i++) { const f = (t * 0.55 + i * 0.173) % 1; const r = 7 + (i % 4) * 5; c.globalAlpha = 1 - f * 0.6; c.beginPath(); c.arc(x + Math.sin(i * 5.1 + t * 2) * larg * (0.3 + f), y - f * alt, r, 0, 7); c.lineWidth = 4; c.strokeStyle = '#e8fbff'; c.stroke(); } c.globalAlpha = 1; }
function particulas(t, n = 60, a = 0.35) { c.fillStyle = `rgba(214,240,232,${a})`; for (let i = 0; i < n; i++) { const x = (i * 197 + Math.sin(t * 0.6 + i) * 30) % 1080, y = (i * 331 + t * (14 + i % 5 * 6)) % 1920; c.beginPath(); c.arc(x, y, 2 + i % 4, 0, 7); c.fill(); } }

/* ---------- cenário ---------- */
function mar(y, t, cor = '#1d8a90') { const p = []; for (let x = -200; x <= 1280; x += 40) p.push([x, y + Math.sin(x * 0.012 + t * 2.2) * 16]); c.beginPath(); p.forEach(([x, yy], i) => i ? c.lineTo(x, yy) : c.moveTo(x, yy)); c.lineTo(1280, 2150); c.lineTo(-200, 2150); c.closePath(); pinta(cor, 0); linha(p, '#cdf3ee', 7); }
function ceu() { fundo('#1b2547', '#c96f44'); for (const [x, y, r] of [[180, 520, 110], [300, 500, 150], [820, 600, 120], [930, 580, 150]]) elip(x, y, r * 1.5, r * 0.55, 'rgba(30,38,66,0.75)', 0); }
function leito(y) { c.beginPath(); c.moveTo(-200, y + 30); c.quadraticCurveTo(250, y - 40, 560, y + 14); c.quadraticCurveTo(860, y + 50, 1280, y - 20); c.lineTo(1280, 2150); c.lineTo(-200, 2150); c.closePath(); pinta('#a98a5c', 10); for (let i = 0; i < 26; i++) elip((i * 211) % 1080, y + 90 + (i * 97) % 420, 12 + i % 3 * 7, 8, '#7d6442', 0); }
function alga(x, y, h, t) { c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + Math.sin(t * 2 + x) * 34, y - h * 0.5, x + Math.sin(t * 2 + x + 1) * 20, y - h); c.lineWidth = 14; c.strokeStyle = '#2f8a6b'; c.stroke(); }
/* rebocador visto de lado, em pé: origem na linha d'água, meio do casco. largura ~ 600 */
function rebocador(nome = false) {
  poli([[-300, -60], [320, -60], [270, 70], [-260, 70]], VERM, 10); poli([[-275, 20], [295, 20], [270, 70], [-260, 70]], '#2a2f38', 8); linha([[-292, -38], [312, -38]], CREME, 12);
  for (const x of [-200, -70, 60, 190]) circ(x, 44, 17, '#2a2f38', 6);
  ret(-150, -190, 260, 130, 10, CREME, 9); for (const x of [-105, -20, 65]) circ(x, -125, 24, '#8fc4dc', 7);
  ret(-90, -280, 160, 90, 10, CREME, 9); for (const x of [-75, -25, 25]) ret(x, -262, 40, 40, 6, '#8fc4dc', 6);
  ret(150, -200, 52, 140, 6, '#1d2028', 8); ret(150, -200, 52, 34, 4, '#f2c230', 6); linha([[-20, -280], [-20, -370]], ESC, 9);
  if (nome) txt('JASCON 4', 0, -10, 46);
}
/* destroço: o mesmo barco de cabeça para baixo apoiado no leito (y = chão) */
function destroco(x, y, s) { com(x, y - 280 * s, s, 0, () => { c.scale(1, -1); rebocador(); }); }
function navio(x, y, s = 1) { com(x, y, s, 0, () => { poli([[-380, -90], [360, -90], [420, -150], [340, 60], [-340, 60]], CREME, 10); poli([[-365, -10], [385, -10], [340, 60], [-340, 60]], '#26466e', 8); linha([[220, -90], [220, -360]], ESC, 30); linha([[220, -90], [220, -360]], '#f2c230', 16); linha([[220, -360], [360, -300]], '#f2c230', 16); }); }
/* mergulhador de capacete, nadando para +x (origem no meio), ~ 480 */
function mergulhador(t, o = {}) {
  for (const [i, dy] of [[0, -20], [1, 24]]) { const s = Math.sin(t * 5 + i * Math.PI) * 28; membro([[-110, dy * 0.5], [-195, dy + s * 0.5], [-260, dy + s]], '#2f5f8f', 44); poli([[-250, dy + s - 16], [-350, dy + s - 52], [-362, dy + s + 42], [-250, dy + s + 16]], '#1b1d24', 8); }
  ret(-105, -112, 180, 72, 28, '#f2c230', 8); ret(-135, -55, 265, 112, 50, '#2f5f8f', 8); ret(-100, -8, 200, 22, 8, '#f2c230', 0);
  circ(178, -18, 80, '#f2c230', 9); elip(208, -12, 44, 38, '#a8e6f0', 8); linha([[190, -30], [208, -40]], '#fff', 8); ret(160, -112, 62, 34, 10, C.lanterna, 6);
  if (!o.semBraco) { membro([[50, 22], [150, 92], [240, 66]], '#2f5f8f', 36); circ(248, 62, 26, '#8b929c', 7); }
}
/* cabo/umbilical do mergulhador */
function umbilical(a, b) { c.beginPath(); c.moveTo(...a); c.bezierCurveTo(a[0] - 60, a[1] + 340, b[0] - 240, b[1] - 260, b[0], b[1]); c.lineWidth = 20; c.strokeStyle = ESC; c.stroke(); c.lineWidth = 9; c.strokeStyle = '#f2c230'; c.stroke(); }
/* gente simples do barco (origem nos pés) */
function tripulante(x, y, s, roupa, o = {}) { com(x, y, s, 0, () => { membro([[-30, -130], [-34, -14]], '#2f3340', 40); membro([[30, -130], [34, -14]], '#2f3340', 40); ret(-66, -290, 132, 170, 30, roupa, 8); membro([[-58, -260], [-92, -160]], roupa, 32); membro(o.aponta ? [[58, -260], [150, -300]] : [[58, -260], [92, -160]], roupa, 32); circ(0, -360, 74, o.pele || C.pele, 8); c.beginPath(); c.arc(0, -368, 78, Math.PI, 0); c.closePath(); pinta(o.capacete || '#f1f3f5', 7); for (const ox of [-26, 26]) { circ(ox, -358, 14, '#fff', 5); circ(ox + 6, -358, 7, ESC, 0); } if (o.boca === 'aberta') elip(4, -316, 14, 17, '#3a1414', 6); else linha([[-16, -318], [20, -318]], ESC, 7); }); }
function boneco(x, y, s, cor) { circ(x, y - 34 * s, 13 * s, cor, 4); ret(x - 15 * s, y - 20 * s, 30 * s, 46 * s, 12 * s, cor, 4); }
/* cômodo do casco: retângulo escuro com cano, porta e beliche; alagado */
function comodo(x, y, w, h, t, luz) { ret(x, y, w, h, 16, '#0f3a46', 10); ret(x + 24, y + h - 120, w * 0.45, 34, 8, '#2c4650', 6); ret(x + w - 130, y + h - 230, 90, 220, 10, '#1f333d', 7); circ(x + w - 62, y + h - 120, 10, '#8c939e', 4); linha([[x + 20, y + 46], [x + w - 20, y + 46]], '#4a6670', 18); for (const [a, b, r] of [[0.3, 0.4, 0.5], [0.62, 0.62, -0.7]]) com(x + w * a, y + h * b + Math.sin(t * 1.5 + a * 9) * 10, 1, r, () => ret(-44, -28, 88, 56, 6, '#d9d5c4', 6)); if (luz) lampada(x + w * luz, y + h * 0.45, 260, 0.35); }
function breu(a) { c.fillStyle = `rgba(3,8,14,${a})`; c.fillRect(-200, -200, 1480, 2320); }
/* mão vista pela câmera: dedos para baixo, antebraço vindo de cima. origem na palma */
function mao(x, y, s, fecha = 0, rot = 0) { com(x, y, s, rot, () => { membro([[10, -620], [0, -90]], '#8a5a3c', 120); elip(0, 0, 112, 122, '#8a5a3c', 10); membro([[-96, -30], [-178, 40 - fecha * 30], [-190 + fecha * 70, 112 - fecha * 40]], '#8a5a3c', 46); for (let i = 0; i < 4; i++) { const x0 = -78 + i * 52; membro([[x0, 76], [x0 + (i - 1.5) * 16 * (1 - fecha), 168 - fecha * 40], [x0 + (i - 1.5) * 22 * (1 - fecha) - fecha * 20, 238 - fecha * 130]], '#8a5a3c', 40); } linha([[-40, -10], [50, 10]], '#6d4530', 9); }); }
/* monitor da câmera do capacete. f desenha dentro (recortado), origem no canto */
function monitor(x, y, w, h, t, f) { ret(x - 22, y - 22, w + 44, h + 44, 26, '#1d222c', 10); c.save(); c.beginPath(); c.roundRect(x, y, w, h, 12); c.clip(); const g = c.createRadialGradient(x + w / 2, y + h * 0.55, 30, x + w / 2, y + h / 2, h * 0.75); g.addColorStop(0, '#4f8a7c'); g.addColorStop(1, '#0d2b2a'); c.fillStyle = g; c.fillRect(x, y, w, h); if (f) f(); particulas(t, 90, 0.4); for (let yy = y; yy < y + h; yy += 9) { c.fillStyle = 'rgba(0,0,0,0.10)'; c.fillRect(x, yy, w, 3); } c.restore(); const k = w / 800; ret(x + 26 * k, y + 26 * k, 190 * k, 64 * k, 12 * k, '#e0412b', 4); if (t % 1 < 0.6) circ(x + 56 * k, y + 58 * k, 11 * k, '#fff', 0); txt('AO VIVO', x + 138 * k, y + 60 * k, 30 * k, '#fff', 0); txt('CÂMERA DO CAPACETE · 28/05/2013', x + w / 2, y + h - 30 * k, 28 * k, '#e8fbf4', 0.2); }
/* sala do barco: monitor na parede e três pessoas olhando */
function sala(t, f, o = {}) { fundo('#3a4250', '#232935'); ret(-200, 1270, 1480, 900, 0, '#4a3f33', 8); monitor(105, 420, 800, 560, t, f); tripulante(200, 1330, 0.74, '#26466e', { capacete: '#26466e', ...o }); tripulante(505, 1340, 0.76, CREME, { ...o, aponta: o.aponta }); tripulante(810, 1330, 0.74, '#d86b2c', o); }
function corteMar(t) { fundo('#b9c6cc', '#e6e9e6'); mar(640, t); }
function titulo(partes, vis, tam = 92, y = 292) { if (vis > 0) G.titulo(c, 1080, 1920, partes, vis, y / 1920, tam); }
function zoom(k, a, b, cx = 505, cy = 1000) { const z = lerp(a, b, ease(k)); c.translate(cx, cy); c.scale(z, z); c.translate(-cx, -cy); }
function fundoMar(t, chao = 1150, a = '#12606a', b = '#072c36') { fundo(a, b); particulas(t, 60, 0.25); leito(chao); for (const x of [90, 130, 930, 985]) alga(x, chao + 30, 130, t); }
function prof(m) { ret(715, 370, 270, 90, 16, 'rgba(8,16,30,0.85)', 5); txt(`PROF. ${m} M`, 850, 417, 38, '#9be6e8', 0); }

/* ---------- planos ---------- */
function planos() {
  return [
    /* 1 gancho */
    [0, (u, k, t) => { c.save(); zoom(k, 1.0, 1.08); fundoMar(t, 1180); destroco(505, 1190, 1.15); const d = seg(k, 0, 1); com(lerp(150, 330, d), lerp(470, 600, d), 0.5, 0.55, () => mergulhador(t)); facho(430, 660, 0.9, 520, 0.22, 0.28); bolhas(505, 800, t, 10, 420, 160); c.restore();
      G.pilula(c, 1080, 1920, ['UMA HISTÓRIA REAL', 'NIGÉRIA'], 1, 0, 0.133); titulo([['12 HOMENS'], ['AFUNDARAM', '#ff5a4a']], seg(t, 0.25, 0.5), 76, 390); }],
    [ini(2), (u, k, t) => { fundoMar(t, 1180, '#1a7078', '#0a3440'); destroco(505, 1190, 1.0); for (const [x0, y0, x1, y1, f] of [[-160, 420, 280, 720, 0], [1240, 380, 730, 690, 1]]) { const d = ease(u / 2.4); const x = lerp(x0, x1, d), y = lerp(y0, y1, d); com(x, y, 0.55, 0.45, () => mergulhador(t + f), f ? -1 : 1); facho(x + (f ? -110 : 110), y + 40, f ? Math.PI - 0.8 : 0.8, 420, 0.22, 0.22); }
      titulo([['60 HORAS', C.destaque], ['DEPOIS']], seg(u, 0, 0.25), 88); }],
    [ini(3), (u, k, t) => { fundo('#0b3a44', '#04161d'); c.save(); zoom(k, 1.0, 1.1); destroco(505, 1260, 1.45); breu(0.55); facho(-40, 560, 0.55, 1200, 0.2, 0.38); particulas(t, 80, 0.35); c.restore(); txt('?', 505, 700, 300 + Math.sin(t * 5) * 12, C.destaque);
      titulo([['O QUE ELES'], ['ACHARAM...', C.destaque]], seg(u, 0, 0.3), 80); }],
    /* 4-5 o naufrágio */
    [ini(4), (u, k, t) => { ceu(); c.save(); zoom(k, 1.0, 1.06, 505, 1000); ret(-200, 990, 520, 90, 20, '#2b3340', 9); for (const x of [-20, 90, 200]) circ(x, 985, 42, '#2b3340', 8); com(680, 1040 + Math.sin(t * 2) * 8, 0.8, Math.sin(t * 1.6) * 0.04, () => rebocador()); linha([[320, 1040], [450, 1025]], '#d9d5c4', 8); mar(1070, t); c.restore();
      titulo([['NIGÉRIA', C.destaque], ['· 2013']], seg(u, 0, 0.2), 92); }],
    [ini(5), (u, k, t) => { ceu(); com(600, 1040 + Math.sin(t * 2.5) * 14, 1.05, Math.sin(t * 2) * 0.07, () => rebocador(true)); mar(1070, t);
      G.pilula(c, 1080, 1920, ['26 DE MAIO DE 2013', '4H50'], seg(u, 0, 0.25), 0, 0.133); relogio(c, t); }],
    [pal('uma', 5) - 0.1, (u, k, t) => { ceu(); const d = ease(u / (fim(5) - pal('uma', 5) + 0.1)); const onda = lerp(-400, 640, d); com(560, 1040 - 90 * Math.sin(d * 2), 1.05, -Math.pow(d, 2) * 2.2, () => rebocador(d < 0.55)); c.beginPath(); c.moveTo(-200, 1100); c.quadraticCurveTo(onda - 240, 1060, onda, 640); c.quadraticCurveTo(onda + 190, 620, onda + 170, 780); c.quadraticCurveTo(onda + 60, 720, onda + 80, 900); c.quadraticCurveTo(onda + 180, 1060, onda + 420, 1100); c.closePath(); pinta('#2aa3a3', 10); mar(1075, t); titulo([['ONDA'], ['ENORME', '#8fe3ee']], seg(u, 0.1, 0.35), 100); }],
    [ini(6), (u, k, t) => { fundo('#123a48', '#0a2330'); const nivel = lerp(1330, 560, ease(k * 1.1)); ret(105, 440, 800, 920, 30, '#3b4a57', 14); for (const y of [520, 560]) linha([[140, y], [870, y]], '#5d707f', 22); ret(650, 830, 190, 500, 14, '#6b5236', 9); circ(690, 1090, 16, '#d9d5c4', 6);
      tripulante(360, 1340 - Math.max(0, 1150 - nivel) * 0.25, 1.35, CREME, { boca: 'aberta', capacete: '#2a1d16' }); c.save(); c.beginPath(); c.rect(112, 447, 786, 906); c.clip(); poli([[60, nivel], [300, nivel - 40], [560, nivel + 30], [960, nivel - 30], [960, 1500], [60, 1500]], 'rgba(36,150,165,0.82)', 8); for (let i = 0; i < 3; i++) linha([[112, 660 + i * 190], [320 + Math.sin(t * 9 + i) * 40, 720 + i * 190]], 'rgba(205,243,238,0.9)', 34 - i * 6); bolhas(360, 1300, t * 2, 14, 600, 220); c.restore();
      titulo([['SEM TEMPO', '#ff5a4a'], ['DE FUGIR']], seg(u, 0.2, 0.45), 80); }],
    /* 7 afunda */
    [ini(7), (u, k, t) => { const d = ease(k * 1.08); fundo('#1f8a92', '#072c36'); particulas(t, 60, 0.3); mar(-200, t, 'rgba(0,0,0,0)'); const chao = 1230; leito(chao); for (let m = 0; m <= 30; m += 10) { const y = 520 + m * 22.5; linha([[90, y], [160, y]], '#cdf3ee', 8); txt(`${m} M`, 230, y, 40); }
      com(600, lerp(480, chao - 252, d), 0.9, lerp(2.5, Math.PI, d), () => rebocador()); bolhas(600, lerp(500, 900, d), t * 1.6, 18, 420, 180); titulo([['DE CABEÇA'], ['PARA BAIXO', C.destaque]], seg(u, 0.3, 0.55), 80); }],
    [ini(8), (u, k, t) => { fundoMar(t, 1230, '#0e4c56', '#04202a'); destroco(505, 1240, 0.95); const some = pal('nenhum', 8); for (let i = 0; i < 12; i++) boneco(215 + (i % 6) * 116, 530 + Math.floor(i / 6) * 120, 1.5, t > some + i * 0.07 ? '#e0412b' : '#f4f1e8');
      if (t < some) titulo([['12', C.destaque], ['A BORDO']], seg(u, 0, 0.25), 96); else titulo([['NINGUÉM', '#ff5a4a'], ['SAIU']], seg(t, some, some + 0.25), 96); }],
    /* 9-11 o resgate */
    [ini(9), (u, k, t) => { corteMar(t); navio(lerp(-420, 505, ease(u / 1.8)), 650 + Math.sin(t * 2) * 6); const d = seg(k, 0.55, 1); if (d > 0) com(505, lerp(700, 1150, d), 0.45, Math.PI / 2, () => mergulhador(t)); bolhas(505, 1200, t, 8, 420);
      titulo([['2 DIAS DEPOIS', C.destaque]], seg(u, 0, 0.25), 88); }],
    [ini(10), (u, k, t) => { fundoMar(t, 1200); destroco(505, 1210, 1.05); com(330, 560 + Math.sin(t * 2) * 12, 0.75, 0.6, () => mergulhador(t)); facho(440, 660, 0.85, 520, 0.22, 0.25); umbilical([230, -40], [300, 520]); G.carimbo(c, 1080, 1920, ['RESGATAR', 'OS CORPOS'], seg(t, pal('trazer', 10) - 0.15, pal('trazer', 10) + 0.25), 0.38); }],
    [ini(11), (u, k, t) => { c.save(); zoom(k, 1.0, 1.06); sala(t, () => { com(505, 800, 0.9, 0, () => { mao(0, 0, 0.01); }); facho(505, 1100, -Math.PI / 2, 620, 0.35, 0.3); linha([[505, 420], [500, 760]], '#f2c230', 8); circ(505, 790, 46, '#8b929c', 8); }); c.restore(); titulo([['AO VIVO', '#ff5a4a'], ['NA TELA']], seg(u, 0, 0.25), 92); }],
    [pal('por', 11) - 0.1, (u, k, t) => { fundoMar(t, 1300); com(430, 850 + Math.sin(t * 2) * 14, 1.55, 0.12, () => mergulhador(t)); umbilical([-100, 100], [240, 780]); facho(760, 790, 0.18, 620, 0.25, 0.34); bolhas(700, 700, t, 10, 420, 70); G.rotulo(c, 1080, 1920, 'CÂMERA', [748, 672], [640, 440], J(t, pal('por', 11) + 0.2, fim(11) + 1, 0.3)); }],
    [ini(12), (u, k, t) => { fundo('#2c6b62', '#0a241f'); const y = lerp(330, 1000, ease(k)); umbilical([150, -80], [430, y - 60]); com(505, y, 0.85, Math.PI / 2 - 0.15, () => mergulhador(t)); facho(500, y + 180, Math.PI / 2, 420, 0.3, 0.25); particulas(t * 2, 220, 0.45); c.fillStyle = 'rgba(60,110,90,0.28)'; c.fillRect(0, 0, 1080, 1920); prof(Math.round(lerp(12, 30, ease(k)))); titulo([['TURVA.', '#8fe3c8'], ['FRIA.', '#8fd4ff']], seg(t, pal('turva', 12) - 0.2, pal('turva', 12) + 0.1), 110); }],
    [ini(13), (u, k, t) => { fundo('#2c6b62', '#0a241f'); ret(150, 460, 710, 820, 340, '#f2c230', 14); ret(215, 560, 580, 500, 220, '#12322d', 12); c.save(); c.beginPath(); c.roundRect(215, 560, 580, 500, 220); c.clip(); particulas(t * 2, 260, 0.6); c.fillStyle = 'rgba(80,130,105,0.35)'; c.fillRect(0, 0, 1080, 1920); c.restore();
      for (const x of [390, 610]) { elip(x, 810, 62, 46, '#fff', 8); circ(x + Math.sin(t * 2.4) * 22, 812, 22, ESC, 0); linha([[x - 66, 728], [x + 66, 744 + (x > 500 ? -30 : 0)]], ESC, 14); } ret(440, 420, 130, 70, 20, C.lanterna, 8); titulo([['QUASE SEM'], ['VISÃO', C.destaque]], seg(u, 0.1, 0.35), 90); }],
    [ini(14), (u, k, t) => { fundo('#0d4650', '#051d26'); particulas(t, 70, 0.3); c.save(); zoom(k, 1.1, 1.0); leito(1190); destroco(590, 1200, 1.1); c.restore(); const d = ease(k); com(lerp(100, 250, d), lerp(460, 640, d), 0.55, 0.6, () => mergulhador(t)); facho(lerp(190, 340, d), lerp(540, 720, d), 0.7, 560, 0.24, 0.3); prof(30); }],
    [ini(15), (u, k, t) => { fundo('#08333d', '#041a22'); ret(70, 450, 880, 880, 30, VERM, 14); for (const [i, j] of [[0, 0], [1, 0], [0, 1], [1, 1]]) comodo(100 + i * 420, 480 + j * 420, 400, 400, t); breu(0.35);
      const pts = [[-100, 700], [300, 700], [720, 700], [720, 1110], [330, 1110]]; const n = cl(k * 1.05) * (pts.length - 1), i = Math.min(pts.length - 2, Math.floor(n)), f = n - i; const x = lerp(pts[i][0], pts[i + 1][0], f), y = lerp(pts[i][1], pts[i + 1][1], f); const dir = pts[i + 1][0] < pts[i][0] ? -1 : 1; linha([...pts.slice(0, i + 1), [x, y]], '#f2c230', 9); com(x, y, 0.45, 0, () => mergulhador(t), dir); facho(x + 110 * dir, y - 40, dir > 0 ? 0 : Math.PI, 340, 0.3, 0.3); titulo([['CÔMODO POR CÔMODO']], seg(u, 0.2, 0.45), 66); }],
    [ini(16), (u, k, t) => { fundo('#0c414e', '#05222c'); comodo(105, 460, 800, 860, t, 0.55); com(300 + u * 60, 740, 0.7, 0.2, () => mergulhador(t)); facho(440 + u * 60, 730, 0.35, 460, 0.3, 0.3); bolhas(320, 700, t, 9, 240, 70); titulo([['ALAGADO.', '#8fe3ee']], seg(u, 0.2, 0.4), 120); }],
    [ini(17), (u, k, t) => { fundo('#07222a', '#020a0f'); comodo(105, 460, 800, 860, t); breu(lerp(0.55, 0.85, k)); const a = 0.3 + Math.sin(u * 2) * 0.5; facho(160, 800, a, 760, 0.16, 0.42); titulo([['ESCURO.', C.destaque]], seg(u, 0.1, 0.3), 130); }],
    /* 18-19 os corpos (sem mostrar ninguém) */
    [ini(18), (u, k, t) => { fundo('#06262f', '#020d12'); comodo(105, 420, 800, 440, t); comodo(105, 900, 800, 440, t); breu(0.6); com(lerp(180, 520, ease(k)), 640, 0.55, 0.1, () => mergulhador(t)); facho(lerp(320, 660, ease(k)), 630, 0.5, 520, 0.24, 0.34); titulo([['A TRIPULAÇÃO']], seg(u, 0, 0.3), 88); }],
    [ini(19), (u, k, t) => { fundo('#06262f', '#020d12'); const t2 = pal('depois', 19), t3 = (PAL.find(p => p.a > t2 + 0.3 && p.w.toLowerCase().startsWith('depois')) || { a: t2 + 1.1 }).a; const n = t >= t3 ? 3 : t >= t2 ? 2 : 1;
      [[300, 620], [720, 830], [380, 1120]].forEach(([x, y], i) => { if (i >= n) return; const a = [ini(19), t2, t3][i]; const v = seg(t, a, a + 0.25); lampada(x, y, 300, 0.35 * v); circ(x, y, 118 * (0.6 + 0.4 * v), '#e0412b', 12); txt(String(i + 1), x, y + 6, 140, '#fff', 0.12); });
      titulo([['CORPO'], [String(n), '#ff5a4a']], 1, 120); }],
    /* 20-26 a mão */
    [ini(20), (u, k, t) => { fundo('#06262f', '#020d12'); ret(560, 470, 420, 850, 20, '#0f3a46', 12); ret(610, 560, 300, 760, 14, '#020a0d', 10); const d = ease(u / 3.2); com(lerp(130, 520, d), 880 + Math.sin(t * 2) * 10, 0.8, 0.05, () => mergulhador(t)); facho(lerp(320, 710, d), 850, 0.05, 560, 0.3, 0.34); bolhas(lerp(250, 640, d), 780, t, 8, 300, 60); titulo([['BREU', '#8fd4ff'], ['TOTAL']], seg(u, 0.4, 0.65), 100); }],
    [pal('na', 20) - 0.1, (u, k, t) => { c.save(); zoom(k, 1.0, 1.14, 505, 700); sala(t, () => { const v = seg(k, 0.25, 0.8); c.globalAlpha = v * 0.85; mao(560, lerp(470, 620, v), 0.75, 0, 0.1); c.globalAlpha = 1; }); c.restore(); }],
    [ini(21), (u, k, t) => { fundo('#1d222c', '#0d1016'); c.save(); zoom(k, 1.0, 1.1, 505, 850); monitor(65, 400, 880, 960, t, () => mao(505, 860 + Math.sin(t * 1.5) * 8, 1.25)); c.restore(); titulo([['UMA MÃO', C.destaque]], seg(u, 0, 0.2), 110); }],
    [ini(22), (u, k, t) => { c.save(); zoom(k, 1.02, 1.1, 505, 1000); sala(t, () => mao(505, 660, 0.72), { boca: 'neutra' }); c.restore(); }],
    [ini(23), (u, k, t) => { fundo('#1d222c', '#0d1016'); monitor(65, 400, 880, 960, t, () => mao(505, 860 + Math.sin(t * 1.5) * 8, 1.25 + 0.05 * k)); titulo([['OUTRO'], ['CORPO?', '#ff5a4a']], seg(u, 0, 0.2), 110); }],
    [ini(24), (u, k, t) => { const me = pal('mexer', 24) - 0.1; const f = t > me ? 0.55 + 0.45 * Math.sin((t - me) * 11) : 0; const susto = t > me ? Math.sin((t - me) * 60) * 14 * Math.max(0, 1 - (t - me) * 2) : 0; fundo('#1d222c', '#0d1016'); c.save(); c.translate(susto, 0); zoom(cl((t - me) / 0.5), 1.0, 1.08, 505, 850); monitor(65, 400, 880, 960, t, () => mao(505, 860, 1.3, cl(f), Math.sin(Math.max(0, t - me) * 7) * 0.12)); c.restore(); titulo([['SE MEXEU', C.destaque]], seg(t, me, me + 0.2), 120); }],
    [ini(25), (u, k, t) => { c.save(); zoom(k, 1.05, 1.16, 505, 800); sala(t, () => mao(505, 640, 0.8, 0.4 + 0.4 * Math.sin(t * 8)), { boca: 'aberta', aponta: true }); c.restore(); titulo([['QUEM'], ['ERA?', C.destaque]], seg(u, 0, 0.2), 130); }],
    [ini(26), (u, k, t) => { fundo('#1d222c', '#0d1016'); monitor(65, 400, 880, 960, t, () => mao(505, 860, 1.3, 0.35 + 0.35 * Math.sin(t * 5))); breu(0.6 * seg(u, 0, 0.5)); titulo([['QUEM'], ['ERA?', C.destaque]], 1, 110); const v = seg(u, 0.15, 0.45); if (v > 0) { c.globalAlpha = v; txt('SEGUE O PERFIL', 505, 760, 92); txt('PRA NÃO PERDER', 505, 880, 80); txt('O PRÓXIMO', 505, 1000, 110, C.destaque); c.globalAlpha = 1; } }],
  ];
}
function relogio(ctx, t) { G.relogio(ctx, 1080, 1920, '4:50', J(t, ini(5) + 0.1, pal('uma', 5), 0.25), 4.83 + (t - ini(5)) * 0.08, '#ffffff', 0.27); }

let PLANOS = null;
function quadro(t) {
  c.setTransform(W / 1080, 0, 0, H / 1920, 0, 0); c.globalAlpha = 1; c.fillStyle = '#000'; c.fillRect(0, 0, 1080, 1920);
  let i = 0; while (i < PLANOS.length - 1 && t >= PLANOS[i + 1][0]) i++;
  const [a, f] = PLANOS[i], b = i < PLANOS.length - 1 ? PLANOS[i + 1][0] : DUR;
  c.save(); f(t - a, cl((t - a) / (b - a)), t); c.restore();
  c.setTransform(1, 0, 0, 1, 0, 0); desenharLegenda(c, W, H, blocos, t, LEGENDA);
  return tela.toDataURL('image/jpeg', 0.92);
}
for (const f of FONTES) await carregarFonte(f.nome, f.url, f.peso);
const TXT = await (await fetch('../narracao/palavras.txt')).text();
PAL = TXT.split(';').map(x => { const [w, a] = x.split('|'); return { w: w.replace(/["“”'.,:]/g, ''), a: +a }; });
blocos = blocosDeLegenda(TXT, DUR, { ...LEGENDA });
PLANOS = planos();
window.planos = PLANOS.map(p => p[0]);
window.frame = quadro;
window.READY = true;

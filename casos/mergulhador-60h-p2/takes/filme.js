/* Caso mergulhador-60h, parte 2 (Harrison Okene, rebocador Jascon 4). Cada frase da narração é um ou mais planos em tela cheia
   (canvas 2D, 1080x1920). Os cortes caem nos tempos da voz (narracao/encaixe.json). Desenho próprio. */
import { blocosDeLegenda, desenharLegenda, carregarFonte } from '../../../nucleo/legenda.js';
import * as G from '../../pescador-cenote/graficos.js';
import { LEGENDA as LEG0, FONTES, C } from '../../pescador-cenote/estilo.js';

const LEGENDA = { ...LEG0, destaques: { vivo: C.destaque, sessenta: C.destaque, breu: C.destaque, ar: C.destaque, luz: C.destaque, mão: C.destaque, sino: C.destaque, matado: '#ff5a4a', verdade: C.destaque, só: '#ff5a4a', nunca: '#ff5a4a', profissional: C.destaque, diploma: C.destaque, doze: C.destaque } };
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

/* Harrison: origem nos pés, ~ 420. o: roupa (senão, de bermuda), olhar, boca, braco (0..1 levanta o direito), fechado, capacete */
const PEL = '#8a5a3c';
function homem(x, y, s, o = {}) { com(x, y, s, o.rot || 0, () => { membro([[-30, -150], [-36, -12]], o.calca || PEL, 40); membro([[30, -150], [36, -12]], o.calca || PEL, 40); ret(-70, -168, 140, 66, 18, o.calca || '#e9e4d6', 7); ret(-68, -300, 136, 150, 40, o.roupa || PEL, 8);
  const b = o.braco || 0; membro([[-60, -268], [-108, -175 - b * 150]], o.roupa || PEL, 32); membro([[60, -268], [108 + b * 40, -175 - b * 190]], o.roupa || PEL, 32);
  circ(0, -376, 82, PEL, 8); c.beginPath(); c.arc(0, -384, 83, Math.PI * 1.04, Math.PI * 1.96); c.quadraticCurveTo(0, -428, -82, -395); c.closePath(); pinta('#17110d', 7);
  for (const ox of [-28, 28]) { if (o.fechado) linha([[ox - 16, -376], [ox, -368], [ox + 16, -376]], ESC, 7); else { circ(ox, -374, 18, '#fff', 5); circ(ox + (o.olhar || [0, 0])[0] * 8, -374 + (o.olhar || [0, 0])[1] * 8, 9, ESC, 0); } }
  if (o.boca === 'aberta') elip(0, -326, 16, 20, '#3a1414', 6); else if (o.boca === 'sorri') { c.beginPath(); c.arc(0, -346, 30, 0.2 * Math.PI, 0.8 * Math.PI); c.lineWidth = 8; c.strokeStyle = ESC; c.stroke(); } else linha([[-18, -328], [20, -328]], ESC, 7);
  if (o.capacete) { circ(0, -376, 118, 'rgba(242,194,48,0)', 34); circ(0, -376, 118, null, 8); c.beginPath(); c.arc(0, -376, 118, 0, 7); c.lineWidth = 22; c.strokeStyle = '#f2c230'; c.stroke(); } }); }
function dozeHomens(y, vivo, cor = '#e0412b', s = 1.5) { for (let i = 0; i < 12; i++) boneco(215 + (i % 6) * 116, y + Math.floor(i / 6) * 120, s, i === 8 ? vivo : cor); }
/* água dentro do cômodo (recortada) */
function aguaDentro(nivel, t) { c.save(); c.beginPath(); c.rect(105, 460, 800, 860); c.clip(); const p = []; for (let x = 60; x <= 960; x += 60) p.push([x, nivel + Math.sin(x * 0.03 + t * 3) * 12]); poli([...p, [960, 1500], [60, 1500]], 'rgba(36,150,165,0.78)', 7); c.restore(); }
/* cômodo de cabeça para baixo: privada e pia no teto */
function comodoVirado(t) { fundo('#07222a', '#020a0f'); ret(105, 460, 800, 860, 16, '#12404c', 12); ret(150, 460, 170, 110, 20, '#e6eef0', 8); ret(190, 565, 90, 60, 20, '#e6eef0', 7); elip(760, 520, 110, 48, '#e6eef0', 8); linha([[760, 470], [760, 520]], '#8c939e', 20); ret(640, 1000, 200, 320, 10, '#6b5236', 9); linha([[125, 1240], [885, 1240]], '#4a6670', 18); }
function sino(x, y, s = 1) { com(x, y, s, 0, () => { linha([[0, -200], [0, -1400]], '#cdd5dc', 12); c.beginPath(); c.moveTo(-150, 190); c.lineTo(-150, -40); c.arc(0, -40, 150, Math.PI, 0); c.lineTo(150, 190); c.closePath(); pinta('#f2c230', 11); circ(0, -40, 66, '#a8e6f0', 10); for (const ox of [-95, 0, 95]) circ(ox, 120, 16, '#e0412b', 6); ret(-170, 185, 340, 36, 12, '#2a2f38', 8); }); }
function camara(x, y, s, t, dentro) { com(x, y, s, 0, () => { ret(-330, -160, 660, 320, 150, CREME, 11); for (const ox of [-190, 190]) linha([[ox, -158], [ox, 158]], '#8c939e', 16); circ(0, 0, 100, '#a8e6f0', 12); if (dentro) { circ(0, 14, 66, PEL, 7); for (const ox of [-22, 22]) linha([[ox - 14, 8], [ox, 16], [ox + 14, 8]], ESC, 6); } ret(-260, 160, 70, 70, 8, '#8c939e', 8); ret(190, 160, 70, 70, 8, '#8c939e', 8); circ(290, -60, 16, t % 1 < 0.5 ? '#e0412b' : '#7d2b24', 6); }); }
function conves(t) { corteMar(t); mar(1060, t); ret(-200, 1010, 1480, 90, 0, '#26466e', 9); ret(-200, 990, 1480, 30, 0, CREME, 8); }
function praia(t) { fundo('#8fcbdc', '#fbe6c4'); mar(900, t, '#38b9c0'); ret(-200, 1100, 1480, 1100, 0, '#e6d0a0', 9); membro([[880, 1180], [850, 820]], '#6b4a33', 36); for (const a of [-2.6, -1.9, -1.2, -0.5, 0.2]) elip(850 + Math.cos(a) * 110, 800 + Math.sin(a) * 80, 130, 34, '#3f8f4e', 7, a); }

/* ---------- planos ---------- */
function planos() {
  const tag = () => G.pilula(c, 1080, 1920, ['UMA HISTÓRIA REAL', 'NIGÉRIA', 'PARTE 2'], 1, 0, 0.133);
  return [
    [0, (u, k, t) => { fundoMar(t, 1230); destroco(505, 1240, 1.0); dozeHomens(580, '#f4f1e8', '#f4f1e8'); tag(); titulo([['12 HOMENS'], ['AFUNDARAM', '#ff5a4a']], 1, 76, 390); }],
    [ini(2), (u, k, t) => { fundoMar(t, 1230, '#0e4c56', '#04202a'); destroco(505, 1240, 1.0); const v = seg(u, 0.3, 0.8); lampada(447, 690, 220, 0.6 * v); dozeHomens(580, v > 0.5 ? C.destaque : '#6b7a86', '#6b7a86'); titulo([['UM SAIU'], ['VIVO', C.destaque]], seg(u, 0, 0.25), 100); }],
    [ini(3), (u, k, t) => { fundo('#12606a', '#072c36'); particulas(t, 60, 0.3); c.save(); zoom(k, 1.0, 1.08, 505, 1000); circ(505, 830, 380, '#0f3a46', 14); homem(505, 1140, 1.35, { olhar: [0, 0] }); c.restore(); G.cracha(c, 1080, 1920, 'COZINHEIRO DO REBOCADOR', 'HARRISON OKENE', seg(u, 0.1, 0.45), 0.63); }],
    [ini(4), (u, k, t) => { fundoMar(t, 1200); destroco(505, 1210, 1.05); lampada(505, 1000, 300, 0.35 + 0.1 * Math.sin(t * 4)); titulo([['60 HORAS', C.destaque]], seg(u, 0, 0.25), 130, 520); titulo([['30 M DEBAIXO D’ÁGUA']], seg(u, 1.2, 1.5), 66, 660); }],
    [ini(5), (u, k, t) => { ceu(); c.save(); zoom(k, 1.0, 1.07, 505, 1000); com(505, 1040 + Math.sin(t * 2.4) * 12, 1.35, Math.sin(t * 1.9) * 0.05 + (t > pal('quando', 5) ? -seg(t, pal('quando', 5), fim(5)) * 2.4 : 0), () => { rebocador(); ret(-85, -185, 120, 120, 8, '#ffe9a8', 8); homem(-25, -68, 0.26, {}); }); mar(1085, t); c.restore(); G.pilula(c, 1080, 1920, ['60 HORAS ANTES', '4H50'], seg(u, 0, 0.3), 0, 0.133); titulo([['NO BANHEIRO', C.destaque]], J(t, pal('harrison', 5), pal('quando', 5), 0.2), 90); }],
    [ini(6), (u, k, t) => { fundo('#1d3540', '#0a1a22'); ret(230, 500, 550, 820, 10, '#22170f', 10); const a = seg(u, 0.5, 1.2); c.save(); c.translate(250, 520); c.scale(1 - 0.65 * a, 1); ret(0, 0, 510, 780, 8, '#8a6a44', 10); circ(440, 410, 28, '#d9d5c4', 8); c.restore(); homem(700 - 60 * a, 1320, 1.25, { braco: 0.45 + 0.25 * Math.abs(Math.sin(t * 9)), boca: 'aberta', olhar: [-1, 0] }); if (a > 0.1) { c.save(); c.globalAlpha = a; for (let i = 0; i < 4; i++) linha([[250, 700 + i * 140], [460 + Math.sin(t * 9 + i) * 30, 760 + i * 140]], '#cdf3ee', 26); c.restore(); } titulo([['A PORTA', C.destaque]], seg(u, 0, 0.2), 96); }],
    [ini(7), (u, k, t) => { fundo('#04080c', '#000204'); for (const x of [430, 580]) { elip(x, 820, 56, (t % 1.3) < 0.1 ? 5 : 46, '#fff', 0); if ((t % 1.3) >= 0.1) circ(x + Math.sin(t * 3) * 18, 820, 22, '#04080c', 0); } titulo([['BREU', '#8fd4ff']], seg(u, 0, 0.2), 150); }],
    [ini(8), (u, k, t) => { fundo('#123a48', '#0a2330'); ret(105, 460, 800, 860, 16, '#3b4a57', 12); const nivel = lerp(1200, 850, ease(k)); homem(560, 1300, 1.3, { boca: 'aberta', olhar: [-1, -1], braco: 0.3 }); aguaDentro(nivel, t * 2); for (let i = 0; i < 3; i++) linha([[105, 560 + i * 130], [330 + Math.sin(t * 11 + i) * 40, 640 + i * 150], [380, nivel]], 'rgba(205,243,238,0.9)', 36 - i * 7); bolhas(330, 1250, t * 2, 14, 380, 160); }],
    [ini(9), (u, k, t) => { fundo('#12606a', '#04202a'); c.save(); zoom(k, 1.0, 1.1, 505, 700); ret(105, 460, 800, 860, 16, '#164a58', 12); elip(505, 540, 300, 80 + 30 * seg(u, 0, 0.6), '#bfe9ee', 8); homem(505, 1010 - 130 * ease(k), 1.0, { olhar: [0, -1], braco: 0.9, boca: 'aberta' }); aguaDentro(700, t); c.restore(); bolhas(505, 1250, t, 12, 500, 150); }],
    [ini(10), (u, k, t) => { comodoVirado(t); homem(430, 1180, 1.2, { olhar: [0, -0.5], braco: 0.5 }); aguaDentro(880, t); breu(0.3); lampada(505, 680, 520, 0.25); G.rotulo(c, 1080, 1920, 'BOLSÃO DE AR', [600, 800], [650, 650], J(t, ini(10) + 0.3, fim(10) + 1, 0.3)); titulo([['DE CABEÇA PARA BAIXO']], seg(u, 1.6, 1.9), 62); }],
    [ini(11), (u, k, t) => { comodoVirado(t); homem(430, 1180, 1.2, { olhar: [1, -0.5] }); aguaDentro(880, t); breu(0.3); const v = seg(u, 0, 0.6); const y0 = 500, y1 = lerp(500, 880, v); linha([[560, y0], [560, y1]], C.destaque, 14); linha([[525, y0], [595, y0]], C.destaque, 14); linha([[525, y1], [595, y1]], C.destaque, 14); txt('1,20 M', 700, 690, 76, '#fff'); titulo([['O AR', '#8fe3ee']], 1, 100); }],
    [ini(12), (u, k, t) => { comodoVirado(t); homem(330, 1180, 1.1, { olhar: [1, 0.6], boca: t > pal('luz', 12) ? 'aberta' : 'neutra' }); aguaDentro(930, t); const v = seg(t, pal('luz', 12) - 0.3, pal('luz', 12) + 0.3); breu(0.75 - 0.3 * v); if (v > 0) { lampada(830, 1180, 600, 0.75 * v); facho(880, 1210, Math.PI + 0.35, 700, 0.22, 0.3 * v); elip(840, 1190, 46 * v, 34 * v, '#fff6cf', 0); } titulo([['60 HORAS', C.destaque], ['NO ESCURO']], seg(u, 0.3, 0.6), 80); }],
    [ini(13), (u, k, t) => { fundo('#0c414e', '#05222c'); ret(105, 420, 800, 900, 16, '#0f3a46', 12); const d = ease(seg(u, 0.2, 2.6)); com(lerp(1120, 790, d), 960, 1.0, 0.05, () => mergulhador(t, { semBraco: true }), -1); facho(lerp(900, 570, d), 940, Math.PI, 500, 0.25, 0.3); const x = lerp(120, 330, d); membro([[x - 250, 1010], [x, 960], [x + 170, 930]], PEL, 70); circ(x + 195, 925, 48, PEL, 8); for (let i = 0; i < 3; i++) membro([[x + 200, 900 + i * 25], [x + 265, 896 + i * 28]], PEL, 20); if (d > 0.98) { lampada(580, 930, 260, 0.7); membro([[640, 960], [570, 935]], '#8b929c', 46); } bolhas(800, 800, t, 8, 320, 60); titulo([['A MÃO', C.destaque]], J(t, pal('agarrou', 13) - 0.2, fim(13) + 1, 0.2), 120); }],
    [ini(14), (u, k, t) => { fundoMar(t, 1230); destroco(505, 1240, 1.05); for (let m = 0; m <= 30; m += 10) { const y = 480 + m * 14; linha([[90, y], [160, y]], '#cdf3ee', 8); txt(`${m} M`, 230, y, 40); } linha([[620, 480], [620, 860]], '#ff5a4a', 18); poli([[580, 850], [660, 850], [620, 910]], '#ff5a4a', 8); titulo([['NÃO ERA'], ['SIMPLES', '#ff5a4a']], seg(u, 0, 0.25), 96); }],
    [ini(15), (u, k, t) => { fundo('#12606a', '#072c36'); particulas(t, 60, 0.3); leito(1300); sino(720, 800 + Math.sin(t * 1.5) * 8, 0.95); const d = ease(k); const x = lerp(230, 560, d), y = lerp(1250, 1090, d); homem(x, y, 0.75, { capacete: true, rot: 0.55, olhar: [1, -0.4] }); com(x - 150, y - 260 + Math.sin(t * 3) * 10, 0.6, -0.25, () => mergulhador(t)); umbilical([720, 1000], [x + 70, y - 270]); bolhas(x + 90, y - 330, t, 8, 300, 50); if (u < 2.6) titulo([['CAPACETE', C.destaque]], seg(u, 0.2, 0.45), 100); else titulo([['SINO DE MERGULHO', C.destaque]], seg(u, 2.6, 2.85), 76); }],
    [ini(16), (u, k, t) => { fundo('#1f8a92', '#072c36'); particulas(t, 50, 0.3); sino(505, 1090, 0.8); const sobe = 0.5 + 0.5 * Math.sin(t * 2); linha([[860, 900], [860, 540 - 20 * sobe]], '#ff5a4a', 30); poli([[810, 560 - 20 * sobe], [910, 560 - 20 * sobe], [860, 470 - 20 * sobe]], '#ff5a4a', 8); const v = seg(t, pal('subir', 16) - 0.1, pal('subir', 16) + 0.3); if (v > 0) G.carimbo(c, 1080, 1920, ['SUBIR DIRETO', 'MATARIA'], v, 0.33); titulo([['TEMPO DEMAIS LÁ EMBAIXO']], J(t, ini(16), pal('subir', 16) - 0.1, 0.2), 58); }],
    [ini(17), (u, k, t) => { conves(t); camara(505, 760, 1.0, t, true); txt(`${Math.round(60 * ease(k))} H`, 505, 480, 140, C.destaque); titulo([['DESCOMPRESSÃO']], seg(u, 0, 0.25), 80); }],
    [ini(18), (u, k, t) => { conves(t); camara(300, 800, 0.7, t, false); const d = seg(k, 0, 0.6); homem(lerp(420, 660, d), 1010, 1.1, { calca: '#2f3340', roupa: CREME, olhar: [-0.5, 0] }); tripulante(880, 1010, 1.0, '#26466e', { capacete: '#26466e' }); titulo([['A VERDADE', C.destaque]], seg(u, 0.8, 1.1), 100); }],
    [ini(19), (u, k, t) => { fundo('#141c2c', '#05080f'); lampada(447, 790, 260, 0.5); const n = Math.floor(seg(k, 0.05, 0.6) * 12); for (let i = 0; i < 12; i++) boneco(215 + (i % 6) * 116, 680 + Math.floor(i / 6) * 120, 1.5, i === 8 ? C.destaque : i <= n ? '#3a4152' : '#f4f1e8'); titulo([['1', C.destaque], ['DE 12']], seg(u, 0, 0.25), 130); }],
    [ini(20), (u, k, t) => { praia(t); const d = ease(k); homem(lerp(330, 560, d), 1330, 1.25, { calca: '#2f3340', roupa: CREME, olhar: [1, 0] }); titulo([['NUNCA MAIS', '#ff5a4a']], seg(u, 0.5, 0.8), 110); }],
    [ini(21), (u, k, t) => { conves(t); c.save(); zoom(k, 1.0, 1.08, 505, 1000); homem(505, 1010, 1.45, { calca: '#1b1d24', roupa: '#2f5f8f', boca: 'sorri' }); circ(760, 920, 80, '#f2c230', 9); elip(785, 925, 40, 34, '#a8e6f0', 8); c.restore(); G.pilula(c, 1080, 1920, ['DOIS ANOS DEPOIS', '2015'], seg(u, 0, 0.3), 0, 0.133); titulo([['MERGULHADOR', C.destaque]], seg(u, 1.0, 1.3), 90); }],
    [ini(22), (u, k, t) => { praia(t); tripulante(720, 1330, 1.15, '#26466e', { capacete: '#26466e' }); homem(280, 1330, 1.15, { calca: '#1b1d24', roupa: '#2f5f8f', boca: 'sorri', olhar: [1, 0] }); const d = seg(u, 0.8, 2.4); const x = lerp(590, 450, d); membro([[660, 1045], [x + 60, 1010]], '#26466e', 30); com(x, 990, 1, -0.06, () => { ret(-110, -80, 220, 160, 10, '#fff8e6', 8); txt('DIPLOMA', 0, -34, 36, ESC, 0); for (const yy of [6, 30]) linha([[-76, yy], [76, yy]], '#8c939e', 7); circ(66, 52, 18, '#e0412b', 5); }); titulo([['O DIPLOMA', C.destaque]], seg(u, 1.2, 1.5), 100); }],
    [ini(23), (u, k, t) => { fundoMar(t, 1230); destroco(505, 1240, 0.9); breu(0.55 * seg(u, 0, 0.4)); const v = seg(u, 0, 0.3); c.globalAlpha = v; txt('SEGUE O PERFIL', 505, 640, 92); txt('PRA NÃO PERDER', 505, 760, 80); txt('O PRÓXIMO', 505, 880, 110, C.destaque); c.globalAlpha = 1; }],
  ];
}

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

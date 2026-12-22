/* Parte 2 (o resgate), versão 2: cada trecho da narração é um plano desenhado em tela cheia (canvas 2D, 1080x1920),
   com o mesmo traço e as mesmas cores da parte 1. Os cortes caem nos tempos das frases (narracao/encaixe.json). */
import { blocosDeLegenda, desenharLegenda, carregarFonte } from '../../../nucleo/legenda.js';
import * as G from '../../pescador-cenote/graficos.js';
import { LEGENDA, FONTES, C } from '../../pescador-cenote/estilo.js';

const Q = new URLSearchParams(location.search); const W = +(Q.get('w') || 1080), H = +(Q.get('h') || 1920);
const tela = document.createElement('canvas'); tela.width = W; tela.height = H; document.body.appendChild(tela);
const c = tela.getContext('2d');
const TEMPO = await (await fetch('../narracao/tempo.json')).json();
const S = await (await fetch('../narracao/encaixe.json')).json();
const DUR = TEMPO.dur;
let PAL = [], blocos = [];
const ini = n => n === 1 ? 0 : S[n - 1][0] - 0.12;
const fim = n => n === S.length ? DUR : S[n][0] - 0.12;
const pal = (alvo, n) => (PAL.find(p => p.a >= ini(n) - 0.05 && p.w.toLowerCase().startsWith(alvo)) || { a: ini(n) + 1 }).a;
const cl = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const lerp = (a, b, u) => a + (b - a) * u;
const ease = u => { u = cl(u); return u * u * (3 - 2 * u); };
const seg = (t, a, b) => ease((t - a) / (b - a));
const J = G.janela;
const ESC = '#0b0c12';

/* ---------- formas ---------- */
function pinta(cor, lw = 8) { if (cor) { c.fillStyle = cor; c.fill(); } if (lw) { c.lineWidth = lw; c.strokeStyle = ESC; c.lineJoin = 'round'; c.lineCap = 'round'; c.stroke(); } }
function poli(p, cor, lw) { c.beginPath(); p.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); c.closePath(); pinta(cor, lw); }
function ret(x, y, w, h, r, cor, lw) { c.beginPath(); c.roundRect(x, y, w, h, r); pinta(cor, lw); }
function circ(x, y, r, cor, lw) { c.beginPath(); c.arc(x, y, Math.max(0, r), 0, 7); pinta(cor, lw); }
function elip(x, y, rx, ry, cor, lw, rot = 0) { c.beginPath(); c.ellipse(x, y, Math.max(0, rx), Math.max(0, ry), rot, 0, 7); pinta(cor, lw); }
function linha(p, cor, lw) { c.beginPath(); p.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); c.lineWidth = lw; c.strokeStyle = cor; c.lineCap = 'round'; c.lineJoin = 'round'; c.stroke(); }
function membro(p, cor, lw) { linha(p, ESC, lw + 14); linha(p, cor, lw); }
function com(x, y, s, rot, f, flip = 1) { c.save(); c.translate(x, y); c.rotate(rot); c.scale(s * flip, s); f(); c.restore(); }
function txt(s, x, y, fs, cor = '#fff', borda = 0.24) { c.font = `800 ${fs}px Poppins`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round'; c.strokeStyle = ESC; c.lineWidth = fs * borda; c.strokeText(s, x, y); c.fillStyle = cor; c.fillText(s, x, y); }
function fundoCaverna(a = '#2b3452', b = '#151b2e') { const g = c.createLinearGradient(0, 0, 0, 1920); g.addColorStop(0, b); g.addColorStop(0.45, a); g.addColorStop(1, b); c.fillStyle = g; c.fillRect(-60, -60, 1200, 2040); }
function estalactites(y = 0, k = 1, cor = '#5d6172') { [[60, 200], [190, 120], [330, 260], [520, 100], [690, 210], [860, 140], [1010, 250]].forEach(([x, h]) => poli([[x - 70, y - 20], [x + 70, y - 20], [x + 8, y + h * k]], cor, 8)); }
function pedraChao(y, cor = '#7a7a86') { poli([[-60, y + 40], [200, y - 20], [520, y + 25], [820, y - 30], [1140, y + 10], [1140, 1980], [-60, 1980]], cor, 10); }
function agua(y, t, cor = '#1f6f80') { c.beginPath(); c.moveTo(-60, y); for (let x = -60; x <= 1140; x += 60) c.lineTo(x, y + Math.sin(x * 0.02 + t * 2) * 9); c.lineTo(1140, 1980); c.lineTo(-60, 1980); c.closePath(); pinta(cor, 0); linha(Array.from({ length: 21 }, (_, i) => [-60 + i * 60, y + Math.sin((-60 + i * 60) * 0.02 + t * 2) * 9]), '#9be6e8', 8); }
function facho(x, y, ang, L, ab = 0.28, a = 0.2) { c.save(); c.globalCompositeOperation = 'lighter'; c.translate(x, y); c.rotate(ang); for (let k = 0; k < 3; k++) { const h = L * Math.tan(ab * (1 - k * 0.28)); const g = c.createLinearGradient(0, 0, L, 0); g.addColorStop(0, `rgba(255,240,180,${a})`); g.addColorStop(1, 'rgba(255,240,180,0)'); c.fillStyle = g; c.beginPath(); c.moveTo(0, -8); c.lineTo(L, -h); c.lineTo(L, h); c.lineTo(0, 8); c.fill(); } c.restore(); }
function bolhas(x, y, t, n = 10, alt = 500, larg = 90) { for (let i = 0; i < n; i++) { const f = (t * 0.55 + i * 0.173) % 1; const r = 9 + (i % 4) * 6; c.globalAlpha = 1 - f * 0.6; c.beginPath(); c.arc(x + Math.sin(i * 5.1 + t * 2) * larg * (0.3 + f), y - f * alt, r, 0, 7); c.lineWidth = 5; c.strokeStyle = '#e8fbff'; c.stroke(); c.fillStyle = 'rgba(232,251,255,0.18)'; c.fill(); } c.globalAlpha = 1; }
function gota(x, y, r) { c.beginPath(); c.moveTo(x, y - r * 1.8); c.quadraticCurveTo(x + r * 1.2, y, x, y + r); c.quadraticCurveTo(x - r * 1.2, y, x, y - r * 1.8); pinta('#8fe3ee', 5); }

/* ---------- cabeça (raio 100 na origem). quem: 'erasto' | 'gust' | 'riv' | 'pai' | 'mulher' | 'filho' | 'filha' ---------- */
const PELE = { erasto: C.pele, gust: '#e2b08f', riv: C.pelePai, pai: C.pelePai, mulher: C.pelePai, filho: C.pele, filha: C.pele };
function cabeca(quem, o = {}) {
  const k = { aperta: 0, fechado: 0, olhar: [0, 0], boca: 'neutra', mascara: null, ...o }; const pele = PELE[quem];
  if (quem === 'mulher' || quem === 'filha') { c.beginPath(); c.moveTo(-108, 90); c.quadraticCurveTo(-140, -130, 10, -128); c.quadraticCurveTo(140, -115, 108, 90); c.closePath(); pinta('#1c1410', 7); }
  if (quem === 'erasto' && k.capuz) circ(0, 0, 118, C.roupa, 7);
  circ(0, 0, 100, pele, 8);
  if (quem === 'erasto' || quem === 'filho') { c.beginPath(); c.arc(0, -4, 101, Math.PI * 1.06, Math.PI * 1.94); c.quadraticCurveTo(20, -52, -98, -28); c.closePath(); pinta('#241a15', 7); }
  if (quem === 'mulher' || quem === 'filha') { c.beginPath(); c.arc(0, -4, 101, Math.PI * 1.05, Math.PI * 1.95); c.quadraticCurveTo(0, -55, -99, -20); c.closePath(); pinta('#1c1410', 6); }
  /* olhos */
  for (const x of [-34, 36]) {
    const ab = 24 * (1 - 0.72 * k.aperta);
    if (k.fechado) { linha([[x - 22, -6], [x, 6], [x + 22, -6]], ESC, 9); continue; }
    elip(x, 0, 24, ab, '#ffffff', 6); circ(x + k.olhar[0] * 9, k.olhar[1] * 8 * (1 - k.aperta), Math.min(12, ab * 0.75), '#16161d', 0);
    if (k.aperta > 0.2) { linha([[x - 28, -ab - 14 - (x < 0 ? 0 : 12) * k.aperta], [x + 28, -ab - 14 - (x < 0 ? 12 : 0) * k.aperta]], ESC, 9); }
  }
  if (k.boca === 'neutra') linha([[-24, 52], [28, 52]], ESC, 8);
  else if (k.boca === 'sorri') { c.beginPath(); c.arc(2, 30, 40, 0.25 * Math.PI, 0.75 * Math.PI); c.lineWidth = 9; c.strokeStyle = ESC; c.stroke(); }
  else if (k.boca === 'aberta') elip(2, 56, 22, 26, '#3a1414', 7);
  else if (k.boca === 'fala') elip(2, 54, 22, 8 + 14 * Math.abs(Math.sin((k.t || 0) * 11)), '#3a1414', 7);
  else if (k.boca === 'triste') { c.beginPath(); c.arc(2, 78, 32, 1.25 * Math.PI, 1.75 * Math.PI); c.lineWidth = 9; c.strokeStyle = ESC; c.stroke(); }
  if (quem === 'pai') { c.beginPath(); c.ellipse(2, 38, 46, 12, 0, 0, 7); pinta(C.bigode, 0); elip(0, -76, 165, 26, C.chapeu, 7); ret(-78, -160, 156, 84, 34, C.chapeu, 7); ret(-80, -100, 160, 22, 8, C.chapeuFita, 0); }
  if (quem === 'gust') { c.beginPath(); c.moveTo(-86, 36); c.quadraticCurveTo(-60, 140, 6, 138); c.quadraticCurveTo(80, 134, 88, 34); c.quadraticCurveTo(40, 66, 0, 34); c.quadraticCurveTo(-40, 66, -86, 36); pinta('#b98a58', 6); }
  if (quem === 'gust' || quem === 'riv') { c.beginPath(); c.arc(0, -36, 112, Math.PI, 0); c.closePath(); pinta(C.capacete, 8); ret(20, -176, 56, 40, 10, C.lanterna, 6); }
  const masc = k.mascara ?? (quem === 'gust' || quem === 'riv' ? 'testa' : quem === 'erasto' ? 'testa' : null);
  if (masc) { const y = masc === 'testa' ? (quem === 'erasto' ? -72 : -76) : -2; const cor = quem === 'gust' ? C.gustGarrafa : quem === 'riv' ? '#f2c230' : C.faixa;
    c.beginPath(); c.roundRect(-78, y - 34, 156, 68, 24); if (masc === 'testa') pinta(C.vidro, 0); else { c.fillStyle = 'rgba(168,230,240,0.35)'; c.fill(); } c.lineWidth = 14; c.strokeStyle = cor; c.stroke();
    linha([[-60, y + 20], [-30, y - 20]], 'rgba(255,255,255,0.8)', 9); }
  if (k.regulador) { ret(-28, 36, 62, 46, 18, C.valvula, 7); circ(3, 59, 13, '#22252c', 5); }
}
/* pessoa da cintura para cima, de frente (origem no queixo) */
function busto(quem, roupa, o = {}) {
  poli([[-135, 130], [135, 130], [165, 460], [-165, 460]], roupa, 8);
  ret(-60, 90, 120, 60, 20, PELE[quem], 7);
  if (quem === 'erasto' && !o.semFaixa) ret(-100, 150, 36, 300, 12, C.faixa, 0);
  if (quem === 'mulher') poli([[-135, 130], [135, 130], [90, 240], [0, 310], [-90, 240]], '#d9a441', 7);
  com(0, 0, 1, o.inclina || 0, () => cabeca(quem, o));
}
/* pessoa em pé (origem nos pés), altura ~ 520 */
function pessoa(quem, roupa, calca, o = {}) {
  membro([[-38, -200], [-42, -18]], calca, 46); membro([[38, -200], [42, -18]], calca, 46); ret(-78, -30, 74, 32, 14, '#2b1f18', 6); ret(10, -30, 74, 32, 14, '#2b1f18', 6);
  membro([[-78, -350], [-112 - (o.bracoE || 0) * 20, -230 - (o.bracoE || 0) * 150]], roupa, 40); membro([[78, -350], [112 + (o.bracoD || 0) * 20, -230 - (o.bracoD || 0) * 150]], roupa, 40);
  if (quem === 'mulher' || quem === 'filha') poli([[-80, -380], [80, -380], [118, -120], [-118, -120]], roupa, 8); else ret(-86, -385, 172, 200, 34, roupa, 8);
  if (quem === 'erasto') ret(-58, -370, 24, 170, 8, C.faixa, 0);
  com(0, -455, 0.8, 0, () => cabeca(quem, o));
}
/* mergulhador nadando para +x (origem no meio), comprimento ~ 520 */
function nadador(quem, t, o = {}) {
  const [roupa, faixa, nad] = quem === 'gust' ? [C.gustRoupa, C.gustGarrafa, C.gustGarrafa] : quem === 'riv' ? ['#2e5e4e', '#f2c230', '#f2c230'] : [C.roupa, C.faixa, C.nadadeira];
  for (const [i, dy] of [[0, -22], [1, 26]]) { const s = Math.sin(t * 6 + i * Math.PI) * 34; membro([[-130, dy * 0.5], [-215, dy + s * 0.5], [-285, dy + s]], roupa, 44); poli([[-275, dy + s - 16], [-385, dy + s - 56], [-398, dy + s + 46], [-275, dy + s + 16]], nad, 8); }
  if (!o.semCilindro) ret(-110, -105, 210, 66, 30, o.cilindro || '#cdd5dc', 8);
  ret(-150, -55, 300, 112, 50, roupa, 8); ret(-120, -10, 230, 24, 10, faixa, 0);
  com(188, -12, 0.78, 0, () => cabeca(quem, { mascara: 'rosto', regulador: true, capuz: true, ...o }));
  if (!o.semBraco) { membro([[60, 20], [160, 90], [250, 70]], roupa, 36); circ(258, 68, 24, PELE[quem], 6); }
}
/* mão aberta em concha, vista de frente; lado = 1 (direita) ou -1 */
function concha(x, y, lado) {
  com(x, y, 1, 0, () => {
    membro([[250, 420], [120, 190], [70, 90]], C.roupa, 130); membro([[92, 130], [62, 70]], C.pele, 100);
    c.beginPath(); c.moveTo(-6, -40); c.quadraticCurveTo(170, -70, 178, 30); c.quadraticCurveTo(170, 130, 60, 140); c.quadraticCurveTo(-10, 140, -6, 90); c.closePath(); pinta(C.pele, 9);
    for (let i = 0; i < 3; i++) linha([[20 + i * 44, 108 - i * 10], [6 + i * 40, 46 - i * 12]], C.peleSombra, 9);
    membro([[150, -10], [112, -92]], C.pele, 46);
  }, lado);
}
function familia(x, y, s, o = {}) {
  com(x - 250 * s, y, s, 0, () => pessoa('pai', C.camisa, C.calca, { olhar: [1, 0], boca: o.boca || 'neutra' }));
  com(x + 0, y, s, 0, () => pessoa('mulher', '#8e3b5a', '#8e3b5a', { olhar: [-0.5, 0], boca: o.boca || 'neutra' }));
  com(x - 125 * s, y, s * 0.62, 0, () => pessoa('filho', '#3b6ea5', '#3b3f4a', { boca: o.boca || 'neutra' }));
  if (o.filha !== false) com(x + 165 * s, y, s * 0.6, 0, () => pessoa('filha', '#2f8a6b', '#2f8a6b', { boca: o.boca || 'neutra' }));
}
function ceu(amanhecer = 0) { const g = c.createLinearGradient(0, 0, 0, 1300); g.addColorStop(0, C.ceuAlto); g.addColorStop(1, C.ceuBaixo); c.fillStyle = g; c.fillRect(-60, -60, 1200, 2040); poli([[-60, 1040], [200, 900], [430, 1010], [700, 860], [960, 1000], [1140, 920], [1140, 1300], [-60, 1300]], C.morroPerto, 0); }
function arvore(x, y, s) { ret(x - 22 * s, y - 230 * s, 44 * s, 230 * s, 8, C.tronco, 7); circ(x - 60 * s, y - 250 * s, 100 * s, C.copa, 7); circ(x + 70 * s, y - 260 * s, 90 * s, C.copaEscura, 7); circ(x, y - 340 * s, 100 * s, C.copaClara, 7); }
function chao(y) { ret(-60, y, 1200, 46, 0, C.grama, 8); ret(-60, y + 46, 1200, 1000, 0, '#e6d9bb', 8); }
/* parede da gruta com o nicho e a prateleira */
function gruta(t, nichoX = 700) { fundoCaverna(); estalactites(-10, 1); c.beginPath(); c.moveTo(nichoX - 260, 1150); c.quadraticCurveTo(nichoX - 240, 640, nichoX, 610); c.quadraticCurveTo(nichoX + 250, 650, nichoX + 260, 1150); pinta('#0f1322', 9); agua(1330, t); }
function lampada(x, y, r, a = 0.55) { const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, `rgba(255,242,190,${a})`); g.addColorStop(1, 'rgba(255,242,190,0)'); c.save(); c.globalCompositeOperation = 'lighter'; c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2); c.restore(); }
function tituloT(partes, vis, y = 300, tam = 96) { if (vis > 0) G.titulo(c, 1080, 1920, partes, vis, y / 1920, tam); }
function nuvem(x, y, rx, ry, de) { for (const [i, p] of [[0, 0.16], [1, 0.34]]) circ(lerp(de[0], x, p), lerp(de[1], y + ry, p), 16 + i * 14, '#f4f1e8', 6); c.beginPath(); for (let i = 0; i < 14; i++) { const a = i / 14 * Math.PI * 2; c.moveTo(x + Math.cos(a) * rx + 90, y + Math.sin(a) * ry); c.arc(x + Math.cos(a) * rx, y + Math.sin(a) * ry, 90, 0, 7); } c.lineWidth = 14; c.strokeStyle = ESC; c.stroke(); c.fillStyle = '#f4f1e8'; c.fill(); elip(x, y, rx + 20, ry + 20, '#f4f1e8', 0); }
function relogioD(x, y, r, giro) { circ(x, y, r, '#ffffff', 10); for (let k = 0; k < 12; k++) { const a = k / 12 * Math.PI * 2; linha([[x + Math.sin(a) * r * 0.76, y - Math.cos(a) * r * 0.76], [x + Math.sin(a) * r * 0.88, y - Math.cos(a) * r * 0.88]], ESC, 7); } linha([[x, y], [x + Math.sin(giro) * r * 0.66, y - Math.cos(giro) * r * 0.66]], C.destaque, 10); linha([[x, y], [x + Math.sin(giro / 12) * r * 0.45, y - Math.cos(giro / 12) * r * 0.45]], ESC, 14); circ(x, y, 12, ESC, 0); }
function folhinha(x, y, s, dia, riscado) { ret(x, y, s, s, s * 0.14, '#ffffff', 7); ret(x, y, s, s * 0.26, s * 0.1, '#e0412b', 7); txt(String(dia), x + s / 2, y + s * 0.64, s * 0.46, ESC, 0); if (riscado > 0) { linha([[x + s * 0.16, y + s * 0.34], [x + s * (0.16 + 0.68 * riscado), y + s * (0.34 + 0.52 * riscado)]], '#e0412b', s * 0.11); linha([[x + s * 0.84, y + s * 0.34], [x + s * (0.84 - 0.68 * riscado), y + s * (0.34 + 0.52 * riscado)]], '#e0412b', s * 0.11); } }
/* mapa de lado: superfície com a família, poço com água, túnel e câmara seca */
function mapaLado(t, anda, rotulos) {
  c.fillStyle = C.ceuBaixo; c.fillRect(-60, -60, 1200, 720); arvore(960, 640, 0.6);
  ret(-60, 640, 1200, 1400, 0, '#b8a67f', 0); linha([[-60, 640], [1140, 640]], ESC, 12); ret(-60, 640, 1200, 30, 0, C.grama, 0);
  poli([[150, 640], [430, 640], [470, 900], [420, 1130], [190, 1110], [120, 880]], '#2a93a6', 10);
  const tunel = [[390, 1030], [520, 1150], [430, 1270], [590, 1330], [700, 1250], [640, 1120], [760, 1060]];
  linha(tunel, ESC, 104); linha([[520, 1150], [640, 1010], [560, 940]], ESC, 76); linha([[590, 1330], [760, 1360]], ESC, 76); linha(tunel, '#2a93a6', 82); linha([[520, 1150], [640, 1010], [560, 940]], '#2a93a6', 56); linha([[590, 1330], [760, 1360]], '#2a93a6', 56);
  c.beginPath(); c.moveTo(690, 1060); c.quadraticCurveTo(700, 850, 850, 840); c.quadraticCurveTo(1010, 860, 1000, 1070); c.closePath(); pinta('#161c30', 10); ret(690, 1040, 310, 46, 16, '#2a93a6', 7);
  familia(720, 640, 0.3, { filha: true });
  if (anda >= 0) { const p = [[290, 650], [300, 900], ...tunel.slice(0, 3), [640, 1010], [520, 1150], ...tunel.slice(3), [850, 1010]]; const n = (p.length - 1) * cl(anda); const i = Math.floor(n), f = n - i; const q = p[i + 1] ? [lerp(p[i][0], p[i + 1][0], f), lerp(p[i][1], p[i + 1][1], f)] : p[i];
    c.setLineDash([22, 20]); linha([...p.slice(0, i + 1), q], C.destaque, 12); c.setLineDash([]); circ(q[0], q[1], 30 + Math.sin(t * 8) * 4, '#ff4a3d', 8); }
  else { circ(850, 1000, 34 + Math.sin(t * 8) * 5, '#ff4a3d', 8); }
  if (rotulos > 0) { c.globalAlpha = cl(rotulos * 2); G.rotulo(c, 1080, 1920, 'CÂMARA SECA', [850, 930], [800, 740], rotulos); G.rotulo(c, 1080, 1920, 'ÁGUA', [300, 950], [260, 770], rotulos); c.globalAlpha = 1; }
}
function hospital(t) {
  c.fillStyle = '#cfe6e4'; c.fillRect(-60, -60, 1200, 2040); c.fillStyle = '#b9a58a'; c.fillRect(-60, 1270, 1200, 700);
  ret(690, 480, 260, 300, 16, '#eaf6fb'); linha([[820, 480], [820, 780]], ESC, 8); linha([[690, 630], [950, 630]], ESC, 8);
  ret(140, 500, 150, 150, 16, '#ffffff'); c.fillStyle = '#e0412b'; c.fillRect(197, 525, 36, 100); c.fillRect(165, 557, 100, 36);
  ret(190, 760, 16, 520, 6, '#8c939e'); ret(150, 700, 100, 150, 30, '#e8f4ff'); linha([[200, 850], [240, 990], [400, 1040]], ESC, 6);
  ret(250, 1150, 40, 170, 8, '#8c939e'); ret(800, 1150, 40, 170, 8, '#8c939e'); ret(230, 880, 60, 320, 14, '#8c939e'); ret(250, 1080, 620, 100, 30, '#ffffff'); ret(300, 960, 200, 130, 60, '#f4f1e8');
  com(420, 950 + Math.sin(t * 2) * 3, 0.95, 0, () => cabeca('erasto', { fechado: 1, mascara: false }));
  ret(480, 1015, 390, 110, 50, '#4d9bd6'); ret(380, 1055, 190, 46, 23, C.pele);
}

/* ---------- planos: [começo, função(t local, fração 0..1, t)] ---------- */
function planos() {
  const tSim = pal('sim', 1), tEstou = pal('estou', 3), tEra = pal('era', 2);
  const mei = (n, f) => ini(n) + (fim(n) - ini(n)) * f;
  return [
    [0, (u, k, t) => { fundoCaverna('#232c48', '#0f1424'); estalactites(-10, 1.1); c.beginPath(); c.moveTo(640, 1010); c.quadraticCurveTo(650, 780, 790, 770); c.quadraticCurveTo(930, 790, 930, 1010); pinta('#0b0e19', 9);
      pedraChao(1010); agua(1240, t); com(800, 1010, 0.42, 0, () => pessoa('erasto', C.roupa, C.roupa, { aperta: 0.8, mascara: 'testa' })); com(260, 1260, 0.55, -0.5, () => nadador('gust', t * 0.3, { mascara: 'testa', regulador: false })); facho(380, 1150, -0.28, 620, 0.2, 0.3);
      G.pilula(c, 1080, 1920, ['PARTE 2', 'HISTÓRIA REAL'], J(t, 0.02, 2.4, 0.2), 0, 0.135); tituloT([['15 DIAS'], ['NO ESCURO', C.destaque]], J(t, 0.6, 3.0, 0.2), 420, 88); }],
    [Math.min(2.6, tSim - 0.9), (u, k, t) => { const sim = seg(t, tSim - 0.05, tSim + 0.15); gruta(t, 505); facho(-40, 700, 0.12, 1300, 0.34, 0.34);
      com(505, 850, 2.35 + sim * 0.2, 0, () => busto('erasto', C.roupa, { aperta: lerp(0.95, 0.55, seg(u, 0.4, 1.6)), olhar: [-1, 0], boca: t > tSim ? 'aberta' : 'neutra' }));
      lampada(300, 800, 600, 0.22);
      if (t > tSim - 0.05) { for (let i = 0; i < 14; i++) { const a = i / 14 * Math.PI * 2; linha([[505 + Math.cos(a) * 470, 760 + Math.sin(a) * 470], [505 + Math.cos(a) * (560 + 40 * Math.sin(t * 20 + i)), 760 + Math.sin(a) * (560 + 40 * Math.sin(t * 20 + i))]], C.destaque, 14); } txt('"SIM."', 505, 360, 190 * (0.7 + 0.3 * sim), C.destaque, 0.2); } }],
    [ini(2), (u, k, t) => { fundoCaverna('#33405f', '#1a2138'); estalactites(-20, 0.7); agua(1240, t); com(505, 860, 2.2 + k * 0.08, 0, () => busto('gust', C.gustRoupa, { olhar: [1, 0], boca: 'fala', t })); lampada(560, 520, 380, 0.5);
      G.balao(c, 1080, 1920, 'COMO VOCÊ SE CHAMA?', [520, 780], [505, 330], J(t, ini(2), tEra + 0.3, 0.15), 60); }],
    [tEra - 0.1, (u, k, t) => { gruta(t, 505); com(505, 900, 2.0, 0, () => busto('erasto', C.roupa, { aperta: 0.3, olhar: [-1, 0], boca: 'fala', t })); lampada(320, 820, 650, 0.2);
      G.balao(c, 1080, 1920, 'ERASTO.', [520, 800], [600, 440], J(t, tEra, fim(2) + 1, 0.15), 84); G.cracha(c, 1080, 1920, 'PESCADOR SUBMARINO · 31', 'ERASTO VALDEZ', J(t, tEra, fim(2) + 1, 0.25), 0.13); }],
    [ini(3), (u, k, t) => { gruta(t, 700); com(720, 900, 0.95, 0, () => busto('erasto', C.roupa, { aperta: 0.55, olhar: [-1, 0] })); facho(360, 800, 0.1, 620, 0.25, 0.3);
      com(190, 1010, 2.0, 0.06, () => { ret(-150, 90, 300, 400, 90, C.gustRoupa, 8); circ(0, 0, 110, C.gustRoupa, 8); c.beginPath(); c.arc(0, -10, 118, Math.PI * 0.92, Math.PI * 2.08); c.closePath(); pinta(C.capacete, 8); ret(62, -96, 70, 40, 12, C.lanterna, 6); });
      G.balao(c, 1080, 1920, 'HÁ DUAS SEMANAS?', [300, 720], [470, 330], J(t, ini(3), tEstou, 0.15), 64); }],
    [tEstou - 0.1, (u, k, t) => { fundoCaverna('#2b3452', '#151b2e'); com(505, 800, 4.6 + k * 0.2, 0, () => cabeca('erasto', { aperta: 0.35, olhar: [-1, 0], boca: 'fala', t, mascara: false })); lampada(150, 760, 760, 0.3); tituloT([['"ESTOU."', C.destaque]], J(t, tEstou - 0.05, fim(3) + 1, 0.1), 330, 140); }],
    [ini(4), (u, k, t) => { fundoCaverna('#33405f', '#1a2138'); com(300, 1120, 1.35, 0, () => busto('gust', C.gustRoupa, { olhar: [1, 0], boca: 'sorri' }));
      c.save(); c.beginPath(); c.arc(640, 690, 280, 0, 7); c.clip(); ceu(); chao(850); familia(670, 870, 0.52, { boca: 'sorri' }); c.restore(); c.beginPath(); c.arc(640, 690, 280, 0, 7); pinta(null, 14); circ(440, 930, 26, '#ffffff', 7);
      tituloT([['A FAMÍLIA'], ['ESPERA', C.destaque]], J(t, ini(4), fim(4) + 1, 0.15), 300, 92); }],
    [ini(5), (u, k, t) => { fundoCaverna('#2b3452', '#151b2e'); estalactites(-10, 0.9); c.beginPath(); c.moveTo(690, 900); c.quadraticCurveTo(700, 720, 820, 715); c.quadraticCurveTo(940, 730, 940, 900); pinta('#0f1322', 9); pedraChao(900); agua(1150, t);
      com(820, 900, 0.4, 0, () => pessoa('erasto', C.roupa, C.roupa, { olhar: [-1, 0], boca: 'triste' })); const d = seg(k, 0.1, 0.5); com(lerp(520, 300, d), lerp(1140, 1330, d), 0.85, lerp(0.1, 0.9, d), () => nadador('gust', t, { mascara: 'rosto' }), -1); bolhas(350, 1250, t, 10, 320);
      tituloT([['SOZINHO'], ['NÃO DÁ', '#ff5a4a']], J(t, ini(5), mei(5, 0.5), 0.2), 330, 92); }],
    [mei(5, 0.5), (u, k, t) => { fundoCaverna('#1f6f80', '#0e2c40'); poli([[-60, -60], [330, -60], [180, 500], [330, 1000], [150, 1980], [-60, 1980]], '#4c5263', 10); poli([[1140, -60], [760, -60], [930, 520], [770, 1060], [950, 1980], [1140, 1980]], '#4c5263', 10);
      linha([[640, -60], [520, 500], [600, 1000], [480, 1500]], C.cabo, 10); com(520, lerp(560, 1020, ease(k)), 0.95, Math.PI / 2 - 0.15, () => nadador('gust', t, {})); facho(520, lerp(800, 1260, ease(k)), Math.PI / 2, 560, 0.3, 0.3); bolhas(470, 520, t, 12, 520, 120);
      tituloT([['BUSCAR'], ['AJUDA', C.destaque]], J(t, mei(5, 0.5), fim(5) + 1, 0.15), 300, 104); }],
    [ini(6), (u, k, t) => { fundoCaverna('#232c48', '#0d111f'); com(505, 1000, 1.75 + k * 0.15, 0, () => busto('erasto', C.roupa, { olhar: [0, -1], boca: 'neutra' }));
      for (const [x, y, s, f] of [[180, 560, 120, 0], [850, 520, 150, 1], [830, 880, 90, 2], [190, 940, 80, 3]]) txt('?', x, y + Math.sin(t * 4 + f) * 14, s, C.destaque); tituloT([['COMO?', C.destaque]], 1, 310, 160); }],
    [ini(7), (u, k, t) => { mapaLado(t, seg(k, 0.02, 0.92), 0); tituloT([['SEM'], ['SAÍDA', '#ff5a4a']], J(t, ini(7) + 0.2, mei(7, 0.6), 0.2), 330, 110); }],
    [mei(7, 0.62), (u, k, t) => { c.save(); const z = 1.05 + 0.05 * ease(k); c.translate(505, 1000); c.scale(z, z); c.translate(-505, -1000); mapaLado(t, -1, ease(u / 0.5)); c.restore(); }],
    [ini(8), (u, k, t) => { c.fillStyle = '#05070d'; c.fillRect(0, 0, 1080, 1920); const pisca = (t % 1.4) < 0.12; for (const x of [395, 615]) { elip(x, 800, 70, pisca ? 6 : 58, '#ffffff', 0); if (!pisca) circ(x + Math.sin(t * 2.2) * 24, 800, 28, '#05070d', 0); }
      tituloT([['ZERO'], ['LUZ', C.destaque]], seg(u, 0.2, 0.5), 340, 150); }],
    [ini(9), (u, k, t) => { c.fillStyle = C.ceuAlto; c.fillRect(0, 0, 1080, 960); c.fillStyle = '#111a38'; c.fillRect(0, 960, 1080, 960); linha([[0, 960], [1080, 960]], ESC, 16);
      circ(350, 640, 150, '#ffd34d', 10); for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2 + t * 0.5; linha([[350 + Math.cos(a) * 190, 640 + Math.sin(a) * 190], [350 + Math.cos(a) * 240, 640 + Math.sin(a) * 240]], C.destaque, 18); }
      circ(660, 1180, 140, '#f5f0d8', 10); circ(720, 1140, 118, '#111a38', 0); for (const [x, y] of [[200, 1100], [330, 1300], [880, 1060], [850, 1270], [520, 1050]]) circ(x, y, 9 + Math.sin(t * 3 + x) * 3, '#ffffff', 0); txt('?', 790, 760, 300, C.destaque);
      tituloT([['DIA OU'], ['NOITE?', C.destaque]], 1, 300, 100); }],
    [mei(9, 0.55), (u, k, t) => { fundoCaverna('#232c48', '#0d111f'); for (let i = 0; i < 4; i++) { const f = (t * 0.9 + i / 4) % 1; c.globalAlpha = 1 - f; c.beginPath(); c.arc(330, 850, 160 + f * 560, -0.8, 0.8); c.lineWidth = 18; c.strokeStyle = '#9be6e8'; c.stroke(); } c.globalAlpha = 1;
      com(330, 850, 2.6, 0, () => cabeca('erasto', { fechado: 1, mascara: false })); elip(520, 870, 48, 74, C.pele, 8); elip(526, 874, 20, 40, C.peleSombra, 0); agua(1230, t); tituloT([['SÓ OUVIA'], ['A ÁGUA', C.destaque]], 1, 310, 96); }],
    [ini(10), (u, k, t) => { fundoCaverna('#232c48', '#0d111f'); com(300, 1060, 1.35, 0, () => busto('erasto', C.roupa, { olhar: [1, -1], boca: 'triste' })); nuvem(660, 610, 220, 150, [350, 900]);
      elip(660, 650, 190, 70, '#ffffff', 9); elip(610, 625, 80, 42, '#e9b44c', 8); elip(720, 635, 70, 34, '#b5523b', 8); circ(690, 605, 24, '#4cc26a', 6); const x = seg(u, 0.5, 0.8); if (x > 0) { linha([[510, 500], [lerp(510, 810, x), lerp(500, 740, x)]], '#e0412b', 40); linha([[810, 500], [lerp(810, 510, x), lerp(500, 740, x)]], '#e0412b', 40); }
      tituloT([['SEM'], ['COMIDA', '#ff5a4a']], 1, 300, 110); }],
    [mei(10, 0.38), (u, k, t) => { fundoCaverna('#27566a', '#10202f'); poli([[-60, 200], [330, 330], [400, 480], [300, 560], [-60, 520]], '#7a7a86', 10);
      const leva = seg(k, 0.72, 1); const y = lerp(1000, 800, leva);
      linha([[360, 470], [430, 560], [470, 720], [500, y + 20]], '#9be6e8', 58); linha([[360, 470], [430, 560], [470, 720], [500, y + 20]], '#e8fbff', 16);
      concha(505, y, -1); concha(505, y, 1); const cheio = seg(u, 0, 1.1); elip(505, y + 16, 150 * cheio, 40 * cheio, '#8fe3ee', 7); for (let i = 0; i < 6; i++) { const f = (t * 1.8 + i / 6) % 1; gota(505 + (i % 2 ? 1 : -1) * (170 + i * 9), y + 40 + f * 300, 16); }
      tituloT([['ÁGUA QUE'], ['CORRIA ALI', C.destaque]], 1, 300, 90); }],
    [ini(11), (u, k, t) => { fundoCaverna('#232c48', '#0d111f'); estalactites(-10, 0.7); pedraChao(1180); ret(300, 1070, 420, 130, 60, C.roupa); ret(330, 1105, 340, 26, 10, C.faixa, 0); membro([[690, 1150], [880, 1170]], C.roupa, 62); com(250, 1090, 1.0, -1.35, () => cabeca('erasto', { fechado: 1, mascara: false }));
      nuvem(690, 640, 190, 130, [330, 1000]); poli([[570, 660], [690, 540], [810, 660]], '#b5523b', 8); ret(595, 660, 190, 110, 8, '#e8c98f', 8); ret(665, 690, 50, 80, 6, '#6b4a33', 6); circ(820, 575, 34, '#ffd34d', 7); for (let i = 0; i < 3; i++) txt('Z', 320 + i * 60, 900 - i * 80 - (t * 40 % 40), 60 + i * 22);
      tituloT([['DORMIA', C.destaque]], 1, 300, 120); }],
    [mei(11, 0.36), (u, k, t) => { fundoCaverna('#232c48', '#0d111f'); com(505, 760, 1.9, 0, () => busto('erasto', C.roupa, { fechado: 1, boca: 'fala', t, semFaixa: true })); membro([[190, 1380], [330, 1220], [470, 1100]], C.roupa, 110); membro([[830, 1380], [690, 1220], [545, 1100]], C.roupa, 110); elip(470, 1060, 52, 110, C.pele, 9, 0.25); elip(548, 1060, 52, 110, C.pele, 9, -0.25); linha([[508, 965], [508, 1150]], ESC, 9);
      lampada(505, 1050, 420, 0.18); tituloT([['REZAVA', C.destaque]], 1, 300, 120); }],
    [mei(11, 0.68), (u, k, t) => { fundoCaverna('#27566a', '#10202f'); com(400, 820, 2.3, 0.35, () => busto('erasto', C.roupa, { fechado: 1, boca: 'aberta' })); concha(690, 1010, 1); concha(690, 1010, -1); elip(690, 1020, 120, 32, '#8fe3ee', 7); for (let i = 0; i < 4; i++) { const f = (t * 2 + i / 4) % 1; gota(610 - f * 40, 1010 + f * 260, 16); } agua(1330, t); tituloT([['BEBIA ÁGUA', C.destaque]], 1, 300, 110); }],
    [ini(12), (u, k, t) => { fundoCaverna('#3a4470', '#1a2040'); com(400, 1150, 1.6, 0, () => busto('erasto', C.roupa, { olhar: [1, -1], boca: 'neutra' })); nuvem(555, 640, 290, 160, [430, 1000]); relogioD(420, 590, 105, t * 7); [1, 2, 3].forEach((d, i) => folhinha(560 + (i % 2) * 130 - (i === 2 ? 65 : 0), 510 + Math.floor(i / 2) * 130, 112, d, seg(u, 0.3 + i * 0.4, 0.55 + i * 0.4)));
      tituloT([['3 DIAS?']], 1, 300, 150); }],
    [ini(13), (u, k, t) => { c.fillStyle = C.crachaFundo; c.fillRect(0, 0, 1080, 1920); ret(80, 560, 850, 640, 30, '#f4f1e8', 10); ret(80, 560, 850, 100, 30, '#e0412b', 10); txt('NA VERDADE', 505, 612, 56); for (let i = 0; i < 15; i++) folhinha(108 + (i % 5) * 162, 690 + Math.floor(i / 5) * 162, 140, i + 1, seg(u, i * 0.04, i * 0.04 + 0.12));
      tituloT([['15 DIAS', '#ff5a4a']], 1, 340, 180); }],
    [ini(14), (u, k, t) => { gruta(t, 300); com(300, 1040, 0.85, 0, () => busto('erasto', C.roupa, { fechado: t < mei(14, 0.33) ? 1 : 0, olhar: [1, 0.6], boca: t < mei(14, 0.33) ? 'neutra' : 'aberta' })); bolhas(780, 1400, t, Math.round(14 * seg(k, 0.15, 0.5)), 480, 130);
      tituloT([['BOLHAS...', C.destaque]], J(t, mei(14, 0.25), mei(14, 0.6), 0.2), 310, 130); }],
    [mei(14, 0.56), (u, k, t) => { c.fillStyle = '#0e3346'; c.fillRect(0, 0, 1080, 1920); estalactites(-10, 0.5, '#2b3452'); lampada(505, 1050, 260 + 620 * ease(k), 0.9); elip(505, 1050, 70 + 90 * ease(k), 45 + 55 * ease(k), '#fff6cf', 0); for (let i = 1; i <= 4; i++) { const f = (t * 0.6 + i / 4) % 1; c.globalAlpha = 1 - f; elip(505, 1060, 120 + f * 420, 50 + f * 170, null, 8); } c.globalAlpha = 1; bolhas(505, 1150, t, 14, 420, 220);
      tituloT([['UMA'], ['LUZ', C.destaque]], 1, 320, 160); }],
    [ini(15), (u, k, t) => { fundoCaverna('#1f6f80', '#0e2c40'); lampada(505, 260, 620, 0.5); poli([[-60, -60], [200, -60], [120, 700], [240, 1980], [-60, 1980]], '#4c5263', 10); poli([[1140, -60], [900, -60], [990, 760], [870, 1980], [1140, 1980]], '#4c5263', 10);
      const sobe = ease(k); com(360, lerp(1330, 800, sobe), 0.8, -1.15, () => nadador('gust', t, {})); com(720, lerp(1520, 990, sobe), 0.8, -1.3, () => nadador('riv', t + 0.5, {})); bolhas(400, 700, t, 8, 420); bolhas(760, 900, t + 2, 8, 420);
      G.cracha(c, 1080, 1920, 'MERGULHADOR (MÉXICO)', 'ROSALINO RIVERA', J(t, ini(15) + 0.4, fim(15) + 1, 0.25), 0.145); }],
    [ini(16), (u, k, t) => { visto(t, seg(k, 0.05, 1), false); tituloT([['SEM OS'], ['CILINDROS', C.destaque]], J(t, ini(16), mei(16, 0.5), 0.2), 300, 92); }],
    [mei(16, 0.5), (u, k, t) => { visto(t, seg(k, 0, 0.95), true); tituloT([['ATÉ A'], ['ÁGUA', C.destaque]], 1, 300, 100); }],
    [ini(17), (u, k, t) => { fundoCaverna('#2b3452', '#151b2e'); com(505, 800, 4.0 + 0.25 * k, 0, () => cabeca('erasto', { olhar: [0.3, 1], mascara: 'rosto', regulador: true })); membro([[520, 1060], [700, 1230], [1140, 1180]], '#22252c', 46); G.rotulo(c, 1080, 1920, 'REGULADOR', [515, 1050], [300, 340], J(t, ini(17) + 0.3, fim(17) + 1, 0.3));
      bolhas(640, 1040, t, 6, 300, 60); }],
    [ini(18), (u, k, t) => { fundoCaverna('#1f6f80', '#0e2c40'); const a = Math.sin(t * 1.7) * 8;
      com(85, 800 + a, 1.55, 0, () => nadador('erasto', t, { semBraco: true })); com(925, 970 - a, 1.55, 0, () => nadador('riv', t + 0.4, { semBraco: true }), -1);
      linha([[380, 853 + a], [400, 1150], [610, 1200], [630, 1023 - a]], ESC, 34); linha([[380, 853 + a], [400, 1150], [610, 1200], [630, 1023 - a]], '#f2c230', 20); bolhas(505, 700, t, 12, 500, 100);
      tituloT([['O MESMO'], ['AR', C.destaque]], 1, 300, 110); }],
    [mei(18, 0.5), (u, k, t) => { c.fillStyle = '#0a1220'; c.fillRect(0, 0, 1080, 1920); const cx = 505, cy = 720; for (let i = 7; i >= 1; i--) elip(cx + Math.sin(i) * 30, cy + i * 40, 90 + i * 100, 80 + i * 120, i % 2 ? '#1c4a5e' : '#163b4e', 10);
      elip(cx, cy, 130 + 90 * ease(k), 150 + 90 * ease(k), '#dff8ff', 10); lampada(cx, cy, 700, 0.55); linha([[cx + 20, cy + 60], [560, 1100], [440, 1320], [560, 1700]], C.cabo, 12);
      const d = ease(k); com(lerp(400, 470, d), lerp(1230, 930, d), lerp(0.62, 0.32, d), -1.35, () => nadador('erasto', t, { semBraco: true })); com(lerp(650, 560, d), lerp(1280, 960, d), lerp(0.62, 0.32, d), -1.75, () => nadador('riv', t + 0.5, { semBraco: true }));
      tituloT([['A LUZ DA'], ['SAÍDA', C.destaque]], 1, 300, 100); }],
    [ini(19), (u, k, t) => { ceu(); arvore(890, 1000, 0.9); poli([[-60, 1000], [330, 1000], [420, 1330], [-60, 1400]], '#e6d9bb', 9); ret(-60, 1000, 390, 40, 0, C.grama, 8); agua(1150, t, '#38b9c0');
      familia(250, 1000, 0.55, { boca: 'sorri', filha: false }); const v = seg(k, 0, 0.6); com(lerp(700, 560, v), lerp(1330, 1210, v), 1.25, 0, () => busto('erasto', C.roupa, { aperta: 0.6, boca: 'sorri', mascara: 'testa' })); com(790, 1230, 0.85, 0, () => busto('riv', '#2e5e4e', { boca: 'sorri' })); agua(1340, t, '#38b9c0');
      tituloT([['7 DE'], ['AGOSTO', C.destaque]], 1, 300, 120); }],
    [ini(20), (u, k, t) => { c.save(); const z = 1 + 0.06 * ease(k); c.translate(450, 1150); c.scale(z, z); c.translate(-450, -1150); hospital(t); c.restore(); tituloT([['HOSPITAL', C.destaque]], 1, 300, 120); }],
    [ini(21), (u, k, t) => { ceu(); arvore(120, 1180, 1); arvore(960, 1180, 0.8); ret(250, 650, 540, 530, 10, '#e8c98f', 9); poli([[190, 660], [520, 400], [850, 660]], '#b5523b', 9); ret(450, 860, 150, 320, 10, '#6b4a33', 8); ret(300, 790, 110, 110, 8, '#a8e6f0', 8); ret(630, 790, 110, 110, 8, '#a8e6f0', 8); chao(1180);
      const v = seg(k, 0, 0.8); com(lerp(900, 640, v), 1270, 0.85, 0, () => pessoa('erasto', '#d86b3c', '#3b3f4a', { mascara: false, boca: 'sorri', olhar: [-1, 0] })); com(230, 1270, 0.85, 0, () => pessoa('mulher', '#8e3b5a', '#8e3b5a', { boca: 'sorri', olhar: [1, 0], bracoD: 1 })); com(410, 1270, 0.55, 0, () => pessoa('filho', '#3b6ea5', '#3b3f4a', { boca: 'sorri', bracoD: 1, bracoE: 1 }));
      tituloT([['EM'], ['CASA', C.destaque]], 1, 270, 110); }],
    [ini(22), (u, k, t) => { ceu(); lampada(505, 500, 700, 0.35); c.save(); const z = 1.02 + 0.07 * ease(k); c.translate(505, 1000); c.scale(z, z); c.translate(-505, -1000);
      com(230, 930, 1.25, 0.08, () => busto('mulher', '#8e3b5a', { boca: 'sorri', olhar: [1, 0] })); com(760, 930, 1.25, -0.08, () => busto('pai', C.camisa, { boca: 'sorri', olhar: [-1, 0] })); com(500, 830, 1.55, 0, () => busto('erasto', '#d86b3c', { mascara: false, fechado: 1, boca: 'sorri', semFaixa: true })); com(330, 1200, 0.95, 0.1, () => busto('filho', '#3b6ea5', { boca: 'sorri', olhar: [1, -1] })); com(690, 1210, 0.92, -0.1, () => busto('filha', '#2f8a6b', { boca: 'sorri', olhar: [-1, -1] }));
      membro([[360, 1130], [500, 1250], [640, 1140]], '#d86b3c', 80); c.restore(); G.balao(c, 1080, 1920, 'OBRIGADO, DEUS.', [505, 640], [505, 330], J(t, ini(22) + 0.2, fim(22) + 1, 0.2), 68); }],
    [ini(23), (u, k, t) => { ceu(); arvore(900, 1100, 1); chao(1100); familia(520, 1190, 0.85, { boca: 'sorri' }); com(520 - 30, 1270, 0.82, 0, () => pessoa('erasto', '#d86b3c', '#3b3f4a', { mascara: false, boca: 'sorri', bracoD: Math.abs(Math.sin(t * 5)) }));
      tituloT([['SEGUE O'], ['PERFIL', C.destaque]], seg(u, 0, 0.3), 330, 120); }],
  ];
}
/* travessia vista de cima: água à esquerda, chão seco, nicho à direita; cilindros deixados na beira */
function visto(t, k, volta) {
  c.fillStyle = '#151b2e'; c.fillRect(0, 0, 1080, 1920); poli([[120, 360], [640, 300], [1010, 520], [960, 1280], [600, 1500], [100, 1330], [40, 800]], '#8b8794', 14);
  poli([[40, 800], [120, 360], [330, 340], [400, 700], [300, 1000], [420, 1340], [100, 1330]], '#1f6f80', 10); for (let i = 0; i < 4; i++) linha([[130, 560 + i * 190 + Math.sin(t * 2 + i) * 10], [250, 545 + i * 190]], '#9be6e8', 9);
  for (const [x, y] of [[700, 420], [880, 620], [560, 1330], [820, 1180]]) elip(x, y, 46, 30, '#6d6a78', 7);
  const cil = (x, y, a) => com(x, y, 1, a, () => { ret(-95, -34, 190, 68, 32, '#cdd5dc', 8); ret(95, -18, 26, 36, 8, C.valvula, 6); }); cil(470, 620, 0.5); cil(500, 720, 0.3);
  const de = [430, 980], ate = [780, 800];
  const p = volta ? [lerp(ate[0], de[0], k), lerp(ate[1], de[1], k)] : [lerp(de[0], ate[0], k), lerp(de[1], ate[1], k)];
  const passos = (a, b, q) => { for (let i = 0; i < 9 * q; i++) { const f = i / 9; elip(lerp(a[0], b[0], f) + (i % 2 ? 28 : -28), lerp(a[1], b[1], f) + 90 + (i % 2 ? 14 : -14), 15, 24, 'rgba(20,24,40,0.45)', 0, 1.1); } }; passos(volta ? ate : de, volta ? de : ate, k);
  const topo = (quem, x, y, ang) => com(x, y, 1, ang, () => { const [roupa, faixa] = quem === 'riv' ? ['#2e5e4e', '#f2c230'] : [C.roupa, C.faixa]; const s = Math.sin(t * 8) * 22; membro([[-20, -46], [-70 - s, -52]], roupa, 36); membro([[-20, 46], [-70 + s, 52]], roupa, 36); ret(-55, -105, 120, 210, 56, roupa, 9); ret(-30, -90, 26, 180, 10, faixa, 0); membro([[10, -96], [78, -80]], roupa, 34); membro([[10, 96], [78, 80]], roupa, 34);
    circ(30, 0, 76, quem === 'riv' ? C.capacete : '#241a15', 9); if (quem === 'riv') ret(70, -20, 42, 40, 10, C.lanterna, 6); });
  const ang = volta ? Math.atan2(de[1] - ate[1], de[0] - ate[0]) : Math.atan2(ate[1] - de[1], ate[0] - de[0]);
  if (volta) { topo('erasto', p[0] + 20, p[1] - 90, ang); topo('riv', p[0] - 40, p[1] + 110, ang); txt('ERASTO', p[0] + 20, p[1] - 250, 54); txt('RIVERA', p[0] - 30, p[1] + 270, 54, '#f2c230'); }
  else { topo('erasto', 850, 700, Math.PI * 0.85); topo('riv', p[0], p[1], ang); txt('ERASTO', 830, 540, 54); txt('RIVERA', p[0], p[1] + 190, 54, '#f2c230'); }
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
PAL = TXT.split(';').map(x => { const [w, a] = x.split('|'); return { w: w.replace(/["“”'.]/g, ''), a: +a }; });
blocos = blocosDeLegenda(TXT, DUR, { ...LEGENDA });
PLANOS = planos();
window.planos = PLANOS.map(p => p[0]);
window.frame = quadro;
window.READY = true;

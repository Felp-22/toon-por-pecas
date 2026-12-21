/* Peças 2D do Vargas (traço nosso, estilo v6: cores chapadas, contorno marrom, raios no fundo).
   Todas desenham direto num contexto 2D, em coordenadas de tela (1080 x 1920) antes da câmera. */
import { desenharPessoa, bracoAte } from '../heroi_vargas/recortes.js';
import { VARGAS, charuto } from '../heroi_vargas/elenco.js';
import { painelRadio, notas, balao, jornal, carimbo, bandeiraEstado, papelParede, cartazPropaganda, retratoVargas } from '../heroi_vargas/desenhos.js';
import { rng } from '../heroi_vargas/texturas.js';
export { bracoAte };

export const TINTA = '#2a1b14';
const tela = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
const cache = new Map(); const uma = (k, f) => { if (!cache.has(k)) cache.set(k, f()); return cache.get(k); };
export const el = (c, x, y, rx, ry, r = 0) => { c.beginPath(); c.ellipse(x, y, Math.max(0.1, rx), Math.max(0.1, ry), r, 0, Math.PI * 2); };
export const ct = (c, lw = 5) => { c.lineWidth = lw; c.strokeStyle = TINTA; c.lineJoin = 'round'; c.lineCap = 'round'; c.stroke(); };
export function ret(c, x, y, w, h, cor, r = 0, lw = 5) { c.beginPath(); c.roundRect(x, y, w, h, r); if (cor) { c.fillStyle = cor; c.fill(); } if (lw) ct(c, lw); }
export function poli(c, pts, cor, lw = 5) { c.beginPath(); pts.forEach(([x, y], i) => c[i ? 'lineTo' : 'moveTo'](x, y)); c.closePath(); if (cor) { c.fillStyle = cor; c.fill(); } if (lw) ct(c, lw); }
export function txt(c, s, x, y, { tam = 60, cor = '#fff', peso = 900, borda = 0, corBorda = TINTA, alinha = 'center', max } = {}) {
  c.font = `${peso} ${tam}px Poppins`; c.textAlign = alinha; c.textBaseline = 'middle';
  if (borda) { c.lineJoin = 'round'; c.lineWidth = borda; c.strokeStyle = corBorda; c.strokeText(s, x, y, max); }
  c.fillStyle = cor; c.fillText(s, x, y, max);
}
/* fundo inteiro (passa das bordas para a câmera e o tremor nunca mostrarem preto) */
export const BORDA = [-420, -420, 1920, 2760];
export function liso(c, cor) { c.fillStyle = cor; c.fillRect(...BORDA); }
export function gradV(c, y0, y1, cores) { const g = c.createLinearGradient(0, y0, 0, y1); cores.forEach((k, i) => g.addColorStop(i / (cores.length - 1), k)); c.fillStyle = g; c.fillRect(-420, y0, 1920, y1 - y0); }
export function raios(c, cx, cy, a, b, n = 22, giro = 0) {
  liso(c, a); c.fillStyle = b;
  for (let i = 0; i < n; i++) { const t0 = giro + i / n * Math.PI * 2, t1 = t0 + Math.PI / n; c.beginPath(); c.moveTo(cx, cy); c.lineTo(cx + Math.cos(t0) * 3000, cy + Math.sin(t0) * 3000); c.lineTo(cx + Math.cos(t1) * 3000, cy + Math.sin(t1) * 3000); c.fill(); }
}
export function sombraChao(c, x, y, rx, a = 0.28) { c.fillStyle = `rgba(20,8,4,${a})`; el(c, x, y, rx, rx * 0.16); c.fill(); }
export function luzCone(c, x, y, w, h, cor = 'rgba(255,220,140,0.22)') { const g = c.createRadialGradient(x, y, 10, x, y, h); g.addColorStop(0, cor); g.addColorStop(1, 'rgba(255,220,140,0)'); c.fillStyle = g; c.beginPath(); c.moveTo(x - 30, y); c.lineTo(x + 30, y); c.lineTo(x + w / 2, y + h); c.lineTo(x - w / 2, y + h); c.fill(); }
export function brilho(c, x, y, r, cor = 'rgba(255,214,120,0.5)') { const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, cor); g.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = g; c.fillRect(x - r, y - r, 2 * r, 2 * r); }

/* ---------- gente ---------- */
/* pessoa com o pé em (x, yPe) e altura total em px; o desenho original tem 1000 de altura e o sapato em 976 */
export function pessoa(c, o, x, yPe, alt, an = {}, { espelho = false, sombra = true } = {}) {
  const s = alt / 1000;
  if (sombra && !o.sentado) sombraChao(c, x, yPe, 170 * s);
  c.save(); c.translate(x, yPe); if (espelho) c.scale(-1, 1); c.scale(s, s); c.translate(-250, -976);
  if (o.desenho) o.desenho(c, an); else desenharPessoa(c, o, an);
  c.restore();
}
export const VARGAS_C = { desenho: (c, an = {}) => { desenharPessoa(c, VARGAS, an); if (!an.semCharuto) charuto(c); } };
/* piscada natural: fecha 0,12 s a cada ~3,1 s (fase por pessoa) */
export const piscar = (t, f = 0) => { const u = ((t + f) % 3.1) / 0.12; return u < 1 ? Math.sin(u * Math.PI) : 0; };
/* mão solta (para close de mão girando o botão) */
export function mao(c, x, y, s, ang = 0, pele = '#d9a07a', manga = '#e9e4d8') {
  c.save(); c.translate(x, y); c.rotate(ang); c.scale(s, s);
  ret(c, -60, 60, 120, 400, manga, 30, 6);
  el(c, 0, 20, 70, 80); c.fillStyle = pele; c.fill(); ct(c, 6);
  for (let i = -1; i <= 2; i++) { el(c, i * 30 - 10, -60, 15, 40, i * 0.1); c.fillStyle = pele; c.fill(); ct(c, 5); }
  el(c, -72, 10, 18, 40, 0.9); c.fillStyle = pele; c.fill(); ct(c, 5);
  c.restore();
}

/* ---------- casa ---------- */
const papel = () => uma('papel', () => papelParede('#e8d3a6', '#c99a55', '#b8402a'));
export function parede(c, y = 1180, escuro = 0) {
  const p = c.createPattern(papel(), 'repeat'); c.fillStyle = p; c.fillRect(-420, -420, 1920, y + 420);
  if (escuro) { c.fillStyle = `rgba(12,8,30,${escuro})`; c.fillRect(-420, -420, 1920, y + 420); }
  ret(c, -420, y - 40, 1920, 46, '#6a3a1e', 0, 5);
}
export function piso(c, y = 1180, cor = '#8a5a32', escuro = 0) {
  c.fillStyle = cor; c.fillRect(-420, y, 1920, 2760 - y);
  c.strokeStyle = 'rgba(40,20,8,0.45)'; c.lineWidth = 4; for (let i = -12; i < 20; i++) { c.beginPath(); c.moveTo(540 + i * 90, y); c.lineTo(540 + i * 260, 2700); c.stroke(); }
  if (escuro) { c.fillStyle = `rgba(12,8,30,${escuro})`; c.fillRect(-420, y, 1920, 2760 - y); }
}
export function janelaNoite(c, x, y, w, h, t = 0) {
  ret(c, x - 18, y - 18, w + 36, h + 36, '#6a3a1e', 8, 6);
  const g = c.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, '#0e1640'); g.addColorStop(1, '#2a2a6a'); c.fillStyle = g; c.fillRect(x, y, w, h);
  c.fillStyle = '#fff6c8'; el(c, x + w * 0.7, y + h * 0.28, 34, 34); c.fill();
  const r = rng(5); c.fillStyle = '#fff'; for (let i = 0; i < 18; i++) { el(c, x + r() * w, y + r() * h * 0.7, 2.5, 2.5); c.fill(); }
  c.fillStyle = '#141a34'; for (let i = 0; i < 6; i++) { const bw = w / 6; c.fillRect(x + i * bw, y + h - 60 - (i % 3) * 30, bw - 6, 200); }
  c.strokeStyle = TINTA; c.lineWidth = 10; c.strokeRect(x, y, w, h); c.beginPath(); c.moveTo(x + w / 2, y); c.lineTo(x + w / 2, y + h); c.moveTo(x, y + h / 2); c.lineTo(x + w, y + h / 2); c.stroke();
}
export function abajur(c, x, y, s = 1, aceso = 1) {
  c.save(); c.translate(x, y); c.scale(s, s);
  if (aceso) brilho(c, 0, -40, 320, `rgba(255,200,110,${0.35 * aceso})`);
  ret(c, -12, 0, 24, 220, '#3a2a1a', 4, 4); ret(c, -70, 210, 140, 24, '#3a2a1a', 8, 4);
  poli(c, [[-90, 0], [90, 0], [60, -120], [-60, -120]], aceso ? '#f3c15a' : '#a88a4a', 5);
  c.restore();
}
/* rádio de mesa de madeira (capela). (x, y) = base no centro; s = escala (largura 420 em s = 1) */
const _painel = tela(512, 256);
export function radio(c, x, y, s = 1, { p = 0.35, letreiro = '', aceso = 1, verm = 0, vibra = 0, t = 0 } = {}) {
  c.save(); c.translate(x, y); c.scale(s, s);
  if (aceso) brilho(c, 0, -260, 420, verm > 0.5 ? `rgba(255,60,40,${0.4 * aceso})` : `rgba(255,200,100,${0.35 * aceso})`);
  c.beginPath(); c.moveTo(-210, 0); c.lineTo(-210, -300); c.bezierCurveTo(-210, -520, 210, -520, 210, -300); c.lineTo(210, 0); c.closePath(); c.fillStyle = '#7a3e1a'; c.fill(); ct(c, 7);
  c.beginPath(); c.moveTo(-170, -20); c.lineTo(-170, -300); c.bezierCurveTo(-170, -470, 170, -470, 170, -300); c.lineTo(170, -20); c.closePath(); c.fillStyle = '#a05a28'; c.fill(); ct(c, 5);
  /* tela do alto-falante com grade */
  const v = vibra * Math.sin(t * 60) * 3;
  c.save(); c.beginPath(); c.moveTo(-130, -200); c.lineTo(-130, -300); c.bezierCurveTo(-130, -420, 130, -420, 130, -300); c.lineTo(130, -200); c.closePath(); c.fillStyle = '#d8b27a'; c.fill(); c.clip();
  c.strokeStyle = '#6a3a1e'; c.lineWidth = 9; for (let i = -6; i <= 6; i++) { c.beginPath(); c.moveTo(i * 22 + v, -430); c.lineTo(i * 22 + v, -190); c.stroke(); }
  c.restore(); c.beginPath(); c.moveTo(-130, -200); c.lineTo(-130, -300); c.bezierCurveTo(-130, -420, 130, -420, 130, -300); c.lineTo(130, -200); c.closePath(); ct(c, 5);
  /* painel com ponteiro */
  painelRadio(_painel.getContext('2d'), { p, letreiro, aceso, verm });
  c.drawImage(_painel, -150, -180, 300, 150); c.strokeStyle = TINTA; c.lineWidth = 5; c.strokeRect(-150, -180, 300, 150);
  for (const k of [-1, 1]) { el(c, k * 110, -0, 0, 0); el(c, k * 100, -14, 0, 0); }
  for (const k of [-1, 1]) { c.save(); c.translate(k * 120, -10); el(c, 0, 0, 34, 14); c.fillStyle = '#3a1e0c'; c.fill(); ct(c, 4); c.restore(); }
  c.restore();
}
export function mesinha(c, x, y, w = 520, cor = '#5a2e14') { ret(c, x - w / 2, y, w, 34, cor, 6, 5); for (const k of [-1, 1]) ret(c, x + k * (w / 2 - 40) - 14, y + 30, 28, 220, cor, 4, 5); }
export function poltrona(c, x, y, s = 1, cor = '#8a2a22') {
  c.save(); c.translate(x, y); c.scale(s, s);
  ret(c, -230, -560, 460, 420, cor, 90, 6); ret(c, -270, -300, 120, 300, cor, 50, 6); ret(c, 150, -300, 120, 300, cor, 50, 6); ret(c, -190, -220, 380, 140, '#a8382c', 40, 6);
  ret(c, -230, -10, 40, 40, '#3a1e0c', 6, 4); ret(c, 190, -10, 40, 40, '#3a1e0c', 6, 4);
  c.restore();
}
/* notas musicais e balão do discurso (canvas prontos) */
export const NOTAS = () => uma('notas', notas);
export const BALAO = (s = 'BLÁ BLÁ BLÁ') => uma('balao' + s, () => balao(s));
export const RETRATO = () => uma('retrato', () => retratoVargas(true));
export const CARTAZ = () => uma('cartaz', cartazPropaganda);
export const CARIMBO = (s = 'CENSURADO') => uma('carimbo' + s, () => carimbo(s));
export const JORNAL = (o = {}) => uma('jornal' + JSON.stringify(o), () => jornal(o));
export const BANDEIRA = (seed) => uma('band' + seed, () => bandeiraEstado(seed));
export function img(c, cv, x, y, w, h, rot = 0, alfa = 1) { c.save(); c.globalAlpha *= alfa; c.translate(x, y); c.rotate(rot); c.drawImage(cv, -w / 2, -h / 2, w, h); c.restore(); }
/* ondas saindo de um ponto (rádio no ar) */
export function ondas(c, x, y, t, { n = 3, r0 = 40, passo = 70, cor = '#ffd23a', lw = 10, abre = 0.9 } = {}) {
  for (let i = 0; i < n; i++) { const u = ((t * 1.4 + i / n) % 1), r = r0 + u * passo * n; c.globalAlpha = 1 - u; c.strokeStyle = cor; c.lineWidth = lw; c.lineCap = 'round';
    for (const k of [-1, 1]) { c.beginPath(); c.arc(x, y, r, k < 0 ? Math.PI - abre : -abre, k < 0 ? Math.PI + abre : abre); c.stroke(); } }
  c.globalAlpha = 1;
}

/* ---------- rua, cidade e prédios ---------- */
export function ceu(c, cores = ['#ff9a4a', '#ffd27a', '#ffe9b8'], y1 = 1300) { gradV(c, -420, y1, cores); c.fillStyle = cores[cores.length - 1]; c.fillRect(-420, y1, 1920, 2760 - y1); }
export function morros(c, y, cor = '#3d7a4a', seed = 3) {
  c.fillStyle = cor; c.beginPath(); c.moveTo(-420, y + 400);
  c.lineTo(-420, y); c.bezierCurveTo(-200, y - 160, -60, y - 120, 80, y - 60); c.bezierCurveTo(150, y - 380, 260, y - 420, 320, y - 120);
  c.bezierCurveTo(420, y - 60, 560, y - 140, 700, y - 90); c.bezierCurveTo(820, y - 460, 920, y - 520, 980, y - 300); c.bezierCurveTo(1020, y - 160, 1200, y - 120, 1500, y - 40); c.lineTo(1500, y + 400); c.closePath(); c.fill(); ct(c, 6);
}
export function predio(c, x, yBase, w, h, cor = '#c98a5a', { seed = 1, luz = 0, telhado = 1, janelaCor = '#2a3a5a' } = {}) {
  ret(c, x, yBase - h, w, h, cor, 4, 6);
  if (telhado) ret(c, x - 12, yBase - h - 22, w + 24, 28, '#7a3e1a', 4, 5);
  const r = rng(seed); const cols = Math.max(2, Math.round(w / 90)), rows = Math.max(2, Math.round((h - 80) / 110)), jw = w / cols * 0.55, jh = 64;
  for (let i = 0; i < cols; i++) for (let j = 0; j < rows; j++) { const jx = x + (i + 0.5) * w / cols - jw / 2, jy = yBase - h + 40 + j * 110; const acesa = r() < luz; ret(c, jx, jy, jw, jh, acesa ? '#ffd86a' : janelaCor, 3, 4); }
}
export function calcada(c, y, cor = '#9a8a72') { c.fillStyle = cor; c.fillRect(-420, y, 1920, 2760 - y); c.strokeStyle = 'rgba(40,24,10,0.35)'; c.lineWidth = 4; for (let i = -8; i < 20; i++) { c.beginPath(); c.moveTo(i * 120, y); c.lineTo(i * 120 - 300, 2760); c.stroke(); } ret(c, -420, y - 10, 1920, 24, '#6a5a48', 0, 4); }
/* fachada neoclássica (palácio do Congresso, genérico): colunas, frontão, escadaria, portas (fecha 0..1) */
export function palacio(c, x, yBase, s = 1, { fecha = 0, cor = '#e8dcc0', faixa = '' } = {}) {
  c.save(); c.translate(x, yBase); c.scale(s, s);
  ret(c, -520, -760, 1040, 760, cor, 0, 6);
  poli(c, [[-560, -760], [560, -760], [0, -980]], '#f3e8cc', 6); el(c, 0, -840, 50, 50); c.fillStyle = '#c9a23a'; c.fill(); ct(c, 4);
  ret(c, -580, -790, 1160, 40, '#d8c8a2', 0, 5);
  /* portas atrás das colunas */
  const pw = 150, ph = 380, py = -ph - 40;
  for (const k of [-1, 0, 1]) { const px = k * 300; ret(c, px - pw / 2, py, pw, ph, '#2a1a10', 6, 5);
    const a = fecha; c.fillStyle = '#7a3e1a'; for (const l of [-1, 1]) { const ww = pw / 2 * a; c.fillRect(l < 0 ? px - pw / 2 : px + pw / 2 - ww, py, ww, ph); } c.strokeStyle = TINTA; c.lineWidth = 4; c.strokeRect(px - pw / 2, py, pw, ph); if (a > 0.98) { c.beginPath(); c.moveTo(px, py); c.lineTo(px, py + ph); c.stroke(); } }
  for (let i = 0; i < 8; i++) { const cx = -455 + i * 130; ret(c, cx - 32, -740, 64, 690, '#fbf3de', 6, 5); c.strokeStyle = 'rgba(120,100,70,0.5)'; c.lineWidth = 3; for (const d of [-14, 0, 14]) { c.beginPath(); c.moveTo(cx + d, -730); c.lineTo(cx + d, -60); c.stroke(); } ret(c, cx - 44, -760, 88, 30, '#f3e8cc', 4, 4); }
  for (let i = 0; i < 4; i++) ret(c, -560 - i * 30, -50 + i * 26, 1120 + i * 60, 30, '#d8ccb0', 0, 4);
  if (faixa) { ret(c, -360, -700, 720, 96, '#f5c518', 8, 6); txt(c, faixa, 0, -652, { tam: 60, cor: TINTA, max: 680 }); }
  c.restore();
}
/* porta dupla de perto: fecha 0 (aberta) .. 1 (fechada) */
export function portaDupla(c, x, y, w, h, fecha, cor = '#7a3e1a') {
  ret(c, x - w / 2 - 50, y - h - 50, w + 100, h + 50, '#e8dcc0', 0, 6);
  ret(c, x - w / 2, y - h, w, h, '#1a0e08', 0, 5);
  brilho(c, x, y - h / 2, w * 0.6 * (1 - fecha), 'rgba(255,220,140,0.6)');
  for (const l of [-1, 1]) {
    const ww = w / 2 * fecha, x0 = l < 0 ? x - w / 2 : x + w / 2 - ww; if (ww < 1) continue;
    ret(c, x0, y - h, ww, h, cor, 0, 6);
    for (const k of [0.12, 0.55]) ret(c, x0 + ww * 0.15, y - h + h * k, ww * 0.7, h * 0.32, '#8e4c22', 6, 4);
    el(c, l < 0 ? x0 + ww - 30 : x0 + 30, y - h * 0.48, 16, 16); c.fillStyle = '#d4a43a'; c.fill(); ct(c, 4);
  }
}
/* bota de polícia (canela e bota), pisando: fase 0..1 */
export function perna(c, x, y, s, ergue = 0, calca = '#2a3858') {
  c.save(); c.translate(x, y - ergue * 140 * s); c.scale(s, s);
  ret(c, -70, -700, 140, 560, calca, 20, 6); ret(c, -60, -700, 12, 560, '#b01c1c', 0, 0);
  c.beginPath(); c.moveTo(-80, -200); c.lineTo(80, -200); c.lineTo(90, -40); c.lineTo(230, -20); c.quadraticCurveTo(250, 0, 230, 20); c.lineTo(-80, 20); c.closePath(); c.fillStyle = '#16120f'; c.fill(); ct(c, 6);
  c.fillStyle = 'rgba(255,255,255,0.25)'; el(c, 120, -20, 50, 10, -0.1); c.fill();
  ret(c, -84, 10, 330, 22, '#0a0806', 6, 4);
  c.restore();
}
/* bandeira num mastro, ondulando (fatias com seno) */
export function bandeira(c, x, y, w, h, seed, t, { mastro = 1, onda = 1 } = {}) {
  if (mastro) ret(c, x - 10, y - 20, 20, h + 600, '#6a4a2a', 4, 4);
  const B = BANDEIRA(seed), n = 24, sw = w / n;
  for (let i = 0; i < n; i++) { const dy = Math.sin(t * 5 + i * 0.45) * 16 * onda * (i / n); const sh = 1 - 0.12 * Math.sin(t * 5 + i * 0.45) * (i / n);
    c.drawImage(B, i * 256 / n, 0, 256 / n + 1, 170, x + i * sw, y + dy, sw + 1, h); c.fillStyle = `rgba(0,0,0,${0.15 * (1 - sh) * 4})`; c.fillRect(x + i * sw, y + dy, sw + 1, h); }
  c.strokeStyle = TINTA; c.lineWidth = 5; c.strokeRect(x, y, w, h);
}
/* fogueira (pira): chamas animadas */
export function fogo(c, x, y, s, t, alto = 1) {
  c.save(); c.translate(x, y); c.scale(s, s);
  brilho(c, 0, -200, 700, 'rgba(255,150,40,0.55)');
  const cam = [['#c0231b', 1.0], ['#ff7a1a', 0.78], ['#ffd23a', 0.5]];
  for (const [cor, k] of cam) { c.fillStyle = cor; c.beginPath(); c.moveTo(-300 * k, 0);
    for (let i = 0; i <= 8; i++) { const xx = -300 * k + i * 600 * k / 8, hh = (i % 2 ? 260 : 520) * k * alto * (0.85 + 0.15 * Math.sin(t * 13 + i * 2.1)); c.quadraticCurveTo(xx - 30 * k, -hh * 0.5, xx + Math.sin(t * 9 + i) * 20, i % 2 ? -hh * 0.6 : -hh); }
    c.lineTo(300 * k, 0); c.closePath(); c.fill(); if (k === 1) ct(c, 6); }
  for (const [dx, r] of [[-180, 0.3], [0, -0.1], [170, -0.35]]) { c.save(); c.translate(dx, 20); c.rotate(r); ret(c, -220, -26, 440, 52, '#5a2e14', 20, 5); c.restore(); }
  c.restore();
}
/* faíscas que sobem */
export function faiscas(c, x, y, w, t, n = 30) { const r = rng(77); for (let i = 0; i < n; i++) { const u = (t * (0.4 + r() * 0.5) + r()) % 1; const px = x + (r() - 0.5) * w + Math.sin(t * 3 + i) * 30, py = y - u * 900; c.globalAlpha = 1 - u; c.fillStyle = r() < 0.5 ? '#ffd23a' : '#ff7a1a'; el(c, px, py, 7, 7); c.fill(); } c.globalAlpha = 1; }

/* mapa do Brasil (contorno simplificado, lon/lat) */
const BR = [[-60, 5], [-52, 4], [-50, 2], [-48, -1], [-44, -2.5], [-40, -3], [-35, -5], [-35, -9], [-38, -13], [-39, -17], [-41, -22], [-44, -23], [-48, -25.5], [-48.5, -28], [-50, -30], [-53, -33.7], [-55, -31], [-57.5, -30], [-54, -27], [-54.5, -25], [-58, -23], [-58, -20], [-58, -17], [-60, -16], [-60, -13.5], [-65, -12], [-66, -10], [-70, -11], [-73, -9], [-74, -7], [-70, -4], [-69.5, -1], [-70, 2], [-67, 2], [-64, 4]];
export function mapaBrasil(c, x, y, s, cor = '#2fae5a', { borda = 8 } = {}) {
  c.save(); c.translate(x, y); c.scale(s, s);
  c.beginPath(); BR.forEach(([lo, la], i) => c[i ? 'lineTo' : 'moveTo']((lo + 54) * 20, -(la + 14.5) * 20)); c.closePath();
  c.fillStyle = cor; c.fill(); c.lineWidth = borda / s; c.strokeStyle = TINTA; c.lineJoin = 'round'; c.stroke();
  c.restore();
}
/* ponto no mapa do Brasil (lon, lat) em tela */
export const noMapa = (x, y, s, lo, la) => [x + (lo + 54) * 20 * s, y - (la + 14.5) * 20 * s];
/* torre de rádio em treliça */
export function antena(c, x, yBase, h, t, { ondasOn = 1, cor = '#c0231b', luz = 1 } = {}) {
  const w = h * 0.18; c.strokeStyle = TINTA; c.lineWidth = 7;
  c.beginPath(); c.moveTo(x - w, yBase); c.lineTo(x, yBase - h); c.lineTo(x + w, yBase); c.stroke();
  c.strokeStyle = cor; c.lineWidth = 6; const n = 9;
  for (let i = 0; i < n; i++) { const a = i / n, b = (i + 1) / n; c.beginPath(); c.moveTo(x - w * (1 - a), yBase - h * a); c.lineTo(x + w * (1 - b), yBase - h * b); c.moveTo(x + w * (1 - a), yBase - h * a); c.lineTo(x - w * (1 - b), yBase - h * b); c.stroke(); }
  el(c, x, yBase - h - 10, 16, 16); c.fillStyle = luz && Math.sin(t * 6) > 0 ? '#ff3a2f' : '#7a1a14'; c.fill(); ct(c, 4);
  if (ondasOn) ondas(c, x, yBase - h - 10, t, { r0: 40, passo: 60, cor: '#ffd23a', lw: 9 });
}
/* letreiro com lâmpadas (acende 0..1) */
export function letreiro(c, x, y, w, h, linhas, { acende = 1, t = 0, cor1 = '#ffd23a', cor2 = '#ff3a2f', fundo = '#1a0a04' } = {}) {
  ret(c, x - w / 2, y - h / 2, w, h, fundo, 24, 8);
  ret(c, x - w / 2 + 18, y - h / 2 + 18, w - 36, h - 36, null, 16, 4);
  const n = Math.floor((w + h) * 2 / 60);
  for (let i = 0; i < n; i++) { const u = i / n, per = 2 * (w + h); let d = u * per, px, py; if (d < w) { px = x - w / 2 + d; py = y - h / 2; } else if ((d -= w) < h) { px = x + w / 2; py = y - h / 2 + d; } else if ((d -= h) < w) { px = x + w / 2 - d; py = y + h / 2; } else { d -= w; px = x - w / 2; py = y + h / 2 - d; }
    const on = acende > u && (Math.floor(t * 8) + i) % 3 !== 0; el(c, px, py, 11, 11); c.fillStyle = on ? '#fff3b0' : '#5a4a2a'; c.fill(); }
  const L = Array.isArray(linhas) ? linhas : [linhas];
  c.globalAlpha = 0.25 + 0.75 * acende;
  L.forEach((s, i) => txt(c, s, x, y + (i - (L.length - 1) / 2) * h * 0.36, { tam: Math.min(h * 0.3, 120), cor: i ? cor2 : cor1, borda: 10, corBorda: '#000', max: w - 80 }));
  c.globalAlpha = 1;
}
/* placa de rua/porta (texto simples) */
export function placaTexto(c, x, y, w, h, s, { fundo = '#f5c518', cor = TINTA, tam = 60, rot = 0 } = {}) { c.save(); c.translate(x, y); c.rotate(rot); ret(c, -w / 2, -h / 2, w, h, fundo, 10, 6); txt(c, s, 0, 2, { tam, cor, max: w - 30 }); c.restore(); }

/* ---------- DIP, censor, jornal ---------- */
export function maquinaEscrever(c, x, y, s = 1) { c.save(); c.translate(x, y); c.scale(s, s); poli(c, [[-150, 0], [150, 0], [120, -90], [-120, -90]], '#2a2a2e', 5); ret(c, -170, -140, 340, 46, '#3a3a40', 20, 5); ret(c, -110, -230, 220, 90, '#f3efe4', 2, 4); for (let i = 0; i < 3; i++) for (let j = 0; j < 7; j++) { el(c, -96 + j * 32 + i * 8, -66 + i * 22, 9, 7); c.fillStyle = '#d8d4cc'; c.fill(); } c.restore(); }
export function mesaEscritorio(c, x, y, w = 760, cor = '#6a3a1e') { ret(c, x - w / 2, y, w, 40, cor, 6, 6); ret(c, x - w / 2 + 20, y + 36, w - 40, 260, '#5a2e14', 6, 6); for (let i = 0; i < 2; i++) ret(c, x + w / 2 - 230, y + 60 + i * 110, 180, 90, '#7a4422', 6, 4); }
export function disco(c, x, y, r, giro = 0) { c.save(); c.translate(x, y); c.rotate(giro); el(c, 0, 0, r, r); c.fillStyle = '#141214'; c.fill(); ct(c, 5); c.strokeStyle = 'rgba(255,255,255,0.12)'; c.lineWidth = 3; for (let k = 0.45; k < 0.95; k += 0.08) { c.beginPath(); c.arc(0, 0, r * k, 0, 7); c.stroke(); } el(c, 0, 0, r * 0.34, r * 0.34); c.fillStyle = '#c0231b'; c.fill(); ct(c, 4); el(c, 0, 0, 7, 7); c.fillStyle = '#000'; c.fill(); c.fillStyle = 'rgba(255,255,255,0.18)'; c.beginPath(); c.moveTo(0, 0); c.arc(0, 0, r * 0.95, -0.9, -0.5); c.fill(); c.restore(); }
export function rolo(c, x, y, r, giro = 0) { c.save(); c.translate(x, y); ret(c, 0, -r * 0.3, r * 1.8, r * 0.6, '#3a2a1a', 4, 4); for (let i = 0; i < 6; i++) { c.fillStyle = '#f3efe4'; c.fillRect(r * 0.2 + i * r * 0.27, -r * 0.24, r * 0.1, r * 0.08); c.fillRect(r * 0.2 + i * r * 0.27, r * 0.16, r * 0.1, r * 0.08); } c.rotate(giro); el(c, 0, 0, r, r); c.fillStyle = '#9aa0a8'; c.fill(); ct(c, 5); for (let k = 0; k < 5; k++) { const a = k / 5 * Math.PI * 2; el(c, Math.cos(a) * r * 0.55, Math.sin(a) * r * 0.55, r * 0.2, r * 0.2); c.fillStyle = '#4a4e56'; c.fill(); ct(c, 3); } el(c, 0, 0, r * 0.15, r * 0.15); c.fillStyle = '#2a2a2e'; c.fill(); c.restore(); }
export function mascara(c, x, y, s, rot = 0) { c.save(); c.translate(x, y); c.rotate(rot); c.scale(s, s);
  c.beginPath(); c.moveTo(-100, -90); c.quadraticCurveTo(0, -130, 100, -90); c.quadraticCurveTo(110, 60, 0, 120); c.quadraticCurveTo(-110, 60, -100, -90); c.fillStyle = '#f5c518'; c.fill(); ct(c, 6);
  for (const k of [-1, 1]) { el(c, k * 40, -30, 26, 16, k * 0.3); c.fillStyle = TINTA; c.fill(); }
  c.beginPath(); c.moveTo(-50, 40); c.quadraticCurveTo(0, 90, 50, 40); c.quadraticCurveTo(0, 60, -50, 40); c.fillStyle = TINTA; c.fill(); c.restore(); }
export function tesoura(c, x, y, s, abre = 0.3, rot = 0) { c.save(); c.translate(x, y); c.rotate(rot); c.scale(s, s);
  for (const k of [-1, 1]) { c.save(); c.rotate(k * abre); poli(c, [[0, -8], [190, -4], [200, 0], [190, 4], [0, 8]], '#c9ccd2', 4); c.restore(); c.save(); c.rotate(k * abre); el(c, -60, k * 26, 34, 22); c.fillStyle = '#c0231b'; c.fill(); ct(c, 5); el(c, -60, k * 26, 16, 10); c.fillStyle = '#f3efe4'; c.fill(); c.restore(); }
  el(c, 0, 0, 8, 8); c.fillStyle = '#555'; c.fill(); c.restore(); }
/* carimbo de mão: cabo de madeira e base */
export function carimbador(c, x, y, s) { c.save(); c.translate(x, y); c.scale(s, s); el(c, 0, -260, 70, 60); c.fillStyle = '#7a3e1a'; c.fill(); ct(c, 6); ret(c, -26, -220, 52, 150, '#7a3e1a', 10, 6); ret(c, -130, -80, 260, 70, '#3a2a1a', 8, 6); ret(c, -140, -14, 280, 22, '#c0231b', 4, 5); c.restore(); }
/* fachada genérica com placa grande (DIP, jornal) */
export function fachada(c, x, yBase, w, h, { cor = '#d8c8a2', placa = '', placa2 = '', corPlaca = '#1a1a1a', corTexto = '#f5c518', seed = 3, luz = 0.3 } = {}) {
  ret(c, x - w / 2, yBase - h, w, h, cor, 0, 6);
  const r = rng(seed); const cols = 5, rows = 3;
  for (let i = 0; i < cols; i++) for (let j = 0; j < rows; j++) { const jx = x - w / 2 + (i + 0.5) * w / cols - 40, jy = yBase - h + 260 + j * 170; ret(c, jx, jy, 80, 120, r() < luz ? '#ffd86a' : '#2a3a5a', 4, 4); ret(c, jx - 8, jy + 116, 96, 14, '#bfae88', 2, 3); }
  ret(c, x - 110, yBase - 300, 220, 300, '#3a1e0c', 8, 6);
  for (let i = 0; i < 3; i++) ret(c, x - w / 2 - 20 - i * 20, yBase - 10 + i * 18, w + 40 + i * 40, 22, '#bfae88', 0, 4);
  if (placa) { ret(c, x - w / 2 + 40, yBase - h + 50, w - 80, 170, corPlaca, 10, 7); txt(c, placa, x, yBase - h + (placa2 ? 115 : 135), { tam: placa2 ? 92 : 120, cor: corTexto, max: w - 130 }); if (placa2) txt(c, placa2, x, yBase - h + 185, { tam: 36, cor: '#fff', peso: 700, max: w - 130 }); }
}
/* caixote de madeira com estêncil */
export function caixote(c, x, y, s, { rotulo = 'ARMAS?', tampa = 0 } = {}) {
  c.save(); c.translate(x, y); c.scale(s, s);
  ret(c, -260, -300, 520, 300, '#b07a3a', 6, 7); for (const k of [-100, 0]) { c.strokeStyle = '#7a4a1e'; c.lineWidth = 5; c.beginPath(); c.moveTo(-260, k - 100); c.lineTo(260, k - 100); c.stroke(); }
  ret(c, -260, -300, 40, 300, '#8a5a28', 0, 5); ret(c, 220, -300, 40, 300, '#8a5a28', 0, 5);
  txt(c, rotulo, 0, -150, { tam: 110, cor: '#1a1a1a', max: 420 });
  c.save(); c.translate(-260, -300); c.rotate(-tampa * 0.5); ret(c, 0, -40, 520, 44, '#c08a4a', 6, 6); c.restore();
  c.restore();
}
/* calendário de parede grande com folha arrancando: ano a -> b (u 0..1) */
export function calendario(c, x, y, w, h, a, b, u, sub = '') {
  const folha = (s, rot, dy, alfa) => { c.save(); c.globalAlpha = alfa; c.translate(x, y - h / 2 + dy); c.rotate(rot); ret(c, -w / 2, 0, w, h, '#fbf6ea', 10, 7); ret(c, -w / 2, 0, w, h * 0.3, '#c0231b', [10, 10, 0, 0], 7); txt(c, String(s), 0, h * 0.15, { tam: h * 0.2, cor: '#fff', max: w - 40 }); if (sub) txt(c, sub, 0, h * 0.42, { tam: h * 0.1, cor: TINTA }); c.fillStyle = '#5a5650'; for (let i = 0; i < 28; i++) c.fillRect(-w / 2 + 40 + (i % 7) * (w - 80) / 7, h * 0.52 + Math.floor(i / 7) * h * 0.11, (w - 80) / 7 - 14, h * 0.07); c.restore(); };
  folha(b, 0, 0, 1);
  if (u < 1) folha(a, u * 0.9, u * u * 1400, 1 - u * 0.3);
  ret(c, x - 60, y - h / 2 - 30, 120, 40, '#3a2a1a', 8, 5);
}
/* urna eleitoral de madeira com cadeado e poeira */
export function urna(c, x, y, s, t = 0, poeira = 1) {
  c.save(); c.translate(x, y); c.scale(s, s);
  ret(c, -230, -380, 460, 380, '#8a5a28', 8, 7); ret(c, -250, -420, 500, 60, '#6a3e1a', 8, 7); ret(c, -90, -400, 180, 18, '#1a0e08', 4, 3);
  txt(c, 'URNA', 0, -230, { tam: 100, cor: '#f3e8cc', borda: 8 });
  /* corrente e cadeado */
  c.strokeStyle = '#8a8c90'; c.lineWidth = 14; for (let i = 0; i < 9; i++) { el(c, -240 + i * 60, -140 + Math.sin(i) * 6, 26, 14); c.stroke(); }
  c.save(); c.translate(0, -100); c.beginPath(); c.arc(0, -40, 46, Math.PI, 0); c.lineWidth = 18; c.strokeStyle = '#9aa0a8'; c.stroke(); ret(c, -70, -40, 140, 120, '#d4a43a', 14, 6); el(c, 0, 10, 14, 14); c.fillStyle = TINTA; c.fill(); c.fillRect(-5, 10, 10, 34); c.restore();
  /* poeira e teia */
  c.fillStyle = `rgba(230,220,200,${0.5 * poeira})`; c.fillRect(-250, -430, 500, 14);
  c.strokeStyle = `rgba(255,255,255,${0.6 * poeira})`; c.lineWidth = 2; for (let i = 0; i < 6; i++) { c.beginPath(); c.moveTo(230, -380); c.lineTo(230 - Math.cos(i * 0.3) * 200, -380 + Math.sin(i * 0.3) * 200); c.stroke(); } for (let k = 1; k < 4; k++) { c.beginPath(); for (let i = 0; i < 6; i++) c[i ? 'lineTo' : 'moveTo'](230 - Math.cos(i * 0.3) * 60 * k, -380 + Math.sin(i * 0.3) * 60 * k); c.stroke(); }
  const r = rng(8); for (let i = 0; i < 26; i++) { const u = (t * 0.15 + r()) % 1; c.fillStyle = `rgba(255,240,210,${0.5 * (1 - u) * poeira})`; el(c, -300 + r() * 600, -500 + u * 500, 4, 4); c.fill(); }
  c.restore();
}
/* escadaria larga (palácio) */
export function escadaria(c, yTopo, n = 7, cor = '#d8ccb0') { for (let i = 0; i < n; i++) { const y = yTopo + i * 70; ret(c, -420, y, 1920, 72, i % 2 ? cor : '#cfc2a4', 0, 5); } }
/* rádio moderno (de carro/painel): mostrador digital */
export function radioModerno(c, x, y, w, h, texto, t, { acende = 1 } = {}) {
  ret(c, x - w / 2, y - h / 2, w, h, '#1c1e24', 30, 8);
  ret(c, x - w / 2 + 40, y - h / 2 + 40, w - 300, h - 80, '#0a1a12', 14, 5);
  c.globalAlpha = acende; txt(c, texto, x - 130, y - 20, { tam: 64, cor: '#5aff9a', max: w - 360, peso: 900 }); txt(c, 'FM  ·  AM  ·  ONLINE', x - 130, y + 50, { tam: 30, cor: '#3aa86a', peso: 700 }); c.globalAlpha = 1;
  for (const k of [-1, 1]) { el(c, x + w / 2 - 130, y + k * 70, 50, 50); c.fillStyle = '#3a3c44'; c.fill(); ct(c, 5); }
}
/* celular com app de rádio */
export function celular(c, x, y, s, texto, t) {
  c.save(); c.translate(x, y); c.scale(s, s);
  ret(c, -150, -300, 300, 600, '#16161a', 40, 7); ret(c, -130, -270, 260, 520, '#26304a', 20, 3);
  txt(c, 'AO VIVO', 0, -210, { tam: 30, cor: '#ff3a2f' }); el(c, 0, -60, 90, 90); c.fillStyle = '#2fae5a'; c.fill(); ct(c, 4);
  ondas(c, 0, -60, t, { r0: 30, passo: 22, cor: '#ffd23a', lw: 6 });
  txt(c, texto, 0, 90, { tam: 34, cor: '#fff', max: 240 }); ret(c, -100, 150, 200, 14, '#4a5470', 7, 0); ret(c, -100, 150, 200 * ((t * 0.1) % 1), 14, '#ff3a2f', 7, 0);
  c.restore();
}
export { bracoAte as braco };

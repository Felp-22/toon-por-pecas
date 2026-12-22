/* Gráficos de tela do caso (desenhados por cima do quadro, no canvas 2D): pílula, crachá, rótulo com linha-guia. */
import { C } from './estilo.js';
const cl = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const ease = u => { u = cl(u); return u * u * (3 - 2 * u); };
const back = u => { u = cl(u); const c = 1.7; return 1 + (c + 1) * Math.pow(u - 1, 3) + c * Math.pow(u - 1, 2); };
function ret(ctx, x, y, w, h, r) { ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath(); }
/* aparece em [a, b]: devolve 0..1 de entrada e saída */
export const janela = (t, a, b, d = 0.25) => Math.min(ease((t - a) / d), ease((b - t) / d));

/* pílula no topo: "• UMA HISTÓRIA REAL · MÉXICO"; brilho 0..1 pisca a última palavra */
export function pilula(ctx, W, H, partes, vis, brilho = 0, yTopo = 0.085) {
  if (vis <= 0) return; const s = W / 1080, fs = 30 * s; ctx.save(); ctx.globalAlpha = vis; ctx.font = `800 ${fs}px Poppins`;
  const txt = partes.join(' · '); const tw = ctx.measureText(txt).width; const w = tw + 90 * s, h = 62 * s, x = (W - w) / 2, y = H * yTopo - (1 - vis) * 20 * s;
  ctx.fillStyle = 'rgba(12,20,34,0.82)'; ret(ctx, x, y, w, h, h / 2); ctx.fill(); ctx.lineWidth = 3 * s; ctx.strokeStyle = 'rgba(255,255,255,0.25)'; ctx.stroke();
  ctx.fillStyle = C.destaque; ctx.beginPath(); ctx.arc(x + 34 * s, y + h / 2, 8 * s, 0, 7); ctx.fill();
  ctx.textBaseline = 'middle'; let cx = x + 56 * s;
  partes.forEach((p, i) => { const seg = (i ? ' · ' : '') + p; const ult = i === partes.length - 1; ctx.fillStyle = ult && brilho > 0 ? mistura('#ffffff', C.destaque, brilho) : '#ffffff'; ctx.fillText(seg, cx, y + h / 2 + 1 * s); cx += ctx.measureText(seg).width; });
  ctx.restore();
}
function mistura(a, b, u) { const p = (c) => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16)); const x = p(a), y = p(b); return `rgb(${x.map((v, i) => Math.round(v + (y[i] - v) * u)).join(',')})`; }

/* crachá: linha pequena laranja (papel) + nome grande branco; entra deslizando da esquerda */
export function cracha(ctx, W, H, papel, nome, vis, y = 0.2) {
  if (vis <= 0) return; const s = W / 1080; ctx.save(); ctx.font = `800 ${66 * s}px Poppins`; const nw = ctx.measureText(nome).width; ctx.font = `800 ${26 * s}px Poppins`; const pw = ctx.measureText(papel).width;
  const w = Math.max(nw, pw + 54 * s) + 70 * s, h = 150 * s; const x = 60 * s - (1 - back(vis)) * (w + 80 * s), yy = H * y;
  ctx.globalAlpha = cl(vis * 2); ctx.fillStyle = C.crachaFundo; ret(ctx, x, yy, w, h, 14 * s); ctx.fill(); ctx.lineWidth = 5 * s; ctx.strokeStyle = C.destaque; ctx.stroke();
  ctx.fillStyle = C.destaque; ctx.fillRect(x + 30 * s, yy + 30 * s, 44 * s, 6 * s);
  ctx.textBaseline = 'alphabetic'; ctx.fillStyle = C.destaque; ctx.font = `800 ${26 * s}px Poppins`; ctx.fillText(papel, x + 84 * s, yy + 42 * s);
  ctx.fillStyle = '#ffffff'; ctx.font = `800 ${66 * s}px Poppins`; ctx.fillText(nome, x + 30 * s, yy + 118 * s);
  ctx.restore();
}

/* rótulo: texto em caixa alta com contorno escuro + linha-guia até um ponto da tela */
export function rotulo(ctx, W, H, texto, alvo, pos, vis) {
  if (vis <= 0) return; const s = W / 1080; ctx.save(); ctx.globalAlpha = cl(vis * 1.5);
  const fs = 48 * s; ctx.font = `800 ${fs}px Poppins`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
  const u = ease(vis); const ex = pos[0] + (alvo[0] - pos[0]) * u, ey = pos[1] + fs * 0.75 + (alvo[1] - pos[1] - fs * 0.75) * u;
  ctx.lineCap = 'round'; ctx.strokeStyle = '#0b0c12'; ctx.lineWidth = 9 * s; ctx.beginPath(); ctx.moveTo(pos[0], pos[1] + fs * 0.75); ctx.lineTo(ex, ey); ctx.stroke();
  ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 4 * s; ctx.stroke();
  ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(ex, ey, 8 * s * u, 0, 7); ctx.fill(); ctx.lineWidth = 3 * s; ctx.strokeStyle = '#0b0c12'; ctx.stroke();
  ctx.strokeStyle = '#0b0c12'; ctx.lineWidth = fs * 0.28; ctx.strokeText(texto, pos[0], pos[1]); ctx.fillStyle = '#ffffff'; ctx.fillText(texto, pos[0], pos[1]);
  ctx.restore();
}

/* vinheta escura nas bordas (profundidade) */
export function vinheta(ctx, W, H, forca) { if (forca <= 0) return; const g = ctx.createRadialGradient(W / 2, H / 2, H * 0.2, W / 2, H / 2, H * 0.75); g.addColorStop(0, 'rgba(5,10,20,0)'); g.addColorStop(1, `rgba(5,10,20,${forca})`); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); }

/* ---------- gráficos do filme inteiro ---------- */
const ESC = '#0b0c12';
function texto(ctx, s, x, y, fs, cor = '#ffffff', peso = 800, borda = 0.26) { ctx.font = `${peso} ${fs}px Poppins`; ctx.lineJoin = 'round'; ctx.strokeStyle = ESC; ctx.lineWidth = fs * borda; ctx.strokeText(s, x, y); ctx.fillStyle = cor; ctx.fillText(s, x, y); }
function cartao(ctx, x, y, w, h, s, cor = 'rgba(12,20,34,0.9)') { ctx.fillStyle = cor; ret(ctx, x, y, w, h, 22 * s); ctx.fill(); ctx.lineWidth = 5 * s; ctx.strokeStyle = 'rgba(255,255,255,0.85)'; ctx.stroke(); }
const pop = (vis) => 0.6 + 0.4 * back(vis);

/* título grande no topo: partes [[texto, cor?]] numa linha; entra com um pulo */
export function titulo(ctx, W, H, partes, vis, y = 0.17, tam = 92) {
  if (vis <= 0) return; const s = W / 1080, fs = tam * s; ctx.save(); ctx.globalAlpha = cl(vis * 2); ctx.textBaseline = 'middle'; ctx.textAlign = 'left'; ctx.font = `800 ${fs}px Poppins`;
  const ws = partes.map(p => ctx.measureText(p[0]).width), tot = ws.reduce((a, b) => a + b, 0) + (partes.length - 1) * fs * 0.28;
  const cabe = Math.min(1, 900 * s / tot); ctx.translate(W / 2, H * y); ctx.scale(pop(vis) * cabe, pop(vis) * cabe); let x = -tot / 2;
  partes.forEach((p, i) => { texto(ctx, p[0], x, 0, fs, p[1] || '#ffffff'); x += ws[i] + fs * 0.28; }); ctx.restore();
}
/* relógio: ponteiro gira conforme 'giro' (voltas); texto embaixo */
export function relogio(ctx, W, H, rotuloTxt, vis, giro, cor = '#ffffff', y = 0.2) {
  if (vis <= 0) return; const s = W / 1080, r = 105 * s; ctx.save(); ctx.globalAlpha = cl(vis * 2); ctx.translate(W / 2, H * y); ctx.scale(pop(vis), pop(vis));
  ctx.fillStyle = '#f4f1e8'; ctx.beginPath(); ctx.arc(0, 0, r, 0, 7); ctx.fill(); ctx.lineWidth = 12 * s; ctx.strokeStyle = ESC; ctx.stroke();
  for (let k = 0; k < 12; k++) { const a = k / 12 * Math.PI * 2; ctx.lineWidth = (k % 3 ? 4 : 8) * s; ctx.beginPath(); ctx.moveTo(Math.sin(a) * r * 0.78, -Math.cos(a) * r * 0.78); ctx.lineTo(Math.sin(a) * r * 0.9, -Math.cos(a) * r * 0.9); ctx.stroke(); }
  const ponteiro = (a, L, w, c) => { ctx.strokeStyle = c; ctx.lineWidth = w * s; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.sin(a) * L, -Math.cos(a) * L); ctx.stroke(); };
  ponteiro(giro * Math.PI * 2 / 12, r * 0.5, 12, ESC); ponteiro(giro * Math.PI * 2, r * 0.75, 8, C.destaque);
  ctx.fillStyle = ESC; ctx.beginPath(); ctx.arc(0, 0, 10 * s, 0, 7); ctx.fill();
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; texto(ctx, rotuloTxt, 0, r + 80 * s, 84 * s, cor); ctx.restore();
}
/* calendário: 7 quadrados; os dias até 'dias' (fracionário) recebem um X */
export function calendario(ctx, W, H, dias, vis, y = 0.17) {
  if (vis <= 0) return; const s = W / 1080, q = 104 * s, g = 16 * s, w = 7 * q + 6 * g; ctx.save(); ctx.globalAlpha = cl(vis * 2); ctx.translate(W / 2, H * y); ctx.scale(pop(vis), pop(vis));
  for (let i = 0; i < 7; i++) { const x = -w / 2 + i * (q + g), u = cl(dias - i);
    ctx.fillStyle = '#f4f1e8'; ret(ctx, x, -q / 2, q, q, 14 * s); ctx.fill(); ctx.lineWidth = 6 * s; ctx.strokeStyle = ESC; ctx.stroke();
    ctx.fillStyle = C.crachaFundo; ret(ctx, x, -q / 2, q, 26 * s, 10 * s); ctx.fill();
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = ESC; ctx.font = `800 ${44 * s}px Poppins`; ctx.fillText(String(i + 1), x + q / 2, 12 * s);
    if (u > 0) { ctx.strokeStyle = '#e0412b'; ctx.lineWidth = 10 * s; ctx.lineCap = 'round'; const a = cl(u * 2), b = cl(u * 2 - 1);
      ctx.beginPath(); ctx.moveTo(x + 18 * s, -q / 2 + 18 * s); ctx.lineTo(x + 18 * s + (q - 36 * s) * a, -q / 2 + 18 * s + (q - 36 * s) * a); ctx.stroke();
      if (b > 0) { ctx.beginPath(); ctx.moveTo(x + q - 18 * s, -q / 2 + 18 * s); ctx.lineTo(x + q - 18 * s - (q - 36 * s) * b, -q / 2 + 18 * s + (q - 36 * s) * b); ctx.stroke(); } } }
  ctx.textAlign = 'center'; texto(ctx, 'DIA ' + Math.max(1, Math.min(7, Math.ceil(dias))), 0, q / 2 + 70 * s, 70 * s); ctx.restore();
}
/* carimbo vermelho: cai grande e assenta torto */
export function carimbo(ctx, W, H, linhas, vis, y = 0.42) {
  if (vis <= 0) return; const s = W / 1080, u = ease(cl(vis * 1.6)); ctx.save(); ctx.globalAlpha = cl(vis * 3); ctx.translate(W / 2, H * y); ctx.rotate(-0.16); const k = 1 + (1 - u) * 1.4; ctx.scale(k, k);
  ctx.font = `800 ${88 * s}px Poppins`; const w = Math.max(...linhas.map(l => ctx.measureText(l).width)) + 80 * s, h = linhas.length * 100 * s + 50 * s;
  ctx.fillStyle = 'rgba(255,255,255,0.12)'; ret(ctx, -w / 2, -h / 2, w, h, 18 * s); ctx.fill();
  ctx.lineWidth = 14 * s; ctx.strokeStyle = '#d8332a'; ret(ctx, -w / 2, -h / 2, w, h, 18 * s); ctx.stroke();
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; linhas.forEach((l, i) => texto(ctx, l, 0, -h / 2 + 75 * s + i * 100 * s, 88 * s, '#ff4a3d', 800, 0.18)); ctx.restore();
}
/* medidor de ar (garrafa deitada) com nível 0..1; cor vira vermelha abaixo de 0,25 */
export function medidor(ctx, W, H, rotuloTxt, nivel, vis, y = 0.2, pisca = 0) {
  if (vis <= 0) return; const s = W / 1080, w = 560 * s, h = 120 * s; ctx.save(); ctx.globalAlpha = cl(vis * 2); ctx.translate(W / 2, H * y); ctx.scale(pop(vis), pop(vis));
  ctx.fillStyle = '#5a5f68'; ret(ctx, w / 2 - 6 * s, -26 * s, 60 * s, 52 * s, 8 * s); ctx.fill(); ctx.lineWidth = 7 * s; ctx.strokeStyle = ESC; ctx.stroke();
  ctx.fillStyle = '#f4f1e8'; ret(ctx, -w / 2, -h / 2, w, h, h / 2); ctx.fill();
  const cor = nivel < 0.25 ? ((pisca && Math.sin(pisca * 18) > 0) ? '#ff7a6e' : '#e0412b') : nivel < 0.5 ? '#f2b030' : '#4cc26a';
  ctx.save(); ret(ctx, -w / 2, -h / 2, w, h, h / 2); ctx.clip(); ctx.fillStyle = cor; ctx.fillRect(-w / 2, -h / 2, w * cl(nivel), h); ctx.restore();
  ctx.lineWidth = 9 * s; ctx.strokeStyle = ESC; ret(ctx, -w / 2, -h / 2, w, h, h / 2); ctx.stroke();
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; texto(ctx, 'AR', 0, 4 * s, 64 * s);
  if (rotuloTxt) texto(ctx, rotuloTxt, 0, h / 2 + 64 * s, 58 * s, C.destaque); ctx.restore();
}
/* bateria da lanterna: nível 0..1 */
export function bateria(ctx, W, H, rotuloTxt, nivel, vis, y = 0.2) {
  if (vis <= 0) return; const s = W / 1080, w = 300 * s, h = 140 * s; ctx.save(); ctx.globalAlpha = cl(vis * 2); ctx.translate(W / 2, H * y); ctx.scale(pop(vis), pop(vis));
  ctx.fillStyle = '#f4f1e8'; ret(ctx, -w / 2, -h / 2, w, h, 18 * s); ctx.fill(); ctx.lineWidth = 10 * s; ctx.strokeStyle = ESC; ctx.stroke();
  ctx.fillStyle = ESC; ret(ctx, w / 2, -h / 5, 24 * s, h * 0.4, 6 * s); ctx.fill();
  const n = Math.ceil(cl(nivel) * 4); ctx.fillStyle = nivel < 0.3 ? '#e0412b' : '#4cc26a'; for (let i = 0; i < n; i++) { ret(ctx, -w / 2 + 18 * s + i * 68 * s, -h / 2 + 18 * s, 56 * s, h - 36 * s, 8 * s); ctx.fill(); }
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; if (rotuloTxt) texto(ctx, rotuloTxt, 0, h / 2 + 70 * s, 70 * s); ctx.restore();
}
/* lista de verificação: itens [texto, vis] com um ✓ verde */
export function checklist(ctx, W, H, itens, y = 0.16) {
  const s = W / 1080; itens.forEach(([txt, vis], i) => { if (vis <= 0) return; ctx.save(); ctx.globalAlpha = cl(vis * 2); const yy = H * y + i * 120 * s; ctx.translate(W / 2 - 170 * s, yy); ctx.scale(pop(vis), pop(vis));
    ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; texto(ctx, txt, 0, 0, 84 * s);
    ctx.font = `800 ${84 * s}px Poppins`; const x = ctx.measureText(txt).width + 40 * s, u = ease(cl(vis * 1.5 - 0.3));
    ctx.fillStyle = '#4cc26a'; ctx.beginPath(); ctx.arc(x + 46 * s, 0, 46 * s * u, 0, 7); ctx.fill(); ctx.lineWidth = 7 * s; ctx.strokeStyle = ESC; ctx.stroke();
    if (u > 0.5) { ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 11 * s; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(x + 26 * s, 2 * s); ctx.lineTo(x + 41 * s, 18 * s); ctx.lineTo(x + 68 * s, -16 * s); ctx.stroke(); } ctx.restore(); });
}
/* mapa visto de cima: labirinto de túneis num cartão; 'u' desenha os traços; ponto vermelho = Erasto */
let MAPA = null;
function gerarMapa() { let sd = 7; const r = () => (sd = (sd * 16807) % 2147483647) / 2147483647; const L = [];
  for (let k = 0; k < 15; k++) { let x = r() * 2 - 1, y = r() * 2 - 1, a = r() * 6.28; const p = [[x, y]]; for (let i = 0; i < 6; i++) { a += (r() - 0.5) * 1.8; x += Math.cos(a) * 0.28; y += Math.sin(a) * 0.28; p.push([Math.max(-1, Math.min(1, x)), Math.max(-1, Math.min(1, y))]); } L.push(p); } return L; }
export function mapa(ctx, W, H, vis, u, t = 0, y = 0.36) {
  if (vis <= 0) return; MAPA = MAPA || gerarMapa(); const s = W / 1080, w = 760 * s, h = 760 * s; ctx.save(); ctx.globalAlpha = cl(vis * 2); ctx.translate(W / 2, H * y); ctx.scale(pop(vis), pop(vis));
  cartao(ctx, -w / 2, -h / 2, w, h, s, 'rgba(10,16,30,0.93)');
  ctx.save(); ret(ctx, -w / 2, -h / 2, w, h, 22 * s); ctx.clip(); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  for (const [lw, cor] of [[46, '#05080f'], [30, '#2a4a6e']]) { ctx.strokeStyle = cor; ctx.lineWidth = lw * s; MAPA.forEach((p, i) => { const n = Math.max(1, Math.round(p.length * cl(u * 1.6 - i * 0.04))); ctx.beginPath(); p.slice(0, n).forEach(([a, b], j) => (j ? ctx.lineTo : ctx.moveTo).call(ctx, a * w * 0.42, b * h * 0.42)); ctx.stroke(); }); }
  ctx.restore();
  const px = 0.05 * w, py = 0.02 * h, b = 1 + 0.25 * Math.sin(t * 8); ctx.fillStyle = '#ff4a3d'; ctx.beginPath(); ctx.arc(px, py, 20 * s * b, 0, 7); ctx.fill(); ctx.lineWidth = 6 * s; ctx.strokeStyle = '#ffffff'; ctx.stroke();
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; [[-0.3, -0.3], [0.32, -0.18], [-0.12, 0.33], [0.3, 0.3]].forEach(([a, c], i) => { const v = cl(u * 3 - 1 - i * 0.3); if (v > 0) texto(ctx, '?', a * w, c * h, 86 * s * v, C.destaque); });
  texto(ctx, 'VISTO DE CIMA', 0, -h / 2 - 60 * s, 62 * s); ctx.restore();
}
/* padrão de busca: ida e volta de parede a parede, desenhado aos poucos */
export function padraoBusca(ctx, W, H, vis, u, y = 0.2) {
  if (vis <= 0) return; const s = W / 1080, w = 520 * s, h = 300 * s; ctx.save(); ctx.globalAlpha = cl(vis * 2); ctx.translate(W / 2 - 150 * s, H * y); ctx.scale(pop(vis), pop(vis));
  cartao(ctx, -w / 2, -h / 2, w, h, s); ctx.strokeStyle = '#9fb3c8'; ctx.lineWidth = 8 * s; ctx.beginPath(); ctx.moveTo(-w / 2 + 40 * s, -h / 2 + 36 * s); ctx.lineTo(w / 2 - 40 * s, -h / 2 + 36 * s); ctx.moveTo(-w / 2 + 40 * s, h / 2 - 36 * s); ctx.lineTo(w / 2 - 40 * s, h / 2 - 36 * s); ctx.stroke();
  const pts = []; for (let i = 0; i <= 8; i++) { const x = -w / 2 + 60 * s + i * (w - 120 * s) / 8; pts.push([x, i % 2 ? h / 2 - 56 * s : -h / 2 + 56 * s]); }
  const n = (pts.length - 1) * cl(u); ctx.strokeStyle = C.cabo; ctx.lineWidth = 10 * s; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.beginPath(); ctx.moveTo(...pts[0]);
  for (let i = 1; i <= Math.floor(n); i++) ctx.lineTo(...pts[i]); const f = n - Math.floor(n), a = pts[Math.floor(n)], b = pts[Math.min(pts.length - 1, Math.floor(n) + 1)]; const e = [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f]; ctx.lineTo(...e); ctx.stroke();
  ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(e[0], e[1], 14 * s, 0, 7); ctx.fill();
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; texto(ctx, 'PADRÃO DE BUSCA', 0, -h / 2 - 56 * s, 60 * s); ctx.textAlign = 'left'; [['PAREDE DIREITA', -h / 2 + 36 * s], ['MEIO', 0], ['PAREDE ESQUERDA', h / 2 - 36 * s]].forEach(([l, yy]) => texto(ctx, l, w / 2 + 20 * s, yy, 34 * s, '#cfe0f0')); ctx.restore();
}
/* balão de fala apontando para um ponto da tela */
export function balao(ctx, W, H, txt, alvo, pos, vis, tam = 70) {
  if (vis <= 0) return; const s = W / 1080, fs = tam * s; ctx.save(); ctx.globalAlpha = cl(vis * 2); ctx.font = `800 ${fs}px Poppins`; const w = ctx.measureText(txt).width + 80 * s, h = fs * 1.7;
  ctx.translate(pos[0], pos[1]); ctx.scale(pop(vis), pop(vis)); const ax = alvo[0] - pos[0], ay = alvo[1] - pos[1];
  ctx.fillStyle = '#ffffff'; ctx.strokeStyle = ESC; ctx.lineWidth = 9 * s; ctx.beginPath(); ctx.moveTo(-30 * s, h / 2 - 4 * s); ctx.lineTo(ax * 0.75, ay * 0.75); ctx.lineTo(30 * s, h / 2 - 4 * s); ctx.closePath(); ctx.fill(); ctx.stroke();
  ret(ctx, -w / 2, -h / 2, w, h, h / 2); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#ffffff'; ctx.fillRect(-34 * s, h / 2 - 14 * s, 68 * s, 12 * s);
  ctx.fillStyle = ESC; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(txt, 0, 4 * s); ctx.restore();
}
/* cartão final "PARTE 2" */
export function cartaoParte(ctx, W, H, vis, t = 0) {
  if (vis <= 0) return; const s = W / 1080; ctx.save(); ctx.globalAlpha = cl(vis * 2); ctx.translate(W / 2, H * 0.4); ctx.scale(pop(vis), pop(vis)); ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  texto(ctx, 'PARTE', 0, -70 * s, 110 * s); texto(ctx, '2', 0, 110 * s, 260 * s, C.destaque, 800, 0.14);
  const u = cl((t % 1.2) / 1.2); ctx.globalAlpha *= 1 - u; ctx.strokeStyle = C.destaque; ctx.lineWidth = 8 * s; ctx.beginPath(); ctx.arc(0, 40 * s, (220 + 200 * u) * s, 0, 7); ctx.stroke(); ctx.restore();
}
/* escuro total por cima de tudo (antes da legenda) */
export function preto(ctx, W, H, v) { if (v <= 0) return; ctx.fillStyle = `rgba(2,3,6,${cl(v)})`; ctx.fillRect(0, 0, W, H); }

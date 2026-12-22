/* Peças de apoio do vídeo inteiro: medidores (água e comida), X vermelho, gota, noite e tinta por cima de um desenho. */
import { W, H, clamp, lerp, suave, mola, acaso, linear, radial, mistura } from '../motor2d.js';

/* Gota (água, suor). r = raio da barriga da gota. */
export function gota(ctx, x, y, r, cor = '#39A8F0', alfa = 1) {
  ctx.save(); ctx.globalAlpha *= alfa; ctx.translate(x, y);
  ctx.beginPath(); ctx.moveTo(0, -r * 1.9); ctx.bezierCurveTo(r * .35, -r * 1.1, r, -r * .45, r, 0); ctx.arc(0, 0, r, 0, Math.PI); ctx.bezierCurveTo(-r, -r * .45, -r * .35, -r * 1.1, 0, -r * 1.9); ctx.closePath();
  ctx.fillStyle = cor; ctx.fill(); ctx.lineWidth = Math.max(2, r * .22); ctx.strokeStyle = 'rgba(12,50,95,.9)'; ctx.stroke();
  ctx.fillStyle = 'rgba(255,255,255,.8)'; ctx.beginPath(); ctx.ellipse(-r * .35, -r * .15, r * .2, r * .34, .4, 0, 7); ctx.fill(); ctx.restore();
}
/* Medidor em pé, no mesmo traço do termômetro. tipo 'agua' (azul, com gota em cima) ou 'comida' (verde, com capim em cima). nivel de 0 a 1. Pisca em vermelho quando está quase vazio.
   Ocupa, com esc = 1: largura 64 e de yTopo até yTopo + 300. */
export function medidor(ctx, x, yTopo, nivel, tipo, t, alfa = 1, esc = 1) {
  if (alfa <= 0) return; nivel = clamp(nivel);
  const L = 64, A = 232, y0 = 62, vazio = nivel < .16, cor = tipo === 'agua' ? '#39A8F0' : '#6DBB3C';
  ctx.save(); ctx.globalAlpha *= alfa; ctx.translate(x, yTopo); ctx.scale(esc, esc);
  if (tipo === 'agua') gota(ctx, 0, 34, 19);
  else { ctx.lineCap = 'round'; for (let i = -2; i <= 2; i++) { for (const [c, lw] of [['#1E1410', 13], [i % 2 ? '#6DBB3C' : '#3C8F2A', 7]]) { ctx.strokeStyle = c; ctx.lineWidth = lw; ctx.beginPath(); ctx.moveTo(i * 4, 50); ctx.quadraticCurveTo(i * 9, 28, i * 15, 8 + Math.abs(i) * 6); ctx.stroke(); } } }
  const caixa = () => { ctx.beginPath(); ctx.roundRect(-L / 2, y0, L, A, 16); };
  if (vazio) { const f = (t * 1.6) % 1; ctx.strokeStyle = `rgba(233,33,43,${.8 * (1 - f)})`; ctx.lineWidth = 7; ctx.beginPath(); ctx.roundRect(-L / 2 - 8 - f * 16, y0 - 8 - f * 16, L + 16 + f * 32, A + 16 + f * 32, 22); ctx.stroke(); }
  caixa(); ctx.fillStyle = '#fff'; ctx.fill(); ctx.lineWidth = 9; ctx.strokeStyle = '#1E1410'; ctx.stroke(); caixa(); ctx.fillStyle = '#fff'; ctx.fill();
  ctx.save(); caixa(); ctx.clip(); const topo = y0 + A - nivel * A; ctx.fillStyle = vazio ? '#E9212B' : cor; ctx.fillRect(-L / 2, topo, L, y0 + A - topo);
  ctx.fillStyle = 'rgba(255,255,255,.35)'; ctx.fillRect(-L / 2 + 8, y0, 9, A); ctx.restore();
  ctx.strokeStyle = '#1E1410'; ctx.lineWidth = 3; for (let i = 1; i < 4; i++) { ctx.beginPath(); ctx.moveTo(L / 2 - 20, y0 + i * A / 4); ctx.lineTo(L / 2 - 4, y0 + i * A / 4); ctx.stroke(); }
  ctx.restore();
}
/* X vermelho de "deu errado". k de 0 a 1 é a entrada (pula e assenta). tam = lado do X. */
export function xis(ctx, x, y, tam, k, alfa = 1) {
  if (k <= 0 || alfa <= 0) return; const s = mola(clamp(k));
  ctx.save(); ctx.globalAlpha *= alfa; ctx.translate(x, y); ctx.scale(s, s); ctx.lineCap = 'round';
  for (const [cor, lw] of [['#fff', tam * .34], ['#1E1410', tam * .28], ['#E9212B', tam * .17]]) { ctx.strokeStyle = cor; ctx.lineWidth = lw; ctx.beginPath(); ctx.moveTo(-tam / 2, -tam / 2); ctx.lineTo(tam / 2, tam / 2); ctx.moveTo(tam / 2, -tam / 2); ctx.lineTo(-tam / 2, tam / 2); ctx.stroke(); }
  ctx.restore();
}
/* Noite: pinte por cima do céu de dia (depois de ceu() e antes das dunas). k de 0 (dia) a 1 (noite). Lua e estrelas ficam acima do horizonte hz. */
export function ceuNoite(ctx, hz, k, t, lua = [300, 420]) {
  if (k <= 0) return; ctx.save(); ctx.globalAlpha *= clamp(k);
  ctx.fillStyle = linear(ctx, 0, 0, 0, hz, [[0, '#0B1640'], [.6, '#1D2F6B'], [1, '#3A4E8C']]); ctx.fillRect(-200, -200, W + 400, hz + 200);
  for (let i = 0; i < 46; i++) { const x = acaso(i * 3.1) * W, y = 240 + acaso(i * 7.7) * (hz - 300), r = 2 + acaso(i * 1.9) * 3.2; ctx.fillStyle = `rgba(255,255,235,${.55 + .45 * Math.sin(t * 2.2 + i * 1.7)})`; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill(); }
  const [lx, ly] = lua; ctx.fillStyle = radial(ctx, lx, ly, 20, 230, [[0, 'rgba(240,244,255,.45)'], [1, 'rgba(240,244,255,0)']]); ctx.beginPath(); ctx.arc(lx, ly, 230, 0, 7); ctx.fill();
  ctx.fillStyle = '#F3F1DC'; ctx.beginPath(); ctx.arc(lx, ly, 74, 0, 7); ctx.fill(); ctx.fillStyle = 'rgba(190,190,170,.55)'; for (const [dx, dy, r] of [[-22, -18, 15], [24, 10, 11], [-6, 30, 9]]) { ctx.beginPath(); ctx.arc(lx + dx, ly + dy, r, 0, 7); ctx.fill(); }
  ctx.restore();
}
/* Noite, segunda parte: véu azul escuro por cima da cena inteira (chão, bicho). Pinte por último, antes dos medidores. */
export function veuNoite(ctx, k) { if (k <= 0) return; k = clamp(k); ctx.save(); ctx.globalCompositeOperation = 'multiply'; ctx.fillStyle = mistura('#FFFFFF', '#7C8FD0', k); ctx.fillRect(-300, -300, W + 600, H + 600);
  ctx.globalCompositeOperation = 'source-over'; ctx.fillStyle = `rgba(14,24,84,${.34 * k})`; ctx.fillRect(-300, -300, W + 600, H + 600); ctx.restore(); }   // a segunda demão azul tira o tom oliva que a areia amarela dava

/* Desenha uma coisa e pinta POR CIMA SÓ DELA (não do fundo). Ex.: bicho cinza, bicho alaranjado, capa de gordura.
   tingido(ctx, c => animal(c, {...}), c => { c.fillStyle = 'rgba(120,120,120,.8)'; c.fillRect(-300, -300, 1700, 2600); });
   desenha(c) e tinta(c) recebem um contexto com a MESMA transformação do ctx (mesmas medidas de mundo). A tinta só pega onde o desenho tem pixel. */
const telas = {};
export function tingido(ctx, desenha, tinta, alfa = 1, chave = 'a', contorno = null) {   // contorno = {cor, px}: risco por fora da silhueta inteira
  const base = ctx.canvas, tela = telas[chave] || (telas[chave] = document.createElement('canvas'));
  if (tela.width !== base.width || tela.height !== base.height) { tela.width = base.width; tela.height = base.height; }
  const c = tela.getContext('2d'); c.setTransform(1, 0, 0, 1, 0, 0); c.globalCompositeOperation = 'source-over'; c.globalAlpha = 1; c.clearRect(0, 0, tela.width, tela.height);
  c.save(); c.setTransform(ctx.getTransform()); const r = desenha(c); c.restore();
  if (tinta) { c.save(); c.setTransform(ctx.getTransform()); c.globalCompositeOperation = 'source-atop'; tinta(c); c.restore(); }
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha *= alfa;
  if (contorno) { const d = contorno.px * base.width / W; ctx.shadowColor = contorno.cor; ctx.shadowBlur = 0; for (const [dx, dy] of [[d, 0], [-d, 0], [0, d], [0, -d]]) { ctx.shadowOffsetX = dx; ctx.shadowOffsetY = dy; ctx.drawImage(tela, 0, 0); } ctx.shadowColor = 'transparent'; }
  ctx.drawImage(tela, 0, 0); ctx.restore();
  return r;
}

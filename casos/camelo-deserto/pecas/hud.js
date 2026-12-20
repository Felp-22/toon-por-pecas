/* Sinais gráficos por cima da cena: termômetro, setas de "abre" e título do topo. */
import { clamp, mistura, textoContornado } from '../motor2d.js';

export function corDoNivel(n) { return n < .5 ? mistura('#35C759', '#F6B700', clamp((n - .3) / .2)) : mistura('#F6B700', '#E9212B', clamp((n - .62) / .16)); }
export function termometro(ctx, x, yTopo, nivel, t, alfa = 1, esc = 1) {
  if (alfa <= 0) return;
  const alt = 196, rb = 27, lt = 13, yb = alt + 14, cor = corDoNivel(nivel);
  ctx.save(); ctx.globalAlpha = alfa; ctx.translate(x, yTopo); ctx.scale(esc, esc);
  if (nivel > .8) for (let i = 0; i < 2; i++) { const f = (t * 1.5 + i * .5) % 1; ctx.strokeStyle = `rgba(233,33,43,${.75 * (1 - f)})`; ctx.lineWidth = 6; ctx.beginPath(); ctx.arc(0, yb, rb + 6 + f * 26, 0, 7); ctx.stroke(); }
  const tubo = () => { ctx.beginPath(); ctx.arc(0, lt, lt, Math.PI, 0); ctx.lineTo(lt, yb - rb * .8); ctx.arc(0, yb, rb, -1.05, Math.PI + 1.05); ctx.closePath(); };
  tubo(); ctx.fillStyle = '#fff'; ctx.fill(); ctx.lineWidth = 9; ctx.strokeStyle = '#1E1410'; ctx.stroke(); tubo(); ctx.fillStyle = '#fff'; ctx.fill();
  ctx.save(); tubo(); ctx.clip(); const topo = yb - rb - clamp(nivel) * (alt - rb - 8); ctx.fillStyle = cor; ctx.fillRect(-7, topo, 14, yb - topo); ctx.beginPath(); ctx.arc(0, yb, rb - 6, 0, 7); ctx.fill(); ctx.restore();
  ctx.strokeStyle = '#1E1410'; ctx.lineWidth = 3; for (let i = 0; i < 6; i++) { ctx.beginPath(); ctx.moveTo(lt + 2, 34 + i * 26); ctx.lineTo(lt + 14, 34 + i * 26); ctx.stroke(); }
  ctx.fillStyle = 'rgba(255,255,255,.75)'; ctx.beginPath(); ctx.arc(-8, yb - 8, 6, 0, 7); ctx.fill();
  ctx.restore();
}
function seta(ctx, x, y, dir, esc = 1) {
  ctx.save(); ctx.translate(x, y); ctx.scale(dir * esc, esc);
  ctx.beginPath(); ctx.moveTo(-34, -9); ctx.lineTo(8, -9); ctx.lineTo(8, -24); ctx.lineTo(40, 0); ctx.lineTo(8, 24); ctx.lineTo(8, 9); ctx.lineTo(-34, 9); ctx.closePath();
  ctx.lineJoin = 'round'; ctx.lineWidth = 12; ctx.strokeStyle = '#000'; ctx.stroke(); ctx.fillStyle = '#fff'; ctx.fill(); ctx.restore();
}
export function setasAbre(ctx, x, y, meia, t, alfa, esc = 1) { if (alfa <= 0) return; const vai = Math.sin(t * 9) * 7 + 8; ctx.save(); ctx.globalAlpha = alfa; seta(ctx, x - meia - vai, y, -1, esc); seta(ctx, x + meia + vai, y, 1, esc); ctx.restore(); }
export function titulo(ctx, partes, x, y, tam, alfa) {
  if (alfa <= 0) return; ctx.save(); ctx.globalAlpha = alfa; ctx.font = `800 ${tam}px Poppins`; ctx.wordSpacing = `${tam * .2}px`;
  const esp = tam * .5, l0 = ctx.measureText(partes[0]).width, l1 = ctx.measureText(partes[1]).width, x0 = x - (l0 + esp + l1) / 2;
  textoContornado(ctx, partes[0], x0, y, tam, '#FFFFFF', { alinha: 'left', contorno: .24 }); textoContornado(ctx, partes[1], x0 + l0 + esp, y, tam, '#FFE500', { alinha: 'left', contorno: .24 }); ctx.restore();
  return l0 + esp + l1;
}

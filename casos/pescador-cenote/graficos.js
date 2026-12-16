/* Gráficos de tela do caso (desenhados por cima do quadro, no canvas 2D): pílula, crachá, rótulo com linha-guia. */
import { C } from './estilo.js';
const cl = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const ease = u => { u = cl(u); return u * u * (3 - 2 * u); };
const back = u => { u = cl(u); const c = 1.7; return 1 + (c + 1) * Math.pow(u - 1, 3) + c * Math.pow(u - 1, 2); };
function ret(ctx, x, y, w, h, r) { ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath(); }
/* aparece em [a, b]: devolve 0..1 de entrada e saída */
export const janela = (t, a, b, d = 0.25) => Math.min(ease((t - a) / d), ease((b - t) / d));

/* pílula no topo: "• UMA HISTÓRIA REAL · MÉXICO"; brilho 0..1 pisca a última palavra */
export function pilula(ctx, W, H, partes, vis, brilho = 0) {
  if (vis <= 0) return; const s = W / 1080, fs = 30 * s; ctx.save(); ctx.globalAlpha = vis; ctx.font = `800 ${fs}px Poppins`;
  const txt = partes.join(' · '); const tw = ctx.measureText(txt).width; const w = tw + 90 * s, h = 62 * s, x = (W - w) / 2, y = H * 0.085 - (1 - vis) * 20 * s;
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
  const w = Math.max(nw, pw) + 70 * s, h = 150 * s; const x = 60 * s - (1 - back(vis)) * (w + 80 * s), yy = H * y;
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

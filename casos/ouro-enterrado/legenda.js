/* Legenda do caso: blocos curtos (até 2 linhas), palavra-chave em amarelo, dentro da área segura.
   Entrada: narracao/palavras.txt ("palavra|inicio|fim;..."; '*' antes da palavra = destaque). */
import { LEGENDA as E } from './estilo.js';
const LIGA = ['e', 'o', 'a', 'de', 'do', 'da', 'no', 'na', 'um', 'uma', 'se', 'por', 'pro', 'que', 'os', 'as'];
export function blocos(txt) {
  const ws = txt.trim().split(';').map(s => { const [w, a, b] = s.split('|'); return { w: w.replace(/^\*/, ''), k: w.startsWith('*'), a: +a, b: +b }; });
  const out = []; let cur = null;
  for (const x of ws) {
    if (!cur) cur = { ws: [], a: x.a };
    const len = cur.ws.map(w => w.w).join(' ').length + x.w.length;
    if (cur.ws.length && len > 30) { const leva = []; while (cur.ws.length > 1 && LIGA.includes(cur.ws[cur.ws.length - 1].w.toLowerCase())) leva.unshift(cur.ws.pop()); cur.b = cur.ws[cur.ws.length - 1].b; out.push(cur); cur = { ws: leva, a: leva.length ? leva[0].a : x.a }; }
    cur.ws.push(x); cur.b = x.b;
    if (/[.!?:]["”]?$/.test(x.w) || (/,$/.test(x.w) && cur.ws.length >= 3)) { out.push(cur); cur = null; }
  }
  if (cur) out.push(cur);
  out.forEach((c, i) => { c.fim = Math.min(i + 1 < out.length ? out[i + 1].a : 99, c.b + 0.5); });
  return out;
}
export function desenhar(ctx, bl, t) {
  const c = bl.find(k => t >= k.a - 0.03 && t < k.fim); if (!c) return;
  const age = t - c.a, s = age < 0.12 ? 0.82 + 0.18 * Math.max(0, age) / 0.12 : 1;
  ctx.save(); ctx.font = `${E.peso} ${E.tamanho}px ${E.fonte}`; ctx.textBaseline = 'middle';
  /* quebra em linhas pela largura */
  const linhas = [[]]; const esp = ctx.measureText(' ').width;
  for (const w of c.ws) { const L = linhas[linhas.length - 1]; const larg = L.reduce((a, x) => a + ctx.measureText(x.w).width + esp, 0) + ctx.measureText(w.w).width; if (L.length && larg > E.largura) linhas.push([w]); else L.push(w); }
  ctx.translate(E.centroX, E.centroY); ctx.scale(s, s);
  const y0 = -(linhas.length - 1) * E.entrelinha / 2;
  linhas.forEach((L, i) => {
    const tot = L.reduce((a, x) => a + ctx.measureText(x.w).width, 0) + esp * (L.length - 1); let x = -tot / 2;
    for (const w of L) {
      ctx.lineJoin = 'round'; ctx.lineWidth = 9; ctx.strokeStyle = 'rgba(25,15,8,0.85)'; ctx.strokeText(w.w, x, y0 + i * E.entrelinha);
      ctx.shadowColor = E.sombra; ctx.shadowBlur = 14; ctx.shadowOffsetY = 4; ctx.fillStyle = w.k ? E.destaque : E.cor; ctx.fillText(w.w, x, y0 + i * E.entrelinha); ctx.shadowColor = 'transparent';
      x += ctx.measureText(w.w).width + esp;
    }
  });
  ctx.restore();
}

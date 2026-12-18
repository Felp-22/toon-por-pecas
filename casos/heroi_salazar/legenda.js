/* Legenda e tarja (mesmo desenho do ditador-palmas/montagem.js, aprovado no Stálin). */
import { LEG, TARJA } from './estilo.js';
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));

/* blocos de 1 a 3 palavras, quebrando em pontuação; até LEG.maxChars caracteres */
export function blocosLegenda(pal) {
  const out = []; let cur = null;
  for (const [w0, a, b] of pal) {
    const w = w0.toUpperCase(); const limpa = w.replace(/[.,:!?]/g, '');
    if (cur && ([...cur.w, limpa].join(' ').length > LEG.maxChars || cur.w.length >= LEG.maxPalavras)) {
      const leva = []; while (cur.w.length > 1 && LEG.ligacao.includes(cur.w[cur.w.length - 1].toLowerCase())) leva.unshift(cur.w.pop());
      out.push(cur); cur = { w: leva, a: leva.length ? cur.fimLiga : a, b };
    }
    if (!cur) cur = { w: [], a, b };
    cur.w.push(limpa + (w.endsWith('?') ? '?' : '')); cur.b = b; cur.fimLiga = a;
    if (/[.,:!?]$/.test(w0)) { out.push(cur); cur = null; }
  }
  if (cur) out.push(cur);
  for (let i = 0; i < out.length; i++) out[i].ate = i + 1 < out.length ? Math.min(out[i + 1].a, out[i].b + 0.6) : out[i].b + 0.6;
  return out;
}
export function desenharLegenda(ctx, blocos, t, vermelha = null) {
  const c = blocos.find(x => t >= x.a - 0.03 && t < x.ate); if (!c) return;
  const age = t - c.a; const pop = age < 0.09 ? 0.86 + 0.14 * clamp(age / 0.09) : 1;
  let fs = LEG.size; ctx.font = `${LEG.peso} ${fs}px ${LEG.fonte}`;
  const partes = c.w.map(w => ({ w, red: vermelha ? vermelha(c.a) : false }));
  const esp = fs * 0.28; const medir = () => partes.reduce((s, p) => s + ctx.measureText(p.w).width, 0) + esp * (partes.length - 1);
  let L = medir(); if (L > LEG.larg) { fs = Math.floor(fs * LEG.larg / L); ctx.font = `${LEG.peso} ${fs}px ${LEG.fonte}`; L = medir(); }
  ctx.save(); ctx.translate(LEG.x, LEG.y); ctx.scale(pop, pop); ctx.textBaseline = 'middle'; ctx.textAlign = 'left';
  let x = -L / 2;
  for (const p of partes) {
    ctx.lineJoin = 'round'; ctx.lineWidth = fs * 0.16; ctx.strokeStyle = '#0b0708';
    ctx.shadowColor = p.red ? 'rgba(255,40,40,.55)' : 'rgba(0,0,0,.85)'; ctx.shadowBlur = fs * 0.35; ctx.strokeText(p.w, x, 0);
    ctx.shadowBlur = 0; ctx.fillStyle = p.red ? '#ff2a2f' : '#ffffff'; ctx.fillText(p.w, x, 0);
    x += ctx.measureText(p.w).width + esp;
  }
  ctx.restore();
}
/* tarja da marca e, logo abaixo, o gancho do tema (aparece já no primeiro segundo) */
/* BRIEF 18/12 20:37: no gancho (fala 1 e o nome, até 5,6 s) a tarja do topo é "QUEM MANDA NA SUA VIDA?" (nunca "LADO SOMBRIO"), largura máxima 860 px */
const TARJA_GANCHO = 'QUEM MANDA NA SUA VIDA?', FIM_GANCHO = 5.59;
export function desenharTarja(ctx, t, gancho = null) {
  const noGancho = t < FIM_GANCHO, texto = noGancho ? TARJA_GANCHO : TARJA.texto;
  if (noGancho) gancho = null;
  ctx.save(); ctx.font = `900 64px Poppins`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  const k = Math.min(1, 860 / ctx.measureText(texto).width); if (k < 1) ctx.font = `900 ${Math.floor(64 * k)}px Poppins`;
  const x = 505; ctx.lineJoin = 'round'; ctx.lineWidth = 10; ctx.strokeStyle = '#1a0304'; ctx.shadowColor = 'rgba(255,30,30,.9)'; ctx.shadowBlur = 28; ctx.strokeText(texto, x, TARJA.y);
  ctx.shadowBlur = 0; ctx.fillStyle = '#ff2b30'; ctx.fillText(texto, x, TARJA.y);
  if (gancho) { ctx.font = '700 44px Poppins'; ctx.lineWidth = 8; ctx.strokeStyle = '#0b0708'; ctx.shadowColor = 'rgba(0,0,0,.9)'; ctx.shadowBlur = 16; ctx.strokeText(gancho, x, TARJA.y + 70); ctx.shadowBlur = 0; ctx.fillStyle = '#ffffff'; ctx.fillText(gancho, x, TARJA.y + 70); }
  ctx.restore();
}

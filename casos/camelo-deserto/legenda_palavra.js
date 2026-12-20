/* Legenda de uma palavra por vez, com contorno preto grosso; a palavra-chave sai amarela, maiúscula e maior.
   Candidata a subir para o núcleo quando um segundo vídeo usar (a legenda do núcleo junta blocos e não tem contorno nem destaque). */
import { textoContornado } from './motor2d.js';
export function prepararLegenda(palavras, minimo = 0.17) {
  const b = palavras.map(p => ({ w: p.chave ? p.w.toUpperCase() : p.w, a: p.a, fim: p.b, chave: p.chave, fimFrase: p.fimFrase }));
  for (let i = 0; i < b.length; i++) b[i].ate = i + 1 < b.length ? Math.min(b[i + 1].a, b[i].fim + (b[i].chave ? 0.9 : 0.45)) : b[i].fim + 0.1;
  for (let i = 1; i < b.length; i++) if (b[i].ate - b[i].a < minimo) {       // palavra curta ("um", "o", "na"): toma um pouco da anterior e da seguinte
    const antes = Math.min((minimo - (b[i].ate - b[i].a)) / 2, 0.05, Math.max(0, b[i - 1].ate - b[i - 1].a - minimo)); b[i].a -= antes; b[i - 1].ate = Math.min(b[i - 1].ate, b[i].a);
    const prox = b[i + 1]; if (prox && prox.a <= b[i].ate + 1e-6) { const depois = Math.min(minimo - (b[i].ate - b[i].a), 0.07, Math.max(0, prox.ate - prox.a - minimo)); b[i].ate += depois; prox.a = b[i].ate; } }
  return b;
}
export function desenharLegendaPalavra(ctx, blocos, t, e) {
  const c = blocos.find(k => t >= k.a && t < k.ate); if (!c) return null;
  const idade = t - c.a, pulo = idade < 0.08 ? 0.86 + 0.14 * idade / 0.08 : 1;
  let tam = c.chave ? e.tamanhoChave : e.tamanho;
  ctx.save(); ctx.font = `${e.peso} ${tam}px ${e.fonte}`; const larg = ctx.measureText(c.w).width + tam * .2; ctx.restore();
  if (larg > e.largura) tam *= e.largura / larg;
  ctx.save(); ctx.translate(e.x, e.y); ctx.scale(pulo, pulo);
  textoContornado(ctx, c.w, 0, 0, tam, c.chave ? '#FFE500' : '#FFFFFF', { contorno: .22, fonte: e.fonte, peso: e.peso });
  ctx.restore();
  return { texto: c.w, largura: Math.min(larg, e.largura), tamanho: tam, chave: c.chave, idade };
}

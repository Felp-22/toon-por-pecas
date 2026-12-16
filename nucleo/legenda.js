/* Legenda palavra por palavra. Entrada: "palavra|inicio|fim;..." (vírgula ou ponto decimal).
   Blocos de até `maxChars` caracteres ou `maxPalavras` palavras; palavras curtas de ligação passam para o bloco seguinte.
   Contorno opcional: `contorno` (cor) e `contornoLargura` (fração do tamanho da fonte) desenham uma borda escura em volta
   das letras, para a legenda ficar legível sobre qualquer fundo (claro, escuro ou cheio de detalhe). Sem `contorno`, nada muda. */
export const LEGENDA_PADRAO = { fonte: 'Poppins', peso: 800, tamanho: 0.082, altura: 0.715, cor: '#ffffff', sombra: 'rgba(0,0,0,0.6)', maxChars: 16, maxPalavras: 3, ligacao: ['de', 'do', 'um', 'a', 'o'] };
export function blocosDeLegenda(txt, duracao, e = LEGENDA_PADRAO) {
  const words = txt.trim().split(';').map(s => { const [w, a, b] = s.split('|'); return { w, a: +a.replace(',', '.'), b: +b.replace(',', '.') }; }).filter(x => x.a < duracao && !x.w.startsWith('['));
  const out = []; let cur = null;
  for (const x of words) { const clean = x.w.replace(/[.,:!?]/g, ''); if (!cur) cur = { words: [], a: x.a, b: x.b };
    if (cur.words.length && ([...cur.words, clean].join(' ').length > e.maxChars || cur.words.length >= e.maxPalavras)) { const carry = []; while (cur.words.length > 1 && e.ligacao.includes(cur.words[cur.words.length - 1])) carry.unshift(cur.words.pop()); out.push(cur); cur = { words: carry, a: x.a, b: x.b }; }
    cur.words.push(clean); cur.b = x.b; if (/[.,:!?]$/.test(x.w)) { out.push(cur); cur = null; } }
  if (cur) out.push(cur);
  let k = 0; for (const c of out) { c.a = words[k].a; k += c.words.length; c.b = words[k - 1].b; }
  for (let i = 0; i < out.length; i++) { out[i].text = out[i].words.join(' '); out[i].next = i + 1 < out.length ? out[i + 1].a : 99; }
  return out;
}
export function desenharLegenda(ctx, W, H, blocos, t, e = LEGENDA_PADRAO) {
  const c = blocos.find(k => t >= k.a - 0.02 && t < k.next); if (!c) return;
  const age = t - c.a; const s = age < 0.1 ? 0.85 + 0.15 * age / 0.1 : 1; const fs = Math.round(W * e.tamanho);
  ctx.save(); ctx.translate(W / 2, H * e.altura); ctx.scale(s, s); ctx.font = `${e.peso} ${fs}px ${e.fonte}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  const m = ctx.measureText(c.text).width; if (m > W * 0.9) ctx.scale(W * 0.9 / m, W * 0.9 / m);
  ctx.shadowColor = e.sombra; ctx.shadowBlur = fs * 0.22; ctx.shadowOffsetY = fs * 0.07;
  if (e.contorno) desenharContorno(ctx, c.text, 0, 0, fs, e);
  ctx.fillStyle = e.cor; ctx.fillText(c.text, 0, 0); ctx.restore();
}
/* Borda escura em volta do texto (usa a fonte e o alinhamento já definidos no ctx). Desenhada antes do preenchimento. */
export function desenharContorno(ctx, texto, x, y, fs, e = {}) {
  ctx.save(); ctx.lineJoin = 'round'; ctx.miterLimit = 2; ctx.strokeStyle = e.contorno || '#000000';
  ctx.lineWidth = fs * (e.contornoLargura ?? 0.16); ctx.strokeText(texto, x, y); ctx.restore();
}
export async function carregarFonte(nome, url, peso = 800) { const f = new FontFace(nome, `url(${url})`, { weight: String(peso) }); await f.load(); document.fonts.add(f); }

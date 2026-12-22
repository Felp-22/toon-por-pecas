/* Legenda palavra por palavra. Entrada: "palavra|inicio|fim;..." (vírgula ou ponto decimal).
   Blocos de até `maxChars` caracteres ou `maxPalavras` palavras; palavras curtas de ligação passam para o bloco seguinte.
   Opcional no estilo: segura (s) = tempo máximo na tela depois da última palavra do bloco; contorno {cor, largura (fração da fonte)} para ler em qualquer fundo; destaques {palavra: cor} pinta palavras-chave. */
export const LEGENDA_PADRAO = { fonte: 'Poppins', peso: 800, tamanho: 0.082, altura: 0.715, cor: '#ffffff', sombra: 'rgba(0,0,0,0.6)', maxChars: 16, maxPalavras: 3, ligacao: ['de', 'do', 'um', 'a', 'o'] };
export function blocosDeLegenda(txt, duracao, e = LEGENDA_PADRAO) {
  const words = txt.trim().split(';').map(s => { const [w, a, b] = s.split('|'); return { w, a: +a.replace(',', '.'), b: +b.replace(',', '.') }; }).filter(x => x.a < duracao && !x.w.startsWith('['));
  const out = []; let cur = null;
  for (const x of words) { const clean = x.w.replace(/[.,:!?]/g, ''); if (!cur) cur = { words: [], a: x.a, b: x.b };
    if (cur.words.length && ([...cur.words, clean].join(' ').length > e.maxChars || cur.words.length >= e.maxPalavras)) { const carry = []; while (cur.words.length > 1 && e.ligacao.includes(cur.words[cur.words.length - 1])) carry.unshift(cur.words.pop()); out.push(cur); cur = { words: carry, a: x.a, b: x.b }; }
    cur.words.push(clean); cur.b = x.b; if (/[.,:!?]$/.test(x.w)) { out.push(cur); cur = null; } }
  if (cur) out.push(cur);
  let k = 0; for (const c of out) { c.a = words[k].a; k += c.words.length; c.b = words[k - 1].b; }
  for (let i = 0; i < out.length; i++) { out[i].text = out[i].words.join(' '); out[i].next = Math.min(i + 1 < out.length ? out[i + 1].a : 99, out[i].b + (e.segura ?? 99)); }
  return out;
}
export function desenharLegenda(ctx, W, H, blocos, t, e = LEGENDA_PADRAO) {
  const c = blocos.find(k => t >= k.a - 0.02 && t < k.next); if (!c) return;
  const age = t - c.a; const s = age < 0.1 ? 0.85 + 0.15 * age / 0.1 : 1; const fs = Math.round(W * e.tamanho);
  ctx.save(); ctx.translate(W * (e.centroX ?? 0.5), H * e.altura); ctx.scale(s, s); ctx.font = `${e.peso} ${fs}px ${e.fonte}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  const m = ctx.measureText(c.text).width; const max = W * (e.larguraMax ?? 0.9); if (m > max) ctx.scale(max / m, max / m);
  if (!e.contorno && !e.destaques) { ctx.shadowColor = e.sombra; ctx.shadowBlur = fs * 0.22; ctx.shadowOffsetY = fs * 0.07; ctx.fillStyle = e.cor; ctx.fillText(c.text, 0, 0); ctx.restore(); return; }
  const ws = c.text.split(' '), sp = ctx.measureText(' ').width, lw = ws.map(w => ctx.measureText(w).width); let x = -m / 2; ctx.textAlign = 'left'; ctx.lineJoin = 'round';
  const pos = ws.map((w, i) => { const p = x; x += lw[i] + sp; return p; });
  ctx.shadowColor = e.sombra; ctx.shadowBlur = fs * 0.18; ctx.shadowOffsetY = fs * 0.06;
  if (e.contorno) { ctx.strokeStyle = e.contorno.cor; ctx.lineWidth = fs * e.contorno.largura; ws.forEach((w, i) => ctx.strokeText(w, pos[i], 0)); ctx.shadowColor = 'transparent'; }
  const dest = e.destaques || {}; ws.forEach((w, i) => { ctx.fillStyle = dest[w.toLowerCase()] || e.cor; ctx.fillText(w, pos[i], 0); }); ctx.restore();
}
export async function carregarFonte(nome, url, peso = 800) { const f = new FontFace(nome, `url(${url})`, { weight: String(peso) }); await f.load(); document.fonts.add(f); }

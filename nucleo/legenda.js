/* Legenda palavra por palavra. Entrada: "palavra|inicio|fim;..." (vírgula ou ponto decimal).
   Blocos de até `maxChars` caracteres ou `maxPalavras` palavras; palavras curtas de ligação passam para o bloco seguinte. */
export const LEGENDA_PADRAO = { fonte: 'Poppins', peso: 800, tamanho: 0.082, altura: 0.715, cor: '#ffffff', sombra: 'rgba(0,0,0,0.6)', maxChars: 16, maxPalavras: 3, ligacao: ['de', 'do', 'um', 'a', 'o'] };
export function blocosDeLegenda(txt, duracao, e = LEGENDA_PADRAO) {
  const words = txt.trim().split(';').map(s => { const [w, a, b] = s.split('|'); return { w, a: +a.replace(',', '.'), b: +b.replace(',', '.') }; }).filter(x => x.a < duracao && !x.w.startsWith('['));
  const out = []; let cur = null;
  for (const x of words) { const clean = x.w.replace(/[.,:!?]/g, ''); if (!cur) cur = { words: [], a: x.a, b: x.b };
    if (cur.words.length && ([...cur.words, clean].join(' ').length > e.maxChars || cur.words.length >= e.maxPalavras)) { const carry = []; while (cur.words.length > 1 && e.ligacao.includes(cur.words[cur.words.length - 1])) carry.unshift(cur.words.pop()); out.push(cur); cur = { words: carry, a: x.a, b: x.b }; }
    cur.words.push(clean); cur.b = x.b; if (/[.,:!?]$/.test(x.w)) { out.push(cur); cur = null; } }
  if (cur) out.push(cur);
  let k = 0; for (const c of out) { c.a = words[k].a; c.tempos = words.slice(k, k + c.words.length).map(x => x.a); k += c.words.length; c.b = words[k - 1].b; }
  for (let i = 0; i < out.length; i++) { out[i].text = out[i].words.join(' '); out[i].next = i + 1 < out.length ? out[i + 1].a : 99; }
  return out;
}
export function desenharLegenda(ctx, W, H, blocos, t, e = LEGENDA_PADRAO) {
  const c = blocos.find(k => t >= k.a - 0.02 && t < k.next); if (!c) return;
  const age = t - c.a; const s = age < 0.1 ? 0.85 + 0.15 * age / 0.1 : 1; const fs = Math.round(W * e.tamanho);
  ctx.save(); ctx.translate(W * (e.centroX ?? 0.5), H * e.altura); ctx.scale(s, s); ctx.font = `${e.peso} ${fs}px ${e.fonte}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  const m = ctx.measureText(c.text).width; const lim = W * (e.largura ?? 0.9); if (m > lim) ctx.scale(lim / m, lim / m);
  ctx.shadowColor = e.sombra; ctx.shadowBlur = fs * 0.22; ctx.shadowOffsetY = fs * 0.07;
  /* contorno opcional (fração do tamanho da letra): mantém a legenda legível sobre fundo claro */
  if (e.contorno) { ctx.lineJoin = 'round'; ctx.miterLimit = 2; ctx.lineWidth = fs * e.contorno; ctx.strokeStyle = e.corContorno || '#000000'; ctx.strokeText(c.text, 0, 0); ctx.shadowColor = 'transparent'; }
  ctx.fillStyle = e.cor; ctx.fillText(c.text, 0, 0);
  /* destaque opcional da palavra que está sendo dita (precisa de c.tempos: início de cada palavra) */
  if (e.corAtual && c.tempos) { const ps = c.text.split(' '); let k = 0; for (let i = 0; i < ps.length; i++) if (t >= c.tempos[i] - 0.02) k = i; const antes = ps.slice(0, k).join(' ') + (k ? ' ' : ''); const larg = ctx.measureText(c.text).width; ctx.textAlign = 'left'; ctx.fillStyle = e.corAtual; ctx.fillText(ps[k], -larg / 2 + ctx.measureText(antes).width, 0); }
  ctx.restore();
}
export async function carregarFonte(nome, url, peso = 800) { const f = new FontFace(nome, `url(${url})`, { weight: String(peso) }); await f.load(); document.fonts.add(f); }

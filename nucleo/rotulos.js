/* Rótulos 2D por cima do 3D, sem sobreposição [armadilha: rótulos amontoados].
   Fluxo de cada quadro: juntar os rótulos visíveis (posição na tela, texto, escala), chamar arrumarRotulos() UMA vez
   para todos (inclusive os de um esquema), e só então desenhar. As caixas desenhadas ficam em ultimasCaixas para a
   checagem automática (nucleo/checar.mjs).
   Estilo (do caso): { fonte, peso, tamanho (fração da largura), subTamanho, traco (cor), largTraco (fração da fonte),
   margem (fração da largura), topo e base (fração da altura onde o rótulo pode ficar), larguraMax (fração da largura) } */
export const ROTULO_PADRAO = { fonte: 'Poppins', peso: 800, tamanho: 0.085, subTamanho: 0.042, traco: '#1a1a1f', largTraco: 0.2, margem: 0.03, topo: 0.1, base: 0.6, larguraMax: 0.74, folga: 0.012 };
export let ultimasCaixas = [];

const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

/* Mede a caixa de um rótulo (largura e altura em px, já com a escala s e o encolhimento para caber). */
export function medirRotulo(ctx, W, r, e = ROTULO_PADRAO) {
  const fs = W * e.tamanho; ctx.save(); ctx.font = `${e.peso} ${fs}px ${e.fonte}`; const m = ctx.measureText(r.txt).width;
  let ms = 0; if (r.sub) { ctx.font = `${e.peso} ${W * e.subTamanho}px ${e.fonte}`; ms = ctx.measureText(r.sub).width; } ctx.restore();
  const k = Math.min(1, W * e.larguraMax / m) * (r.escala ?? 1);
  const w = Math.max(m * k, ms * (r.escala ?? 1)) + fs * e.largTraco * k, h = fs * k * (r.sub ? 1.55 : 1.05);
  return { w, h, k, fs, dy: r.sub ? fs * k * 0.25 : 0 };
}

/* Separa as caixas: cada rótulo tenta ficar no seu ponto; sobreposição empurra os dois pelo eixo de menor invasão.
   Rótulos fixos (r.fixo) não se mexem. Também prende tudo entre as margens e entre topo e base (fora da legenda). */
export function arrumarRotulos(ctx, W, H, lista, e = ROTULO_PADRAO, voltas = 60) {
  const bx = lista.map(r => { const m = medirRotulo(ctx, W, r, e); return { r, ...m, x: r.x, y: r.y + m.dy }; });
  const prende = (b) => { b.x = clamp(b.x, W * e.margem + b.w / 2, W * (1 - e.margem) - b.w / 2); b.y = clamp(b.y, H * e.topo + b.h / 2, H * e.base - b.h / 2); };
  bx.forEach(prende); const f = W * e.folga;
  for (let v = 0; v < voltas; v++) { let mexeu = false;
    for (let i = 0; i < bx.length; i++) for (let j = i + 1; j < bx.length; j++) { const a = bx[i], b = bx[j];
      const ox = (a.w + b.w) / 2 + f - Math.abs(a.x - b.x), oy = (a.h + b.h) / 2 + f - Math.abs(a.y - b.y); if (ox <= 0 || oy <= 0) continue;
      mexeu = true; const pa = a.r.fixo ? 0 : b.r.fixo ? 1 : 0.5, pb = 1 - pa;
      if (ox < oy) { const s = a.x < b.x ? -1 : 1; a.x += s * ox * pa; b.x -= s * ox * pb; } else { const s = a.y < b.y ? -1 : 1; a.y += s * oy * pa; b.y -= s * oy * pb; }
      prende(a); prende(b); }
    if (!mexeu) break; }
  return bx.map(b => ({ ...b.r, x: b.x, y: b.y - b.dy, caixa: [b.x - b.w / 2, b.y - b.h / 2, b.w, b.h] }));
}

/* Desenha um rótulo (letra gorda colorida com traço escuro e subtítulo branco opcional). */
export function desenharRotulo(ctx, W, r, e = ROTULO_PADRAO) {
  const s = r.escala ?? 1; if (s <= 0.01) return; const fs = W * e.tamanho; ctx.save(); ctx.translate(r.x, r.y);
  ctx.font = `${e.peso} ${fs}px ${e.fonte}`; const m = ctx.measureText(r.txt).width; const k = Math.min(1, W * e.larguraMax / m); ctx.scale(s * k, s * k);
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
  ctx.lineWidth = fs * e.largTraco; ctx.strokeStyle = e.traco; ctx.strokeText(r.txt, 0, 0); ctx.fillStyle = r.cor || '#ffffff'; ctx.fillText(r.txt, 0, 0);
  if (r.sub) { const f2 = W * e.subTamanho / k; ctx.font = `${e.peso} ${f2}px ${e.fonte}`; ctx.lineWidth = f2 * 0.24; ctx.strokeText(r.sub, 0, fs * 0.72); ctx.fillStyle = '#ffffff'; ctx.fillText(r.sub, 0, fs * 0.72); }
  ctx.restore();
}

/* Arruma e desenha todos os rótulos do quadro; guarda as caixas para a checagem. Rótulos com escala < 0,5 (entrando ou
   saindo) ainda ocupam o lugar, mas não contam na checagem. */
/* antes(arr): desenha o que fica por baixo dos rótulos já arrumados (setas de um esquema). Chamar todo quadro, mesmo com lista vazia. */
export function desenharRotulos(ctx, W, H, lista, e = ROTULO_PADRAO, antes = null) {
  const arr = arrumarRotulos(ctx, W, H, lista, e); if (antes) antes(arr); for (const r of arr) desenharRotulo(ctx, W, r, e);
  ultimasCaixas = arr.filter(r => (r.escala ?? 1) >= 0.5).map(r => ({ txt: r.txt, caixa: [r.caixa[0] / W, r.caixa[1] / H, r.caixa[2] / W, r.caixa[3] / H] }));
  return arr;
}

/* Esquema (ciclo, lista de partes): posições fixas na tela numa roda, em vez de pontos do mundo vistos de longe. */
export function rodaNaTela(n, W, H, { cx = 0.5, cy = 0.35, rx = 0.3, ry = 0.17, inicio = -Math.PI / 2 } = {}) {
  return Array.from({ length: n }, (_, i) => { const a = inicio + i * 2 * Math.PI / n; return [W * (cx + rx * Math.cos(a)), H * (cy + ry * Math.sin(a))]; });
}

/* Estilo do Vargas (heroi_vargas): o mesmo do Stálin aprovado (legenda Poppins 900, tarja do gancho fixo) e a área segura (AREA_SEGURA.md). */
export const LEG = { x: 478.5, y: 1440, larg: 780, size: 88, fonte: 'Poppins', peso: 900, maxChars: 15, maxPalavras: 3, ligacao: ['de', 'do', 'da', 'um', 'uma', 'a', 'o', 'e', 'em', 'na', 'no', 'com', 'sob', 'se', 'que', 'pela', 'para', 'pro', 'os', 'as'] };
export const TARJA = { y: 280, texto: 'QUEM MANDA NA SUA VIDA?', ate: 5.409, larg: 860 }; /* gancho fixo: tarja igual à fala 1, até o fim do S2 */
/* palco reduzido para a área segura: escala 0,91, centro em x 505, sobe 30 px (o cenário 3D continua além da borda) */
export const PALCO = { s: 0.91, cx: 505, sobe: 30 };
/* uma ou duas palavras vermelhas por frase: o que a tela mostra */
export const VERMELHAS = ['MANDA', 'VIDA', 'VARGAS', 'RÁDIO', '1937', 'CONGRESSO', 'PORTAS', 'BANDEIRAS', 'FOGUEIRA', '1938', 'OBRIGADA', 'HORA', 'SAMBA', 'DISCURSO', 'ESTAÇÃO', '"FALA', 'SOZINHO"',
  '1939', 'DIP', 'PROPAGANDA', 'CENSOR', 'MESA', '1940', 'ARMAS', '1945', 'DONOS', 'PRESO', 'ELEIÇÃO', 'PODER', 'FICOU', 'VOZ', 'TOCAR', 'SOBREVIVERIA'];
export const FONTE = { nome: 'Poppins', url: '/node_modules/@fontsource/poppins/files/poppins-latin-900-normal.woff2', peso: 900 };
export const FONTE2 = { nome: 'Poppins', url: '/node_modules/@fontsource/poppins/files/poppins-latin-700-normal.woff2', peso: 700 };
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
export function desenharLegenda(ctx, blocos, t) {
  const c = blocos.find(x => t >= x.a - 0.03 && t < x.ate); if (!c) return;
  const age = t - c.a; const pop = age < 0.09 ? 0.86 + 0.14 * clamp(age / 0.09) : 1;
  let fs = LEG.size; ctx.font = `${LEG.peso} ${fs}px ${LEG.fonte}`;
  const partes = c.w.map(w => ({ w, red: VERMELHAS.includes(w.replace(/[?]/g, '')) }));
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
export function desenharTarja(ctx) {
  ctx.save(); ctx.font = `900 64px Poppins`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  const x = 505, L = TARJA.larg - 60; /* fundo escuro liso (sem desfoque) para a placa da cápsula não cruzar o texto; largura total <= 860 px */
  ctx.fillStyle = 'rgba(12,3,4,0.9)'; ctx.beginPath(); ctx.roundRect(x - TARJA.larg / 2, TARJA.y - 52, TARJA.larg, 104, 18); ctx.fill();
  ctx.lineJoin = 'round'; ctx.lineWidth = 10; ctx.strokeStyle = '#1a0304'; ctx.shadowColor = 'rgba(255,30,30,.9)'; ctx.shadowBlur = 28; ctx.strokeText(TARJA.texto, x, TARJA.y, L);
  ctx.shadowBlur = 0; ctx.fillStyle = '#ff2b30'; ctx.fillText(TARJA.texto, x, TARJA.y, L); ctx.restore();
}

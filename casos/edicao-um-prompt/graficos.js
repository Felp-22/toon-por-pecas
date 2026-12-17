/* Gráficos 2D do caso edicao-um-prompt: faixas fixas, legenda pequena, textos grandes, neon, janelas, moldura de celular, pasta.
   Tudo desenhado em canvas, do zero. */
import { clamp, easeOut, back } from '../../nucleo/core.js';
import { PALETA as C, FAIXAS, LEGENDA, TELA } from './estilo.js';
const F = (peso, tam) => `${peso} ${tam}px Poppins`;

export function faixas(x, W, H) {
  const k = W / TELA.W; x.save(); x.textAlign = 'center'; x.textBaseline = 'middle';
  for (const L of FAIXAS.topo) { x.font = F(L.peso, L.tam * k); x.fillStyle = '#fff'; x.fillText(L.texto, W / 2, L.y * k); }
  for (const L of FAIXAS.baixo) {
    x.font = F(L.peso, L.tam * k);
    if (L.partes) { const ws = L.partes.map(p => x.measureText(p[0]).width); let px = W / 2 - ws.reduce((a, b) => a + b) / 2; x.textAlign = 'left'; L.partes.forEach((p, i) => { x.fillStyle = p[1]; x.fillText(p[0], px, L.y * k); px += ws[i]; }); x.textAlign = 'center'; }
    else { x.fillStyle = '#fff'; x.fillText(L.texto, W / 2, L.y * k); }
  }
  x.restore();
}

/* legenda pequena: as palavras já têm lugar fixo no bloco e aparecem no instante em que são faladas */
export function blocos(palavras, max = LEGENDA.maxPalavras) {
  const out = []; let cur = null;
  for (const p of palavras) {
    if (!cur || cur.frase !== p.frase || cur.ws.length >= max) { cur = { frase: p.frase, ws: [] }; out.push(cur); }
    cur.ws.push(p); if (/[.?!]$/.test(p.w)) cur = null;
  }
  for (const b of out) { b.a = b.ws[0].a; b.b = b.ws[b.ws.length - 1].b; }
  for (let i = 0; i < out.length; i++) { const b = out[i]; b.fim = i + 1 < out.length ? Math.min(out[i + 1].a, b.b + 0.9) : b.b + 0.9; }
  return out;
}
export function legenda(x, bl, t, cx, cy, o = {}) {
  const b = bl.find(k => t >= k.a - 0.02 && t < k.fim); if (!b) return;
  const tam = o.tam || LEGENDA.tam; x.save(); x.font = F(o.peso || LEGENDA.peso, tam); x.textBaseline = 'middle'; x.textAlign = 'left';
  const esp = x.measureText(' ').width * 1.6; const ws = b.ws.map(p => x.measureText(p.w).width);
  const tot = ws.reduce((a, c) => a + c, 0) + esp * (ws.length - 1); let px = cx - tot / 2;
  x.shadowColor = o.sombra ?? LEGENDA.sombra; x.shadowBlur = tam * 0.35; x.shadowOffsetY = tam * 0.06;
  b.ws.forEach((p, i) => { const u = clamp((t - p.a + 0.02) / 0.09); if (u > 0) { x.globalAlpha = u; x.fillStyle = o.cor || LEGENDA.cor; x.fillText(p.w, px, cy + (1 - u) * tam * 0.15); } px += ws[i] + esp; });
  x.restore();
}
/* texto grande que entra com um pequeno salto */
export function textoGrande(x, txt, px, py, tam, t0, t, o = {}) {
  if (t < t0) return; const u = clamp((t - t0) / (o.dur || 0.16)); const s = o.salto === false ? 1 : 0.82 + 0.18 * back(u);
  x.save(); x.translate(px, py); x.scale(s, s); x.globalAlpha = (o.alfa ?? 1) * clamp(u * 2);
  x.font = F(o.peso || 600, tam); x.textAlign = o.alinha || 'center'; x.textBaseline = 'middle';
  if (o.sombra !== false) { x.shadowColor = o.corSombra || 'rgba(0,0,0,0.5)'; x.shadowBlur = tam * 0.25; x.shadowOffsetY = tam * 0.05; }
  x.fillStyle = o.cor || '#fff'; x.fillText(txt, 0, 0); x.restore();
}
/* neon amarelo em caixa alta, com tremida ao acender */
export function neon(x, txt, px, py, tam, t0, t) {
  if (t < t0) return; const a = t - t0; const pisca = a < 0.18 ? ((a * 60 | 0) % 3 === 0 ? 0.35 : 1) : 1;
  x.save(); x.translate(px, py); x.scale(0.82, 1); x.font = F(800, tam); x.textAlign = 'center'; x.textBaseline = 'middle'; x.globalAlpha = pisca;
  for (const [b, c] of [[tam * 0.9, 'rgba(255,190,0,0.55)'], [tam * 0.35, 'rgba(255,214,0,0.9)'], [tam * 0.1, 'rgba(255,240,120,1)']]) { x.shadowColor = c; x.shadowBlur = b; x.fillStyle = C.neon; x.fillText(txt, 0, 0); }
  x.shadowBlur = 0; x.fillStyle = '#fffbe0'; x.fillText(txt, 0, 0); x.restore();
}
export function retangulo(x, px, py, w, h, r) { x.beginPath(); x.moveTo(px + r, py); x.arcTo(px + w, py, px + w, py + h, r); x.arcTo(px + w, py + h, px, py + h, r); x.arcTo(px, py + h, px, py, r); x.arcTo(px, py, px + w, py, r); x.closePath(); }
/* janela com sombra; desenho(x, w, h) desenha o conteúdo dentro dela */
export function janela(x, cx, cy, w, h, desenho, o = {}) {
  const s = o.escala ?? 1; if (s <= 0.001) return; x.save(); x.translate(cx, cy); x.rotate(o.giro || 0); x.scale(s, s); x.globalAlpha = o.alfa ?? 1;
  const r = o.raio ?? Math.min(w, h) * 0.06;
  x.shadowColor = 'rgba(0,0,0,0.35)'; x.shadowBlur = 24; x.shadowOffsetY = 8; retangulo(x, -w / 2, -h / 2, w, h, r); x.fillStyle = o.fundo || '#222'; x.fill(); x.shadowColor = 'transparent';
  x.save(); retangulo(x, -w / 2, -h / 2, w, h, r); x.clip(); x.translate(-w / 2, -h / 2); desenho(x, w, h); x.restore();
  if (o.borda) { x.lineWidth = o.bordaL || 3; x.strokeStyle = o.borda; retangulo(x, -w / 2, -h / 2, w, h, r); x.stroke(); }
  x.restore();
}
/* imagem que preenche um retângulo cortando as sobras (como "cover") */
export function cobrir(x, img, w, h, fx = 0.5, fy = 0.5, zoom = 1) {
  const iw = img.width, ih = img.height; const s = Math.max(w / iw, h / ih) * zoom; const dw = iw * s, dh = ih * s;
  x.drawImage(img, (w - dw) * fx, (h - dh) * fy, dw, dh);
}
/* pasta ciano brilhante */
export function pasta(x, cx, cy, w, brilho) {
  const h = w * 0.72; x.save(); x.translate(cx, cy); x.shadowColor = `rgba(79,240,255,${0.5 + 0.3 * brilho})`; x.shadowBlur = w * (0.25 + 0.15 * brilho);
  const gr = x.createLinearGradient(0, -h / 2, 0, h / 2); gr.addColorStop(0, '#9ffcff'); gr.addColorStop(1, '#27c9e8'); x.fillStyle = gr;
  x.beginPath(); x.moveTo(-w / 2, -h / 2 + w * 0.06); x.lineTo(-w / 2 + w * 0.34, -h / 2 + w * 0.06); x.lineTo(-w / 2 + w * 0.4, -h / 2 + w * 0.13); x.lineTo(w / 2, -h / 2 + w * 0.13); x.lineTo(w / 2, h / 2); x.lineTo(-w / 2, h / 2); x.closePath(); x.fill();
  x.shadowBlur = 0; const g2 = x.createLinearGradient(0, -h / 2 + w * 0.2, 0, h / 2); g2.addColorStop(0, '#c8feff'); g2.addColorStop(1, '#4fe0f5'); x.fillStyle = g2; retangulo(x, -w / 2, -h / 2 + w * 0.2, w, h - w * 0.2, w * 0.04); x.fill();
  x.restore();
}
/* etiqueta azul em forma de pílula */
export function pilula(x, txt, cx, cy, tam, u) {
  if (u <= 0) return; x.save(); x.globalAlpha = clamp(u * 2); x.font = F(600, tam); const w = x.measureText(txt).width + tam * 1.6, h = tam * 1.7;
  x.translate(cx, cy); x.scale(0.9 + 0.1 * easeOut(u), 0.9 + 0.1 * easeOut(u)); x.shadowColor = 'rgba(42,91,255,0.8)'; x.shadowBlur = tam; retangulo(x, -w / 2, -h / 2, w, h, h / 2); x.fillStyle = C.azulPasta; x.fill();
  x.shadowBlur = 0; x.fillStyle = '#fff'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(txt, 0, 1); x.restore();
}
/* brilho vermelho nos olhos (pontos projetados na tela) */
export function brilhoOlhos(x, pts, r, u) {
  if (u <= 0) return; x.save(); x.globalCompositeOperation = 'lighter';
  for (const p of pts) { const g = x.createRadialGradient(p[0], p[1], 0, p[0], p[1], r); g.addColorStop(0, `rgba(255,60,40,${0.95 * u})`); g.addColorStop(0.35, `rgba(255,0,0,${0.5 * u})`); g.addColorStop(1, 'rgba(255,0,0,0)'); x.fillStyle = g; x.fillRect(p[0] - r, p[1] - r, r * 2, r * 2); }
  x.restore();
}
export function vinheta(x, w, h, forca = 0.35) { const g = x.createRadialGradient(w / 2, h / 2, h * 0.35, w / 2, h / 2, w * 0.62); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, `rgba(0,0,0,${forca})`); x.fillStyle = g; x.fillRect(0, 0, w, h); }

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
export function retangulo(x, px, py, w, h, r) { r = Math.max(0, Math.min(r, Math.abs(w) / 2, Math.abs(h) / 2)); x.beginPath(); x.moveTo(px + r, py); x.arcTo(px + w, py, px + w, py + h, r); x.arcTo(px + w, py + h, px, py + h, r); x.arcTo(px, py + h, px, py, r); x.arcTo(px, py, px + w, py, r); x.closePath(); }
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
  if (!(w > 0.5)) return;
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

/* ---------- telas voando: uma janela sai de fora do quadro, gira e pousa no lugar, com rastro ---------- */
export function voar(x, t, t0, dur, de, para, w, h, desenho, o = {}) {
  if (t < t0) return; const u = clamp((t - t0) / dur); const f = (v) => { const e = o.mola === false ? easeOut(v) : back(v);
    return [de[0] + (para[0] - de[0]) * e, de[1] + (para[1] - de[1]) * e - Math.sin(Math.PI * clamp(v)) * (o.arco || 0), (de[2] || 0) + ((para[2] || 0) - (de[2] || 0)) * e, (de[3] ?? 1) + ((para[3] ?? 1) - (de[3] ?? 1)) * e]; };
  if (u < 1) for (const [atras, a] of [[0.12, 0.18], [0.06, 0.35]]) { const p = f(u - atras); janela(x, p[0], p[1], w, h, desenho, { ...o, giro: p[2], escala: p[3], alfa: a * (o.alfa ?? 1) }); }
  const p = f(u); janela(x, p[0], p[1], w, h, desenho, { ...o, giro: p[2], escala: p[3] });
}
/* programa de edição genérico: barra, prévia, linha do tempo com faixas coloridas e a agulha */
export function programa(x, w, h, o = {}) {
  x.fillStyle = '#15171c'; x.fillRect(0, 0, w, h); x.fillStyle = '#1f2229'; x.fillRect(0, 0, w, h * 0.07);
  ['#ff5f57', '#febc2e', '#28c840'].forEach((c, i) => { x.fillStyle = c; x.beginPath(); x.arc(h * 0.04 + i * h * 0.045, h * 0.035, h * 0.014, 0, 7); x.fill(); });
  const pv = [w * 0.22, h * 0.11, w * 0.56, h * 0.46]; x.fillStyle = '#0b0c10'; x.fillRect(...pv); if (o.previa) { x.save(); x.beginPath(); x.rect(...pv); x.clip(); x.translate(pv[0], pv[1]); o.previa(x, pv[2], pv[3]); x.restore(); }
  x.fillStyle = '#1b1e25'; x.fillRect(w * 0.02, h * 0.11, w * 0.18, h * 0.46); x.fillRect(w * 0.8, h * 0.11, w * 0.18, h * 0.46);
  for (let i = 0; i < 5; i++) { x.fillStyle = '#2a2e37'; x.fillRect(w * 0.035, h * (0.14 + i * 0.08), w * 0.15, h * 0.05); x.fillRect(w * 0.815, h * (0.14 + i * 0.08), w * 0.15, h * 0.05); }
  const ty = h * 0.62, cores = o.cores || ['#7d6cff', '#4ff0ff', '#ff9a3c', '#3ddc84', '#ff5fa2']; x.fillStyle = '#101216'; x.fillRect(0, ty, w, h - ty);
  let s = 3; const r = () => ((s = (s * 16807) % 2147483647) / 2147483647);
  for (let f = 0; f < 5; f++) { let px = w * 0.03; const y = ty + h * 0.04 + f * h * 0.065; while (px < w * 0.97) { const cw = w * (0.05 + r() * 0.12); x.fillStyle = cores[f % cores.length]; x.globalAlpha = 0.85; retangulo(x, px, y, Math.min(cw, w * 0.97 - px), h * 0.05, h * 0.01); x.fill(); px += cw + w * 0.006; } }
  x.globalAlpha = 1; const ag = w * (0.03 + 0.94 * (o.agulha ?? 0.3)); x.fillStyle = '#ff3b3b'; x.fillRect(ag - 1.5, ty + h * 0.01, 3, h - ty); x.beginPath(); x.moveTo(ag - h * 0.015, ty); x.lineTo(ag + h * 0.015, ty); x.lineTo(ag, ty + h * 0.02); x.fill();
  if (o.rotulo) { x.font = F(600, h * 0.05); x.fillStyle = '#e9ecf2'; x.textBaseline = 'middle'; x.textAlign = 'left'; x.fillText(o.rotulo, h * 0.2, h * 0.036); }
}
/* balão de mensagem azul com foto pequena */
export function balao(x, cx, cy, txt, tam, u, foto) {
  if (u <= 0) return; x.save(); x.font = F(500, tam); const w = x.measureText(txt).width + tam * 1.4, h = tam * 2.1; const s = 0.6 + 0.4 * back(u);
  x.translate(cx, cy); x.scale(s, s); x.globalAlpha = clamp(u * 3); x.shadowColor = 'rgba(0,0,0,0.35)'; x.shadowBlur = tam * 0.6; x.shadowOffsetY = tam * 0.15;
  retangulo(x, -w / 2, -h / 2, w, h, h / 2); x.fillStyle = '#2a7bff'; x.fill(); x.beginPath(); x.moveTo(-w / 2 + h * 0.3, h / 2 - 2); x.lineTo(-w / 2 + h * 0.05, h / 2 + h * 0.28); x.lineTo(-w / 2 + h * 0.75, h / 2 - 2); x.fill();
  x.shadowColor = 'transparent'; x.fillStyle = '#fff'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(txt, 0, tam * 0.05);
  if (foto) { const r = h * 0.48; x.save(); x.beginPath(); x.arc(-w / 2 - r * 1.25, h * 0.15, r, 0, 7); x.clip(); x.drawImage(foto, -w / 2 - r * 2.25 - r * 0.33, h * 0.15 - r, r * 2.66, r * 2); x.restore(); }
  x.restore();
}
/* ícone genérico de programa (sem logotipo): quadrado arredondado com um símbolo simples e o nome escrito embaixo */
export function icone(x, cx, cy, tam, cor1, cor2, simbolo, nome, u, o = {}) {
  if (u <= 0) return; const s = back(u); x.save(); x.translate(cx, cy); x.scale(s, s); x.globalAlpha = clamp(u * 3);
  x.shadowColor = o.brilho || 'rgba(0,0,0,0.35)'; x.shadowBlur = tam * 0.3; const g = x.createLinearGradient(0, -tam / 2, 0, tam / 2); g.addColorStop(0, cor1); g.addColorStop(1, cor2);
  retangulo(x, -tam / 2, -tam / 2, tam, tam, tam * 0.24); x.fillStyle = g; x.fill(); x.shadowColor = 'transparent'; x.strokeStyle = '#fff'; x.fillStyle = '#fff'; x.lineWidth = tam * 0.07; x.lineCap = 'round'; x.lineJoin = 'round';
  const q = tam * 0.22;
  if (simbolo === 'terminal') { x.beginPath(); x.moveTo(-q * 1.2, -q * 0.8); x.lineTo(-q * 0.2, 0); x.lineTo(-q * 1.2, q * 0.8); x.stroke(); x.beginPath(); x.moveTo(q * 0.1, q * 0.9); x.lineTo(q * 1.2, q * 0.9); x.stroke(); }
  if (simbolo === 'roda') { for (let i = 0; i < 3; i++) { x.beginPath(); x.arc(Math.cos(i * 2.094 - 1.57) * q * 0.55, Math.sin(i * 2.094 - 1.57) * q * 0.55, q * 0.62, 0, 7); x.stroke(); } }
  if (simbolo === 'camadas') { for (let i = 0; i < 3; i++) { x.beginPath(); const y = (i - 1) * q * 0.6; x.moveTo(-q * 1.1, y); x.lineTo(0, y - q * 0.45); x.lineTo(q * 1.1, y); x.lineTo(0, y + q * 0.45); x.closePath(); x.stroke(); } }
  if (simbolo === 'claquete') { x.strokeRect(-q * 1.1, -q * 0.4, q * 2.2, q * 1.4); x.beginPath(); x.moveTo(-q * 1.1, -q * 0.75); x.lineTo(q * 1.1, -q * 1.1); x.stroke(); x.beginPath(); x.moveTo(-q * 0.2, q * 0.05); x.lineTo(q * 0.45, q * 0.3); x.lineTo(-q * 0.2, q * 0.55); x.closePath(); x.fill(); }
  if (nome) { x.font = F(600, tam * 0.2); x.textAlign = 'center'; x.textBaseline = 'top'; x.fillStyle = o.corNome || '#fff'; x.shadowColor = 'rgba(0,0,0,0.5)'; x.shadowBlur = tam * 0.08; x.fillText(nome, 0, tam * 0.62); }
  x.restore();
}
/* changelog: painel cinza com versões e linhas */
export function changelog(x, w, h, rolar) {
  x.fillStyle = '#e9eaec'; x.fillRect(0, 0, w, h); x.save(); x.translate(0, -rolar * h);
  for (let i = 0; i < 6; i++) { const y = h * (0.08 + i * 0.3); x.fillStyle = '#2b2e35'; x.font = F(700, h * 0.06); x.textAlign = 'left'; x.textBaseline = 'middle'; x.fillText('v0.' + (9 - i), w * 0.06, y);
    x.fillStyle = '#c7cad0'; for (let l = 0; l < 4; l++) { retangulo(x, w * 0.06, y + h * (0.06 + l * 0.045), w * (0.35 + ((i * 7 + l * 3) % 5) * 0.1), h * 0.022, h * 0.011); x.fill(); } }
  x.restore();
}
/* notificação no canto */
export function notificacao(x, cx, cy, w, titulo, texto, u, icone1) {
  if (u <= 0) return; const h = w * 0.24; x.save(); x.translate(cx + (1 - easeOut(u)) * w * 0.6, cy); x.globalAlpha = clamp(u * 3);
  x.shadowColor = 'rgba(0,0,0,0.45)'; x.shadowBlur = h * 0.4; retangulo(x, -w / 2, -h / 2, w, h, h * 0.22); x.fillStyle = 'rgba(245,246,248,0.97)'; x.fill(); x.shadowColor = 'transparent';
  retangulo(x, -w / 2 + h * 0.18, -h * 0.32, h * 0.64, h * 0.64, h * 0.16); x.fillStyle = '#27c9e8'; x.fill(); if (icone1) icone1(x, -w / 2 + h * 0.5, 0, h * 0.4);
  x.textAlign = 'left'; x.textBaseline = 'middle'; x.fillStyle = '#111'; x.font = F(700, h * 0.2); x.fillText(titulo, -w / 2 + h * 1.0, -h * 0.15); x.fillStyle = '#444'; x.font = F(500, h * 0.17); x.fillText(texto, -w / 2 + h * 1.0, h * 0.17);
  x.restore();
}
/* relógio de ponteiros girando */
export function relogio(x, cx, cy, r, ang, u = 1) {
  if (u <= 0) return; x.save(); x.translate(cx, cy); x.scale(back(u), back(u)); x.fillStyle = '#fff'; x.shadowColor = 'rgba(0,0,0,0.4)'; x.shadowBlur = r * 0.3; x.beginPath(); x.arc(0, 0, r, 0, 7); x.fill(); x.shadowColor = 'transparent';
  x.strokeStyle = '#1b1b1b'; x.lineWidth = r * 0.08; x.stroke(); for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; x.lineWidth = r * 0.05; x.beginPath(); x.moveTo(Math.cos(a) * r * 0.78, Math.sin(a) * r * 0.78); x.lineTo(Math.cos(a) * r * 0.88, Math.sin(a) * r * 0.88); x.stroke(); }
  x.lineCap = 'round'; x.lineWidth = r * 0.09; x.beginPath(); x.moveTo(0, 0); x.lineTo(Math.cos(ang / 12 - 1.57) * r * 0.45, Math.sin(ang / 12 - 1.57) * r * 0.45); x.stroke();
  x.lineWidth = r * 0.06; x.strokeStyle = C.vermelho; x.beginPath(); x.moveTo(0, 0); x.lineTo(Math.cos(ang - 1.57) * r * 0.72, Math.sin(ang - 1.57) * r * 0.72); x.stroke(); x.restore();
}
/* seta do mouse */
export function cursor(x, px, py, s) { x.save(); x.translate(px, py); x.scale(s, s); x.beginPath(); x.moveTo(0, 0); x.lineTo(0, 22); x.lineTo(6, 17); x.lineTo(10, 26); x.lineTo(14, 24); x.lineTo(10, 15); x.lineTo(17, 15); x.closePath(); x.fillStyle = '#fff'; x.fill(); x.lineWidth = 1.6; x.strokeStyle = '#000'; x.stroke(); x.restore(); }
/* visor de câmera: cantos, REC e contador */
export function visorRec(x, w, h, rec, t) {
  const m = h * 0.07, L = h * 0.09; x.save(); x.strokeStyle = 'rgba(255,255,255,0.9)'; x.lineWidth = h * 0.008;
  for (const [a, b, sx, sy] of [[m, m, 1, 1], [w - m, m, -1, 1], [m, h - m, 1, -1], [w - m, h - m, -1, -1]]) { x.beginPath(); x.moveTo(a, b + sy * L); x.lineTo(a, b); x.lineTo(a + sx * L, b); x.stroke(); }
  x.font = F(700, h * 0.045); x.textBaseline = 'middle'; x.textAlign = 'left'; x.fillStyle = '#fff';
  if (rec) { if ((t * 2 | 0) % 2 === 0) { x.fillStyle = '#ff2a2a'; x.beginPath(); x.arc(m + h * 0.06, m + h * 0.06, h * 0.022, 0, 7); x.fill(); } x.fillStyle = '#fff'; x.fillText('REC', m + h * 0.1, m + h * 0.062); }
  else { x.globalAlpha = 0.7; x.fillText('PRONTO', m + h * 0.04, m + h * 0.062); x.globalAlpha = 1; }
  const s = rec ? Math.max(0, t) : 0; x.textAlign = 'right'; x.fillText('00:00:' + String(Math.floor(s)).padStart(2, '0') + ':' + String(Math.floor((s % 1) * 25)).padStart(2, '0'), w - m - h * 0.02, m + h * 0.062);
  x.strokeStyle = 'rgba(255,255,255,0.5)'; x.lineWidth = 1.5; x.beginPath(); x.moveTo(w / 2 - h * 0.03, h / 2); x.lineTo(w / 2 + h * 0.03, h / 2); x.moveTo(w / 2, h / 2 - h * 0.03); x.lineTo(w / 2, h / 2 + h * 0.03); x.stroke(); x.restore();
}
/* folha de papel com linhas (anotações) */
export function papel(x, w, h, titulo, cor = '#2a5bff') {
  x.fillStyle = '#fff'; x.fillRect(0, 0, w, h); x.fillStyle = cor; x.fillRect(0, 0, w, h * 0.16);
  if (titulo) { x.font = F(700, h * 0.1); x.fillStyle = '#fff'; x.textAlign = 'left'; x.textBaseline = 'middle'; x.fillText(titulo, w * 0.07, h * 0.085); }
  x.fillStyle = '#d5d8de'; for (let l = 0; l < 5; l++) { retangulo(x, w * 0.07, h * (0.27 + l * 0.14), w * (0.5 + ((l * 5 + (titulo || '').length) % 4) * 0.1), h * 0.06, h * 0.03); x.fill(); }
}

/* Motor 2,5D de motion design para notícia editada (vertical).
   Tudo é desenhado em coordenadas 1080x1920; a página escala para o tamanho pedido (prévia baixa ou final).
   Câmera por teclas (mesma ideia do nucleo/camera.js, sem Three.js): [t, x, y, zoom, giro]. */
export const W = 1080, H = 1920;
export const COR = { preto: '#0B0B0B', branco: '#FFFFFF', verde: '#76B900', vermelho: '#E23B2E', creme: '#EFEDE8', laranja: '#F28C28', petroleo: '#0F5257', cinza: '#9A9A9A' };
export const F = { titulo: 'Inter Tight', cond: 'Anton', mono: 'IBM Plex Mono', maquina: 'Courier Prime', gotica: 'UnifrakturMaguntia', serifa: 'Instrument Serif' };

export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const lerp = (a, b, u) => a + (b - a) * u;
export const suave = u => { u = clamp(u); return u * u * (3 - 2 * u); };
export const sai = u => { u = clamp(u); return 1 - Math.pow(1 - u, 3); };          // desacelera
export const entra = u => { u = clamp(u); return u * u * u; };                     // acelera
export const volta = u => { u = clamp(u); const c = 1.70158, d = u - 1; return 1 + (c + 1) * d * d * d + c * d * d; }; // passa e volta
export const prog = (t, a, b) => clamp((t - a) / (b - a));
export function ruido(n) { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); }
export function aleat(seed) { let s = seed >>> 0 || 1; return () => { s = (s + 0x6D2B79F5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

/* ---------- câmera ---------- */
export function camera(teclas) {
  // Catmull-Rom por componente; antes da 1a tecla e depois da última fica parada
  const n = teclas.length;
  return t => {
    if (n === 1 || t <= teclas[0][0]) return pack(teclas[0]);
    if (t >= teclas[n - 1][0]) return pack(teclas[n - 1]);
    let i = 0; while (i < n - 2 && t > teclas[i + 1][0]) i++;
    const p0 = teclas[Math.max(0, i - 1)], p1 = teclas[i], p2 = teclas[i + 1], p3 = teclas[Math.min(n - 1, i + 2)];
    const u = (t - p1[0]) / (p2[0] - p1[0]);
    const cr = k => { const a = p0[k] ?? 0, b = p1[k] ?? 0, c = p2[k] ?? 0, d = p3[k] ?? 0;
      return 0.5 * ((2 * b) + (-a + c) * u + (2 * a - 5 * b + 4 * c - d) * u * u + (-a + 3 * b - 3 * c + d) * u * u * u); };
    return { x: cr(1), y: cr(2), z: cr(3), r: cr(4) };
  };
  function pack(k) { return { x: k[1], y: k[2], z: k[3], r: k[4] ?? 0 }; }
}
/* desenha fn() numa camada de profundidade d (0 = parada, 1 = segue a câmera, >1 = primeiro plano) */
export function camada(ctx, cam, d, fn) {
  ctx.save(); ctx.translate(W / 2, H / 2); ctx.rotate((cam.r || 0) * d);
  const s = Math.pow(cam.z || 1, d); ctx.scale(s, s); ctx.translate(-W / 2 - cam.x * d, -H / 2 - cam.y * d);
  fn(); ctx.restore();
}

/* ---------- imagens ---------- */
export function img(ctx, im, cx, cy, larg, o = {}) {
  if (!im) return;
  const alt = o.alt || larg * im.height / im.width; const ax = o.ancora ? o.ancora[0] : 0.5, ay = o.ancora ? o.ancora[1] : 0.5;
  ctx.save(); if (o.alpha != null) ctx.globalAlpha *= o.alpha; if (o.filtro) ctx.filter = o.filtro;
  ctx.translate(cx, cy); if (o.giro) ctx.rotate(o.giro); if (o.escala) ctx.scale(o.escala, o.escala);
  if (o.sombra) { ctx.shadowColor = 'rgba(0,0,0,0.55)'; ctx.shadowOffsetX = o.sombra; ctx.shadowOffsetY = o.sombra; }
  ctx.drawImage(im, -larg * ax, -alt * ay, larg, alt); ctx.restore();
  return { larg, alt };
}
/* preenche o retângulo como object-fit: cover, com ponto de foco */
export function cobrir(ctx, im, x, y, w, h, o = {}) {
  if (!im) return;
  const fx = o.foco ? o.foco[0] : 0.5, fy = o.foco ? o.foco[1] : 0.5, z = o.zoom || 1;
  const s = Math.max(w / im.width, h / im.height) * z; const sw = w / s, sh = h / s;
  const sx = clamp(fx * im.width - sw / 2, 0, im.width - sw), sy = clamp(fy * im.height - sh / 2, 0, im.height - sh);
  ctx.save(); if (o.alpha != null) ctx.globalAlpha *= o.alpha; if (o.filtro) ctx.filter = o.filtro;
  ctx.drawImage(im, sx, sy, sw, sh, x, y, w, h); ctx.restore();
}
/* entrada em pixels grossos que vão afinando (u de 0 a 1) */
const _px = document.createElement('canvas'), _pxc = _px.getContext('2d');
export function imgPixelada(ctx, im, cx, cy, larg, u, o = {}) {
  if (u >= 1) return img(ctx, im, cx, cy, larg, o);
  const alt = larg * im.height / im.width; const bloco = lerp(46, 1, sai(u));
  const pw = Math.max(2, Math.round(larg / bloco)), ph = Math.max(2, Math.round(alt / bloco));
  _px.width = pw; _px.height = ph; _pxc.clearRect(0, 0, pw, ph); _pxc.drawImage(im, 0, 0, pw, ph);
  ctx.save(); ctx.imageSmoothingEnabled = false; if (o.alpha != null) ctx.globalAlpha *= o.alpha;
  ctx.drawImage(_px, cx - larg / 2, cy - alt / 2, larg, alt); ctx.restore();
}

/* ---------- texto ---------- */
export function fonte(ctx, fam, tam, peso = 400, estilo = '') { ctx.font = `${estilo} ${peso} ${tam}px "${fam}"`; }
export function texto(ctx, s, x, y, o = {}) {
  ctx.save(); fonte(ctx, o.fam || F.titulo, o.tam || 80, o.peso || 900, o.estilo || '');
  ctx.letterSpacing = (o.espaco ?? 0) + 'px'; ctx.textAlign = o.alin || 'center'; ctx.textBaseline = o.base || 'alphabetic';
  if (o.alpha != null) ctx.globalAlpha *= o.alpha;
  ctx.translate(x, y); if (o.giro) ctx.rotate(o.giro); if (o.escala) ctx.scale(o.escala, o.escala);
  if (o.sombra) { ctx.shadowColor = o.sombraCor || 'rgba(0,0,0,0.85)'; ctx.shadowBlur = o.sombra; }
  if (o.borda) { ctx.lineWidth = o.borda; ctx.strokeStyle = o.bordaCor || '#000'; ctx.lineJoin = 'round'; ctx.strokeText(s, 0, 0); }
  ctx.fillStyle = o.cor || COR.branco; ctx.fillText(s, 0, 0); const m = ctx.measureText(s).width; ctx.restore(); return m;
}
export function medir(ctx, s, fam, tam, peso = 900, espaco = 0, estilo = '') {
  ctx.save(); fonte(ctx, fam, tam, peso, estilo); ctx.letterSpacing = espaco + 'px'; const m = ctx.measureText(s).width; ctx.restore(); return m;
}
/* curva de "pop" de uma palavra que entra em t0 */
export function pop(t, t0, dur = 0.14) { const u = prog(t, t0, t0 + dur); return { a: clamp(u * 2.2), s: lerp(1.35, 1, volta(u)) }; }

/* Palavras faladas: recebe a lista [{w,a,b}] e desenha em linhas centradas, cada palavra surgindo no seu tempo.
   o.linhas: quebra manual (array com quantas palavras por linha); o.estilos: {indice: {cor,fam,tam,peso,estilo}} */
export function falado(ctx, pal, t, cx, cy, o = {}) {
  const tam = o.tam || 96, entre = o.entre || tam * 1.08, esp = o.espaco ?? -2;
  const fam = o.fam || F.titulo, peso = o.peso || 900, larguraMax = o.max || 920;
  const est = i => Object.assign({ fam, tam, peso, estilo: o.estilo || '', cor: o.cor || COR.branco }, (o.estilos || {})[i] || {});
  const pals = pal.map((p, i) => ({ ...p, s: o.caixa === 'alta' ? p.w.toUpperCase() : p.w, e: est(i) }));
  pals.forEach(p => { p.l = medir(ctx, p.s, p.e.fam, p.e.tam, p.e.peso, esp, p.e.estilo); });
  const gap = tam * 0.26; const linhas = [];
  if (o.linhas) { let k = 0; for (const n of o.linhas) { linhas.push(pals.slice(k, k + n)); k += n; } }
  else { let cur = [], lw = 0; for (const p of pals) { if (cur.length && lw + gap + p.l > larguraMax) { linhas.push(cur); cur = []; lw = 0; } lw += (cur.length ? gap : 0) + p.l; cur.push(p); } if (cur.length) linhas.push(cur); }
  const alturas = linhas.map(l => Math.max(...l.map(p => p.e.tam)) * (entre / tam));
  const total = alturas.reduce((a, b) => a + b, 0); let y = cy - total / 2;
  linhas.forEach((l, li) => {
    y += alturas[li]; const lw = l.reduce((a, p) => a + p.l, 0) + gap * (l.length - 1); let x = cx - lw / 2;
    if (o.alin === 'esq') x = cx;
    for (const p of l) {
      const tp = p.a - (o.adianta ?? 0.04);
      if (t >= tp) {
        const k = pop(t, tp);
        if (o.fundo) { ctx.save(); ctx.globalAlpha *= k.a; ctx.translate(x + p.l / 2, y - p.e.tam * 0.34); ctx.scale(k.s, k.s);
          ctx.fillStyle = o.fundo; const pd = p.e.tam * 0.14; ctx.fillRect(-p.l / 2 - pd, -p.e.tam * 0.52 - pd * 0.4, p.l + 2 * pd, p.e.tam * 1.04 + pd * 0.8); ctx.restore(); }
        texto(ctx, p.s, x + p.l / 2, y, { fam: p.e.fam, tam: p.e.tam, peso: p.e.peso, estilo: p.e.estilo, cor: p.e.cor, espaco: esp,
          alpha: k.a, escala: k.s, sombra: o.sombra, borda: o.borda, bordaCor: o.bordaCor });
      }
      x += p.l + gap;
    }
  });
}
/* etiqueta branca com texto preto que estoura no tempo t0 */
export function etiqueta(ctx, s, x, y, t, t0, o = {}) {
  if (t < t0) return; const k = pop(t, t0, 0.16); const tam = o.tam || 70;
  const l = medir(ctx, s, o.fam || F.titulo, tam, o.peso || 900, o.espaco ?? -1, o.estilo || '');
  const px = tam * 0.28, py = tam * 0.2;
  ctx.save(); ctx.globalAlpha *= k.a; ctx.translate(x, y); ctx.rotate(o.giro || 0); ctx.scale(k.s, k.s);
  if (o.sombra !== false) { ctx.fillStyle = 'rgba(0,0,0,0.45)'; ctx.fillRect(-l / 2 - px + 10, -tam * 0.5 - py + 10, l + 2 * px, tam + 2 * py); }
  ctx.fillStyle = o.fundo || COR.branco; ctx.fillRect(-l / 2 - px, -tam * 0.5 - py, l + 2 * px, tam + 2 * py);
  ctx.restore();
  texto(ctx, s, x, y, { fam: o.fam || F.titulo, tam, peso: o.peso || 900, cor: o.cor || '#000', espaco: o.espaco ?? -1, base: 'middle', giro: o.giro || 0, escala: k.s, alpha: k.a, estilo: o.estilo || '' });
}
/* mira de rastreamento (cantos vermelhos) que trava em (cx,cy,w,h) a partir de t0 */
export function mira(ctx, cx, cy, w, h, t, t0, o = {}) {
  if (t < t0) return; const u = sai(prog(t, t0, t0 + 0.22)); const k = lerp(2.4, 1, u);
  const ww = w * k, hh = h * k, c = Math.min(ww, hh) * 0.22; const cor = o.cor || COR.vermelho;
  const tremor = (1 - u) * 6; const x = cx + (ruido(t * 40) - 0.5) * tremor, y = cy + (ruido(t * 41 + 3) - 0.5) * tremor;
  ctx.save(); ctx.globalAlpha *= clamp(u * 3); ctx.strokeStyle = cor; ctx.lineWidth = o.linha || 7; ctx.lineCap = 'square';
  const x0 = x - ww / 2, y0 = y - hh / 2, x1 = x + ww / 2, y1 = y + hh / 2;
  ctx.beginPath();
  ctx.moveTo(x0, y0 + c); ctx.lineTo(x0, y0); ctx.lineTo(x0 + c, y0); ctx.moveTo(x1 - c, y0); ctx.lineTo(x1, y0); ctx.lineTo(x1, y0 + c);
  ctx.moveTo(x1, y1 - c); ctx.lineTo(x1, y1); ctx.lineTo(x1 - c, y1); ctx.moveTo(x0 + c, y1); ctx.lineTo(x0, y1); ctx.lineTo(x0, y1 - c);
  ctx.stroke();
  if (u > 0.6 && o.rotulo) { ctx.fillStyle = cor; ctx.fillRect(x0, y1 + 10, medir(ctx, o.rotulo, F.mono, 26, 500, 2) + 20, 40);
    ctx.restore(); texto(ctx, o.rotulo, x0 + 10, y1 + 39, { fam: F.mono, tam: 26, peso: 500, espaco: 2, alin: 'left', cor: '#fff' }); return; }
  ctx.restore();
}
/* bandeira da China desenhada (vermelho + 5 estrelas), largura l, centro (cx,cy) */
export function bandeiraChina(ctx, cx, cy, l, giro = 0) {
  const h = l * 2 / 3, u = l / 30; ctx.save(); ctx.translate(cx, cy); ctx.rotate(giro); ctx.translate(-l / 2, -h / 2);
  ctx.fillStyle = '#DE2910'; ctx.fillRect(0, 0, l, h); ctx.fillStyle = '#FFDE00';
  const estrela = (x, y, r, a) => { ctx.beginPath(); for (let i = 0; i < 10; i++) { const rr = i % 2 ? r * 0.382 : r; const an = a - Math.PI / 2 + i * Math.PI / 5; ctx.lineTo(x + rr * Math.cos(an), y + rr * Math.sin(an)); } ctx.closePath(); ctx.fill(); };
  estrela(5 * u, 5 * u, 3 * u, 0);
  for (const [x, y] of [[10, 2], [12, 4], [12, 7], [10, 9]]) estrela(x * u, y * u, u, Math.atan2(5 - y, 5 - x) + Math.PI / 2);
  ctx.restore();
}

/* ---------- efeitos de tela inteira ---------- */
let _buf = null, _bufc = null;
function copia(ctx) {
  const c = ctx.canvas; if (!_buf || _buf.width !== c.width || _buf.height !== c.height) { _buf = document.createElement('canvas'); _buf.width = c.width; _buf.height = c.height; _bufc = _buf.getContext('2d'); }
  _bufc.setTransform(1, 0, 0, 1, 0, 0); _bufc.clearRect(0, 0, _buf.width, _buf.height); _bufc.drawImage(c, 0, 0); return _buf;
}
/* glitch: fatias deslocadas, blocos pixelados e faixas coloridas. forca 0..1 */
export function glitch(ctx, forca, seed) {
  if (forca <= 0) return; const c = ctx.canvas, b = copia(ctx), r = aleat(seed), cw = c.width, ch = c.height;
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0);
  const n = Math.round(4 + forca * 14);
  for (let i = 0; i < n; i++) {
    const y = r() * ch, h = (0.01 + r() * 0.07) * ch, dx = (r() - 0.5) * 0.25 * cw * forca;
    ctx.drawImage(b, 0, y, cw, h, dx, y, cw, h);
    if (r() < 0.35) { ctx.globalCompositeOperation = 'difference'; ctx.fillStyle = [COR.verde, '#FF00AA', '#00E5FF', '#FFFFFF'][Math.floor(r() * 4)];
      ctx.globalAlpha = 0.5 * forca; ctx.fillRect(r() * cw * 0.6, y, (0.2 + r() * 0.6) * cw, h * 0.5); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'; }
  }
  const nb = Math.round(forca * 5);
  for (let i = 0; i < nb; i++) {
    const bw = (0.15 + r() * 0.4) * cw, bh = (0.04 + r() * 0.12) * ch, bx = r() * (cw - bw), by = r() * (ch - bh), q = 10 + Math.floor(r() * 30);
    _pxc.canvas.width = Math.max(2, Math.round(bw / q)); _pxc.canvas.height = Math.max(2, Math.round(bh / q));
    _pxc.drawImage(b, bx, by, bw, bh, 0, 0, _px.width, _px.height); ctx.imageSmoothingEnabled = false; ctx.drawImage(_px, bx, by, bw, bh); ctx.imageSmoothingEnabled = true;
  }
  // separação de cor leve
  ctx.globalCompositeOperation = 'screen'; ctx.globalAlpha = 0.35 * forca; ctx.drawImage(b, 8 * forca * cw / 540, 0); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
  ctx.restore();
}
export function flash(ctx, a, cor = '#fff') { if (a <= 0) return; ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = clamp(a); ctx.fillStyle = cor; ctx.fillRect(0, 0, ctx.canvas.width, ctx.canvas.height); ctx.restore(); }
export function inverte(ctx) { ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalCompositeOperation = 'difference'; ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, ctx.canvas.width, ctx.canvas.height); ctx.restore(); }
const _graos = [];
export function grao(ctx, t, forca = 0.07) {
  if (!_graos.length) for (let k = 0; k < 4; k++) { const g = document.createElement('canvas'); g.width = g.height = 256; const gc = g.getContext('2d'); const d = gc.createImageData(256, 256); const r = aleat(k + 9);
    for (let i = 0; i < d.data.length; i += 4) { const v = r() * 255; d.data[i] = d.data[i + 1] = d.data[i + 2] = v; d.data[i + 3] = 255; } gc.putImageData(d, 0, 0); _graos.push(g); }
  const g = _graos[Math.floor(t * 30) % 4]; ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = forca; ctx.globalCompositeOperation = 'overlay';
  ctx.fillStyle = ctx.createPattern(g, 'repeat'); ctx.fillRect(0, 0, ctx.canvas.width, ctx.canvas.height); ctx.restore();
}
export function vinheta(ctx, forca = 0.55) {
  ctx.save(); const gr = ctx.createRadialGradient(W / 2, H / 2, H * 0.25, W / 2, H / 2, H * 0.75);
  gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(1, `rgba(0,0,0,${forca})`); ctx.fillStyle = gr; ctx.fillRect(0, 0, W, H); ctx.restore();
}

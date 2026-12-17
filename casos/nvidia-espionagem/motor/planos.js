/* Tomadas do vídeo (ver docs/PLANO.md). Cada tomada: { id, a, b, cam: teclas, desenhar(ctx, t, u, cam) }.
   t = tempo global (s), u = tempo dentro da tomada. Os textos usam os tempos reais das palavras (narracao/palavras_pt.json). */
import * as B from './base.js';
const { W, H, COR, F, camera, camada, img, cobrir, imgPixelada, texto, falado, etiqueta, mira, bandeiraChina, prog, sai, suave, lerp, clamp, volta } = B;

const IMAGENS = {
  jensen_abertura: 'imagens/prontas/jensen_abertura.png',
  brinde: 'imagens/originais/alice_jensen_bar_taipei_2024_brinde.jpg',
  evento: 'imagens/originais/alice_jensen_abraco_computex_2024.jpg',
  senado_pe: 'imagens/originais/jensen_terno_senado_de_pe.jpg',
  juramento_mt: 'imagens/prontas/jensen_juramento_mt.png',
  jantar: 'imagens/originais/alice_jensen_jantar_taipei_2025.jpg',
  alice_verm: 'imagens/prontas/alice_retrato_verm.png',
  trump_verm: 'imagens/prontas/trump_verm.png',
  jensen_aceno: 'imagens/prontas/jensen_aceno.png',
  jensen_jaqueta: 'imagens/prontas/jensen_jaqueta.png',
  capitolio: 'imagens/originais/capitolio_sala_audiencia_senado.jpg',
  megaspeed: 'imagens/originais/megaspeed_logo.png',
  depoimento: 'imagens/originais/jensen_terno_senado_depoimento.jpg',
  juramento2: 'imagens/originais/jensen_terno_senado_juramento_2.jpg',
  juramento_foto: 'imagens/originais/jensen_terno_senado_juramento_1.jpg',
  senado1: 'imagens/originais/jensen_terno_senado_1.jpg',
  /* opcionais: se a foto pública não existir, o plano usa silhueta ou texto */
  vance: 'imagens/originais/vance_retrato.jpg',
  musk: 'imagens/originais/musk_retrato.jpg',
  altman: 'imagens/originais/altman_retrato.jpg',
  amodei: 'imagens/originais/amodei_retrato_2.jpg',
  plenario: 'imagens/originais/capitolio_plenario_sessao_conjunta_1.jpg',
};
const MAPA = 'imagens/originais/paises_110m.geojson';
const FONTES = [
  [F.titulo, 'inter-tight_inter-tight-latin-900-normal.woff2', 900], [F.titulo, 'inter-tight_inter-tight-latin-800-normal.woff2', 800],
  [F.titulo, 'inter-tight_inter-tight-latin-500-normal.woff2', 500], [F.cond, 'anton_anton-latin-400-normal.woff2', 400],
  [F.mono, 'ibm-plex-mono_ibm-plex-mono-latin-500-normal.woff2', 500], [F.maquina, 'courier-prime_courier-prime-latin-700-normal.woff2', 700],
  [F.maquina, 'courier-prime_courier-prime-latin-400-normal.woff2', 400], [F.gotica, 'unifrakturmaguntia_unifrakturmaguntia-latin-400-normal.woff2', 400],
  [F.serifa, 'instrument-serif_instrument-serif-latin-400-italic.woff2', 400, 'italic'], [F.serifa, 'instrument-serif_instrument-serif-latin-400-normal.woff2', 400],
];
/* Ajustes que dependem das fotos (rosto dentro do recorte, em fração da imagem) */
const ROSTO = { jensen_abertura: [0.53, 0.31, 0.30, 0.34] };

export async function montar(ctx) {
  await Promise.all(FONTES.map(async ([fam, arq, peso, estilo]) => { const f = new FontFace(fam, `url(fontes/${arq})`, { weight: String(peso), style: estilo || 'normal' }); await f.load(); document.fonts.add(f); }));
  const I = {};
  await Promise.all(Object.entries(IMAGENS).map(async ([k, url]) => { const im = new Image(); im.src = url; try { await im.decode(); I[k] = im; } catch { console.warn('sem imagem', k); I[k] = null; } }));
  try { I.geo = await (await fetch(MAPA)).json(); } catch { console.warn('sem mapa'); I.geo = null; }
  const PAL = await (await fetch('narracao/palavras_pt.json')).json();
  const frase = (n, de = 0, ate = 999) => PAL.filter(p => p.f === n).slice(de, ate);
  const TOMADAS = tomadas(I, frase);
  TOMADAS.forEach(tm => tm.camf = camera(tm.cam || [[0, 0, 0, 1, 0]]));

  /* efeitos globais (instantes dos efeitos sonoros correspondentes) */
  const GLITCH = [[0.00, 0.40, 1.0], [2.38, 2.60, 0.8], [3.86, 4.10, 0.9], [11.85, 12.05, 0.5], [18.62, 18.85, 1.0], [31.40, 31.60, 0.8], [36.55, 36.75, 0.8], [51.30, 51.50, 0.8]];
  const TREMOR = [[8.77, 9.35, 26], [37.90, 38.70, 40]];
  const quanto = (lista, t) => { for (const [a, b, f] of lista) if (t >= a && t < b) return f * (1 - (t - a) / (b - a)); return 0; };

  return function desenhar(t) {
    ctx.save(); ctx.fillStyle = COR.preto; ctx.fillRect(0, 0, W, H);
    const tm = TOMADAS.find(x => t >= x.a && t < x.b) || TOMADAS[TOMADAS.length - 1]; const u = t - tm.a;
    const cam = tm.camf(u); const tr = quanto(TREMOR, t);
    if (tr) { cam.x += (B.ruido(t * 61) - 0.5) * tr; cam.y += (B.ruido(t * 67 + 5) - 0.5) * tr; cam.r += (B.ruido(t * 53 + 9) - 0.5) * tr * 0.0012; }
    tm.desenhar(ctx, t, u, cam);
    ctx.restore();
    B.vinheta(ctx, tm.vinheta ?? 0.5);
    const g = quanto(GLITCH, t); if (g > 0.02) B.glitch(ctx, g, Math.floor(t * 30) + 7);
    if (t >= 18.62 && t < 18.80) B.inverte(ctx);
    // flash branco da tomada T03 -> T04
    if (t >= 4.90 && t < 5.25) B.flash(ctx, B.entra(prog(t, 4.90, 5.22))); else if (t >= 5.25 && t < 5.50) B.flash(ctx, 1 - sai(prog(t, 5.25, 5.50)));
    B.grao(ctx, t, 0.08);
  };
}

/* ---------- peças desenhadas usadas a partir da T11 ---------- */
const limpa = ps => ps.map(p => ({ ...p, w: p.w.replace(/[,.;:]+$/, '') }));
const hash = (a, b = 0) => { const s = Math.sin(a * 12.9898 + b * 78.233) * 43758.5453; return s - Math.floor(s); };
const surge = (ctx, t, t0, cx, cy, fn, dur = 0.18) => { if (t < t0) return; const k = B.pop(t, t0, dur); ctx.save(); ctx.globalAlpha *= k.a; ctx.translate(cx, cy); ctx.scale(k.s, k.s); fn(); ctx.restore(); };

function silhueta(ctx, cx, cy, h, cor = '#555') {
  ctx.save(); ctx.fillStyle = cor;
  ctx.beginPath(); ctx.arc(cx, cy - h * 0.2, h * 0.19, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.moveTo(cx - h * 0.42, cy + h * 0.5);
  ctx.bezierCurveTo(cx - h * 0.42, cy + h * 0.06, cx - h * 0.2, cy + h * 0.03, cx, cy + h * 0.03);
  ctx.bezierCurveTo(cx + h * 0.2, cy + h * 0.03, cx + h * 0.42, cy + h * 0.06, cx + h * 0.42, cy + h * 0.5); ctx.closePath(); ctx.fill();
  ctx.restore();
}
/* foto dentro de um círculo; o.rosto = [cx, cy, larg, alt] do rosto em fração da imagem */
function circulo(ctx, im, cx, cy, r, o = {}) {
  ctx.save(); ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.closePath(); ctx.fillStyle = o.fundo || '#2a2a2a'; ctx.fill(); ctx.clip();
  if (im && o.rosto) { const [fx, fy, fw] = o.rosto; const e = 2 * r / (fw * im.width * (o.zoom || 1.7)); ctx.save(); if (o.filtro) ctx.filter = o.filtro; ctx.drawImage(im, cx - fx * im.width * e, cy - fy * im.height * e, im.width * e, im.height * e); ctx.restore(); }
  else if (im) cobrir(ctx, im, cx - r, cy - r, 2 * r, 2 * r, { foco: o.foco || [0.5, 0.3], zoom: o.zoom, filtro: o.filtro });
  else silhueta(ctx, cx, cy + r * 0.3, r * 1.5, o.corSil || '#111');
  ctx.restore();
  if (o.borda !== false) { ctx.save(); ctx.lineWidth = o.linha || 10; ctx.strokeStyle = o.borda || '#fff'; ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.stroke(); ctx.restore(); }
}
function seta(ctx, x0, y0, x1, y1, u, o = {}) {
  if (u <= 0) return; u = clamp(u); const x = lerp(x0, x1, u), y = lerp(y0, y1, u), lw = o.linha || 8;
  ctx.save(); ctx.strokeStyle = ctx.fillStyle = o.cor || '#111'; ctx.lineWidth = lw; ctx.lineCap = 'round'; if (o.tracejado) ctx.setLineDash([22, 18]);
  ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x, y); ctx.stroke(); ctx.setLineDash([]);
  const a = Math.atan2(y1 - y0, x1 - x0), s = lw * 3.4;
  ctx.beginPath(); ctx.moveTo(x + lw * Math.cos(a), y + lw * Math.sin(a)); ctx.lineTo(x - s * Math.cos(a - 0.45), y - s * Math.sin(a - 0.45)); ctx.lineTo(x - s * Math.cos(a + 0.45), y - s * Math.sin(a + 0.45)); ctx.closePath(); ctx.fill();
  ctx.restore();
}
/* nota de dólar desenhada (sem imagem de cédula real) */
function nota(ctx, x, y, w, giro, alpha = 1) {
  const h = w * 0.43; ctx.save(); ctx.globalAlpha *= alpha; ctx.translate(x, y); ctx.rotate(giro);
  ctx.fillStyle = '#c9d8b6'; ctx.fillRect(-w / 2, -h / 2, w, h);
  ctx.strokeStyle = '#3e5b2c'; ctx.lineWidth = w * 0.018; ctx.strokeRect(-w / 2 + w * 0.04, -h / 2 + h * 0.09, w * 0.92, h * 0.82);
  ctx.fillStyle = '#7c9866'; ctx.beginPath(); ctx.ellipse(0, 0, w * 0.13, h * 0.32, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#3e5b2c'; B.fonte(ctx, F.cond, h * 0.34); ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText('100', -w * 0.34, -h * 0.22); ctx.fillText('100', w * 0.34, h * 0.24); B.fonte(ctx, F.serifa, h * 0.42, 400); ctx.fillText('$', 0, h * 0.02);
  ctx.restore();
}
/* card de manchete recriada (papel creme); linhas em serifa; destaque = [linha, largura, cor] */
function manchete(ctx, t, t0, linhas, o = {}) {
  const w = o.w || 960, lh = o.lh || 100, tam = o.tam || 86, h = 250 + linhas.length * lh;
  if (t < t0) return;
  ctx.save(); ctx.translate(o.x ?? W / 2, o.y ?? 760); ctx.rotate(o.giro ?? -0.025);
  const k = volta(prog(t, t0, t0 + 0.25)); ctx.translate((1 - k) * (o.de ?? 1000), 0);
  ctx.fillStyle = COR.creme; ctx.shadowColor = 'rgba(0,0,0,0.6)'; ctx.shadowBlur = 40; ctx.fillRect(-w / 2, -h / 2, w, h); ctx.shadowBlur = 0;
  const x0 = -w / 2 + 40, y0 = -h / 2 + 46; ctx.fillStyle = '#111'; ctx.fillRect(x0, y0, w - 80, 6);
  texto(ctx, o.secao || 'MUNDO  ·  TECNOLOGIA', x0, y0 + 48, { fam: F.mono, tam: 26, peso: 500, alin: 'left', cor: '#555', espaco: 4 });
  if (o.destaque) { const [li, lw, cor] = o.destaque; const hl = sai(clamp((t - t0 - 0.35) / 0.5)); ctx.fillStyle = cor || 'rgba(242,140,40,0.75)'; ctx.fillRect(x0 - 10, y0 + 88 + li * lh, lw * hl, lh * 0.88); }
  linhas.forEach((s, i) => texto(ctx, s, x0, y0 + 88 + lh * 0.72 + i * lh, { fam: F.serifa, tam, peso: 400, alin: 'left', cor: '#111', espaco: -1 }));
  texto(ctx, 'Recriação em português de manchete publicada na imprensa', x0, h / 2 - 34, { fam: F.mono, tam: 22, peso: 500, alin: 'left', cor: '#777' });
  ctx.restore();
}
/* mapa escuro a partir de dados abertos (Natural Earth); clon/clat = centro, esc = px por grau */
function mapa(ctx, geo, clon, clat, esc, o = {}) {
  const px = lon => W / 2 + (lon - clon) * esc, py = lat => H / 2 - (lat - clat) * esc * 1.15;
  ctx.save(); ctx.fillStyle = '#0b0f14'; ctx.fillRect(-200, -200, W + 400, H + 400);
  ctx.strokeStyle = 'rgba(255,255,255,0.06)'; ctx.lineWidth = 2;
  for (let lon = -180; lon <= 180; lon += 10) { const x = px(lon); if (x > -50 && x < W + 50) { ctx.beginPath(); ctx.moveTo(x, -200); ctx.lineTo(x, H + 200); ctx.stroke(); } }
  for (let lat = -80; lat <= 80; lat += 10) { const y = py(lat); if (y > -50 && y < H + 50) { ctx.beginPath(); ctx.moveTo(-200, y); ctx.lineTo(W + 200, y); ctx.stroke(); } }
  if (geo) for (const f of geo.features) {
    const pr = f.properties || {}; const id = pr.ADM0_A3 || pr.ISO_A3 || pr.adm0_a3 || pr.iso_a3; const dest = (o.destaque || {})[id];
    const polys = f.geometry.type === 'Polygon' ? [f.geometry.coordinates] : f.geometry.coordinates;
    ctx.beginPath(); for (const p of polys) for (const anel of p) { anel.forEach(([lo, la], i) => i ? ctx.lineTo(px(lo), py(la)) : ctx.moveTo(px(lo), py(la))); ctx.closePath(); }
    ctx.fillStyle = dest || '#222831'; ctx.fill('evenodd'); ctx.strokeStyle = dest ? '#ff9b8f' : '#3b4450'; ctx.lineWidth = dest ? 3 : 1.6; ctx.stroke();
  }
  ctx.restore(); return { px, py };
}
function pino(ctx, x, y, t, t0, cor = COR.vermelho) {
  if (t < t0) return; ctx.save();
  for (let k = 0; k < 3; k++) { const v = ((t - t0) * 1.1 + k / 3) % 1; ctx.globalAlpha = 1 - v; ctx.strokeStyle = cor; ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(x, y, 18 + v * 120, 0, Math.PI * 2); ctx.stroke(); }
  ctx.globalAlpha = 1; ctx.fillStyle = cor; ctx.shadowColor = cor; ctx.shadowBlur = 30; ctx.beginPath(); ctx.arc(x, y, 16 * B.pop(t, t0).s, 0, Math.PI * 2); ctx.fill(); ctx.restore();
}
function estrelas(ctx, x, y, r) {
  ctx.save(); ctx.fillStyle = '#FFDE00'; const est = (sx, sy, rr) => { ctx.beginPath(); for (let i = 0; i < 10; i++) { const q = i % 2 ? rr * 0.382 : rr; const a = -Math.PI / 2 + i * Math.PI / 5; ctx.lineTo(sx + q * Math.cos(a), sy + q * Math.sin(a)); } ctx.closePath(); ctx.fill(); };
  est(x, y, r); [[2, -1.6], [2.8, -0.6], [2.8, 0.7], [2, 1.6]].forEach(([dx, dy]) => est(x + dx * r, y + dy * r, r * 0.34)); ctx.restore();
}
function chip(ctx, cx, cy, s) {
  ctx.save(); ctx.translate(cx, cy); ctx.strokeStyle = '#777'; ctx.lineWidth = s * 0.04;
  for (let i = 0; i < 6; i++) { const p = -s / 2 + s * (i + 0.5) / 6; for (const [a, b, c, d] of [[p, -s / 2, p, -s * 0.66], [p, s / 2, p, s * 0.66], [-s / 2, p, -s * 0.66, p], [s / 2, p, s * 0.66, p]]) { ctx.beginPath(); ctx.moveTo(a, b); ctx.lineTo(c, d); ctx.stroke(); } }
  ctx.fillStyle = '#1d1d1d'; ctx.fillRect(-s / 2, -s / 2, s, s); ctx.fillStyle = COR.verde; ctx.fillRect(-s * 0.27, -s * 0.27, s * 0.54, s * 0.54);
  ctx.fillStyle = '#1d1d1d'; B.fonte(ctx, F.mono, s * 0.16, 500); ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('GPU', 0, 2); ctx.restore();
}
/* placa de vídeo genérica em 3D falso: ang gira no eixo vertical */
function placa(ctx, cx, cy, w, ang, t) {
  const h = w * 0.4, c = Math.cos(ang), s = Math.sin(ang), esp = w * 0.08, fw = w * Math.abs(c);
  ctx.save(); ctx.translate(cx, cy);
  if (Math.abs(s) > 0.02) { ctx.fillStyle = '#111'; const e = esp * Math.abs(s); ctx.fillRect(s > 0 ? fw / 2 : -fw / 2 - e, -h / 2 + 8, e, h - 16); }
  ctx.scale(Math.max(0.03, Math.abs(c)), 1);
  if (c >= 0) {
    ctx.fillStyle = '#2b2e33'; ctx.beginPath(); ctx.roundRect(-w / 2, -h / 2, w, h, 22); ctx.fill();
    ctx.fillStyle = COR.verde; ctx.fillRect(-w / 2 + 20, -h / 2 + h * 0.07, w - 40, h * 0.045);
    for (const fx of [-w * 0.24, w * 0.24]) {
      ctx.fillStyle = '#141414'; ctx.beginPath(); ctx.arc(fx, h * 0.05, h * 0.36, 0, Math.PI * 2); ctx.fill();
      ctx.save(); ctx.translate(fx, h * 0.05); ctx.rotate(t * 16); ctx.fillStyle = '#41454c';
      for (let i = 0; i < 9; i++) { ctx.rotate(Math.PI * 2 / 9); ctx.beginPath(); ctx.ellipse(h * 0.17, 0, h * 0.16, h * 0.05, 0.5, 0, Math.PI * 2); ctx.fill(); }
      ctx.fillStyle = '#1a1a1a'; ctx.beginPath(); ctx.arc(0, 0, h * 0.09, 0, Math.PI * 2); ctx.fill(); ctx.restore();
    }
  } else {
    ctx.fillStyle = '#1c1e21'; ctx.beginPath(); ctx.roundRect(-w / 2, -h / 2, w, h, 22); ctx.fill(); ctx.fillStyle = '#2c3035';
    for (let i = 0; i < 9; i++) ctx.fillRect(-w * 0.42 + i * w * 0.095, -h * 0.3, w * 0.05, h * 0.5);
    ctx.fillStyle = COR.verde; ctx.fillRect(-w / 2 + 20, h * 0.32, w - 40, h * 0.04);
  }
  ctx.fillStyle = '#c9a84a'; ctx.fillRect(-w * 0.4, h / 2, w * 0.55, h * 0.07);
  ctx.restore();
}
/* gráfico de linha: pts de 0 a 1 (1 = topo), u = quanto já foi desenhado */
function grafico(ctx, pts, u, x0, y0, w, h, o = {}) {
  const n = pts.length - 1, m = clamp(u) * n, i0 = Math.floor(m), f = m - i0; const P = i => [x0 + w * i / n, y0 + h * (1 - pts[i])];
  const L = []; for (let i = 0; i <= i0; i++) L.push(P(i)); if (i0 < n) { const a = P(i0), b = P(i0 + 1); L.push([lerp(a[0], b[0], f), lerp(a[1], b[1], f)]); }
  ctx.save(); const ult = L[L.length - 1];
  if (o.preenche) { ctx.beginPath(); L.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)); ctx.lineTo(ult[0], y0 + h); ctx.lineTo(x0, y0 + h); ctx.closePath();
    const g = ctx.createLinearGradient(0, y0, 0, y0 + h); g.addColorStop(0, o.preenche); g.addColorStop(1, 'rgba(0,0,0,0)'); ctx.fillStyle = g; ctx.fill(); }
  ctx.beginPath(); L.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)); ctx.strokeStyle = o.cor || COR.vermelho; ctx.lineWidth = o.linha || 10; ctx.lineJoin = 'round'; ctx.shadowColor = o.cor || COR.vermelho; ctx.shadowBlur = 24; ctx.stroke();
  ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(ult[0], ult[1], (o.linha || 10) * 1.1, 0, Math.PI * 2); ctx.fill();
  ctx.restore(); return ult;
}
function grade(ctx, cor, passo = 90) { ctx.save(); ctx.strokeStyle = cor; ctx.lineWidth = 2; for (let x = 0; x <= W; x += passo) { ctx.beginPath(); ctx.moveTo(x, -200); ctx.lineTo(x, H + 200); ctx.stroke(); } for (let y = -180; y <= H + 200; y += passo) { ctx.beginPath(); ctx.moveTo(-200, y); ctx.lineTo(W + 200, y); ctx.stroke(); } ctx.restore(); }
function engrenagem(ctx, cx, cy, r, dentes, ang, cor, furo) {
  ctx.save(); ctx.translate(cx, cy); ctx.rotate(ang); ctx.fillStyle = cor; ctx.beginPath();
  for (let i = 0; i < dentes * 2; i++) { const a0 = i * Math.PI / dentes, a1 = (i + 1) * Math.PI / dentes, rr = i % 2 ? r : r * 1.2; ctx.lineTo(rr * Math.cos(a0), rr * Math.sin(a0)); ctx.lineTo(rr * Math.cos(a1), rr * Math.sin(a1)); }
  ctx.closePath(); ctx.fill(); ctx.fillStyle = furo; ctx.beginPath(); ctx.arc(0, 0, r * 0.38, 0, Math.PI * 2); ctx.fill(); ctx.restore();
}
/* palavras em serifa que saem do desfoque para o nítido */
function desfocado(ctx, pals, t, linhas, cy, o) {
  let k = 0; const tam = o.tam, gap = tam * 0.28;
  linhas.forEach((n, li) => {
    const ws = pals.slice(k, k + n); k += n; const ls = ws.map(p => B.medir(ctx, p.w, o.fam, tam, o.peso, 0, o.estilo || ''));
    let x = W / 2 - (ls.reduce((a, b) => a + b, 0) + gap * (ws.length - 1)) / 2; const y = cy + li * tam * 1.12;
    ws.forEach((p, i) => { const v = prog(t, p.a - 0.1, p.a + 0.3); if (v > 0) { ctx.save(); ctx.filter = `blur(${((1 - sai(v)) * 22).toFixed(1)}px)`;
      texto(ctx, p.w, x + ls[i] / 2, y, { fam: o.fam, tam, peso: o.peso, estilo: o.estilo || '', cor: o.cor, alpha: clamp(v * 2.5) }); ctx.restore(); } x += ls[i] + gap; });
  });
}
function maquina(ctx, s, x, y, t, t0, o = {}) {
  if (t < t0) return 0; const n = Math.min(s.length, Math.floor((t - t0) * (o.cps || 22)) + 1), vis = s.slice(0, n), tam = o.tam || 64;
  const l = B.medir(ctx, s, F.maquina, tam, 700, 0); const x0 = x - l / 2;
  ctx.save(); ctx.fillStyle = 'rgba(0,0,0,0.82)'; ctx.fillRect(x0 - 24, y - tam * 0.95, B.medir(ctx, vis, F.maquina, tam, 700, 0) + 48, tam * 1.3); ctx.restore();
  texto(ctx, vis, x0, y, { fam: F.maquina, tam, peso: 700, alin: 'left', cor: o.cor || '#fff' });
  if (n < s.length || Math.floor(t * 3) % 2) { const cx = x0 + B.medir(ctx, vis, F.maquina, tam, 700, 0) + 6; ctx.save(); ctx.fillStyle = o.cor || '#fff'; ctx.fillRect(cx, y - tam * 0.72, tam * 0.5, tam * 0.8); ctx.restore(); }
  return n / s.length;
}
function cartaoMegaspeed(ctx, I, cx, cy, w) {
  const h = w * 0.5; ctx.save(); ctx.fillStyle = '#101418'; ctx.strokeStyle = '#3d4a57'; ctx.lineWidth = 4; ctx.beginPath(); ctx.roundRect(cx - w / 2, cy - h / 2, w, h, 26); ctx.fill(); ctx.stroke(); ctx.restore();
  if (I.megaspeed) img(ctx, I.megaspeed, cx, cy - h * 0.06, w * 0.78); else texto(ctx, 'MEGASPEED', cx, cy + 20, { tam: w * 0.13, cor: '#fff', espaco: 4 });
  texto(ctx, 'SINGAPURA', cx, cy + h * 0.38, { fam: F.mono, tam: w * 0.05, peso: 500, cor: '#9fb0c0', espaco: 6 });
}

function tomadas(I, frase) {
  return [
  /* T01 — 0 a 2,38: preto, Jensen surge em pixels, mira trava no rosto, título */
  { id: 'T01', a: 0, b: 2.38, cam: [[0, 0, 40, 1.0], [2.38, 0, -10, 1.07]], desenhar(ctx, t, u, cam) {
    camada(ctx, cam, 0.4, () => { ctx.fillStyle = '#111'; for (let i = 0; i < 14; i++) ctx.fillRect(0, 120 + i * 130, W, 1); });
    camada(ctx, cam, 1, () => {
      const im = I.jensen_abertura; const alt = 980; const larg = im ? alt * im.width / im.height : 800; const cx = W / 2, cy = 1450 - alt / 2;
      if (im) imgPixelada(ctx, im, cx, cy, larg, prog(t, 0.0, 0.45));
      const r = ROSTO.jensen_abertura; if (im) mira(ctx, cx - larg / 2 + r[0] * larg, cy - alt / 2 + r[1] * alt, r[2] * larg, r[3] * alt, t, 1.15, { rotulo: 'ALVO IDENTIFICADO' });
    });
    camada(ctx, cam, 1.25, () => {
      falado(ctx, frase(1, 0, 3), t, W / 2, 300, { tam: 92, caixa: 'alta', espaco: -3 });
      const ut = prog(t, 0.80, 1.05); if (ut > 0) {
        const k = volta(ut); const y = 1640;
        const T = 124; const l1 = B.medir(ctx, 'Jensen', F.titulo, T, 900, -5), l2 = B.medir(ctx, 'Huang', F.titulo, T, 900, -5); const q = 54, gap = 22;
        const x0 = W / 2 - (l1 + l2 + q + gap * 2) / 2;
        ctx.save(); ctx.globalAlpha = clamp(ut * 2); ctx.translate(0, (1 - k) * 60);
        texto(ctx, 'Jensen', x0, y, { tam: T, espaco: -5, alin: 'left' }); ctx.fillStyle = COR.verde; ctx.fillRect(x0 + l1 + gap, y - q - 14, q, q);
        texto(ctx, 'Huang', x0 + l1 + q + gap * 2, y, { tam: T, espaco: -5, alin: 'left' });
        texto(ctx, 'PRESIDENTE E CEO DA NVIDIA', W / 2, y + 78, { fam: F.mono, tam: 34, peso: 500, espaco: 6, cor: '#CFCFCF', alpha: clamp((t - 1.1) * 4) });
        ctx.restore();
      }
    });
  } },
  /* T02 — 2,38 a 3,88: brinde Jensen + Alice em P&B na metade de cima; "sedução" enorme */
  { id: 'T02', a: 2.38, b: 3.88, cam: [[0, -30, 0, 1.04], [1.5, 30, 0, 1.12]], desenhar(ctx, t, u, cam) {
    camada(ctx, cam, 1, () => { cobrir(ctx, I.brinde, -60, -40, W + 120, 1260, { foco: [0.5, 0.36], filtro: 'grayscale(1) contrast(1.25) brightness(0.95)' });
      const gr = ctx.createLinearGradient(0, 900, 0, 1220); gr.addColorStop(0, 'rgba(11,11,11,0)'); gr.addColorStop(1, COR.preto); ctx.fillStyle = gr; ctx.fillRect(-100, 900, W + 200, 330); ctx.fillStyle = COR.preto; ctx.fillRect(-100, 1218, W + 200, 900); });
    camada(ctx, cam, 1.3, () => {
      const k = volta(prog(t, 2.38, 2.56));
      texto(ctx, 'golpe de', W / 2, 1150, { fam: F.mono, tam: 46, peso: 500, espaco: 8, cor: '#D8D8D8', alpha: clamp(u * 6) });
      texto(ctx, 'sedução', W / 2, 1400, { fam: F.serifa, estilo: 'italic', peso: 400, tam: 290, espaco: -6, escala: lerp(1.25, 1, k), alpha: clamp(u * 8), sombra: 30 });
      texto(ctx, 'COMUM', W / 2, 1530, { fam: F.titulo, tam: 64, peso: 900, espaco: 18, cor: COR.verde, alpha: clamp((t - 2.5) * 6) });
    });
  } },
  /* T03 — 3,88 a 5,25: preto, "mas é muito mais profundo que isso." e flash */
  { id: 'T03', a: 3.88, b: 5.25, cam: [[0, 0, 0, 1.0], [1.37, 0, 0, 1.1]], desenhar(ctx, t, u, cam) {
    camada(ctx, cam, 1, () => {
      falado(ctx, frase(2), t, W / 2, H / 2, { tam: 120, linhas: [3, 2, 2], espaco: -4, adianta: 0.3,
        estilos: { 4: { fam: F.serifa, estilo: 'italic', peso: 400, tam: 190, cor: COR.verde } } });
    });
  } },
  /* T04 — 5,25 a 6,85: foto do evento (Jensen e Alice), aproximação lenta */
  { id: 'T04', a: 5.25, b: 6.85, cam: [[0, 0, 0, 1.0], [1.6, 40, -60, 1.14]], desenhar(ctx, t, u, cam) {
    camada(ctx, cam, 1, () => cobrir(ctx, I.evento, -40, -40, W + 80, H + 80, { foco: [0.47, 0.35], filtro: 'saturate(0.45) contrast(1.15) brightness(0.85)' }));
    camada(ctx, cam, 0, () => { const gr = ctx.createLinearGradient(0, 1250, 0, H); gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(1, 'rgba(0,0,0,0.85)'); ctx.fillStyle = gr; ctx.fillRect(0, 1250, W, H - 1250);
      falado(ctx, frase(3), t, W / 2, 1560, { tam: 118, linhas: [3, 2], espaco: -4, sombra: 24, estilos: { 4: { cor: COR.verde } } }); });
  } },
  /* T05 — 6,85 a 8,77: Jensen no Senado, etiquetas espalhadas */
  { id: 'T05', a: 6.85, b: 8.77, cam: [[0, 0, 30, 1.06], [1.92, 0, -30, 1.16]], desenhar(ctx, t, u, cam) {
    camada(ctx, cam, 1, () => cobrir(ctx, I.senado_pe, -40, -40, W + 80, H + 80, { foco: [0.43, 0.4], filtro: 'grayscale(1) contrast(1.2) brightness(0.8) blur(1px)' }));
    camada(ctx, cam, 1.2, () => { const p = frase(4);
      etiqueta(ctx, 'ele', 260, 520, t, p[0].a - 0.04, { tam: 90, giro: -0.05 });
      etiqueta(ctx, 'jogava', 700, 700, t, p[1].a - 0.04, { tam: 110, giro: 0.04 });
      etiqueta(ctx, 'um jogo', 360, 1320, t, p[2].a - 0.04, { tam: 110, giro: 0.03 });
      etiqueta(ctx, 'MAIOR.', 560, 1530, t, p[4].a - 0.04, { tam: 170, giro: -0.04, fundo: COR.verde, cor: '#000' });
    });
  } },
  /* T06 — 8,77 a 10,08: gótica vermelha, Jensen em meio-tom com a mão erguida, ficha */
  { id: 'T06', a: 8.77, b: 10.08, cam: [[0, 0, 0, 1.08, 0.01], [1.31, 0, 20, 1.0, -0.005]], desenhar(ctx, t, u, cam) {
    camada(ctx, cam, 0.6, () => texto(ctx, 'Jensen Huang', W / 2, 250, { fam: F.gotica, tam: 150, peso: 400, cor: COR.vermelho, sombra: 40, sombraCor: 'rgba(226,59,46,0.5)' }));
    camada(ctx, cam, 1, () => img(ctx, I.juramento_mt, W / 2, 1060, 800, { escala: lerp(1.12, 1, sai(u / 0.4)) }));
    camada(ctx, cam, 1.15, () => {
      const L = ['Jen-Hsun "Jensen" Huang', 'Nascimento: 17 fev. 1963, Tainan (Taiwan)', 'Cofundador da NVIDIA (1993)', 'Presidente e CEO'];
      ctx.fillStyle = 'rgba(0,0,0,0.75)'; ctx.fillRect(90, 1480, W - 180, 300); ctx.strokeStyle = '#3a3a3a'; ctx.lineWidth = 2; ctx.strokeRect(90, 1480, W - 180, 300);
      L.forEach((s, i) => { const vis = Math.floor(clamp((u - 0.15 - i * 0.18) / 0.4) * s.length);
        texto(ctx, s.slice(0, vis), 125, 1545 + i * 62, { fam: F.mono, tam: i ? 31 : 38, peso: 500, alin: 'left', cor: i ? '#BDBDBD' : '#fff' }); });
    });
  } },
  /* T07 — 10,08 a 11,00: logo verde com brilho */
  { id: 'T07', a: 10.08, b: 11.00, cam: [[0, 0, 0, 0.92], [0.92, 0, 0, 1.06]], desenhar(ctx, t, u, cam) {
    camada(ctx, cam, 1, () => { const g = ctx.createRadialGradient(W / 2, H / 2, 10, W / 2, H / 2, 700); g.addColorStop(0, 'rgba(118,185,0,0.28)'); g.addColorStop(1, 'rgba(118,185,0,0)'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
      if (I.logo_nvidia) { img(ctx, I.logo_nvidia, W / 2, H / 2, 820, { filtro: 'drop-shadow(0 0 40px rgba(118,185,0,0.9))' }); }
      else texto(ctx, 'NVIDIA', W / 2, H / 2 + 60, { tam: 200, cor: COR.verde, espaco: 8, sombra: 60, sombraCor: 'rgba(118,185,0,0.9)' }); });
  } },
  /* T08 — 11,00 a 12,50: "Todo mundo focou no caso" em etiquetas, caixa de glitch */
  { id: 'T08', a: 11.0, b: 12.5, cam: [[0, 0, 0, 1.0], [1.5, 0, 0, 1.08]], desenhar(ctx, t, u, cam) {
    camada(ctx, cam, 0.7, () => { ctx.strokeStyle = COR.verde; ctx.lineWidth = 6; const j = (B.ruido(Math.floor(t * 12)) - 0.5) * 18; ctx.strokeRect(120 + j, 640, W - 240, 640);
      ctx.fillStyle = 'rgba(118,185,0,0.10)'; ctx.fillRect(120 + j, 640, W - 240, 640); });
    camada(ctx, cam, 1, () => { const p = frase(5);
      etiqueta(ctx, 'Todo mundo', W / 2, 800, t, p[0].a - 0.04, { tam: 120 });
      etiqueta(ctx, 'focou', W / 2, 960, t, p[2].a - 0.04, { tam: 120, giro: -0.03 });
      etiqueta(ctx, 'no caso', W / 2, 1120, t, p[4].a - 0.04, { tam: 120, giro: 0.03, fundo: COR.vermelho, cor: '#fff' });
    });
  } },
  /* T09 — 12,50 a 14,87: mural de provas; câmera desce */
  { id: 'T09', a: 12.5, b: 14.87, cam: [[0, 0, -140, 1.06], [2.37, 0, 150, 1.0]], desenhar(ctx, t, u, cam) {
    camada(ctx, cam, 0.5, () => { ctx.fillStyle = '#1b1a18'; ctx.fillRect(-200, -300, W + 400, H + 600); ctx.strokeStyle = 'rgba(255,255,255,0.05)'; ctx.lineWidth = 2;
      for (let x = -200; x < W + 200; x += 60) { ctx.beginPath(); ctx.moveTo(x, -300); ctx.lineTo(x, H + 300); ctx.stroke(); } });
    const cai = (t0) => { const k = volta(prog(t, t0, t0 + 0.22)); return { e: lerp(1.35, 1, k), a: clamp((t - t0) * 7) }; };
    camada(ctx, cam, 1, () => {
      let k = cai(12.55); ctx.save(); ctx.globalAlpha = k.a; ctx.translate(540, 470); ctx.rotate(-0.05); ctx.scale(k.e, k.e);
      ctx.fillStyle = '#f4f1ea'; ctx.shadowColor = 'rgba(0,0,0,0.6)'; ctx.shadowBlur = 30; ctx.fillRect(-430, -330, 860, 680); ctx.shadowBlur = 0;
      cobrir(ctx, I.jantar, -400, -300, 800, 560, { foco: [0.55, 0.4], filtro: 'grayscale(0.7) contrast(1.1)' }); ctx.restore();
      k = cai(12.70); ctx.save(); ctx.globalAlpha = k.a; ctx.translate(300, 1120); ctx.scale(k.e, k.e); bandeiraChina(ctx, 0, 0, 420, 0.07); ctx.restore();
      k = cai(12.56); ctx.save(); ctx.globalAlpha = k.a; ctx.translate(760, 1180); ctx.scale(k.e, k.e); img(ctx, I.alice_verm, 0, 0, 560, { sombra: 18 }); ctx.restore();
    });
    camada(ctx, cam, 1.2, () => { const p = frase(5);
      etiqueta(ctx, 'ALICE HUANG', 540, 1560, t, p[7].a - 0.04, { tam: 96, fundo: COR.vermelho, cor: '#fff', giro: -0.02 });
      etiqueta(ctx, 'acusações de espionagem', 540, 1720, t, p[11].a - 0.04, { tam: 64, fam: F.mono, peso: 500, espaco: 0 });
    });
  } },
  /* T10 — 14,87 a 17,29: manchete recriada e card com mira */
  { id: 'T10', a: 14.87, b: 17.29, cam: [[0, 0, 0, 1.0], [1.0, 0, 40, 1.05], [2.42, 0, 90, 1.12]], desenhar(ctx, t, u, cam) {
    camada(ctx, cam, 1, () => {
      ctx.save(); ctx.translate(W / 2, 760); ctx.rotate(-0.025); const k = volta(prog(t, 14.87, 15.1)); ctx.translate((1 - k) * 700, 0);
      ctx.fillStyle = COR.creme; ctx.shadowColor = 'rgba(0,0,0,0.6)'; ctx.shadowBlur = 40; ctx.fillRect(-470, -420, 940, 840); ctx.shadowBlur = 0;
      ctx.fillStyle = '#111'; ctx.fillRect(-430, -370, 860, 6);
      texto(ctx, 'MUNDO  ·  TECNOLOGIA', -430, -320, { fam: F.mono, tam: 26, peso: 500, alin: 'left', cor: '#555', espaco: 4 });
      const linhas = ['Quem é Alice Huang?', 'Suposta espiã chinesa,', 'empresária ligada ao', 'CEO da Nvidia'];
      const hl = clamp((t - 15.2) / 0.5);
      ctx.fillStyle = 'rgba(242,140,40,0.75)'; ctx.fillRect(-440, -235, 760 * sai(hl), 92);
      linhas.forEach((s, i) => texto(ctx, s, -430, -160 + i * 108, { fam: F.serifa, tam: 88, peso: 400, alin: 'left', cor: '#111', espaco: -1 }));
      texto(ctx, 'Recriação em português de manchete publicada na imprensa', -430, 330, { fam: F.mono, tam: 22, peso: 500, alin: 'left', cor: '#777' });
      ctx.restore();
    });
    camada(ctx, cam, 1.2, () => { const p6 = frase(6), p7 = frase(7);
      etiqueta(ctx, 'Manchete fácil,', W / 2, 1380, t, p6[0].a - 0.04, { tam: 96, giro: -0.02 });
      etiqueta(ctx, 'vilã perfeita.', W / 2, 1560, t, p7[0].a - 0.04, { tam: 110, giro: 0.02, fundo: COR.vermelho, cor: '#fff' });
      if (t > 16.0) mira(ctx, W / 2, 1560, 760, 230, t, 16.0, { rotulo: 'ALVO' });
    });
  } },
  /* T11 — 17,29 a 18,62: notas de dólar desenhadas, desfocadas, deslizando; "dinheiro" em serifa verde */
  { id: 'T11', a: 17.29, b: 18.62, cam: [[0, 0, 0, 1.0], [1.33, 0, 0, 1.08]], desenhar(ctx, t, u, cam) {
    camada(ctx, cam, 0.5, () => { const g = ctx.createRadialGradient(W / 2, H / 2, 100, W / 2, H / 2, 1200); g.addColorStop(0, '#173219'); g.addColorStop(1, '#040704'); ctx.fillStyle = g; ctx.fillRect(-200, -200, W + 400, H + 400);
      for (let i = 0; i < 16; i++) { const d = hash(i, 1), x = hash(i, 2) * W, y0 = hash(i, 3) * (H + 400) - 200, v = 260 + hash(i, 4) * 320;
        ctx.save(); ctx.filter = `blur(${((1 - d) * 7 + 0.5).toFixed(1)}px)`; nota(ctx, x + u * 90 * (hash(i, 5) - 0.5), ((y0 + u * v) % (H + 400)) - 200, 230 + d * 260, (hash(i, 6) - 0.5) * 1.4 + u * (hash(i, 7) - 0.5), 0.3 + d * 0.55); ctx.restore(); } });
    camada(ctx, cam, 1.2, () => { const p = frase(8);
      falado(ctx, p.slice(0, 6), t, W / 2, 760, { tam: 60, fam: F.mono, peso: 500, espaco: 0, caixa: 'alta', max: 900, sombra: 24 });
      falado(ctx, limpa(p.slice(6)), t, W / 2, 1060, { tam: 250, fam: F.serifa, peso: 400, estilo: 'italic', cor: COR.verde, espaco: -6, sombra: 40 });
    });
  } },
  /* T12 — 18,62 a 20,45: glitch invertido; Jensen e Alice (jantar) em P&B; "drama romântico" riscado */
  { id: 'T12', a: 18.62, b: 20.45, cam: [[0, 0, 0, 1.12], [1.83, -30, -20, 1.02]], desenhar(ctx, t, u, cam) {
    camada(ctx, cam, 1, () => { cobrir(ctx, I.jantar, -60, 380, W + 120, 860, { foco: [0.5, 0.42], filtro: 'grayscale(1) contrast(1.3) brightness(0.7)' });
      for (const [y0, y1] of [[380, 520], [1240, 1100]]) { const g = ctx.createLinearGradient(0, y0, 0, y1); g.addColorStop(0, COR.preto); g.addColorStop(1, 'rgba(11,11,11,0)'); ctx.fillStyle = g; ctx.fillRect(-100, Math.min(y0, y1), W + 200, Math.abs(y1 - y0)); } });
    camada(ctx, cam, 0, () => { const p = frase(9);
      falado(ctx, p.slice(0, 4), t, W / 2, 330, { tam: 66, fam: F.mono, peso: 500, caixa: 'alta', espaco: 2, sombra: 24 });
      falado(ctx, limpa(p.slice(4)), t, W / 2, 1420, { tam: 190, fam: F.serifa, peso: 400, estilo: 'italic', cor: '#FF7A93', linhas: [1, 1], espaco: -4, sombra: 40 });
      const ur = prog(t, 20.02, 20.3); if (ur > 0) { ctx.save(); ctx.strokeStyle = COR.vermelho; ctx.lineWidth = 22; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(150, 1250); ctx.lineTo(lerp(150, 940, sai(ur)), lerp(1250, 1620, sai(ur))); ctx.stroke(); ctx.restore(); }
    });
  } },
  /* T13 — 20,45 a 23,00: diagrama em papel quadriculado: chip → Nvidia → Jensen; Megaspeed → Alice; "OCULTA" */
  { id: 'T13', a: 20.45, b: 23.0, vinheta: 0.25, cam: [[0, 0, -70, 1.0], [2.55, 0, 70, 1.04]], desenhar(ctx, t, u, cam) {
    camada(ctx, cam, 0.6, () => { ctx.fillStyle = COR.creme; ctx.fillRect(-200, -300, W + 400, H + 600); grade(ctx, 'rgba(60,110,170,0.16)', 54); });
    camada(ctx, cam, 1, () => {
      const N = { chip: [260, 720], nv: [810, 720], jen: [810, 1110], mega: [270, 1110], ali: [540, 1480] };
      seta(ctx, 370, 720, 620, 720, prog(t, 20.6, 20.85)); seta(ctx, 810, 820, 810, 960, prog(t, 20.85, 21.1));
      seta(ctx, 260, 840, 270, 1000, prog(t, 21.85, 22.1), { cor: COR.vermelho, tracejado: true }); seta(ctx, 330, 1220, 450, 1360, prog(t, 22.05, 22.3), { cor: COR.vermelho });
      seta(ctx, 740, 1240, 650, 1360, prog(t, 22.25, 22.5), { cor: COR.vermelho, tracejado: true });
      surge(ctx, t, 20.5, ...N.chip, () => chip(ctx, 0, 0, 170));
      surge(ctx, t, 20.7, ...N.nv, () => { ctx.fillStyle = '#111'; ctx.fillRect(-170, -70, 340, 140); texto(ctx, 'NVIDIA', 0, 30, { tam: 84, cor: COR.verde, espaco: 4 }); });
      surge(ctx, t, 20.98, ...N.jen, () => { circulo(ctx, I.jensen_abertura, 0, 0, 130, { rosto: ROSTO.jensen_abertura, fundo: '#ddd', borda: '#111' }); etiqueta(ctx, 'JENSEN', 0, 175, t, 21.0, { tam: 44, fundo: '#111', cor: '#fff' }); });
      surge(ctx, t, 21.8, ...N.mega, () => cartaoMegaspeed(ctx, I, 0, 0, 380));
      surge(ctx, t, 22.08, ...N.ali, () => { circulo(ctx, I.alice_verm, 0, 0, 140, { foco: [0.5, 0.28], zoom: 1.3, fundo: '#1a0202', borda: COR.vermelho }); etiqueta(ctx, 'ALICE', 0, 190, t, 22.1, { tam: 44, fundo: COR.vermelho, cor: '#fff' }); });
    });
    camada(ctx, cam, 1.15, () => { const p = frase(10);
      falado(ctx, p.slice(0, 4), t, W / 2, 200, { tam: 48, fam: F.mono, peso: 500, caixa: 'alta', cor: '#333' });
      falado(ctx, limpa(p.slice(4, 8)), t, W / 2, 340, { tam: 96, fam: F.cond, peso: 400, caixa: 'alta', cor: '#111', espaco: 0, linhas: [2, 2] });
      etiqueta(ctx, 'OCULTA', W / 2, 525, t, p[8].a - 0.04, { tam: 110, fundo: COR.vermelho, cor: '#fff', giro: -0.06 });
    });
  } },
  /* T14 — 23,00 a 26,45: Capitólio P&B; "Regras de exportação dos EUA"; "TRAVARAM"; manchete recriada */
  { id: 'T14', a: 23.0, b: 26.45, cam: [[0, 0, 0, 1.0], [3.45, 0, 30, 1.06]], desenhar(ctx, t, u, cam) {
    camada(ctx, cam, 0.8, () => { cobrir(ctx, I.capitolio, -40, -40, W + 80, 940, { foco: [0.5, 0.4], filtro: 'grayscale(1) contrast(1.25) brightness(0.55)' });
      const gr = ctx.createLinearGradient(0, 600, 0, 900); gr.addColorStop(0, 'rgba(11,11,11,0)'); gr.addColorStop(1, COR.preto); ctx.fillStyle = gr; ctx.fillRect(-100, 600, W + 200, 301); ctx.fillStyle = COR.preto; ctx.fillRect(-100, 900, W + 200, H); });
    camada(ctx, cam, 1.1, () => { const p = frase(11);
      falado(ctx, p.slice(0, 6), t, W / 2, 560, { tam: 140, fam: F.cond, peso: 400, caixa: 'alta', espaco: 0, linhas: [3, 1, 2], sombra: 30, estilos: { 5: { cor: COR.verde } } });
      if (t >= p[6].a - 0.04) { ctx.save(); const k = B.pop(t, p[6].a - 0.04, 0.16); ctx.globalAlpha = k.a; ctx.translate(W / 2 - 330, 1010); ctx.scale(k.s, k.s);
        ctx.fillStyle = '#ddd'; ctx.fillRect(-46, -20, 92, 76); ctx.strokeStyle = '#ddd'; ctx.lineWidth = 16; ctx.beginPath(); ctx.arc(0, -20, 32, Math.PI, 0); ctx.stroke(); ctx.fillStyle = '#111'; ctx.fillRect(-7, 4, 14, 30); ctx.restore(); }
      etiqueta(ctx, 'TRAVARAM', W / 2 + 70, 1010, t, p[6].a - 0.04, { tam: 120, fundo: COR.vermelho, cor: '#fff', giro: -0.03 });
      manchete(ctx, t, 25.15, ['EUA agem para bloquear acesso', 'remoto da China a chips de IA', 'em meio a escândalo da Nvidia'], { y: 1430, giro: 0.02, tam: 66, lh: 84, destaque: [0, 820] });
    });
  } },
  /* T15 — 26,45 a 28,00: mapa escuro, China em vermelho com estrelas; "Mas, de repente," */
  { id: 'T15', a: 26.45, b: 28.0, desenhar(ctx, t, u, cam) {
    const esc = lerp(8, 13, sai(prog(t, 26.45, 27.3))); const m = mapa(ctx, I.geo, 104, 33, esc, { destaque: { CHN: '#B3261E' } });
    if (I.geo) estrelas(ctx, m.px(100), m.py(36), esc * 1.4); else { bandeiraChina(ctx, W / 2, H / 2, 600, 0); }
    const p11 = frase(11), p = frase(12);
    falado(ctx, p11.slice(13), t, W / 2, 330, { tam: 66, fam: F.mono, peso: 500, caixa: 'alta', sombra: 24 });
    falado(ctx, p, t, W / 2, 1500, { tam: 140, espaco: -4, sombra: 30, linhas: [1, 2] });
  } },
  /* T16 — 28,00 a 31,40: o mapa desce até Singapura; ponto pulsando; card da Megaspeed; "US$ 6 milhões" */
  { id: 'T16', a: 28.0, b: 31.4, desenhar(ctx, t, u, cam) {
    const k = B.entra(prog(t, 28.0, 28.75)); const esc = lerp(13, 30, k), clat = lerp(33, -6, k), clon = lerp(104, 103.8, k);
    const m = mapa(ctx, I.geo, clon, clat, esc, { destaque: { CHN: '#5a1a16' } });
    pino(ctx, m.px(103.82), m.py(1.35), t, 28.62);
    const p = frase(13);
    etiqueta(ctx, 'uma empresinha', W / 2, 300, t, p[1].a - 0.04, { tam: 84, giro: -0.02 });
    etiqueta(ctx, 'SINGAPURA', m.px(103.82), m.py(1.35) - 120, t, p[3].a - 0.04, { tam: 56, fam: F.mono, peso: 500, fundo: COR.vermelho, cor: '#fff', espaco: 4 });
    surge(ctx, t, 29.15, W / 2, 1120, () => cartaoMegaspeed(ctx, I, 0, 0, 560));
    if (t >= p[5].a - 0.04) texto(ctx, 'SÓ', W / 2, 1390, { fam: F.mono, tam: 50, peso: 500, cor: '#ccc', espaco: 6, alpha: clamp((t - p[5].a + 0.04) * 6) });
    etiqueta(ctx, 'US$ 6 milhões', W / 2, 1490, t, p[6].a - 0.04, { tam: 120, fam: F.cond, peso: 400, espaco: 0, fundo: COR.verde, cor: '#000' });
    if (t >= p[10].a - 0.04) texto(ctx, 'EM CAIXA', W / 2, 1640, { fam: F.mono, tam: 50, peso: 500, cor: '#fff', espaco: 6, alpha: clamp((t - p[10].a + 0.04) * 6) });
  } },
  /* T17 — 31,40 a 36,45: dinheiro pixelado; placa de vídeo girando; corrente placa → Megaspeed → Alice */
  { id: 'T17', a: 31.4, b: 36.45, cam: [[0, 0, 0, 1.0], [2.7, 0, 0, 1.05], [2.71, 0, 0, 1.0], [5.05, 0, 40, 1.05]], desenhar(ctx, t, u, cam) {
    const fase2 = t >= 34.1;
    camada(ctx, cam, 0.5, () => { const q = 60; ctx.fillStyle = '#041004'; ctx.fillRect(-200, -200, W + 400, H + 400); const tk = Math.floor(t * 10);
      for (let y = -120; y < H + 120; y += q) for (let x = -120; x < W + 120; x += q) { const v = hash(x * 0.37 + y * 1.7, tk); ctx.fillStyle = `rgba(118,185,0,${(fase2 ? 0.05 : 0.08) + v * (fase2 ? 0.08 : 0.25)})`; ctx.fillRect(x + 2, y + 2, q - 4, q - 4);
        if (v > 0.93) texto(ctx, '$', x + q / 2, y + q * 0.75, { fam: F.cond, tam: 44, cor: 'rgba(200,255,150,0.6)' }); } });
    const p14 = frase(14), p15 = frase(15);
    if (!fase2) {
      camada(ctx, cam, 1, () => { const ang = (t - 31.4) * 1.6 + B.entra(prog(t, 32.6, 33.4)) * Math.PI * 2;
        const g = ctx.createRadialGradient(W / 2, 1000, 50, W / 2, 1000, 560); g.addColorStop(0, 'rgba(118,185,0,0.35)'); g.addColorStop(1, 'rgba(118,185,0,0)'); ctx.fillStyle = g; ctx.fillRect(0, 400, W, 1200);
        placa(ctx, W / 2, 1000, 780, ang, t); });
      camada(ctx, cam, 1.2, () => {
        falado(ctx, p14.slice(0, 1), t, W / 2, 300, { tam: 64, fam: F.mono, peso: 500, caixa: 'alta', espaco: 4 });
        falado(ctx, p14.slice(1, 2), t, W / 2, 430, { tam: 230, fam: F.cond, peso: 400, caixa: 'alta', espaco: 2, cor: COR.verde, sombra: 40 });
        falado(ctx, p14.slice(2, 5), t, W / 2, 660, { tam: 54, fam: F.mono, peso: 500, caixa: 'alta' });
        etiqueta(ctx, 'chips da Nvidia.', W / 2, 1420, t, p14[5].a - 0.04, { tam: 100, fundo: COR.verde, cor: '#000', giro: -0.02 });
      });
    } else {
      camada(ctx, cam, 1, () => {
        const corrente = (x0, y0, x1, y1, v) => { const n = Math.floor(Math.hypot(x1 - x0, y1 - y0) / 44), a = Math.atan2(y1 - y0, x1 - x0); ctx.save(); ctx.strokeStyle = '#cfcfcf'; ctx.lineWidth = 9;
          for (let i = 0; i < n * clamp(v); i++) { const x = lerp(x0, x1, i / n), y = lerp(y0, y1, i / n); ctx.save(); ctx.translate(x, y); ctx.rotate(a); ctx.beginPath(); ctx.ellipse(0, 0, 30, i % 2 ? 6 : 16, 0, 0, Math.PI * 2); ctx.stroke(); ctx.restore(); } ctx.restore(); };
        corrente(W / 2, 440, W / 2, 610, prog(t, 34.2, 34.6)); corrente(W / 2, 830, W / 2, 1010, prog(t, 35.45, 35.85));
        surge(ctx, t, 34.1, W / 2, 330, () => placa(ctx, 0, 0, 380, 0.25, t));
        surge(ctx, t, 34.45, W / 2, 720, () => cartaoMegaspeed(ctx, I, 0, 0, 440));
        surge(ctx, t, p15[7].a - 0.15, W / 2, 1300, () => { img(ctx, I.alice_verm, 0, 0, 560, { sombra: 18 }); });
      });
      camada(ctx, cam, 1.2, () => {
        falado(ctx, p15.slice(0, 7), t, W / 2, 930, { tam: 46, fam: F.mono, peso: 500, caixa: 'alta', max: 980, fundo: 'rgba(0,0,0,0.75)' });
        etiqueta(ctx, 'ALICE HUANG', W / 2, 1600, t, p15[7].a - 0.04, { tam: 110, fundo: COR.vermelho, cor: '#fff', giro: -0.02 });
        if (t > 35.9) mira(ctx, W / 2, 1300, 520, 520, t, 35.9);
      });
    }
  } },
  /* T18 — 36,45 a 37,90: preto, frase em serifa saindo do desfoque */
  { id: 'T18', a: 36.45, b: 37.9, cam: [[0, 0, 0, 1.0], [1.45, 0, 0, 1.06]], desenhar(ctx, t, u, cam) {
    camada(ctx, cam, 1, () => desfocado(ctx, frase(16, 0, 6), t, [3, 3], 880, { tam: 140, fam: F.serifa, peso: 400, estilo: 'italic', cor: '#f2f2f2' }));
  } },
  /* T19 — 37,90 a 38,70: "TERREMOTO" gigante, tela tremendo, clarão laranja, rachaduras */
  { id: 'T19', a: 37.9, b: 38.7, vinheta: 0.7, desenhar(ctx, t, u, cam) {
    const g = ctx.createRadialGradient(W / 2, H / 2, 50, W / 2, H / 2, 1000); g.addColorStop(0, `rgba(242,140,40,${0.55 - u * 0.4})`); g.addColorStop(1, 'rgba(0,0,0,0)'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    ctx.save(); ctx.strokeStyle = 'rgba(255,255,255,0.85)'; ctx.lineWidth = 4; const v = sai(prog(t, 37.95, 38.25));
    for (let i = 0; i < 9; i++) { let x = W / 2, y = H / 2 + 40, a = i / 9 * Math.PI * 2 + hash(i, 9); ctx.beginPath(); ctx.moveTo(x, y);
      for (let s = 0; s < 7 * v; s++) { a += (hash(i, s) - 0.5) * 0.9; x += Math.cos(a) * 110; y += Math.sin(a) * 110; ctx.lineTo(x, y); } ctx.stroke(); }
    ctx.restore();
    const k = B.pop(t, 37.96, 0.14), j = (1 - u) * 18;
    texto(ctx, 'TERREMOTO', W / 2 - j, H / 2 + 80, { fam: F.cond, tam: 220, peso: 400, cor: 'rgba(0,229,255,0.7)', escala: k.s, alpha: k.a });
    texto(ctx, 'TERREMOTO', W / 2 + j, H / 2 + 80, { fam: F.cond, tam: 220, peso: 400, cor: 'rgba(226,59,46,0.8)', escala: k.s, alpha: k.a });
    texto(ctx, 'TERREMOTO', W / 2, H / 2 + 80, { fam: F.cond, tam: 220, peso: 400, cor: '#fff', escala: k.s, alpha: k.a });
    B.flash(ctx, 0.7 * (1 - sai(prog(t, 37.9, 38.15))), COR.laranja);
  } },
  /* T20 — 38,70 a 41,00: NVIDIA ao fundo + recorte do Jensen saindo; "Jensen deixou o cargo de CEO" em tarja */
  { id: 'T20', a: 38.7, b: 41.0, cam: [[0, 0, 0, 1.06], [2.3, 0, 0, 1.0]], desenhar(ctx, t, u, cam) {
    camada(ctx, cam, 0.4, () => { const g = ctx.createRadialGradient(W / 2, 900, 60, W / 2, 900, 900); g.addColorStop(0, '#1f3308'); g.addColorStop(1, '#050505'); ctx.fillStyle = g; ctx.fillRect(-200, -200, W + 400, H + 400);
      for (let i = 0; i < 5; i++) texto(ctx, 'NVIDIA', W / 2, 330 + i * 300, { tam: 250, cor: 'rgba(118,185,0,0.07)', espaco: 10 }); });
    camada(ctx, cam, 0.8, () => { ctx.save(); ctx.fillStyle = '#C9E04A'; ctx.globalAlpha = 0.9; ctx.beginPath(); ctx.arc(W / 2, 920, 400 * B.pop(t, 38.75, 0.25).s, 0, Math.PI * 2); ctx.fill(); ctx.restore(); });
    camada(ctx, cam, 1, () => { const s = B.entra(prog(t, 40.0, 41.0)); img(ctx, I.jensen_jaqueta, W / 2 + s * 900, 940, 900, { alpha: 1 - s * 0.4, giro: s * 0.12 }); });
    camada(ctx, cam, 1.2, () => { const p = frase(17);
      falado(ctx, limpa(p), t, W / 2, 1520, { tam: 96, linhas: [2, 4], fundo: '#000', espaco: -2, estilos: { 5: { cor: COR.vermelho } } });
    });
  } },
  /* T21 — 41,00 a 42,67: gráfico de ação vermelho despencando */
  { id: 'T21', a: 41.0, b: 42.67, vinheta: 0.6, cam: [[0, 0, 0, 1.0], [1.67, 0, 40, 1.08]], desenhar(ctx, t, u, cam) {
    camada(ctx, cam, 0.6, () => { ctx.fillStyle = '#0c0606'; ctx.fillRect(-200, -200, W + 400, H + 400); grade(ctx, 'rgba(226,59,46,0.12)', 120); });
    camada(ctx, cam, 1, () => {
      const pts = [0.55, 0.58, 0.56, 0.62, 0.6, 0.66, 0.64, 0.7, 0.68, 0.74, 0.72, 0.78, 0.8, 0.6, 0.42, 0.46, 0.28, 0.32, 0.16, 0.2, 0.08, 0.04];
      grafico(ctx, pts, sai(prog(t, 41.0, 42.0)), 60, 520, W - 120, 1180, { preenche: 'rgba(226,59,46,0.55)', linha: 12 });
      texto(ctx, 'NVDA', 70, 450, { fam: F.mono, tam: 54, peso: 500, alin: 'left', cor: '#fff', espaco: 4 });
      texto(ctx, '▼', 250, 450, { fam: F.mono, tam: 46, peso: 500, alin: 'left', cor: COR.vermelho });
    });
    camada(ctx, cam, 1.2, () => { const p = frase(18);
      falado(ctx, p.slice(0, 4), t, W / 2, 280, { tam: 66, fam: F.mono, peso: 500, caixa: 'alta', espaco: 2 });
      etiqueta(ctx, 'DESPENCOU', W / 2, 1560, t, p[4].a - 0.04, { tam: 150, fam: F.cond, peso: 400, espaco: 2, fundo: COR.vermelho, cor: '#fff', giro: 0.03 });
    });
  } },
  /* T22 — 42,67 a 45,00: fundo petróleo; mercado de IA em blocos laranja; "PÂNICO" */
  { id: 'T22', a: 42.67, b: 45.0, vinheta: 0.35, cam: [[0, 0, 0, 1.0], [2.33, 0, 0, 1.05]], desenhar(ctx, t, u, cam) {
    camada(ctx, cam, 0.5, () => { ctx.fillStyle = COR.petroleo; ctx.fillRect(-200, -200, W + 400, H + 400); grade(ctx, 'rgba(255,255,255,0.05)', 90); });
    const p = frase(19); const panico = t >= p[8].a - 0.04;
    camada(ctx, cam, 1, () => {
      const L = [['musk', 'ELON MUSK'], ['altman', 'SAM ALTMAN'], ['amodei', 'DARIO AMODEI']];
      L.forEach(([k, nome], i) => { const x = 190 + i * 350, y = 960 + (i % 2) * 70, t0 = 42.62 + i * 0.3;
        const tr = panico ? (hash(Math.floor(t * 30), i) - 0.5) * 16 : 0;
        surge(ctx, t, t0, x + tr, y, () => { ctx.fillStyle = COR.laranja; ctx.fillRect(-160, -210, 320, 420);
          if (I[k]) { cobrir(ctx, I[k], -140, -190, 280, 330, { foco: [0.5, 0.3], filtro: 'grayscale(1) contrast(1.2)' }); texto(ctx, nome, 0, 185, { fam: F.mono, tam: 26, peso: 500, cor: '#000' }); }
          else { ctx.fillStyle = '#e9e2d6'; ctx.fillRect(-140, -190, 280, 330); silhueta(ctx, 0, -10, 300, '#1b1b1b'); texto(ctx, '?', 0, -60, { fam: F.cond, tam: 90, cor: COR.laranja }); }
        }, 0.2); });
    });
    camada(ctx, cam, 1.2, () => {
      falado(ctx, p.slice(1, 6), t, W / 2, 380, { tam: 104, fam: F.cond, peso: 400, caixa: 'alta', espaco: 0, linhas: [2, 3], estilos: { 4: { cor: COR.laranja } } });
      falado(ctx, p.slice(6, 8), t, W / 2, 1360, { tam: 58, fam: F.mono, peso: 500, caixa: 'alta' });
      etiqueta(ctx, 'PÂNICO', W / 2, 1520, t, p[8].a - 0.04, { tam: 170, fam: F.cond, peso: 400, espaco: 4, fundo: COR.vermelho, cor: '#fff', giro: -0.04 });
    });
  } },
  /* T23 — 45,00 a 47,00: Trump em duotone vermelho; tarjas de censura; "homem laranja" */
  { id: 'T23', a: 45.0, b: 47.0, cam: [[0, 0, 40, 1.0], [2.0, 0, -10, 1.08]], desenhar(ctx, t, u, cam) {
    camada(ctx, cam, 0.5, () => { ctx.fillStyle = '#160303'; ctx.fillRect(-200, -200, W + 400, H + 400); });
    camada(ctx, cam, 1, () => { const r = img(ctx, I.trump_verm, W / 2, 1180, 1020) || { alt: 0 }; const topo = 1180 - r.alt / 2;
      const v = sai(prog(t, 45.4, 45.6)); if (v > 0) { ctx.save(); ctx.fillStyle = '#000'; ctx.translate(W / 2, topo + r.alt * 0.53); ctx.rotate(-0.03); ctx.fillRect(-380, -55, 760 * v, 110); ctx.restore(); } });
    camada(ctx, cam, 1.2, () => { const p = frase(20);
      falado(ctx, p.slice(0, 4), t, W / 2, 260, { tam: 62, fam: F.mono, peso: 500, caixa: 'alta', espaco: 2, sombra: 20 });
      falado(ctx, p.slice(4, 6), t, W / 2, 470, { tam: 150, fam: F.serifa, peso: 400, estilo: 'italic', cor: COR.laranja, espaco: -4, sombra: 40, linhas: [2] });
      falado(ctx, limpa(p.slice(6)), t, W / 2, 1600, { tam: 86, fundo: '#000', espaco: -2 });
    });
  } },
  /* T24 — 47,00 a 50,00: Trump e Jensen lado a lado ("em público"); depois o conselho, engrenagens */
  { id: 'T24', a: 47.0, b: 50.0, cam: [[0, 30, 0, 1.0], [3.0, -30, 0, 1.06]], desenhar(ctx, t, u, cam) {
    const p = frase(21); const t2 = p[6].a - 0.04;
    camada(ctx, cam, 0.5, () => { ctx.fillStyle = '#121212'; ctx.fillRect(-200, -200, W + 400, H + 400);
      ctx.fillStyle = 'rgba(226,59,46,0.25)'; ctx.fillRect(-200, -200, W / 2 + 200, H + 400); ctx.fillStyle = 'rgba(118,185,0,0.18)'; ctx.fillRect(W / 2, -200, W / 2 + 200, H + 400); });
    camada(ctx, cam, 1, () => { const esc = t >= t2 ? lerp(1, 0.72, sai(prog(t, t2, t2 + 0.3))) : 1; const dy = t >= t2 ? lerp(0, -170, sai(prog(t, t2, t2 + 0.3))) : 0;
      ctx.save(); ctx.translate(W / 2, 860 + dy); ctx.scale(esc, esc); ctx.translate(-W / 2, -860);
      img(ctx, I.trump_verm, 300, 900, 600);
      surge(ctx, t, p[2].a - 0.08, 780, 920, () => img(ctx, I.jensen_aceno, 0, 0, 600), 0.2);
      ctx.restore(); });
    camada(ctx, cam, 1.2, () => {
      falado(ctx, limpa(p.slice(0, 5)), t, W / 2, 250, { tam: 78, caixa: 'alta', espaco: -2, linhas: [3, 2], sombra: 20, estilos: { 3: { cor: COR.verde }, 4: { cor: COR.verde } } });
      if (t >= t2) { const v = sai(prog(t, t2, t2 + 0.25)); ctx.save(); ctx.globalAlpha = v; ctx.fillStyle = 'rgba(0,0,0,0.88)'; ctx.fillRect(0, 1180, W, 740); ctx.restore();
        engrenagem(ctx, 170, 1720, 120, 10, t * 1.8, '#6b6b6b', '#0c0c0c'); engrenagem(ctx, 360, 1640, 80, 8, -t * 2.7 + 0.2, '#8a8a8a', '#0c0c0c'); engrenagem(ctx, 930, 1730, 140, 12, -t * 1.5, '#555', '#0c0c0c'); }
      etiqueta(ctx, 'PRESSIONANDO', W / 2, 1330, t, t2, { tam: 120, fundo: COR.vermelho, cor: '#fff', giro: -0.03 });
      falado(ctx, limpa(p.slice(7, 11)), t, W / 2, 1490, { tam: 76, caixa: 'alta', espaco: -2 });
    });
  } },
  /* T25 — 50,00 a 52,30: "nos bastidores"; porta entreaberta; JD Vance num círculo de meme */
  { id: 'T25', a: 50.0, b: 52.3, cam: [[0, 0, 0, 1.0], [2.3, 0, 0, 1.07]], desenhar(ctx, t, u, cam) {
    const p = frase(21);
    camada(ctx, cam, 0.6, () => { ctx.fillStyle = '#0d0b0a'; ctx.fillRect(-200, -200, W + 400, H + 400);
      const ab = lerp(0.02, 0.2, sai(prog(t, 50.3, 51.0))); const x0 = 300, y0 = 560, w = 480, h = 1000;
      const g = ctx.createLinearGradient(x0, 0, x0 + w * ab, 0); g.addColorStop(0, 'rgba(255,214,150,0.95)'); g.addColorStop(1, 'rgba(255,170,80,0.4)'); ctx.fillStyle = '#2a211b'; ctx.fillRect(x0 - 30, y0 - 30, w + 60, h + 30);
      ctx.fillStyle = g; ctx.fillRect(x0, y0, w * ab, h); ctx.fillStyle = '#3b2e25'; ctx.fillRect(x0 + w * ab, y0, w * (1 - ab), h);
      ctx.fillStyle = 'rgba(255,200,120,0.12)'; ctx.beginPath(); ctx.moveTo(x0, y0 + h); ctx.lineTo(x0 + w * ab, y0 + h); ctx.lineTo(x0 + w * ab + 500, H + 200); ctx.lineTo(x0 - 300, H + 200); ctx.closePath(); ctx.fill(); });
    camada(ctx, cam, 1, () => {
      falado(ctx, limpa(p.slice(11, 13)), t, W / 2, 330, { tam: 150, fam: F.cond, peso: 400, caixa: 'alta', espaco: 0, sombra: 30 });
      falado(ctx, p.slice(13, 16), t, W / 2, 620, { tam: 60, fam: F.mono, peso: 500, caixa: 'alta', espaco: 2 });
      surge(ctx, t, p[16].a - 0.06, W / 2, 1060, () => { circulo(ctx, I.vance, 0, 0, 280, { foco: [0.5, 0.3], zoom: 1.0, borda: COR.vermelho, linha: 16, fundo: '#d9d2c5' }); }, 0.2);
      etiqueta(ctx, 'JD VANCE', W / 2, 1420, t, p[16].a - 0.04, { tam: 100, fundo: COR.vermelho, cor: '#fff', giro: 0.03 });
    });
  } },
  /* T26 — 52,30 a 56,45: plenário; "a cúpula dos EUA garantia"; "NÃO" gigante; "ameaçava a segurança nacional" */
  { id: 'T26', a: 52.3, b: 56.45, cam: [[0, 0, 0, 1.04], [4.15, 0, 30, 1.12]], desenhar(ctx, t, u, cam) {
    const p = frase(22); const nao = p[10].a - 0.04;
    camada(ctx, cam, 0.8, () => { cobrir(ctx, I.plenario || I.capitolio, -60, -60, W + 120, H + 120, { foco: [0.5, 0.45], filtro: 'grayscale(1) contrast(1.2) brightness(0.32) blur(2px)' }); });
    camada(ctx, cam, 1.1, () => {
      falado(ctx, p.slice(0, 8), t, W / 2, 400, { tam: 74, caixa: 'alta', espaco: -2, linhas: [3, 2, 3], sombra: 24, estilos: { 4: { cor: COR.verde } } });
      falado(ctx, p.slice(8, 10), t, W / 2, 740, { tam: 60, fam: F.mono, peso: 500, caixa: 'alta' });
      if (t >= nao) { const k = B.pop(t, nao, 0.12); const anel = prog(t, nao, nao + 0.5);
        ctx.save(); ctx.globalAlpha = 1 - anel; ctx.strokeStyle = '#fff'; ctx.lineWidth = 10; ctx.beginPath(); ctx.arc(W / 2, 1040, 160 + anel * 420, 0, Math.PI * 2); ctx.stroke(); ctx.restore();
        texto(ctx, 'NÃO', W / 2, 1180, { fam: F.cond, tam: 380, peso: 400, cor: COR.vermelho, escala: k.s, alpha: k.a, sombra: 50 }); }
      falado(ctx, limpa(p.slice(11)), t, W / 2, 1420, { tam: 74, fam: F.mono, peso: 500, caixa: 'alta', linhas: [2, 2], fundo: 'rgba(0,0,0,0.8)' });
    });
  } },
  /* T27 — 56,45 a 60,00: fundo verde; "11 DIAS depois de sair"; Jensen acenando num círculo; "REINTEGRADO" */
  { id: 'T27', a: 56.45, b: 60.0, vinheta: 0.3, cam: [[0, 0, 0, 1.0], [3.55, 0, 0, 1.06]], desenhar(ctx, t, u, cam) {
    const p23 = frase(23), p24 = frase(24);
    camada(ctx, cam, 0.5, () => { ctx.fillStyle = COR.verde; ctx.fillRect(-200, -200, W + 400, H + 400); grade(ctx, 'rgba(0,0,0,0.07)', 90); });
    camada(ctx, cam, 1, () => {
      etiqueta(ctx, '11 DIAS', W / 2, 390, t, p23[0].a - 0.04, { tam: 230, fam: F.cond, peso: 400, espaco: 4, fundo: '#000', cor: '#fff', giro: -0.03 });
      falado(ctx, limpa(p23.slice(2)), t, W / 2, 620, { tam: 70, fam: F.mono, peso: 500, caixa: 'alta', cor: '#000', espaco: 2 });
      surge(ctx, t, 58.08, W / 2, 1040, () => { ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(0, 40, 400, 0, Math.PI * 2); ctx.fill(); ctx.strokeStyle = '#000'; ctx.lineWidth = 14; ctx.stroke();
        ctx.save(); ctx.beginPath(); ctx.arc(0, 40, 400, 0, Math.PI * 2); ctx.clip(); img(ctx, I.jensen_aceno, 0, 80, 760); ctx.restore(); }, 0.2);
      etiqueta(ctx, 'REINTEGRADO', W / 2, 1570, t, p24[2].a - 0.04, { tam: 120, fundo: '#000', cor: COR.verde, giro: 0.03 });
    });
  } },
  /* T28 — 60,00 a 63,20: manchete recriada da volta; gráfico verde subindo; "quase +30%" */
  { id: 'T28', a: 60.0, b: 63.2, cam: [[0, 0, 0, 1.0], [3.2, 0, 30, 1.05]], desenhar(ctx, t, u, cam) {
    const p = frase(25);
    camada(ctx, cam, 0.6, () => { ctx.fillStyle = '#07120a'; ctx.fillRect(-200, -200, W + 400, H + 400); grade(ctx, 'rgba(118,185,0,0.10)', 120);
      grafico(ctx, [0.1, 0.14, 0.12, 0.2, 0.18, 0.3, 0.28, 0.42, 0.5, 0.46, 0.62, 0.7, 0.68, 0.82, 0.9], sai(prog(t, 60.6, 61.7)), 60, 1000, W - 120, 560, { cor: COR.verde, preenche: 'rgba(118,185,0,0.45)', linha: 12 }); });
    camada(ctx, cam, 1, () => { manchete(ctx, t, 59.95, ['Nvidia reintegra Jensen', 'Huang como CEO e ação', 'dispara 30%'], { y: 560, giro: -0.02, tam: 80, lh: 94, destaque: [2, 420, 'rgba(118,185,0,0.75)'], secao: 'MERCADO  ·  TECNOLOGIA' }); });
    camada(ctx, cam, 1.2, () => {
      if (t >= p[8].a - 0.04) texto(ctx, 'QUASE', W / 2, 1430, { fam: F.mono, tam: 56, peso: 500, cor: '#fff', espaco: 8, alpha: clamp((t - p[8].a + 0.04) * 6) });
      etiqueta(ctx, '+30%', W / 2, 1590, t, p[9].a - 0.04, { tam: 190, fam: F.cond, peso: 400, espaco: 2, fundo: COR.verde, cor: '#000', giro: -0.03 });
    });
  } },
  /* T29 — 63,20 a 68,20: audiência no Senado (fotos públicas); flashes; "11 HORAS", "INTERROGATÓRIO FECHADO", "AUDIÊNCIA PÚBLICA NO SENADO" */
  { id: 'T29', a: 63.2, b: 68.2, cam: [[0, 0, -30, 1.02], [5.0, 0, 50, 1.06]], desenhar(ctx, t, u, cam) {
    const p = frase(26);
    camada(ctx, cam, 0.5, () => { ctx.fillStyle = '#101010'; ctx.fillRect(-200, -300, W + 400, H + 600); });
    const foto = (im, x, y, w, h, giro, t0, foco) => { if (t < t0) return; const k = B.pop(t, t0, 0.2); ctx.save(); ctx.globalAlpha *= k.a; ctx.translate(x, y); ctx.rotate(giro); ctx.scale(k.s, k.s);
      ctx.fillStyle = '#f2efe8'; ctx.shadowColor = 'rgba(0,0,0,0.6)'; ctx.shadowBlur = 30; ctx.fillRect(-w / 2 - 18, -h / 2 - 18, w + 36, h + 36); ctx.shadowBlur = 0;
      cobrir(ctx, im, -w / 2, -h / 2, w, h, { foco, filtro: 'grayscale(0.85) contrast(1.15)' }); ctx.restore(); };
    camada(ctx, cam, 1, () => {
      foto(I.depoimento, 520, 1050, 900, 520, -0.03, 63.25, [0.45, 0.4]);
      foto(I.juramento2, 580, 1380, 860, 500, 0.035, p[13].a - 0.1, [0.55, 0.35]);
      if (t < 64.5) for (let i = 0; i < 9; i++) { const tf = 63.2 + i * 0.13; if (t >= tf && t < tf + 0.09) { const x = 100 + hash(i, 1) * 880, y = 820 + hash(i, 2) * 500;
        const g = ctx.createRadialGradient(x, y, 0, x, y, 170); g.addColorStop(0, 'rgba(255,255,255,0.95)'); g.addColorStop(1, 'rgba(255,255,255,0)'); ctx.fillStyle = g; ctx.fillRect(x - 170, y - 170, 340, 340); } }
    });
    camada(ctx, cam, 1.15, () => {
      falado(ctx, p.slice(0, 7), t, W / 2, 330, { tam: 54, fam: F.mono, peso: 500, caixa: 'alta', max: 960 });
      etiqueta(ctx, '11 HORAS', W / 2, 560, t, p[7].a - 0.04, { tam: 190, fam: F.cond, peso: 400, espaco: 4, fundo: '#fff', cor: '#000', giro: -0.02 });
      etiqueta(ctx, 'DE INTERROGATÓRIO FECHADO', W / 2, 730, t, p[10].a - 0.04, { tam: 64, fundo: COR.vermelho, cor: '#fff', giro: 0.015 });
      etiqueta(ctx, 'AUDIÊNCIA PÚBLICA', W / 2, 1290, t, p[14].a - 0.04, { tam: 92, fundo: '#fff', cor: '#000', giro: -0.02 });
      etiqueta(ctx, 'NO SENADO', W / 2, 1420, t, p[17].a - 0.04, { tam: 80, fundo: COR.verde, cor: '#000', giro: 0.02 });
    });
  } },
  /* T30 — 68,20 a 73,90: máquina de escrever sobre fotos P&B do Jensen; uma linha por frase */
  { id: 'T30', a: 68.2, b: 73.9, vinheta: 0.7, cam: [[0, 0, 0, 1.0], [5.7, 0, 0, 1.1]], desenhar(ctx, t, u, cam) {
    const fs = [frase(27), frase(28), frase(29), frase(30)];
    const fotos = [[I.senado1, [0.55, 0.35]], [I.juramento_foto, [0.4, 0.35]], [I.depoimento, [0.45, 0.35]], [I.senado_pe, [0.43, 0.35]]];
    let q = 0; fs.forEach((f, i) => { if (t >= f[0].a - 0.05) q = i; });
    camada(ctx, cam, 0.8, () => { cobrir(ctx, fotos[q][0], -60, -60, W + 120, H + 120, { foco: fotos[q][1], filtro: 'grayscale(1) contrast(1.3) brightness(0.42)' });
      ctx.save(); ctx.strokeStyle = 'rgba(226,59,46,0.8)'; ctx.lineWidth = 8; ctx.shadowColor = COR.vermelho; ctx.shadowBlur = 16; ctx.beginPath();
      for (let i = 0; i <= 20; i++) { const x = -60 + i * 62, y = 1500 - i * 18 + (hash(i, 3) - 0.5) * 160 + (i > 12 ? (i - 12) * 70 : 0); i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); } ctx.stroke(); ctx.restore(); });
    camada(ctx, cam, 1.1, () => {
      const L = [['ELE QUEBROU AS REGRAS.', fs[0]], ['DERRUBOU O MERCADO.', fs[1]], ['SAIU PELA PORTA.', fs[2]]];
      L.forEach(([s, f], i) => maquina(ctx, s, W / 2, 640 + i * 150, t, f[0].a - 0.05, { tam: 62, cps: 22 }));
      const t4 = fs[3][0].a - 0.05; maquina(ctx, 'E AINDA RECEBEU', W / 2, 1090, t, t4, { tam: 62, cps: 22 });
      const t5 = t4 + 15 / 22; maquina(ctx, 'AS CHAVES DE VOLTA.', W / 2, 1200, t, t5, { tam: 62, cps: 22, cor: t > fs[3][4].a ? COR.verde : '#fff' });
      if (t > fs[3][4].a) { const v = sai(prog(t, fs[3][4].a, fs[3][4].a + 0.4)); ctx.save(); ctx.strokeStyle = 'rgba(118,185,0,0.85)'; ctx.lineWidth = 14; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(220, 1235); ctx.quadraticCurveTo(540, 1270, lerp(220, 870, v), 1228); ctx.stroke(); ctx.restore(); }
    });
  } },
  /* T31 — 73,90 a 79,50: escuro, desfocado; parágrafo pequeno, palavra a palavra */
  { id: 'T31', a: 73.9, b: 79.5, vinheta: 0.8, cam: [[0, 0, 0, 1.0], [5.6, 0, 0, 1.08]], desenhar(ctx, t, u, cam) {
    camada(ctx, cam, 0.6, () => { cobrir(ctx, I.senado1, -80, -80, W + 160, H + 160, { foco: [0.55, 0.35], filtro: `grayscale(1) blur(18px) brightness(${(0.42 - u * 0.04).toFixed(2)})` }); });
    camada(ctx, cam, 1, () => { const pal = [...frase(31), ...frase(32), ...frase(33)];
      falado(ctx, pal, t, W / 2, 920, { tam: 88, fam: F.serifa, peso: 400, espaco: 0, max: 900, sombra: 30, adianta: 0.06,
        estilos: { 3: { cor: COR.verde, estilo: 'italic' }, 4: { cor: COR.verde, estilo: 'italic' }, 5: { cor: COR.verde, estilo: 'italic' }, 9: { cor: '#9fe04a' }, 15: { cor: COR.verde, estilo: 'italic' } } });
      const fim = prog(t, 79.1, 79.5); if (fim > 0) B.flash(ctx, fim, '#000');
    });
  } },
  /* T32 — 79,50 a 80,17: preto limpo */
  { id: 'T32', a: 79.5, b: 80.2, vinheta: 0, desenhar() {} },
  ];
}

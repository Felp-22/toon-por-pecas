/* Motor 2D do caso: desenho vetorial em Canvas 2D, animado por partes.
   Tudo é função pura do tempo t (mesmo t, mesmo quadro). Medidas em pixels de um quadro 1080x1920.
   Não depende do assunto do vídeo: formas básicas (osso, músculo, massa, poeira), curvas, cores e apoio de perna. */
export const W = 1080, H = 1920;
export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const lerp = (a, b, k) => a + (b - a) * k;
export const rampa = (t, a, b) => clamp((t - a) / (b - a));
export const suave = (t, a, b) => { const k = rampa(t, a, b); return k * k * (3 - 2 * k); };
export const mola = k => { k = clamp(k); const c = 1.70158; return 1 + (c + 1) * Math.pow(k - 1, 3) + c * Math.pow(k - 1, 2); };
export const acaso = s => { const x = Math.sin(s * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };

const hex = c => [parseInt(c.slice(1, 3), 16), parseInt(c.slice(3, 5), 16), parseInt(c.slice(5, 7), 16)];
export function mistura(c1, c2, k, alfa = 1) { const a = hex(c1), b = hex(c2); k = clamp(k); return `rgba(${Math.round(lerp(a[0], b[0], k))},${Math.round(lerp(a[1], b[1], k))},${Math.round(lerp(a[2], b[2], k))},${alfa})`; }
export function linear(ctx, x0, y0, x1, y1, paradas) { const g = ctx.createLinearGradient(x0, y0, x1, y1); for (const [p, c] of paradas) g.addColorStop(p, c); return g; }
export function radial(ctx, x, y, r0, r1, paradas, fx = x, fy = y) { const g = ctx.createRadialGradient(fx, fy, r0, x, y, r1); for (const [p, c] of paradas) g.addColorStop(p, c); return g; }

/* Curva suave que passa por todos os pontos (fechada ou aberta). */
export function curva(ctx, p, fechada = true, comecar = true) {
  const n = p.length, g = i => fechada ? p[(i + n) % n] : p[clamp(i, 0, n - 1)];
  if (comecar) { ctx.beginPath(); ctx.moveTo(p[0][0], p[0][1]); }
  for (let i = 0; i < (fechada ? n : n - 1); i++) {
    const a = g(i - 1), b = g(i), c = g(i + 1), d = g(i + 2);
    ctx.bezierCurveTo(b[0] + (c[0] - a[0]) / 6, b[1] + (c[1] - a[1]) / 6, c[0] - (d[0] - b[0]) / 6, c[1] - (d[1] - b[1]) / 6, c[0], c[1]);
  }
  if (fechada) ctx.closePath();
}

/* Câmera: aproxima em volta de um ponto (o ponto fica parado na tela). */
export function camera(ctx, zoom, px, py, dx = 0, dy = 0) { ctx.translate(px + dx, py + dy); ctx.scale(zoom, zoom); ctx.translate(-px, -py); }

/* Osso: haste com as duas pontas arredondadas, claro em cima e sombra embaixo. */
export function osso(ctx, ax, ay, bx, by, ra, rb, pal) {
  const L = Math.hypot(bx - ax, by - ay), m = Math.min(ra, rb) * 0.58;
  ctx.save(); ctx.translate(ax, ay); ctx.rotate(Math.atan2(by - ay, bx - ax));
  curva(ctx, [[-ra * .55, -ra * .95], [ra * .55, -ra * .78], [L * .3, -m], [L * .7, -m], [L - rb * .55, -rb * .78], [L + rb * .55, -rb * .95], [L + rb * .8, 0],
    [L + rb * .55, rb * .95], [L - rb * .55, rb * .78], [L * .7, m], [L * .3, m], [ra * .55, ra * .78], [-ra * .55, ra * .95], [-ra * .8, 0]]);
  const r = Math.max(ra, rb);
  ctx.fillStyle = linear(ctx, 0, -r, 0, r, [[0, pal.luz], [.45, pal.base], [1, pal.sombra]]); ctx.fill();
  ctx.lineWidth = pal.traco || 2; ctx.strokeStyle = pal.contorno; ctx.stroke();
  ctx.restore();
}

/* Músculo em fuso entre dois pontos: gordo no meio, com brilho e fibras. */
export function musculo(ctx, ax, ay, bx, by, la, lb, barriga, pal, fibras = 4) {
  const L = Math.hypot(bx - ax, by - ay);
  ctx.save(); ctx.translate(ax, ay); ctx.rotate(Math.atan2(by - ay, bx - ax));
  curva(ctx, [[0, -la], [L * .35, -barriga], [L * .75, -lerp(barriga, lb, .55)], [L, -lb], [L + lb * .5, 0], [L, lb], [L * .75, lerp(barriga, lb, .55)], [L * .35, barriga], [0, la], [-la * .5, 0]]);
  ctx.fillStyle = linear(ctx, 0, -barriga, 0, barriga, [[0, pal.luz], [.3, pal.base], [.75, pal.base], [1, pal.sombra]]); ctx.fill();
  ctx.save(); ctx.clip();
  ctx.lineWidth = 2; ctx.strokeStyle = pal.fibra;
  for (let i = 1; i <= fibras; i++) { const k = i / (fibras + 1) * 2 - 1; ctx.beginPath(); ctx.moveTo(0, la * k); ctx.quadraticCurveTo(L * .4, barriga * k * 1.05, L, lb * k); ctx.stroke(); }
  ctx.fillStyle = pal.brilho; ctx.beginPath(); ctx.ellipse(L * .4, -barriga * .5, L * .28, barriga * .16, 0, 0, 7); ctx.fill();
  ctx.restore();
  ctx.lineWidth = pal.traco || 2; ctx.strokeStyle = pal.contorno; ctx.stroke();
  ctx.restore();
}

/* Massa: forma fechada livre com volume (luz no alto à esquerda), fibras e brilho. */
export function massa(ctx, pts, pal, o = {}) {
  let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; for (const [x, y] of pts) { x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y); }
  const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, r = Math.max(x1 - x0, y1 - y0) / 2;
  curva(ctx, pts);
  ctx.fillStyle = radial(ctx, cx, cy, r * .05, r * 1.15, [[0, pal.luz], [.45, pal.base], [1, pal.sombra]], cx - r * .3, cy - r * .35); ctx.fill();
  ctx.save(); ctx.clip();
  if (o.fibras) { ctx.lineWidth = 2; ctx.strokeStyle = pal.fibra; const a = o.angulo ?? 1.2, dx = Math.cos(a), dy = Math.sin(a);
    for (let i = -o.fibras; i <= o.fibras; i++) { const ox = cx + -dy * i * r / o.fibras, oy = cy + dx * i * r / o.fibras; ctx.beginPath(); ctx.moveTo(ox - dx * r * 1.3, oy - dy * r * 1.3); ctx.quadraticCurveTo(ox + dy * r * .18, oy - dx * r * .18, ox + dx * r * 1.3, oy + dy * r * 1.3); ctx.stroke(); } }
  if (o.brilho !== false) { ctx.fillStyle = pal.brilho; ctx.beginPath(); ctx.ellipse(cx - (x1 - x0) * .16, cy - (y1 - y0) * .24, (x1 - x0) * .17, (y1 - y0) * .1, o.giroBrilho ?? -.5, 0, 7); ctx.fill(); }
  ctx.restore();
  ctx.lineWidth = pal.traco || 2; ctx.strokeStyle = pal.contorno; ctx.stroke();
}

/* Perna de dois segmentos: devolve o joelho, dados o quadril, o tornozelo e os dois comprimentos. lado = +1 dobra para a frente, -1 para trás. */
export function joelho(hx, hy, ax, ay, l1, l2, lado) {
  let dx = ax - hx, dy = ay - hy, d = Math.hypot(dx, dy); const max = (l1 + l2) * .999;
  if (d > max) { dx *= max / d; dy *= max / d; d = max; }
  const a = (l1 * l1 - l2 * l2 + d * d) / (2 * d), h = Math.sqrt(Math.max(0, l1 * l1 - a * a));
  return { jx: hx + dx * a / d + lado * dy * h / d, jy: hy + dy * a / d - lado * dx * h / d, ax: hx + dx, ay: hy + dy };
}

/* Poeira: um punhado de bolas macias que crescem, sobem e somem. idade de 0 a 1. */
export function poeira(ctx, x, y, idade, semente, o = {}) {
  if (idade <= 0 || idade >= 1) return;
  const n = o.n || 6, esc = o.escala || 1, cor = o.cor || [214, 184, 128], abre = o.abre ?? 1;
  for (let i = 0; i < n; i++) {
    const a = acaso(semente + i * 7.3), b = acaso(semente + i * 3.1 + 5), lado = (a - .5) * 2;
    const px = x + lado * (30 + 95 * idade * abre) * esc, py = y - (6 + b * 34 * idade + 26 * idade * idade) * esc, r = (16 + 30 * b + 34 * idade) * esc;
    const alfa = (o.alfa || .6) * Math.pow(1 - idade, 1.4) * Math.min(1, idade * 8);
    ctx.fillStyle = radial(ctx, px, py, 0, r, [[0, `rgba(${cor},${alfa})`], [.55, `rgba(${cor},${alfa * .65})`], [1, `rgba(${cor},0)`]]);
    ctx.beginPath(); ctx.arc(px, py, r, 0, 7); ctx.fill();
  }
}

/* Texto com contorno grosso (para título e legenda). */
export function textoContornado(ctx, txt, x, y, tam, cor, o = {}) {
  const ws = ctx.wordSpacing; ctx.save(); ctx.font = `${o.peso || 800} ${tam}px ${o.fonte || 'Poppins'}`; if (ws) ctx.wordSpacing = ws; ctx.textAlign = o.alinha || 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round'; ctx.miterLimit = 2;
  ctx.lineWidth = tam * (o.contorno ?? .2); ctx.strokeStyle = o.corContorno || '#000';
  ctx.shadowColor = 'rgba(0,0,0,.45)'; ctx.shadowBlur = tam * .08; ctx.shadowOffsetY = tam * .07; ctx.strokeText(txt, x, y);
  ctx.shadowColor = 'transparent'; ctx.fillStyle = cor; ctx.fillText(txt, x, y); ctx.restore();
}

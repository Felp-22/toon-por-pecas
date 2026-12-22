/* Gordura em GOMOS (bolotas amarelas), presa às medidas do corpo que animal() devolve em o.saida.corpo.
   Os gomos nascem da barriga para cima, cobrem o tronco (e o pescoço) como um acolchoado e depois sobem e se juntam nas costas,
   no mesmo lugar da corcova de corpo.js. Tudo é função pura do tempo. */
import { lerp, rampa, suave, mola, acaso, radial, mistura, curva } from '../motor2d.js';

/* Mesmos pontos de corpo.js (capa em volta do tronco e corcova em cima das costas). */
const CAPA = [[-372, 10], [-350, -80], [-290, -168], [-100, -190], [90, -190], [270, -168], [338, -70], [326, 60], [265, 152], [120, 204], [-60, 216], [-240, 184], [-340, 110]];
const CORCOVA = [[-196, -112], [-178, -150], [-140, -214], [-84, -280], [-14, -318], [56, -306], [112, -252], [150, -180], [176, -116], [96, -98], [0, -94], [-100, -98], [-160, -102]];

function dentro(x, y, pol) { let c = false; for (let i = 0, j = pol.length - 1; i < pol.length; j = i++) { const [xi, yi] = pol[i], [xj, yj] = pol[j]; if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) c = !c; } return c; }
/* Espalha pontos dentro de uma forma, em fileiras desencontradas e um pouco tortas. */
function semear(pol, passo, encolhe, semente) {
  let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; for (const [x, y] of pol) { x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y); }
  const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, p2 = pol.map(([x, y]) => [cx + (x - cx) * encolhe, cy + (y - cy) * encolhe]), pts = [];
  let lin = 0, n = semente;
  for (let y = y0; y <= y1; y += passo * .86, lin++) for (let x = x0 + (lin % 2) * passo / 2; x <= x1; x += passo) { n++; const px = x + (acaso(n * 1.7) - .5) * passo * .36, py = y + (acaso(n * 2.9) - .5) * passo * .36; if (dentro(px, py, p2)) pts.push([px, py]); }
  return pts;
}
const NO_MONTE = semear(CORCOVA, 36, .84, 50).sort((a, b) => a[0] - b[0]);
const GOMOS = (() => {
  const pts = semear(CAPA, 54, .9, 1).sort((a, b) => a[0] - b[0]), M = NO_MONTE.length, N = pts.length;
  return pts.map(([x, y], j) => { const q = NO_MONTE[Math.floor(j * M / N)], alto = (y + 190) / 406;      // alto: 0 = em cima, 1 = embaixo
    return { x, y, i: j, r: 33 + 9 * acaso(j * 3.3), qx: q[0], qy: q[1], rq: 23 + 5 * acaso(j * 4.1), nasc: (1 - alto) * .78 + acaso(j * 6.7) * .06, del: alto * .42 + acaso(j * 8.3) * .08, lado: acaso(j * 9.1) - .5 }; })
    .sort((a, b) => a.y - b.y);
})();

function gomo(ctx, x, y, r, quente, i, liso = 0) {
  if (r <= .5) return; const v = 1 - liso;
  ctx.beginPath(); ctx.ellipse(x, y, r * (1 + .14 * acaso(i * 3.1)), r * (1 - .1 * acaso(i * 5.3)), acaso(i * 1.3) * 3, 0, 7);
  ctx.fillStyle = radial(ctx, x, y, r * .1, r * 1.08, liso > 0 ? [[0, mistura('#FFF8BE', '#F6D24A', liso)], [.55, '#F6D24A'], [1, mistura('#CFA022', '#F6D24A', liso)]] : [[0, mistura('#FFF8BE', '#FFD9A0', quente)], [.55, mistura('#F6D24A', '#F2892C', quente)], [1, mistura('#CFA022', '#BC521A', quente)]], x - r * .35, y - r * .4); ctx.fill();
  if (v > 0) { ctx.lineWidth = 2.5; ctx.strokeStyle = mistura('#8A6410', '#7C300C', quente, v); ctx.stroke(); }
  ctx.fillStyle = `rgba(255,255,245,${.72 * v})`; ctx.beginPath(); ctx.ellipse(x - r * .36, y - r * .42, r * .24, r * .13, -.6, 0, 7); ctx.fill();
}
/* Os gomos. e = { cresce 0..1 (nascem da barriga para cima), junta 0..1 (sobem e viram o monte das costas), quente 0..1 (amarelo -> laranja),
   pescoco 0..1 (gomos também ao longo do pescoço), b (cabecaBaixa do bicho, para achar o pescoço), incha 0..1, t }. */
export function gomosDeGordura(ctx, saida, e = {}) {
  if (!saida || !saida.corpo) return;
  const { cresce = 1, junta = 0, quente = 0, pescoco = 0, b = .12, incha = 0, t = 0, liso = 0 } = e;
  if (cresce <= 0) return;
  ctx.save(); ctx.setTransform(saida.corpo);
  const fundo = suave(cresce, .5, 1) * (1 - suave(junta, 0, .3));                 // fundo dourado: não deixa buraco entre os gomos
  if (fundo > 0) { ctx.save(); ctx.globalAlpha *= fundo; ctx.translate(0, 12); ctx.scale(.9, .88); ctx.translate(0, -12); curva(ctx, CAPA); ctx.fillStyle = mistura('#D9A927', '#C9641E', quente); ctx.fill(); ctx.restore(); }
  if (pescoco > 0) {                                                             // gomos do pescoço (os primeiros a subir)
    const P = [[262, -76], [430, -70 + b * 30], [470, -300 + b * 110], [596, -306 + b * 150]];
    const pt = u => { const v = 1 - u; return [v * v * v * P[0][0] + 3 * v * v * u * P[1][0] + 3 * v * u * u * P[2][0] + u * u * u * P[3][0], v * v * v * P[0][1] + 3 * v * v * u * P[1][1] + 3 * v * u * u * P[2][1] + u * u * u * P[3][1]]; };
    for (let j = 0; j < 13; j++) { const u = .1 + j * .068, a = pt(u - .02), c = pt(u + .02), L = Math.hypot(c[0] - a[0], c[1] - a[1]) || 1, tx = (c[0] - a[0]) / L, ty = (c[1] - a[1]) / L, [x, y] = pt(u);
      const w = lerp(64, 34, u) * (j % 2 ? .5 : -.5), nasce = mola(rampa(pescoco, u * .7, u * .7 + .3)), k = suave(junta, j * .012, .34 + j * .012), q = NO_MONTE[(j * 3 + 1) % NO_MONTE.length];
      gomo(ctx, lerp(x + ty * w, q[0], k) + Math.sin(t * 2.3 + j) * 2 * (1 - k), lerp(y - tx * w, q[1], k), lerp(lerp(42, 27, u), 22, k) * nasce, quente, 200 + j, liso); }
  }
  for (const g of GOMOS) {
    const nasce = mola(rampa(cresce, g.nasc, g.nasc + .16)); if (nasce <= 0) continue;
    const k = suave(junta, g.del, g.del + .5), solto = 1 - k;
    const x = lerp(g.x, g.qx, k) + Math.sin(t * 2.4 + g.i * 1.7) * 2.5 * solto + Math.sin(k * Math.PI) * g.lado * 30;
    const y = lerp(g.y, g.qy, k) + Math.cos(t * 2.1 + g.i * 2.3) * 2.5 * solto;
    gomo(ctx, x, y, lerp(g.r * (1 + .1 * incha), g.rq, k) * nasce * (1 + .12 * liso), quente, g.i, liso);
  }
  ctx.restore();
}
/* Barra de cobertor em volta da capa: debrum escuro e costura tracejada (lê "acolchoado"). k de 0 a 1. */
export function barraDoCobertor(ctx, saida, k, quente = 0, t = 0) {
  if (k <= 0 || !saida || !saida.corpo) return;
  ctx.save(); ctx.setTransform(saida.corpo); ctx.globalAlpha *= k; ctx.lineJoin = 'round'; ctx.lineCap = 'round';
  const pts = CAPA.map(([x, y], i) => [x * 1.03 + Math.sin(t * 2.2 + i * 1.7) * 3, y * 1.04 + 4 + Math.cos(t * 2 + i * 2.3) * 3]);
  curva(ctx, pts); ctx.lineWidth = 20; ctx.strokeStyle = mistura('#8A6410', '#7C300C', quente); ctx.stroke();
  curva(ctx, pts); ctx.lineWidth = 14; ctx.strokeStyle = mistura('#F0BE2E', '#E87A22', quente); ctx.stroke();
  ctx.setLineDash([14, 13]); curva(ctx, pts); ctx.lineWidth = 3.5; ctx.strokeStyle = 'rgba(255,250,215,.95)'; ctx.stroke(); ctx.setLineDash([]);
  ctx.restore();
}
function seta(ctx, x, y, ang, tam, cor, borda) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(ang); ctx.lineJoin = 'round';
  ctx.beginPath(); ctx.moveTo(-tam * .5, -tam * .13); ctx.lineTo(tam * .08, -tam * .13); ctx.lineTo(tam * .08, -tam * .34); ctx.lineTo(tam * .5, 0); ctx.lineTo(tam * .08, tam * .34); ctx.lineTo(tam * .08, tam * .13); ctx.lineTo(-tam * .5, tam * .13); ctx.closePath();
  ctx.lineWidth = tam * .2; ctx.strokeStyle = borda; ctx.stroke(); ctx.fillStyle = cor; ctx.fill(); ctx.restore();
}
/* Calor preso: setas vermelhas que correm por dentro da capa, batem na borda e voltam. k de 0 a 1. */
export function calorPreso(ctx, saida, t, k) {
  if (k <= 0 || !saida || !saida.corpo) return;
  const vai = v => { const f = ((v % 1) + 1) % 1; return f < .5 ? [f * 2, 1] : [2 - f * 2, -1]; };
  ctx.save(); ctx.setTransform(saida.corpo); ctx.globalAlpha *= k;
  for (let i = 0; i < 7; i++) {
    const fx = .5 + acaso(i * 2.1) * .35, fy = .62 + acaso(i * 4.3) * .4, [ux, sx] = vai(t * fx + acaso(i * 7.3)), [uy, sy] = vai(t * fy + acaso(i * 1.9));
    const x = lerp(-262, 258, ux), y = lerp(-140, 158, uy), bate = Math.max(1 - Math.min(ux, 1 - ux) / .07, 1 - Math.min(uy, 1 - uy) / .07);
    if (bate > 0) { ctx.save(); ctx.globalAlpha *= bate; ctx.strokeStyle = '#fff'; ctx.lineWidth = 6; ctx.lineCap = 'round'; ctx.beginPath(); for (let j = 0; j < 6; j++) { const a = j * Math.PI / 3 + i; ctx.moveTo(x + Math.cos(a) * 30, y + Math.sin(a) * 30); ctx.lineTo(x + Math.cos(a) * 46, y + Math.sin(a) * 46); } ctx.stroke(); ctx.restore(); }
    seta(ctx, x, y, Math.atan2(sy * fy * 298, sx * fx * 520), 92, '#fff', '#fff'); seta(ctx, x, y, Math.atan2(sy * fy * 298, sx * fx * 520), 84, '#FF2A1A', '#5A0A00');
  }
  ctx.restore();
}
/* Setas amarelas apontando para cima (a gordura sobe). k de 0 a 1. */
export function setasSobem(ctx, saida, t, k) {
  if (k <= 0 || !saida || !saida.corpo) return;
  ctx.save(); ctx.setTransform(saida.corpo);
  [[-200, 60], [-50, 110], [110, 70], [235, 10]].forEach(([x, y], i) => { const f = ((t * 1.25 + i * .27) % 1 + 1) % 1; ctx.save(); ctx.globalAlpha *= k * Math.sin(Math.PI * f); seta(ctx, x, y - f * 120, -Math.PI / 2, 84, '#FFE500', '#3A2A00'); ctx.restore(); });
  ctx.restore();
}

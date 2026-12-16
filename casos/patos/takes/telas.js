/* Camada 2D por cima do 3D: rótulos no estilo da referência (letra gorda colorida, traço escuro, subtítulo pequeno),
   presos a pontos do mundo e mantidos fora da faixa da legenda; ícones ✗ / ✓ nos sons de erro e acerto; linhas de fedor;
   cartão "R$ 0"; setas do ciclo. Tudo em função do tempo do vídeo T. */
import { THREE, clamp, back, ease } from '../../../nucleo/core.js';
import { PALETA as P } from '../estilo.js';
import { ROTULO_PADRAO, desenharRotulos, rodaNaTela } from '../../../nucleo/rotulos.js';
const ESTILO_ROT = { ...ROTULO_PADRAO, traco: P.rotTraco, topo: 0.1, base: 0.6 };

const A = P.rotAmarelo, G = P.rotVerde, Z = P.rotAzul, X = P.rotRoxo, BR = '#ffffff';
const pato6 = (M) => { const p = M.patos[6].position; return [p.x, p.y + 0.55, p.z]; };
const ROT = [
  [11.5, 13.0, 'LONA PRETA', 'bem grossa', BR, [0, -0.35, -1.0]],
  [15.6, 18.0, '6 PATAS', '', A, [-1.0, 0.9, -1.2]],
  [16.6, 18.0, '1 MACHO', 'cabeça verde', G, pato6],
  [18.4, 20.1, 'RAMPA', 'de madeira', A, [2.4, 0.7, -0.9]],
  [27.3, 28.7, 'PEDRAS', '', BR, [-3.6, 0.75, -0.62]],
  [28.8, 30.2, 'PLANTAS', '', G, [-3.6, 1.15, -0.62]],
  [34.1, 35.3, 'BIOFILTRO', 'pedras + plantas', G, [-3.6, 1.1, -0.62]],
  [41.0, 44.2, 'PAINEL SOLAR', '', Z, [4.9, 3.0, -3.3]],
  [44.3, 45.6, 'BOMBA SOLAR', '', A, [0, 0.55, -0.55]],
  [46.0, 47.1, 'LARVAS', 'de mosquito', BR, [0, 0.35, -0.4]],
  [50.0, 53.4, 'TILÁPIAS', '', Z, [0, 0.55, -0.9]],
  [55.4, 57.2, 'ALGA', '', G, [0, 0.25, -0.3]],
  [58.2, 59.1, 'JANTAR', '', A, [3.0, 0.75, -0.3]],
  [63.8, 65.3, 'CALHA', '', BR, [4.9, 2.4, -1.9]],
  [65.6, 67.4, '2,5 cm', 'de chuva', Z, [4.9, 3.3, -3.0]],
  [67.5, 69.0, '9 m²', 'de telhado', A, [4.9, 3.0, -3.3]],
  [70.6, 73.3, '+230 litros', '', Z, [6.75, 1.75, -2.35]],
  [73.4, 74.7, 'BARRIL DE CHUVA', '', Z, [6.75, 1.75, -2.35]],
  [81.0, 84.7, '37,5 °C', 'igual à mãe', A, [5.55, 1.55, -3.65]],
  [89.8, 92.1, 'BATERIA', 'guarda o sol', G, [5.55, 0.65, -3.3]],
  [97.3, 98.8, 'TELA DE AÇO', '', BR, [-8.5, 1.6, -4.0]],
  [100.2, 103.8, '30 cm', 'enterrada', A, [-8.5, -0.15, 0]],
  [104.0, 105.5, 'CERCA COM SAIA', '', G, [-8.5, 1.5, -2.0]],
  [105.6, 107.6, '28 DIAS', '', A, [5.55, 1.5, -3.65]],
  [117.8, 121.8, 'MILHO', '', A, [-6.3, 2.0, -2.9]],
  [123.6, 127.9, "LENTILHA-D'ÁGUA", 'dobra em 2 dias', G, [5.0, 0.8, -0.95]],
  [128.0, 130.9, 'PROTEÍNA', '', A, [5.0, 0.8, -0.95]],
  [141.6, 143.0, 'OVOS FRESCOS', 'toda manhã', A, [4.15, 0.75, -3.7]],
];
const CICLO = [[134.743, 'PATOS', A, [0.6, 0.7, -1.3]], [135.811, 'ÁGUA', Z, [-1.0, 0.1, -0.3]], [137.402, 'MILHO', A, [-6.3, 2.0, -2.9]],
  [137.959, 'LENTILHA', G, [5.0, 0.8, -0.95]], [138.864, 'PEIXES', Z, [0.9, -0.25, -0.4]]];
const SETAS = [[0, 1], [1, 2], [1, 3], [1, 4], [2, 0], [3, 0], [4, 0]];
const ERRO = [[6.844, [0, -0.5, -0.4]], [24.78, [0, 0.4, -1.0]], [38.858, [4.2, 2.1, -0.4]], [48.541, [3.6, 2.15, -0.75]], [62.252, [0, 0.1, -0.5]],
  [77.83, [4.15, 0.6, -3.7]], [86.015, [5.55, 1.6, -3.65]], [103.151, [-9.6, 0.6, -0.3]], [116.283, [0.6, 1.2, -3.35]]];
const OK = [[14.09, [0, 0.25, -0.8]], [34.908, [-2.6, 1.3, -0.62]], [44.849, [0, 0.6, -0.55]], [74.078, [6.75, 2.0, -2.35]], [91.738, [5.55, 0.7, -3.3]],
  [104.808, [-8.5, 1.7, -3.0]], [133.886, [5.0, 0.8, -0.95]], [140.083, [0, 1.6, -1.5]]];

const V = new THREE.Vector3();
function tela(cam, p, W, H) { V.set(...p).project(cam); return [(V.x + 1) / 2 * W, (1 - V.y) / 2 * H]; }
const preso = (x, y, W, H) => [clamp(x, W * 0.12, W * 0.88), clamp(y, H * 0.12, H * 0.58)];

const escala = (T, a, b) => (T < a || T > b ? 0 : back(clamp((T - a) / 0.22)) * (1 - ease(clamp((T - (b - 0.18)) / 0.18))));
function icone(ctx, W, x, y, s, ok) {
  if (s <= 0.01) return; const r = W * 0.055; ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.beginPath(); ctx.arc(0, 0, r, 0, 7); ctx.fillStyle = ok ? P.ok : P.erro; ctx.fill(); ctx.lineWidth = r * 0.16; ctx.strokeStyle = '#ffffff'; ctx.stroke();
  ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.lineWidth = r * 0.26; ctx.beginPath();
  if (ok) { ctx.moveTo(-r * 0.45, 0); ctx.lineTo(-r * 0.1, r * 0.35); ctx.lineTo(r * 0.5, -r * 0.35); } else { ctx.moveTo(-r * 0.38, -r * 0.38); ctx.lineTo(r * 0.38, r * 0.38); ctx.moveTo(r * 0.38, -r * 0.38); ctx.lineTo(-r * 0.38, r * 0.38); }
  ctx.stroke(); ctx.restore();
}
function seta(ctx, W, a, b, u) {
  const [x0, y0] = a, [x1, y1] = b; const mx = (x0 + x1) / 2 - (y1 - y0) * 0.18, my = (y0 + y1) / 2 + (x1 - x0) * 0.18;
  const pt = (t) => [(1 - t) ** 2 * x0 + 2 * (1 - t) * t * mx + t * t * x1, (1 - t) ** 2 * y0 + 2 * (1 - t) * t * my + t * t * y1];
  const t0 = 0.22, t1 = 0.22 + (0.78 - 0.22) * u; ctx.save(); ctx.lineCap = 'round';
  for (const [lw, c] of [[W * 0.02, P.rotTraco], [W * 0.011, '#ffffff']]) { ctx.lineWidth = lw; ctx.strokeStyle = c; ctx.beginPath(); for (let i = 0; i <= 20; i++) { const p = pt(t0 + (t1 - t0) * i / 20); i ? ctx.lineTo(...p) : ctx.moveTo(...p); } ctx.stroke(); }
  if (u > 0.95) { const p = pt(t1), q = pt(t1 - 0.03); const ang = Math.atan2(p[1] - q[1], p[0] - q[0]); const h = W * 0.03;
    ctx.translate(...p); ctx.rotate(ang); ctx.beginPath(); ctx.moveTo(h * 0.6, 0); ctx.lineTo(-h * 0.5, -h * 0.55); ctx.lineTo(-h * 0.5, h * 0.55); ctx.closePath();
    ctx.fillStyle = '#ffffff'; ctx.lineWidth = W * 0.006; ctx.strokeStyle = P.rotTraco; ctx.stroke(); ctx.fill(); }
  ctx.restore();
}
function fedor(ctx, W, H, cam, T) {
  const u = clamp((T - 22.6) / 0.4) * (1 - clamp((T - 24.9) / 0.3)); if (u <= 0) return;
  ctx.save(); ctx.globalAlpha = u; ctx.lineCap = 'round';
  for (let i = 0; i < 5; i++) { const [x, y] = tela(cam, [-1.2 + i * 0.6, -0.1, -0.9], W, H); const sub = ((T * 0.6 + i * 0.37) % 1);
    for (const [lw, c] of [[W * 0.016, '#2e3a12'], [W * 0.009, '#9bc43c']]) { ctx.lineWidth = lw; ctx.strokeStyle = c; ctx.beginPath();
      for (let k = 0; k <= 16; k++) { const v = k / 16; const yy = y - (sub + v * 0.5) * H * 0.12; const xx = x + Math.sin(v * 9 + T * 5 + i) * W * 0.018; k ? ctx.lineTo(xx, yy) : ctx.moveTo(xx, yy); } ctx.stroke(); } }
  ctx.restore();
}
function cartaoZero(ctx, W, H, T) {
  const s = escala(T, 43.0, 44.2); if (s <= 0.01) return; ctx.save(); ctx.translate(W * 0.5, H * 0.3); ctx.scale(s, s);
  const w = W * 0.46, h = W * 0.26, r = W * 0.03; ctx.beginPath(); ctx.roundRect(-w / 2, -h / 2, w, h, r); ctx.fillStyle = '#ffffff'; ctx.fill(); ctx.lineWidth = W * 0.012; ctx.strokeStyle = P.rotTraco; ctx.stroke();
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = '#5a5a60'; ctx.font = `800 ${W * 0.035}px Poppins`; ctx.fillText('CONTA DE LUZ', 0, -h * 0.28);
  ctx.fillStyle = P.ok; ctx.font = `800 ${W * 0.1}px Poppins`; ctx.fillText('R$ 0', 0, h * 0.12); ctx.restore();
}

export function desenharTelas(ctx, W, H, T, cam, M) {
  cam.updateMatrixWorld(); fedor(ctx, W, H, cam, T); cartaoZero(ctx, W, H, T);
  /* todos os rótulos do quadro entram numa lista só e são arrumados juntos (nucleo/rotulos.js): nada se sobrepõe */
  const lista = [];
  for (const [a, b, txt, sub, cor, anc] of ROT) { if (T < a || T > b) continue; const p = typeof anc === 'function' ? anc(M) : anc; const [x, y] = tela(cam, p, W, H); lista.push({ x, y, txt, sub, cor, escala: escala(T, a, b) }); }
  const ciclo = T > 134.6 && T < 141.0; const nRot = lista.length;
  if (ciclo) { const roda = rodaNaTela(CICLO.length, W, H, { cy: 0.33, rx: 0.3, ry: 0.19 });
    CICLO.forEach(([t, txt, cor], i) => lista.push({ x: roda[i][0], y: roda[i][1], txt, sub: '', cor, escala: escala(T, t, 141.0) * 0.8 })); }
  desenharRotulos(ctx, W, H, lista, ESTILO_ROT, (arr) => { if (!ciclo) return; const pos = arr.slice(nRot).map(r => [r.x, r.y]);
    for (const [i, j] of SETAS) { const tj = Math.max(CICLO[i][0], CICLO[j][0]) + 0.15; if (T > tj) seta(ctx, W, pos[i], pos[j], ease(clamp((T - tj) / 0.4)) * (1 - clamp((T - 140.8) / 0.2))); } });
  for (const [t, p] of ERRO) if (T > t && T < t + 1.0) { const [x, y] = preso(...tela(cam, p, W, H), W, H); icone(ctx, W, x, y, escala(T, t, t + 1.0), false); }
  for (const [t, p] of OK) if (T > t && T < t + 1.0) { const [x, y] = preso(...tela(cam, p, W, H), W, H); icone(ctx, W, x, y, escala(T, t, t + 1.0), true); }
}

/* Camada 2D por cima do 3D, como a referência: nome da peça em letra gorda colorida com traço escuro, preso a um ponto do
   mundo e arrumado pelo núcleo (sem sobreposição, fora da faixa da legenda); ícone ✗ em cada som de erro; o número do
   manômetro sobe junto com o ponteiro. Tudo em função do tempo do vídeo T. */
import { THREE, clamp, back, ease } from '../../../nucleo/core.js';
import { PALETA as P } from '../estilo.js';
import { ROTULO_PADRAO, desenharRotulos } from '../../../nucleo/rotulos.js';
import { B_POS, C2_POS, F_POS, E_POS, GIRO_POS, RAIADO_POS } from './posicoes.js';
const ESTILO_ROT = { ...ROTULO_PADRAO, traco: P.rotTraco, topo: 0.08, base: 0.6 };
const A = P.rotAmarelo, G = P.rotVerde, Z = P.rotAzul, L = P.rotLaranja, R = P.rotVermelho, BR = '#ffffff';
const [bx, by] = B_POS, cx = C2_POS[0], [fx, fy] = F_POS;

/* [t0, t1, texto, subtítulo, cor, ponto do mundo] */
const ROT = [
  [1.0, 2.1, 'BALA?', '', BR, [0.4, 1.4, 0]],
  [2.2, 3.9, 'BALA', 'só a ponta', L, [2.2, 1.4, 0]],
  [4.05, 4.8, 'CARTUCHO', 'a peça inteira', A, [0, 3.4, 0]],
  [5.33, 7.2, '9 mm', 'de largura', Z, [0.3, 3.9, 0]],
  [8.88, 11.85, '19 mm', 'de comprimento', A, [-1.1, 2.9, 0]],
  [11.93, 13.1, 'ESTOJO', 'tubinho de latão', A, [0, 0.9, 0]],
  [13.75, 15.2, '9 × 19', '', BR, [0, 3.5, 0]],
  [18.43, 19.4, 'PÓLVORA', '', BR, [0, 1.0, 0]],
  [21.2, 22.45, 'QUEIMA', 'rápido demais', L, [4.2, 2.6, 0.6]],
  [25.99, 28.5, 'CÁPSULA', 'muito sensível', BR, [bx - 0.9, by + 0.9, 0]],
  [29.53, 31.0, 'PERCUSSOR', '', L, [bx - 2.4, by + 1.0, 0]],
  [31.12, 33.1, 'ESPOLETA', '', A, [bx - 0.3, by + 1.1, 0]],
  [34.1, 37.1, 'GÁS QUENTE', '', L, [bx + 1.0, by + 1.6, 0]],
  [50.21, 52.3, 'RANHURAS', 'em espiral', A, [RAIADO_POS[0] + 4.5, by + 1.6, 0]],
  [52.39, 55.6, '90.000', 'giros por minuto', A, [GIRO_POS[0] - 1.5, by + 1.6, 0]],
  [55.73, 56.35, 'RAIAMENTO', '', G, [GIRO_POS[0] - 1.5, by + 1.6, 0]],
  [58.18, 60.7, '< 1 ms', 'cano inteiro', Z, [E_POS[0] + 4.5, by + 2.2, 0]],
  [65.1, 66.7, 'QUEM TAPA?', '', BR, [cx + 1.0, by + 1.6, 0]],
  [66.78, 67.45, 'ESTOJO', '', A, [cx + 1.0, by + 1.6, 0]],
  [69.61, 70.9, 'VEDA', 'o fundo', Z, [cx + 1.0, by + 1.3, 0]],
  [70.91, 71.45, 'ROLHA', '', A, [cx + 5.5, 9.2, 3]],
  [80.85, 81.4, 'COICE', '', R, [fx - 4.0, fy + 3.0, 0]],
  [83.45, 85.3, 'FERROLHO', '', Z, [fx - 2.0, fy + 3.0, 0]],
  [86.71, 89.15, 'DESTRAVA', '', A, [fx + 1.0, fy - 2.5, 0]],
  [89.6, 91.2, 'EXTRATOR', '', L, [fx - 1.5, fy + 1.6, 0]],
  [91.3, 92.75, 'EJETOR', '', L, [fx - 2.5, fy - 2.2, 0]],
  [96.69, 100.6, 'MOLA', '', BR, [fx + 6.0, fy - 3.2, 0]],
  [99.15, 100.6, 'OUTRO CARTUCHO', '', A, [fx - 1.0, fy - 3.0, 0]],
  [100.7, 102.6, 'MOLA', 'recuperadora', G, [fx + 6.0, fy - 3.2, 0]],
  [103.6, 107.9, 'PRONTA', 'de novo', G, [fx + 2.0, fy + 4.5, 0]],
];
/* ✗ nos sons de erro, sobre o que está errado */
const ERRO = [[1.024, [0.6, 0.6, 0]], [16.3, [0, 1.3, 0]], [20.275, [4.2, 2.3, 0.8]], [24.374, [bx - 2.1, by - 1.0, 0]],
  [48.598, [40.2, 8.6, 0]], [64.511, [cx - 1.0, by, 0]], [78.361, [fx + 1.0, fy, 0]]];

const V = new THREE.Vector3();
const naTela = (camera, p, W, H) => { V.set(p[0], p[1], p[2]).project(camera); return [(V.x + 1) / 2 * W, (1 - V.y) / 2 * H, V.z < 1]; };
const entra = (T, a, b) => (T < a || T > b ? 0 : Math.max(0, back(clamp((T - a) / 0.22)) * (1 - ease(clamp((T - (b - 0.18)) / 0.18)))));

function xis(ctx, W, x, y, s) {
  if (s <= 0.01) return; /* o 'back' passa de 0 no começo: raio negativo derruba o canvas */
  const r = W * 0.06 * s; ctx.save(); ctx.translate(x, y); ctx.fillStyle = P.erro; ctx.strokeStyle = P.rotTraco; ctx.lineWidth = r * 0.16;
  ctx.beginPath(); ctx.arc(0, 0, r, 0, 7); ctx.fill(); ctx.stroke(); ctx.strokeStyle = '#ffffff'; ctx.lineWidth = r * 0.26; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(-r * 0.45, -r * 0.45); ctx.lineTo(r * 0.45, r * 0.45); ctx.moveTo(r * 0.45, -r * 0.45); ctx.lineTo(-r * 0.45, r * 0.45); ctx.stroke(); ctx.restore();
}

export function desenharTelas(ctx, W, H, T, camera) {
  camera.updateMatrixWorld();
  const lista = [];
  for (const [a, b, txt, sub, cor, p] of ROT) { const s = entra(T, a, b); if (!s) continue; const [x, y, ok] = naTela(camera, p, W, H); if (ok) lista.push({ x, y, txt, sub, cor, escala: s }); }
  /* manômetro: o número sobe junto com o ponteiro */
  if (T > 37.6 && T < 42.2) { const u = ease(clamp((T - 37.6) / 2.5)); const n = Math.round(u * 234) * 10;
    const [x, y, ok] = naTela(camera, [bx + 1.2, by + 7.6, 0], W, H); if (ok) lista.push({ x, y, txt: n.toLocaleString('pt-BR') + ' bar', sub: 'sem ter pra onde ir', cor: R, escala: entra(T, 37.6, 42.2) }); }
  desenharRotulos(ctx, W, H, lista, ESTILO_ROT);
  for (const [t, p] of ERRO) { const s = entra(T, t, t + 1.1); if (!s) continue; const [x, y, ok] = naTela(camera, p, W, H); if (ok) xis(ctx, W, x, y, s); }
}

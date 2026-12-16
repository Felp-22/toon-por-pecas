/* Camada 2D por cima do 3D: nomes das peças (núcleo arruma, fora da faixa da legenda), ✗ e ✓ nos sons de erro e acerto,
   destaque amarelo seguindo os canos, cano reto tracejado, marca de 5 cm, cheiro em linhas onduladas, setas de pressão,
   sinais de menos no vácuo. Tudo em função do tempo do vídeo T. */
import { THREE, clamp, back, ease } from '../../../nucleo/core.js';
import { PALETA as P } from '../estilo.js';
import { ROTULO_PADRAO, desenharRotulos } from '../../../nucleo/rotulos.js';
import * as C from './caminhos.js';
const ESTILO_ROT = { ...ROTULO_PADRAO, traco: P.rotTraco, topo: 0.08, base: 0.6 };
const A = P.rotAmarelo, G = P.rotVerde, Z = P.rotAzul, L = P.rotLaranja, R = P.rotVermelho, BR = '#ffffff';

/* [t0, t1, texto, subtítulo, cor, ponto do mundo] */
const ROT = [
  [6.68, 7.6, 'PIA', '', BR, [-0.12, 1.02, 0]],
  [10.48, 11.6, 'SIFÃO', 'curva do cano', A, [0.26, 0.62, 0]],
  [17.87, 20.1, 'FECHO HÍDRICO', 'água parada', Z, [0.06, 0.64, 0]],
  [20.24, 21.6, '5 cm', 'no mínimo', A, [0.24, 0.465, 0]],
  [26.4, 28.9, 'GÁS SULFÍDRICO', 'ovo podre', G, [3.9, -1.55, 0]],
  [28.94, 29.6, 'METANO', '', G, [3.9, -1.55, 0]],
  [34.72, 37.0, 'VASO', '', BR, [1.42, 0.62, 0]],
  [39.47, 41.2, 'SIFÃO', 'dentro da louça', A, [1.62, 0.36, 0]],
  [44.2, 47.0, '1775', 'patente', L, [-1.5, 2.12, 0]],
  [48.39, 49.6, 'CANO EM S', '', A, [-1.5, 0.98, 0]],
  [53.2, 54.9, 'SEMANAS', '', BR, [0.85, 1.62, 0]],
  [56.0, 57.2, 'SECO', '', L, [0.2, 0.6, 0]],
  [57.4, 58.6, 'CHEIRO', '', G, [0.0, 1.05, 0]],
  [60.37, 61.0, 'FEDE', '', G, [2.36, 0.3, 0]],
  [62.0, 62.9, 'BARREIRA', 'de volta', Z, [2.36, 0.22, 0]],
  [65.0, 66.2, 'DESCARGA', '', Z, [1.75, 0.95, 0]],
  [68.56, 70.2, 'VÁCUO', '', R, [1.0, -0.12, 0]],
  [72.31, 73.4, 'SIFONAGEM', '', R, [0.14, 0.64, 0]],
  [75.38, 76.6, 'VENTILAÇÃO', '', Z, [0.75, 1.75, 0]],
  [77.74, 78.6, 'AR', 'entra', BR, [3.35, 3.2, 0]],
  [80.2, 82.6, 'IGUAL', 'dos dois lados', G, [0.06, 0.68, 0]],
  [86.93, 89.4, 'PORTA', 'casa | esgoto', A, [1.25, 1.35, 0]],
];
const ERRO = [[8.5, [0.0, 0.42, 0]], [72.4, [0.06, 0.37, 0]]];
const CERTO = [[33.2, [0.06, 0.37, 0]], [62.5, [2.36, -0.3, 0]], [82.0, [0.06, 0.37, 0]]];

const V = new THREE.Vector3();
const naTela = (camera, p, W, H) => { V.set(p[0], p[1], p[2] || 0).project(camera); return [(V.x + 1) / 2 * W, (1 - V.y) / 2 * H, V.z < 1]; };
const entra = (T, a, b) => (T < a || T > b ? 0 : Math.max(0, back(clamp((T - a) / 0.22)) * (1 - ease(clamp((T - (b - 0.18)) / 0.18)))));
const some = (T, a, b, f = 0.3) => clamp((T - a) / f) * clamp((b - T) / f);

function selo(ctx, W, x, y, s, cor, desenho) {
  if (s <= 0.01) return; /* o 'back' passa de 0 no começo: raio negativo derruba o canvas */
  const r = W * 0.055 * s; ctx.save(); ctx.translate(x, y); ctx.fillStyle = cor; ctx.strokeStyle = P.rotTraco; ctx.lineWidth = r * 0.16;
  ctx.beginPath(); ctx.arc(0, 0, r, 0, 7); ctx.fill(); ctx.stroke(); ctx.strokeStyle = '#ffffff'; ctx.lineWidth = r * 0.26; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  ctx.beginPath(); desenho(r); ctx.stroke(); ctx.restore();
}
const xis = (r) => { ctx0.moveTo(-r * 0.42, -r * 0.42); ctx0.lineTo(r * 0.42, r * 0.42); ctx0.moveTo(r * 0.42, -r * 0.42); ctx0.lineTo(-r * 0.42, r * 0.42); };
const ok = (r) => { ctx0.moveTo(-r * 0.45, 0); ctx0.lineTo(-r * 0.1, r * 0.38); ctx0.lineTo(r * 0.48, -r * 0.35); };
let ctx0 = null;

/* linha do mundo projetada (polilinha) */
function linha(ctx, camera, W, H, pts, { cor, larg, alfa = 1, traco = null }) {
  ctx.save(); ctx.globalAlpha = alfa; ctx.strokeStyle = cor; ctx.lineWidth = larg; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; if (traco) ctx.setLineDash(traco);
  ctx.beginPath(); pts.forEach((p, i) => { const [x, y] = naTela(camera, p, W, H); i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }); ctx.stroke(); ctx.restore();
}
const escalaTela = (camera, W, H, p, m) => { const [x0, y0] = naTela(camera, p, W, H), [x1, y1] = naTela(camera, [p[0] + m, p[1], 0], W, H); return Math.hypot(x1 - x0, y1 - y0); };

const DEST_PIA = C.PIA.c.slice(C.PIA.iBacia, C.PIA.iAgua + 8), DEST_VASO = C.VASO.c.slice(C.VASO.c.findIndex(([, y]) => y < 0.16), C.VASO.iCrista + 6);
const DEST_RALO = [[C.RALO.x0 + 0.02, -0.02], [C.RALO.x0 + 0.02, -0.18], [C.RALO.x1 - 0.02, -0.18], [C.RALO.x1 - 0.02, -0.11]];
const DESTAQUES = [[9.4, 11.2, [DEST_PIA], 0.04], [38.9, 41.2, [DEST_VASO], 0.05], [85.4, 89.4, [DEST_PIA, DEST_VASO, DEST_RALO], 0.05]];

/* cheiro: três linhas onduladas verdes subindo de um ponto */
function cheiro(ctx, camera, W, H, p, T, a, b) {
  const s = some(T, a, b); if (!s) return; const u = escalaTela(camera, W, H, p, 0.1);
  for (let i = 0; i < 3; i++) { const [x, y] = naTela(camera, p, W, H), fase = (T * 0.8 + i / 3) % 1;
    ctx.save(); ctx.globalAlpha = s * Math.sin(fase * Math.PI); ctx.strokeStyle = P.gas; ctx.lineWidth = Math.max(3, u * 0.09); ctx.lineCap = 'round';
    ctx.beginPath(); for (let k = 0; k <= 20; k++) { const v = k / 20, yy = y - u * (0.3 + fase * 1.8) - v * u * 1.1, xx = x + (i - 1) * u * 0.55 + Math.sin(v * 9 + T * 5 + i) * u * 0.14; k ? ctx.lineTo(xx, yy) : ctx.moveTo(xx, yy); } ctx.stroke(); ctx.restore(); }
}
function seta(ctx, x, y, ang, tam, cor, alfa) {
  ctx.save(); ctx.globalAlpha = alfa; ctx.translate(x, y); ctx.rotate(ang); ctx.fillStyle = cor; ctx.strokeStyle = P.rotTraco; ctx.lineWidth = tam * 0.1;
  ctx.beginPath(); ctx.moveTo(0, tam * 0.5); ctx.lineTo(-tam * 0.42, 0); ctx.lineTo(-tam * 0.16, 0); ctx.lineTo(-tam * 0.16, -tam * 0.5); ctx.lineTo(tam * 0.16, -tam * 0.5); ctx.lineTo(tam * 0.16, 0); ctx.lineTo(tam * 0.42, 0); ctx.closePath();
  ctx.fill(); ctx.stroke(); ctx.restore();
}

export function desenharTelas(ctx, W, H, T, camera) {
  camera.updateMatrixWorld(); ctx0 = ctx;
  /* destaques amarelos translúcidos seguindo o cano */
  for (const [a, b, listas, m] of DESTAQUES) { const s = some(T, a, b, 0.35); if (!s) continue;
    for (const pts of listas) linha(ctx, camera, W, H, pts, { cor: P.destaque, larg: escalaTela(camera, W, H, pts[0], m), alfa: 0.55 * s }); }
  /* cano reto que não existe: tracejado vermelho */
  { const s = some(T, 7.9, 10.0); if (s) linha(ctx, camera, W, H, [[0, 0.75], [0, 0.2]], { cor: P.erro, larg: Math.max(4, escalaTela(camera, W, H, [0, 0.5], 0.012)), alfa: s, traco: [18, 14] }); }
  /* marca de 5 cm: linhas da soleira e do mergulho + cota */
  { const s = some(T, 19.9, 21.6); if (s) { const lw = Math.max(3, escalaTela(camera, W, H, [0.06, 0.46], 0.004));
    for (const y of [C.PIA.mergulho, C.PIA.soleira]) linha(ctx, camera, W, H, [[-0.04, y], [0.2, y]], { cor: '#ffffff', larg: lw, alfa: s, traco: [10, 8] });
    linha(ctx, camera, W, H, [[0.185, C.PIA.mergulho], [0.185, C.PIA.soleira]], { cor: P.rotAmarelo, larg: lw * 2, alfa: s }); } }
  /* cheiro saindo da pia e do ralo secos */
  cheiro(ctx, camera, W, H, [0, 0.93, 0], T, 57.0, 58.7); cheiro(ctx, camera, W, H, [2.355, 0.0, 0], T, 57.0, 58.7);
  cheiro(ctx, camera, W, H, [2.355, 0.0, 0], T, 59.0, 61.3); cheiro(ctx, camera, W, H, [0, 0.93, 0], T, 71.8, 73.5);
  /* setas de pressão: de cima na cuba e do lado da rede, mesmo tamanho */
  { const s = some(T, 79.3, 82.6); if (s) { const u = escalaTela(camera, W, H, [0.06, 0.5], 0.1), bob = Math.sin(T * 5) * u * 0.06;
    for (const p of [[0, 0.56], [0.11, 0.56]]) { const [x, y] = naTela(camera, p, W, H); seta(ctx, x, y + bob, 0, u * 0.6, P.rotAzul, s); } } }
  /* vácuo: sinais de menos no ramal */
  { const s = some(T, 68.6, 71.6); if (s) for (const [i, x] of [0.6, 0.9, 1.2, 1.5].entries()) { const [px, py] = naTela(camera, [x, C.RAMAL_Y(x)], W, H), u = escalaTela(camera, W, H, [x, 0], 0.05);
    ctx.save(); ctx.globalAlpha = s * (0.7 + 0.3 * Math.sin(T * 7 + i)); ctx.fillStyle = '#ffffff'; ctx.strokeStyle = P.rotTraco; ctx.lineWidth = Math.max(2, u * 0.06); ctx.beginPath(); ctx.rect(px - u * 0.35, py - u * 0.09, u * 0.7, u * 0.18); ctx.fill(); ctx.stroke(); ctx.restore(); } }
  /* nomes */
  const lista = [];
  for (const [a, b, txt, sub, cor, p] of ROT) { const s = entra(T, a, b); if (!s) continue; const [x, y, vis] = naTela(camera, p, W, H); if (vis) lista.push({ x, y, txt, sub, cor, escala: s }); }
  desenharRotulos(ctx, W, H, lista, ESTILO_ROT);
  for (const [t, p] of ERRO) { const s = entra(T, t, t + 1.1); if (!s) continue; const [x, y, vis] = naTela(camera, p, W, H); if (vis) selo(ctx, W, x, y, s, P.erro, xis); }
  for (const [t, p] of CERTO) { const s = entra(T, t, t + 1.1); if (!s) continue; const [x, y, vis] = naTela(camera, p, W, H); if (vis) selo(ctx, W, x, y, s, P.ok, ok); }
}

/* Plano 16 (aberto): a pele cobre o corpo de trás para a frente. É um camelo. */
import { W, lerp, suave, camera, acaso } from '../motor2d.js';
import { camelo } from '../pecas/corpo.js';
import { fundoAberto, bicho, X, Y_PES } from './aberto.js';
export function estrelinhas(ctx, t, k, pontos) {                      // brilhos de "ficou pronto"
  if (k <= 0 || k >= 1) return; ctx.save(); ctx.fillStyle = '#FFF7C2'; ctx.strokeStyle = '#B8860B'; ctx.lineWidth = 2;
  pontos.forEach(([x, y, r], i) => { const f = Math.sin(Math.PI * Math.min(1, Math.max(0, k * 1.6 - acaso(i) * .6))), s = r * f; if (s <= 0) return;
    ctx.beginPath(); for (let j = 0; j < 8; j++) { const a = j * Math.PI / 4 + t * .8, q = j % 2 ? s * .32 : s; ctx.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } ctx.closePath(); ctx.fill(); ctx.stroke(); });
  ctx.restore();
}
export function t16(ctx, t, D, F) {
  const voce = D(35, 'você').a, fazer = D(35, 'fazer').a, cam = D(35, 'camelo');
  const pele = suave(t, voce + .05, cam.a + .12);                       // a pele termina na palavra "camelo"
  ctx.save(); camera(ctx, lerp(1, 1.05, suave(t, F.de, F.ate)), X + 60, Y_PES);
  fundoAberto(ctx, t, { semCapim: true, nuvem: 1 - suave(t, F.de + .2, cam.a), sombraForte: pele });   // o céu limpa para o texto do fecho; a sombra firma o camelo no chão
  camelo(ctx, bicho(t, { cabecaBaixa: .12 - .1 * suave(t, cam.a, cam.a + .3) }), pele, t);
  estrelinhas(ctx, t, (t - cam.a) / .9, [[150, 760, 46], [330, 640, 34], [640, 820, 40], [900, 600, 50], [760, 1000, 30], [250, 1050, 28]]);
  ctx.restore();
}

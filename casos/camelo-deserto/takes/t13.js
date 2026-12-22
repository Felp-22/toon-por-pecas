/* Plano 13 (aberto): não tem comida; o medidor de comida esvazia e o bicho emagrece. */
import { lerp, suave } from '../motor2d.js';
import { animal } from '../pecas/animal.js';
import { medidor } from '../pecas/extras.js';
import { fundoAberto, bicho, X, Y_PES } from './aberto.js';
export function t13(ctx, t, D, F) {
  const nao = D(28, 'não').a, comida = D(28, 'comida'), comeca = D(29, 'começa').a, fome = D(29, 'fome');
  const nivel = lerp(.6, .05, suave(t, nao, fome.a)), magro = suave(t, comida.a, fome.a + .2);   // o medidor cai primeiro; o corpo murcha em seguida
  const fraco = suave(t, comeca, fome.b);
  fundoAberto(ctx, t, { semCapim: true });                           // nem um capim à vista
  animal(ctx, bicho(t, { x: X + fraco * Math.sin(t * 31) * 2.2, magro, cabecaBaixa: .12 + .34 * fraco, agacha: 16 * fraco + Math.sin(t * 2.2) * 2.5, olhoFechado: .55 * fraco, inclina: .02 * fraco }));
  if (fraco > 0) { ctx.save(); ctx.globalAlpha = fraco * (.5 + .5 * Math.sin(t * 9)); ctx.strokeStyle = '#fff'; ctx.lineWidth = 7; ctx.lineCap = 'round';   // ronco da barriga vazia
    for (const [x, y, r] of [[X - 20, Y_PES - 250, 34], [X - 20, Y_PES - 250, 56]]) { ctx.beginPath(); ctx.arc(x, y, r, .25 * Math.PI, .75 * Math.PI); ctx.stroke(); } ctx.restore(); }
  medidor(ctx, 150, 296, nivel, 'comida', t, suave(t, F.de, F.de + .25), 1.4);
}

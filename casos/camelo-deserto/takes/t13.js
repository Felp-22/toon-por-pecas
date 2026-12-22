/* Plano 13 (aberto): não tem comida; o medidor de comida esvazia e pisca, o bicho emagrece, fica fraco e a barriga ronca. */
import { lerp, suave, mola, rampa } from '../motor2d.js';
import { animal } from '../pecas/animal.js';
import { tufo } from '../pecas/cenario.js';
import { medidor, xis } from '../pecas/extras.js';
import { fundoAberto, bicho, X, Y_PES } from './aberto.js';
/* Balão de pensamento com um capim dentro (ele pensa em comida). */
function balao(ctx, x, y, k, alfa, t) {
  if (k <= 0 || alfa <= 0) return; const s = mola(k);
  ctx.save(); ctx.globalAlpha *= alfa; ctx.fillStyle = '#fff'; ctx.strokeStyle = '#1E1410'; ctx.lineWidth = 7;
  for (const [dx, dy, r, d] of [[104, 128, 12, .0], [78, 96, 19, .12]]) { const q = mola(rampa(k, d, d + .5)); ctx.beginPath(); ctx.arc(x + dx, y + dy, r * q, 0, 7); ctx.fill(); ctx.stroke(); }
  ctx.translate(x, y); ctx.scale(s, s);
  ctx.beginPath(); ctx.ellipse(0, 0, 126, 94, 0, 0, 7); ctx.fill(); ctx.stroke();
  tufo(ctx, 0, 46, 1.55, 4, t);
  ctx.restore();
}
export function t13(ctx, t, D, F) {
  const tambem = D(28, 'também').a, nao = D(28, 'não').a, comida = D(28, 'comida'), ele = D(29, 'ele').a, comeca = D(29, 'começa').a, fome = D(29, 'fome');
  const nivel = lerp(.6, .05, suave(t, nao, fome.a)), magro = suave(t, comida.a, fome.a + .2);   // o medidor cai primeiro; o corpo murcha em seguida
  const fraco = suave(t, comeca, fome.b);
  fundoAberto(ctx, t, { semCapim: true });                           // nem um capim à vista
  animal(ctx, bicho(t, { x: X + fraco * Math.sin(t * 31) * 2.6, magro, cabecaBaixa: .12 + .62 * fraco, agacha: 22 * fraco + Math.sin(t * 2.2) * 2.5, olhoFechado: .6 * fraco, inclina: .025 * fraco }));
  if (fraco > 0) { ctx.save(); ctx.lineCap = 'round';                                                         // ronco da barriga vazia: arcos que saem da barriga
    for (let i = 0; i < 3; i++) { const f = ((t * 1.8 + i / 3) % 1 + 1) % 1; ctx.globalAlpha = fraco * (1 - f);
      for (const [cor, lw] of [['#1E1410', 15 - 3 * f], ['#fff', 8 - 3 * f]]) { ctx.strokeStyle = cor; ctx.lineWidth = lw; ctx.beginPath(); ctx.arc(X - 20, Y_PES - 300, 30 + 70 * f, .2 * Math.PI, .8 * Math.PI); ctx.stroke(); } } ctx.restore(); }
  // ele pensa em comida ("também") e a comida leva um X ("não")
  const some = 1 - suave(t, ele - .1, ele + .15);
  balao(ctx, 690, 452, (t - tambem) / .3, some, t);
  xis(ctx, 690, 456, 150, (t - nao) / .3, some);
  medidor(ctx, 150, 296, nivel, 'comida', t, suave(t, F.de, F.de + .25), 1.4);
}

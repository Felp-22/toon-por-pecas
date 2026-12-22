/* Plano 14 (aberto): a gordura enche o bicho e mata a fome; mas cobre tudo como um cobertor e o calor fica preso. */
import { lerp, suave, radial } from '../motor2d.js';
import { termometro } from '../pecas/hud.js';
import { medidor, xis, gota } from '../pecas/extras.js';
import { gorduraNoCorpo, bichoPintado } from '../pecas/corpo.js';
import { fundoAberto, bicho, X, Y_PES } from './aberto.js';
export function t14(ctx, t, D, F) {
  const enche = D(30, 'enche').a, gord = D(30, 'gordura'), mas = D(31, 'mas').a, envolve = D(31, 'envolve').a, cobertor = D(31, 'cobertor'), calor = D(32, 'calor').a, preso = D(32, 'preso');
  const cresce = suave(t, enche, gord.b), magro = 1 - suave(t, enche, gord.a + .15), comida = lerp(.05, 1, suave(t, enche + .1, gord.b + .1));
  const cobre = suave(t, envolve - .1, cobertor.a + .1);               // a capa toma pernas, pescoço e cabeça
  const quente = suave(t, envolve, preso.a), nivel = lerp(.3, .97, quente), sufoca = suave(t, calor, preso.a + .1);
  fundoAberto(ctx, t, { semCapim: true, calor: .55 * quente });
  const o = bicho(t, { x: X + sufoca * Math.sin(t * 47) * 2.4, magro, cabecaBaixa: .12 + .3 * magro + .22 * sufoca, olhoFechado: .5 * magro + .5 * sufoca });
  bichoPintado(ctx, o, cobre > 0 ? `rgba(246,210,74,${.84 * cobre})` : null);
  gorduraNoCorpo(ctx, o.saida, 0, cresce, t);
  if (quente > 0) { const p = .75 + .25 * Math.sin(t * 10); ctx.save(); ctx.globalCompositeOperation = 'source-over';                        // o calor preso por baixo da capa: brasa no tronco
    ctx.fillStyle = radial(ctx, X + 10, Y_PES - 380, 20, 330, [[0, `rgba(255,70,20,${.62 * quente * p})`], [.6, `rgba(255,110,30,${.3 * quente * p})`], [1, 'rgba(255,120,30,0)']]); ctx.beginPath(); ctx.ellipse(X + 10, Y_PES - 380, 330, 190, 0, 0, 7); ctx.fill(); ctx.restore(); }
  if (sufoca > 0) for (let i = 0; i < 5; i++) { const f = (t * 1.3 + i * .23) % 1; gota(ctx, X - 190 + i * 95, Y_PES - 250 + f * 190, 11, '#8FD3FF', sufoca * (1 - f)); }   // suor
  xis(ctx, X + 20, Y_PES - 390, 230, (t - preso.a + .05) / .3);
  medidor(ctx, 150, 296, comida, 'comida', t, suave(t, F.de - .3, F.de) * (1 - suave(t, mas - .2, mas + .05)), 1.4);
  termometro(ctx, 166, 296, nivel, t, suave(t, mas + .05, mas + .3), 1.5);
}

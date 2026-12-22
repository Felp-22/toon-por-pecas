/* Plano 14 (aberto): a gordura (gomos amarelos) enche o bicho e mata a fome; mas cobre tudo como um cobertor e o calor fica preso. */
import { lerp, rampa, suave, radial, mistura } from '../motor2d.js';
import { termometro } from '../pecas/hud.js';
import { medidor, xis, gota } from '../pecas/extras.js';
import { bichoPintado } from '../pecas/corpo.js';
import { gomosDeGordura, barraDoCobertor, calorPreso } from '../pecas/gordura.js';
import { fundoAberto, bicho, X, Y_PES } from './aberto.js';
export function t14(ctx, t, D, F) {
  const enche = D(30, 'enche').a, gord = D(30, 'gordura'), mas = D(31, 'mas').a, envolve = D(31, 'envolve'), cobertor = D(31, 'cobertor'), calor = D(32, 'calor').a, preso = D(32, 'preso');
  const cresce = rampa(t, enche, gord.b), magro = 1 - suave(t, enche, gord.a + .15), comida = lerp(.05, 1, suave(t, enche + .1, gord.b + .1));   // os gomos nascem um a um, da barriga para cima
  const cobre = suave(t, envolve.a - .05, cobertor.a + .1);            // a gordura toma pescoço, pernas e cabeça e ganha barra de cobertor
  const quente = suave(t, envolve.a, preso.a), nivel = lerp(.3, .97, quente), sufoca = suave(t, calor, preso.a + .1);
  fundoAberto(ctx, t, { semCapim: true });
  if (quente > 0) { const p = .8 + .2 * Math.sin(t * 10); ctx.save(); ctx.translate(X + 10, Y_PES - 380); ctx.scale(1, .62);                  // bafo quente em volta do corpo coberto
    ctx.fillStyle = radial(ctx, 0, 0, 150, 430, [[0, `rgba(255,90,20,${.6 * quente * p})`], [1, 'rgba(255,120,30,0)']]); ctx.beginPath(); ctx.arc(0, 0, 430, 0, 7); ctx.fill(); ctx.restore(); }
  const cb = .12 + .62 * magro + .22 * sufoca;                         // começa igual ao fim do plano 13 (fraco, cabeça baixa) e se recupera ao encher
  const o = bicho(t, { x: X + sufoca * Math.sin(t * 47) * 2.4, magro, cabecaBaixa: cb, agacha: 22 * magro + Math.sin(t * 2.2) * 2.5, inclina: .025 * magro, olhoFechado: .6 * magro + .5 * sufoca });
  bichoPintado(ctx, o, cobre > 0 ? mistura('#F6D24A', '#F0A23A', quente, .84 * cobre) : null);
  gomosDeGordura(ctx, o.saida, { cresce, quente, pescoco: cobre, b: cb, incha: suave(t, gord.b, envolve.a), t });
  barraDoCobertor(ctx, o.saida, cobre, quente, t);
  calorPreso(ctx, o.saida, t, sufoca);                                 // o calor tenta sair, bate na capa por dentro e volta
  if (sufoca > 0) for (let i = 0; i < 6; i++) { const f = ((t * 1.3 + i * .23) % 1 + 1) % 1; gota(ctx, X - 215 + i * 86, Y_PES - 232 + f * f * 215, 13, '#9ADCFF', sufoca * (1 - f * f)); }   // suor pingando
  xis(ctx, X + 20, Y_PES - 390, 200, (t - preso.a + .05) / .3);
  medidor(ctx, 150, 296, comida, 'comida', t, suave(t, F.de - .3, F.de) * (1 - suave(t, mas - .2, mas + .05)), 1.4);
  termometro(ctx, 166, 296, nivel, t, suave(t, mas + .05, mas + .3), 1.5);
}

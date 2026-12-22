/* Plano 15 (aberto): a gordura sai do corpo todo, sobe e se junta num lugar só, nas costas: nasce a corcova. O corpo descoberto solta o calor e o termômetro volta ao verde. */
import { lerp, suave, rampa, mistura, radial } from '../motor2d.js';
import { termometro } from '../pecas/hud.js';
import { xis, gota } from '../pecas/extras.js';
import { ondasDeCalor } from '../pecas/cenario.js';
import { gorduraNoCorpo, bichoPintado } from '../pecas/corpo.js';
import { gomosDeGordura, barraDoCobertor, setasSobem, calorPreso } from '../pecas/gordura.js';
import { fundoAberto, bicho, X, Y_PES } from './aberto.js';
export function t15(ctx, t, D, F) {
  const conc = D(33, 'concentra'), reservas = D(33, 'reservas'), lugar = D(33, 'lugar'), costas = D(34, 'costas');
  const junta = rampa(t, conc.a, lugar.b);                             // os gomos sobem (os de cima primeiro) e viram o monte das costas
  const descobre = suave(t, conc.a, reservas.a + .3), esfria = 1 - suave(t, conc.a, reservas.b);
  const frio = suave(t, reservas.a, Math.min(costas.a + .3, F.ate - .35)), nivel = lerp(.97, .24, frio);
  const fimFusao = Math.max(costas.a + .12, Math.min(costas.a + .38, F.ate - .12));
  const funde = rampa(t, costas.a, fimFusao);                          // em "costas" os gomos se alisam aos poucos (0,38 s) até virar a corcova lisa, a mesma do plano 16
  const pulo = 1 + .08 * Math.sin(Math.PI * funde);
  const sufoca = 1 - suave(t, conc.a - .15, conc.a + .15);             // o sufoco do plano 14 (bafo, setas presas, suor, tremor) continua até "concentra"
  fundoAberto(ctx, t, { semCapim: true });
  if (sufoca > 0) { const p = .8 + .2 * Math.sin(t * 10); ctx.save(); ctx.translate(X + 10, Y_PES - 380); ctx.scale(1, .62);
    ctx.fillStyle = radial(ctx, 0, 0, 150, 430, [[0, `rgba(255,90,20,${.6 * sufoca * p})`], [1, 'rgba(255,120,30,0)']]); ctx.beginPath(); ctx.arc(0, 0, 430, 0, 7); ctx.fill(); ctx.restore(); }
  const cb = .34 - .22 * frio, o = bicho(t, { x: X + sufoca * Math.sin(t * 47) * 2.4, cabecaBaixa: cb, olhoFechado: .5 * (1 - frio) });
  bichoPintado(ctx, o, descobre < 1 ? mistura('#F6D24A', '#F0A23A', esfria, .84 * (1 - descobre)) : null);
  const sai = suave(t, reservas.a - .1, reservas.a + .3) * (1 - suave(t, costas.a, costas.b));   // o calor agora sai pelo corpo descoberto
  if (sai > 0) ondasDeCalor(ctx, [[150, 905], [235, 975], [330, 1010], [430, 1000], [530, 960], [612, 900], [690, 800], [800, 690], [280, 880], [480, 880]], t * 1.4, `rgba(255,96,30,${.98 * sai})`, 1.9);
  const corpo = o.saida.corpo.translate(0, -100).scale(pulo).translate(0, 100), s2 = { corpo };
  barraDoCobertor(ctx, o.saida, 1 - suave(t, conc.a - .05, conc.a + .25), esfria, t);
  if (funde < 1) gomosDeGordura(ctx, s2, { cresce: 1, junta, quente: esfria, pescoco: 1, b: cb, incha: 1 - junta, t, liso: suave(funde, 0, .75) });   // primeiro somem contorno e brilho de cada gomo
  if (funde > 0) { ctx.save(); ctx.globalAlpha *= suave(funde, .2, 1); gorduraNoCorpo(ctx, s2, 1, 1, t); ctx.restore(); }                          // depois a corcova lisa cobre o monte
  calorPreso(ctx, o.saida, t, sufoca);
  if (sufoca > 0) for (let i = 0; i < 6; i++) { const f = ((t * 1.3 + i * .23) % 1 + 1) % 1; gota(ctx, X - 215 + i * 86, Y_PES - 232 + f * f * 215, 13, '#9ADCFF', sufoca * (1 - f * f)); }
  setasSobem(ctx, o.saida, t, Math.sin(Math.PI * rampa(t, conc.a, lugar.b)));
  xis(ctx, X + 20, Y_PES - 390, 200, 1, 1 - suave(t, conc.a - .1, conc.a + .2));
  termometro(ctx, 166, 296, nivel, t, 1 - suave(t, F.ate - .3, F.ate - .04), 1.5);
}

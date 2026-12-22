/* Plano 15 (aberto): a gordura sai do corpo todo e se junta num lugar só, nas costas: nasce a corcova e o calor baixa. */
import { lerp, suave, mola, rampa } from '../motor2d.js';
import { termometro } from '../pecas/hud.js';
import { xis } from '../pecas/extras.js';
import { ondasDeCalor } from '../pecas/cenario.js';
import { gorduraNoCorpo, bichoPintado } from '../pecas/corpo.js';
import { fundoAberto, bicho, X, Y_PES } from './aberto.js';
export function t15(ctx, t, D, F) {
  const conc = D(33, 'concentra'), reservas = D(33, 'reservas').a, lugar = D(33, 'lugar').a, costas = D(34, 'costas');
  const junta = suave(t, conc.a, lugar + .35);                       // a capa escorre para cima e vira a corcova
  const descobre = suave(t, conc.a, reservas + .3), frio = suave(t, lugar, costas.b + .2), nivel = lerp(.97, .3, frio);
  const pulo = 1 + .1 * Math.sin(Math.PI * rampa(t, costas.a, costas.a + .35));
  fundoAberto(ctx, t, { semCapim: true, calor: .55 * (1 - frio) });
  const o = bicho(t, { cabecaBaixa: .34 - .22 * frio, olhoFechado: .5 * (1 - frio) });
  bichoPintado(ctx, o, descobre < 1 ? `rgba(246,210,74,${.84 * (1 - descobre)})` : null);
  const base = ctx.getTransform(); ctx.save(); ctx.translate(X, Y_PES - 470); ctx.scale(pulo, pulo); ctx.translate(-X, -(Y_PES - 470));
  const m = ctx.getTransform().multiply(base.inverse()).multiply(o.saida.corpo); ctx.restore();
  gorduraNoCorpo(ctx, { corpo: m }, junta, 1, t);
  if (frio > .05 && frio < 1) ondasDeCalor(ctx, [[X - 200, Y_PES - 300], [X - 60, Y_PES - 250], [X + 90, Y_PES - 260], [X + 220, Y_PES - 320]], t, `rgba(255,240,210,${.8 * (1 - frio)})`, .95);   // o calor agora sai pelo corpo descoberto
  xis(ctx, X + 20, Y_PES - 390, 230, 1, 1 - suave(t, conc.a - .1, conc.a + .2));
  termometro(ctx, 166, 296, nivel, t, 1 - suave(t, costas.b + .3, costas.b + .55), 1.5);
}

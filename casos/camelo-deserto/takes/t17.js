/* Plano 17 (aberto, fecho): o camelo pronto no deserto. "NÃO." e "DEUS FEZ." entram nas suas palavras; depois vem a chamada para seguir, com o camelo andando. */
import { W, lerp, suave, mola, rampa, camera, textoContornado } from '../motor2d.js';
import { camelo } from '../pecas/corpo.js';
import { fundoAberto, bicho, X, Y_PES, S } from './aberto.js';
export function t17(ctx, t, D, F) {
  const nao = D(36, 'não').a, deus = D(36, 'deus').a, fez = D(36, 'fez'), segue = D(37, 'segue').a, prox = D(37, 'próximo');
  const anda = k => suave(k, segue - .1, segue + .5);                    // na chamada para seguir, ele segue viagem
  let ciclo = 0; { const p = 1 / 60; for (let k = F.de; k < t; k += p) ciclo += .55 * anda(k) * Math.min(p, t - k); }
  const pisca = suave(t, fez.b + .2, fez.b + .27) * (1 - suave(t, fez.b + .33, fez.b + .42));
  ctx.save(); camera(ctx, 1.05, X + 60, Y_PES);
  fundoAberto(ctx, t, { semCapim: true, nuvem: 0, sombraForte: 1, desloca: ciclo * 80 / .6 * S });
  camelo(ctx, bicho(t, { fase: .08 + ciclo, cabecaBaixa: .02 + .04 * Math.sin(t * 1.7), olhoFechado: pisca }), 1, t);
  ctx.restore();
  const some = 1 - suave(t, segue + .05, segue + .32);                    // o fecho fica na tela até a chamada para seguir já ter começado: a voz não dá pausa entre as duas frases
  const palavra = (txt, y, cor, t0) => { const k = rampa(t, t0, t0 + .22); if (k <= 0 || some <= 0) return; ctx.save(); ctx.globalAlpha = some * Math.min(1, k * 3); ctx.translate(547, y); ctx.scale(mola(k), mola(k)); textoContornado(ctx, txt, 0, 0, 124, cor, { contorno: .2 }); ctx.restore(); };
  palavra('NÃO.', 352, '#FFFFFF', nao); palavra('DEUS FEZ.', 498, '#FFE500', deus);
}

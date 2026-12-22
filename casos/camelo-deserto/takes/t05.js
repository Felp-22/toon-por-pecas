/* Take 5 (focinho bem de perto): a narina aberta engole areia; em "fecham" as duas abas se encostam e ela vira uma fenda;
   daí em diante os grãos batem, soltam faísca e caem, sem entrar. */
import { clamp, rampa, suave, mola } from '../motor2d.js';
import { ceu, nuvem, dunas, chao, tempestade } from '../pecas/cenario.js';
import { cabeca, naTela, jato, NARINA, R_NARINA } from '../pecas/cabeca.js';

const HZ = 1120, S = 2.9, NX = 590, NY = 720, TOMBA = .12, VEL = 1.25, VIAGEM = .6 / VEL;                  // a narina fica em (NX, NY) na tela
export function t05(ctx, t, D, F) {
  const narinas = D(11, 'narinas'), fecham = D(11, 'fecham');
  const o = { horizonte: HZ, yPes: 1500, desloca: 0, t, tempestade: 1 };
  ceu(ctx, o); nuvem(ctx, 900 - (t - F.de) * 16, 380, 1.5, 1); dunas(ctx, { ...o, altura: 1.7 }); chao(ctx, o);
  tempestade(ctx, t, 1);
  const k = rampa(t, fecham.a, fecham.a + .2), fechada = clamp(mola(k)), calmo = suave(t, fecham.a + .03, fecham.a + .28);
  const treme = 1 - calmo, olha = suave(t, narinas.a, narinas.a + .12) * (1 - suave(t, narinas.b - .1, narinas.b + .1));    // em "narinas" ela abre e fecha um pouco, para chamar o olho
  const giro = TOMBA + Math.sin((t - F.de) * 12) * .012 * treme, p0 = naTela({ x: 0, y: 0, s: S, giro: TOMBA }, NARINA);
  const c = { x: NX - p0[0] + Math.sin(t * 70) * 7 * treme, y: NY - p0[1] + Math.cos(t * 58) * 5 * treme + Math.sin((t - F.de) * 2.6) * 6, s: S, t,
    giro, boca: .13 + .05 * treme * Math.sin(t * 15), pescoco: false,
    narinaFechada: fechada, graosNarina: 1, narinaPulso: (.5 + .5 * Math.sin(t * 15)) * treme * .6 + olha * 1.2 };
  cabeca(ctx, c);
  const alvo = naTela(c, NARINA);
  // quem chega antes de fechar entra; quem chega depois bate na fenda e cai
  jato(ctx, t, alvo, { n: 18, vel: VEL, raio: 17, dist: 620, abre: 420, alvoLarg: R_NARINA * S * 1.1, alvoAlt: R_NARINA * S * .32, fechaEm: fecham.a + .07, semente: 5 });
  tempestade(ctx, t, .38);
}

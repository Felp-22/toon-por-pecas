/* Take 4 (cabeça de perto, na tempestade forte): a areia entra no olho e no nariz; o olho aperta e fecha, a cabeça sacode;
   em "respirar" aparece o X vermelho no nariz e o bicho sufoca, tremendo de boca aberta. */
import { clamp, suave, poeira } from '../motor2d.js';
import { ceu, nuvem, dunas, chao, tempestade } from '../pecas/cenario.js';
import { xis } from '../pecas/extras.js';
import { cabeca, naTela, jato, OLHO, NARINA, R_OLHO, R_NARINA } from '../pecas/cabeca.js';

const HZ = 1150, X = 525, Y = 715, S = 1.02, TOMBA = .22, VEL = 1.5, VIAGEM = .6 / VEL;      // TOMBA = a cabeça fica baixa, de focinho para o chão, como no fim do plano aberto; VIAGEM = tempo que o grão leva até o alvo
const OBJ = [{ tipo: 'tufo', x: 1410, y: 1270, s: .9, semente: 4 }, { tipo: 'pedra', x: 900, y: 1215, s: 1.2 }, { tipo: 'pedra', x: 1180, y: 1420 }, { tipo: 'tufo', x: 980, y: 1700, semente: 7 }];
export function t04(ctx, t, D, F) {
  const olhos = D(9, 'olhos'), nariz = D(9, 'nariz'), nao = D(10, 'não'), cons = D(10, 'consegue'), resp = D(10, 'respirar');
  const o = { horizonte: HZ, yPes: 1340, desloca: 0, t, tempestade: 1, objetos: OBJ };
  ceu(ctx, o); nuvem(ctx, 760 - (t - F.de) * 14, 360, 1.2, 1); nuvem(ctx, 300 - (t - F.de) * 10, 470, .8, 1);
  dunas(ctx, { ...o, altura: 1.5 }); chao(ctx, o);
  tempestade(ctx, t, 1);
  // gestos
  const aperta = suave(t, olhos.a, olhos.a + .3), fecha = suave(t, nariz.a - .05, nariz.a + .2);
  const pisca = .5 + .5 * Math.sin((t - F.de) * 9);                                        // antes de a areia entrar ele já pisca contra o vento
  const olhoFechado = Math.max(.16 + .14 * pisca * (1 - aperta), .62 * aperta + .1 * aperta * Math.sin(t * 21), fecha);
  const sufoca = suave(t, nao.a, cons.a + .1), xisK = (t - resp.a) / .28;
  const sacode = suave(t, olhos.a + .05, olhos.a + .3) * (1 - .45 * sufoca);              // a cabeça sacode quando a areia entra
  const susto = k => suave(t, k, k + .08) * (1 - suave(t, k + .1, k + .45));               // recuo na hora em que a areia chega
  const treme = sufoca * (.6 + .4 * suave(t, resp.a, resp.a + .2));
  const c = { x: X - 26 * (susto(olhos.a) + susto(nariz.a)) + Math.sin(t * 74) * 6 * treme, y: Y + Math.sin((t - F.de) * 2.4) * 6 + Math.cos(t * 61) * 4 * treme, s: S, t,
    giro: TOMBA + Math.sin((t - F.de) * 13.5) * .05 * sacode - .05 * (susto(olhos.a) + susto(nariz.a)) + .05 * sufoca,
    boca: .12 * sacode * (.5 + .5 * Math.sin(t * 13.5)) + sufoca * (.62 + .22 * Math.sin(t * 15)),
    olhoFechado, graosOlho: suave(t, olhos.a, olhos.a + .35), graosNarina: suave(t, nariz.a, nariz.b), narinaPulso: sufoca * (.5 + .5 * Math.sin(t * 15)) };
  cabeca(ctx, c);
  // a areia entra no olho (em "olhos") e na narina (em "nariz"): os primeiros grãos chegam bem no começo da palavra
  const alvoOlho = naTela(c, OLHO), alvoNariz = naTela(c, NARINA);
  jato(ctx, t, alvoOlho, { n: 15, vel: VEL, de: olhos.a - VIAGEM - .05, ate: nariz.a - VIAGEM - .1, raio: 13, dist: 560, abre: 300, alvoLarg: R_OLHO * S * 1.1, alvoAlt: R_OLHO * S * .5, semente: 3 });
  jato(ctx, t, alvoNariz, { n: 15, vel: VEL, de: nariz.a - VIAGEM - .05, raio: 13, dist: 520, abre: 280, alvoLarg: R_NARINA * S * .9, alvoAlt: R_NARINA * S * .3, semente: 11 });
  poeira(ctx, alvoOlho[0] + 20, alvoOlho[1] + 10, (t - olhos.a) / .6, 3, { escala: .8, alfa: .75, n: 6 });           // a areia estoura no olho e depois no nariz
  poeira(ctx, alvoNariz[0] + 20, alvoNariz[1] + 10, (t - nariz.a) / .6, 9, { escala: .8, alfa: .75, n: 6 });
  tempestade(ctx, t, .42);                                                                  // um pouco de poeira passa na frente da cabeça
  // "respirar": X vermelho grande em cima do nariz (fica parado, para ser lido; a cabeça treme por baixo)
  if (xisK > 0) { const [nx, ny] = naTela({ ...c, x: X, y: Y, giro: TOMBA + .05 }, NARINA); xis(ctx, clamp(nx - 6, 0, 868), ny, 200 * (1 + .04 * Math.sin(t * 15)), xisK); }
}

// O filme do quebra-cabeça. ?lang=pt (caverna ou montanha-russa), b (eco ou montanha-russa), c (planta ou montanha-russa), d (montanha-russa ou labirinto): só o fim muda.
import { montar } from '../enterrado-vivo-2d/montagem.js'; import { LING } from '../enterrado-vivo-2d/palco.js'; import { T, FIM } from './tempos.js';
import * as A from './planos_a.js'; import * as B from './planos_b.js'; import { final } from './planos_fim.js';
const [oa, ob] = { pt: ['caverna', 'montanha'], b: ['eco', 'montanha'], c: ['planta', 'montanha'], d: ['montanha', 'labirinto'] }[LING], n = FIM[0] - .06, a = FIM[1] - .06, b = FIM[2] - .05, X = final(oa, ob, [n, a, b]);
const REL = (h, m) => [((h % 12) + m / 60) * .5236, m * .10472]; // ângulo dos dois ponteiros
montar({
  planos: [[0, A.frase1], [T(2) - .06, A.poe], [T(3) - .06, A.arrepender], [T(4) - .1, A.confia], [T(5) - .08, A.minutoSete], [T(6) - .06, A.tampa], [T(7) - .06, A.soSai], [T(8) - .08, B.pagina], [T(10) - .06, B.horaTres], [T(11) - .06, B.ehMapa], [T(12) - .06, B.rua],
    [T(13) - .06, B.horaNove], [T(14) - .06, B.falta], [T(15) - .06, B.noBolso], [T(16) - .06, B.quePena], [T(17) - .06, B.soBuraco], [T(18) - .06, B.entra], [B.FOLHA, B.folha], [B.VOLTOU, B.possoSair], [T(20) - .06, B.pode], [T(21) - .06, B.bolsoFurado], [n, X.escolhe], [a, X.opA], [b, X.opB]],
  dor: [[T(6), 1], [T(7, 7), 3], [T(10), 4], [T(11, 4), 5], [T(12, 3), 7], [T(13), 8], [T(16), 0], [T(17, 7), 8], [B.PORTA, 9], [T(20) + .1, 1], [T(21) + .1, 3], [B.FURA, 6], [B.DESPEJA + .3, 10]],
  horas: [[T(5) - .05, 'minuto7', 0, .117, REL(0, 7)], [T(10), 'hora3', .117, .25, REL(3, 0)], [T(13), 'hora9', .25, .75, REL(9, 0)]],
  mostra: [[T(5) - .05, T(8) - .08], [T(10) - .06, B.PEGA], [T(16) - .06, B.FOLHA], [B.VOLTOU, T(21) - .06], [B.CHAO, n]], sombraHud: .2,
  borra: [[n, n + .18], [a, a + .14], [b, b + .14]], emendas: [A.CARA, A.RELANCE, B.V9, B.V12, B.GOLE, B.V14, B.PEGA, B.V17, B.CHAO],
});

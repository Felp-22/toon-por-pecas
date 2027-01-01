// O filme da caverna. ?lang=pt (planta ou quebra-cabeça), b (eco ou quebra-cabeça), c (quebra-cabeça ou montanha-russa): só o fim muda.
import { montar } from '../enterrado-vivo-2d/montagem.js'; import { LING } from '../enterrado-vivo-2d/palco.js'; import { clamp } from '../enterrado-vivo-2d/traco.js'; import { T, FIM } from './tempos.js';
import * as A from './planos_a.js'; import * as B from './planos_b.js'; import { relogioGiz } from './pecas_caverna.js'; import { final } from './planos_fim.js';
const [oa, ob] = { pt: ['planta', 'quebra'], b: ['eco', 'quebra'], c: ['quebra', 'montanha'] }[LING], n = FIM[0] - .06, a = FIM[1] - .06, b = FIM[2] - .05, X = final(oa, ob, [n, a, b]);
const REL = (h, m) => [((h % 12) + m / 60) * .5236, m * .10472]; // ângulo dos dois ponteiros
/* até a virada, o relógio do canto é o de giz; depois dela, o de metal */ const GIZ = (fr, m, h, u) => relogioGiz(fr, m, h, { risca: clamp(u / .5) });
montar({
  planos: [[0, A.frase1], [T(2) - .06, A.tranca], [T(3) - .06, A.arrepender], [T(4) - .1, A.confia], [T(5) - .08, A.minutoCinco], [T(6) - .06, A.regra], [T(7) - .06, A.durmo], [T(8) - .06, A.semRelogio], [T(9) - .08, B.pagina], [T(11) - .06, B.horaQuatro], [T(12) - .06, B.contando], [T(13) - .08, B.horaDez], [T(14) - .06, B.tchau], [T(15) - .06, B.naoAbre],
    [B.FO, B.folha], [B.SOCA, B.soca], [B.FB, B.jaAbriu], [T(18) - .06, B.giz], [T(19) - .06, B.vinteCinco], [T(20) - .06, B.atrasDele], [T(21) - .06, B.nove], [T(22) - .06, B.contar], [B.PLACA, B.jaVoltoFim], [n, X.escolhe], [a, X.opA], [b, X.opB]],
  dor: [[T(6, 3), 1], [T(7), 0], [T(8, 3), 3], [T(11), 4], [T(13, 1), 1], [T(14), 0], [T(15, 2), 6], [B.SOCA, 9], [T(20), 5], [T(21, 2), 2], [B.TRAVA, 10]],
  horas: [[T(5) - .05, 'minuto5', .083, .083, REL(0, 5), GIZ], [T(11), 'hora4', 0, .333, REL(4, 0), GIZ], [T(13), 'hora10', .333, .833, REL(10, 0), GIZ], [B.FB, 'hora25', .833, 1, REL(1, 0)]],
  mostra: [[T(5) - .05, T(9) - .08], [T(11) - .06, B.FO], [B.SOCA, B.FB], [T(21) - .06, B.PLACA]], sombraHud: .34,
  borra: [[n, n + .18], [a, a + .14], [b, b + .14]], emendas: [A.CARA, A.VOLTO, A.REL, B.V10, B.PORTA13],
});

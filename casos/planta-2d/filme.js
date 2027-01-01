// O filme da planta carnívora. ?lang=pt (caverna ou quebra-cabeça), b (eco ou caverna), c (globo de neve ou caverna): só o fim muda.
import { montar } from '../enterrado-vivo-2d/montagem.js'; import { LING } from '../enterrado-vivo-2d/palco.js'; import { T, FIM } from './tempos.js';
import * as A from './planos_a.js'; import * as B from './planos_b.js'; import { final } from './planos_fim.js'; import * as G1 from './abertura_g1.js'; // teste de gancho: &ab no endereço
const [oa, ob] = { pt: ['caverna', 'quebra'], b: ['eco', 'caverna'], c: ['globo', 'caverna'] }[LING], n = FIM[0] - .06, a = FIM[1] - .06, b = FIM[2] - .05, X = final(oa, ob, [n, a, b]);
const REL = (h, m) => [((h % 12) + m / 60) * .5236, m * .10472]; // ângulo dos dois ponteiros
montar({
  planos: [[0, new URLSearchParams(location.search).has('ab') ? G1.frase1 : A.frase1], [T(2) - .06, A.poe], [T(3) - .06, A.arrepender], [T(4) - .1, A.confia], [T(5) - .08, A.minutoDois], [T(6) - .06, A.almoco], [T(7) - .06, A.primeiro], [T(8) - .06, A.elaConta], [T(9) - .08, B.pagina], [T(12) - .06, B.horaDois], [T(13) - .06, B.saida], [T(14) - .06, B.doisToques],
    [T(15) - .06, B.horaCinco], [T(16) - .06, B.passo], [T(17) - .06, B.funciona], [T(18) - .06, B.faltaUm], [T(19) - .06, B.moscaVem], [B.NARIZ, B.nariz], [B.FOLHA, B.folha], [B.VOLTOU, B.tira], [T(21) - .06, B.verdade], [B.DESCE, B.pousa], [T(23) - .06, B.dois], [n, X.escolhe], [a, X.opA], [b, X.opB]],
  dor: [[A.TAP, 1], [T(7, 2), 2], [T(8, 3), 4], [T(12), 5], [T(14, 4), 7], [T(15, 1), 6], [B.PISA1, 4], [T(17), 1], [B.POUSOU, 9], [T(20, 5), 10], [B.VOA + .5, 3], [B.ENCOSTA, 9], [B.ESTALO, 10]],
  horas: [[T(5) - .05, 'minuto2', .033, .033, REL(0, 2)], [T(12), 'hora2', 0, .167, REL(2, 0)], [T(15), 'hora5', .167, .417, REL(5, 0)]],
  mostra: [[T(5) - .05, T(9) - .08], [T(12) - .06, B.FOLHA], [B.VOLTOU, n]], sombraHud: .2,
  borra: [[n, n + .18], [a, a + .14], [b, b + .14]], emendas: [T(1, 12) - .06, T(3, 3) + .07, A.C_NADA, B.V10, B.V11, T(16, 4) - .08],
});

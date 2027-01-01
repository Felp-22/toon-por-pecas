// O filme do eco. ?lang=pt (planta carnívora ou caverna), b (foguete ou planta), c (globo de neve ou planta): só o fim muda.
import { montar } from '../enterrado-vivo-2d/montagem.js'; import { LING } from '../enterrado-vivo-2d/palco.js'; import { T, Z as F, FIM, ECOS } from './tempos.js';
import * as A from './planos_a.js'; import * as B from './planos_b.js'; import { final } from './planos_fim.js'; import * as G1 from './abertura_g1.js'; // teste de gancho: &ab no endereço
const [oa, ob] = { pt: ['planta', 'caverna'], b: ['foguete', 'planta'], c: ['globo', 'planta'] }[LING], n = FIM[0] - .06, a = FIM[1] - .06, b = FIM[2] - .05, X = final(oa, ob, [n, a, b]);
const REL = (h, m) => [((h % 12) + m / 60) * .5236, m * .10472]; // ângulo dos dois ponteiros
montar({
  planos: [[0, new URLSearchParams(location.search).has('ab') ? G1.frase1 : A.frase1], [T(2) - .06, A.prende], [T(3) - .06, A.arrepender], [T(4) - .1, A.confia], [T(5) - .08, A.minutoTres], [T(6) - .06, A.meuPovo], [T(7) - .06, A.volta], [T(8) - .06, A.horaTres], [T(9) - .06, A.silencio], [T(10) - .06, A.propriaVoz],
    [T(11) - .08, B.pagina], [T(14) - .06, B.horaOito], [T(15) - .06, B.alo], [T(16) - .06, B.nadaVolta], [T(17) - .06, B.ninguemOuve], [T(18) - .06, B.esquema], [T(19) - .06, B.sumiu], [T(20) - .06, B.olhos], [B.ACENDE, B.boaNoite], [T(22) - .06, B.ruaInteira], [T(23) - .06, B.vaiEmbora], [T(24) - .06, B.vazioDeNovo], [n, X.escolhe], [a, X.opA], [b, X.opB]],
  dor: [[T(6), 1], [ECOS.povo[2], 2], [T(7, 7), 3], [T(8), 5], [T(9), 6], [ECOS.silencio[1], 7], [T(10), 8], [T(15) + 1, 6], [T(16, 6), 1], [T(17), 0], [T(19, 3), 6], [T(20, 5), 9], [B.ACENDE, 10], [T(23), 8], [ECOS.noite[0], 9], [ECOS.noite[1], 10]],
  horas: [[T(5) - .05, 'minuto3', .05, .05, REL(0, 3)], [T(8), 'hora3', 0, .25, REL(3, 0)], [T(14), 'hora8', .25, .667, REL(8, 0)]],
  mostra: [[T(5) - .05, T(11) - .08], [T(14) - .06, B.FOLHA], [T(19) - .06, T(22) - .06], [T(23) - .06, n]], sombraHud: .2,
  borra: [[n, n + .18], [a, a + .14], [b, b + .14]], emendas: [T(1, 5) - .06, T(1, 6) - .06, T(2, 4) - .06, T(2, 8) - .06, F(3) - .6, T(7, 7) - .06, T(12) - .08, T(13) - .08, B.FOLHA, B.VOLTOU],
});

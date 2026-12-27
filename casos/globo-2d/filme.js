// O filme do globo de neve. ?lang=pt (elevador ou foguete), b (telefone ou foguete), c (sino ou foguete), reserva (foguete ou eco), de (alemão, foguete ou eco): só o fim muda.
import { montar } from '../enterrado-vivo-2d/montagem.js'; import { LING } from '../enterrado-vivo-2d/palco.js'; import { T, Z as F, FIM } from './tempos.js';
import * as A from './planos_a.js'; import * as B from './planos_b.js'; import { final } from './planos_fim.js';
const [oa, ob] = { pt: ['elevador', 'foguete'], b: ['telefone', 'foguete'], c: ['sino', 'foguete'], reserva: ['foguete', 'eco'], de: ['foguete', 'eco'] }[LING], n = FIM[0] - .06, a = FIM[1] - .06, b = FIM[2] - .05, X = final(oa, ob, [n, a, b]);
const M22 = T(22, 3) + .1, C28 = T(28, 2) + .02;
montar({
  planos: [[0, A.frase1], [T(2) - .06, A.cupula], [T(3) - .06, A.arrepender], [T(4) - .1, A.confia], [T(5) - .08, A.minutoUm], [T(6) - .08, A.casinha], [T(7) - .04, A.vista], [T(8), A.trancada], [T(9) - .06, A.minutoDez], [T(10) - .06, A.tremeChao], [T(11) - .06, A.sobeNeve], [T(12) - .08, B.pagina],
    [T(16) - .06, B.horaUm], [T(17) - .06, B.sombra], [T(18) - .03, B.socorro], [T(19) - .02, B.eraOCao], [T(21) - .06, B.rola1], [T(22) - .06, B.brinca], [T(23) - .04, B.confissao], [T(24) - .04, B.abrePorta], [T(25) - .06, B.outroGlobo], [T(27) - .05, B.primeira], [T(28) - .06, B.abreDessaVez], [n, X.escolhe], [a, X.opA], [b, X.opB]],
  dor: [[T(7) + .1, 1], [T(8, 3), 2], [T(9), 3], [T(10, 2), 4], [T(11, 4) + .3, 5], [T(16), 6], [T(17, 2), 7], [T(19, 4) + .12, 9], [T(22, 1), 10], [T(24, 2) + .3, 0]],
  horas: [[T(5) - .05, 'minuto1', .017, .017], [T(9), 'minuto10', .017, .17], [T(16), 'hora1', .017, .12], [T(21), 'hora6', .12, .5]],
  mostra: [[T(5) - .05, T(12) - .08], [T(16) - .06, T(18, 2) - .04], [T(19, 4) + .1, T(23, 2) - .06], [T(23, 8) - .08, T(25) - .06]], sombraHud: .2,
  borra: [[T(19) + .3, T(19, 4)], [n, n + .18], [a, a + .14], [b, b + .14]], emendas: [F(3) - .62, T(8, 3) + .42, T(18, 2) - .04, M22, T(23, 2) - .06, T(23, 8) - .08, C28, B.DENTRO28],
});

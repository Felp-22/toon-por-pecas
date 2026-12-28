// O filme do foguete. ?lang=pt (eco ou planta carnívora), b (globo de neve ou eco), c (telefone ou eco): só o fim muda.
import { montar } from '../enterrado-vivo-2d/montagem.js'; import { LING } from '../enterrado-vivo-2d/palco.js'; import { T, Z as F, FIM } from './tempos.js';
import * as A from './planos_a.js'; import * as B from './planos_b.js'; import { final } from './planos_fim.js';
const [oa, ob] = { pt: ['eco', 'planta'], b: ['globo', 'eco'], c: ['telefone', 'eco'] }[LING], n = FIM[0] - .06, a = FIM[1] - .06, b = FIM[2] - .05, X = final(oa, ob, [n, a, b]);
const REL = (h, m) => [((h % 12) + m / 60) * .5236, m * .10472]; // ângulo dos dois ponteiros
montar({
  planos: [[0, A.frase1], [T(2) - .06, A.prende], [T(3) - .06, A.arrepender], [T(4) - .1, A.confia], [T(5) - .08, A.minutoUm], [T(6) - .08, A.dezNoveOito], [T(7) - .06, A.penteado], [T(8) - .04, A.dez1], [T(9) - .06, A.minutoVinte], [T(10) - .05, A.tresDois], [T(11) - .06, A.espera], [T(12) - .04, A.dez2],
    [T(13) - .08, B.pagina], [T(16) - .06, B.horaQuatro], [T(17) - .05, B.tres4], [T(18) - .04, B.aiai], [T(19) - .04, B.dez4], [T(20) - .06, B.horaDoze], [T(21) - .06, B.querZero], [T(22) - .04, B.lanca], [T(23) - .04, B.dez12], [T(24) - .06, B.percebeu], [T(25) - .04, B.replays], [T(26) - .05, B.quemSegura], [T(27) - .06, B.fechaBoca], [T(28) - .05, B.tresDoisUm], [T(29) - .05, B.confissao], [T(30) - .04, B.dez5], [T(31) - .06, B.volta], [T(32) - .06, B.semPalavras], [T(33) - .06, B.tresDoisUm2], [T(34) - .05, B.zero], [n, X.escolhe], [a, X.opA], [b, X.opB]],
  dor: [[T(7), 1], [T(10) + .1, 3], [T(10, 1), 5], [T(11), 6], [T(17), 7], [T(18), 8], [T(21), 9], [T(28, 2), 10], [T(31), 5], [T(33) + .1, 7], [T(33, 1), 9], [T(33, 2), 10]],
  horas: [[T(5) - .05, 'minuto1', .017, .017, REL(0, 1)], [T(9), 'minuto20', .017, .333, REL(0, 20)], [T(16), 'hora4', .0, .333, REL(4, 0)], [T(20), 'hora12', .333, 1, REL(12, 0)], [T(27) - .06, 'hora16', 0, .333, REL(16, 0)]],
  mostra: [[T(5) - .05, T(13) - .08], [T(16) - .06, T(24) - .06], [T(27) - .06, T(29, 2) - .06], [T(30) - .04, T(31) - .06], [T(33) - .06, B.SOBE]], sombraHud: .2,
  borra: [[n, n + .18], [a, a + .14], [b, b + .14]], emendas: [F(3) - .62, T(1, 6) + .02, T(1, 8) - .06, T(2, 4) - .06, T(10, 1) - .04, T(13, 10) - .06, T(14) - .08, T(15) - .08, T(28, 1) - .04, T(28, 2) - .04, T(29, 2) - .06, T(31, 5) - .06, T(32, 4) - .06, T(32, 7) - .06, T(33, 1) - .04, T(33, 2) - .04, B.SOBE],
});

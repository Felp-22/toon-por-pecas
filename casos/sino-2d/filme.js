// O filme do sino. ?lang=pt (o telefone ou o elevador), lang=b (o telefone ou o globo de neve), lang=reserva (o elevador ou o globo de neve): só o fim muda, a partir de 61,86 s.
import { montar } from '../enterrado-vivo-2d/montagem.js'; import { LING } from '../enterrado-vivo-2d/palco.js';
import * as A from './planos_a.js'; import * as B from './planos_b.js'; import { final } from './planos_fim.js';
const [oa, ob, tp] = { pt: ['telefone', 'elevador', [61.9, 64.06, 65.44]], b: ['telefone', 'globo', [61.9, 63.98, 65.46]], reserva: ['elevador', 'globo', [61.9, 64.1, 65.46]] }[LING], F = final(oa, ob, tp), [n, a, b] = tp;
montar({
  planos: [[0, A.armadilha], [3.42, A.sobe], [4.12, A.correias], [5.02, A.embaixo], [6.92, A.arrepender], [7.86, A.relance], [8.6, A.confia], [9.66, A.minutoUm], [10.72, A.rangido], [12.4, A.toca], [14.4, A.almoco], [16.4, A.minutoDez], [17.5, A.roda1], [18.3, A.sino1], [19.34, A.roda2], [20.15, A.sino2], [21.2, A.dente], [23.3, A.pagina1], [27.5, A.pagina2],
    [31.5, B.horaUm], [32.3, B.umRangido], [33.28, B.encolhe], [34.96, B.naoToca], [37.08, B.aprendeu], [38.34, B.horaSeis], [39.4, B.para], [41.16, B.nemEncostou], [43, B.euFiz], [44.36, B.folha], [46.6, B.segue], [48.46, B.desce], [53.3, B.doisAndares], [57.48, B.pagina3], [59.42, B.pagina4], [n, F.escolhe], [a, F.opA], [b, F.opB]],
  dor: [[13.32, 2], [14.5, 1], [16.45, 3], [18.52, 4], [20.37, 5], [31.6, 6], [33.5, 8], [38.44, 9], [39.6, 10]],
  horas: [[9.66, 'minuto1', .017, .017], [16.42, 'minuto10', .017, .05], [31.54, 'hora1', .05, .12], [38.38, 'hora6', .12, .5]],
  mostra: [[9.66, 21.2], [31.5, 41.16]], trinca: 39.64, sombraHud: .3,
  borra: [[2.5, 2.8], [3.42, 3.9], [46.6, 46.76], [n, n + .18], [a, a + .14], [b, b + .14]], emendas: [4.6, 9.0, 42.44],
});

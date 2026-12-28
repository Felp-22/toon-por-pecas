// O filme do telefone. ?lang=pt (o sino ou o elevador), lang=b (o sino ou o globo de neve), lang=reserva (o elevador ou o globo de neve), lang=c (o globo ou o foguete), lang=d (o foguete ou o eco): só o fim muda, a partir de 60,58 s.
import { montar } from '../enterrado-vivo-2d/montagem.js'; import { LING, ID } from '../enterrado-vivo-2d/palco.js';
import * as A from './planos_a.js'; import * as B from './planos_b.js'; import { final } from './planos_fim.js';
const [oa, ob, tp] = { pt: ['sino', 'elevador', [60.58, 62.58, 63.86]], b: ['sino', 'globo', [60.5, 62.64, 64.0]], reserva: ['elevador', 'globo', [60.5, 62.57, 63.99]], c: ['globo', 'foguete', [60.54, 62.44, 64.12]], d: ['foguete', 'eco', [60.52, 62.55, 63.91]] }[LING === 'de' ? ID.base : LING], F = final(oa, ob, tp), [n, a, b] = tp;
montar({
  planos: [[0, A.venda], [3.8, A.correias], [5.12, A.mesmo], [6.98, A.arrepender], [7.92, A.relance], [8.42, A.confia], [9.4, A.minutoUm], [10.44, A.toca], [11.72, A.atende], [12.68, A.implora], [16.2, A.errou], [17.82, A.desliga], [19.64, A.horaUm], [20.52, A.oFio], [23.32, A.quemLigou],
    [25.0, B.pagina], [30.36, B.menina], [31.78, B.rapido], [33.72, B.devagar], [35.52, B.inventor], [39.4, B.horaSeis], [40.44, B.querLigar], [42.88, B.fioSolto], [45.5, B.alguemAtende], [46.6, B.euVendi], [47.06, B.folha], [48.86, B.devolve], [49.9, B.risada], [53.74, B.desligam], [54.76, B.conhece], [56.72, B.dividida], [58.86, B.aindaMinutoUm], [n, F.escolhe], [a, F.opA], [b, F.opB]],
  dor: [[12.1, 1], [16.3, 0], [19.7, 3], [22.6, 5], [24.3, 6], [39.2, 8], [40.6, 9], [46.7, 10]],
  horas: [[9.4, 'minuto1', .017, .017], [19.66, 'hora1', .017, .12], [39.42, 'hora6', .12, .5]],
  mostra: [[9.4, 20.52], [21.86, 25.0], [39.4, 47.06], [48.86, 56.72]], trinca: 48.9, sombraHud: .2,
  borra: [[2.36, 2.76], [20.7, 21.8], [57.9, 58.3], [n, n + .18], [a, a + .14], [b, b + .14]], emendas: [4.36, 13.76, 50.98, 41.6, 44.56],
});

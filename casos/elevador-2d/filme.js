// O filme do elevador. ?lang=pt (o telefone ou o globo de neve), lang=b (o sino ou o globo), lang=reserva (o globo ou o foguete): só o fim muda, a partir de 62,98 s. Os instantes de b e reserva estão no tempo do final principal, que vai 0,25 s atrás; os do alemão, no tempo da reserva.
import { montar } from '../enterrado-vivo-2d/montagem.js'; import { LING, ID } from '../enterrado-vivo-2d/palco.js';
import * as A from './planos_a.js'; import * as B from './planos_b.js'; import { final } from './planos_fim.js';
const [oa, ob, tp] = { pt: ['telefone', 'globo', [62.98, 65.26, 66.64]], b: ['sino', 'globo', [62.98, 65.27, 66.47]], reserva: ['globo', 'foguete', [62.98, 65.2, 66.87]], de: ['globo', 'foguete', [62.98, 64.95, 66.62]] }[LING], F = final(oa, ob, tp), [n, a, b] = tp;
montar({
  planos: [[0, A.porao], [3.7, A.tranca], [6.1, A.arrepender], [6.88, A.relance], [7.62, A.confia], [8.56, A.minutoUm], [9.5, A.desce], [11.3, A.corredor1], [13.92, A.poteVermelho], [15.3, A.gracinha], [17.54, A.continua], [20.24, A.minutoDez], [21.46, A.menosDoze], [22.68, A.corredor2], [25.32, A.pagina], [33.42, A.segurou],
    [34.7, B.horaUm], [35.6, B.menosNoventa], [36.84, B.latido], [39.4, B.mentira], [41.54, B.perguntou], [43.12, B.horaSeis], [44.18, B.estala], [45.9, B.fuiEu], [46.64, B.folha], [48.46, B.arrebenta], [49.9, B.cai], [51.72, B.centimetros], [53.08, B.freio2], [54.3, B.mesmo], [56.12, B.predio], [58.58, B.manivela], [60.18, B.cachorro], [n, F.escolhe], [a, F.opA], [b, F.opB]],
  dor: [[13.95, 1], [18.9, 2], [20.4, 3], [22.0, 4], [24.2, 5], [34.8, 6], [38.15, 7], [40.5, 8], [43.3, 9], [46.0, 10]],
  horas: [[8.6, 'minuto1', .017, .017], [20.24, 'minuto10', .017, .17], [34.7, 'hora1', .017, .12], [43.12, 'hora6', .12, .5]],
  mostra: [[8.6, 13.92], [15.3, 18.52], [20.24, 21.46], [22.68, 25.32], [34.7, 35.6], [36.84, 44.18], [45.9, 46.64], [49.42, 49.9]], sombraHud: .2,
  borra: [[2.5, 2.94], [n, n + .18], [a, a + .14], [b, b + .14]], emendas: [18.52, 24.06, 34.12, 37.92, 49.42],
});

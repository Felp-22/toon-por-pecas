// O filme da roda: planos, relógio, dor e emendas. ?lang=reserva troca só o fim (o sino e o telefone).
import { montar } from '../enterrado-vivo-2d/montagem.js'; import { LING, ID } from '../enterrado-vivo-2d/palco.js';
import * as A from './planos_a.js'; import * as B from './planos_b.js';
const res = LING === 'reserva', m = res ? { n: 58.67, a: 60.87, b: 62.15, fim: ID.duracao, reserva: 1 } : { n: 58.72, a: 60.72, b: 62.08, fim: ID.duracao }, F = B.final(m);
montar({
  planos: [[0, A.trote], [.74, A.corda], [1.2, A.olhaCima], [1.46, A.escuro], [1.7, A.amassou], [2.42, A.esteCara], [3.36, A.juiz], [4.14, A.pulsoCorreia], [4.42, A.tornozeloCorreia], [4.68, A.rodaEntra], [5.44, A.arrepender], [6.22, A.relance], [6.78, A.confia], [7.92, A.minutoUm], [9.02, A.estalo], [10.4, A.madeira], [11.98, A.perna], [13.28, A.sorriso], [15.6, A.franca], [18.62, A.jean], [21.24, A.inocente], [25.5, A.horaUm], [26.46, A.vivo],
    [28.54, B.povoVai], [30.22, B.menosUm], [31.5, B.otempotodo], [33.44, B.escuta], [34.96, B.risco1], [35.66, B.todaVez], [37.84, B.risco2], [39.18, B.para], [40.56, B.risco3], [42.05, B.escreve], [43.72, B.horaSeis], [44.86, B.euMatei], [46.56, B.silencio], [48.04, B.folhas], [53.42, B.onze], [56.38, B.emBranco], [57.42, t => B.lentes(t, m.n)], [m.n, F.escolhe], [m.a, F.A], [m.b, F.B]],
  dor: [[9.68, 2], [12.4, 4], [12.66, 5], [14.6, 6], [25.6, 7], [34.26, 8], [36.44, 9], [43.9, 10]],
  horas: [[7.92, 'minuto1', .017, .017], [25.52, 'hora1', .017, .083], [43.74, 'hora6', .083, .5]],
  mostra: [[7.92, 15.6], [25.5, 31.5], [33.44, 34.96], [35.66, 37.84], [39.18, 40.56], [43.72, 46.56]], trinca: 43.96, sombraHud: .14,
  borra: [[.74, .82], [2.42, 2.54], [4.68, 5.0], [7.0, 7.3], [11.0, 11.1], [28.54, 28.62], [30.22, 30.44], [36.9, 37.1], [m.n, m.n + .18], [m.a, m.a + .14], [m.b, m.b + .14]], emendas: [11.0],
});

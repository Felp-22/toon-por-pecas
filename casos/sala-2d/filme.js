// O filme da sala silenciosa. ?lang=pt (o espelho ou o sino), lang=b (a roda ou o sino), lang=reserva (o sino ou o telefone): só o fim muda, a partir de 74,33 s.
import { montar } from '../enterrado-vivo-2d/montagem.js'; import { LING } from '../enterrado-vivo-2d/palco.js';
import * as A from './planos_a.js'; import * as B from './planos_b.js'; import { final } from './planos_fim.js';
const [oa, ob, tp] = { pt: ['espelho', 'sinoB', [74.4, 76.45, 77.86]], b: ['roda', 'sinoB', [74.4, 76.4, 77.74]], reserva: ['sinoA', 'telefone', [74.4, 76.38, 77.8]] }[LING], F = final(oa, ob, tp), [n, a, b] = tp;
montar({
  planos: [[0, A.some], [2.06, A.saiEle], [4.4, A.pega], [6.02, A.correias], [7.46, A.portaFecha], [9.84, A.nenhumSom], [11.72, A.arrepender], [12.56, A.relance], [13.2, A.confia], [14.15, A.minutoUm], [15.24, A.ri], [16.05, A.sossego], [18.86, A.alguemBate], [20.98, A.duasVezes], [22.2, A.bateDeVolta], [23.8, A.maisRapido],
    [25.78, B.horaUm], [26.8, B.mostra], [28.94, B.coracao], [30.76, B.existe], [36.8, B.naoIsso], [38.8, B.horaSeis], [39.96, B.ouve], [41.6, B.conhece], [44, B.lembranca], [45.86, B.parada], [49.76, B.diaDois], [50.76, B.assobia], [53.5, B.nada], [54.4, B.deNovo], [56.3, B.arranha], [58.98, B.chora], [60.2, B.ouveTambem], [63.56, B.confissao], [65.8, B.acrescenta], [67.64, B.nunca], [70.36, B.atrasDaPorta], [n, F.escolhe], [a, F.opA], [b, F.opB]],
  dor: [[20.4, 2], [24.9, 4], [25.95, 5], [29.05, 6], [38.95, 7], [40.7, 8], [48.98, 9], [59.05, 10]],
  horas: [[14.15, 'minuto1', .017, .017], [25.8, 'hora1', .017, .083], [38.82, 'hora6', .083, .5], [49.78, 'dia2', .5, .998]],
  mostra: [[14.15, 22.2], [23.8, 30.76], [36.8, 43.1], [45.86, 53.5], [54.4, 56.3], [58.98, 60.2], [65.8, 68.42]], trinca: 59.1, sombraHud: .3,
  borra: [[2.06, 2.16], [7.46, 7.56], [43.1, 43.2], [n, n + .18], [a, a + .14], [b, b + .14]], emendas: [6.62, 68.42, 69.34],
});

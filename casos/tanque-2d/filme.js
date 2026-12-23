// O filme do tanque: planos, relógio, dor e emendas. window.frame(t) vem da montagem comum.
import { montar } from '../enterrado-vivo-2d/montagem.js';
import * as A from './planos_a.js'; import * as B from './planos_b.js';
montar({
  planos: [[0, A.gancho], [2.64, A.esteCara], [3.6, A.correias], [5.54, A.desce], [7.44, A.arrepender], [8.3, A.relance], [8.88, A.confia], [9.92, A.minutoUm], [11.04, A.seis], [12.14, A.vidro], [14.16, A.piada], [16.48, A.ouve], [19.32, A.cachorro], [21.88, A.frontal], [24.28, A.revista], [29.8, A.latido],
    [31.94, B.minutoDez], [33.06, B.bate], [34.82, B.rachadura], [35.94, B.gota1], [38.1, B.gota2], [39.24, B.minutoQuinze], [40.34, B.joelhos], [42.42, B.contando], [44.2, B.conta12], [45.9, B.conta34], [48.6, B.conta5], [49.2, B.cadeFuro], [49.76, B.numeroSeis], [50.44, B.doLado], [53.22, B.corta], [53.9, B.pernas], [54.92, B.tiraIsso], [56.56, B.folhaEntra], [56.84, B.joguei], [58.12, B.escrito], [60.42, B.escolhe], [62.72, B.aRoda], [64.0, B.oEspelho]],
  dor: [[12.2, 1], [17.6, 2], [18.36, 3], [23.4, 4], [33.8, 5], [35.0, 6], [38.56, 7], [39.3, 8], [49.8, 9], [50.9, 10]],
  horas: [[9.92, 'minuto1', .017, .017], [31.96, 'minuto10', .017, .17], [39.26, 'minuto15', .17, .25]],
  mostra: [[9.92, 24.28], [31.94, 45.9], [49.76, 54.4], [54.92, 56.56], [56.84, 57.42]], trinca: 54.96, sombraHud: .12,
  especiais: [[2.54, 2.76, A.chicote]], borra: [[2.54, 2.76, 24], [2.98, 3.12], [9.2, 9.44], [49.2, 49.34], [60.42, 60.6], [62.72, 62.86], [64.0, 64.14]], emendas: [15.42, 57.42],
});

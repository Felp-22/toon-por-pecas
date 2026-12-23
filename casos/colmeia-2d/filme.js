// O filme da colmeia: planos, relógio, dor e emendas. window.frame(t) vem da montagem comum.
import { montar } from '../enterrado-vivo-2d/montagem.js';
import * as A from './planos_a.js'; import * as B from './planos_b.js';
montar({
  planos: [[0, A.gancho], [2.8, A.esteCara], [3.8, A.correias], [5.15, A.presoNaSala], [5.8, A.desce], [7.88, A.arrepender], [8.96, A.relance], [9.66, A.confia], [10.48, A.minutoUm], [11.48, A.melPinga], [13.6, A.piada], [16.32, A.minutoDez], [17.44, A.sentem], [19.36, A.para], [20.8, A.voceSolta], [22.06, A.elasNao],
    [23.12, B.revista], [28.62, B.calendario], [29.92, B.lembravam], [32.02, B.horaUm], [32.86, B.peito], [33.95, B.olham], [35.98, B.tentaRir], [37.65, B.ferroada], [39.02, B.doi], [39.82, B.horaDois], [40.78, B.queixo], [42.32, B.mentira], [44.96, B.boca], [46.8, B.lembra], [48.22, B.malAbre], [50.48, B.naoMexe], [52.88, B.solta], [54.46, B.recuam], [55.42, B.acaba], [57.52, B.folhaEntra], [59.36, B.euVi], [60.78, B.escrito], [63.68, B.escolhe], [65.82, B.oTanque], [67.18, B.oEspelho]],
  dor: [[11.9, 1], [16.7, 2], [18.86, 3], [19.62, 4], [22.52, 5], [32.4, 6], [35.04, 7], [39.04, 8], [42.72, 9], [51.18, 10]],
  horas: [[10.48, 'minuto1', .017, .017], [16.36, 'minuto10', .017, .17], [32.08, 'hora1', .17, 1], [39.88, 'hora2', 0, 1]],
  mostra: [[10.48, 23.12], [32.02, 45.62], [46.8, 50.48], [51.14, 57.52], [59.36, 60.78]], lembra: [47.5, 48.22, 16.2], trinca: 51.2, sombraHud: .1,
  especiais: [[2.7, 2.92, A.chicote]], borra: [[2.7, 2.92, 24], [3.12, 3.24], [6.66, 6.9], [9.98, 10.16], [18.5, 18.78], [63.68, 63.86], [65.82, 65.96], [67.18, 67.32]], emendas: [47.5, 51.14],
});

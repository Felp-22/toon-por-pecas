// Lista de planos, relógio e dor. O corpo é igual nos dois finais; só o fim muda.
import { montar } from '../enterrado-vivo-2d/montagem.js';
import * as A from './planos_a.js'; import * as B from './planos_b.js';
export const filme = (F, [t0, ta, tb]) => montar({
  planos: [[0, A.gancho], [3.04, A.esteCara], [4.0, A.correias], [5.98, A.espelho], [7.5, A.arrepender], [8.48, A.relance], [9.08, A.confia], [10.1, A.minutoUm], [11.2, A.sorri], [13.6, A.piscaPlano], [16.32, A.espera], [17.16, A.volta], [18.0, A.devagar], [20.22, A.revista], [22.62, A.encararam], [24.52, A.catorze], [26.78, A.vinteQuatro],
    [29.0, B.horaUm], [29.98, B.ouve], [30.58, B.coleira], [31.46, B.atras], [33.7, B.noEspelho], [36.08, B.assobia], [37.86, B.nada], [38.52, B.reflexoAssobia], [40.66, B.corre], [43.2, B.horaSeis], [44.28, B.desiste], [45.2, B.folha], [46.28, B.naoFui], [47.04, B.folha], [48.44, B.volta], [49.66, B.maosDele], [t0, F.escolhe], [ta, F.opA], [tb, F.opB]],
  dor: [[12.96, 1], [16.5, 2], [18.6, 4], [29.2, 5], [32.2, 6], [36.2, 7], [38.7, 8], [43.4, 10]],
  horas: [[10.1, 'minuto1', .017, .017], [29.02, 'hora1', .017, .3], [43.22, 'hora6', .3, .96]],
  mostra: [[10.1, 17.16], [18.0, 20.22], [29.0, 30.58], [31.46, 32.5], [36.08, 37.86], [38.52, 40.66], [43.2, 44.28]], sombraHud: .12,
  especiais: [[2.94, 3.16, A.chicote]], borra: [[2.94, 3.16, 16], [3.16, 3.3], [16.4, 16.52], [t0, t0 + .18], [ta, ta + .14], [tb, tb + .14]],
});

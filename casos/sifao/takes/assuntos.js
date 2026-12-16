/* Assunto de cada frase (o que a narração está nomeando), para nucleo/checar.mjs.
   [t0, t1, nome, ref, { min }]: ref é um objeto do mundo (função de M) ou um ponto; min = altura mínima na tela. */
export const ASSUNTOS = [
  [0.3, 3.9, 'poça no U', [0.06, 0.45, 0]],
  [5.4, 7.0, 'pia', (M) => M.pia.g, { min: 0.25 }],
  [8.2, 10.9, 'sifão da pia', [0.06, 0.47, 0]],
  [11.9, 15.3, 'pia esvaziando', [0.05, 0.62, 0]],
  [16.4, 21.3, 'fecho hídrico', [0.06, 0.46, 0]],
  [25.8, 28.7, 'esgoto na caixa', [3.9, -2.4, 0]],
  [31.9, 33.7, 'gás batendo na água', [0.11, 0.5, 0]],
  [34.7, 41.2, 'vaso', (M) => M.vaso.g, { min: 0.2 }],
  [43.8, 46.0, 'patente de 1775', (M) => M.vitrine.pg, { min: 0.15 }],
  [47.4, 49.5, 'cano em S', [-1.5, 0.64, 0]],
  [53.3, 54.6, 'calendário', (M) => M.cal.g, { min: 0.06 }],
  [55.5, 56.9, 'sifão secando', [0.06, 0.46, 0]],
  [59.4, 62.8, 'ralo', [2.4, -0.1, 0]],
  [64.1, 65.9, 'vaso', (M) => M.vaso.g, { min: 0.15 }],
  [70.5, 73.0, 'sifonagem', [0.1, 0.46, 0]],
  [75.6, 76.2, 'ventilação', (M) => M.vent.g, { min: 0.2 }],
  [77.0, 78.2, 'telhado', [3.6, 3.3, 0]],
  [79.8, 82.6, 'pressão igual', [0.06, 0.46, 0]],
  [87.0, 89.4, 'casa toda', [1.25, 0.25, 0]],
];

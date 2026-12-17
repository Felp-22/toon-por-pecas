/* Assunto de cada frase (o que a narração está nomeando), para nucleo/checar.mjs.
   [t0, t1, nome, ref, { min }]: ref é um objeto do mundo (função de M) ou um ponto; min = altura mínima na tela. */
import { PT, XS, XT } from './geo.js';
export const ASSUNTOS = [
  [0.3, 2.0, 'peso chiando', PT.peso],
  [3.5, 5.9, 'panela inteira', (M) => M.corpo.g, { min: 0.2 }],
  [9.3, 14.4, 'vapor acumulando', PT.vapor],
  [15.4, 20.9, 'água fervendo', PT.agua],
  [21.1, 22.7, 'feijão', PT.feijao],
  [25.0, 29.0, 'válvula de trabalho', PT.peso],
  [32.3, 35.9, 'peso balançando', PT.peso],
  [40.1, 41.2, 'furinho', PT.furo],
  [42.1, 44.5, 'espuma', [0, 0.13, 0]],
  [48.1, 53.6, 'válvula de segurança', PT.seg],
  [55.7, 56.5, 'furinho e pino', [0.03, 0.17, 0]],
  [57.9, 59.1, 'borracha', PT.borracha],
  [60.2, 64.7, 'janela', PT.janela],
  [66.7, 70.4, 'trava', [XT, 0.19, 0]],
  [71.2, 71.8, 'tampa', [-0.02, 0.19, 0]],
  [75.3, 75.9, 'fogo', PT.fogo],
  [79.5, 80.1, 'peso (resumo)', [0, 0.27, 0]],
  [80.2, 80.7, 'pino (resumo)', [XS, 0.255, 0]],
  [80.8, 81.1, 'borracha (resumo)', [0.12, 0.24, 0]],
  [81.6, 82.2, 'trava (resumo)', [XT, 0.25, 0]],
  [84.0, 85.5, 'feijão', PT.feijao],
];
export { XS };

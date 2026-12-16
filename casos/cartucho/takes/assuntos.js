/* Assunto de cada trecho da narração (quem a frase está nomeando), para nucleo/checar.mjs.
   [t0, t1, nome, ref, { min }]: ref é um objeto do mundo (função do mundo M) ou um ponto; min = altura mínima na tela. */
import { B_POS, C2_POS, RAIADO_POS } from './posicoes.js';
const [bx, by] = B_POS, cx = C2_POS[0];
export const ASSUNTOS = [
  [0.3, 4.5, 'cartucho', (M) => M.inteiro.g, { min: 0.12 }],
  [5.4, 7.1, 'ponta no paquímetro', [0.3, 2.4, 0]],
  [7.8, 12.3, 'estojo', (M) => M.inteiro.estojo, { min: 0.15 }],
  [12.6, 15.0, 'cartucho 9x19', (M) => M.inteiro.g, { min: 0.2 }],
  [15.6, 19.3, 'estojo em corte', (M) => M.corte.corpo, { min: 0.12 }],
  [19.8, 22.3, 'pólvora queimando', (M) => M.monte, { min: 0.03 }],
  [23.6, 28.4, 'fundo do estojo', [bx, by, 0]],
  [29.4, 33.0, 'percussor', [bx - 0.4, by, 0]],
  [34.2, 37.0, 'pólvora vira gás', (M) => M.corte.corpo, { min: 0.05 }],
  [38.0, 41.8, 'manômetro', (M) => M.mano.g, { min: 0.15 }],
  [44.0, 46.5, 'bala em voo', (M) => M.balaVoo, { min: 0.04 }],
  [47.2, 48.9, 'bola oval', (M) => M.bolaOval, { min: 0.15 }],
  [50.2, 52.2, 'cano raiado', [RAIADO_POS[0] + 5, by, 0]],
  [53.3, 56.1, 'bala girando', (M) => M.balaGiro, { min: 0.08 }],
  [57.2, 61.0, 'olhos', (M) => M.olhos.g, { min: 0.15 }],
  [62.2, 64.9, 'gás', [cx + 1.5, by, 0]],
  [65.9, 69.5, 'estojo', (M) => M.corte2.corpo, { min: 0.12 }],
  [70.5, 71.3, 'garrafa', (M) => M.garrafa.g, { min: 0.2 }],
  [72.6, 76.0, 'estojo', (M) => M.corte2.corpo, { min: 0.1 }],
  [77.6, 81.2, 'pistola', (M) => M.pist.g, { min: 0.3 }],
  [82.2, 89.0, 'ferrolho', (M) => M.pist.fer, { min: 0.1 }],
  [90.0, 92.7, 'estojo ejetado', (M) => M.pist.estojo, { min: 0.02 }],
  [93.8, 100.4, 'mola', (M) => M.pist.mola, { min: 0.03 }],
  [101.3, 102.5, 'mola de perto', (M) => M.pist.mola, { min: 0.05 }],
  [103.8, 106.6, 'pistola pronta', (M) => M.pist.g, { min: 0.3 }],
];

/* Papel Câmera do caso sifão: uma curva contínua para o vídeo inteiro (sem corte seco). Unidade: metro.
   Tecla = tempo, alvo, distância (a câmera fica um pouco à direita e acima, para mostrar a espessura dos cortes).
   Vídeo vertical, fov 40: altura vista = 0,73 x distância; largura = 0,41 x distância. Sem three.js (o Node lê). */
import { curvaSuave } from '../../../nucleo/curva.js';
export const FOV_PADRAO = 40;
const k = (t, a, d, dx = 0.12, dy = 0.16) => [t, [a[0] + dx * d, a[1] + dy * d, (a[2] || 0) + d], [a[0], a[1], a[2] || 0]];
const U = [0.06, 0.47];   /* o U da pia */
export const TECLAS_GLOBAIS = [
  k(0.0, U, 0.52, 0.06, 0.06),            // 1 close na poça do U, gás batendo
  k(2.6, U, 0.62, 0.08, 0.08),
  k(4.3, [0.05, 0.62], 1.4),              // 2 abre: a pia toda
  k(5.4, [0.05, 0.75], 2.0),
  k(7.0, [0.05, 0.75], 2.15),
  k(8.0, [0.12, 0.58], 1.45),             // 3 cano reto ✗ e a curva
  k(10.9, [0.08, 0.53], 1.1),
  k(11.8, [0.04, 0.72], 1.25),            // 4 a pia esvazia
  k(13.6, [0.07, 0.62], 1.15),
  k(15.4, [0.07, 0.50], 0.75),
  k(16.4, U, 0.58, 0.08, 0.1),            // 5 fecho hídrico, 5 cm
  k(21.3, [0.09, 0.46], 0.5, 0.1, 0.12),
  k(22.4, [0.35, 0.0], 1.6),              // 6 viagem até o esgoto
  k(24.0, [1.9, -0.7], 3.6),
  k(25.6, [3.95, -2.15], 1.9),
  k(29.4, [3.7, -1.98], 2.4),
  k(30.6, [1.6, 0.3], 6.2),               // 7 casa toda; o gás sobe e bate
  k(31.7, [0.12, 0.44], 1.05),
  k(33.7, U, 0.7),
  k(34.6, [1.5, 0.38], 1.7),              // 8 vaso
  k(37.2, [1.56, 0.26], 1.25),
  k(41.1, [1.56, 0.2], 1.05),
  k(42.0, [0.0, 0.9], 3.4),               // 9 viagem até a vitrine de 1775
  k(43.0, [-1.5, 1.4], 2.7),
  k(46.0, [-1.5, 1.35], 2.5),
  k(47.3, [-1.5, 0.66], 1.25),
  k(49.5, [-1.46, 0.6], 0.98),
  k(50.6, [-0.1, 0.72], 1.7),             // 10 volta à pia
  k(51.9, [0.25, 0.92], 2.1),
  k(53.2, [0.55, 1.1], 1.9),              // 11 calendário; evapora; seco; cheiro
  k(54.6, [0.6, 1.15], 1.7),
  k(55.4, [0.06, 0.52], 0.75),
  k(56.9, [0.06, 0.55], 0.85),
  k(58.1, [0.05, 0.78], 1.4),
  k(59.3, [2.38, 0.02], 1.25),            // 12 ralo: fede; jarra; barreira volta
  k(61.0, [2.38, 0.08], 1.2),
  k(62.9, [2.40, -0.04], 0.9),
  k(64.0, [1.62, 0.42], 1.6),             // 13 descarga, golpe, vácuo, sucção
  k(65.9, [1.68, 0.22], 1.8),
  k(67.4, [2.4, -0.45], 2.7),
  k(69.0, [1.0, -0.15], 2.5),
  k(70.4, [0.16, 0.42], 1.05),
  k(73.0, [0.12, 0.45], 0.9),
  k(74.0, [0.32, 0.65], 1.7),             // 14 ventilação se desenha e sobe ao telhado
  k(75.5, [1.0, 1.55], 3.7),
  k(76.9, [3.3, 2.85], 1.9),
  k(78.3, [3.4, 2.7], 2.1),
  k(79.6, [0.1, 0.5], 0.85),              // 15 ar dos dois lados, pressão igual
  k(82.6, [0.09, 0.48], 0.75),
  k(84.6, [1.3, 0.4], 4.4),               // 16 recua para a casa toda
  k(87.0, [1.3, 0.3], 6.6),
  k(91.0, [1.15, 0.15], 8.6),
];
export const SIGMA = 0.3;
const BASE = curvaSuave(TECLAS_GLOBAIS, { sigma: SIGMA, fovPadrao: FOV_PADRAO });
/* respiro: a câmera nunca para; balanço lento proporcional à distância */
export const CAMERA = (T) => { const c = BASE(T); const d = Math.hypot(c.p[0] - c.a[0], c.p[1] - c.a[1], c.p[2] - c.a[2]);
  return { ...c, d, p: [c.p[0] + 0.09 * d * Math.sin(1.1 * T), c.p[1] + 0.05 * d * Math.sin(0.8 * T + 1), c.p[2] + 0.05 * d * Math.sin(0.5 * T + 2)] }; };
CAMERA.inicio = BASE.inicio; CAMERA.fim = BASE.fim;
export function cameraEm(camera, T) {
  const c = CAMERA(T), { p, a, fov } = c;
  camera.position.set(p[0], p[1], p[2]); camera.lookAt(a[0], a[1], a[2]);
  if (Math.abs(camera.fov - fov) > 1e-3) { camera.fov = fov; camera.updateProjectionMatrix(); }
  return c;
}

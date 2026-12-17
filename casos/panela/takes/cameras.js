/* Papel Câmera do caso panela: uma curva contínua para o vídeo inteiro (sem corte seco). Unidade: metro.
   Tecla = tempo, alvo, distância (a câmera fica um pouco à direita e acima, para mostrar a espessura dos cortes e o topo da tampa).
   Vídeo vertical, fov 40: altura vista = 0,73 x distância; largura = 0,41 x distância. Sem three.js (o Node lê). */
import { curvaSuave } from '../../../nucleo/curva.js';
import { XS, XT } from './geo.js';
export const FOV_PADRAO = 40;
const k = (t, a, d, dx = 0.12, dy = 0.16) => [t, [a[0] + dx * d, a[1] + dy * d, (a[2] || 0) + d], [a[0], a[1], a[2] || 0]];
export const TECLAS_GLOBAIS = [
  k(0.0, [0, 0.2], 0.30, 0.1, 0.18),      // 1 o peso chiando; abre para a panela inteira, três anéis
  k(2.2, [0, 0.16], 0.48),
  k(4.4, [0, 0.12], 0.70),
  k(6.3, [0, 0.11], 0.78),                // 2 linha do corte, a frente sai
  k(8.0, [0, 0.105], 0.66),
  k(10.6, [0, 0.12], 0.50),               // 3 vapor acumula, pressão sobe
  k(13.6, [-0.01, 0.11], 0.46),
  k(16.2, [0, 0.06], 0.40),               // 4 117 °C, feijão
  k(19.8, [0.01, 0.05], 0.34),
  k(22.4, [0.01, 0.04], 0.30),
  k(24.4, [0, 0.195], 0.24),              // 5 válvula de trabalho: peso no furinho
  k(28.0, [0, 0.19], 0.22),
  k(30.4, [0, 0.2], 0.19),                // 6 levanta, balança, escapa
  k(33.6, [0.005, 0.205], 0.21),
  k(36.0, [0.02, 0.19], 0.27),
  k(38.6, [0, 0.17], 0.38),
  k(40.6, [0, 0.168], 0.26),              // 7 entope: espuma, cheia demais
  k(42.4, [0, 0.13], 0.34),
  k(44.4, [0.01, 0.12], 0.42),
  k(46.4, [0.04, 0.165], 0.36),           // 8 válvula de segurança: o pino sobe
  k(48.8, [XS, 0.185], 0.20),
  k(50.8, [XS, 0.19], 0.19),
  k(53.4, [XS + 0.01, 0.19], 0.24),
  k(55.4, [0.03, 0.165], 0.34),           // 9 as duas entopem; borracha sai pela janela
  k(57.8, [0.09, 0.16], 0.28),
  k(60.0, [0.13, 0.158], 0.19),
  k(62.4, [0.14, 0.158], 0.19),
  k(64.4, [0.15, 0.156], 0.26),
  k(66.0, [-0.05, 0.175], 0.30),          // 10 trava
  k(67.4, [XT, 0.185], 0.19),
  k(69.8, [XT, 0.18], 0.21),
  k(71.4, [-0.03, 0.18], 0.36),
  k(73.4, [0.03, 0.15], 0.50),            // 11 nunca force; fogo apaga; trava desce; abre
  k(75.2, [0, 0.03], 0.55),
  k(76.9, [0, 0.17], 0.45),
  k(77.6, [-0.03, 0.19], 0.42),
  k(78.6, [0, 0.2], 0.55),
  k(79.6, [0.0, 0.27], 0.34),             // 12 resumo: passa peça por peça (peso, pino, borracha, trava)
  k(80.3, [XS, 0.255], 0.32),
  k(81.0, [0.11, 0.24], 0.32),
  k(81.7, [XT, 0.25], 0.34),
  k(82.5, [0.0, 0.2], 0.66),             // quatro peças; almoço
  k(83.6, [0.01, 0.06], 0.36),
  k(84.8, [0.01, 0.05], 0.33),
  k(86.3, [0, 0.12], 0.6),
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

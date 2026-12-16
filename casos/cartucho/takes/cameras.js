/* Papel Câmera do caso cartucho: UMA curva contínua para o vídeo inteiro (a referência não tem corte seco; ela desliza
   de uma peça para a outra). Unidade: cm. Cada tecla é escrita como alvo + distância: o assunto da frase fica no meio
   do quadro e com o tamanho pedido em assuntos.js. Vista quase de frente, porque os cortes estão no plano z = 0.
   Troca de estação só entre frases, com pelo menos 0,8 s de viagem. */
import { curvaSuave } from '../../../nucleo/curva.js';
import { B_POS, RAIADO_POS, GIRO_POS, E_POS, C2_POS, F_POS, xVoo } from './posicoes.js';
export const FOV_PADRAO = 40;
/* tecla: tempo, alvo, distância, deslocamentos da câmera (fração da distância) */
const k = (t, a, d, dx = 0.12, dy = 0.16) => [t, [a[0] + dx * d, a[1] + dy * d, (a[2] || 0) + d], a];
const [bx, by] = B_POS, [fx, fy] = F_POS;
export const TECLAS_GLOBAIS = [
  k(0.0, [0.3, 0.9, 0], 12.5),                     // cartucho deitado: "isto não é uma bala"
  k(2.0, [0.6, 1.0, 0], 13.0),
  k(4.2, [0.0, 1.5, 0], 10.0),                  // fica em pé: "cartucho"
  k(5.0, [0.35, 2.3, 0], 6.4),                  // paquímetro na ponta
  k(7.1, [0.3, 2.3, 0], 6.0),
  k(8.0, [-0.3, 1.4, 0], 7.6),                  // régua: 19 mm
  k(11.2, [-0.3, 1.5, 0], 7.4),
  k(12.3, [0.0, 2.2, 0], 9.6),                  // bala sobe: o estojo
  k(15.0, [0.0, 1.7, 0], 9.0),                  // 9 x 19
  k(15.6, [0.2, 1.7, 0], 7.8),                  // corte: tubo vazio
  k(17.6, [0.2, 2.6, 0], 9.6),                  // pólvora cai
  k(19.3, [0.5, 1.6, 0], 9.0),
  k(20.0, [4.0, 2.0, 0.6], 11.5),               // explosão riscada e queima
  k(21.6, [4.2, 0.9, 0.6], 7.0),
  k(22.4, [4.2, 0.9, 0.6], 7.2),
  k(23.4, [bx + 0.3, by - 0.2, 0], 11.0),        // deitado no lugar do tiro, pavio riscado
  k(25.4, [bx + 0.2, by, 0], 8.0),
  k(26.4, [bx + 0.1, by - 0.2, 0], 5.2),        // espoleta destacada
  k(28.2, [bx + 0.1, by, 0], 6.0),
  k(29.2, [bx - 0.6, by, 0], 9.5),              // percussor bate
  k(32.8, [bx - 0.3, by, 0], 9.0),
  k(34.0, [bx + 1.6, by + 0.3, 0], 10.5),       // bloco do cano: pólvora vira gás
  k(36.9, [bx + 1.5, by + 0.3, 0], 9.8),
  k(37.9, [bx + 1.6, by + 2.6, 0], 17.0),       // manômetro: 2.340 bar
  k(41.6, [bx + 2.0, by + 2.4, 0], 16.0),
  k(42.6, [bx + 7.5, by + 1.0, 0], 18.0),       // tiro: a bala corre pelo cano
  k(43.7, [xVoo(43.7), by, 0], 9.0),            // voo rodopiando
  k(45.2, [xVoo(45.2), by + 0.4, 0], 9.0),
  k(45.9, [xVoo(45.9), by + 0.8, 0], 10.0),
  k(46.6, [xVoo(46.6) + 1.0, by + 2.0, 0], 13.0), // bola oval
  k(48.9, [xVoo(48.9) + 0.6, by + 2.0, 0], 13.0),
  k(50.0, [RAIADO_POS[0] + 4.0, by + 0.4, 0], 13.0), // cano raiado
  k(51.9, [RAIADO_POS[0] + 5.0, by + 0.4, 0], 12.0),
  k(52.9, [GIRO_POS[0] - 0.6, by, 0], 8.5),     // bala girando
  k(56.0, [GIRO_POS[0] - 0.4, by, 0], 8.0),
  k(57.0, [E_POS[0] + 1.0, by + 3.6, 0], 21.0), // olhos, cano comprido
  k(60.9, [E_POS[0] + 1.0, by + 3.8, 0], 20.0),
  k(62.0, [C2_POS[0] + 1.2, by + 1.6, 0], 15.0), // gás para todo lado
  k(64.8, [C2_POS[0] + 0.9, by + 1.2, 0], 14.0),
  k(65.8, [C2_POS[0] + 0.9, by, 0], 6.8),       // o estojo
  k(69.4, [C2_POS[0] + 0.9, by, 0], 6.2),       // incha e veda
  k(70.3, [C2_POS[0] + 4.0, by + 0.5, 1.5], 18.0), // garrafa com rolha
  k(71.4, [C2_POS[0] + 4.0, by + 0.5, 1.5], 17.5),
  k(72.4, [C2_POS[0] + 0.6, by, 0], 7.5),       // pressão cai, encolhe
  k(76.2, [C2_POS[0] - 0.2, by, 0], 8.0),       // sai deslizando
  k(77.4, [fx + 1.5, fy - 2.0, 0], 30.0),       // pistola: estojo preso lá dentro
  k(80.9, [fx + 1.0, fy - 1.0, 0], 26.0),
  k(82.0, [fx + 1.5, fy - 0.5, 0], 25.0),       // ferrolho e cano para trás
  k(85.2, [fx + 1.0, fy - 0.5, 0], 24.0),
  k(86.2, [fx + 0.5, fy - 1.0, 0], 23.0),       // cano desce e destrava
  k(89.0, [fx + 0.5, fy - 1.0, 0], 24.0),
  k(90.0, [fx + 3.0, fy - 5.0, 0], 28.0),       // extrator e ejetor
  k(91.3, [fx + 4.0, fy - 9.5, 0], 34.0),
  k(92.7, [fx + 4.5, fy - 9.5, 0], 34.0),
  k(93.6, [fx + 1.5, fy - 3.0, 0], 28.0),       // mola empurra e carrega
  k(100.4, [fx + 2.0, fy - 2.5, 0], 27.0),
  k(101.2, [fx + 6.0, fy - 1.4, 0], 13.0),      // mola recuperadora
  k(102.6, [fx + 6.0, fy - 1.4, 0], 12.5),
  k(103.6, [fx + 1.5, fy - 4.0, 0], 34.0),      // pronta de novo
  k(107.9, [fx + 1.5, fy - 4.0, 0], 36.0),
];

export const SIGMA = 0.3;
const BASE = curvaSuave(TECLAS_GLOBAIS, { sigma: SIGMA, fovPadrao: FOV_PADRAO });
/* respiro: a câmera nunca fica parada (a referência não tem tela parada acima de 1,8 s); balanço lento, proporcional à distância */
export const CAMERA = (T) => { const c = BASE(T); const d = Math.hypot(c.p[0] - c.a[0], c.p[1] - c.a[1], c.p[2] - c.a[2]);
  return { ...c, p: [c.p[0] + 0.07 * d * Math.sin(0.9 * T), c.p[1] + 0.04 * d * Math.sin(0.7 * T + 1), c.p[2] + 0.05 * d * Math.sin(0.5 * T + 2)] }; };
CAMERA.inicio = BASE.inicio; CAMERA.fim = BASE.fim;
export function cameraEm(camera, T) {
  const { p, a, fov } = CAMERA(T);
  camera.position.set(p[0], p[1], p[2]); camera.lookAt(a[0], a[1], a[2]);
  if (Math.abs(camera.fov - fov) > 1e-3) { camera.fov = fov; camera.updateProjectionMatrix(); }
  return { p, a };
}

/* Teclas de câmera do take 28 do caso mina-diamante (papel Câmera). [tempo, posição, alvo]; FOV [inicial, final].
   Sala da máquina (ambienteSalaMaquina): linha de queda em x = 0, z = 1,3; feixe em y = 1,95; faixa listrada de 1,62 a 1,88.
   Ficha: na altura da boca da calha, olhando reto; desce devagar e avança até a altura do feixe (feixe de ~62% para ~47%), seguindo o diamante, e para.
   Desvio conhecido: a caixa detectora (x >= 1,36) fica fora do quadro no fim; trazê-la para a borda direita tiraria o diamante do centro. */
export const DURACAO = 2.017;
export const FOV = [50, 50];
export const TECLAS = [
  [0.0, [0.9, 2.5, 4.4], [-0.3, 2.4, 1.3]],
  [0.5, [0.8, 2.35, 4.2], [-0.2, 2.2, 1.3]],
  [0.8, [0.72, 2.2, 4.05], [-0.1, 2.05, 1.3]],
  [1.3, [0.62, 2.02, 3.9], [0.03, 1.9, 1.3]],
  [2.017, [0.6, 1.97, 3.85], [0.15, 1.86, 1.3]],
];

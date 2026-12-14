/* Teclas de câmera do take 26 do caso mina-diamante (papel Câmera). [tempo, posição, alvo]; FOV [inicial, final].
   Esteira com redoma (ambienteEsteiraRedoma): ladrão em (0; 0; -0,9) de frente para +z (t26.js); redoma desce até cobrir x de -1,74 a 1,74 e z de -1,84 a 0,84.
   Ficha: alta, à esquerda, olhando ao longo da esteira; de 0,5 s avança e desce, passando pela quina da redoma (fora dela) até ficar de frente para o ladrão, atrás do vidro, na altura do peito. */
export const DURACAO = 2.15;
export const FOV = [50, 50];
export const TECLAS = [
  [0.0, [-4.2, 2.6, 3.4], [0.2, 1.2, -0.6]],
  [0.5, [-4.0, 2.5, 3.3], [0.2, 1.22, -0.65]],
  [0.9, [-2.7, 2.05, 2.75], [0.1, 1.35, -0.8]],
  [1.3, [-1.45, 1.78, 2.3], [0.05, 1.45, -0.9]],
  [1.7, [-0.35, 1.62, 2.25], [0.0, 1.55, -0.95]],
  [2.15, [0.0, 1.58, 2.1], [0.0, 1.6, -1.0]],
];

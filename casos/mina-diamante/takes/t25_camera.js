/* Teclas de câmera do take 25 do caso mina-diamante (papel Câmera). [tempo, posição, alvo]; FOV [inicial, final].
   Cerca com fios: ladrão na marca ladrao de frente para -z (para a cerca), solta o pombo.
   Ficha: atrás dele, na altura dos ombros, a ~3 m (do capacete à cintura); sobe e inclina para cima seguindo o pombo; o ladrão sai por baixo.
   Desvio conhecido: o morro do ambiente é mais alto que o da referência; no fim o trilho da cerca fica perto de 65% (ficha: 58%). */
export const DURACAO = 1.017;
export const FOV = [50, 50];
export const TECLAS = [
  [0.0, [0.2, 2.1, 4.6], [0.0, 2.05, -0.1]],
  [0.2, [0.22, 2.2, 4.55], [0.0, 2.25, -0.15]],
  [0.4, [0.25, 2.4, 4.5], [0.0, 2.55, -0.2]],
  [0.7, [0.27, 2.6, 4.42], [0.0, 3.0, -0.3]],
  [1.017, [0.3, 2.75, 4.35], [0.0, 3.4, -0.4]],
];

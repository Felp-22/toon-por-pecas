/* Teclas de câmera do take 24 do caso mina-diamante (papel Câmera). [tempo, posição, alvo]; FOV [inicial, final].
   Cerca com fios: ladrão na marca ladrao de frente para +z, pombo na mão +x dele.
   Ficha: close à frente e à direita dele (-x, +z), a menos de 1 m, olhando as mãos (pombo no centro); escritório atrás da cerca no topo; desce um pouco em 0,8 s.
   A marca camT24 do ambiente ficava do lado +x (esquerda dele); a ficha pede a direita dele. */
export const DURACAO = 1.617;
export const FOV = [48, 48];
export const TECLAS = [
  [0.0, [-0.1, 1.6, 2.85], [0.3, 1.35, 1.95]],
  [0.3, [-0.1, 1.59, 2.85], [0.3, 1.34, 1.95]],
  [0.8, [-0.11, 1.52, 2.86], [0.3, 1.27, 1.95]],
  [1.2, [-0.11, 1.51, 2.86], [0.3, 1.26, 1.95]],
  [1.617, [-0.11, 1.51, 2.86], [0.3, 1.26, 1.95]],
];

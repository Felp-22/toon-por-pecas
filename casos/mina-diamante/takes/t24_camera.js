/* Teclas de câmera do take 24 do caso mina-diamante (papel Câmera). [tempo, posição, alvo]; FOV [inicial, final].
   Cerca com fios: ladrão na marca ladrao de frente para +z, pombo na mão +x dele.
   Ficha: close à frente e à direita dele (-x, +z), a menos de 1 m, olhando as mãos (pombo no centro); escritório atrás da cerca no topo; desce um pouco em 0,8 s.
   A marca camT24 do ambiente ficava do lado +x (esquerda dele); a ficha pede a direita dele. */
export const DURACAO = 1.617;
export const FOV = [48, 48];
export const TECLAS = [
  [0.0, [-0.1, 1.5, 2.75], [0.3, 1.16, 1.9]],
  [0.3, [-0.1, 1.49, 2.75], [0.3, 1.15, 1.9]],
  [0.8, [-0.11, 1.42, 2.76], [0.3, 1.08, 1.9]],
  [1.2, [-0.11, 1.41, 2.76], [0.3, 1.07, 1.9]],
  [1.617, [-0.11, 1.41, 2.76], [0.3, 1.07, 1.9]],
];

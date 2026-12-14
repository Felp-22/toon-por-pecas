/* Teclas de câmera do take 24 do caso mina-diamante (papel Câmera). [tempo, posição, alvo]; FOV [inicial, final].
   Cerca com fios: ladrão na marca ladrao de frente para +z, pombo na mão +x dele.
   Ficha: close à frente e à direita dele (-x, +z), a ~1,7 m (a ficha diz menos de 1 m; mais perto o pombo, que fica na altura do rosto, estoura o quadro), olhando as mãos e o pombo (pombo pousado na luva H a ~1,75 m de altura, no centro); escritório atrás da cerca no topo; desce um pouco em 0,8 s.
   A marca camT24 do ambiente ficava do lado +x (esquerda dele); a ficha pede a direita dele. */
export const DURACAO = 1.617;
export const FOV = [48, 48];
export const TECLAS = [
  [0.0, [-0.5, 1.85, 3.5], [0.12, 1.58, 1.87]],
  [0.3, [-0.5, 1.84, 3.5], [0.12, 1.57, 1.87]],
  [0.8, [-0.51, 1.77, 3.51], [0.12, 1.5, 1.87]],
  [1.2, [-0.51, 1.76, 3.51], [0.12, 1.49, 1.87]],
  [1.617, [-0.51, 1.76, 3.51], [0.12, 1.49, 1.87]],
];

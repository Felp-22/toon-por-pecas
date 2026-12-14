/* Teclas de câmera do take 11 do caso mina-diamante (papel Câmera). [tempo, posição, alvo]; FOV [inicial, final].
   Vestiário (ambienteVestiario): ladrão sentado no bancoDir em (1,9; 0; 1,18), de frente para os armários (-z), página t11.js.
   Ficha: começa atrás e à direita dele (+x, +z), três-quartos de costas, olhando um pouco para baixo, armários ao fundo; avança e orbita para o lado direito dele; termina perto, de lado, com o rosto (virado para a câmera de 1,2 s em diante) no terço de cima à direita e o capacete cortado no topo. */
export const DURACAO = 1.834;
export const FOV = [42, 42];
export const TECLAS = [
  [0.0, [2.9, 1.55, 2.94], [2.24, 1.3, 1.73]],
  [0.8, [3.0, 1.56, 2.55], [2.15, 1.32, 1.45]],
  [1.4, [3.0, 1.58, 2.05], [2.0, 1.3, 1.2]],
  [1.834, [2.92, 1.6, 1.75], [1.95, 1.27, 1.12]],
];

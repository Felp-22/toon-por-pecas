/* Teclas de câmera do take 8 do caso mina-diamante (papel Câmera). [tempo, posição, alvo]; FOV [inicial, final].
   Tela cheia do monitor de raio-X (gráfico plano, sem cena 3D). Convenção para a página: a tela é um plano em z = 0, centrado na origem, com 1 de altura (y de -0,5 a 0,5) e 0,5625 de largura; a câmera olha para -z.
   Com FOV 40, a câmera a z = 1,3737 enquadra a tela inteira (zoom 1). Ficha: fixo até 1,6 s; depois aproxima devagar mantendo o esqueleto do ladrão no centro (centro do zoom em y = -0,06, a ~56% do topo); zoom 1,65 em 3,9 s.
   Cantoneiras e 'X-RAY'/'GATE 2' ficam fixos (desenhados por cima, sem zoom). Se a página desenhar a tela em canvas 2D, o zoom em cada instante é 1,3737 / z da câmera e o centro é (x, y) da câmera. */
export const DURACAO = 4.0;
export const FOV = [40, 40];
export const TECLAS = [
  [0.0, [0, 0, 1.3737], [0, 0, 0]],
  [1.6, [0, 0, 1.3737], [0, 0, 0]],
  [2.4, [0, -0.025, 1.099], [0, -0.025, 0]],
  [3.2, [0, -0.045, 0.9282], [0, -0.045, 0]],
  [3.9, [0, -0.06, 0.8326], [0, -0.06, 0]],
  [4.0, [0, -0.06, 0.8276], [0, -0.06, 0]],
];

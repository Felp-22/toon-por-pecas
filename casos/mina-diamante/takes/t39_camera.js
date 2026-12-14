/* Teclas de câmera do take 39 do caso mina-diamante (papel Câmera). [tempo, posição, alvo]; FOV [inicial, final].
Cava por dentro (ambienteCava): ladrão sentado no degrau 1 (y = -3) na marca ladraoDegrau40 (-1,5; -3; 32,88), de
   frente para -x, a mesma pose do começo do take 40 (a ficha não dá outro lugar).
   Ficha: close de frente, na altura do rosto, olhando reto; rosto no terço de baixo, céu laranja vazio na metade de
   cima; empurrão muito lento. Morro / borda do chão da ficha: 57 / 63 % (0 s), 58 / 64 (0,6), 59 / 66 % (1,2). A
   câmera fica 2,4 m à frente do rosto, na altura dele, e olha uns 12 graus para cima: o rosto fica embaixo e o céu
   em cima, como na referência. */
export const DURACAO = 1.267;
export const FOV = [40, 40];
export const TECLAS = [
  [0, [-3.9, -1.9, 32.88], [10.0, 1.13, 32.88]],
  [0.6, [-3.8, -1.9, 32.88], [10.0, 1.1, 32.88]],
  [1.267, [-3.7, -1.92, 32.88], [10.0, 1.05, 32.88]],
];

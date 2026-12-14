/* Teclas de câmera do take 39 do caso mina-diamante (papel Câmera). [tempo, posição, alvo]; FOV [inicial, final].
Cava por dentro (ambienteCava): ladrão sentado no degrau 1 (y = -3) na marca ladraoDegrau40 (-1,5; -3; 32,88), de
   frente para -x, a mesma pose do começo do take 40 (a ficha não dá outro lugar).
   Ficha: close de frente, na altura do rosto, olhando reto; rosto no terço de baixo, céu laranja vazio na metade de
   cima; empurrão muito lento. Morro / borda do chão da ficha: 57 / 63 % (0 s), 58 / 64 (0,6), 59 / 66 % (1,2). A
   câmera olha um pouco para cima (~10 graus) para a parede do degrau 0 e a borda da cava ficarem abaixo do meio. */
export const DURACAO = 1.267;
export const FOV = [40, 40];
export const TECLAS = [
  [0, [-2.55, -1.85, 32.9], [10.0, 0.35, 32.9]],
  [0.6, [-2.5, -1.85, 32.9], [10.0, 0.33, 32.9]],
  [1.267, [-2.42, -1.87, 32.9], [10.0, 0.3, 32.9]],
];

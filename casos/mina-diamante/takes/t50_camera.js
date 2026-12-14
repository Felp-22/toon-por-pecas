/* Teclas de câmera do take 50 do caso mina-diamante (papel Câmera). [tempo, posição, alvo]; FOV [inicial, final].
   Sala de compra (ambienteSalaCompra): ladrão disfarçado sentado na marca ladraoSentado (0,57; 0; -1,22); guarda de pé
   atrás dele à esquerda (marca guardaEmPe, (-0,18; 0; -1,67)).
   Ficha: mesmo eixo do take 45, do lado de cá, um pouco acima do tampo, de frente para o ladrão; empurrão lento até a
   mesa sair por baixo. Borda da mesa da ficha: 87 % (0 s), 92 (0,9), quase fora (1,4), fora (1,8). A câmera fica à
   direita do eixo do take 45 (x = 1,3) para o guarda aparecer separado, à esquerda (do quepe à cintura). */
export const DURACAO = 2.3;
export const FOV = [36, 32];
export const TECLAS = [
  [0.0, [1.3, 1.45, 2.949], [0.425, 1.318, -1.165]],
  [0.9, [1.32, 1.45, 2.581], [0.392, 1.354, -1.139]],
  [1.4, [1.331, 1.45, 2.379], [0.374, 1.373, -1.125]],
  [1.8, [1.34, 1.45, 2.213], [0.359, 1.389, -1.114]],
  [2.3, [1.35, 1.45, 2.029], [0.342, 1.407, -1.101]],
];

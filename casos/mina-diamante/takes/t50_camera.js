/* Teclas de câmera do take 50 do caso mina-diamante (papel Câmera). [tempo, posição, alvo]; FOV [inicial, final].
   Sala de compra (ambienteSalaCompra): ladrão disfarçado sentado na marca ladraoSentado (0,57; 0; -1,22); guarda de pé
   atrás dele à esquerda (marca guardaEmPe, (-0,18; 0; -1,67)).
   Ficha: mesmo eixo do take 45, do lado de cá, um pouco acima do tampo, de frente para o ladrão; empurrão lento até a
   mesa sair por baixo. Borda da mesa da ficha: 87 % (0 s), 92 (0,9), quase fora (1,4), fora (1,8). A câmera fica à
   direita do eixo do take 45 (x = 1,3) para o guarda aparecer separado, à esquerda (do quepe à cintura). */
export const DURACAO = 2.3;
export const FOV = [36, 32];
export const TECLAS = [
  [0, [1.25, 1.4, 2.5], [0.4, 1.28, -1.16]],
  [0.9, [1.23, 1.38, 2.0], [0.38, 1.36, -1.15]],
  [1.4, [1.22, 1.37, 1.7], [0.42, 1.42, -1.14]],
  [1.8, [1.21, 1.36, 1.5], [0.46, 1.46, -1.13]],
  [2.3, [1.2, 1.35, 1.3], [0.5, 1.5, -1.12]],
];

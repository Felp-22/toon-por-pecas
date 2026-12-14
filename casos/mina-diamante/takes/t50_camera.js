/* Teclas de câmera do take 50 do caso mina-diamante (papel Câmera). [tempo, posição, alvo]; FOV [inicial, final].
Sala de compra (ambienteSalaCompra): ladrão disfarçado sentado na marca ladraoSentado (0,57; 0; -1,22); guarda de pé
   atrás dele à esquerda (marca guardaEmPe, (-0,18; 0; -1,67)).
   Ficha: mesmo eixo do take 45, do lado de cá, um pouco acima do tampo, de frente para o ladrão; empurrão lento até a
   mesa sair por baixo. Borda da mesa da ficha: 87 % (0 s), 92 (0,9), quase fora (1,4), fora (1,8). A câmera fica um
   pouco à direita do eixo do take 45 para o guarda aparecer inteiro à esquerda (do quepe à cintura). */
export const DURACAO = 2.3;
export const FOV = [36, 32];
export const TECLAS = [
  [0, [1.3, 1.3, 2.3], [0.47, 1.5, -1.19]],
  [0.9, [1.35, 1.3, 1.95], [0.46, 1.53, -1.18]],
  [1.4, [1.4, 1.3, 1.7], [0.45, 1.55, -1.18]],
  [1.8, [1.43, 1.3, 1.55], [0.445, 1.57, -1.17]],
  [2.3, [1.45, 1.3, 1.45], [0.44, 1.58, -1.17]],
];

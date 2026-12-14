/* Teclas de câmera do take 45 do caso mina-diamante (papel Câmera). [tempo, posição, alvo]; FOV [inicial, final].
   Sala de compra (ambienteSalaCompra): ladrão disfarçado sentado na marca ladraoSentado (0,57; 0; -1,22), de frente
   para +z; guarda de pé atrás dele à esquerda (marca guardaEmPe, (-0,18; 0; -1,67)); suporte vazio em (0,61; 0,76; -0,02).
   Ficha: do lado de cá da mesa, um pouco acima do tampo, de frente para o ladrão; empurrão lento. Borda de trás da
   mesa da ficha: 77 % (0 s), 79 (0,5), 83 (1,0), 86 (1,4), 92 % (2,1). */
export const DURACAO = 2.15;
export const FOV = [37, 37];
export const TECLAS = [
  [0.0, [0.035, 1.45, 3.29], [0.447, 1.228, -1.193]],
  [0.5, [0.178, 1.45, 2.949], [0.446, 1.209, -1.191]],
  [1.0, [0.356, 1.45, 2.523], [0.445, 1.185, -1.189]],
  [1.4, [0.499, 1.45, 2.182], [0.444, 1.166, -1.187]],
  [2.15, [0.749, 1.45, 1.585], [0.442, 1.133, -1.184]],
];

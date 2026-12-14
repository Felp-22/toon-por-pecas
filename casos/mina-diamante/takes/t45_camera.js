/* Teclas de câmera do take 45 do caso mina-diamante (papel Câmera). [tempo, posição, alvo]; FOV [inicial, final].
Sala de compra (ambienteSalaCompra): ladrão disfarçado sentado na marca ladraoSentado (0,57; 0; -1,22), de frente
   para +z; guarda de pé atrás dele à esquerda (marca guardaEmPe, (-0,18; 0; -1,67)); suporte vazio em (0,61; 0,76; -0,02).
   Ficha: do lado de cá da mesa, um pouco acima do tampo, de frente para o ladrão; empurrão lento. Borda de trás da
   mesa da ficha: 77 % (0 s), 79 (0,5), 83 (1,0), 86 (1,4), 92 % (2,1). */
export const DURACAO = 2.15;
export const FOV = [37, 37];
export const TECLAS = [
  [0, [0.71, 1.3, 2.76], [0.46, 1.44, -1.19]],
  [0.5, [0.74, 1.3, 2.5], [0.46, 1.44, -1.19]],
  [1.0, [0.79, 1.3, 2.1], [0.455, 1.435, -1.19]],
  [1.4, [0.84, 1.3, 1.75], [0.455, 1.43, -1.19]],
  [2.15, [0.91, 1.3, 1.36], [0.45, 1.42, -1.19]],
];

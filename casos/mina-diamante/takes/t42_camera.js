/* Teclas de câmera do take 42 do caso mina-diamante (papel Câmera). [tempo, posição, alvo]; FOV [inicial, final].
Sala de compra (ambienteSalaCompra): mesa curva com o meio em (0; 0; 0), borda de cá em z ~ 0,65 e de lá em
   z ~ -0,67; comprador idoso sentado de costas na marca compradorIdoso (-1,16; 0; 1,13); comprador de chapéu-coco do
   outro lado em (0,57; 0; -1,22); luminária em (-0,39; 0,76; -0,1); suporte com diamante em (-0,68; 0,76; -0,48).
   Ficha: na altura da cabeça de quem está sentado, do lado de cá, olhando por cima da mesa; desliza para a esquerda,
   paralela à mesa (o perto escorrega mais rápido): o idoso entra pela esquerda em 1,0 s, fica no centro em 1,5 s e
   sai pela direita no fim. Borda de trás da mesa da ficha: 54 % (0 e 0,5 s), 53 (1,0), 56 (1,5), 53 % (2,2).
   A câmera fica 0,9 m atrás do idoso, a 1,75 m de altura (a cabeça dele passa a ~66 %), e o alvo anda só 0,3 m
   para cada 1 m da câmera: o longe (chapéu-coco, cortado na borda direita) escorrega pouco. A marca camT42 (2,25 m
   de altura) deixava o idoso fora do quadro por baixo. */
export const DURACAO = 2.233;
export const FOV = [55, 55];
export const TECLAS = [
  [0, [-0.476, 1.75, 2.0], [-0.342, 0.889, -1.252]],
  [1.0, [-1.026, 1.75, 2.0], [-0.507, 0.889, -1.252]],
  [1.5, [-1.301, 1.75, 2.0], [-0.59, 0.889, -1.252]],
  [2.233, [-1.704, 1.75, 2.0], [-0.71, 0.889, -1.252]],
];

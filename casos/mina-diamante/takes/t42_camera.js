/* Teclas de câmera do take 42 do caso mina-diamante (papel Câmera). [tempo, posição, alvo]; FOV [inicial, final].
Sala de compra (ambienteSalaCompra): mesa curva com o meio em (0; 0; 0), borda de cá em z ~ 0,65 e de lá em
   z ~ -0,65; comprador idoso sentado de costas na marca compradorIdoso (-2,11; 0; 0,97); comprador de chapéu-coco do
   outro lado em (2,78; 0; -1,68); luminária em (-0,54; 0,76; -0,08); suporte com diamante em (-1,22; 0,76; -0,35).
   Ficha: na altura da cabeça de quem está sentado, do lado de cá, olhando por cima da mesa; desliza para a esquerda,
   paralela à mesa (o perto escorrega mais rápido): o idoso entra pela esquerda em 1,0 s, fica no centro em 1,5 s e
   sai pela direita no fim. Borda de trás da mesa da ficha: 54 % (0 e 0,5 s), 53 (1,0), 56 (1,5), 53 % (2,2).
   A câmera olha na diagonal (para +x) para o comprador de chapéu-coco caber na borda direita: a mesa do ambiente é
   mais comprida que a da referência. */
export const DURACAO = 2.233;
export const FOV = [60, 60];
export const TECLAS = [
  [0, [-2.15, 1.75, 3.0], [0.72, 1.05, -1.17]],
  [1.0, [-2.75, 1.75, 3.0], [0.12, 1.05, -1.17]],
  [1.5, [-3.45, 1.75, 3.0], [-0.58, 1.05, -1.17]],
  [2.233, [-4.5, 1.75, 3.0], [-1.63, 1.05, -1.17]],
];

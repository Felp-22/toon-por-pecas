/* Teclas de câmera do take 29 do caso mina-diamante (papel Câmera). [tempo, posição, alvo]; FOV [inicial, final].
   Sala da máquina (ambienteSalaMaquina): parede em z = 0 com a faixa listrada em y = 1,75; linha de queda em x = 0
   (z = 1,3), caixa detectora em x = 1,9, bocais em x = -1,1, caçamba embaixo; calha inclinada de x = 0,9 a 3,8 até a
   caixa azul em (3,85; 0; 1,35).
   Ficha: começa aberta, na altura da caixa detectora, olhando reto para a queda (detector à direita, bocais na borda
   esquerda, caçamba embaixo); panorâmica rápida para a direita e para baixo (0,2 a 0,7 s) até a calha e a caixa azul;
   depois quase parada, aproximando devagar. Faixa listrada da ficha: 40 % (0 s), 38 (0,2), 32 (0,4), 20 (0,7),
   16 (1,2), 11 % (2,1). Distância maior que os 3 m da ficha: bocais e detector ficam 2,5 m afastados no ambiente e
   só cabem juntos no quadro vertical a uns 5 m. */
export const DURACAO = 2.133;
export const FOV = [54, 51];
export const TECLAS = [
  [0, [2.2, 1.6, 6.7], [0.55, 1.5, 1.3]],
  [0.2, [2.25, 1.6, 6.5], [0.95, 1.42, 1.3]],
  [0.4, [2.9, 1.85, 5.3], [2.9, 0.9, 1.3]],
  [0.7, [3.4, 1.9, 4.8], [3.1, 0.68, 1.3]],
  [1.2, [2.91, 1.27, 4.24], [3.71, 0.63, 1.24]],
  [2.133, [3.77, 1.14, 3.76], [3.82, 0.66, 1.29]],
];

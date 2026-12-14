/* Teclas de câmera do take 46 do caso mina-diamante (papel Câmera). [tempo, posição, alvo]; FOV [inicial, final].
Sala de compra (ambienteSalaCompra): suporte de diamante na frente do ladrão em (0,61; 0,76; -0,02); ladrão sentado
   atrás dele na marca ladraoSentado (0,57; 0; -1,22); borda de trás da mesa em z ~ -0,65.
   Ficha: do outro lado da mesa (lado de cá), alta, olhando para baixo para o tampo e o suporte; parada. Borda de trás
   da mesa da ficha: 42 % (0 s), 43 (0,4), 44 (0,8), 46 % (1,1). Para a borda ficar a 13 % do suporte (42 × 55 %), o
   olhar desce menos (~14 graus) que os 45 da ficha. */
export const DURACAO = 1.417;
export const FOV = [40, 40];
export const TECLAS = [
  [0, [0.612, 1.125, 1.168], [0.612, 0.829, -0.067]],
  [0.4, [0.612, 1.126, 1.164], [0.612, 0.826, -0.067]],
  [0.8, [0.612, 1.127, 1.16], [0.612, 0.822, -0.067]],
  [1.417, [0.612, 1.13, 1.15], [0.612, 0.815, -0.067]],
];

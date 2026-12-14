/* Teclas de câmera do take 46 do caso mina-diamante (papel Câmera). [tempo, posição, alvo]; FOV [inicial, final].
   Sala de compra (ambienteSalaCompra): suporte de diamante na frente do ladrão, na borda de lá do tampo, onde a
   Atuação o põe (moverSuporte, SUPORTE_FL = 1): (0,61; 0,76; -0,67); ladrão sentado
   atrás dele na marca ladraoSentado (0,57; 0; -1,22); borda de trás da mesa em z ~ -0,65.
   Ficha: do outro lado da mesa (lado de cá), alta, olhando para baixo para o tampo e o suporte; parada. Borda de trás
   da mesa da ficha: 42 % (0 s), 43 (0,4), 44 (0,8), 46 % (1,1). Olhar a 45 graus para baixo, a 1,3 m do suporte, com
   o suporte a 60 %: como o suporte fica a 10 cm da borda de lá, a borda sai a ~53 % (não 42). */
export const DURACAO = 1.417;
export const FOV = [40, 40];
export const TECLAS = [
  [0, [0.607, 1.719, 0.247], [0.607, 0.857, -0.75]],
  [0.4, [0.607, 1.72, 0.245], [0.607, 0.855, -0.75]],
  [0.8, [0.607, 1.722, 0.243], [0.607, 0.853, -0.75]],
  [1.417, [0.607, 1.725, 0.24], [0.607, 0.85, -0.75]],
];

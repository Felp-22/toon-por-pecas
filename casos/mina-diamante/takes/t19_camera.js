/* Teclas de câmera do take 19 do caso mina-diamante (papel Câmera). [tempo, posição, alvo]; FOV [inicial, final].
   Saída de veículos (ambienteSaidaVeiculos): guarda entra pela direita e para em guardaAte (0,1; 0; 0,3); placa NENHUM VEÍCULO sobe em (-0,6; 0; -1) de 1,10 a 1,17 s.
   Ficha: baixa, à frente da cancela, olhando para dentro da mina, inclinada para cima (horizonte de 59 a 62%); quase parada até 1,1 s; avança devagar até a placa nova grande no terço de cima e o guarda de corpo inteiro embaixo dela. */
export const DURACAO = 2.667;
export const FOV = [52, 52];
export const TECLAS = [
  [0.0, [0.5, 1.3, 10.2], [-0.1, 2.3, 1.2]],
  [0.5, [0.6, 1.3, 9.85], [-0.2, 2.32, 0.9]],
  [1.1, [0.8, 1.3, 9.2], [-0.4, 2.35, 0.2]],
  [1.6, [1.15, 1.27, 8.1], [-0.65, 2.38, -0.9]],
  [2.667, [1.9, 1.22, 6.3], [-1.1, 2.42, -2.6]],
];

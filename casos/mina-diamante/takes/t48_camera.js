/* Teclas de câmera do take 48 do caso mina-diamante (papel Câmera). [tempo, posição, alvo, rolo]; FOV [inicial, final].
Canto do scanner (ambienteScanner): diamante gravado no pedestal em (0; 1,03; 0,1); mesa do diamante em y ~ 1,05.
   Ficha: close do diamante, um pouco acima; empurrão rápido para o topo do diamante, descendo, e girando no próprio
   eixo no sentido horário até olhar quase de cima, com a gravação girada uns 20 a 30 graus. O giro é o rolo (quarto
   valor da tecla, rad): de 0 a 0,48 (positivo gira a imagem no sentido horário). */
export const DURACAO = 2.317;
export const FOV = [40, 40];
export const TECLAS = [
  [0, [0.03, 1.25, 0.65], [0.0, 1.03, 0.1], 0],
  [0.5, [0.02, 1.2, 0.3], [0.0, 1.03, 0.08], 0.05],
  [1.0, [0.02, 1.17, 0.17], [0.0, 1.04, 0.09], 0.25],
  [1.5, [0.02, 1.13, 0.13], [0.0, 1.045, 0.095], 0.4],
  [2.317, [0.015, 1.1, 0.115], [0.0, 1.05, 0.097], 0.48],
];

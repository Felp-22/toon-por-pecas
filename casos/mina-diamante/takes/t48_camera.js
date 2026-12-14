/* Teclas de câmera do take 48 do caso mina-diamante (papel Câmera). [tempo, posição, alvo]; FOV [inicial, final].
Canto do scanner (ambienteScanner): diamante gravado no pedestal em (0; 1,03; 0,3); mesa do diamante em y ~ 1,05.
   Ficha: close do diamante, um pouco acima; empurrão rápido para o topo do diamante, descendo, e girando no próprio
   eixo no sentido horário até olhar quase de cima, com a gravação girada uns 20 a 30 graus. O caminho de câmera não
   tem rolagem: o giro da imagem sai de a câmera passar por cima do diamante, trocando o lado de onde olha. */
export const DURACAO = 2.317;
export const FOV = [40, 40];
export const TECLAS = [
  [0, [0.03, 1.25, 0.85], [0.0, 1.03, 0.3]],
  [0.5, [0.02, 1.2, 0.5], [0.0, 1.03, 0.28]],
  [1.0, [0.04, 1.17, 0.36], [0.0, 1.04, 0.29]],
  [1.5, [0.06, 1.13, 0.32], [0.0, 1.045, 0.295]],
  [2.317, [0.05, 1.1, 0.315], [0.0, 1.05, 0.297]],
];

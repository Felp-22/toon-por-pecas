/* Teclas de câmera do take 47 do caso mina-diamante (papel Câmera). [tempo, posição, alvo]; FOV [inicial, final].
   Canto do scanner (ambienteScanner): diamante no pedestal em (0; 1,03; 0,1) dentro da cúpula (topo em y ~ 1,35);
   monitor atrás, tela com centro em (0; 1,81; -0,55); parede com lambri em z = -1,6 e quadro em (0,45; 2,55).
   Ficha: close da cúpula, um pouco acima do tampo; leve giro para a direita até 2,0 s; depois sobe e recua até ficar de
   frente para o monitor (cúpula e diamante embaixo, parede e quadro no topo). Diamante da ficha: 54 % (0 s), 50
   (1,0 e 2,0), 60 (2,4), 72 (2,8), 80 % (3,3); monitor de 5-60 % (2,8) a 30-70 % (3,3 e 3,7). */
export const DURACAO = 3.717;
export const FOV = [42, 30];
export const TECLAS = [
  [0, [0.04, 1.15, 1.15], [0.0, 1.07, 0.1]],
  [1.0, [0.17, 1.15, 1.13], [0.0, 1.07, 0.1]],
  [2.0, [0.13, 1.17, 1.15], [0.0, 1.07, 0.1]],
  [2.4, [0.1, 1.3, 1.8], [0.0, 1.35, -0.2]],
  [2.8, [0.04, 1.42, 2.7], [0.0, 1.6, -0.4]],
  [3.3, [0.01, 1.47, 3.4], [0.0, 1.75, -0.49]],
  [3.717, [0.007, 1.47, 3.59], [0.0, 1.755, -0.487]],
];

/* Teclas de câmera do take 49 do caso mina-diamante (papel Câmera). [tempo, posição, alvo]; FOV [inicial, final].
   Canto do scanner (ambienteScanner): cópia no pedestal em (0; 1,03; 0,1); monitor atrás (tela de 1,45 a 2,17 de
   altura, em z = -0,55).
   Ficha: mesmo lugar do fim do take 47 (de frente para o monitor, um pouco acima da cúpula); empurrão lento para a
   cúpula. Monitor da ficha: 31-68 % (0 s), 31-69 (0,5), 30-70 (0,8), 27-73 % (1,6); cópia a 85-87 %. */
export const DURACAO = 1.65;
export const FOV = [30, 30];
export const TECLAS = [
  [0, [0.007, 1.47, 3.59], [0.0, 1.755, -0.487]],
  [0.5, [0.006, 1.47, 3.46], [0.0, 1.755, -0.487]],
  [0.8, [0.005, 1.47, 3.38], [0.0, 1.754, -0.487]],
  [1.65, [0.0, 1.47, 3.15], [0.0, 1.75, -0.49]],
];

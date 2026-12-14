/* Teclas de câmera do take 49 do caso mina-diamante (papel Câmera). [tempo, posição, alvo]; FOV [inicial, final].
Canto do scanner (ambienteScanner): cópia no pedestal em (0; 1,03; 0,3); monitor atrás (tela de 1,45 a 2,17 de
   altura, em z = -0,35).
   Ficha: mesmo lugar do fim do take 47 (de frente para o monitor, um pouco acima da cúpula); empurrão lento para a
   cúpula. Monitor da ficha: 31-68 % (0 s), 31-69 (0,5), 30-70 (0,8), 27-73 % (1,6); cópia a 85-87 %. */
export const DURACAO = 1.65;
export const FOV = [30, 30];
export const TECLAS = [
  [0, [0.007, 1.47, 3.79], [0.0, 1.755, -0.287]],
  [0.5, [0.006, 1.47, 3.66], [0.0, 1.755, -0.287]],
  [0.8, [0.005, 1.47, 3.58], [0.0, 1.754, -0.287]],
  [1.65, [0.0, 1.47, 3.35], [0.0, 1.75, -0.29]],
];

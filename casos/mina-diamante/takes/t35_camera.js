/* Teclas de câmera do take 35 do caso mina-diamante (papel Câmera). [tempo, posição, alvo]; FOV [inicial, final].
Sala da máquina (ambienteSalaMaquina): lata de aço no lugar da caixa, centro em (3,85; 0; 1,35), tampa em y = 1,0;
   braço robô de solda em (5,1; 0; 0,7), atrás e à direita da lata.
   Ficha: close da tampa, um pouco alta (1,6 m), na frente e à esquerda da lata; gira devagar em volta da lata para a
   direita (órbita de raio 1,8 m em volta do eixo da lata, de -19 a -6,5 graus) e para à direita no fim. Faixa
   listrada da ficha: 22-30 % (0 s), 22-28 (0,2 e 0,4), 20-27 (0,6), 20-25 % (0,78). */
export const DURACAO = 0.8;
export const FOV = [59, 58];
export const TECLAS = [
  [0, [3.25, 1.56, 3.05], [4.08, 1.09, 1.33]],
  [0.2, [3.37, 1.56, 3.08], [4.08, 1.09, 1.31]],
  [0.4, [3.49, 1.56, 3.11], [4.09, 1.09, 1.3]],
  [0.6, [3.6, 1.56, 3.13], [4.09, 1.09, 1.28]],
  [0.8, [3.65, 1.56, 3.14], [4.09, 1.09, 1.28]],
];

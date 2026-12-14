/* Teclas de câmera do take 35 do caso mina-diamante (papel Câmera). [tempo, posição, alvo]; FOV [inicial, final].
Sala da máquina (ambienteSalaMaquina): lata de aço no lugar da caixa, centro em (3,85; 0; 1,35), tampa em y = 1,0;
   braço robô de solda em (5,1; 0; 0,7), atrás e à direita da lata.
   Ficha: close da tampa, um pouco alta (1,6 m), na frente e à esquerda da lata; gira devagar em volta da lata para a
   direita (órbita de raio 2 m em volta do eixo da lata, de 8 a 21 graus para +x: a etiqueta LACRADO fica cortada à
   esquerda, como na referência) e para à direita no fim. Faixa
   listrada da ficha: 22-30 % (0 s), 22-28 (0,2 e 0,4), 20-27 (0,6), 20-25 % (0,78). */
export const DURACAO = 0.8;
export const FOV = [56, 55];
export const TECLAS = [
  [0, [4.13, 1.6, 3.33], [4.09, 1.15, 1.22]],
  [0.2, [4.27, 1.6, 3.31], [4.08, 1.15, 1.2]],
  [0.4, [4.4, 1.6, 3.27], [4.08, 1.15, 1.18]],
  [0.6, [4.52, 1.6, 3.24], [4.08, 1.15, 1.17]],
  [0.8, [4.57, 1.6, 3.22], [4.07, 1.15, 1.16]],
];

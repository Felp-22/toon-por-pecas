/* Teclas de câmera do take 35 do caso mina-diamante (papel Câmera). [tempo, posição, alvo]; FOV [inicial, final].
   Sala da máquina (ambienteSalaMaquina): lata de aço no lugar da caixa, onde a Atuação a assenta (lugarDaLata:
   centro em ~(3,94; -0,32; 1,44), tampa em y ~ 0,68, para a ponta da calha entrar na fenda);
   braço robô de solda em (5,1; 0; 0,7), atrás e à direita da lata.
   Ficha: close da tampa, um pouco alta (1,6 m), na frente e à esquerda da lata; gira devagar em volta da lata para a
   direita (órbita de raio 2 m em volta do eixo da lata, câmera a 1,28 m de altura, de 8 a 21 graus para +x: a etiqueta LACRADO fica cortada à
   esquerda, como na referência) e para à direita no fim. Faixa
   listrada da ficha: 22-30 % (0 s), 22-28 (0,2 e 0,4), 20-27 (0,6), 20-25 % (0,78). */
export const DURACAO = 0.8;
export const FOV = [56, 55];
export const TECLAS = [
  [0, [4.22, 1.28, 3.42], [4.18, 0.83, 1.31]],
  [0.2, [4.36, 1.28, 3.4], [4.17, 0.83, 1.29]],
  [0.4, [4.49, 1.28, 3.36], [4.17, 0.83, 1.27]],
  [0.6, [4.61, 1.28, 3.33], [4.17, 0.83, 1.26]],
  [0.8, [4.66, 1.28, 3.31], [4.16, 0.83, 1.25]],
];

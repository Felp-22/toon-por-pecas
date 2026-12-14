/* Teclas de câmera do take 34 do caso mina-diamante (papel Câmera). [tempo, posição, alvo]; FOV [inicial, final].
   Sala da máquina (ambienteSalaMaquina): caixa azul em (3,85; 0; 1,35), calha inclinada descendo da esquerda até a
   fenda; a lata de aço sobe no mesmo lugar (1,45 a 1,6 s).
   Ficha: na frente da caixa, um pouco alta, olhando para baixo de leve; avança muito devagar até 1,4 s, quase parada
   na troca, depois avança devagar e termina um pouco mais perto da lata. Faixa listrada da ficha: 15-19 % (0 s),
   14-18 (0,6), 10-14 (1,4 e 1,5), 9-14 (2,0), 11-15 % (2,75). Lata no fim de 35 a 90 %. */
export const DURACAO = 2.783;
export const FOV = [50, 50];
export const TECLAS = [
  [0, [4.3, 1.48, 4.56], [3.54, 0.66, 1.3]],
  [0.6, [4.25, 1.46, 4.48], [3.56, 0.66, 1.3]],
  [1.5, [4.1, 1.4, 4.3], [3.65, 0.68, 1.29]],
  [2.0, [3.9, 1.33, 4.05], [3.75, 0.7, 1.27]],
  [2.783, [3.63, 1.22, 3.73], [3.85, 0.72, 1.25]],
];

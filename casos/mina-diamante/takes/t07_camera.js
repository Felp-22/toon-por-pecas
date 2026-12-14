/* Teclas de câmera do take 7 do caso mina-diamante (papel Câmera). [tempo, posição, alvo]; FOV [inicial, final].
   Saída do posto (ambienteSaidaPosto): guarda na marca guarda (-4,24; 0; 0,4) atrás do balcão; monitor em (-2,6; 1,45; 1,05); pórtico cai em (0,5; 0; 4,2) de 1,2 a 1,45 s.
   Ficha: começa à esquerda, em altura de pessoa, na diagonal para o balcão e a parede do fundo (guarda à esquerda, monitor no centro-direita); quase parada até 1,45 s; depois anda para a direita e para a frente passando rente ao poste -x do pórtico (o poste cruza o primeiro plano e sai pela direita), desce até a altura do monitor e chega perto dele em 3,0 s (monitor na metade de cima).
   A tecla de 2,0 s mantém a câmera a 0,3 m do poste (x = -0,88 com o pórtico em z de 3,84 a 4,56): conferido contra a caixa do pórtico.
   Desvio conhecido: na referência o guarda fica a ~22% e o monitor a ~57% da largura; aqui o balcão é mais curto em ângulo, guarda ~32% e monitor ~47%. */
export const DURACAO = 3.0;
export const FOV = [56, 54];
export const TECLAS = [
  [0.0, [2.45, 1.65, 7.2], [-1.9, 1.55, 1.7]],
  [1.0, [2.3, 1.65, 7.0], [-2.0, 1.55, 1.6]],
  [1.45, [1.75, 1.62, 6.45], [-2.1, 1.52, 1.5]],
  [1.7, [-0.4, 1.55, 5.35], [-2.4, 1.48, 1.3]],
  [2.0, [-0.88, 1.47, 4.2], [-2.5, 1.42, 1.1]],
  [2.3, [-1.5, 1.38, 3.4], [-2.6, 1.36, 1.0]],
  [3.0, [-2.3, 1.32, 2.45], [-2.6, 1.22, 1.0]],
];

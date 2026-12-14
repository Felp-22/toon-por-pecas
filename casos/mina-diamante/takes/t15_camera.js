/* Teclas de câmera do take 15 do caso mina-diamante (papel Câmera). [tempo, posição, alvo]; FOV [inicial, final].
   Faixa rastelada de manhã (ambienteCercas manha): diamante em (2,1; 0; -7,59); guarda anda de (4,37; 0; -7,69) até (2,6; 0; -7,69) em 0,62 s (t15.js).
   Ficha: na faixa, olhando ao longo da cerca (+x); guarda pequeno à direita e diamante embaixo à esquerda no início; desliza para a esquerda (-z) acompanhando o guarda até o centro; parada de 0,9 s ao fim, plano de corpo inteiro.
   Desvio conhecido: câmera a ~1,5 m (ficha: ~0,8 m) para o guarda, que anda só 1,8 m, caber de corpo inteiro com o horizonte a 42 a 45%. */
export const DURACAO = 1.233;
export const FOV = [46, 46];
export const TECLAS = [
  [0.0, [-1.71, 1.54, -4.01], [2.27, 1.2, -7.02]],
  [0.5, [-1.85, 1.56, -5.9], [2.15, 1.3, -7.45]],
  [0.9, [-1.93, 1.58, -7.0], [2.03, 1.4, -7.6]],
  [1.233, [-1.93, 1.5, -7.07], [2.03, 1.38, -7.61]],
];

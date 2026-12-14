/* Teclas de câmera do take 13 do caso mina-diamante (papel Câmera). [tempo, posição, alvo]; FOV [inicial, final].
   Deserto com as duas cercas (ambienteCercas): primeira cerca em z = 0, segunda em z = -8,5; amigo (-1; 0; -30); picape (9; 0; -26).
   Ficha: começa rente ao chão (0,6 m) do lado de fora da segunda cerca, olhando na diagonal para o amigo (centro-direita) e a picape (cortada na borda direita); a segunda cerca nasce do fundo para a frente no centro-esquerda; de 1,0 a 2,6 s sobe (até ~6 m) e gira para a esquerda até olhar ao longo da faixa, entre as cercas (primeira à esquerda, segunda à direita); de 3,1 s em diante desce um pouco e segue o veículo por trás e por cima (-x), girando de leve para a direita no fim.
   A câmera passa por cima da segunda cerca acima de 2,8 m. A página t13.js deriva a ordem dos postes e o sentido do veículo destas teclas. */
export const DURACAO = 4.8;
export const FOV = [44, 46];
export const TECLAS = [
  [0.0, [26.3, 0.6, -11.0], [8.8, 0.92, -20.55]],
  [0.6, [26.2, 0.62, -10.95], [8.7, 0.92, -20.4]],
  [1.0, [25.8, 1.0, -10.7], [8.5, 1.2, -18.5]],
  [1.4, [24.4, 2.8, -9.6], [8.0, 1.6, -13.0]],
  [2.0, [21.5, 5.6, -7.0], [8.5, 2.9, -6.0]],
  [2.6, [18.0, 6.2, -4.5], [6.5, 4.0, -4.3]],
  [3.1, [15.0, 5.0, -4.3], [5.0, 2.7, -4.3]],
  [4.0, [11.2, 4.3, -4.3], [1.0, 1.6, -4.4]],
  [4.8, [8.0, 4.2, -4.4], [-1.5, 2.0, -5.1]],
];

/* Teclas de câmera do take 13 do caso mina-diamante (papel Câmera). [tempo, posição, alvo]; FOV [inicial, final].
   Deserto com as duas cercas (ambienteCercas): primeira cerca em z = 0, segunda em z = -8,5; amigo (-1; 0; -30); picape (9; 0; -26).
   Ficha: começa rente ao chão (0,6 m) do lado de fora da segunda cerca, a ~60 m do amigo, perto da linha da segunda cerca (x = 58,9, z = -13), olhando na diagonal: amigo pequeno e picape à direita, a segunda cerca nasce do fundo (centro-esquerda) para a frente, até perto da câmera (ponta da cerca em x = 60); de 1,0 a 2,6 s sobe (até ~6 m) e gira para a esquerda até olhar ao longo da faixa, entre as cercas (primeira à esquerda, segunda à direita); de 3,1 s em diante desce um pouco e segue o veículo por trás e por cima (-x), girando de leve para a direita no fim.
   A câmera passa por cima da segunda cerca acima de 2,8 m. A página t13.js deriva a ordem dos postes e o sentido do veículo destas teclas. */
export const DURACAO = 4.8;
export const FOV = [44, 46];
export const TECLAS = [
  [0.0, [58.9, 0.6, -12.96], [29.1, 1.08, -16.5]],
  [0.6, [58.8, 0.62, -12.9], [29.0, 1.08, -16.4]],
  [1.0, [58.2, 1.0, -12.4], [29.0, 1.3, -14.5]],
  [1.4, [56.0, 2.8, -10.8], [38.0, 1.6, -9.5]],
  [2.0, [51.5, 5.6, -7.0], [38.5, 2.9, -6.0]],
  [2.6, [48.0, 6.2, -4.5], [36.5, 4.0, -4.3]],
  [3.1, [45.0, 5.0, -4.3], [35.0, 2.7, -4.3]],
  [4.0, [41.2, 4.3, -4.3], [31.0, 1.6, -4.4]],
  [4.8, [38.0, 4.2, -4.4], [28.5, 2.0, -5.1]],
];

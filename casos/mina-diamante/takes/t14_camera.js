/* Teclas de câmera do take 14 do caso mina-diamante (papel Câmera). [tempo, posição, alvo]; FOV [inicial, final].
   Deserto (ambienteCercas): ladrão na marca ladraoAtira (-2; 0; 8,2); diamante pousa em quedaT14 (1,5; 0; -5,27) em 1,6 s e para em (2,1; 0; -7,59) (fimDoVooT14), voo com G = 16 (t14_t20_atuacao.js).
   Ficha: atrás e à esquerda do ladrão, a ~5 m, olhando a cerca na diagonal (vista girada ~20 graus para +x, para a cerca correr do canto esquerdo para o fundo à direita, com a placa ENTRADA PROIBIDA à esquerda; correção da revisão); giro rápido seguindo o diamante (0,4 a 0,6 s); passa por cima da primeira cerca (altura ~3,9 m em z = 0, acima do topo de 3,15) vendo a faixa de cima; desce dentro da faixa olhando o diamante cair e rolar; termina baixo (1,6 m), com o diamante na borda direita, a ~66% do topo, e a segunda cerca na faixa de cima. */
export const DURACAO = 2.667;
export const FOV = [46, 46];
export const TECLAS = [
  [0.0, [-3.7, 1.65, 12.8], [-0.3, 1.15, 3.5]],
  [0.3, [-3.65, 1.66, 12.65], [-0.3, 1.17, 3.5]],
  [0.5, [-3.1, 2.3, 10.8], [-0.4, 3.2, 3.5]],
  [0.8, [-1.8, 3.4, 6.5], [-0.7, 2.6, 2.8]],
  [1.05, [-0.6, 4.5, 2.4], [0.6, 2.8, -3.0]],
  [1.3, [-0.05, 3.95, -0.3], [1.5, 1.9, -5.0]],
  [1.5, [0.2, 2.5, -0.95], [1.97, 1.37, -5.44]],
  [2.0, [0.4, 1.7, -1.9], [1.54, 0.8, -6.68]],
  [2.667, [0.55, 1.6, -2.15], [1.11, 0.91, -7.58]],
];

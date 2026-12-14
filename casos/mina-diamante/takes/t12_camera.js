/* Teclas de câmera do take 12 do caso mina-diamante (papel Câmera). [tempo, posição, alvo]; FOV [inicial, final].
   Deserto (ambienteCercas, sem a segunda cerca): ladrão na marca ladraoAtira (-2; 0; 8,2), amigo na marca amigo (-1; 0; -30).
   Ficha: 0 a 0,8 s, à frente e à direita do ladrão, plano americano, carrinho de mão azul no canto inferior esquerdo (correção da revisão); 1,0 a 1,2 s, giro rápido seguindo o diamante; depois a câmera voa atrás e à esquerda (-x) do diamante, passa por cima da cerca (altura > 5 m em z = 0), revela o amigo à esquerda e chega perto dele em 4,333 s (cabeça às coxas, à esquerda do centro).
   Voo suposto nas teclas: gravidade 9,8 da bolsa (1,0 s) até a luva do amigo (3,2 s), como em t12.js (window.voo). Se o voo mudar, conferir 1,35 a 3,0 s. */
export const DURACAO = 4.333;
export const FOV = [40, 46];
export const TECLAS = [
  [0.0, [0.7, 1.5, 5.2], [-1.25, 1.45, 7.48]],
  [0.8, [0.6, 1.5, 5.35], [-1.3, 1.47, 7.55]],
  [1.1, [-0.6, 2.0, 5.8], [-3.8, 3.2, 4.4]],
  [1.35, [-2.3, 4.0, 4.7], [-1.5, 4.9, -1.5]],
  [1.6, [-3.6, 5.6, 3.4], [-1.7, 5.4, -6.0]],
  [2.1, [-3.9, 5.5, -1.0], [-2.7, 3.9, -14.0]],
  [3.0, [-3.3, 4.6, -17.6], [-1.2, 3.3, -27.5]],
  [4.333, [-2.2, 1.72, -28.3], [-0.6, 1.58, -30.3]],
];

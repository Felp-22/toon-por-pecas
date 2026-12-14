/* Teclas de câmera do take 17 do caso mina-diamante (papel Câmera). [tempo, posição, alvo]; FOV [inicial, final].
   Pátio do caminhão: ladrão de pé no caixote (marca ladraoNoCaixote (0,4; 0,42; 5,05)), de costas; diamante vai para pontoDiamante (0,05; 2,36; 3,6).
   Ficha: à frente e à esquerda (-x), na altura da grade; empurrão por cima do ombro esquerdo dele até o close do motor (1,8 s); recua e desce até quase o quadro inicial em 2,917 s. Distância mínima ao ladrão ~0,7 m (ombro). Close do motor aberto o bastante para o ventilador, a mangueira e o diamante caberem juntos (tira da rodada 1 ficou fechada demais). */
export const DURACAO = 2.917;
export const FOV = [50, 50];
export const TECLAS = [
  [0.0, [-2.3, 2.0, 10.2], [0.3, 2.2, 4.2]],
  [0.6, [-1.85, 2.1, 9.2], [0.25, 2.25, 4.0]],
  [1.0, [-1.3, 2.25, 8.1], [0.15, 2.3, 3.7]],
  [1.8, [-0.75, 2.45, 7.0], [0.08, 2.35, 3.6]],
  [2.3, [-1.2, 2.3, 7.9], [0.15, 2.3, 3.7]],
  [2.917, [-2.2, 1.95, 10.0], [0.3, 2.15, 4.2]],
];

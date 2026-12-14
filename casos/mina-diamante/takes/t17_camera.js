/* Teclas de câmera do take 17 do caso mina-diamante (papel Câmera). [tempo, posição, alvo]; FOV [inicial, final].
   Pátio do caminhão: ladrão de pé no caixote (marca ladraoNoCaixote (0,4; 0,42; 5,05)), de costas; diamante vai para pontoDiamante (0,05; 2,36; 3,6).
   Ficha: à frente e à esquerda (-x), na altura da grade; empurrão por cima do ombro esquerdo dele até o close do motor (1,8 s); recua e desce até quase o quadro inicial em 2,917 s. Distância mínima ao ladrão ~0,45 m (ombro), conferida. */
export const DURACAO = 2.917;
export const FOV = [50, 50];
export const TECLAS = [
  [0.0, [-1.6, 2.0, 8.8], [0.3, 2.2, 4.2]],
  [0.6, [-1.25, 2.1, 7.9], [0.25, 2.25, 4.0]],
  [1.0, [-0.85, 2.25, 6.8], [0.15, 2.3, 3.7]],
  [1.8, [-0.4, 2.45, 5.6], [0.08, 2.35, 3.6]],
  [2.3, [-0.75, 2.3, 6.5], [0.15, 2.3, 3.7]],
  [2.917, [-1.5, 1.95, 8.6], [0.3, 2.15, 4.2]],
];

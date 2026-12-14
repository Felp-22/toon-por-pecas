/* Teclas de câmera do take 16 do caso mina-diamante (papel Câmera). [tempo, posição, alvo]; FOV [inicial, final].
   Pátio do caminhão (ambientePatioCaminhao, sem caixote): ladrão sentado no tambor verde (marca ladraoSentado, (3; 0; 5,2)).
   Ficha: baixa, à frente do caminhão em três-quartos, caminhão ocupando a largura e o ladrão pequeno no centro; empurrão lento até o ladrão de corpo inteiro, caçamba saindo pelo topo.
   Desvio conhecido: o tambor está do lado +x do caminhão (marca), então a roda fica à direita do ladrão e a grade à esquerda (espelho da referência). */
export const DURACAO = 2.05;
export const FOV = [50, 50];
export const TECLAS = [
  [0.0, [10.5, 1.0, 17.0], [1.0, 1.6, 2.0]],
  [0.5, [9.4, 1.04, 15.3], [1.4, 1.55, 2.5]],
  [1.0, [8.1, 1.12, 13.2], [1.9, 1.45, 3.1]],
  [1.5, [6.6, 1.2, 10.9], [2.4, 1.3, 3.8]],
  [2.05, [5.3, 1.25, 8.9], [2.6, 1.15, 4.3]],
];

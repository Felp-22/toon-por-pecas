/* Teclas de câmera do take 18 do caso mina-diamante (papel Câmera). [tempo, posição, alvo]; FOV [inicial, final].
   Pátio do caminhão: ladrão na marca ladraoT18 (4,6; 0; -1) de costas, tambor em tamborT18; caminhão estacionado de frente para -z em (-0,85; 0; -3,1) (t18.js), sai virando para a direita do quadro.
   Ficha: baixa, atrás do ladrão, roda traseira perto à esquerda; gira devagar acompanhando o caminhão enquanto ele passa atrás do ladrão, que termina na borda esquerda. */
export const DURACAO = 1.616;
export const FOV = [52, 52];
export const TECLAS = [
  [0.0, [4.4, 1.15, 3.6], [4.4, 2.3, -20.0]],
  [0.5, [4.5, 1.15, 3.85], [5.6, 2.3, -20.0]],
  [0.9, [4.6, 1.15, 4.15], [7.0, 2.35, -20.0]],
  [1.2, [4.7, 1.15, 4.35], [8.2, 2.4, -20.0]],
  [1.616, [4.75, 1.15, 4.5], [9.3, 2.4, -20.0]],
];

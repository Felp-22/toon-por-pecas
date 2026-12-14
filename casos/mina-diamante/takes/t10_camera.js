/* Teclas de câmera do take 10 do caso mina-diamante (papel Câmera). [tempo, posição, alvo]; FOV [inicial, final].
   Saída do posto: ladrão sentado na marca ladraoSentadoT10 (-2,2; 0; 9,4), de costas, olhando o pórtico (0,5; 0; 4,2).
   Ficha: atrás e à esquerda do ladrão (lado -x, por cima do ombro esquerdo dele), olhando o pórtico; empurrão lento na direção da cabeça; capacete cresce à direita até quase a borda.
   Desvio conhecido: o guarda (balcão em x = -4,6) fica do lado oposto ao da referência e não entra no quadro. */
export const DURACAO = 1.466;
export const FOV = [50, 50];
export const TECLAS = [
  [0.0, [-3.41, 1.87, 10.77], [-0.03, 0.96, 5.89]],
  [0.5, [-3.25, 1.83, 10.55], [-0.05, 0.98, 5.8]],
  [1.0, [-3.08, 1.79, 10.33], [-0.08, 1.0, 5.7]],
  [1.466, [-2.93, 1.76, 10.14], [-0.1, 1.02, 5.6]],
];

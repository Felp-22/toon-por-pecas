/* Teclas de câmera do take 10 do caso mina-diamante (papel Câmera). [tempo, posição, alvo]; FOV [inicial, final].
   Saída do posto com o arranjo do take 10 (ambienteSaidaPosto({ arranjo: 't10' })): ladrão sentado na marca
   ladraoSentadoT10 (0,8; 0; 9,8), de costas, olhando o pórtico (0,5; 0; 4,2); balcão e guarda à direita do pórtico.
   Ficha: atrás e à esquerda do ladrão (lado -x, por cima do ombro esquerdo dele), olhando o pórtico; empurrão lento
   na direção da cabeça; o capacete cresce à direita até quase a borda. Linha piso-parede a ~49% (ficha 45 a 47%). */
export const DURACAO = 1.466;
export const FOV = [54, 54];
export const TECLAS = [
  [0.0, [0.15, 1.9, 11.52], [0.88, -0.03, 5.63]],
  [0.5, [0.2, 1.85, 11.3], [0.9, 0.0, 5.55]],
  [1.0, [0.25, 1.79, 11.08], [0.93, 0.03, 5.45]],
  [1.466, [0.29, 1.75, 10.9], [0.95, 0.06, 5.4]],
];

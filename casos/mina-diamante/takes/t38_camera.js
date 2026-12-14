/* Teclas de câmera do take 38 do caso mina-diamante (papel Câmera). [tempo, posição, alvo]; FOV [inicial, final].
Cava por dentro (ambienteCava): cava de raio 40, 6 degraus de 3 m; ladrão sentado na beira do degrau 5 (o mais
   fundo) na marca ladraoSentado38 (0; -15; 10,96), de costas para a câmera, olhando o fundo (-z).
   Ficha: alta, dentro da cava, atrás do ladrão, olhando por cima dele para a parede de degraus do outro lado;
   empurrão lento até o ladrão grande no centro-baixo. Borda de cima da cava da ficha: 14 % (0 s), 15 (0,6), 16 (1,1),
   19 % (1,7). Partida na marca camT38 do ambiente (na borda de cá); o empurrão desce pela linha até o
   ladrão e para acima do degrau 3 (1,2 m acima do chão dele), com o ladrão ~3 vezes maior. */
export const DURACAO = 1.717;
export const FOV = [50, 50];
export const TECLAS = [
  [0, [0, 6.5, 43.4], [0, -29.9, -41.3]],
  [0.6, [0.0, 2.21, 36.92], [0.0, -26.72, -37.37]],
  [1.1, [0.0, -3.22, 28.71], [0.0, -22.69, -32.39]],
  [1.717, [0, -7.8, 21.8], [0, -19.3, -28.2]],
];

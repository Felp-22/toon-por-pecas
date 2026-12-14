/* Teclas de câmera do take 51 do caso mina-diamante (papel Câmera). [tempo, posição, alvo, rolo]; FOV [inicial, final].
Mapa (ambienteMapa, com lapidação e joalheria): o marcador anda pela rotaMarcador em velocidade constante (120,4 m
   em 4,5 s, cerca de 26,8 m/s): passa pela lapidação em ~2,5 s e chega à joalheria em 4,5 s, como na ficha. Pontos
   seguidos: (11,5; -12,6) em 0 s, (23,4; -19,0) em 0,8, (26,3; -36,1) em 1,6, (43,6; -52,8) em 2,5, (59,7; -60) em
   3,2, (81,1; -60) em 4,0, (92; -66) em 4,5 s.
   Ficha: aérea e oblíqua, presa ao marcador (centro, ~57 % de altura) o take todo; gira um pouco nas esquinas.
   Horizonte inclinado da ficha (esquerda / direita): 22 / 13 % (0 e 0,8 s), 26 / 15 (1,6), 25 / 15 (2,5), céu só
   no canto (3,2), 15 / 3 (4,0), 15 / fora (4,5): rolo -0,16 rad (quarto valor da tecla). Distância e lado da
   câmera tirados das marcas camT51 (0,7 s) e camT51fim (4,5 s) do ambiente, mantidos em relação ao marcador. */
export const DURACAO = 4.567;
export const FOV = [60, 48];
export const TECLAS = [
  [0, [9.86, 11.12, 13.8], [4.78, 0.0, -15.24], -0.16],
  [0.3, [17.89, 11.12, 13.8], [12.81, 0.0, -15.24], -0.16],
  [0.6, [23.78, 11.12, 12.36], [18.7, 0.0, -16.68], -0.16],
  [0.9, [20.78, 11.12, 4.91], [15.7, 0.0, -24.13], -0.16],
  [1.2, [17.79, 11.12, -2.53], [12.71, 0.0, -31.57], -0.16],
  [1.5, [22.62, 11.12, -8.03], [17.54, 0.0, -37.07], -0.16],
  [1.8, [28.65, 11.15, -13.26], [23.74, 0.0, -42.21], -0.16],
  [2.1, [34.25, 11.31, -18.7], [30.18, 0.0, -47.21], -0.16],
  [2.4, [38.75, 11.56, -25.07], [36.04, 0.0, -52.87], -0.16],
  [2.7, [42.76, 11.89, -31.8], [41.8, 0.0, -58.69], -0.16],
  [3.0, [48.86, 12.26, -34.85], [49.86, 0.0, -60.72], -0.16],
  [3.3, [55.53, 12.63, -36.22], [58.53, 0.0, -61.03], -0.16],
  [3.6, [62.34, 12.98, -36.83], [67.23, 0.0, -60.66], -0.16],
  [3.9, [69.34, 13.28, -37.35], [75.82, 0.0, -60.34], -0.16],
  [4.2, [76.48, 13.5, -38.04], [84.13, 0.0, -60.44], -0.16],
  [4.567, [81.8, 13.6, -43.9], [90.0, 0.0, -66.0], -0.16],
];

/* Teclas de câmera do take 51 do caso mina-diamante (papel Câmera). [tempo, posição, alvo, rolo]; FOV [inicial, final].
   Mapa (ambienteMapa, com lapidação e joalheria): o marcador anda pela rotaMarcador em velocidade constante (120,4 m
   em 4,5 s, cerca de 26,8 m/s): passa pela lapidação em ~2,5 s e chega à joalheria em 4,5 s, como na ficha. Pontos
   seguidos: (11,5; -12,6) em 0 s, (23,4; -19,0) em 0,8, (26,3; -36,1) em 1,6, (43,6; -52,8) em 2,5, (59,7; -60) em
   3,2, (81,1; -60) em 4,0, (92; -66) em 4,5 s.
   Ficha: aérea e oblíqua, presa ao marcador (centro, ~57 % de altura) o take todo; gira um pouco nas esquinas.
   Horizonte inclinado da ficha (esquerda / direita): 22 / 13 % (0 e 0,8 s), 26 / 15 (1,6), 25 / 15 (2,5), céu só
   no canto (3,2), 15 / 3 (4,0), 15 / fora (4,5): rolo -0,16 rad (quarto valor da tecla). Lado e altura da câmera
   tirados das marcas camT51 (0,7 s) e camT51fim (4,5 s) do ambiente (distância 80 a 85 % da marca), mantidos em
   relação ao marcador; o alvo fica 4 m além do marcador na direção do olhar (marcador no centro, a ~57 %), com uma
   tecla a cada 0,3 s para o marcador não escapar nas esquinas. */
export const DURACAO = 4.567;
export const FOV = [60, 48];
export const TECLAS = [
  [0, [9.86, 11.12, 13.8], [11.75, 0.0, -16.59], -0.16],
  [0.3, [17.89, 11.12, 13.8], [19.77, 0.0, -16.59], -0.16],
  [0.6, [23.78, 11.12, 12.36], [25.67, 0.0, -18.03], -0.16],
  [0.9, [20.78, 11.12, 4.91], [22.67, 0.0, -25.48], -0.16],
  [1.2, [17.79, 11.12, -2.53], [19.68, 0.0, -32.93], -0.16],
  [1.5, [22.62, 11.12, -8.03], [24.51, 0.0, -38.42], -0.16],
  [1.8, [28.65, 11.15, -13.26], [30.67, 0.0, -43.59], -0.16],
  [2.1, [34.25, 11.31, -18.7], [36.89, 0.0, -48.76], -0.16],
  [2.4, [38.75, 11.56, -25.07], [42.41, 0.0, -54.67], -0.16],
  [2.7, [42.76, 11.89, -31.8], [47.73, 0.0, -60.81], -0.16],
  [3.0, [48.86, 12.26, -34.85], [55.31, 0.0, -63.18], -0.16],
  [3.3, [55.53, 12.63, -36.22], [63.49, 0.0, -63.84], -0.16],
  [3.6, [62.34, 12.98, -36.83], [71.72, 0.0, -63.78], -0.16],
  [3.9, [69.34, 13.28, -37.35], [79.92, 0.0, -63.71], -0.16],
  [4.2, [76.48, 13.5, -38.04], [87.94, 0.0, -63.98], -0.16],
  [4.567, [81.8, 13.6, -43.9], [93.68, 0.0, -69.63], -0.16],
];

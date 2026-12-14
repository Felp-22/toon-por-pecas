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
  [0, [9.45, 13.9, 20.4], [3.1, 0.0, -15.9], -0.16],
  [0.8, [21.35, 13.9, 14.0], [15.0, 0.0, -22.3], -0.16],
  [1.6, [24.25, 13.9, -3.1], [17.9, 0.0, -39.4], -0.16],
  [2.5, [39.36, 14.36, -21.34], [36.61, 0.0, -55.37], -0.16],
  [3.2, [52.09, 15.07, -30.91], [54.88, 0.0, -61.46], -0.16],
  [4.0, [70.05, 15.8, -33.33], [78.49, 0.0, -60.32], -0.16],
  [4.567, [80.0, 16.0, -40.0], [90.0, 0.0, -66.0], -0.16],
];

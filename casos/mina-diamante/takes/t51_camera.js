/* Teclas de câmera do take 51 do caso mina-diamante (papel Câmera). [tempo, posição, alvo]; FOV [inicial, final].
Mapa (ambienteMapa, com lapidação e joalheria): o marcador anda pela rotaMarcador em velocidade constante (120,4 m
   em 4,5 s, cerca de 26,8 m/s): passa pela lapidação em ~2,5 s e chega à joalheria em 4,5 s, como na ficha. Pontos
   seguidos: (11,5; -12,6) em 0 s, (23,4; -19,0) em 0,8, (26,3; -36,1) em 1,6, (43,6; -52,8) em 2,5, (59,7; -60) em
   3,2, (81,1; -60) em 4,0, (92; -66) em 4,5 s.
   Ficha: aérea e oblíqua, presa ao marcador (centro, ~57 % de altura) o take todo; gira um pouco nas esquinas.
   Horizonte da ficha (média das bordas; a referência inclina o horizonte e o caminho de câmera não tem rolagem):
   17,5 % (0 e 0,8 s), 20,5 (1,6), 20 (2,5), ~10 (3,2), 9 (4,0), ~6 % (4,5). */
export const DURACAO = 4.567;
export const FOV = [50, 50];
export const TECLAS = [
  [0, [-3.2, 15.83, 26.88], [15.03, 0.0, -22.07]],
  [0.8, [8.7, 15.83, 20.48], [26.93, 0.0, -28.47]],
  [1.6, [8.48, 14.74, 2.5], [30.93, 0.0, -46.13]],
  [2.5, [25.72, 13.93, -17.44], [48.18, 0.0, -61.86]],
  [3.2, [44.41, 16.39, -26.87], [62.82, 0.0, -66.77]],
  [4.0, [67.35, 16.69, -26.35], [83.86, 0.0, -66.75]],
  [4.567, [79.03, 17.56, -32.49], [94.48, 0.0, -72.4]],
];

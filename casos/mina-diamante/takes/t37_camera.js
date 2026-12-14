/* Teclas de câmera do take 37 do caso mina-diamante (papel Câmera). [tempo, posição, alvo]; FOV [inicial, final].
Mapa (ambienteMapa): o carro-forte anda pela rotaCarro (da beira da cava até a cidade). Tempo assumido do carro
   (ficha: esquinas perto de 0,3 e 0,7 s; some entre os prédios em 1,2 a 1,3 s): s = 14,5 m em 0,3 s, 33,3 m em
   0,7 s e ~80 m em 1,25 s. As teclas seguem o carro nesses pontos: (11,5; -12,6) em 0 s, (24,3; -17,0) em 0,4 s,
   (25,5; -35,5) em 0,8 s, (48,9; -60,0) em 1,2 s.
   Ficha: aérea, atrás e acima do carro, carro perto do centro; avança acompanhando, desce e ergue o olhar até a
   cidade (sede à direita no fim). Horizonte da ficha (média das bordas, porque a referência inclina o horizonte e o
   caminho de câmera não tem rolagem): 15 % (0 s), 19,5 (0,4), 32 (0,8), 35,5 (1,2), 36,5 % (1,5). Carro da ficha:
   57 % (0 s), 48 (0,4), 44 % (0,8). A inclinação de ~45 graus da ficha não cabe com o horizonte medido; vale o
   horizonte (inclinação de 18 graus no começo). */
export const DURACAO = 1.533;
export const FOV = [50, 50];
export const TECLAS = [
  [0, [-11.18, 26.01, 48.3], [16.63, 0.0, -26.37]],
  [0.4, [3.95, 14.06, 32.19], [22.82, 0.0, -13.49]],
  [0.8, [7.56, 4.41, -0.02], [19.41, 0.0, -23.45]],
  [1.2, [30.14, 5.09, -27.35], [48.9, 0.0, -60.0]],
  [1.533, [34.0, 6.0, -33.0], [64.0, 2.0, -80.0]],
];

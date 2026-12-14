/* Teclas de câmera do take 37 do caso mina-diamante (papel Câmera). [tempo, posição, alvo, rolo]; FOV [inicial, final].
   Mapa (ambienteMapa): o carro-forte anda pela rotaCarro (da beira da cava até a cidade), no tempo da página da
   Atuação (t37.js: s = 0, 14,5, 33,3, 95 e 108 m em 0, 0,3, 0,7, 1,25 e 1,533 s). As teclas seguem o carro:
   (13,1; -12,6) em 0 s, (23,7; -18,4) em 0,4 s, (28,8; -38,2) em 0,8 s, (42,6; -70,6) em 1,2 s. Partida e chegada
   nas marcas camT37 e camT37fim do ambiente (campo de visão 60, rolo -0,28 e -0,16).
   Ficha: aérea, atrás e acima do carro, carro perto do centro; avança acompanhando, desce e ergue o olhar até a
   cidade (sede à direita no fim). Horizonte inclinado da ficha (esquerda / direita): 23 / 7 % (0 s), 26 / 13 (0,4), 37 / 27 (0,8),
   40 / 31 (1,2), 41 / 32 % (1,5); o rolo (rad, quarto valor da tecla) inclina a câmera. Carro da ficha:
   57 % (0 s), 48 (0,4), 44 % (0,8). A inclinação de ~45 graus da ficha não cabe com o horizonte medido; vale o
   horizonte. */
export const DURACAO = 1.533;
export const FOV = [60, 60];
export const TECLAS = [
  [0, [15.4, 19.5, 38.8], [11.3, 0, -10.7], -0.28],
  [0.4, [25.0, 16.0, 26.0], [21.9, 0, -16.5], -0.25],
  [0.8, [33.0, 9.0, 4.0], [28.8, 0, -38.2], -0.2],
  [1.2, [62.0, 15.0, -11.0], [46.0, 2.0, -88.0], -0.17],
  [1.533, [80.4, 19.5, -20.5], [47.7, 3.0, -120.8], -0.16],
];

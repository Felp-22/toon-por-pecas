/* Teclas de câmera do take 40 do caso mina-diamante (papel Câmera). [tempo, posição, alvo]; FOV [inicial, final].
   Cava por dentro (ambienteCava): ladrão no degrau 1 (y = -3) na marca ladraoDegrau40 (-1,5; -3; 32,88); levanta
   (0 a 0,3 s), vira e anda devagar pela rampa a partir de 0,45 s (página da Atuação, t40.js: cerca de 1 m até
   1,383 s, terminando perto de (-2,5; -3; 32,1)). A câmera avança com ele e para a ~2,3 m, com ele à esquerda do centro.
   Ficha: na altura do peito, ao lado e atrás do ladrão, olhando ao longo do degrau em curva (parede da cava à
   esquerda, cerca e torre de vigia ao fundo); quase parada até 0,3 s, depois desliza para a direita e avança junto
   com ele. Horizonte (cerca) da ficha: 34 % (0 e 0,3 s), 33 (0,7), 30 % (1,3). Partida na marca camT40. */
export const DURACAO = 1.383;
export const FOV = [46, 46];
export const TECLAS = [
  [0, [2.5, -1.5, 33.5], [-14.0, -2.4, 29.4]],
  [0.3, [2.45, -1.5, 33.45], [-14.0, -2.4, 29.3]],
  [0.7, [1.6, -1.55, 33.1], [-14.0, -2.5, 28.9]],
  [1.383, [-0.2, -1.6, 32.6], [-14.0, -2.6, 29.0]],
];

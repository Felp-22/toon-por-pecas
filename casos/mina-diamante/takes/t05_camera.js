/* Teclas de câmera do take 5 do caso mina-diamante (papel Câmera). [tempo, posição, alvo]; FOV [inicial, final].
   Vestiário (ambienteVestiario): ladrão em (0; 0; 1,75) de frente para +z, armários com frente em z = 0,51.
   Ficha: empurrão contínuo de frente, na altura do peito/pescoço, olhando reto. Topo dos armários: 33 % (0 s),
   32 % (0,6), 31 % (1,5), 30 % (2,1 e 2,6). */
export const DURACAO = 2.617;
export const FOV = [52, 48];
export const TECLAS = [
  [0.0, [0.05, 1.8, 3.5], [0.0, 1.84, 0]],
  [0.6, [0.05, 1.81, 3.36], [0.0, 1.85, 0]],
  [1.5, [0.03, 1.82, 3.12], [0.0, 1.86, 0]],
  [2.1, [0.02, 1.83, 2.94], [0.0, 1.87, 0]],
  [2.617, [0.0, 1.84, 2.8], [0.0, 1.88, 0]],
];

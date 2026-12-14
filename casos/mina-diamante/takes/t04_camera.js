/* Teclas de câmera do take 4 do caso mina-diamante (papel Câmera). [tempo, posição, alvo]; FOV [inicial, final].
   Posto de segurança (ambientePostoSeguranca): ladrão em (-3,2; 0; 3,7) de frente para +z, guarda em (-2,5; 0; 4,25).
   Ficha: começa rente aos pés descalços e recua subindo até o plano de corpo inteiro dos dois (0,7 s), depois quase
   parada com leve recuo. Altura da linha piso-parede da ficha: 32 % (0 s), 40 % (0,3), 48 % (0,5), 59 % (0,7), 61 % (1,2). */
export const DURACAO = 1.283;
export const FOV = [52, 48];
export const TECLAS = [
  [0.0, [-3.18, 0.3, 5.35], [-3.2, 0.02, 3.7]],
  [0.3, [-3.32, 0.66, 6.05], [-3.02, 0.24, 3.7]],
  [0.5, [-3.6, 1.0, 6.9], [-2.95, 0.5, 3.65]],
  [0.7, [-3.9, 1.25, 7.55], [-2.8, 0.94, 3.6]],
  [1.283, [-3.95, 1.27, 7.75], [-2.8, 0.94, 3.6]],
];

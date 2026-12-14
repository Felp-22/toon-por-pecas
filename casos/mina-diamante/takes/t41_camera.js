/* Teclas de câmera do take 41 do caso mina-diamante (papel Câmera). [tempo, posição, alvo]; FOV [inicial, final].
   Cava por dentro (ambienteCava): ladrão no degrau 1 (y = -3), lado +z, perto da beira de dentro: anda os últimos
   passos de (0; -3; 32,3) até (0; -3; 31,7) de costas para a câmera (olhando -z, a cava) e vira de frente (0,3 a
   0,5 s). Do outro lado da cava (-z) ficam as instalações da borda (esteira, tremonhas, caixa-d'água, caminhão).
   Ficha: na altura do peito (aqui na altura da cabeça, 2 m acima do chão do degrau, para a borda de lá
   ficar a 48 % com o olhar reto), num degrau, olhando reto para o ladrão de costas, centrado; parada, depois empurrão muito
   lento até o ladrão do capacete à cintura. Borda de cima da cava da ficha: 48 % (0 a 0,8 s), 47 % (1,3). */
export const DURACAO = 1.317;
export const FOV = [44, 44];
export const TECLAS = [
  [0, [0, -1.0, 35.6], [0, -1.0, 0]],
  [0.3, [0, -1.0, 35.6], [0, -1.0, 0]],
  [0.5, [0, -1.01, 35.4], [0, -1.0, 0]],
  [0.8, [0, -1.02, 35.0], [0, -1.0, 0]],
  [1.317, [0, -1.05, 34.4], [0, -1.0, 0]],
];

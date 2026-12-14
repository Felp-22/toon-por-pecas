/* Teclas de câmera do take 38 do caso mina-diamante (papel Câmera). [tempo, posição, alvo]; FOV [inicial, final].
   Cava por dentro (ambienteCava): cava de raio 40, 6 degraus de 3 m; ladrão sentado na beira do degrau 5 (o mais
   fundo) na marca ladraoSentado38 (0; -15; 10,96), de costas para a câmera, olhando o fundo (-z).
   Ficha: alta, dentro da cava, atrás do ladrão, olhando por cima dele para a parede de degraus do outro lado;
   empurrão lento até o ladrão grande no centro-baixo. Borda de cima da cava da ficha: 14 % (0 s), 15 (0,6), 16 (1,1),
   19 % (1,7). Começa sobre a parede entre os degraus 3 e 4 (2 m acima do terreno), a ~10 m do ladrão, e desce até sobre o
   degrau 4 (2,5 m acima do chão dele), a ~6 m. A cava do ambiente é mais rasa que a da referência: para caber a borda
   de lá (17 a 9 %) e o ladrão com tamanho perto do da referência (~11 a 16 % da altura), o campo de visão é 60 e o
   ladrão fica mais baixo (~83 %) que na ficha. A marca camT38, na borda de cá, deixava o ladrão com ~2 % da altura. */
export const DURACAO = 1.717;
export const FOV = [60, 60];
export const TECLAS = [
  [0, [0, -8.0, 19.5], [0, -14.9, -10.5]],
  [0.6, [0.0, -8.45, 18.6], [0.0, -15.56, -10.35]],
  [1.1, [0.0, -9.02, 17.46], [0.0, -16.396, -10.16]],
  [1.717, [0, -9.5, 16.5], [0, -17.1, -10.0]],
];

/* Teclas de câmera do take 38 do caso mina-diamante (papel Câmera). [tempo, posição, alvo]; FOV [inicial, final].
Cava por dentro (ambienteCava): cava de raio 40, 6 degraus de 3 m; ladrão sentado na beira do degrau 5 (o mais
   fundo) na marca ladraoSentado38 (0; -15; 10,96), de costas para a câmera, olhando o fundo (-z).
   Ficha: alta, dentro da cava, atrás do ladrão, olhando por cima dele para a parede de degraus do outro lado;
   empurrão lento até o ladrão grande no centro-baixo. Borda de cima da cava da ficha: 14 % (0 s), 15 (0,6), 16 (1,1),
   19 % (1,7). A câmera fica sempre a 3 m ou mais acima do terreno (nos degraus 3 e 4); a cava do ambiente é mais
   rasa que a da referência, então a borda de cima sobe mais no quadro do que na ficha. */
export const DURACAO = 1.717;
export const FOV = [62, 60];
export const TECLAS = [
  [0, [0, -8.5, 17.0], [0, -20.1, -12.3]],
  [0.6, [0, -9.1, 16.2], [0, -19.9, -12.3]],
  [1.1, [0, -9.9, 15.1], [0, -19.6, -12.4]],
  [1.717, [0, -11.0, 13.6], [0, -19.2, -12.4]],
];

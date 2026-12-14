/* Teclas de câmera do take 38 do caso mina-diamante (papel Câmera). [tempo, posição, alvo]; FOV [inicial, final].
Cava por dentro (ambienteCava): cava de raio 40, 6 degraus de 3 m; ladrão sentado na beira do degrau 5 (o mais
   fundo) na marca ladraoSentado38 (0; -15; 10,96), de costas para a câmera, olhando o fundo (-z).
   Ficha: alta, dentro da cava, atrás do ladrão, olhando por cima dele para a parede de degraus do outro lado;
   empurrão lento até o ladrão grande no centro-baixo. Borda de cima da cava da ficha: 14 % (0 s), 15 (0,6), 16 (1,1),
   19 % (1,7). Começa acima do degrau 1 (1,7 m acima do chão dele) e desce até acima do degrau 3 (1,8 m acima do chão);
   mais perto que isso a câmera entraria no terreno: a cava do ambiente é mais rasa que a da referência, então a borda
   de cima fica mais alta no quadro (9 a 5 %) e o ladrão um pouco mais baixo (69 a 75 %) que na ficha.
   (A marca camT38, na borda de cá, deixava o ladrão com ~2 % da altura do quadro.) */
export const DURACAO = 1.717;
export const FOV = [50, 50];
export const TECLAS = [
  [0, [0, -1.3, 32.5], [0, -18.0, -14]],
  [0.6, [0.0, -3.07, 29.5], [0, -18.0, -14]],
  [1.1, [0.0, -5.312, 25.7], [0, -18.0, -14]],
  [1.717, [0, -7.2, 22.5], [0, -18.0, -14]],
];

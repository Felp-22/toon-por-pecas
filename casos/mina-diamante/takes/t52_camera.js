/* Teclas de câmera do take 52 do caso mina-diamante (papel Câmera). [tempo, posição, alvo]; FOV [inicial, final].
   Cava por dentro (ambienteCava, céu azul): ladrão sentado na beira do degrau 0 (y = 0), lado +z, em (0; 0; 37,06),
   olhando para o centro da cava (-z), pernas para baixo, segurando a bandeira branca. As instalações da borda ficam
   em -z.
   Ficha: perto do ladrão, atrás e à direita, na altura da cabeça; recua e sobe depressa inclinando para baixo; sobe
   girando até olhar quase de cima (o ladrão sai pelo topo à direita em ~1,4 s) e termina com a cava inteira vista de
   cima, com as instalações entrando pela borda de baixo. Horizonte da ficha: 36 % (0 s), 30 (0,6), some em 0,9 s;
   centro da cava a 62 % (3,0) e 52 % (3,55). Fim na marca camT52fim do ambiente. O giro de 180 graus em volta da vertical (olhando -z no começo, +z no
   fim) é o que deixa as instalações (lado -z) embaixo no fim. */
export const DURACAO = 3.6;
export const FOV = [44, 42];
export const TECLAS = [
  [0, [0.95, 1.5, 38.4], [-0.6, 0.55, 33.5]],
  [0.5, [1.6, 2.6, 40.3], [-0.3, 0.2, 33.0]],
  [0.9, [3.0, 7.0, 43.0], [-0.5, -3.0, 31.0]],
  [1.2, [4.0, 12.0, 44.0], [-1.0, -6.0, 30.0]],
  [1.8, [6.0, 25.0, 36.0], [0.0, -8.0, 22.0]],
  [2.4, [8.0, 50.0, 20.0], [0.0, -12.0, 8.0]],
  [3.0, [6.0, 95.0, -40.0], [0.0, -12.0, 10.0]],
  [3.6, [0.0, 148.0, -103.0], [0.0, -10.0, 16.0]],
];

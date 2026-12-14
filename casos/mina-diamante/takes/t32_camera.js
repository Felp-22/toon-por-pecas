/* Teclas de câmera do take 32 do caso mina-diamante (papel Câmera). [tempo, posição, alvo]; FOV [inicial, final].
   Sala da máquina (ambienteSalaMaquina): máquina de triagem em (-8; 0; 1,4), frente em z = 2,5, vão de 0,48 embaixo,
   luzes em y ~ 2,35. Ladrão deitado de costas ao longo da frente da máquina (página da Atuação, t32.js), de x ~ -9,95 (botas) a
   -8,0 (cabeça), em z ~ 2,7.
   Ficha: baixa (0,6 m; a ficha diz 0,3, mas com o ladrão deitado na frente da base a câmera um pouco
   mais alta põe o corpo dele abaixo da linha da base, como na referência), olhando reto para a base da máquina; desliza devagar para a esquerda. Linha
   máquina-piso da ficha: 49 % (0 a 0,7 s), 48 % (1,1 e 1,5 s). A câmera fica a 3,6 m dele (corpo atravessando o quadro, botas cortadas à
   esquerda, como na referência); com a linha da base a 49 %, as luzes da máquina ficam na borda de cima (a marca camT32,
   a 6 m, punha as luzes a 22 % mas o ladrão pequeno embaixo).
   Atenção (Atuação): na referência o corpo fica deitado ao longo da máquina (atravessando o quadro: botas à esquerda,
   cabeça à direita); a marca diz cabeça em -z. Esta câmera olha em -z para a frente da máquina, como na ficha. */
export const DURACAO = 1.517;
export const FOV = [55, 55];
export const TECLAS = [
  [0, [-8.9, 0.6, 6.3], [-8.9, 0.48, 2.5]],
  [0.4, [-9.03, 0.6, 6.3], [-9.03, 0.48, 2.5]],
  [0.7, [-9.12, 0.6, 6.3], [-9.12, 0.48, 2.5]],
  [1.1, [-9.25, 0.6, 6.3], [-9.25, 0.48, 2.5]],
  [1.517, [-9.4, 0.6, 6.3], [-9.4, 0.48, 2.5]],
];

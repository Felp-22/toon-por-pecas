/* Teclas de câmera do take 32 do caso mina-diamante (papel Câmera). [tempo, posição, alvo]; FOV [inicial, final].
Sala da máquina (ambienteSalaMaquina): máquina de triagem em (-8; 0; 1,4), frente em z = 2,5, vão de 0,48 embaixo,
   luzes em y ~ 2,35. Ladrão deitado de costas na marca ladraoDeitadoT32 (-9,4; 0; 2,7). Partida na marca camT32 do ambiente
   (-9,5; 0,5; 8,5), a 6 m da frente da máquina.
   Ficha: baixa (0,5 m; a ficha diz 0,3), olhando reto para a base da máquina; desliza devagar para a esquerda. Linha
   máquina-piso da ficha: 49 % (0 a 0,7 s), 48 % (1,1 e 1,5 s). Luzes a ~22 % (marca camT32).
   Atenção (Atuação): na referência o corpo fica deitado ao longo da máquina (atravessando o quadro: botas à esquerda,
   cabeça à direita); a marca diz cabeça em -z. Esta câmera olha em -z para a frente da máquina, como na ficha. */
export const DURACAO = 1.517;
export const FOV = [55, 55];
export const TECLAS = [
  [0, [-9.3, 0.5, 8.5], [-9.3, 0.5, 2.5]],
  [0.4, [-9.45, 0.5, 8.5], [-9.45, 0.5, 2.5]],
  [0.7, [-9.57, 0.5, 8.5], [-9.57, 0.5, 2.5]],
  [1.1, [-9.75, 0.5, 8.5], [-9.75, 0.5, 2.5]],
  [1.517, [-9.9, 0.5, 8.5], [-9.9, 0.5, 2.5]],
];

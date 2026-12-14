/* Teclas de câmera do take 32 do caso mina-diamante (papel Câmera). [tempo, posição, alvo]; FOV [inicial, final].
Sala da máquina (ambienteSalaMaquina): máquina de triagem em (-8; 0; 1,4), frente em z = 2,5, vão de 0,48 embaixo,
   luzes em y ~ 2,35. Ladrão deitado de costas perto da marca ladraoDeitadoT32 (-7,5; 0; 2,6).
   Ficha: rente ao piso (0,3 m), olhando reto para a base da máquina; desliza devagar para a esquerda. Linha
   máquina-piso da ficha: 49 % (0 a 0,7 s), 48 % (1,1 e 1,5 s). As luzes ficam mais altas no quadro (~10 %) que na
   referência (20-25 %): a máquina do ambiente é mais alta.
   Atenção (Atuação): na referência o corpo fica deitado ao longo da máquina (atravessando o quadro: botas à esquerda,
   cabeça à direita); a marca diz cabeça em -z. Esta câmera olha em -z para a frente da máquina, como na ficha. */
export const DURACAO = 1.517;
export const FOV = [60, 60];
export const TECLAS = [
  [0, [-7.4, 0.3, 6.6], [-7.4, 0.5, 2.5]],
  [0.4, [-7.55, 0.3, 6.6], [-7.55, 0.5, 2.5]],
  [0.7, [-7.67, 0.3, 6.6], [-7.67, 0.5, 2.5]],
  [1.1, [-7.85, 0.3, 6.6], [-7.85, 0.5, 2.5]],
  [1.517, [-8.0, 0.3, 6.6], [-8.0, 0.5, 2.5]],
];

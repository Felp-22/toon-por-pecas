/* Teclas de câmera do take 36 do caso mina-diamante (papel Câmera). [tempo, posição, alvo]; FOV [inicial, final].
Exterior do galpão (ambienteGalpao): porta de enrolar aberta em x = 4,4 (fachada em z = 6); carro-forte com a
   traseira para a porta, em (8,6; 0; 7,9). Guarda da lata sai da porta (marca guardaLata) e anda até a traseira do
   carro; o guarda de escolta entra pela esquerda (marca guardaEscolta).
   Ficha: baixa (1 m), olhando reto para a parede entre a porta (esquerda) e a traseira do carro-forte (direita);
   quase parada, com aproximação e giro leve para a direita. Pé da parede da ficha: ~60 %. Partida na marca camT36. */
export const DURACAO = 1.367;
export const FOV = [44, 44];
export const TECLAS = [
  [0, [4.0, 1.0, 15.5], [5.4, 1.4, 7.0]],
  [0.4, [4.08, 1.0, 15.2], [5.6, 1.4, 7.0]],
  [0.8, [4.15, 1.0, 14.95], [5.75, 1.4, 7.0]],
  [1.0, [4.2, 1.0, 14.8], [5.8, 1.4, 7.0]],
  [1.367, [4.25, 1.0, 14.55], [5.9, 1.4, 7.0]],
];

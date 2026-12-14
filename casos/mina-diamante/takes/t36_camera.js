/* Teclas de câmera do take 36 do caso mina-diamante (papel Câmera). [tempo, posição, alvo]; FOV [inicial, final].
   Exterior do galpão (ambienteGalpao): porta de enrolar aberta em x = 4,4 (fachada em z = 6); carro-forte com a
   traseira para a porta, em (8,6; 0; 7,9). Guarda da lata sai da porta (marca guardaLata) e anda até a traseira do
   carro; o guarda de escolta entra pela esquerda (marca guardaEscolta).
   Ficha: baixa (1 m), olhando reto para a parede entre a porta (esquerda) e a traseira do carro-forte (direita);
   quase parada, com aproximação e giro leve para a direita. Pé da parede da ficha: ~60 %. Olha na diagonal
   (+x, -z), do lado -x do carro: a marca camT36 ficava atrás do carro-forte, que tampava a porta. */
export const DURACAO = 1.367;
export const FOV = [48, 48];
export const TECLAS = [
  [0, [-4.97, 1.0, 12.84], [5.8, 1.25, 6.67]],
  [0.4, [-4.77, 1.0, 12.74], [5.95, 1.25, 6.72]],
  [0.8, [-4.57, 1.0, 12.64], [6.1, 1.25, 6.78]],
  [1.0, [-4.47, 1.0, 12.59], [6.15, 1.25, 6.8]],
  [1.367, [-4.32, 1.0, 12.49], [6.25, 1.25, 6.85]],
];

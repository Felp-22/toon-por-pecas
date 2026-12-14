/* Teclas de câmera do take 44 do caso mina-diamante (papel Câmera). [tempo, posição, alvo]; FOV [inicial, final].
   Corredor (ambienteCorredor): parede com lambri e porta aberta em (0,4; 0; -3); canto azul-marinho à esquerda
   (x = -2,4); ladrão disfarçado entra pela porta (marca ladraoNaPorta, (0,4; 0; -3,3)) e para perto da câmera em
   0,7 s (marca ladraoParado, (-0,2; 0; 0,6)).
   Ficha: parada na altura do peito, de frente para a porta; giro leve para acompanhar o ladrão; canto azul-marinho
   entra pela esquerda. Linha piso-parede da ficha: 77 % o take todo; topo do lambri ~56 %. A câmera fica 2,8 m à
   frente do ponto onde ele para (a marca camT44 ficava longe demais para o plano das coxas para cima). */
export const DURACAO = 1.167;
export const FOV = [44, 44];
export const TECLAS = [
  [0.0, [0.55, 1.3, 3.4], [0.35, 1.25, -3.0]],
  [0.3, [0.54, 1.3, 3.4], [0.05, 1.22, -3.0]],
  [0.6, [0.52, 1.3, 3.4], [-0.75, 1.12, -3.0]],
  [0.8, [0.5, 1.3, 3.4], [-1.3, 1.06, -3.0]],
  [1.167, [0.5, 1.3, 3.4], [-1.45, 1.05, -3.0]],
];

/* Teclas de câmera do take 20 do caso mina-diamante (papel Câmera). [tempo, posição, alvo]; FOV [inicial, final].
   Pátio dos aposentados (ambientePatioAposentados): fileiras a partir da origem para +x e -z; o primeiro caminhão a cair é o da vaga (0; 0; 0).
   Ficha: começa baixa (1 m) inclinada para baixo (horizonte a 22%), perto do primeiro caminhão; sobe e recua até a vista alta em diagonal do pátio cheio, sem horizonte. */
export const DURACAO = 1.217;
export const FOV = [52, 52];
export const TECLAS = [
  [0.0, [-1.3, 1.0, 3.9], [-0.5, -1.7, -6.1]],
  [0.2, [-1.35, 1.7, 4.8], [0.0, -2.2, -5.0]],
  [0.5, [-1.8, 4.2, 9.2], [2.6, -2.4, -3.5]],
  [0.9, [-2.4, 7.4, 11.4], [6.0, -2.4, -7.0]],
  [1.217, [-2.8, 9.4, 12.6], [8.0, -2.6, -9.0]],
];

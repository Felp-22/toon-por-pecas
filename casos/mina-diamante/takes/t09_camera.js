/* Teclas de câmera do take 9 do caso mina-diamante (papel Câmera). [tempo, posição, alvo]; FOV [inicial, final].
   Saída do posto (ambienteSaidaPosto, portas de vidro em z = 4,78): ladrão para 0,42 m atrás das portas (z ~ 5,2, x = 0,5), vindo de +z para -z (página t09.js).
   Ficha: do lado da saída do pórtico, na altura do peito, olhando reto para o ladrão de corpo inteiro; parada; empurrão muito leve de 0,1 s ao fim. Câmera em x = 0,3 para a coluna -x do pórtico ficar na borda direita; recuada (z ~1,2) para o capacete ficar a ~22% do topo, com folga (correção da revisão).
   Borda vermelha das portas a ~48% (ficha 47 a 49%). */
export const DURACAO = 0.8;
export const FOV = [44, 44];
export const TECLAS = [
  [0.0, [0.3, 1.25, 1.2], [0.45, 1.18, 8.0]],
  [0.1, [0.3, 1.25, 1.2], [0.45, 1.18, 8.0]],
  [0.4, [0.3, 1.25, 1.3], [0.45, 1.18, 8.0]],
  [0.8, [0.3, 1.25, 1.45], [0.45, 1.18, 8.0]],
];

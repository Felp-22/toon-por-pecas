/* Teclas de câmera do take 9 do caso mina-diamante (papel Câmera). [tempo, posição, alvo]; FOV [inicial, final].
   Saída do posto (ambienteSaidaPosto, portas de vidro em z = 4,78): ladrão para 0,42 m atrás das portas (z ~ 5,2, x = 0,5), vindo de +z para -z (página t09.js).
   Ficha: do lado da saída do pórtico, na altura do peito, olhando reto para o ladrão de corpo inteiro; parada; empurrão muito leve de 0,1 s ao fim. Câmera em x = 0,3 para a coluna -x do pórtico ficar na borda direita.
   Borda vermelha das portas a ~48% (ficha 47 a 49%). */
export const DURACAO = 0.8;
export const FOV = [54, 52];
export const TECLAS = [
  [0.0, [0.3, 1.22, 2.0], [0.48, 1.12, 5.4]],
  [0.1, [0.3, 1.22, 2.0], [0.48, 1.12, 5.4]],
  [0.4, [0.3, 1.22, 2.1], [0.48, 1.12, 5.4]],
  [0.8, [0.3, 1.22, 2.25], [0.48, 1.12, 5.4]],
];

/* Teclas de câmera do take 6 do caso mina-diamante (papel Câmera). [tempo, posição, alvo]; FOV [inicial, final].
   Saída do posto (ambienteSaidaPosto, sem pórtico): ladrão na marca ladraoT06 (0,35; 0; 11) olhando -z; guarda na marca guardaT06 (0,3; 0; 8,4) de costas para a câmera.
   Ficha: por cima do ombro do guarda (câmera à direita dele, -x, rente à cabeça), plano médio do ladrão do capacete à cintura; empurrão lento contínuo deslizando para a direita do quadro (-x); a cabeça do guarda sai pela borda esquerda.
   Lente fechada (30 graus) para o ladrão ficar do tamanho da referência com a câmera atrás do guarda (2,6 m entre os dois).
   Desvio conhecido (geometria do ambiente): a parede da porta MINA fica 2 m atrás do ladrão; com ele do tamanho da referência, a linha piso-parede cai abaixo do quadro (ficha: 69 a 70%) e a placa MINA fica acima do topo. */
export const DURACAO = 0.984;
export const FOV = [30, 30];
export const TECLAS = [
  [0.0, [-0.21, 1.92, 7.4], [0.33, 1.72, 11.0]],
  [0.3, [-0.26, 1.92, 7.5], [0.31, 1.71, 11.0]],
  [0.6, [-0.31, 1.92, 7.6], [0.29, 1.7, 11.0]],
  [0.984, [-0.36, 1.92, 7.72], [0.27, 1.69, 11.0]],
];

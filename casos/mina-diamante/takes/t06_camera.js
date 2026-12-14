/* Teclas de câmera do take 6 do caso mina-diamante (papel Câmera). [tempo, posição, alvo]; FOV [inicial, final].
   Saída do posto (ambienteSaidaPosto, sem pórtico): ladrão na marca ladraoT06 (0,35; 0; 11) olhando -z; guarda na marca guardaT06 (0,3; 0; 8,4) de costas para a câmera.
   Ficha: por cima do ombro do guarda (câmera à direita dele, -x, rente à cabeça), plano médio do ladrão do capacete à cintura; empurrão lento contínuo deslizando para a direita do quadro (-x); a cabeça do guarda sai pela borda esquerda.
   Lente de 42 graus, inclinada um pouco para cima, para o alto da porta e a placa MINA entrarem no topo (placa a ~17%, ficha 22 a 25%; correção da revisão).
   Desvio conhecido (geometria do ambiente): a parede da porta MINA fica 2 m atrás do ladrão; para caber a placa, o ladrão fica menor que na referência (capacete a ~45%, ficha 33 a 36%) e a linha piso-parede cai abaixo do quadro (ficha 69 a 70%). */
export const DURACAO = 0.984;
export const FOV = [42, 42];
export const TECLAS = [
  [0.0, [-0.4, 1.9, 7.55], [0.33, 2.08, 11.17]],
  [0.3, [-0.45, 1.9, 7.63], [0.32, 2.075, 11.17]],
  [0.6, [-0.5, 1.9, 7.71], [0.31, 2.07, 11.17]],
  [0.984, [-0.55, 1.9, 7.8], [0.3, 2.065, 11.17]],
];

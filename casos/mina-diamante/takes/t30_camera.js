/* Teclas de câmera do take 30 do caso mina-diamante (papel Câmera). [tempo, posição, alvo]; FOV [inicial, final].
   Exterior do galpão (ambienteGalpao): fachada em z = 6; porta de enrolar em x = 4,4; placa de vagas em (2,9; 0; 6,35);
   tambores verde (0,5; 7,5), azul (1,3; 7,0) e vermelho (2,6; 7,2). Ladrão na marca ladraoT30: agachado atrás do
   tambor azul em (1,3; 0; 6,45) até 1,4 s, depois em pé em (2,0; 0; 6,55).
   Ficha: baixa, longe, parede na diagonal fugindo para a direita; avança para o ladrão e a placa num movimento
   contínuo, terminando quase de frente para a placa (placa grande no alto, tambor vermelho tapando as pernas).
   Placa da ficha: 55-62 % (0 s), 52-62 (0,8), 48-60 (1,4), 41-57 (2,0), 35-54 % (2,43). A câmera faz um arco para a
   direita para chegar de frente à placa, como no fim da referência. */
export const DURACAO = 2.467;
export const FOV = [43, 46];
export const TECLAS = [
  [0, [-5.25, 1.4, 13.5], [2.13, 2.2, 6.23]],
  [0.8, [-3.0, 1.4, 12.9], [2.2, 2.0, 6.2]],
  [1.4, [-0.4, 1.35, 12.0], [2.35, 1.75, 6.1]],
  [2.0, [2.8, 1.3, 11.0], [2.5, 1.5, 6.0]],
  [2.467, [4.76, 1.25, 10.44], [2.53, 1.45, 5.98]],
];

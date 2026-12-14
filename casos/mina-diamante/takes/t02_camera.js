/* Teclas de câmera do take 2 do caso mina-diamante (papel Câmera). [tempo, posição, alvo]; FOV [inicial, final].
   Pátio (ambientePatio): caixote na origem (tampo em y = 0,42), ladrão vem de -z para +z até (0,19; 0; -0,49),
   apoia a bota no caixote e sai para +z (pórtico em z = 11).
   Ficha: começa à frente do ladrão, baixa, olhando para ele que vem andando; avança e desce seguindo a bota até o
   close da boca do cano (1,6 s); sobe com ele até o rosto (2,0 a 2,2 s); passa para trás dele (2,4 s) e o segue
   olhando para a saída (2,9 s). Horizonte da ficha: 48 % (0 s), 45 % (0,6), 41 % (1,0), 45 % (1,6 e 2,0),
   35 % (2,4), 47 % (2,9). A tecla de 2,3 s não está na ficha: é o ponto de passagem pelo lado +x (o lado -x tem a esteira), para a câmera
   dar a volta no ladrão sem atravessar o corpo dele. */
export const DURACAO = 3.0;
export const FOV = [42, 50];
export const TECLAS = [
  [0.0, [0.4, 1.2, 2.6], [0.05, 1.15, -6]],
  [0.6, [0.4, 1.15, 2.35], [0.15, 1.05, -3]],
  [1.0, [0.4, 1.05, 1.95], [0.1, 0.85, -1.5]],
  [1.6, [0.4, 0.95, 1.4], [0.05, 0.75, -0.3]],
  [2.0, [0.45, 1.25, 1.6], [0.15, 1.2, -1.5]],
  [2.2, [0.5, 1.7, 1.9], [0.2, 1.7, -2]],
  [2.3, [2.4, 1.5, -0.5], [0.2, 1.3, -0.45]],
  [2.4, [0.5, 1.3, -2.4], [0.25, 1.05, 0.6]],
  [3.0, [0.05, 1.9, -3.4], [0.3, 1.75, 8]],
];

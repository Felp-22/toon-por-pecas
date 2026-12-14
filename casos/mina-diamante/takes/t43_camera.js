/* Teclas de câmera do take 43 do caso mina-diamante (papel Câmera). [tempo, posição, alvo]; FOV [inicial, final].
   Sala de compra (montarSala da Atuação): comprador de chapéu-coco sentado do lado de lá; medido com a sonda
   (teste_camera/sonda.html): cabeça em (0,56; 1,35; -1,32), olhando para o diamante na direção (-0,61; -0,26; 0,75),
   olho direito dele em (0,42; 1,36; -1,22). A câmera fica de 0,6 a 0,5 m na frente desse olho, um pouco abaixo, com o olho a ~77 %.
   Ficha: close extremo do rosto, na altura do olho, de frente e um pouco de baixo; copa do chapéu de 0 a ~60 %,
   olho direito dele a ~77 %; empurrão muito lento para o olho com leve subida. Aba do chapéu da ficha: 60 % (0 s),
   61 (0,4), 65 (0,8), 68 % (1,1). */
export const DURACAO = 1.2;
export const FOV = [40, 40];
export const TECLAS = [
  [0, [0.04, 1.31, -0.759], [0.45, 1.49, -1.26]],
  [0.4, [0.06, 1.312, -0.785], [0.45, 1.485, -1.26]],
  [0.8, [0.083, 1.314, -0.812], [0.45, 1.478, -1.26]],
  [1.2, [0.103, 1.315, -0.836], [0.45, 1.47, -1.26]],
];

/* Teclas de câmera do take 43 do caso mina-diamante (papel Câmera). [tempo, posição, alvo]; FOV [inicial, final].
Sala de compra (ambienteSalaCompra): comprador de chapéu-coco sentado na marca compradorChapeu (2,78; 0; -1,68),
   virado para +z e um pouco para -x (rotation.y ~ -0,34).
   Ficha: close extremo do rosto, na altura do olho, de frente e um pouco de baixo; copa do chapéu de 0 a ~60 %,
   olho direito dele a ~77 %; empurrão muito lento para o olho com leve subida. Aba do chapéu da ficha: 60 % (0 s),
   61 (0,4), 65 (0,8), 68 % (1,1). */
export const DURACAO = 1.2;
export const FOV = [30, 30];
export const TECLAS = [
  [0, [2.6, 1.38, -1.14], [2.85, 1.45, -1.84]],
  [0.4, [2.61, 1.385, -1.16], [2.85, 1.45, -1.84]],
  [0.8, [2.62, 1.4, -1.19], [2.85, 1.44, -1.84]],
  [1.2, [2.63, 1.415, -1.22], [2.85, 1.43, -1.84]],
];

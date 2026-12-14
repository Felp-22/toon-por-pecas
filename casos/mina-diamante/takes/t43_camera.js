/* Teclas de câmera do take 43 do caso mina-diamante (papel Câmera). [tempo, posição, alvo]; FOV [inicial, final].
Sala de compra (ambienteSalaCompra): comprador de chapéu-coco sentado na marca compradorChapeu (0,57; 0; -1,22),
   virado para +z (giro 0,068); cabeça em ~(0,57; 1,36; -1,21), olho direito dele em ~(0,5; 1,4; -1,0).
   Ficha: close extremo do rosto, na altura do olho, de frente e um pouco de baixo; copa do chapéu de 0 a ~60 %,
   olho direito dele a ~77 %; empurrão muito lento para o olho com leve subida. Aba do chapéu da ficha: 60 % (0 s),
   61 (0,4), 65 (0,8), 68 % (1,1). */
export const DURACAO = 1.2;
export const FOV = [40, 40];
export const TECLAS = [
  [0, [0.48, 1.36, -0.62], [0.5, 1.55, -1.2]],
  [0.4, [0.482, 1.365, -0.65], [0.5, 1.555, -1.2]],
  [0.8, [0.485, 1.375, -0.68], [0.5, 1.56, -1.2]],
  [1.2, [0.49, 1.385, -0.71], [0.5, 1.565, -1.2]],
];

/* Teclas de câmera do take 3 do caso mina-diamante (papel Câmera). [tempo, posição, alvo]; FOV [inicial, final].
   Posto de segurança (ambientePostoSeguranca): parede do fundo em z = 0; fila olhando para -z; ladrão em (-3,2; 0; 3,7)
   de frente para +z; guarda em (-3,15; 0; 4,35) de costas para a câmera.
   Ficha: começa atrás e à direita da fila, na altura da cabeça, olhando na diagonal para a parede; desliza para a
   esquerda ao longo da fila e avança; termina atrás e à direita do guarda (lado -x, a direita dele), olhando por cima
   do ombro para o ladrão, e desce um pouco quando o guarda se abaixa. A tecla de 0,9 s não está na ficha: segura o trabalhador de capacete branco no centro do quadro durante o
   deslize (como na grade de 0,8 s). Linha piso-parede da ficha: 62 % (0 s),
   64 % (0,6), 67 % (1,2), 70 % (1,8), 75 % (2,8). */
export const DURACAO = 2.867;
export const FOV = [58, 58];
export const TECLAS = [
  [0.0, [2.2, 2.1, 5.6], [-0.5, 1.5, 0.9]],
  [0.6, [0.9, 2.05, 5.8], [-1.0, 1.4, 1.6]],
  [0.9, [-0.6, 2.02, 6.0], [-0.9, 1.4, 2.3]],
  [1.2, [-3.8, 1.9, 6.6], [-3.0, 1.35, 3.3]],
  [1.8, [-4.8, 1.75, 6.6], [-3.05, 1.4, 3.6]],
  [2.867, [-4.85, 1.55, 6.3], [-3.05, 1.3, 3.6]],
];

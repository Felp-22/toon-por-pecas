/* Teclas de câmera do take 31 do caso mina-diamante (papel Câmera). [tempo, posição, alvo]; FOV [inicial, final].
Sala da máquina (ambienteSalaMaquina), marca ladraoAndaT31: ladrão de macacão anda em +x em z = 3,2, de x = -4,5
   (parado até 0,2 s) até x = 1,2 em 1,767 s (velocidade constante, cerca de 3,6 m/s); o guarda passa entre a câmera e
   ele, em z ~ 5, da esquerda para a direita, saindo do quadro até 0,8 s.
   Ficha: de lado, na altura do peito, a uns 3 m, olhando para a parede; travelling para a direita que alcança a
   velocidade do ladrão e o mantém no centro a partir de 1,0 s. Faixa listrada da ficha: 41-45 % (fica a ~43 %).
   A câmera fica em z = 6,2, à frente do guarda (z = 5), para ele passar grande em primeiro plano sem a câmera
   entrar nele. Se a Atuação mudar a velocidade do ladrão, as teclas de 1,0 a 1,767 s seguem x = posição dele. */
export const DURACAO = 1.767;
export const FOV = [58, 58];
export const TECLAS = [
  [0, [-4.8, 1.25, 6.2], [-4.8, 1.2, 3.2]],
  [0.3, [-4.65, 1.25, 6.2], [-4.65, 1.2, 3.2]],
  [0.6, [-3.3, 1.25, 6.2], [-3.3, 1.2, 3.2]],
  [1.0, [-1.59, 1.25, 6.2], [-1.59, 1.2, 3.2]],
  [1.5, [0.25, 1.25, 6.2], [0.25, 1.2, 3.2]],
  [1.767, [1.25, 1.25, 6.2], [1.25, 1.2, 3.2]],
];

/* Teclas de câmera do take 31 do caso mina-diamante (papel Câmera). [tempo, posição, alvo]; FOV [inicial, final].
   Sala da máquina (ambienteSalaMaquina), caminho do ladrão na página da Atuação (t31.js): de macacão, anda em +x em
   z = 3,2, de x = 0 (parado até 0,2 s, acelera até 1,8 m/s em 0,25 s) até x ~ 2,6 em 1,767 s, passando por baixo da
   placa SÓ AUTORIZADOS (x = 2,6); o guarda passa entre a câmera e ele, em z = 5, da esquerda para a direita.
   Ficha: de lado, na altura do peito, a uns 3 m, olhando para a parede; travelling para a direita que alcança a
   velocidade do ladrão e o mantém no centro a partir de 1,0 s. Faixa listrada da ficha: 41-45 % (fica a ~43 %).
   A câmera fica em z = 6,2, à frente do guarda (z = 5), para ele passar grande em primeiro plano sem a câmera
   entrar nele. As teclas seguem x = posição dele: -0,3 (0 s, ele um pouco à direita do centro), 1,21 (1,0 s), 2,1 (1,5 s), 2,6 (fim). */
export const DURACAO = 1.767;
export const FOV = [58, 58];
export const TECLAS = [
  [0, [-0.3, 1.25, 6.2], [-0.3, 1.2, 3.2]],
  [0.3, [-0.26, 1.25, 6.2], [-0.26, 1.2, 3.2]],
  [0.6, [0.35, 1.25, 6.2], [0.35, 1.2, 3.2]],
  [1.0, [1.21, 1.25, 6.2], [1.21, 1.2, 3.2]],
  [1.5, [2.1, 1.25, 6.2], [2.1, 1.2, 3.2]],
  [1.767, [2.6, 1.25, 6.2], [2.6, 1.2, 3.2]],
];

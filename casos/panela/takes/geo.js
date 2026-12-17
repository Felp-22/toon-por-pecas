/* Medidas do caso panela, sem three.js (o Node lê também: câmera e assuntos usam estes números). Unidade: metro.
   A panela fica no eixo x = 0, apoiada na grade do fogão em y = 0, cortada no plano z = 0 (depois do corte só existe a
   metade de trás). Perfis em (r, y), metade direita, fechados e no sentido anti-horário (normais para fora): deles saem
   a face cortada (espelhada para x < 0) e a meia volta de torno (a metade de trás de cada peça redonda).
   Modelo: panela doméstica de 4,5 L, pressão de trabalho de 80 kPa (manual Tramontina, ver roteiro-fontes.md).
   Folgas: nenhuma face de uma peça encosta na face de outra (mínimo 0,2 mm), para não brigar na tela (z-fighting). */
export const cl = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const ret = (x0, y0, x1, y1) => [[x0, y0], [x1, y0], [x1, y1], [x0, y1]];

/* corpo: fundo grosso, parede, aba de cima (a tampa engata por baixo dela) */
export const RI = 0.110, RO = 0.118, ALT = 0.158;
export const CORPO = [[0, 0], [0.106, 0], [RO, 0.012], [RO, 0.148], [0.128, 0.150], [0.128, ALT], [RI, ALT], [RI, 0.012], [0, 0.012]];
export const FUNDO = 0.012, AGUA = 0.075;
/* tampa (gira e sobe junto: borracha, pinos, peso e alça vão com ela) */
export const TY0 = 0.168, TY1 = 0.176;
export const TAMPA = [[0.0065, TY0], [0.130, TY0], [0.130, 0.149], [0.136, 0.149], [0.136, TY1], [0.0065, TY1]];
/* janela da saia, só do lado direito do corte: por ali a borracha sai no último recurso */
export const JANELA = [0.149, 0.166];
export const XS = 0.065, XT = -0.095;   /* válvula de segurança e trava */
/* face cortada da tampa: furos do pino central (0,0065), da segurança (0,0045) e da trava (0,0035) */
export const TAMPA_CORTE = [
  ret(0.0065, TY0, XS - 0.0045, TY1),
  [[XS + 0.0045, TY0], [0.130, TY0], [0.130, JANELA[1]], [0.136, JANELA[1]], [0.136, TY1], [XS + 0.0045, TY1]],
  ret(XT + 0.0035, TY0, -0.0065, TY1),
  [[-0.130, TY0], [XT - 0.0035, TY0], [XT - 0.0035, TY1], [-0.136, TY1], [-0.136, 0.149], [-0.130, 0.149]],
];
/* ganchos (baioneta): pedaços da saia que entram por baixo da aba do corpo; somem do plano do corte quando a tampa gira */
export const GANCHOS = [
  [[0.121, 0.140], [0.136, 0.140], [0.136, JANELA[0]], [0.130, JANELA[0]], [0.130, 0.146], [0.121, 0.146]],
  [[-0.121, 0.140], [-0.121, 0.146], [-0.130, 0.146], [-0.130, 0.149], [-0.136, 0.149], [-0.136, 0.140]],
];
/* borracha de vedação: na boca do corpo, presa entre a chapa e a saia */
export const BORRACHA = [[0.112, 0.1585], [0.129, 0.1585], [0.129, 0.1678], [0.112, 0.1678]];
export function borrachaSaindo(u) {   /* face cortada do lado direito: a língua sai pela janela (u de 0 a 1) */
  if (u < 0.01) return BORRACHA;
  const x = 0.129, e = 0.018 * u;
  return [[0.112, 0.1585], [x, 0.1585], [x, 0.1545], [x + e * 0.8, 0.1535], [x + e, 0.1575], [x + e * 0.85, 0.1625], [x, 0.1655], [x, 0.1678], [0.112, 0.1678]];
}
/* pino de saída do vapor (centro, preso na tampa por uma porca) e peso (válvula de trabalho) em cima dele */
export const PINO = [[0.003, 0.160], [0.012, 0.160], [0.012, 0.1678], [0.006, 0.1678], [0.006, 0.200], [0.003, 0.200]];
export const PESO = [[0, 0.2002], [0.008, 0.2002], [0.008, 0.186], [0.020, 0.186], [0.022, 0.191], [0.022, 0.213], [0.016, 0.221], [0.006, 0.223], [0.006, 0.233], [0.0085, 0.235], [0.0085, 0.240], [0, 0.240]];
export const SOBE_PESO = 0.004;
/* válvula de segurança (x = XS): bucha na tampa e pino com chapéu assentado nela; a pressão alta empurra o pino para cima */
export const BUCHA = [[0.004, 0.172], [0.010, 0.172], [0.010, 0.183], [0.004, 0.183]];
export const PINO_SEG = [[0, 0.158], [0.006, 0.158], [0.006, 0.161], [0.0025, 0.161], [0.0025, 0.1832], [0.008, 0.1832], [0.008, 0.1875], [0.005, 0.190], [0, 0.190]];
export const SOBE_SEG = 0.006;
/* trava (válvula interna de fechamento, x = XT): a pressão empurra o pino para cima, até o encaixe da alça do corpo */
export const PINO_TRAVA = [[0, 0.150], [0.008, 0.150], [0.008, 0.154], [0.003, 0.154], [0.003, 0.1805], [0.0055, 0.1805], [0.0055, 0.183], [0, 0.183]];
export const SOBE_TRAVA = 0.011;
/* alça do corpo (esquerda), com o braço que passa por cima da tampa e tem o encaixe da trava (x -0,101 a -0,089) */
export const ALCA_CORPO = [[-0.117, 0.112], [-0.29, 0.116], [-0.30, 0.126], [-0.29, 0.137], [-0.155, 0.137], [-0.155, 0.198], [-0.084, 0.198], [-0.084, 0.190],
  [-0.089, 0.190], [-0.089, 0.1955], [-0.101, 0.1955], [-0.101, 0.190], [-0.144, 0.190], [-0.144, 0.134], [-0.117, 0.132]];
/* alça da tampa (direita) */
export const ALCA_TAMPA = [[0.100, 0.174], [0.27, 0.178], [0.282, 0.188], [0.27, 0.198], [0.112, 0.194], [0.100, 0.186]];

/* espelha um perfil fechado (r, y): encostado no eixo nas duas pontas vira um polígono só; senão, dois */
export function espelhado(p) {
  const esq = p.map(([r, y]) => [-r, y]).reverse();
  if (p[0][0] === 0 && p[p.length - 1][0] === 0) return [[...p, ...esq.slice(1, -1)]];
  return [p, esq];
}
/* pontos do mundo (tampa fechada) para câmera, assuntos e rótulos */
export const PT = {
  panela: [0, 0.10, 0], agua: [0, 0.045, 0], vapor: [0, 0.125, 0], peso: [0, 0.213, 0], furo: [0, 0.172, 0],
  seg: [XS, 0.186, 0], janela: [0.133, 0.157, 0], borracha: [0.12, 0.163, 0], trava: [XT, 0.188, 0], fogo: [0, -0.02, 0], feijao: [0.02, 0.025, 0],
};

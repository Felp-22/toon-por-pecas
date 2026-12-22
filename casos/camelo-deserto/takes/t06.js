/* Take 6 (olho bem de perto): o olho está cheio de grãos; em "pálpebra" a película clara aponta no canto; em "varre" ela passa de lado
   por cima do olho empurrando os grãos; em "fora" os grãos saem voando e o olho fica aberto e limpo. A tempestade enfraquece até o fim. */
import { lerp, suave, rampa } from '../motor2d.js';
import { ceu, nuvem, dunas, chao, tempestade } from '../pecas/cenario.js';
import { cabeca, naTela, jato, OLHO, R_OLHO } from '../pecas/cabeca.js';

const HZ = 1260, S = 3.6, OX = 530, OY = 760, TOMBA = .1, VEL = 1.2, VIAGEM = .6 / VEL;                  // o olho fica em (OX, OY) na tela
export function t06(ctx, t, D, F) {
  const pal = D(12, 'pálpebra'), varre = D(12, 'varre'), fora = D(12, 'fora');
  const forca = lerp(1, .25, suave(t, pal.a, F.ate));
  const o = { horizonte: HZ, yPes: 1700, desloca: 0, t, tempestade: forca };
  ceu(ctx, { ...o, sol: [300, 300], raiosDe: [300, 300], raioDe: -.2, raios: .8 }); nuvem(ctx, 880 - (t - F.de) * 12, 380, 1.4, forca); dunas(ctx, { ...o, altura: 1.6 }); chao(ctx, o);
  tempestade(ctx, t, forca);
  const limpo = suave(t, fora.a, fora.a + .25), aponta = suave(t, pal.a, pal.a + .22);
  const palpebra3 = (.3 * aponta + .7 * suave(t, varre.a, Math.max(varre.b, varre.a + .25))) * (1 - suave(t, fora.a + .02, fora.a + .3));
  const incomodo = 1 - suave(t, varre.a, varre.b);                                          // enquanto a areia está no olho ele aperta e treme
  const p0 = naTela({ x: 0, y: 0, s: S, giro: TOMBA }, OLHO);
  const c = { x: OX - p0[0] + Math.sin(t * 66) * 4 * incomodo, y: OY - p0[1] + Math.sin((t - F.de) * 2.3) * 7, s: S, t, giro: TOMBA + Math.sin((t - F.de) * 11) * .006 * incomodo, pescoco: false,
    olhoFechado: lerp(.3 + .12 * incomodo * (.5 + .5 * Math.sin(t * 19)), 0, limpo), palpebra3, graosOlho: 1, graosSaem: rampa(t, fora.a, fora.a + .5) };
  cabeca(ctx, c);
  const alvo = naTela(c, OLHO);
  jato(ctx, t, alvo, { n: 5, vel: VEL, ate: pal.a - VIAGEM, raio: 15, dist: 640, abre: 380, alvoLarg: R_OLHO * S * 1.2, alvoAlt: R_OLHO * S * .5, semente: 8 });   // os últimos grãos ainda entram
  // brilho de olho limpo
  const br = suave(t, fora.a + .22, fora.a + .34) * (1 - suave(t, fora.a + .42, fora.a + .62));
  if (br > 0) { const bx = alvo[0] + R_OLHO * S * .4, by = alvo[1] - R_OLHO * S * .3, L = 62 * br; ctx.save(); ctx.fillStyle = `rgba(255,255,255,${br})`; ctx.beginPath();
    ctx.moveTo(bx, by - L); ctx.quadraticCurveTo(bx, by, bx + L, by); ctx.quadraticCurveTo(bx, by, bx, by + L); ctx.quadraticCurveTo(bx, by, bx - L, by); ctx.quadraticCurveTo(bx, by, bx, by - L); ctx.fill(); ctx.restore(); }
  tempestade(ctx, t, forca * .36);
}

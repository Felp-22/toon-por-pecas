/* Base dos planos abertos do fim (13 a 17): mesmo deserto, mesmo bicho de pernas longas do fim do plano 3. */
import { W, H } from '../motor2d.js';
import { ceu, nuvem, dunas, chao, sombra } from '../pecas/cenario.js';
export const HZ = 640, Y_PES = 1300, X = 375, S = .74;
const PEDRAS = [{ tipo: 'pedra', x: 640, y: 905, s: 1.3 }, { tipo: 'pedra', x: 300, y: 1690 }, { tipo: 'pedra', x: 980, y: 1180, s: .9 }];
const TUFOS = [{ tipo: 'tufo', x: 1440, y: 1130, s: .8, semente: 2 }, { tipo: 'tufo', x: 760, y: 1248, s: .75, semente: 6 }, { tipo: 'tufo', x: 900, y: 1760, semente: 7 }];
export function fundoAberto(ctx, t, e = {}) {
  const o = { horizonte: HZ, yPes: Y_PES, desloca: e.desloca || 0, t, objetos: e.semCapim ? PEDRAS : [...PEDRAS, ...TUFOS], calor: e.calor || 0, calorNoLugar: true, calorBorda: 120, calorTopo: Y_PES - 40 };
  ceu(ctx, { ...o, sol: [360, 330], raiosDe: [360, 330], raioDe: -.2, raios: .8 });
  const na = e.nuvem ?? 1; if (na > 0) { ctx.save(); ctx.globalAlpha = na; nuvem(ctx, 760 - t * 6 % 400, 345, 1.1); nuvem(ctx, 980 - t * 4 % 300, 480, .75); ctx.restore(); }   // nuvem: 0 limpa o céu (para o texto do fecho)
  dunas(ctx, o); chao(ctx, o); sombra(ctx, X + 30, Y_PES + 8, 300, 24, .3); if (e.sombraForte > 0) sombra(ctx, X + 30, Y_PES + 10, 330, 30, .34 * e.sombraForte);
  return o;
}
export const bicho = (t, e = {}) => ({ x: X, y: Y_PES, s: S, perna: 2, pescoco: 'longo', pe: 'largo', fase: .08, passo: 80, balanco: 3, t, cabecaBaixa: .12, agacha: Math.sin(t * 2.2) * 2.5, saida: {}, ...e });

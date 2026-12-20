/* Take 1 (plano aberto): o bicho atarracado anda no deserto, os pés afundam e ele atola. */
import { W, H, lerp, suave, camera, poeira, acaso, linear } from '../motor2d.js';
import { ceu, nuvem, dunas, chao, sombra } from '../pecas/cenario.js';
import { animal } from '../pecas/animal.js';

const HZ = 600, Y_PES = 1292, X = 488, S = 1.12, V0 = 215;
const OBJ = [{ tipo: 'tufo', x: 1700, y: 690, s: 1.5, semente: 3 }, { tipo: 'pedra', x: 900, y: 745, s: 1.6 }, { tipo: 'tufo', x: 2600, y: 880, s: 1.3, semente: 8 }, { tipo: 'pedra', x: 2100, y: 1010 }, { tipo: 'pedra', x: 760, y: 1640 }, { tipo: 'tufo', x: 1900, y: 1700, semente: 5 }, { tipo: 'pedra', x: 1500, y: 1820 }];
const freio = t => 1 - suave(t, 1.95, 3.7);                       // a marcha morre quando os pés afundam
function andado(t) { let x = 0; const p = 1 / 90; for (let k = 0; k < t; k += p) x += V0 * freio(k) * Math.min(p, t - k); return x; }

export function t01(ctx, t, D) {
  const afunda = 46 * suave(t, D(2, 'mas').a, D(2, 'areia').a + .2) + 80 * suave(t, D(3, 'cada').a - .1, 5.76);   // começa a afundar no 'Mas' e só para no corte
  const luta = suave(t, 2.2, 3.7), passo = lerp(120, 24, luta), d = andado(t);
  const fase = d / 200 + .62 * Math.max(0, t - 3.3) * luta + .1;
  const o = { horizonte: HZ, yPes: Y_PES, desloca: d * S, t, objetos: OBJ };
  ctx.save(); camera(ctx, lerp(1, 1.03, suave(t, 0, 5.76)), X + 40, Y_PES);
  ceu(ctx, { ...o, raiosDe: [W + 80, -120], raioDe: 1.9 });
  nuvem(ctx, 200 - t * 5, 96, 1.25); nuvem(ctx, 840 - t * 5, 150, .9);
  dunas(ctx, o); chao(ctx, o);
  sombra(ctx, X, Y_PES + 8, 400, 34, .3);
  const a = animal(ctx, { x: X, y: Y_PES, s: S, perna: 1, pescoco: 'saindo', pe: 'casco', fase, passo, ergue: lerp(44, 74, luta), afunda, t,
    agacha: Math.max(0, afunda - 8) + 30 * suave(t, 4.0, 5.4) - 13 * suave(t, 4.85, 5.0) * Math.pow(Math.max(0, Math.sin((t - 4.9) * 9)), 2),   // atolado, ainda tenta sair e cai de volta
    inclina: .04 * suave(t, 3.9, 5.3) + .014 * Math.sin(t * 8.5) * suave(t, 4.0, 4.8), balanco: lerp(4, 7, luta) });
  chao(ctx, o, Y_PES + 5, 4);                                       // areia da frente: esconde o que afundou
  sombra(ctx, X, Y_PES + 16, 400, 22, .18 * suave(t, 2.0, 3.6));
  a.pernas.forEach((p, i) => {                                       // poeira de cada pisada e da areia remexida
    const u = ((fase + p.df) % 1 + 1) % 1, px = X + (p.hx + passo * (.5 - u / .6)) * S;
    poeira(ctx, px, Y_PES + 4, u / .55, Math.floor(fase + p.df) * 13 + i * 5, { escala: p.longe ? .7 : .95, alfa: .5 });
    if (afunda > 3) { const m = suave(afunda, 3, 70), mx = X + (p.hx + 6) * S;                                   // a areia amontoa em volta de cada perna
      ctx.fillStyle = linear(ctx, 0, Y_PES - 30 * m, 0, Y_PES + 14, [[0, '#F6DC9C'], [1, '#E4BC6C']]); ctx.beginPath(); ctx.ellipse(mx, Y_PES + 12, (58 + 34 * m) * S, (16 + 30 * m) * S, 0, Math.PI, 0); ctx.fill();
      ctx.strokeStyle = 'rgba(160,110,45,.45)'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.ellipse(mx, Y_PES + 12, (58 + 34 * m) * S, (16 + 30 * m) * S, 0, Math.PI * 1.08, Math.PI * 1.92); ctx.stroke();
      poeira(ctx, X + p.hx * S, Y_PES + 2, (t * 1.5 + i * .31) % 1, Math.floor(t * 1.5 + i * .31) * 7 + i * 3, { escala: 1.3, alfa: .8 * suave(t, 1.9, 2.5), abre: .8, n: 8 }); }
  });
  ctx.restore();
}

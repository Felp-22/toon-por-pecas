/* Take 3 (plano aberto): a barriga sofre perto da areia quente; com pernas longas o corpo sobe para longe dela; depois chega a tempestade de areia. */
import { W, H, lerp, clamp, suave, camera, poeira, linear, radial, acaso } from '../motor2d.js';
import { ceu, nuvem, dunas, chao, sombra, ondasDeCalor, tempestade } from '../pecas/cenario.js';
import { animal } from '../pecas/animal.js';
import { termometro } from '../pecas/hud.js';

const HZ = 640, Y_PES = 1300, X = 375, S = .74, T0 = 12.6, PASSO = 80, CICLOS = .6;
const OBJ = [{ tipo: 'tufo', x: 1440, y: 1130, s: .8, semente: 2 }, { tipo: 'tufo', x: 760, y: 1248, s: .75, semente: 6 }, { tipo: 'pedra', x: 640, y: 905, s: 1.3 }, { tipo: 'pedra', x: 300, y: 1690 }, { tipo: 'tufo', x: 900, y: 1760, semente: 7 }];
/* A frente da tempestade: um paredão de poeira que entra pela direita antes de o véu cobrir tudo. k de 0 a 1. */
function paredao(ctx, t, k) {
  if (k <= 0 || k >= 1) return;
  const x0 = lerp(W + 260, -520, k), alfa = Math.min(1, k * 5) * (1 - suave(k, .72, 1));
  ctx.save(); ctx.globalAlpha = alfa;
  ctx.fillStyle = linear(ctx, x0, 0, x0 + 300, 0, [[0, 'rgba(204,170,112,0)'], [1, 'rgba(204,170,112,.62)']]); ctx.fillRect(x0, -200, W + 900 - x0, H + 400);
  for (let i = 0; i < 11; i++) { const y = 420 + i * 105 + Math.sin(t * 3 + i) * 16, r = 150 + acaso(i * 3.7) * 90, x = x0 + 150 + acaso(i * 1.9) * 110 + Math.sin(t * 5 + i * 2) * 14;
    ctx.fillStyle = radial(ctx, x, y, 0, r, [[0, 'rgba(232,204,150,.7)'], [.6, 'rgba(214,182,124,.45)'], [1, 'rgba(214,182,124,0)']]); ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill(); }
  ctx.restore();
}
export function t03(ctx, t, D) {
  const ergue = D(7, 'ergue').a, alto = D(7, 'alto'), longas = D(7, 'longas'), mas = D(8, 'mas').a, tem = D(8, 'tempestade');
  const sobeK = suave(t, ergue + .3, alto.b + .2), perna = lerp(1, 2, sobeK);          // as pernas crescem à vista e levam o corpo para cima
  const forca = suave(t, tem.a - .25, tem.b + .15), nivel = lerp(.96, .3, suave(t, ergue + .55, alto.b + .5));
  const anda = k => suave(k, alto.b + .1, alto.b + .6) * (1 - suave(k, tem.a - .15, tem.a + .35));    // depois de subir ele segue andando; a tempestade o faz parar
  let ciclo = 0; { const p = 1 / 90; for (let k = T0; k < t; k += p) ciclo += CICLOS * anda(k) * Math.min(p, t - k); }
  const d = ciclo * PASSO / .6, sofre = 1 - sobeK;
  const o = { horizonte: HZ, yPes: Y_PES, desloca: d * S, t, tempestade: forca, objetos: OBJ, calor: 1, calorNoLugar: true, calorBorda: 120, calorTopo: Y_PES - 40 };
  ctx.save(); camera(ctx, lerp(1, 1.06, suave(t, tem.a - .2, 17.3)), X + 60, Y_PES);
  ceu(ctx, { ...o, sol: [360, 330], raiosDe: [360, 330], raioDe: -.2, raios: .8 });
  nuvem(ctx, 720 - (t - T0) * 9, 345, 1.15, forca); nuvem(ctx, 960 - (t - T0) * 7, 470, .8, forca); nuvem(ctx, 560 - (t - T0) * 8, 520, .62, forca);
  dunas(ctx, o); chao(ctx, o);
  sombra(ctx, X + 30, Y_PES + 8, 300, 24, .3);
  const pisca = suave(t, longas.a + .04, longas.a + .11) * (1 - suave(t, longas.a + .17, longas.a + .25));
  animal(ctx, { x: X - 14 * forca + sofre * Math.sin(t * 60) * 2.5 + forca * Math.sin(t * 43) * 1.6, y: Y_PES, s: S, perna, pescoco: 'longo', pe: 'largo', fase: .08 + ciclo, passo: PASSO, balanco: 3, t,
    agacha: 26 * sofre + Math.sin(t * 2.2) * 2.5, barrigaQuente: sofre, inclina: -.03 * forca,
    cabecaBaixa: .34 * sofre + .12 * sobeK + .5 * forca, vento: forca * (.8 + .2 * Math.sin(t * 9)), olhoFechado: Math.max(pisca, suave(t, tem.b - .1, tem.b + .15)) });
  // o calor fica junto do chão: o corpo é que sai de perto dele
  ondasDeCalor(ctx, [[X - 250, Y_PES - 16], [X - 110, Y_PES - 26], [X + 20, Y_PES - 30], [X + 130, Y_PES - 24], [X + 270, Y_PES - 16], [760, Y_PES - 10], [930, Y_PES - 22]], t, `rgba(255,240,210,${.85 * (1 - .6 * forca)})`, .95);
  if (forca > 0) for (let i = 0; i < 3; i++) poeira(ctx, X + 420 - i * 150, Y_PES - 440 + i * 120, (t * 1.7 + i * .37) % 1, Math.floor(t * 1.7 + i * .37) * 5 + i, { escala: 1.5, alfa: .7 * forca, abre: 1.2, n: 7 });   // a areia bate no bicho
  paredao(ctx, t, (t - (mas + .1)) / 1.25);
  tempestade(ctx, t, forca);
  ctx.restore();
  // o termômetro é do corpo: um fio liga o bulbo ao lombo e acompanha a subida
  const alfaT = 1 - suave(t, longas.b + .02, longas.b + .25), agacha = 26 * sofre, yLombo = Y_PES + S * (-(213 * perna * .94 + 34) + agacha - 72 - 96) * 1 + 0;
  if (alfaT > 0) { ctx.save(); ctx.globalAlpha = alfaT; ctx.lineCap = 'round';
    for (const [cor, lw] of [['#1E1410', 12], ['#fff', 5]]) { ctx.strokeStyle = cor; ctx.lineWidth = lw; ctx.beginPath(); ctx.moveTo(166, 650); ctx.quadraticCurveTo(170, (650 + yLombo) / 2, 214, yLombo); ctx.stroke(); }
    ctx.fillStyle = '#1E1410'; ctx.beginPath(); ctx.arc(214, yLombo, 13, 0, 7); ctx.fill(); ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(214, yLombo, 7.5, 0, 7); ctx.fill(); ctx.restore(); }
  termometro(ctx, 166, 296, nivel, t, alfaT, 1.5);
}

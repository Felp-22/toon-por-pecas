/* Take 7 (plano aberto, sem tempestade): não tem água por dias. O medidor de água cai, os dias passam (o sol desce, a lua cruza o céu, o sol nasce),
   e a cada respiração saem gotas pelo nariz e o medidor cai mais um pouco. Todo o tempo vem de D e de F. */
import { lerp, clamp, suave, rampa, acaso, linear } from '../motor2d.js';
import { ceu, nuvem, dunas, chao, sombra, ondasDeCalor } from '../pecas/cenario.js';
import { animal } from '../pecas/animal.js';
import { medidor, gota, ceuNoite, veuNoite } from '../pecas/extras.js';

const HZ = 640, Y_PES = 1300, X = 375, S = .74, PASSO = 80, CICLOS = .42;
const OBJ = [{ tipo: 'tufo', x: 1440, y: 1130, s: .8, semente: 2 }, { tipo: 'tufo', x: 760, y: 1248, s: .75, semente: 6 }, { tipo: 'pedra', x: 640, y: 905, s: 1.3 }, { tipo: 'pedra', x: 300, y: 1690 }, { tipo: 'tufo', x: 900, y: 1760, semente: 7 }];
const NARINA = [957, 700];       // de onde saem as gotas (conferido no quadro)
const X_MAX = 1020;              // nada do sopro (gota ou bafo) passa daqui: fica antes de x 1025

export function t07(ctx, t, D, F) {
  const agua = D(13, 'água'), dias = D(13, 'dias'), cada = D(14, 'cada'), resp = D(14, 'respiração'), leva = D(14, 'leva'), fora = D(14, 'fora');
  // dias passando: UMA noite, devagar. O sol desce, a lua cruza o céu inteiro e o sol nasce de novo; já é dia antes de "respiração"
  const n1 = resp.a - .5, n0 = Math.max(F.de + .1, Math.min(dias.a - .55, n1 - 1.25));
  const noite = suave(t, n0, n0 + .45) * (1 - suave(t, n1, n1 + .45));
  const desce = suave(t, n0 - .15, n0 + .4), nasce = suave(t, n1 - .05, n1 + .5);
  const sol = t < (n0 + n1) / 2 ? [lerp(360, 130, desce), lerp(330, 720, desce * desce)] : [lerp(960, 360, nasce), lerp(730, 330, 1 - Math.pow(1 - nasce, 2))];
  const uLua = rampa(t, n0 + .1, n1 + .4), lua = [lerp(940, 250, uLua), 610 - 235 * Math.sin(uLua * Math.PI)];
  // os sopros: um em "respiração", um em "leva", um em "fora"
  const sopros = [resp.a + .12, leva.a + .12, fora.a];
  const enche = sopros.reduce((m, s) => Math.max(m, suave(t, s - .3, s - .02) * (1 - suave(t, s, s + .4))), 0);   // o peito enche antes e esvazia no sopro
  // medidor: cai em "água", cai mais nos dias, e um degrau a cada sopro
  let nivel = .72 - .12 * suave(t, agua.a, n0 + .3) - .12 * rampa(t, n0 + .3, n1 + .3);
  for (const s of sopros) nivel -= .045 * suave(t, s, s + .35);
  // anda devagar e para para respirar
  const anda = k => 1 - suave(k, cada.a - .1, resp.a);
  let ciclo = 0; { const p = 1 / 90; for (let k = F.de; k < t; k += p) ciclo += CICLOS * anda(k) * Math.min(p, t - k); }
  const d = ciclo * PASSO / .6;
  const o = { horizonte: HZ, yPes: Y_PES, desloca: d * S, t, objetos: OBJ };
  const tt = t - F.de;

  ceu(ctx, { ...o, sol, raiosDe: sol, raioDe: -.2, raios: .8 * (1 - noite) });
  nuvem(ctx, 760 - tt * 9, 350, 1.1); nuvem(ctx, 980 - tt * 7, 480, .78); nuvem(ctx, 560 - tt * 8, 530, .6);
  ceuNoite(ctx, HZ, noite, t, lua);
  const brasa = 4 * noite * (1 - noite);                    // o céu alaranjado do pôr e do nascer do sol
  if (brasa > 0) { ctx.fillStyle = linear(ctx, 0, HZ - 380, 0, HZ, [[0, 'rgba(255,150,70,0)'], [1, `rgba(255,135,55,${.75 * brasa})`]]); ctx.fillRect(0, HZ - 380, 1080, 380); }
  dunas(ctx, o); chao(ctx, o);
  sombra(ctx, X + 30, Y_PES + 8, 300, 24, .3);
  animal(ctx, { x: X, y: Y_PES, s: S, perna: 2, pescoco: 'longo', pe: 'largo', fase: .08 + ciclo, passo: PASSO, balanco: 3, t,
    agacha: -9 * enche + Math.sin(t * 2.2) * 1.5, inclina: -.014 * enche, cabecaBaixa: .12, olhoFechado: 0 });
  ondasDeCalor(ctx, [[X - 250, Y_PES - 16], [X + 20, Y_PES - 30], [X + 270, Y_PES - 16], [800, Y_PES - 14]], t, `rgba(255,240,210,${.6 * (1 - noite)})`, .9);
  veuNoite(ctx, noite * .92);

  // gotas que saem do nariz a cada sopro: vão um pouco para a direita, caem e somem
  const [nx, ny] = NARINA;
  sopros.forEach((s, j) => {
    // o bafo: uma nuvenzinha branca de contorno azulado que cresce na frente da narina e some
    const b = (t - s) / .85;
    if (b > 0 && b < 1) { const bolas = [];
      for (let i = 0; i < 5; i++) { const a = acaso(j * 7 + i * 3.1), c = acaso(j * 5 + i * 1.7), r = (12 + 24 * b) * (.75 + .45 * c); bolas.push([Math.min(X_MAX - r - 3, nx + 14 + b * (8 + 24 * a)), ny - 20 - 62 * b + (c - .5) * 50 * b, r]); }
      ctx.save(); ctx.globalAlpha *= Math.pow(1 - b, 1.1) * Math.min(1, b * 8);
      ctx.strokeStyle = 'rgba(70,120,175,.9)'; ctx.lineWidth = 6; for (const [x, y, r] of bolas) { ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.stroke(); }
      ctx.fillStyle = '#fff'; for (const [x, y, r] of bolas) { ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill(); }
      ctx.restore(); }
    // as gotas: grandes, abrem em leque (umas sobem, outras descem), caem e somem
    for (let i = 0; i < 6; i++) {
      const a = (t - s - i * .1) / 1.0; if (a <= 0 || a >= 1) continue;
      const vai = 1 - Math.pow(1 - a, 2.2), sobe = [-92, -40, 22, -66, 58, -10][i], r = lerp(22, 15, a);
      const x = Math.min(X_MAX - r * 1.15, nx + 6 + vai * [12, 34, 22, 40, 16, 30][i]), y = ny + sobe * vai + 250 * a * a;
      gota(ctx, x, y, r, '#39A8F0', Math.min(1, a * 9) * (1 - suave(a, .7, 1)));
    }
  });

  // medidor de água do lado esquerdo; dá um tranco a cada perda
  const tranco = sopros.reduce((m, s) => Math.max(m, suave(t, s, s + .08) * (1 - suave(t, s + .1, s + .4))), 0);
  medidor(ctx, 150 + Math.sin(t * 50) * 3 * tranco, 292, nivel, 'agua', t, 1, 1.45);
}

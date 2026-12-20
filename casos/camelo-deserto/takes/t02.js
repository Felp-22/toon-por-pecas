/* Take 2 (perto do pé): o casco pequeno afunda; vira pé largo e macio que se abre; a areia quente queima; a sola engrossa. */
import { W, H, lerp, clamp, suave, rampa, mola, camera, poeira } from '../motor2d.js';
import { ceu, nuvem, dunas, chao, sombra, ondasDeCalor, tufo } from '../pecas/cenario.js';
import { peDePerto } from '../pecas/pe.js';
import { termometro, setasAbre } from '../pecas/hud.js';

const HZ = 650, Y_CHAO = 1236, X = 445, T0 = 5.76, ESC = 1.36;
let fundo = null;
function fundoDesfocado(ctx, o) {                                    // fundo fora de foco: desenhado uma vez, pequeno, e ampliado com desfoque
  if (!fundo) { fundo = document.createElement('canvas'); fundo.width = 540; fundo.height = 960; const c = fundo.getContext('2d'); c.scale(.5, .5);
    ceu(c, { ...o, raiosDe: [W + 80, -120], raioDe: 1.9 }); nuvem(c, 760, 120, 1.5); dunas(c, { ...o, altura: 1.35 }); chao(c, { ...o, calor: 0, objetos: [] }); tufo(c, 930, 800, 2.3, 4, 0); }
  ctx.save(); ctx.filter = 'blur(9px)'; ctx.drawImage(fundo, -40, -40, W + 80, H + 80); ctx.restore();
}
export function t02(ctx, t, D) {
  const pes = D(4, 'pés').a, largos = D(4, 'largos').a, macios = D(4, 'macios').a, abrem = D(4, 'abrem').a, mas = D(5, 'mas').a, quente = D(5, 'quente'), queima = D(5, 'queima').a, engrossa = D(6, 'engrossa').a, firme = D(6, 'pés').a;
  const pousa = macios + .1;                                          // o pé largo toca o chão na palavra "macios" e se abre na palavra "abrem"
  // o casco cai e afunda logo; em "pés" ele sai da areia; em "largos" vira o pé largo, à vista
  let sobe = 60 * (1 - suave(t, T0, T0 + .2)) + 150 * suave(t, pes, pes + .3) * (1 - suave(t, pousa - .22, pousa));
  const afunda = 84 * suave(t, T0 + .14, T0 + .4) * (1 - suave(t, pes - .02, pes + .22));
  const forma = suave(t, pes + .14, largos + .34);                    // meio segundo de mudança à vista: o casco vira a unha, a almofada cresce, os dedos se esticam
  const q = t - pousa, amassa = q > 0 ? .9 * Math.exp(-q * 2.5) * Math.abs(Math.sin(q * Math.PI / .3)) * (1 - suave(t, abrem - .1, abrem + .1)) : 0;   // macio: amassa e volta, duas vezes
  const abre = 1 + .28 * mola(rampa(t, abrem - .05, abrem + .4));
  const calor = suave(t, mas + .1, quente.b + .1), nivel = lerp(.3, .96, suave(t, mas + .25, quente.b));
  const arde = suave(t, queima - .05, queima + .3), grossura = suave(t, engrossa, engrossa + .75), queimado = arde * (1 - suave(t, engrossa + .3, engrossa + 1.0));
  const dor = arde * (1 - suave(t, engrossa - .1, engrossa + .2));
  const incomodo = suave(t, mas + .35, quente.a) * (1 - arde);          // o chão esquenta: o pé começa a se incomodar, com levantadinhas cada vez maiores
  sobe += 20 * incomodo * Math.pow(Math.max(0, Math.sin((t - mas - .35) * 9)), 2);
  const dedos = t > pousa ? -(.05 + .05 * incomodo) * (.5 - .5 * Math.cos((t - pousa) * 5.2)) * (1 - grossura) : 0;   // os dedos não ficam parados; só sobem, para a unha não entrar na areia
  sobe += 30 * Math.abs(Math.sin((t - queima) * 9)) * dor;             // queimou: o pé pula de dor até a sola engrossar
  sobe += 34 * suave(t, firme - .28, firme - .1) * (1 - suave(t, firme - .06, firme + .04));   // no fim, pisa firme na areia quente
  const treme = dor * Math.sin(t * 70) * 5;
  const mole = forma * (1 - (t > pousa ? 1 : 0)) * Math.sin(t * 13) * .03;      // no ar, a almofada balança de leve: é macia
  const o = { horizonte: HZ, yPes: 930, t, calor, calorNoLugar: true, calorBorda: 170, calorTopo: Y_CHAO - 6, objetos: [{ tipo: 'pedra', x: 250, y: 1660, s: .8 }, { tipo: 'pedra', x: 930, y: 1790, s: .7 }] };
  ctx.save(); camera(ctx, lerp(1, 1.05, suave(t, T0, 12.6)), 860, Y_CHAO);        // o ponto do zoom fica perto da ponta do pé: ela não anda para fora da área segura
  fundoDesfocado(ctx, o);
  chao(ctx, o, Y_CHAO - 150, 0);
  sombra(ctx, X + 40 * ESC, Y_CHAO + 4, lerp(150, 300, forma) * abre * ESC, 30, .34 * (1 - clamp(sobe / 260)));
  // poeira do pouso e da pisada firme: sai pelos lados, por trás do pé, para não lavar a unha nem a sola
  poeira(ctx, X - 230, Y_CHAO + 2, (t - pousa) / .7, 31, { escala: 1.8, alfa: .62, abre: 1.5 });
  poeira(ctx, X + 370, Y_CHAO + 2, (t - pousa) / .7, 37, { escala: 1.8, alfa: .62, abre: 1.5 });
  poeira(ctx, X - 250, Y_CHAO + 2, (t - firme) / .6, 41, { escala: 1.5, alfa: .5, abre: 1.5, cor: [238, 150, 84] });
  poeira(ctx, X + 400, Y_CHAO + 2, (t - firme) / .6, 47, { escala: 1.5, alfa: .5, abre: 1.5, cor: [238, 150, 84] });
  ctx.save(); ctx.translate(X + treme, Y_CHAO); ctx.scale(ESC, ESC); ctx.translate(-X, -Y_CHAO);
  peDePerto(ctx, { x: X, yChao: Y_CHAO, sobe, afunda, forma, abre: abre + mole, amassa, grossura, queima: queimado, dedos, t });
  ctx.restore();
  chao(ctx, o, Y_CHAO + 4, 3);
  sombra(ctx, X + 40 * ESC + treme, Y_CHAO + 8, 292 * abre * forma, 9, .42 * forma * (1 - clamp(sobe / 60)));   // sombra de contato: separa a sola da areia
  // poeira do casco afundando, na frente
  poeira(ctx, X + 10, Y_CHAO + 6, (t - T0 - .14) / .75, 11, { escala: 2.4, alfa: .78, abre: .8, n: 8 });
  poeira(ctx, X + 50, Y_CHAO + 4, (t - T0 - .34) / .8, 23, { escala: 2.0, alfa: .6 });
  if (calor > .25) ondasDeCalor(ctx, [[X - 270, Y_CHAO - 30], [X + 380, Y_CHAO - 40], [X - 60, Y_CHAO + 150], [X + 230, Y_CHAO + 130], [150, Y_CHAO + 70], [790, Y_CHAO + 190], [X + 90, Y_CHAO - 24], [640, Y_CHAO + 60]], t, `rgba(255,240,205,${.85 * suave(calor, .25, .8)})`, 1.5);
  ctx.restore();
  // as duas setas do "abrem", junto do pé, uma em cada ponta da almofada
  setasAbre(ctx, X + 40 * ESC, 1056, lerp(296, 332, clamp((abre - 1) / .28)), t, suave(t, abrem - .02, abrem + .1) * (1 - suave(t, mas - .12, mas + .04)), 1.25);
  termometro(ctx, 166, 296, nivel, t, suave(t, mas - .05, mas + .2), 1.5);
}
/* Por cima da legenda: neste plano, nada. */
export function t02PorCima(ctx, t, D, leg) {
  /* nada: as setas agora ficam junto do pé, dentro do plano */
}

/* Plano de perto do pé: a perna desce do alto, com casco pequeno (afunda) ou com o pé largo de almofada (abre, queima, engrossa). */
import { lerp, clamp, mola, mistura, radial, osso, massa } from '../motor2d.js';
import { OSSO, OSSO_LONGE, ALMOFADA, QUEIMADO, CASCO, MUSCULO } from '../estilo.js';
import { almofada } from './animal.js';

function misturaPal(a, b, k) { const r = { ...a }; for (const c of ['luz', 'base', 'sombra', 'contorno']) r[c] = mistura(a[c], b[c], k); return r; }
function no(ctx, x, y, rx, ry, pal) { ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, 0, 7); ctx.fillStyle = radial(ctx, x, y, rx * .1, rx * 1.05, [[0, pal.luz], [.6, pal.base], [1, pal.sombra]], x - rx * .35, y - ry * .4); ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = pal.contorno; ctx.stroke(); }

export function peDePerto(ctx, o) {
  const yB = o.yChao, x = o.x, f = clamp(o.forma), grosso = clamp(o.grossura || 0), abre = o.abre || 1, amassa = o.amassa || 0;
  const alt = lerp(112, 172, grosso) * (1 - amassa * .2);
  const yaCasco = yB - 150 - (o.sobe || 0) + (o.afunda || 0), yaLargo = yB - alt - 74 - (o.sobe || 0);
  const ya = lerp(yaCasco, yaLargo, f), t3 = { ...OSSO, traco: 3 };
  // os dois ossos compridos da perna, vindos do alto
  osso(ctx, x - 250, -140, x - 56, ya - 30, 40, 44, { ...OSSO_LONGE, traco: 3 });
  ctx.strokeStyle = 'rgba(200,60,60,.55)'; ctx.lineWidth = 9; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(x - 228, -100); ctx.lineTo(x - 82, ya - 80); ctx.stroke();
  osso(ctx, x - 175, -140, x - 4, ya - 14, 52, 60, t3);
  if (f < 1) { // casco pequeno
    const kf = clamp(f / .75);                                       // o casco cresce e alarga à vista enquanto dá lugar ao pé largo
    ctx.save(); ctx.globalAlpha = 1 - kf * kf; ctx.translate(x, ya); ctx.scale(1 + kf * 1.5, 1 + kf * .12);
    osso(ctx, 0, 20, 12, 84, 28, 24, t3);
    massa(ctx, [[-44, 70], [56, 64], [88, 152], [-66, 152]], { ...CASCO, traco: 3 }, { giroBrilho: .1 });
    ctx.restore();
  }
  if (f > 0) { // pé largo
    const e = mola(f), cx = x + 40;
    const pal = misturaPal(ALMOFADA, QUEIMADO, o.queima || 0);
    ctx.save(); ctx.globalAlpha = Math.min(1, f * 2.5); ctx.translate(cx, yB - (o.sobe || 0)); ctx.scale(e * abre, e); ctx.translate(-cx, -yB);
    if (o.queima > 0) { ctx.fillStyle = radial(ctx, cx, yB, 20, 330, [[0, `rgba(255,90,30,${.5 * o.queima})`], [1, 'rgba(255,90,30,0)']]); ctx.beginPath(); ctx.ellipse(cx, yB, 330, 120, 0, 0, 7); ctx.fill(); }
    almofada(ctx, cx - 205, cx + 205, yB, alt, { ...pal, traco: 3 }, { frente: .7, ponta: .34, traco: 3 });
    // rugas da almofada
    ctx.strokeStyle = mistura('#D7883F', '#8E1A0D', o.queima || 0, .55); ctx.lineWidth = 3; ctx.lineCap = 'round';
    for (const [rx, ry, rl] of [[-120, .34, 60], [-20, .22, 80], [90, .3, 54]]) { ctx.beginPath(); ctx.moveTo(cx + rx, yB - alt * ry); ctx.quadraticCurveTo(cx + rx + rl * .5, yB - alt * ry + 9, cx + rx + rl, yB - alt * ry - 2); ctx.stroke(); }
    ctx.restore();
    // ossos dos dedos (dois dedos, um atrás do outro) e unha
    ctx.save(); ctx.globalAlpha = Math.min(1, f * 2.5); ctx.translate(x, ya); ctx.scale(e, e);
    const dedo = (dx, dy, pal2) => { osso(ctx, dx + 6, dy + 26, dx + 96, dy + 80, 27, 22, pal2); osso(ctx, dx + 106, dy + 88, dx + 170, dy + 124, 20, 16, pal2); osso(ctx, dx + 180, dy + 130, dx + 214, dy + 150, 14, 11, pal2); };
    dedo(26, -22, { ...OSSO_LONGE, traco: 3 }); dedo(0, 0, t3);
    ctx.save(); ctx.translate(232 + (abre - 1) * 100, 166); ctx.rotate(.55); massa(ctx, [[-34, -6], [-8, -26], [28, -14], [38, 12], [10, 28], [-26, 20]], { ...CASCO, traco: 3 }, { giroBrilho: 0 }); ctx.restore();
    ctx.restore();
    ctx.save(); ctx.globalAlpha = Math.min(1, f * 2.5) * .34; ctx.translate(cx, yB - (o.sobe || 0)); ctx.scale(e * abre, e); ctx.translate(-cx, -yB);
    almofada(ctx, cx - 205, cx + 205, yB, alt * .8, { ...pal, contorno: 'rgba(0,0,0,0)' }, { frente: .78, ponta: .4, traco: 1 }); ctx.restore();
  }
  no(ctx, x, ya, 64, 54, t3);
  ctx.strokeStyle = 'rgba(133,114,80,.5)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(x - 6, ya + 2, 40, .5, 2.2); ctx.stroke();
  return { ya, alt };
}

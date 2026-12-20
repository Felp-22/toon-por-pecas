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
  // do casco ao pé largo, à vista e sem fusão: a almofada cresce de baixo do casco, os dedos se esticam a partir da junta e o casco encolhe e corre para a ponta, onde vira a unha
  const g = clamp((f - .08) / .84), gs = g * g * (3 - 2 * g), cx = lerp(x + 10, x + 40, gs), pal = misturaPal(ALMOFADA, QUEIMADO, o.queima || 0);
  const sx = lerp(.2, 1, mola(f)) * abre, sy = lerp(.24, 1, mola(f)), yPe = yB - (o.sobe || 0);
  const pt = (a, b, k) => [lerp(a[0], b[0], k), lerp(a[1], b[1], k)];
  if (f > .03) {
    ctx.save(); ctx.translate(cx, yPe); ctx.scale(sx, sy); ctx.translate(-cx, -yB);
    if (o.queima > 0) { ctx.fillStyle = radial(ctx, cx, yB, 20, 330, [[0, `rgba(255,90,30,${.5 * o.queima})`], [1, 'rgba(255,90,30,0)']]); ctx.beginPath(); ctx.ellipse(cx, yB, 330, 120, 0, 0, 7); ctx.fill(); }
    almofada(ctx, cx - 205, cx + 205, yB, alt, { ...pal, contorno: mistura('#6A3A12', '#5E0F07', o.queima || 0), traco: 4.5 }, { frente: .66, ponta: .32, traco: 4.5 });
    // sola: a camada de baixo, mais escura, que cresce quando a sola engrossa
    if (grosso > 0) { const hs = alt * .3 * grosso; ctx.save(); const m = new Path2D(); m.rect(cx - 230, yB - hs, 460, hs + 4); ctx.clip(m);
      almofada(ctx, cx - 205, cx + 205, yB, alt, { luz: mistura('#B77A45', '#8E1A0D', o.queima || 0), base: mistura('#9C6233', '#7A150A', o.queima || 0), sombra: mistura('#7A4720', '#5E0F07', o.queima || 0), brilho: 'rgba(255,255,255,0)', contorno: mistura('#6A3A12', '#5E0F07', o.queima || 0) }, { frente: .66, ponta: .32, traco: 4.5 });
      ctx.restore(); ctx.strokeStyle = mistura('#6A3A12', '#5E0F07', o.queima || 0); ctx.lineWidth = 4.5; ctx.beginPath(); ctx.moveTo(cx - 203, yB - hs); ctx.quadraticCurveTo(cx, yB - hs - 5, cx + 203, yB - hs); ctx.stroke(); }
    // rugas da almofada
    ctx.strokeStyle = mistura('#D7883F', '#8E1A0D', o.queima || 0, .55); ctx.lineWidth = 3; ctx.lineCap = 'round';
    for (const [rx, ry, rl] of [[-120, .5, 60], [-20, .42, 80], [90, .46, 54]]) { ctx.beginPath(); ctx.moveTo(cx + rx, yB - alt * ry); ctx.quadraticCurveTo(cx + rx + rl * .5, yB - alt * ry + 9, cx + rx + rl, yB - alt * ry - 2); ctx.stroke(); }
    ctx.restore();
  }
  // ossos dos dedos: no casco é um osso só, curto e em pé; no pé largo são dois dedos de três ossos, deitados para a frente
  ctx.save(); ctx.translate(x, ya); ctx.rotate((o.dedos || 0) * gs);
  const dedo = (dx, dy, pal2) => {
    const b1 = pt([12, 84], [96, 80], gs); osso(ctx, dx + lerp(0, 6, gs), dy + lerp(20, 26, gs), dx + b1[0], dy + b1[1], lerp(28, 27, gs), lerp(24, 22, gs), pal2);
    if (gs > .12) { const k = Math.min(1, gs * 1.6), a2 = pt(b1, [106, 88], gs), b2 = pt(b1, [170, 124], gs), a3 = pt(b2, [180, 130], gs), b3 = pt(b2, [214, 150], gs);
      osso(ctx, dx + a2[0], dy + a2[1], dx + b2[0], dy + b2[1], 20 * k, 16 * k, pal2); if (gs > .4) osso(ctx, dx + a3[0], dy + a3[1], dx + b3[0], dy + b3[1], 14 * k, 11 * k, pal2); }
  };
  if (gs > .12) dedo(26 * gs, -22 * gs, { ...OSSO_LONGE, traco: 3 });
  dedo(0, 0, t3);
  ctx.restore();
  if (f > .03) { // véu claro por cima dos dedos: eles ficam dentro da almofada
    ctx.save(); ctx.globalAlpha = .3 * gs; ctx.translate(cx, yPe); ctx.scale(sx, sy); ctx.translate(-cx, -yB);
    almofada(ctx, cx - 205, cx + 205, yB, alt * .8, { ...pal, contorno: 'rgba(0,0,0,0)' }, { frente: .74, ponta: .4, traco: 1 }); ctx.restore(); }
  { // casco que vira unha: mesma peça escura, sempre opaca, por cima de tudo
    const C = [[-52, -40], [-2, -43], [48, -46], [80, 42], [2, 42], [-74, 42]], U = [[-34, -6], [-8, -26], [28, -14], [38, 12], [10, 28], [-26, 20]];
    const c = pt([8, 110], [232 + (abre - 1) * 100, 166], gs);
    if (gs >= 1) c[1] = Math.min(c[1], yB - 31 - ya);                 // pé largo pronto: a unha apoia na areia, nunca entra nela (nem quando a almofada amassa)
    ctx.save(); ctx.translate(x, ya); ctx.rotate((o.dedos || 0) * gs); ctx.translate(c[0], c[1]); ctx.rotate(.55 * gs);
    massa(ctx, C.map((p, i) => pt(p, U[i], gs)), { ...CASCO, traco: 3 }, { giroBrilho: lerp(.1, 0, gs) }); ctx.restore(); }
  no(ctx, x, ya, 64, 54, t3);
  ctx.strokeStyle = 'rgba(133,114,80,.5)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(x - 6, ya + 2, 40, .5, 2.2); ctx.stroke();
  return { ya, alt };
}

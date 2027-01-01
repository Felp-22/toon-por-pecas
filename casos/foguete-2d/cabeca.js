// A cabeça do homem: cópia da peça comum com boca nova. Quando ele fala (e.labio), cada letra tem o seu formato; calado, vale a boca de sempre.
import { COR } from '../enterrado-vivo-2d/estilo.js'; import { S, P, f, lin, em, dentro, grav, li, ra, poli, elip, rect, lerp, clamp, ss, rnd } from '../enterrado-vivo-2d/traco.js'; import * as K from '../enterrado-vivo-2d/pecas.js'; import { ID, real, voz } from '../enterrado-vivo-2d/palco.js';
const T = COR.tinta;
/* formato de cada som: [meia largura, altura, redonda 0..1, dentes 0..1, língua 0..1, lábios apertados 0..1] */
const FORMA = { a: [35, 52, .3, .8, 1, 0], e: [43, 27, .08, 1, .4, 0], i: [47, 17, 0, 1, 0, 0], o: [22, 40, 1, 0, .2, 0], u: [13, 22, 1, 0, 0, 0], m: [29, 0, 0, 0, 0, 1], f: [30, 10, 0, 1, 0, .35], c: [33, 16, .12, 1, .3, 0], '-': [30, 0, 0, 0, 0, 0] };
const VIS = ID.visemas.filter(([a, b, k]) => k !== '-' || b - a > .13), ADIANTA = .04; // a boca se mexe 40 ms antes do som
export function labio(t) { const r = real(t) + ADIANTA, s = [0, 0, 0, 0, 0, 0]; let q = 0; for (let [a, b, k] of VIS) { if (k === 'm') { const c = (a + b) / 2, h = Math.max(.03, (b - a) / 2); a = c - h; b = c + h; } const d = Math.max(0, a - r, r - b); if (d > .045) continue; const p = (1 - d / .045) ** 2 * (k === 'm' ? 5 : k === 'f' ? 2.4 : k === 'c' ? .5 : 1); FORMA[k].forEach((v, i) => s[i] += v * p); q += p; } if (!q) return FORMA['-']; const o = s.map(v => v / q); o[1] *= .84 + .3 * voz(t); return o; }
/* expressão + fala: sorriso desligado, queixo desce com a abertura */
export const falando = (e, t, o = {}) => { const l = labio(t); return { ...e, s: 0, k: 0, dentes: 0, w: 34, labio: l, o: clamp(l[1] / 52) * .95, ...o }; };
export function bocaFala([w, h, r, dt, lg, ap]) { const LAB = '#c8745a', L = lerp(3.4, 8.5, r); if (h < 3.2) { const y = 4; if (ap > .3) { lin(P(`M${-w},${y} C${-w * .5},${y - 7} ${-w * .18},${y - 8} 0,${y - 3} C${w * .18},${y - 8} ${w * .5},${y - 7} ${w},${y} C${w * .5},${y + 11} ${-w * .5},${y + 11} ${-w},${y}Z`), 4.5); f(P(`M${-w},${y} C${-w * .5},${y - 7} ${-w * .18},${y - 8} 0,${y - 3} C${w * .18},${y - 8} ${w * .5},${y - 7} ${w},${y} C${w * .5},${y + 11} ${-w * .5},${y + 11} ${-w},${y}Z`), LAB, 0); } lin(P(`M${-w},${y} Q0,${y + 3} ${w},${y}`), 5.2); lin(P(`M${-w - 4},${y - 5} q3,5 1,9 M${w + 4},${y - 5} q-3,5 -1,9`), 3); lin(P(`M-15,${y + 21} Q0,${y + 27} 15,${y + 20}`), 2.6); return; }
  const cx = w * lerp(.62, 1, r), ht = h * lerp(.26, .5, r) * 1.33, hb = h * lerp(.74, .5, r) * 1.33, y0 = lerp(-3, h * .28, r), p = P(`M${-w.toFixed(1)},${y0.toFixed(1)} C${(-cx).toFixed(1)},${(y0 - ht).toFixed(1)} ${cx.toFixed(1)},${(y0 - ht).toFixed(1)} ${w.toFixed(1)},${y0.toFixed(1)} C${cx.toFixed(1)},${(y0 + hb).toFixed(1)} ${(-cx).toFixed(1)},${(y0 + hb).toFixed(1)} ${(-w).toFixed(1)},${y0.toFixed(1)}Z`), top = y0 - ht * .75, bot = y0 + hb * .75;
  lin(p, L * 2 + 5); lin(p, L * 2 - 1.5, LAB); f(p, '#5a1722', 0); dentro(p, () => { if (lg > .25) f(elip(0, bot + 3, w * .62, h * .3 * lg + 3), '#d9727a', 2.4); if (dt > .3) { const d = Math.min(h * .42, 15) * dt, q = rect(-w, top - 8, w * 2, d + 8); f(q, '#fbf3dc', 2.6); for (let i = -3; i <= 3; i++) lin(`M${(i * w / 3.6).toFixed(1)},${(top - 6).toFixed(1)} V${(top + d).toFixed(1)}`, 1.9); if (h < 30 && h > 11 && r < .3) { const e = h * .2 * dt; f(rect(-w, bot - e, w * 2, e + 8), '#fbf3dc', 2.4); } } }); lin(p, 3.4); lin(P(`M-16,${(bot + L + 12).toFixed(1)} Q0,${(bot + L + 18).toFixed(1)} 16,${(bot + L + 11).toFixed(1)}`), 2.6); }
const GOTAS = [[-50, -112, .9], [88, -78, 1], [-90, -72, .9], [18, -122, .8], [-86, 24, .9], [92, 12, 1], [-64, 70, .8], [66, 74, .8]];
function olho(lado, e) {
  const h = Math.max(0, e.open) * 17, X = S.X, d = lado;
  // bolsa
  S.X.globalAlpha = .5; f(elip(0, 13, 25, 11), COR.peleS, 0); if (e.olheira) { S.X.globalAlpha = .55 * e.olheira; f(elip(0, 15, 29, 15), '#8a4f63', 0); } S.X.globalAlpha = 1;
  if (e.open < .14) { if (e.s > .5) { lin(P('M-27,7 Q0,-17 27,7'), 6); lin(P('M-20,17 Q0,7 20,17 M24,2 l10,-7 M25,9 l11,1'), 2.6); return; } lin(P(`M${-26},2 Q0,12 26,0`), 5.5); lin(P('M-20,14 Q0,22 20,12'), 2.4); return; }
  const p = P(`M${(-27 * d).toFixed(1)},3 C${(-13 * d).toFixed(1)},${(-h * 1.25).toFixed(1)} ${(14 * d).toFixed(1)},${(-h * 1.3).toFixed(1)} ${(27 * d).toFixed(1)},-1 C${(14 * d).toFixed(1)},${(h * .72 + 2).toFixed(1)} ${(-13 * d).toFixed(1)},${(h * .8 + 2).toFixed(1)} ${(-27 * d).toFixed(1)},3Z`);
  f(p, '#fbf6e9', 0);
  dentro(p, () => { const x = (e.gx - d * (e.vesgo || 0)) * 10, y = e.gy * 7 - 1; f(elip(x, y, 11.5), '#8a6a2c', 2.6); f(elip(x, y, 5.6), T, 0); f(elip(x - 4, y - 4, 2.6), '#fff', 0); grav(null, [-28, -24, 28, -2], .7, 6, li(0, -h * .95, 0, -h * .3, .55)); });
  lin(p, 2.6); lin(P(`M${(-28 * d).toFixed(1)},4 C${(-13 * d).toFixed(1)},${(-h * 1.27).toFixed(1)} ${(14 * d).toFixed(1)},${(-h * 1.32).toFixed(1)} ${(30 * d).toFixed(1)},-3`), 6);
  lin(P(`M${-22 * d},${(-h * .95 - 5).toFixed(1)} Q0,${(-h * 1.1 - 13).toFixed(1)} ${24 * d},${(-h * .8 - 7).toFixed(1)}`), 2);
  lin(P(`M-21,${(h * .55 + 9).toFixed(1)} Q0,${(h * .7 + 17).toFixed(1)} 21,${(h * .5 + 7).toFixed(1)}`), 2.6); lin(P(`M-13,${(h * .5 + 18).toFixed(1)} Q2,${(h * .6 + 25).toFixed(1)} 16,${(h * .45 + 15).toFixed(1)}`), 1.8);
}
function boca(e) {
  const w = e.w, y = 0, cl = y - e.s * 15 + e.k * 9, cr = y - e.s * 15 - e.k * 9, top = y + (e.s > 0 ? e.s * 9 : e.s * 24) - e.o * 7, bot = y + (e.s > 0 ? e.s * 20 : e.s * 9) + e.o * 50 + (e.dentes ? 15 : 0);
  if (!e.dentes && e.o < .06) { lin(P(`M${-w},${cl} Q0,${top + 6} ${w},${cr}`), 5.5); lin(P(`M${-w - 5},${cl - 5} q3,5 1,9 M${w + 5},${cr - 5} q-3,5 -1,9`), 3); }
  else {
    const p = P(`M${-w},${cl.toFixed(1)} Q0,${top.toFixed(1)} ${w},${cr.toFixed(1)} C${(w * .92).toFixed(1)},${lerp(cr, bot, .8).toFixed(1)} ${(w * .5).toFixed(1)},${bot.toFixed(1)} 0,${bot.toFixed(1)} C${(-w * .5).toFixed(1)},${bot.toFixed(1)} ${(-w * .92).toFixed(1)},${lerp(cl, bot, .8).toFixed(1)} ${-w},${cl.toFixed(1)}Z`);
    f(p, '#5a1722', 0);
    dentro(p, () => {
      if (e.o > .3) f(elip(2, bot * .98, w * .55, 15 + e.o * 6), '#d9727a', 2.5);
      const fecha = e.cerra || e.o < (e.fala ? .1 : .3), dh = fecha ? 60 : 17, lt = x => { const u = (x + w) / (2 * w); return lerp(lerp(cl, top, u), lerp(top, cr, u), u); };
      const n = 8, tp = []; for (let i = 0; i <= n; i++) { const x = lerp(-w, w, i / n); tp.push([x, lt(x) - 2]); } const bt = tp.map(q => [q[0], q[1] + dh]).reverse(); f(poli([...tp, ...bt]), '#fbf3dc', fecha ? 0 : 2.6);
      const a = lerp(-w, w, 5 / n), b = lerp(-w, w, 6 / n); f(poli([[a, lt(a)], [b, lt(b)], [b, lt(b) + dh], [a, lt(a) + dh]]), '#aebcc4', 0);
      for (let i = 1; i < n; i++) { const x = lerp(-w, w, i / n); lin(poli([[x, lt(x)], [x, lt(x) + dh]], false), 2); }
      if (fecha) { const m = x => { const u = (x + w) / (2 * w), m1 = lerp(Math.min(cl, cr), bot, Math.min(1, 4.2 * u * (1 - u))); return (lt(x) + m1) / 2; }; const q = []; for (let i = 0; i <= 12; i++) { const x = lerp(-w, w, i / 12); q.push([x, m(x)]); } if (e.s < .3) lin(poli(q, false), 2.2); }
    });
    lin(p, 4.5); lin(P(`M${-w - 7},${(cl - 6).toFixed(1)} q4,5 3,11 M${w + 7},${(cr - 6).toFixed(1)} q-4,5 -3,11`), 3.2);
  }
  const q = Math.max(bot, y + 14) + 9; lin(P(`M-17,${q.toFixed(1)} Q0,${(q + 7).toFixed(1)} 17,${(q - 1).toFixed(1)}`), 2.6);
}
const CRANIO = 'M0,-134 C62,-136 100,-102 104,-42 C106,-10 111,18 111,52 C111,94 84,124 44,136 C20,142 -20,142 -44,136 C-84,124 -111,94 -111,52 C-111,18 -106,-10 -104,-42 C-100,-102 -62,-136 0,-134Z';
const SUICA = 'M-104,-62 C-92,-64 -86,-50 -91,-34 L-84,-26 L-92,-12 C-84,-6 -84,4 -88,14 L-78,22 L-88,36 C-80,44 -78,54 -80,64 L-66,70 L-74,82 C-64,90 -62,100 -66,110 L-50,122 L-70,126 L-74,138 L-88,124 L-102,128 L-104,112 L-118,108 L-114,92 L-128,82 L-119,66 L-131,52 L-121,38 L-131,22 L-121,8 L-130,-8 L-120,-20 L-126,-36 L-116,-44 L-117,-58Z';
export function cabeca(e, luz = -1) {
  const y = e.yaw, F = z => y * z, X = S.X, chinY = e.o * 34;
  for (const d of [-1, 1]) em(d * (113 - 8 * Math.abs(y)) + F(-16), -4, 0, [d, 1], () => { f('M0,-28 C22,-40 34,-18 27,6 C24,26 10,38 0,28Z', COR.pele, 4.5); lin('M7,-14 C18,-20 21,-4 15,8 M9,2 q6,4 3,12', 2.4); grav('M0,-28 C22,-40 34,-18 27,6 C24,26 10,38 0,28Z', [0, -36, 32, 32], .9, 6, li(d === luz ? 0 : 30, 0, 18, 0, .5)); });
  em(0, -134 * chinY / 270 * -1, 0, [1, 1 + chinY / 270], () => {
    f(CRANIO, COR.pele, 0);
    dentro(CRANIO, () => {
      X.globalAlpha = .38; f(elip(-62 + F(16), 44, 30, 20), COR.rubor, 0); f(elip(62 + F(16), 44, 30, 20), COR.rubor, 0); X.globalAlpha = 1;
      X.globalAlpha = .5; f('M-120,-140 L-30,-140 C-70,-100 -74,-40 -64,10 C-60,60 -50,100 -10,146 L-120,146Z', '#cf8f66', 0); X.globalAlpha = 1; f(elip(38 + F(14), -100 - (e.pit || 0) * 6, 26, 11, .35), '#fbdcbd', 0);
      grav(null, [-114, -138, 0, 142], .75, 8.5, (a, b) => .85 * (1 - (a + 113 - Math.abs(b) * .06) / 46)); grav(null, [-110, 70, 110, 144], .75, 8.5, li(0, 146, 0, 112, .7));
      grav(null, [50, -138, 114, 142], .75, 8.5, li(118, 0, 88, 0, .45));
      const r = rnd(5); X.fillStyle = 'rgba(90,40,20,.5)'; for (let i = 0; i < 46; i++) { const a = r() * 6.3, q = 24 + r() * 34; X.beginPath(); X.arc(F(20) + Math.cos(a) * q * 1.25, 90 + Math.sin(a) * q, 1.5, 0, 7); X.fill(); }
    });
    lin(CRANIO, 5.5);
    for (const d of [-1, 1]) em(F(-5) * 1, 0, 0, [d * (1 - .06 * y * d), 1], () => { f(SUICA, COR.cabelo, 4.5); grav(SUICA, [-130, -70, -50, 126], 1.25, 9, (a, b) => .28 + .35 * ss(-90, -122, a), COR.cabeloE); grav(SUICA, [-130, -70, -50, 126], 1.05, 9, d === luz ? li(-128, 0, -84, 0, .8) : li(-128, 0, -108, 0, .5)); });
  });
  const pt = e.pit || 0; X.save(); X.translate(0, -pt * 15);
  if (e.molhado) { const [c, k] = e.molhado; X.globalAlpha = .34 * k; f(P('M-88,-70 C-70,-128 60,-138 90,-72 C70,-96 30,-104 0,-98 C-40,-104 -70,-90 -88,-70Z'), c, 0); X.globalAlpha = k; for (const d of ['M-58,-104 C-40,-120 -14,-126 4,-124', 'M20,-122 C36,-120 50,-112 60,-102', 'M-84,-40 q-4,20 0,36', 'M86,-30 q5,18 1,34']) { lin(d, 8, c); lin(d, 3.4, '#ffffff'); } X.globalAlpha = 1; }
  if (e.suja) { X.globalAlpha = .34 * e.suja; for (const [a, b, c, d, g] of [[-66, 66, 26, 15, -.4], [70, 52, 22, 13, .5], [-40, -92, 30, 12, -.2], [54, -84, 24, 10, .3], [10, 122, 34, 10, 0]]) f(elip(a, b, c, d, g), '#6b3d2c', 0); X.globalAlpha = 1; }
  // testa
  const u = clamp(e.bY / 20); for (let i = 0; i < 3; i++) lin(P(`M${-40 + F(14) + i * 3},${-76 - i * 11 - u * 4} Q${F(16)},${-83 - i * 11 - u * 7} ${40 + F(14) - i * 4},${-75 - i * 11 - u * 4}`), 2.4, '#8d5334');
  if (e.bA > .5) { lin(P(`M${-7 + F(20)},-52 q-3,-10 -1,-19 M${8 + F(20)},-52 q3,-10 1,-19`), 3); if (e.bA > .9) { lin(P(`M${-34 + F(16)},-96 q18,-13 34,-3 q16,-10 34,3`), 3, '#8d5334'); for (const d of [-1, 1]) lin(P(`M${d * 24 + F(23)},24 Q${d * 46 + F(23)},38 ${d * 68 + F(23)},20`), 2.8); } }
  for (const d of [-1, 1]) {
    const sx = 1 - .16 * y * d; em(43 * d * sx + F(23), -14, 0, [sx, 1], () => olho(d, e));
    const bx = F(23), yy = -52 - e.bY - (d > 0 ? e.bD : 0), ai = -e.bA * 15, ae = e.bA * 9; const x1 = d * 13 * sx + bx, x2 = d * 48 * sx + bx, x3 = d * 78 * sx + bx;
    const b = P(`M${x1},${yy + ai + 7} C${x1 + d * 3},${yy + ai - 10} ${x2},${yy - 15 + ae * .1} ${x3},${yy + ae + 6} C${x2 + d * 6},${yy - 2} ${x2 - d * 12},${yy + ai * .4 + 5} ${x1},${yy + ai + 7}Z`); f(b, COR.cabeloE, 3.4);
  }
  // nariz e sulcos
  const nx = F(38); X.translate(0, -pt * 7); lin(P(`M${nx * .6 + (y >= 0 ? 12 : -12)},-14 Q${nx * .8 + (y >= 0 ? 15 : -15)},4 ${nx + (y >= 0 ? 19 : -19)},14`), 3.4);
  const sm = clamp(Math.abs(e.s)), mw = e.w; lin(P(`M${nx * .7 - 38},40 Q${F(24) - mw - 18},${54 - e.s * 4} ${F(24) - mw - 15},${84 - e.s * 12} M${nx * .7 + 38},40 Q${F(24) + mw + 18},${54 - e.s * 4} ${F(24) + mw + 15},${84 - e.s * 12}`), 2.6 + sm);
  em(F(25), 84, 0, 1, () => e.labio ? bocaFala(e.labio) : boca(e));
  em(nx, 30, 0, [1 + .16 * (e.narina || 0), 1 + .05 * (e.narina || 0)], () => { const n = 'M-17,-20 C-40,-16 -44,16 -22,21 C-10,33 12,33 23,21 C44,16 40,-16 18,-20 C8,-25 -8,-25 -17,-20Z'; f(n, '#eba582', 0); grav(n, [-44, -26, 44, 34], .75, 7.5, li(0, 36, 0, 8, .75)); grav(n, [-44, -26, 0, 34], .75, 7.5, li(-44, 0, -20, 0, .6)); lin('M-17,-18 C-40,-16 -44,16 -22,21 C-10,33 12,33 23,21 C44,16 40,-16 18,-18', 4.2); lin('M-15,20 q5,-8 11,-1 M6,20 q6,-7 11,0', 3.4); f(elip(9, -9, 7, 5, -.4), '#fbd3b6', 0); });
  X.restore(); if (e.meia) dentro(CRANIO, () => { const m = 'M10,-140 C34,-96 12,-62 26,-34 C48,-6 18,10 44,34 C52,58 24,76 34,98 C36,120 16,130 10,146 L130,146 L130,-140Z'; X.globalAlpha = .7; f(m, '#141014', 0); X.globalAlpha = 1; grav(null, [-40, -138, 60, 142], .75, 8, li(46, 0, -26, 0, .95)); em(43 + F(23), -14, 0, 1, () => { S.X.globalAlpha = .85; lin('M-27,3 C-13,-27 14,-28 27,-1 C14,17 -13,19 -27,3Z', 3, '#a9a3a6'); lin(elip(e.gx * 10, -1, 11), 2.4, '#a9a3a6'); f(elip(e.gx * 10 - 4, -5, 3.4), '#ffffff', 0); S.X.globalAlpha = 1; }); }); if (e.terra) { const q = rnd(31); for (let i = 0; i < 17; i++) { const a = i % 2 ? -2.62 + q() * .75 : -1.25 + q() * .75, k = .93 + q() * .12; if (i / 17 < e.terra) K.seixo(Math.cos(a) * 100 * k, -20 + Math.sin(a) * 112 * k, 5 + q() * 10, i + 40, '#8a5640', '#472519'); } for (const [x, y, r] of [[-104, 30, 8], [112, 60, 9], [-112, 84, 7], [108, -10, 7]]) if (e.terra > .5) K.seixo(x, y, r, x + 200, '#8a5640', '#472519'); }
  if (e.suor > .02) GOTAS.forEach((g, i) => { const k = clamp(e.suor * 1.6 - i * .12); if (k <= 0) return; const d = ((e.t || 0) * .16 + i * .37) % 1, yy = g[1] + d * 22; em(g[0] + F(12), yy, 0, k * g[2] * 1.1, () => { f('M0,-15 C5,-5 8,0 8,6 C8,14 -8,14 -8,6 C-8,0 -5,-5 0,-15Z', COR.suor, 3); lin('M-3,6 q1,4 4,4', 2, '#fff'); }); });
}

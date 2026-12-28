// Peças do caso, todas desenhadas em código. Coordenadas do quadro 1080x1920.
import { COR } from './estilo.js';
import { S, P, f, lin, em, dentro, grav, li, ra, poli, elip, rect, lerp, clamp, ss, eo, back, rnd, lw } from './traco.js';
const T = COR.tinta;
/* ---------- cabeça ----------  e = { yaw, open, gx, gy, bY, bA, w, s, o, k, dentes, suor, saco, t } */
export const EXP = {
  deboche: { yaw: .1, open: .55, gx: .2, gy: .05, bY: 4, bA: -.35, bD: 10, w: 47, s: 1, o: .06, k: .5, dentes: 1, suor: 0 },
  ri: { yaw: 0, open: .42, gx: 0, gy: 0, bY: 10, bA: .05, bD: 0, w: 50, s: 1.1, o: .75, k: 0, dentes: 1, suor: 0 },
  duvida: { yaw: .12, open: .95, gx: .7, gy: .1, bY: 8, bA: .35, bD: 8, w: 36, s: -.12, o: .03, k: -.2, dentes: 0, suor: 0 },
  medo: { yaw: 0, open: 1.18, gx: 0, gy: .05, bY: 15, bA: 1.35, bD: 0, w: 42, s: -1, o: .14, k: 0, dentes: 1, suor: 1 },
  pavor: { yaw: 0, open: 1.45, gx: 0, gy: 0, bY: 21, bA: 1.45, bD: 0, w: 47, s: -1.1, o: .26, k: 0, dentes: 1, suor: 1.4 },
  grita: { yaw: 0, open: 1.25, gx: 0, gy: 0, bY: 19, bA: 1.6, bD: 0, w: 38, s: -1.25, o: 1, k: 0, dentes: 1, suor: 1 },
};
export const mix = (a, b, t) => { const r = {}; for (const k in a) r[k] = typeof a[k] === 'number' ? lerp(a[k], b[k] ?? a[k], t) : a[k]; return r; };
const GOTAS = [[-50, -112, .9], [88, -78, 1], [-90, -72, .9], [18, -122, .8], [-86, 24, .9], [92, 12, 1], [-64, 70, .8], [66, 74, .8]];
function olho(lado, e) {
  const h = Math.max(0, e.open) * 17, X = S.X, d = lado;
  // bolsa
  S.X.globalAlpha = .5; f(elip(0, 13, 25, 11), COR.peleS, 0); if (e.olheira) { S.X.globalAlpha = .55 * e.olheira; f(elip(0, 15, 29, 15), '#8a4f63', 0); } S.X.globalAlpha = 1;
  if (e.open < .14) { if (e.s > .5) { lin(P('M-27,7 Q0,-17 27,7'), 6); lin(P('M-20,17 Q0,7 20,17 M24,2 l10,-7 M25,9 l11,1'), 2.6); return; } lin(P(`M${-26},2 Q0,12 26,0`), 5.5); lin(P('M-20,14 Q0,22 20,12'), 2.4); return; }
  const p = P(`M${(-27 * d).toFixed(1)},3 C${(-13 * d).toFixed(1)},${(-h * 1.25).toFixed(1)} ${(14 * d).toFixed(1)},${(-h * 1.3).toFixed(1)} ${(27 * d).toFixed(1)},-1 C${(14 * d).toFixed(1)},${(h * .72 + 2).toFixed(1)} ${(-13 * d).toFixed(1)},${(h * .8 + 2).toFixed(1)} ${(-27 * d).toFixed(1)},3Z`);
  f(p, '#fbf6e9', 0);
  dentro(p, () => { const x = e.gx * 10, y = e.gy * 7 - 1; f(elip(x, y, 11.5), '#8a6a2c', 2.6); f(elip(x, y, 5.6), T, 0); f(elip(x - 4, y - 4, 2.6), '#fff', 0); grav(null, [-28, -24, 28, -2], .7, 6, li(0, -h * .95, 0, -h * .3, .55)); });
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
export const CRANIO = 'M0,-134 C62,-136 100,-102 104,-42 C106,-10 111,18 111,52 C111,94 84,124 44,136 C20,142 -20,142 -44,136 C-84,124 -111,94 -111,52 C-111,18 -106,-10 -104,-42 C-100,-102 -62,-136 0,-134Z';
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
  em(F(25), 84, 0, 1, () => boca(e));
  em(nx, 30, 0, [1 + .16 * (e.narina || 0), 1 + .05 * (e.narina || 0)], () => { const n = 'M-17,-20 C-40,-16 -44,16 -22,21 C-10,33 12,33 23,21 C44,16 40,-16 18,-20 C8,-25 -8,-25 -17,-20Z'; f(n, '#eba582', 0); grav(n, [-44, -26, 44, 34], .75, 7.5, li(0, 36, 0, 8, .75)); grav(n, [-44, -26, 0, 34], .75, 7.5, li(-44, 0, -20, 0, .6)); lin('M-17,-18 C-40,-16 -44,16 -22,21 C-10,33 12,33 23,21 C44,16 40,-16 18,-18', 4.2); lin('M-15,20 q5,-8 11,-1 M6,20 q6,-7 11,0', 3.4); f(elip(9, -9, 7, 5, -.4), '#fbd3b6', 0); });
  X.restore(); if (e.meia) dentro(CRANIO, () => { const m = 'M10,-140 C34,-96 12,-62 26,-34 C48,-6 18,10 44,34 C52,58 24,76 34,98 C36,120 16,130 10,146 L130,146 L130,-140Z'; X.globalAlpha = .7; f(m, '#141014', 0); X.globalAlpha = 1; grav(null, [-40, -138, 60, 142], .75, 8, li(46, 0, -26, 0, .95)); em(43 + F(23), -14, 0, 1, () => { S.X.globalAlpha = .85; lin('M-27,3 C-13,-27 14,-28 27,-1 C14,17 -13,19 -27,3Z', 3, '#a9a3a6'); lin(elip(e.gx * 10, -1, 11), 2.4, '#a9a3a6'); f(elip(e.gx * 10 - 4, -5, 3.4), '#ffffff', 0); S.X.globalAlpha = 1; }); }); if (e.terra) { const q = rnd(31); for (let i = 0; i < 17; i++) { const a = i % 2 ? -2.62 + q() * .75 : -1.25 + q() * .75, k = .93 + q() * .12; if (i / 17 < e.terra) seixo(Math.cos(a) * 100 * k, -20 + Math.sin(a) * 112 * k, 5 + q() * 10, i + 40, '#8a5640', '#472519'); } for (const [x, y, r] of [[-104, 30, 8], [112, 60, 9], [-112, 84, 7], [108, -10, 7]]) if (e.terra > .5) seixo(x, y, r, x + 200, '#8a5640', '#472519'); }
  if (e.suor > .02) GOTAS.forEach((g, i) => { const k = clamp(e.suor * 1.6 - i * .12); if (k <= 0) return; const d = ((e.t || 0) * .16 + i * .37) % 1, yy = g[1] + d * 22; em(g[0] + F(12), yy, 0, k * g[2] * 1.1, () => { f('M0,-15 C5,-5 8,0 8,6 C8,14 -8,14 -8,6 C-8,0 -5,-5 0,-15Z', COR.suor, 3); lin('M-3,6 q1,4 4,4', 2, '#fff'); }); });
}
/* ---------- corpo (0,0 = meio do assento) ---------- */
function xadrez(p, b, giro = 0) { dentro(p, () => { const X = S.X; X.globalAlpha = .34; for (let x = -260; x < 260; x += 34) lin(poli([[x + giro * -300, -300], [x + giro * 300, 340]], false), 3.4, COR.xadrez); for (let y = -280; y < 340; y += 34) lin(poli([[-260, y], [260, y + 6]], false), 3.4, COR.xadrez); X.globalAlpha = .3; for (let x = -243; x < 260; x += 34) lin(poli([[x + giro * -300, -300], [x + giro * 300, 340]], false), 1.8, '#0f4a4c'); X.globalAlpha = 1; }); }
const TRONCO = 'M-66,-208 C-128,-200 -166,-178 -172,-120 C-168,-70 -156,-20 -150,26 Q0,60 150,26 C156,-20 168,-70 172,-120 C166,-178 128,-200 66,-208 Q0,-180 -66,-208Z';
export function tronco() {
  f(TRONCO, COR.paleto, 0); xadrez(TRONCO); lustre(TRONCO, [-176, -210, 176, 56]); lin(TRONCO, 5.5); grav(TRONCO, [-175, -210, 175, 60], .75, 9.5, li(-176, 0, -118, 0, .75)); grav(TRONCO, [-175, -210, 175, 60], .75, 9.5, li(178, 0, 140, 0, .5)); grav(TRONCO, [-175, -10, 175, 60], .75, 9.5, li(0, 52, 0, 8, .7));
  f('M-62,-206 L-50,-60 L-34,44 L34,44 L50,-60 L62,-206 Q0,-178 -62,-206Z', COR.colete, 4.5); f('M-58,-206 L0,-88 L58,-206 Q0,-180 -58,-206Z', COR.camisa, 4);
  for (const y of [-62, -26, 10]) { f(elip(0, y, 6), COR.gravata, 2.6); } lin('M0,-88 L0,44', 2.8); lustre('M-62,-206 L-50,-60 L-34,44 L34,44 L50,-60 L62,-206Z', [-62, -206, 62, 46], .7); grav('M-62,-206 L-50,-60 L-34,44 L34,44 L50,-60 L62,-206Z', [-62, -206, 62, 46], .75, 9, li(-56, 0, -22, 0, .6));
  for (const d of [-1, 1]) em(0, 0, 0, [d, 1], () => { const l = 'M58,-210 L92,-196 L112,-140 L88,-132 L98,-116 L44,-22 L50,-84 L62,-206Z'; f(l, COR.paletoE, 4.8); grav(l, [40, -212, 114, -20], .75, 9, li(40, 0, 78, 0, .55)); });
  // cravo de pano no bolso
  f('M100,-92 h40 v8 h-40Z', COR.paletoE, 3.4); f('M106,-92 l6,-18 l9,10 l9,-13 l6,21Z', COR.gravata, 3.4);
}
export function gola() { f('M-50,-216 C-60,-196 -40,-172 0,-166 C40,-172 60,-196 50,-216Z', COR.peleS, 4); f('M-60,-218 L-72,-186 L-22,-158 L0,-176 L22,-158 L72,-186 L60,-218 L36,-196 L0,-184 L-36,-196Z', COR.camisa, 4.6);
  for (const d of [-1, 1]) em(0, -164, 0, [d, 1], () => { f('M4,-6 C18,-26 44,-26 50,-18 C54,-4 54,10 49,20 C40,26 18,22 4,8Z', COR.gravata, 4.2); f(elip(24, -8, 3.6), COR.creme, 0); f(elip(38, 4, 3.6), COR.creme, 0); f(elip(22, 10, 3), COR.creme, 0); f(elip(42, -14, 3), COR.creme, 0); }); f(rect(-11, -177, 22, 24, 7), '#7a3c72', 4); }
/* mão no braço da cadeira. m = { abre 0..1, sobe [4 dedos 0..1], forca 0..1 } */
const MAO0 = { abre: 0, sobe: [0, 0, 0, 0], forca: 0 };
function mao(d, m = MAO0) { em(0, 0, 0, [d, 1], () => { const a = m.abre, F = m.forca, pal = 'M-34,-14 C-36,-32 -16,-36 0,-35 C20,-36 35,-28 35,-8 C36,4 32,12 22,14 L-24,14 C-32,10 -34,0 -34,-14Z';
  f(pal, COR.pele, 4.8);
  for (let i = 3; i >= 0; i--) { const u = m.sobe[i] || 0, x = -21 + i * 14.4 + a * (i - 1.5) * 7, L = (31 + a * 13 - F * 5) * (1 - .5 * u), an = -a * (i - 1.5) * .3; em(x, 2 - u * 9, an, 1, () => { const p = rect(-8.4, -6, 16.8, L + 6, 8); f(p, COR.pele, 4); grav(p, [-9, -6, 9, L], .75, 7, li(0, L + 2, 0, L - 17, .6)); lin(`M-4,${(L * .42).toFixed(1)} h8`, 2); }); }
  dentro(pal, () => f('M-30,-30 L32,-30 L32,-2 L-30,-2Z', COR.pele, 0)); lin('M-34,2 C-36,-32 -16,-36 0,-35 C20,-36 35,-28 35,2', 4.8); if (F > .2) for (let i = 0; i < 4; i++) lin(P(`M${-26 + i * 14},-9 q5,-7 10,0`), 2.6);
  em(-28, -8, a * .75 - F * .12, 1, () => { f('M4,-8 C-14,-8 -26,2 -22,18 C-14,26 -2,20 2,10Z', COR.pele, 4.2); }); grav(pal, [-36, -36, 36, 16], .75, 7, li(-36, 0, -8, 0, .5)); }); }
export function correia(x1, y1, x2, y2, h, k = 1, arco = 0) { // k = quanto já fechou
  if (k <= 0) return; const xx = lerp(x1, x2, k), yy = lerp(y1, y2, k), m = (x1 + xx) / 2, a = arco * k; const p = P(`M${x1},${y1 - h / 2} Q${m.toFixed(1)},${((y1 + yy) / 2 - h / 2 + a).toFixed(1)} ${xx.toFixed(1)},${(yy - h / 2).toFixed(1)} L${xx.toFixed(1)},${(yy + h / 2).toFixed(1)} Q${m.toFixed(1)},${((y1 + yy) / 2 + h / 2 + a).toFixed(1)} ${x1},${y1 + h / 2}Z`);
  f(p, COR.couro, 4.8); grav(p, [Math.min(x1, xx), y1 - h, Math.max(x1, xx), y1 + h + a], .75, 8, li(0, y1 + h * .7 + a, 0, y1, .7)); lin(P(`M${x1 + 4},${y1 - h * .28} Q${m.toFixed(1)},${((y1 + yy) / 2 - h * .28 + a).toFixed(1)} ${(xx - 4).toFixed(1)},${(yy - h * .28).toFixed(1)}`), 2, '#a56a45');
}
// entrada da correia: k 0..1; voa de (dx,dy), estala no lugar e assenta
export function entra(k, dx, dy, rot, fn) { if (k <= 0) return; const u = clamp(k / .62), v = clamp((k - .62) / .38), q = Math.pow(1 - u, 1.6), e = 1 + .55 * q - .07 * Math.sin(v * 3.14); em(dx * q, dy * q, rot * q, [e, 1 + .9 * q - .1 * Math.sin(v * 3.14)], fn); }
export function fivela(x, y, s, k) { if (k > 0) em(x, y, 0, s * k, () => { f(rect(-17, -21, 34, 42, 6), COR.metal, 4.4); f(rect(-8, -11, 16, 22, 3), COR.couro, 3.4); lin('M-8,0 H20', 5, '#eef2f3'); lin('M-8,0 H20', 1.6); }); }
const manga = (o = 0) => { const k = Math.round(o); return `M112,${-186 - k} C164,${-180 - k} ${188 + (k * .3 | 0)},${-140 - (k * .6 | 0)} ${206 + (k * .5 | 0)},-74 C${218 + (k * .4 | 0)},-40 220,-20 214,2 L158,4 C150,-24 146,-54 134,${-88 - (k * .4 | 0)}Z`; };
/* luz do pano: vem de cima à direita; escurece à esquerda e embaixo */
export function lustre(p, b, forte = 1) { if (S.mini) return; const X = S.X; dentro(p, () => { let g = X.createLinearGradient(b[0], b[1], b[2], b[1] + (b[3] - b[1]) * .45); g.addColorStop(0, `rgba(8,14,26,${.46 * forte})`); g.addColorStop(.42, `rgba(8,14,26,${.12 * forte})`); g.addColorStop(.6, 'rgba(255,244,205,0)'); g.addColorStop(.84, `rgba(255,244,205,${.24 * forte})`); g.addColorStop(1, `rgba(255,244,205,${.08 * forte})`); X.fillStyle = g; X.fillRect(b[0], b[1], b[2] - b[0], b[3] - b[1]); g = X.createLinearGradient(0, b[1], 0, b[3]); g.addColorStop(.5, 'rgba(8,14,26,0)'); g.addColorStop(1, `rgba(8,14,26,${.34 * forte})`); X.fillStyle = g; X.fillRect(b[0], b[1], b[2] - b[0], b[3] - b[1]); }); }
export function braco(d, c = 1, o = 0, m) { em(0, 0, 0, [d, 1], () => {
  const p = manga(o); f(p, COR.paleto, 0); xadrez(p, 0, .12); em(0, 0, 0, [1, 1], () => lustre(p, d > 0 ? [104, -196 - o, 224, 8] : [224, -196 - o, 104, 8], .9)); lin(p, 5.5); grav(p, [110, -190 - o, 222, 6], .75, 9, d < 0 ? li(222, 0, 172, 0, .8) : li(134, 0, 166, 0, .7)); lin('M150,-40 q16,8 30,2 M152,-64 q12,4 20,0', 3); if (o > 5) lin(`M128,${-150 - o} q18,10 40,4 M136,${-128 - o * .6} q14,8 32,4`, 2.8);
  f('M160,-2 L212,-4 L210,12 L162,13Z', COR.camisa, 4); em(187, 30 - (m?.forca || 0) * 2, 0, 1, () => mao(1, m));
  entra(c, 150, -40, .9, () => { const p = 'M145,-14 C142,0 143,10 148,17 C172,27 204,27 226,15 C231,4 230,-6 226,-17 C202,-5 168,-4 145,-14Z'; f(p, COR.couro, 4.8); grav(p, [142, -18, 232, 28], .75, 8, li(0, 28, 0, 2, .7)); lin('M150,-7 C172,2 202,1 222,-9', 2, '#a56a45'); for (const x of [150, 221]) lin(P(`M${x},14 L${x},52`), 13); for (const x of [150, 221]) lin(P(`M${x},16 L${x},50`), 6.5, COR.couro); fivela(187, 5, .74, 1); }); }); }
/* correia do peito: presa ao encosto por trás, contorna braços e tronco */
export function correiaPeito(c, o = [0, 0]) { if (c > 0) em(0, -44, 0, 1, () => correiaBase(c, o)); }
function correiaBase(c, o) { const X = S.X, corpo = new Path2D(); corpo.addPath(P(TRONCO), new DOMMatrix([1, 0, 0, 1, 0, 44])); corpo.addPath(P(manga(o[1])), new DOMMatrix([1, 0, 0, 1, 0, 44])); corpo.addPath(P(manga(o[0])), new DOMMatrix([-1, 0, 0, 1, 0, 44]));
  const faixa = 'M-236,-92 C-150,-52 150,-52 236,-92 L240,-46 C150,-6 -150,-6 -240,-46Z';
  if (c > .6) dentro(corpo, () => { grav('M-240,-50 C-150,-8 150,-8 240,-50 L240,-14 C150,22 -150,22 -240,-14Z', [-240, -50, 240, 24], .75, 8, li(0, 22, 0, -40, -.1), T, 1); grav('M-240,-46 C-150,-6 150,-6 240,-46 L240,-22 C150,16 -150,16 -240,-22Z', [-240, -46, 240, 20], .75, 8, .55); lin('M-120,-6 q8,18 2,34 M-96,-2 q6,14 0,26 M118,-6 q-8,18 -2,34 M94,-2 q-6,14 0,26', 3); });
  const des = () => { f(faixa, COR.couro, 5); grav(faixa, [-242, -92, 242, 0], .75, 8, (x, y) => .75 * ss(-46, -12, y + Math.abs(x) * .13) + .7 * ss(140, 205, Math.abs(x))); lin('M-232,-82 C-150,-44 150,-44 232,-82', 2.4, '#a56a45'); lin('M-232,-56 C-150,-17 150,-17 232,-56', 1.8, '#a56a45'); };
  entra(c, 0, -420, .5, () => { if (c > .6) { dentro(corpo, des); X.save(); X.clip(corpo); X.restore();  } else des(); fivela(4, -38, 1.25, 1); }); }
const PERNA = 'M-140,48 C-146,-14 -110,-32 -74,-32 C-34,-32 -4,-12 -8,46 C-6,120 -14,190 -20,254 L-116,254 C-124,190 -134,120 -140,48Z';
function pe(d) { em(-66, 292, .05, 1, () => { f('M-27,-46 L27,-46 L29,-14 L-29,-14Z', COR.pele, 4.6); const p = 'M-29,-22 C-40,-2 -48,14 -47,28 C-30,40 34,42 46,30 C48,12 38,-6 29,-22 C12,-30 -12,-30 -29,-22Z'; f(p, COR.pele, 5); grav(p, [-50, -30, 50, 42], .75, 8, li(d > 0 ? -48 : 48, 0, d > 0 ? -8 : 8, 0, .8)); for (const [x, r, y] of [[-40, 7.5, 30], [-26, 8.5, 35], [-10, 9.5, 38], [8, 10.5, 39], [30, 14.5, 36]]) { f(elip(x, y, r, r * .94), COR.pele, 4.2); f(elip(x + 1, y + r * .1, r * .5, r * .42), '#f8dcc4', 2); } lin('M-14,-12 q3,16 -2,28 M6,-12 q2,16 1,30', 2, COR.peleS); }); }
export function perna(d, c = 1, sujo = 0, nu = 0) { em(0, 0, 0, [d, 1], () => {
  if (nu) pe(d); else em(-68, 296, .06, 1, () => { const s = 'M-44,-34 C-54,-4 -60,24 -50,36 C-30,46 30,46 50,36 C60,24 54,-4 44,-34Z'; f('M-38,-50 h76 v24 h-76Z', COR.camisa, 4); f(s, COR.sapato, 5); f('M-40,-6 C-52,18 -52,34 -46,36 C-28,45 28,45 46,36 C52,34 52,18 40,-6 C20,-18 -20,-18 -40,-6Z', COR.sapatoC, 4); lin('M-20,-30 L16,-24 M-18,-21 L18,-15 M16,-30 L-18,-23', 3.4, '#f4ead0'); grav(s, [-60, -36, 60, 46], .75, 8, li(d > 0 ? -58 : 58, 0, d > 0 ? -18 : 18, 0, .8)); f('M-52,34 C-30,44 30,44 52,34 L52,44 C30,54 -30,54 -52,44Z', '#2b1a14', 3.6); });
  f(PERNA, COR.calca, 0); xadrezPerna(); lustre(PERNA, d > 0 ? [-146, -34, 0, 256] : [0, -34, -146, 256]); lin(PERNA, 5.5); grav(PERNA, [-146, -34, 0, 256], .75, 9.5, d > 0 ? li(-148, 0, -96, 0, .85) : li(0, 0, -46, 0, .8)); grav(PERNA, [-146, -34, 0, 90], .75, 9.5, (x, y) => .55 * (1 - Math.abs(y - 66) / 26)); lin('M-128,60 C-104,82 -44,82 -18,58', 3.8); lin('M-70,96 C-72,150 -70,200 -69,244', 2.4, '#125658');
  f('M-120,236 L-16,236 L-18,262 L-118,262Z', COR.calca, 4.6);
  if (sujo > 0) { const r = rnd(d * 7 + 20); for (let i = 0; i < 26; i++) { const x = -124 + r() * 104, y = -20 + r() * 200, q = 4 + r() * 8; if (r() < sujo) { if (r() > .4) seixo(x, y, q * .9, i + d * 9, r() > .5 ? '#8a5640' : '#6b3d2c', '#3a1d14'); else { S.X.globalAlpha = .5; f(P(`M${x - q * 1.6},${y} q${q},${-q * 1.3} ${q * 2.2},${-q * .3} q${q * 1.2},${q * .8} ${-q * .4},${q * 1.3} q${-q * 1.4},${q * .5} ${-q * 1.8},${-q}Z`), '#6b3d2c', 0); S.X.globalAlpha = 1; } } } }
  entra(c, -150, 150, -.8, () => { const p = 'M-214,176 L-172,176 C-140,188 -60,190 -10,176 C-5,190 -6,204 -11,214 C-60,228 -140,226 -172,214 L-214,214Z'; f(p, COR.couro, 5); grav(p, [-216, 174, -4, 230], .75, 8, (x, y) => .75 * ss(196, 222, y) + .5 * ss(-128, -150, x) * ss(-176, -160, x)); lin('M-208,184 L-172,184 C-140,196 -60,198 -14,185', 2, '#a56a45'); lin('M-170,178 L-170,213', 3.4); fivela(-68, 206, 1, 1); }); });
  function xadrezPerna() { dentro(PERNA, () => { S.X.globalAlpha = .22; for (let x = -150; x < 0; x += 30) lin(poli([[x, -40], [x + 12, 260]], false), 3, COR.xadrez); for (let y = -30; y < 260; y += 34) lin(poli([[-150, y], [0, y + 5]], false), 3, COR.xadrez); S.X.globalAlpha = 1; }); } }
/* ---------- cadeira ---------- */
export function tabua(x, y, w, h, vert = 1, r = 5) { const p = rect(x, y, w, h, r); f(p, COR.mad, 5); vert ? grav(p, [x, y, x + w, y + h], .75, 9, li(x, 0, x + w * .5, 0, .65)) : grav(p, [x, y, x + w, y + h], .75, 9, li(0, y + h, 0, y + h * .4, .65)); dentro(p, () => { const q = rnd(x * 3 + y | 0); for (let i = 0; i < 3; i++) { const a = q(); vert ? lin(P(`M${x + w * (.3 + a * .6)},${y + h * q()} q4,${h * .12} 0,${h * .25}`), 1.8, COR.madE) : lin(P(`M${x + w * q() * .8},${y + h * (.2 + a * .6)} q${w * .1},4 ${w * .2},0`), 1.8, COR.madE); } vert ? lin(poli([[x + w - 6, y + 8], [x + w - 6, y + h - 8]], false), 2.4, COR.madC) : lin(poli([[x + 8, y + 6], [x + w - 8, y + 6]], false), 2.4, COR.madC); }); }
export function encosto() { for (const x of [-116, -46, 16, 86]) tabua(x, -330, 32, 330); tabua(-190, -345, 36, 400); tabua(154, -345, 36, 400); const c = 'M-196,-318 C-120,-392 120,-392 196,-318 L196,-272 C120,-330 -120,-330 -196,-272Z'; f(c, COR.mad, 5); grav(c, [-196, -380, 196, -270], .75, 9, (x, y) => .7 * (1 - ((-272 - Math.cos(x / 125) * 44) - y) / 22)); for (const x of [-172, 172]) { f(P(`M${x - 20},-338 L${x},-396 L${x + 20},-338 Q${x},-326 ${x - 20},-338Z`), COR.mad, 5); grav(P(`M${x - 20},-338 L${x},-396 L${x + 20},-338Z`), [x - 20, -396, x + 20, -330], .75, 8, li(x - 20, 0, x + 6, 0, .7)); } }
export function frenteCadeira() { tabua(-170, 58, 340, 46, 0); for (const x of [-208, 168]) tabua(x, 44, 40, 296); }
export function bracosCadeira() { for (const x of [-214, 160]) tabua(x, 42, 54, 30, 0, 9); }
export function sombraCadeira(dx, dy, cor = T, al = .62) { em(dx, dy, 0, 1, () => { const p = new Path2D(); p.addPath(rect(-190, -345, 36, 640)); p.addPath(rect(154, -345, 36, 640)); p.addPath(P('M-196,-318 C-120,-392 120,-392 196,-318 L196,-272 C120,-330 -120,-330 -196,-272Z')); p.addPath(elip(0, -320, 118, 138)); p.addPath(P(TRONCO)); p.addPath(rect(-150, 0, 300, 290)); S.X.globalAlpha = al * .5; f(p, cor, 0); S.X.globalAlpha = 1; grav(p, [-215, -460, 215, 300], .75, 10, .72, cor, al); }); }
/* homem sentado: p = { exp, tilt, bob, peito, punho, pe, sujo } */
export function sentado(p) {
  encosto(); frenteCadeira(); bracosCadeira();
  const o = p.ombro || [0, 0], om = (o[0] + o[1]) / 2, mx = p.mexe || 0;
  em(0, 26 + (p.bob || 0), (o[0] - o[1]) * .0022 + (p.foge || 0) * .05, [1, 1 + om / 240], () => em(0, -26, 0, 1, () => tronco()));
  em(0, (p.bob || 0) * .5, 0, 1, () => { braco(-1, p.punho ?? 1, o[0], p.maos?.[0]); braco(1, p.punho ?? 1, o[1], p.maos?.[1]); }); correiaPeito(p.peito ?? 1, o);
  em(mx, 0, mx * .004, 1, () => perna(1, p.peD ?? 1, p.sujo || 0, p.nu)); em(-mx * .7, 0, 0, 1, () => perna(-1, p.peE ?? 1, p.sujo || 0, p.nu));
  if (p.terra) { const q = rnd(8); for (let i = 0; i < 22; i++) { const d = q() < .5 ? -1 : 1, u = q(); if (i / 22 < p.terra) seixo(d * lerp(74, 186, u), lerp(-196, -128, u * u) + q() * 12, 5 + q() * 9, i, '#8a5640', '#472519'); } }
  cabecaNoCorpo(p);
}
export function cabecaNoCorpo(p) { em(0, p.bob || 0, 0, 1, () => { gola(); em((p.dx || 0) + (p.foge || 0) * 34, -196 - (p.hy || 0), (p.tilt || 0) + (p.foge || 0) * .2, 1, () => { S.X.save(); S.X.translate(0, -122); cabeca(p.exp); S.X.restore(); }); }); }
/* homem em pé com a pá */
export function emPe(p) {
  for (const d of [1, -1]) em(0, 0, 0, [d, 1], () => { em(-66, 372, .05, 1, () => { f('M-40,-30 C-54,0 -60,20 -50,32 C-30,42 30,42 46,32 C56,20 50,0 38,-30Z', COR.sapato, 5); f('M-38,-2 C-50,16 -50,30 -46,32 C-28,41 26,41 42,32 C50,28 48,14 36,-2 C18,-12 -20,-12 -38,-2Z', COR.sapatoC, 4); f('M-50,30 C-30,40 30,40 48,30 L48,40 C30,50 -30,50 -50,40Z', '#2b1a14', 3.4); }); const q = 'M-146,10 L0,30 L-10,120 L-22,346 L-112,346 C-126,240 -140,120 -146,10Z'; f(q, COR.calca, 5.5); dentro(q, () => { S.X.globalAlpha = .22; for (let x = -150; x < 10; x += 30) lin(poli([[x, 0], [x + 14, 350]], false), 3, COR.xadrez); for (let y = 20; y < 350; y += 34) lin(poli([[-150, y], [0, y + 5]], false), 3, COR.xadrez); S.X.globalAlpha = 1; }); grav(q, [-148, 0, 4, 350], .75, 9.5, d > 0 ? li(-150, 0, -92, 0, .8) : li(-6, 0, -58, 0, .8)); lin('M-70,60 C-74,160 -70,260 -68,336', 2.6, '#125658'); });
  if (p.gesto) gestoEmPe(p.gesto); // braço erguido sai de trás do ombro
  tronco();
  const pend = 'M-112,-186 C-164,-180 -190,-140 -204,-60 C-212,-10 -214,40 -210,84 L-154,84 C-150,20 -146,-40 -134,-88Z'; em(-184, 112, 0, 1, () => mao(-1)); f(pend, COR.paleto, 5.5); xadrez(pend, 0, -.05); grav(pend, [-216, -190, -110, 90], .75, 9, li(-214, 0, -166, 0, .8)); f('M-212,78 L-152,78 L-153,94 L-211,94Z', COR.camisa, 4);
  if (p.gesto) { cabecaNoCorpo(p); return; }
  em(262, -66, 0, 1, () => pa(1));
  const alto = 'M112,-186 C160,-182 190,-150 204,-104 C216,-68 226,-46 236,-56 L276,-20 C262,24 222,34 196,8 C166,-24 148,-60 134,-88Z'; f(alto, COR.paleto, 5.5); xadrez(alto, 0, .2); grav(alto, [110, -190, 280, 34], .75, 9, li(0, 34, 0, -34, .8)); em(262, -50, -.2, 1, () => mao(-1));
  cabecaNoCorpo(p);
}
/* pá: empunhadura em (0,0), lâmina para baixo */
export function pa(terra = 0) {
  const c = rect(-11, 30, 22, 300, 4); f(c, COR.mad, 4.8); grav(c, [-11, 30, 11, 330], .75, 8, li(-11, 0, 4, 0, .7)); f('M-34,-10 L34,-10 L16,34 L-16,34Z M-22,2 L22,2 L10,24 L-10,24Z', '#8d979c', 4.6); f(rect(-38, -20, 76, 16, 7), COR.mad, 4.6);
  const l = 'M-15,300 L15,300 L20,336 L66,342 C72,400 48,452 0,484 C-48,452 -72,400 -66,342 L-20,336Z'; f(l, '#aab4b9', 5.2); f('M8,350 L56,354 C58,400 40,436 8,462Z', '#d5dde0', 0); grav(l, [-70, 300, 70, 486], .75, 9, li(-68, 0, 0, 0, .8)); lin(l, 5.2); lin('M0,312 L0,430', 3.6);
  if (terra) { f('M-62,420 C-40,404 -20,424 4,410 C28,400 44,420 56,412 C44,448 24,470 0,484 C-26,468 -50,446 -62,420Z', '#6b4836', 4); grav('M-62,420 C-40,404 -20,424 4,410 C28,400 44,420 56,412 C44,448 24,470 0,484 C-26,468 -50,446 -62,420Z', [-62, 400, 60, 486], .75, 8, .4); }
}
/* pá vista de lado, despejando terra */
export function paDespeja(carga = 1) { f(rect(-14, -420, 24, 330, 4), COR.mad, 5); grav(rect(-14, -420, 24, 330, 4), [-14, -420, 10, -90], .75, 9, li(-14, 0, 4, 0, .7)); const l = 'M-22,-104 L18,-104 L26,-70 L72,-58 C80,10 50,70 0,104 C-50,70 -80,10 -72,-58 L-28,-70Z'; f(l, '#aab4b9', 5.4); grav(l, [-78, -104, 78, 106], .75, 9.5, li(-74, 0, 10, 0, .85)); lin(l, 5.4); if (carga > .02) em(0, 90 * (1 - carga), 0, [lerp(.6, 1, carga), Math.max(.05, carga)], () => { f('M-64,-50 C-50,-78 -20,-66 0,-82 C24,-70 52,-80 64,-50 C74,0 46,62 0,92 C-46,62 -74,0 -64,-50Z', COR.monte, 5); grav('M-64,-50 C-50,-78 -20,-66 0,-82 C24,-70 52,-80 64,-50 C74,0 46,62 0,92 C-46,62 -74,0 -64,-50Z', [-74, -82, 74, 92], .75, 9, li(-70, 0, 40, 0, .7)); for (const [x, y, r] of [[-22, -30, 12], [20, -44, 9], [10, 10, 13], [-26, 24, 9]]) seixo(x, y, r, 3); }); }
/* ---------- pedra, terra, capim ---------- */
export function seixo(x, y, r, s, cor = COR.pedra, esc = COR.pedraE) { const q = rnd(s * 97 + 13), n = 7, p = []; for (let i = 0; i < n; i++) { const a = i / n * 6.283 + q() * .5, k = r * (.78 + q() * .4); p.push([x + Math.cos(a) * k * 1.25, y + Math.sin(a) * k * .82]); } const pp = poli(p); f(pp, cor, 0); if (r * S.z > 5) { grav(pp, [x - r * 1.5, y - r, x + r * 1.5, y + r], .75, Math.min(8, r * .5 * Math.pow(S.z, .3) + 3), li(x - r * .3, y + r, x + r * .3, y - r * .5, .95), esc); lin(poli(p.slice(4, 7).map(a => [lerp(a[0], x, .22), lerp(a[1], y, .25)]), false), Math.min(3, r * .16), '#d9a67c'); } lin(pp, Math.min(4.6, 1.6 + r * .16)); }
export function tufo(x, y, s, cor = null) { const p = P(`M${x - 14 * s},${y - 13 * s} L${x - 6 * s},${y} L${x - 3 * s},${y - 22 * s} L${x + 2 * s},${y} L${x + 13 * s},${y - 17 * s} L${x + 7 * s},${y + 2 * s} L${x - 9 * s},${y + 1 * s}Z`); f(p, cor, 2.6); }
export function flor(x, y, s) { lin(P(`M${x},${y} q${4 * s},${18 * s} ${-2 * s},${34 * s}`), 3); for (let i = 0; i < 7; i++) { const a = i / 7 * 6.283; f(elip(x + Math.cos(a) * 11 * s, y + Math.sin(a) * 9 * s, 7 * s, 4.6 * s, a), '#fbf6e6', 2.2); } f(elip(x, y, 6 * s, 5 * s), '#e6b545', 2.2); }
export function lapide(x, y, w, h, tipo, c = '#b9b7ac', e = '#8b897f', al = .7) {
  em(x, y, 0, 1, () => { const pr = w * .13; let fr;
    if (tipo === 2) { const a = w * .15; fr = P(`M${-a},0 L${-a * .8},${-h * .5} L${-w / 2},${-h * .5} L${-w / 2},${-h * .72} L${-a * .8},${-h * .72} L${-a * .7},${-h} L${a * .7},${-h} L${a * .8},${-h * .72} L${w / 2},${-h * .72} L${w / 2},${-h * .5} L${a * .8},${-h * .5} L${a},0Z`); em(pr * .6, -pr * .3, 0, 1, () => f(fr, e, 4)); f(fr, c, 4.4); grav(fr, [-w / 2, -h, w / 2, 0], .75, 9, li(w * .2, 0, -w * .1, -h, al)); f(rect(-w * .34, -h * .1, w * .68, h * .1), c, 4); return; }
    fr = tipo === 1 ? P(`M${-w / 2},0 L${-w / 2},${-h * .62} C${-w / 2},${-h * 1.12} ${w / 2},${-h * 1.12} ${w / 2},${-h * .62} L${w / 2},0Z`) : P(`M${-w / 2},0 L${-w / 2},${-h * .7} Q${-w * .34},${-h * .72} ${-w * .3},${-h * .86} Q0,${-h * 1.1} ${w * .3},${-h * .86} Q${w * .34},${-h * .72} ${w / 2},${-h * .7} L${w / 2},0Z`);
    em(pr, -pr * .25, 0, 1, () => { f(fr, e, 4.4); grav(fr, [-w / 2, -h, w / 2, 0], .75, 8, .5, T, al + .2); }); f(fr, c, 4.8); em(0, -h * .05, 0, .84, () => lin(fr, 2.2, '#efece0')); grav(fr, [-w / 2, -h, w / 2, 0], .75, 9, li(-w * .1, 0, w * .16, -h * .5, al * .7));
    // ramo de louro e linhas de texto gravadas
    for (let i = 0; i < 8; i++) { const a = i / 8 * 6.283; f(elip(Math.cos(a) * w * .11, -h * .66 + Math.sin(a) * w * .11, w * .042, w * .024, a + 1.57), '#d9d6c8', 2); }
    for (let i = 0; i < 4; i++) lin(P(`M${-w * (.3 - (i % 2) * .05)},${-h * (.44 - i * .075)} H${w * (.28 - (i * 7 % 3) * .05)}`), 2.4); f(rect(-w * .58, -h * .07, w * 1.16 + pr * .4, h * .1, 3), c, 4.4); });
}
const arv = {}; export function cipreste(x, y, w, h, c, e, s = 1) { const k = s + '|' + w + '|' + h; let p = arv[k]; if (!p) { const q = rnd(s * 31), l = [], n = 13; for (let i = 0; i <= n; i++) { const u = i / n, r = w / 2 * Math.sin(Math.pow(u, .75) * 2.7 + .12); l.push([-(r + (i % 2) * w * .06 + q() * 6), -h * (1 - u)]); } const rr = l.map((a, i) => [-a[0] + (i % 2 ? -1 : 1) * w * .04, a[1]]).reverse(); p = arv[k] = poli([[0, -h - 14], ...l, ...rr]); } em(x, y, 0, 1, () => { f(rect(-w * .07, -8, w * .14, 34), '#4a3527', 4); f(p, c, 4.8); grav(p, [-w * .6, -h - 14, w * .6, 0], 1.0, 10, li(w * .55, 0, -w * .12, -h * .1, .85), e, 1); grav(p, [-w * .6, -h, w * .6, 0], .75, 10, li(w * .6, 0, w * .12, 0, .7), T, .75); const q = rnd(s + 5); for (let i = 0; i < 12; i++) { const a = -h * (.15 + q() * .7), b = (q() - .55) * w * .5; lin(P(`M${b},${a} l6,-12 l5,10 l6,-9`), 2.2, e); } }); }
export function grade(y, h, x0, x1, cor = '#4c4a45') { for (let x = x0; x < x1; x += 46) { f(rect(x - 5, y - h, 10, h), cor, 2.8); f(P(`M${x - 11},${y - h + 2} L${x},${y - h - 30} L${x + 11},${y - h + 2}Z`), cor, 2.8); } for (const q of [.82, .16]) f(rect(x0, y - h * q - 7, x1 - x0, 14), cor, 3); }
/* ---------- coleira ---------- */
export function coleira(giro, abre) { // giro = rotação no plano; abre = achatamento da elipse
  em(0, 0, giro, 1, () => { const a = Math.max(.16, Math.abs(abre)), e = P(`M-78,0 A78,${78 * a} 0 1 1 78,0 A78,${78 * a} 0 1 1 -78,0`); lin(e, 27 * Math.pow(S.z, 0)); lin(e, 18, '#8d0f1e'); const g = P(`M-78,0 A78,${78 * a} 0 0 0 78,0`); lin(g, 28); lin(g, 19.5, COR.vermelho); lin(P(`M-66,${26 * a} A78,${78 * a} 0 0 0 10,${74 * a}`), 3.4, '#ff8b86'); em(30, 72 * a + 33, giro * -.6, 1, () => { lin('M0,-36 v30', 7); lin('M0,-34 v24', 2.6, COR.metal); f(elip(0, 8, 19), COR.ouro, 4.6); lin('M-5,2 c-5,2 -5,10 0,12 M4,2 v12', 2.8, '#7d5410'); f(elip(-6, 1, 4), '#fff0b8', 0); }); f(rect(-90, -13 + 0, 26, 28, 4), COR.metal, 4); });
}
/* ---------- cachorro caramelo ---------- */
function pata(x, y, a1, a2, l1, l2, g, cor, esc) { const X = S.X, kx = x + Math.sin(a1) * l1, ky = y + Math.cos(a1) * l1, px = kx + Math.sin(a2) * l2, py = ky + Math.cos(a2) * l2; const n = (xa, ya, xb, yb, r) => { const d = Math.hypot(xb - xa, yb - ya) || 1; return [-(yb - ya) / d * r, (xb - xa) / d * r]; }; const A = n(x, y, kx, ky, g), B = n(x, y, px, py, g * .62), C = n(kx, ky, px, py, g * .5);
  const p = P(`M${x + A[0]},${y + A[1]} Q${kx + B[0]},${ky + B[1]} ${px + C[0]},${py + C[1]} L${px - C[0]},${py - C[1]} Q${kx - B[0]},${ky - B[1]} ${x - A[0]},${y - A[1]}Z`); const pe = P(`M${px - g * .6},${py - 6} C${px - g * .9},${py + 18} ${px - 4},${py + 19} ${px + g * .9},${py + 16} C${px + g * 1.5},${py + 8} ${px + g},${py - 8} ${px + g * .5},${py - 9}Z`); f(pe, '#f6ead2', 4.6); lin(P(`M${px + g * .5},${py + 15} q1,-7 4,-9 M${px + g * .05},${py + 16} q1,-7 4,-9`), 2.4); f(p, cor, 0); lin(P(`M${x + A[0]},${y + A[1]} Q${kx + B[0]},${ky + B[1]} ${px + C[0]},${py + C[1]} L${px - C[0]},${py - C[1]} Q${kx - B[0]},${ky - B[1]} ${x - A[0]},${y - A[1]}`), 5); grav(p, [Math.min(x, kx, px) - g, y, Math.max(x, kx, px) + g, py], .75, 8.5, esc); }
export function cao(t, susto = 0, semColeira = false, passo = 13, olha = 0) { // passo maior = corre; olha > 0 = focinho para cima
  const c = '#d58b42', e = '#b36c2c', an = t * passo, amp = passo > 16 ? 1.55 : 1, q = (f0, a) => Math.sin(an + f0) * a * amp * (1 - susto) + susto * (Math.sin(t * 46 + f0 * 2.2) * .75 + (f0 > 3 ? .35 : -.35)); const bob = Math.sin(an * 2) * 3 * (1 - susto);
  em(0, bob, 0, 1, () => {
    pata(-112, -20, q(1.4, .42) - .1, q(1.0, .5) - .15, 96, 92, 30, e, .55); pata(116, -10, q(4.6, .45), q(4.2, .5) - .12, 88, 92, 26, e, .55);
    em(-164, -88, Math.sin(t * 22) * .22 - .3 - susto * .5, 1, () => { const r = 'M8,14 C-30,-6 -66,-52 -58,-112 C-56,-126 -40,-126 -36,-112 C-34,-72 -10,-40 22,-22Z'; f(r, c, 5); grav(r, [-68, -126, 24, 16], .75, 9, li(-60, 0, -20, 0, .6)); f('M-58,-104 C-56,-128 -40,-128 -36,-110 C-42,-102 -50,-100 -58,-104Z', '#f6ead2', 3.6); });
    const b = 'M-178,-56 C-182,-116 -128,-138 -64,-130 C-6,-122 54,-136 104,-154 C154,-158 184,-112 172,-54 C160,6 112,34 62,20 C6,2 -48,-14 -104,6 C-150,16 -176,-14 -178,-56Z'; f(b, c, 5.5);
    dentro(b, () => { f('M92,50 C70,0 110,-60 190,-90 L200,40Z', '#f6ead2', 0); f('M-190,-80 C-120,-150 -20,-110 70,-150 L60,-180 L-190,-180Z', e, 0); }); grav(b, [-184, -160, 186, 36], .75, 9.5, (x, y) => .8 * (1 - ((-18 + (x > 40 ? (x - 40) * .22 : 0)) + 30 - y) / 40)); grav(b, [120, -130, 186, 30], .75, 9.5, li(182, 0, 138, 0, .7)); lin(b, 5.5); 
    pata(-132, -30, q(4.5, .42) - .05, q(4.1, .5) - .2, 102, 96, 35, c, li(-190, 0, -110, 0, .6)); pata(98, -6, q(1.5, .48) + .05, q(1.1, .55) - .1, 90, 94, 29, c, li(60, 0, 104, 0, .6));
    const nk = 'M74,-138 C96,-176 118,-214 126,-246 L196,-206 C190,-170 186,-130 176,-88Z'; f(nk, c, 0); lin('M74,-138 C96,-176 118,-214 126,-246 M196,-206 C190,-170 186,-130 176,-88', 5.2); grav(nk, [74, -246, 198, -86], .75, 9, li(198, 0, 150, 0, .7));
    if (!semColeira) { lin('M104,-196 Q140,-150 190,-160', 31); lin('M104,-196 Q140,-150 190,-160', 22, COR.vermelho); lin('M108,-198 Q142,-156 186,-166', 3.2, '#ff8b86'); f(elip(164, -132, 16), COR.ouro, 4.4); lin('M160,-138 v12', 2.6, '#7d5410'); }
    em(158, -256, -.06 + Math.sin(an) * .03 - susto * .35 - olha * .55, 1.06, () => {
      em(-34, -50, -.25 - susto * .4, 1, () => { f('M-20,14 C-34,-22 -30,-66 -8,-84 C14,-66 26,-30 22,6Z', e, 5); f('M-10,4 C-18,-20 -14,-44 -5,-58 C8,-40 12,-18 10,2Z', '#e8b59a', 0); });
      const h = 'M-60,-6 C-64,-58 -22,-80 20,-68 C46,-60 56,-42 72,-36 L122,-24 C138,-20 138,2 124,8 L64,24 C42,46 -10,52 -38,38 C-54,28 -60,12 -60,-6Z';
      if (susto < .5) { f('M46,26 C70,30 96,22 112,12 C106,34 84,46 60,42Z', '#5a1722', 4); f('M70,30 C86,26 100,22 104,18 C108,44 98,64 86,60 C76,56 74,42 70,30Z', '#e57f86', 3.6); }
      f(h, c, 5); dentro(h, () => { f('M60,-44 C44,-20 40,20 58,40 L150,30 L150,-50Z', '#f6ead2', 0); f('M-10,-90 C0,-60 26,-60 40,-90Z', '#f6ead2', 0); }); grav(h, [-64, -80, 140, 52], .75, 8.5, li(0, 48, 0, 16, .65)); lin(h, 5);
      f('M112,-32 C126,-36 142,-28 140,-16 C136,-6 120,-6 112,-14Z', T, 3); f(elip(122, -27, 5, 3), '#8a8a90', 0); lin('M128,-6 C116,4 90,10 58,14', 3.6); f(elip(28, -30, 11 + susto * 4, 13 + susto * 5), susto > .5 ? '#fff' : T, 3); if (susto > .5) f(elip(28, -30, 6), T, 0); f(elip(24, -35, 4), '#fff', 0); lin('M14,-54 q14,-10 28,-3', 4);
      em(-46, -46, .1 - susto * .9, 1, () => { f('M-10,4 C-34,-30 -40,-46 -26,-70 C-4,-74 30,-56 34,-28 C22,-14 14,14 10,34 C0,26 -4,14 -10,4Z', e, 5); grav('M-10,4 C-34,-30 -40,-46 -26,-70 C-4,-74 30,-56 34,-28 C22,-14 14,14 10,34Z', [-40, -74, 34, 36], .75, 8.5, li(-34, 0, 6, 0, .7)); lin('M-24,-66 C-6,-50 14,-40 32,-28', 3); });
    });
  });
}
/* ---------- relógio de bolso e medidor de dor ---------- */
export function relogio(fatia, pont, hora) { // fatia 0..1 em vermelho
  f(elip(0, -122, 17), null, 9); f(elip(0, -122, 17), null, 4.4, COR.ouro); f(rect(-13, -110, 26, 20, 5), COR.ouro, 4.6); f(elip(5, 6, 93), 'rgba(0,0,0,.35)', 0); f(elip(0, 0, 92), COR.ouro, 5.4); grav(elip(0, 0, 92), [-92, -92, 92, 92], .75, 7, li(-70, 70, 10, -10, .8), '#6f4a10'); f(elip(0, 0, 74), COR.creme, 5);
  if (fatia > 0) { const p = new Path2D(); p.moveTo(0, 0); p.arc(0, 0, 70, -Math.PI / 2, -Math.PI / 2 + Math.max(.13, fatia * 6.283)); p.closePath(); f(p, COR.vermelho, 0); }
  for (let i = 0; i < 12; i++) em(0, 0, i * Math.PI / 6, 1, () => f(rect(-2.6, -68, 5.2, i % 3 ? 10 : 17), T, 0)); em(0, 0, pont, 1, () => f('M-3.4,12 L3.4,12 L1.8,-60 L-1.8,-60Z', T, 0)); em(0, 0, hora ?? pont / 12 + 1.2, 1, () => f('M-5,10 L5,10 L2.6,-40 L-2.6,-40Z', T, 0)); f(elip(0, 0, 8), T, 0);
}
export function placa(txt, cor = '#1a1412', tam = 40) { const X = S.X; X.font = `700 ${tam}px Georgia`; const w = X.measureText(txt).width; f(rect(-w / 2 - 17, -tam * .72, w + 34, tam * 1.42, 6), cor, 0); X.fillStyle = COR.creme; X.textAlign = 'center'; X.textBaseline = 'middle'; X.fillText(txt, 0, 2); X.textBaseline = 'alphabetic'; }
const CARAS = [['deboche', .1], ['duvida', 0], ['medo', .2], ['medo', 1], ['pavor', 1.4]];
export function medidor(v, trinca = 0) { // v 0..10; meia-lua com cinco rostos
  const a = i => Math.PI * (1 - i), ang = a(.06 + v / 10 * .88), at = clamp(Math.round(v / 2.5), 0, 4); f('M-148,8 A148,148 0 0 1 148,8 L148,30 L-148,30Z', T, 0); f('M-140,2 A140,140 0 0 1 140,2 L140,20 L-140,20Z', COR.ouro, 0); grav('M-140,2 A140,140 0 0 1 140,2 L140,20 L-140,20Z', [-140, -140, 140, 20], .75, 6, .35, '#6f4a10'); const m = 'M-124,2 A124,124 0 0 1 124,2 L124,8 L-124,8Z'; f(m, v >= 7.5 ? '#f3b9b3' : COR.creme, 4.4);
  const z = new Path2D(); z.arc(0, 0, 122, -a(.8), 0); z.arc(0, 0, 104, 0, -a(.8), true); z.closePath(); f(z, COR.vermelho, 0); for (let i = 0; i <= 20; i++) { const q = a(i / 20), r = i % 2 ? 112 : 106; lin(poli([[Math.cos(q) * 121, -Math.sin(q) * 121], [Math.cos(q) * r, -Math.sin(q) * r]], false), 3); }
  CARAS.forEach(([n, s], i) => { if (i === at) return; cara(i, n, s, .125, .5); }); 
  const px = Math.cos(ang) * 62, py = -Math.sin(ang) * 62, nx = Math.sin(ang) * 6, ny = Math.cos(ang) * 6; f(poli([[nx, ny], [px, py], [-nx, -ny]]), COR.vermelho, 2.6); f(elip(0, 0, 11), T, 0); f(elip(0, 0, 4.5), COR.ouro, 0); cara(at, CARAS[at][0], CARAS[at][1], .205, 1);
  if (trinca) for (const [gl, gc] of [[6, T], [2.8, '#fff']]) lin('M8,-104 L-34,-120 M8,-104 L-60,-74 L-84,-80 M8,-104 L-22,-52 L-14,-22 M8,-104 L44,-122 M8,-104 L34,-70 L30,-44 M8,-104 L66,-88 L80,-96', gl * trinca, gc);
  function cara(i, n, s, e, al) { const q = Math.PI * (1 - (.1 + i * .2)), x = Math.cos(q) * 82, y = -Math.sin(q) * 80 + 2, R = e * 148; f(elip(x, y, R), i === at && v >= 7.5 ? '#f7d5cd' : '#e9ddc0', 0); dentro(elip(x, y, R), () => { S.X.globalAlpha = al; em(x, y + 1, 0, e * 1.12, () => { S.mini = 1; S.z = .34; cabeca({ ...EXP[n], suor: s > .5 ? s : 0 }); S.mini = 0; }); S.X.globalAlpha = 1; }); lin(elip(x, y, R), i === at ? 5 : 2.6, i === at && v >= 7.5 ? COR.vermelho : T); }
}
/* texto que cabe na largura pedida: palavra comprida encolhe, nunca vaza */
export function txt(s, x, y, tam, { cor = T, larg = 9999, peso = 700, fonte = 'Georgia', ital = '', borda = 0, corB = T, alinha = 'center' } = {}) { const X = S.X; X.save(); X.translate(x, y); X.font = `${ital} ${peso} ${tam}px ${fonte}`; const w = X.measureText(s).width, e = Math.min(1, larg / w); X.scale(e, e); X.textAlign = alinha; X.textBaseline = 'middle'; X.lineJoin = 'round'; if (borda) { X.strokeStyle = corB; X.lineWidth = borda; X.strokeText(s, 0, 0); } X.fillStyle = cor; X.fillText(s, 0, 0); X.restore(); return w * e; }
/* gesto de pé: { ang: ângulo do braço (0 = para baixo, 3.1 = para o alto), objeto(): desenho na mão } */
function gestoEmPe({ ang = 2, objeto }) { em(126, -138, -ang, 1, () => { const m = 'M-34,-26 C-14,-46 24,-40 34,-10 L28,150 L-28,150Z'; if (objeto) em(0, 196, 0, 1, objeto); em(0, 176, 0, 1, () => mao(-1, { abre: objeto ? 0 : 1, sobe: [0, 0, 0, 0], forca: objeto ? 1 : 0 })); f(m, COR.paleto, 0); xadrez(m, 0, .05); lustre(m, [-36, -46, 36, 150], .9); lin(m, 5.5); grav(m, [-36, -46, 36, 150], .75, 9, li(-34, 0, 10, 0, .75)); f('M-31,142 L31,142 L30,160 L-30,160Z', COR.camisa, 4); }); }
/* mão com a manga xadrez que entra pelo lado da tela; objeto() fica na palma. x cresce para dentro */
export function maoLado(objeto, abre = 0, pano = COR.paleto, punho = COR.camisa) { const m = P('M-520,-74 L-70,-56 L-70,58 L-520,86Z'); f(m, pano, 0); if (pano === COR.paleto) dentro(m, () => { S.X.globalAlpha = .34; for (let x = -520; x < -60; x += 38) lin(poli([[x, -90], [x + 6, 96]], false), 4, COR.xadrez); for (let y = -80; y < 96; y += 38) lin(poli([[-520, y], [-60, y]], false), 4, COR.xadrez); S.X.globalAlpha = 1; }); lustre(m, [-520, -80, -70, 90]); lin(m, 6); grav(m, [-520, -80, -70, 90], .75, 10, li(0, 90, 0, 10, .8)); f(rect(-76, -62, 34, 126, 8), punho, 5);
  if (abre < .5) { f('M-46,-46 C-10,-66 40,-64 62,-44 L62,44 C40,66 -10,62 -46,48Z', COR.pele, 5.5); objeto?.(); for (let i = 0; i < 4; i++) { const p = rect(6 + i * 2, -50 + i * 25, 66 - Math.abs(i - 1.2) * 6, 25, 12); f(p, COR.pele, 4.6); grav(p, [0, -50 + i * 25, 76, -25 + i * 25], .75, 8, li(0, -25 + i * 25, 0, -42 + i * 25, .5)); } f('M-30,-44 C0,-84 44,-78 50,-58 C40,-44 8,-46 -8,-30Z', COR.pele, 4.8); }
  else { f('M-46,-46 C-10,-60 30,-56 44,-40 L44,42 C20,58 -10,60 -46,48Z', COR.pele, 5.5); for (let i = 0; i < 4; i++) em(38, -34 + i * 24, (i - 1.5) * .2, 1, () => { const p = rect(-6, -11, 92 - Math.abs(i - 1.3) * 12, 22, 11); f(p, COR.pele, 4.6); lin('M34,-6 v12', 2.2); }); em(-10, -44, -1.0, 1, () => f(rect(-6, -13, 74, 26, 13), COR.pele, 4.8)); objeto?.(); } }

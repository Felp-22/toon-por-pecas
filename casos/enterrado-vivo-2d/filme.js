// O filme: cada plano segue a narração. window.frame(t) devolve um JPEG do instante t.
import { COR, LEG } from './estilo.js';
import { S, P, f, lin, em, dentro, grav, li, ra, poli, elip, rect, lerp, clamp, ss, eo, ei, back, rnd, vinheta } from './traco.js';
import * as K from './pecas.js'; import * as L from './cenarios.js'; import { PALAVRAS, ENERGIA, VISEMAS } from './narracao.js';
const q = new URLSearchParams(location.search), W = +(q.get('w') || 540), H = +(q.get('h') || 960), E = W / 1080, cv = document.getElementById('c'); cv.width = W; cv.height = H; const X = S.X = cv.getContext('2d', { willReadFrequently: true });
const voz = t => { const i = t * 30, a = Math.floor(i); return lerp(ENERGIA[a] || 0, ENERGIA[a + 1] || 0, i - a); };
// boca pela letra: cada som tem abertura e largura; média curta para não pular
const FORMA = { a: [1, 1], e: [.62, 1.08], i: [.3, 1.16], o: [.72, .72], u: [.38, .6], m: [0, .92], f: [.1, .95], c: [.3, 1], '-': [.05, .96] };
const labios = t => { let o = 0, w = 0, s = 0; for (const [a, b, k] of VISEMAS) { const d = Math.max(0, a - t, t - b), p = d > .09 ? 0 : (1 - d / .09) ** 2; if (p) { o += FORMA[k][0] * p; w += FORMA[k][1] * p; s += p; } } return s ? { o: o / s, w: w / s } : { o: 0, w: 1 }; };
// mãos e ombros
const tambor = (t, v = 9) => [0, 1, 2, 3].map(i => Math.max(0, Math.sin(t * v - i * .9)) ** 3);
const maos = (t, { toca = 0, abre = 0, forca = 0, treme: tr = 0 } = {}) => [0, 1].map(k => ({ abre: clamp(abre + tr * .16 * Math.sin(t * 41 + k * 2)), forca, sobe: tambor(t + k * .21).map((x, i) => x * toca + tr * .18 * (.5 + .5 * Math.sin(t * 47 + i * 1.7 + k))) }));
const respira = t => 3.5 * Math.sin(t * 3.4);
const base = () => { X.setTransform(E, 0, 0, E, 0, 0); X.globalAlpha = 1; S.z = 1; S.cinza = 0; };
function cam(x, y, z, r, fn) { X.save(); X.translate(540, 960); if (r) X.rotate(r); X.scale(z, z); X.translate(-x, -y); S.z = z; fn(); S.z = 1; X.restore(); }
const treme = (t, t0, a, d = .3) => t < t0 || t > t0 + d ? [0, 0] : [Math.sin((t - t0) * 90) * a * (1 - (t - t0) / d), Math.cos((t - t0) * 77) * a * (1 - (t - t0) / d)];
const pisca = (e, t, em_) => { let k = 1; for (const b of em_) k = Math.min(k, clamp(Math.abs(t - b) / .07)); return { ...e, open: e.open * k }; };
const X0 = 505, A0 = 1000; // assento do homem no mundo
/* ---- 1. gancho: o cachorro, a pá, o buraco, a coleira ---- */
function gancho(t) {
  const cz = ss(.45, .5, t); S.cinza = t > .435 ? 1 : 0; const [sx, sy] = treme(t, .27, 9, .16), [bx, by] = treme(t, .47, 24, .5);
  if (t < 1.02) cam(540 + sx + bx, 960 + sy + by, lerp(1.0, 1.05, ss(0, .45, t)) + (t > .47 ? .05 * eo(.47, .7, t) : 0), 0, () => {
    L.campo(); const g = eo(.46, .74, t), cai = ss(.47, .84, t);
    if (t >= .46) { L.buraco(490, 1090, g); L.raios(490, 1080, 470 * g, 1050, 1 - ss(.72, 1, t) * .6); }
    else L.sombraChao(364 + t * 240, 1206, 330, 62);
    const rk = ss(.27, .44, t); if (rk > 0 && t < .47) L.rachaduras(800, 1190, rk);
    if (t < .46) em(336 + t * 240, 996, 0, 1.1, () => K.cao(t, ss(.3, .4, t))); else if (t < .96) { const u = (t - .46) / .5, b = P('M-200,-400 H1300 V1090 H960 A470,330 0 0 1 20,1090 H-200Z'); dentro(b, () => { em(lerp(440, 492, u), 985 - 80 * Math.sin(Math.min(1, u * 2.4) * 1.9) + 190 * u, .1 - .35 * ss(0, .25, u) + 2.6 * u * u, lerp(1.1, .13, Math.pow(u, 1.15)), () => K.cao(t, 1, true)); }); }
    if (t < .9) { const d = ei(.12, .27, t), s = ei(.46, .7, t); em(lerp(1010, 842, d) + 400 * s, lerp(260, 720, d) - 900 * s, lerp(.42, .08, d) + s, 1.0, () => K.pa(t > .27 ? 1 : 0)); if (t > .26 && t < .46) L.poeira(810, 1200, (t - .26) / .4, .7, '#a98d63'); }
  });
  if (t >= .98) { // já é o monte de terra
    const z = lerp(1, 1.42, eo(1.42, 1.72, t)) * lerp(1, 1.05, ss(1.7, 2.45, t)), cy = lerp(960, 1080, eo(1.42, 1.72, t)); const [mx, my] = treme(t, 1.06, 14, .3);
    cam(lerp(540, 520, eo(1.42, 1.72, t)) + mx, cy + my, z, 0, () => { L.campo(); L.sombraChao(560, 1196, 520, 50, .8); L.monteTerra(back(.96, 1.2, t)); { const r = rnd(5); for (let i = 0; i < 26; i++) { const a = r() * 6.28, v = 300 + r() * 700, d = t - 1.02; L.pedrona(500 + Math.cos(a) * v * Math.min(d, .5), Math.min(1236 + r() * 60, 900 - Math.abs(Math.sin(a)) * v * d * 1.4 + 2400 * d * d * .8), 10 + r() * 22, i, Math.min(d, .55) * 8); } } });
  }
  if (t > .84 && t < 1.2) { const r = rnd(15); for (let i = 0; i < 44; i++) { const a = r() * 6.283, d = .84 + r() * .12, u = eo(d, d + .14, t), s = 1 - ss(1.0 + r() * .06, 1.16, t), tx = 490 + (r() - .5) * 760, ty = 1060 + (r() - .5) * 760; if (u <= 0 || s <= 0) continue; const o = ei(1.0, 1.2, t) * 500; L.pedrona(lerp(490 + Math.cos(a) * 1300, tx, u) + Math.cos(a) * o, lerp(1000 + Math.sin(a) * 1500, ty, u) + Math.sin(a) * o, (74 + r() * 74) * s, i, (1 - u) * 3 + a); } }
  if (t > .47) { // coleira: voa, gira e cai aos pés do monte
    const z = lerp(1, 1.42, eo(1.42, 1.72, t)) * lerp(1, 1.05, ss(1.7, 2.45, t)), cy = lerp(960, 1080, eo(1.42, 1.72, t)), cx = lerp(540, 520, eo(1.42, 1.72, t)), y = t < .86 ? lerp(900, 420, eo(.47, .86, t)) : t < 1.46 ? lerp(420, 1236, ei(.86, 1.46, t)) : 1236 - Math.abs(Math.sin((t - 1.46) * 15)) * 60 * Math.exp(-(t - 1.46) * 7), x = lerp(640, 470, ss(.5, 1.46, t)), pousa = ss(1.4, 1.6, t);
    cam(cx, cy, z, 0, () => { if (t > 1.3) L.sombraChao(x + 26, 1262, 120 * pousa + 20, 20, .9); em(x, y, lerp(Math.sin(t * 9) * 1.2, -.07, pousa), lerp(1.35, 1.12, pousa), () => K.coleira(0, lerp(Math.cos(t * 17), .26 + .1 * Math.exp(-(t - 1.46) * 5) * Math.sin(t * 34), pousa))); });
  }
  if (t > .435 && t < .47) { X.save(); X.setTransform(1, 0, 0, 1, 0, 0); X.globalCompositeOperation = 'difference'; X.fillStyle = '#fff'; X.fillRect(0, 0, W, H); X.restore(); }
  if (t >= .47 && t < .56) { X.globalAlpha = 1 - ss(.47, .56, t); X.fillStyle = '#efe9e4'; X.fillRect(0, 0, 1080, 1920); X.globalAlpha = 1; }
}
/* ---- 2. este cara ---- */
function esteCara(t) {
  S.cinza = 1; const u = eo(3.0, 3.16, t), z = lerp(1, 1.9, u) * lerp(1, 1.04, ss(3.16, 3.6, t)); f(rect(0, 0, 1080, 1920), '#262024', 0);
  cam(lerp(540, 512, u), lerp(960, 742, u), z, 0, () => {
    f(elip(540, 800, 500), '#d8d0d2', 4); grav(elip(540, 800, 500), [40, 300, 1040, 1300], .75, 12, ra(610, 700, 330, 760, .85)); for (const [x, y, r] of [[250, 620, 40], [860, 560, 56], [820, 960, 30], [310, 1010, 34]]) f(elip(x, y, r), '#c4bbbd', 3, '#8d8488');
    for (const a of [[70, 1310, 170, 260, 1], [975, 1310, 150, 230, 2], [240, 1306, 90, 140, 3]]) K.lapide(...a, '#b9b4ae', '#7d7a76', .9);
    f('M-300,1290 C0,1276 300,1300 560,1288 C820,1278 1000,1300 1400,1286 L1400,2300 L-300,2300Z', '#8d8386', 5); const r = rnd(3); for (let i = 0; i < 60; i++) K.tufo(r() * 1080, 1312 + r() * r() * 420, .8 + r() * .7); L.sombraChao(480, 1312, 300, 34, .9); f('M-300,1560 C100,1530 300,1590 600,1550 C800,1530 1000,1580 1400,1550 L1400,2300 L-300,2300Z', '#5d5257', 5); grav(P('M-300,1560 C100,1530 300,1590 600,1550 C800,1530 1000,1580 1400,1550 L1400,2300 L-300,2300Z'), [-300, 1530, 1400, 2300], .75, 12, .4);
    const e = K.mix({ ...K.EXP.deboche, s: .35, w: 38, dentes: 1 }, K.EXP.deboche, ss(3.02, 3.2, t)); em(462, 905, 0, .94, () => K.emPe({ exp: pisca(e, t, [2.85]), tilt: lerp(.02, -.07, ss(2.7, 3.2, t)), bob: Math.sin(t * 5) * 2 }));
    const b = clamp((t - 3.2) / .34); if (b > 0 && b < 1) em(492, 700, b * 1.2, Math.sin(b * 3.14) * .62, () => { X.fillStyle = '#fff'; X.fill(P('M0,-60 L7,-7 L60,0 L7,7 L0,60 L-7,7 L-60,0 L-7,-7Z')); });
  });
}
/* ---- 3. a cadeira ---- */
function cadeira(t) {
  const pe = k => k; const cena = (o) => { L.sala(); em(X0, A0, 0, 1, () => { K.sombraCadeira(-64, 26, '#3a2415', .75); L.sombraChao(-10, 338, 270, 30, .9); K.sentado(o); }); };
  const ex = pisca(K.EXP.deboche, t, [5.25]);
  const cl = (a, b) => clamp((t - a) / (b - a)), tranco = (t0, a) => t < t0 ? 0 : Math.sin((t - t0) * 60) * a * Math.exp(-(t - t0) * 16);
  if (t < 4.15) { const kE = cl(3.68, 3.86), kD = cl(3.86, 4.04), y = tranco(3.8, 9) + tranco(3.98, 9); cam(X0 - 8, 1228 + y, lerp(2.7, 2.84, ss(3.6, 4.15, t)), -.06, () => { L.sala(); em(X0, A0, 0, 1, () => { K.sombraCadeira(-64, 26, '#3a2415', .75); L.sombraChao(-10, 338, 270, 30, .9); K.sentado({ exp: K.EXP.deboche, peito: 0, punho: 0, peD: kD, peE: kE, mexe: 2.4 * tranco(3.8, 3) }); }); }); }
  else if (t < 4.55) { const k = cl(4.2, 4.42); cam(330, 1072 + tranco(4.33, 9), lerp(3.45, 3.6, ss(4.15, 4.55, t)), .06, () => cena({ exp: ex, peito: 0, punho: k })); }
  else if (t < 4.95) { const k = cl(4.57, 4.78), a = tranco(4.7, 1); cam(X0, 820 + a * 12, lerp(1.62, 1.7, ss(4.55, 4.95, t)), .02, () => cena({ ombro: [16, 16].map(x => x * Math.sin(clamp((t - 4.68) / .2) * 3.14)), maos: maos(t, { abre: .8 * Math.sin(clamp((t - 4.66) / .22) * 3.14) }), exp: K.mix(ex, { ...K.EXP.deboche, open: .8, o: .3, bY: 12 }, clamp(1 - Math.abs(t - 4.74) / .1)), peito: k, tilt: lerp(.07, -.08, ss(4.68, 4.9, t)), bob: a * 14 })); }
  else cam(540, 960, lerp(1.06, 1, eo(4.95, 5.2, t)), 0, () => cena({ exp: ex, tilt: -.05 + .03 * Math.sin(t * 4), ombro: [respira(t), 10 * Math.sin(clamp((t - 5.02) / .42) * 3.14)], maos: maos(t, { toca: 1 }) }));
  vinheta(W, H, .42);
}
/* ---- cova ---- */
const nivel = t => 1372 - 112 * ss(11.95, 13.0, t) - 105 * ss(15.75, 16.6, t) - 136 * ss(16.8, 17.6, t);
function pazada(t, t0, lado = 1) { // a pá aparece na borda, despeja e sai
  const u = ss(t0 - .22, t0, t), s = ss(t0 + .32, t0 + .55, t); if (u <= 0 || s >= 1) return; em(X0 + lado * lerp(210, 105, u), lerp(-60, 330, u) - 520 * s, lado * lerp(.15, .5 + .75 * ss(t0, t0 + .2, t), u), 1.02, () => K.paDespeja(1 - ss(t0, t0 + .3, t)));
}
function homemCova(t, o) { L.covaFundo(t); em(X0, A0 + (o.dy || 0), 0, 1, () => { if (!(o.dy < -30)) K.sombraCadeira(-58, 26, T0, .85); if (o.corda) for (const x of [-172, 172]) em(0, -1700 * ei(6.36, 6.68, t), 0, 1, () => { lin(poli([[x, -392], [x * .7, -2400]], false), 13); lin(poli([[x, -392], [x * .7, -2400]], false), 7, '#d9b77f'); for (let i = 0; i < 30; i++) lin(poli([[x * (1 - i * .0045) - 4, -400 - i * 30], [x * (1 - i * .0045) + 4, -412 - i * 30]], false), 2); }); K.sentado(o); }); const g = X.createRadialGradient(X0 + 60, 660, 150, X0, 830, 560); g.addColorStop(0, 'rgba(255,226,170,.10)'); g.addColorStop(.42, 'rgba(40,14,22,0)'); g.addColorStop(1, 'rgba(24,8,16,.62)'); X.fillStyle = g; X.fillRect(L.COVA.x0, L.COVA.y0, 680, 960); }
const T0 = '#120a0a';
function enterro(t) {
  const u0 = clamp((t - 5.44) / .84), y = -830 * Math.pow(1 - u0, 1.35), dy = t < 6.28 ? y : -Math.abs(Math.sin((t - 6.28) * 16)) * 14 * Math.exp(-(t - 6.28) * 11); const [a, b] = treme(t, 6.28, 16, .22);
  const p = t >= 6.62 && t < 7.0, z = p ? lerp(1.5, 1.58, ss(6.62, 7, t)) : lerp(1, 1.03, ss(5.5, 7.5, t)); const rir = ss(6.5, 6.66, t);
  cam((p ? X0 : 540) + a, (p ? 830 : 960) + b, z, 0, () => { homemCova(t, { exp: pisca({ ...K.mix(K.EXP.deboche, K.EXP.ri, rir * .8), pit: rir * .5 * Math.abs(Math.sin(t * 15)) }, t, [6.24, 6.66]), dy, corda: t < 6.68, ombro: [12, 12].map((x, k) => t < 6.28 ? 5 + 3 * Math.sin(t * 7 + k) : x * Math.sin(clamp((t - 6.28) / .22) * 3.14) + rir * 13 * Math.abs(Math.sin(t * 15 + k * .4))), maos: maos(t, { forca: t < 6.35 ? 1 : 0, toca: rir * .5, abre: rir * .25 }), terra: .4 * ss(6.75, 7, t), tilt: Math.sin(t * 9) * .035, sujo: .3 * ss(6.6, 7, t) }); L.monteCova(1372); if (t < 7) pazada(t, 6.68, 1); L.torroes(t, 6.68, 6.92, 40, X0 + 20, 260, 430, 1372, 2); pazada(t, 7.24, -1); L.torroes(t, 7.27, 7.48, 30, X0 - 20, 260, 430, 1372, 3); L.poeira(X0, 1350, (t - 6.28) / .45, 1); });
  vinheta(W, H, .62);
}
function arrepender(t) { // close: o sorriso trava quando entra o "arrepender"
  const k = ss(8.02, 8.18, t), e = K.mix(K.EXP.deboche, K.EXP.duvida, k); e.gx = lerp(.1, Math.sin((t - 8.1) * 9) > 0 ? .75 : -.6, k); e.gy = lerp(0, -.35, k);
  cam(X0, lerp(706, 700, ss(7.5, 8.5, t)), lerp(2.3, 2.46, ss(7.5, 8.5, t)), 0, () => homemCova(t, { exp: pisca(e, t, [7.72, 8.1]), tilt: lerp(.1, -.02, ss(7.5, 7.85, t)) + .01 * Math.sin(t * 6), bob: Math.sin(t * 6) * 1.5, sujo: .3, ombro: [respira(t) + 9 * k, respira(t) + 9 * k], maos: maos(t, { toca: 1 - k, forca: k }) })); vinheta(W, H, .6);
}
function relance(t) { // relance do futuro: dor 10
  S.cinza = 1; const [a, b] = treme(t, 8.46, 20, .5); f(rect(0, 0, 1080, 1920), '#c9c3c0', 0);
  cam(X0 + a, 612 + b, lerp(1.98, 2.06, ss(8.46, 9, t)), .02, () => em(X0, A0, 0, 1, () => { K.sombraCadeira(-50, 20, T0, .9); K.sentado({ exp: { ...K.EXP.pavor, meia: 1, t, gx: Math.sin(t * 60) * .12 }, dx: Math.sin(t * 70) * 1.6 }); }));
  S.cinza = 1; vinheta(W, H, 1.25, .47, .5, .18, .95); S.cinza = 0; const s = back(8.46, 8.6, t); em(520 + a * .6, 560, 0, 2.0 * s, () => { S.z = 1; K.medidor(lerp(2, 10, eo(8.48, 8.64, t)), ss(8.62, 8.66, t)); em(0, 62, 0, 1, () => K.placa('DOR ' + Math.round(lerp(2, 10, eo(8.48, 8.64, t))), t > 8.6 ? COR.vermelho : '#1a1412', 40)); });
}
function confia(t) { const u = ss(9.3, 9.95, t); cam(540 - 35 * u, lerp(960, 1176, u), lerp(1.03, 1.58, u), 0, () => { homemCova(t, { exp: pisca({ ...K.mix(K.EXP.duvida, K.EXP.deboche, .35 + .3 * u), yaw: 0, o: .02, dentes: 0, gy: .1 + 1.3 * u, gx: 0, pit: -1.3 * u, open: .85 - .2 * u }, t, [9.2]), tilt: .05 * u, sujo: .3, terra: .4, ombro: [respira(t), respira(t)], maos: maos(t, { forca: .8 * (1 - u), toca: .5 * u }) }); L.monteCova(1372); }); vinheta(W, H, .62); }
function hud(t) { // relógio de bolso à esquerda, medidor de dor à direita
  const e = back(10.08, 10.3, t), c = ss(10.86, 11.14, t); if (t < 10.06) return; const min10 = t >= 15.5, fr = min10 ? lerp(.017, .17, eo(15.5, 16.1, t)) : .017, pt = t * 1.1; const pul = min10 ? 1 + .14 * Math.sin(clamp((t - 15.5) / .3) * 3.14) : 1;
  const halo = (x, y, rx, ry, a) => { const g = X.createRadialGradient(0, 0, .3, 0, 0, 1); g.addColorStop(0, `rgba(18,8,8,${a})`); g.addColorStop(1, 'rgba(18,8,8,0)'); X.save(); X.translate(x, y); X.scale(rx, ry); X.fillStyle = g; X.fillRect(-1, -1, 2, 2); X.restore(); }; halo(205, 425, 250, 270, .62 * c); halo(858, 420, 290, 250, .62 * clamp((t - 11) / .2));
  em(lerp(478, 206, c), lerp(730, 394, c), 0, lerp(2.7, 1, c) * e * pul, () => { S.z = 1; K.relogio(fr, pt); em(0, 132, 0, 1, () => K.placa(min10 ? 'MINUTO 10' : 'MINUTO 1', '#1a1412', 38)); });
  const m = back(11.0, 11.24, t); if (m <= 0) return; const v = t < 12.6 ? 0 : t < 15.9 ? eo(12.6, 12.8, t) : t < 17.2 ? 1 + eo(15.9, 16.1, t) : t < 18 ? 2 + eo(17.2, 17.4, t) : 3 + eo(18, 18.2, t); let mp = 1; for (const x of [12.6, 15.9, 17.2, 18]) mp += .1 * Math.sin(clamp((t - x) / .25) * 3.14);
  em(lerp(1300, 858, m), 412, 0, 1.08 * mp, () => { S.z = 1; K.medidor(v); em(0, 62, 0, 1, () => K.placa('DOR ' + Math.round(v), '#1a1412', 40)); });
}
function minutoUm(t) { cam(540, 960, lerp(1.0, 1.03, ss(10, 11.2, t)), 0, () => { homemCova(t, { exp: pisca({ ...K.EXP.deboche, gx: -.5, gy: -.4 }, t, [10.9]), tilt: .05, sujo: .3, terra: .4, ombro: [respira(t), 8 * ss(10.86, 11.05, t)], maos: maos(t, { toca: 1 }) }); L.monteCova(1372); pazada(t, 11.02, 1); }); if (t > 10.06 && t < 11.1) { X.globalAlpha = .38 * (1 - ss(10.86, 11.1, t)); X.fillStyle = '#120a0a'; X.fillRect(0, 0, 1080, 1920); X.globalAlpha = 1; } vinheta(W, H, .62); }
function sapatos(t) { cam(X0 + 5, 1258, lerp(3.0, 3.12, ss(11.2, 13.36, t)), 0, () => { L.covaFundo(t); const m = t > 11.5 && t < 12.6 ? Math.sin(t * 34) * 3 : 0; em(X0, A0, 0, 1, () => { K.sombraCadeira(-58, 26, T0, .85); K.sentado({ exp: K.EXP.deboche, mexe: m, maos: maos(t, { forca: ss(11.6, 11.9, t) }), sujo: .3 + .5 * ss(11.5, 12.6, t) }); }); { const g = X.createLinearGradient(0, 780, 0, 1420); g.addColorStop(0, 'rgba(24,8,16,.34)'); g.addColorStop(.5, 'rgba(24,8,16,0)'); X.fillStyle = g; X.fillRect(0, 700, 1080, 760); } L.monteCova(nivel(t)); L.torroes(t, 11.2, 11.75, 60, X0 + 40, 330, 640, nivel(t), 4); L.torroes(t, 11.85, 12.6, 80, X0 - 10, 420, 640, nivel(t), 5); L.torroes(t, 12.6, 13.0, 22, X0, 420, 640, nivel(t), 6); }); vinheta(W, H, .66); }
function poca(t) { // fala rindo; em "funda" corta para o rosto e a cabeça tomba para trás
  const v = voz(t), g = ss(14.86, 15.05, t), ha = Math.abs(Math.sin((t - 14.9) * 13.5)), e = K.mix(K.EXP.deboche, K.EXP.ri, .5 + .5 * v); const lb = labios(t); e.o = lerp(.08 + lb.o * (.35 + .55 * v), .35 + .6 * ha, g); e.w *= lerp(.55 + .45 * lb.w, 1, g); e.dentes = 1; e.open = lerp(.5 - v * .16, .05, ss(14.98, 15.08, t)); e.yaw = .2 * Math.sin(t * 3.1) * (1 - g); e.bY = 6 + v * 9; e.pit = lerp(v * .35, .75 + .35 * ha, g); e.terra = .4;
  const perto = t > 14.74, tl = lerp(.1 * Math.sin(t * 4.4 + 1) + .05 * v, -.11 + .05 * ha, g); cam(X0, perto ? 742 : 835, perto ? lerp(2.12, 2.26, ss(14.74, 15.44, t)) : lerp(1.52, 1.6, ss(13.36, 14.74, t)), perto ? .03 : -.015, () => { homemCova(t, { exp: pisca(e, t, [13.6, 14.3]), tilt: tl, dx: tl * 60, bob: -v * 7 - g * ha * 11, sujo: .7, terra: .5, ombro: [0, 1].map(k => respira(t) + v * 7 + g * 17 * Math.abs(Math.sin((t - 14.9) * 13.5 + k * .5))), maos: maos(t, { toca: (1 - g) * .9, abre: g * (.35 + .5 * ha) }) }); L.monteCova(1260); }); vinheta(W, H, .6); }
function minutoDez(t) { cam(540, 960, lerp(1.0, 1.03, ss(15.44, 16.62, t)), 0, () => { const k = ss(15.6, 16.0, t); homemCova(t, { exp: pisca({ ...K.mix(K.EXP.deboche, K.EXP.duvida, k), gy: -.5 * k, gx: .2 }, t, [15.86, 16.4]), tilt: -.07 * k, ombro: [0, 1].map(i => respira(t) + 15 * k * (.7 + .3 * Math.sin(t * 11 + i))), maos: maos(t, { toca: 1 - k, forca: k }), sujo: .8, terra: lerp(.5, .9, k) }); L.monteCova(nivel(t)); pazada(t, 15.6, 1); L.torroes(t, 15.64, 15.98, 60, X0 + 10, 300, 430, nivel(t), 7); pazada(t, 16.38, -1); L.torroes(t, 16.4, 16.62, 60, X0 - 10, 340, 430, nivel(t), 8); }); vinheta(W, H, .64); }
function joelhos(t) { const u = ss(17.5, 17.95, t); cam(X0, lerp(905, 842, u), lerp(1.66, 1.6, u), 0, () => { homemCova(t, { exp: pisca({ ...K.mix(K.EXP.duvida, K.EXP.medo, ss(17.2, 17.7, t)), gy: .95 * (1 - u), pit: -.8 * (1 - u), terra: 1, t }, t, [17.45]), tilt: .04 * Math.sin(t * 7), sujo: 1, terra: 1, ombro: [0, 1].map(i => 13 + 7 * Math.sin(t * 9 + i * 2.6)), maos: maos(t, { abre: .55 + .3 * Math.sin(t * 9), treme: 1 }) }); L.monteCova(nivel(t)); L.torroes(t, 16.62, 17.5, 110, X0, 400, 560, nivel(t), 9); }); vinheta(W, H, .66); }
function para(t) { // pede; em "para!" corta para o rosto, grita e a cabeça vem para a frente
  const v = voz(t), p = t > 18.9, g = p ? eo(18.94, 19.06, t) * (1 - .55 * ss(19.32, 19.5, t)) : 0, e = { ...K.mix(K.EXP.medo, K.EXP.grita, clamp(v * 1.2 + g)), t }; const lb = labios(t); e.o = p ? .1 + lerp(lb.o, 1, g) * .95 * Math.max(g, .25) : .08 + lb.o * (.4 + .5 * v); e.w *= p ? 1 : .55 + .45 * lb.w; e.open = p ? 1.1 + .4 * g : 1.1 - .25 * v; e.pit = p ? .5 * g : -.2 + .3 * v; e.suor = 1 + g * .5; e.terra = .8; e.s = lerp(-1, -1.25, g); e.gx = p ? 0 : .35 * Math.sin(t * 7); e.yaw = p ? 0 : .22 * Math.sin(t * 5.5);
  const [a, b] = treme(t, 18.96, 16, .35), tl = p ? .05 * Math.sin(t * 38) * g : .09 * Math.sin(t * 6.5); cam(X0 + a, (p ? 742 : 832) + b, p ? lerp(2.1, 2.3, eo(18.9, 19.1, t)) : lerp(1.55, 1.62, ss(18, 18.9, t)), p ? -.03 : .015, () => { homemCova(t, { exp: pisca(e, t, [18.2]), tilt: tl, dx: tl * 50, bob: -v * 6 - g * 9, sujo: 1, terra: 1, ombro: [0, 1].map(i => 12 + 5 * Math.sin(t * 8 + i * 2.6) + 12 * g), maos: maos(t, { abre: .35 + .65 * g, treme: 1 }) }); L.monteCova(nivel(t)); if (g > .1) for (const d of [-1, 1]) for (let i = 0; i < 3; i++) { const R = 26 + i * 24 + g * 10, x = X0 + d * 168; lin(P(`M${x + d * R * .5},${690 - R} Q${x + d * R * 1.15},${690} ${x + d * R * .5},${690 + R}`), 7); lin(P(`M${x + d * R * .5},${690 - R} Q${x + d * R * 1.15},${690} ${x + d * R * .5},${690 + R}`), 3.6, COR.amarelo); } }); vinheta(W, H, .68); }
/* ---- legenda ---- */
const BL = [[2], [3], [1, 1], [1, 1], [1], [1], [1], // Seu cachorro | acabou de | ser | ENTERRADO | VIVO | por | este | cara.
  [2], [2], [1], [1, 1], [3], [1, 1], [1], [3], [1, 1], [1], [2], [2], [2], [1, 1], [1], [3], [2], [1, 1], [2], [2], [1, 1], [2], [1, 1]];
const blocos = []; { let i = 0; for (const [n, y] of BL) { const g = PALAVRAS.slice(i, i + n); i += n; const a = blocos.length && g[0].a - blocos[blocos.length - 1].b < .5 ? g[0].a : g[0].a; let s = g.map(p => p.w).join(' '); if (g[0].h && !PALAVRAS[i - n - 1]?.h) s = '“' + s; if (g[0].h && !PALAVRAS[i]?.h) s += '”'; blocos.push({ s: y ? s.toLocaleUpperCase('pt-BR') : s, y, a, b: g[n - 1].b }); } blocos.forEach((b, j) => { const p = blocos[j + 1]; b.f = p && p.a - b.b < .45 ? p.a : b.b + .25; }); }
function legenda(t) { const b = blocos.find(b => t >= b.a - .02 && t < b.f - .02); if (!b) return; const k = lerp(.86, 1, back(b.a - .02, b.a + .1, t)); X.save(); X.translate(LEG.x, LEG.y); X.font = `800 ${LEG.size}px Poppins`; const w = X.measureText(b.s).width, e = k * Math.min(1, LEG.larg / (w + 26)); X.scale(e, e); X.textAlign = 'center'; X.textBaseline = 'middle'; X.lineJoin = 'round'; X.strokeStyle = '#17120f'; X.lineWidth = 25; X.strokeText(b.s, 0, 6); X.strokeText(b.s, 0, 0); X.fillStyle = b.y ? COR.amarelo : '#fffdf6'; X.fillText(b.s, 0, 0); X.restore(); }
/* ---- montagem ---- */
const PL = [[0, gancho], [2.5, esteCara], [3.58, cadeira], [5.5, enterro], [7.5, arrepender], [8.46, relance], [9.02, confia], [10.04, minutoUm], [11.2, sapatos], [13.36, poca], [15.44, minutoDez], [16.62, joelhos], [18.0, para]];
const plano = t => { let r = PL[0]; for (const p of PL) if (t >= p[0]) r = p; return r[1]; };
function chicote(t) { // passagem do monte para o homem: a câmera sobe num golpe
  const u = ss(2.4, 2.62, t); X.save(); X.translate(0, 1920 * u); gancho(Math.min(t, 2.5)); base(); X.translate(0, 1920 * u); X.fillStyle = `rgba(30,24,28,${ss(.1, .8, u)})`; X.fillRect(0, -10, 1080, 1940); X.restore(); base(); X.save(); X.translate(0, -1920 * (1 - u)); X.beginPath(); X.rect(0, 0, 1080, 1920); X.clip(); esteCara(Math.max(t, 2.5)); X.restore(); S.cinza = 0; }
const cena = t => { base(); if (t > 2.4 && t < 2.62) chicote(t); else plano(t)(t); base(); };
const BORRA = [[2.4, 2.62], [3.0, 3.14], [3.68, 3.8], [3.86, 3.98], [4.2, 4.33], [4.57, 4.7], [5.5, 5.56], [9.02, 9.08]]; const tmp = new OffscreenCanvas(W, H), tx = tmp.getContext('2d');
const grao = new OffscreenCanvas(W, H); { const g = grao.getContext('2d'), d = g.createImageData(W, H), r = rnd(99); for (let i = 0; i < d.data.length; i += 4) { const v = r() * 255; d.data[i] = d.data[i + 1] = d.data[i + 2] = v; d.data[i + 3] = 9; } g.putImageData(d, 0, 0); }
window.frame = t => { X.setTransform(1, 0, 0, 1, 0, 0); X.clearRect(0, 0, W, H); if (BORRA.some(([a, b]) => t >= a && t < b)) { const n = t < 2.7 ? 26 : 8; let t0 = 0; for (const p of PL) if (t >= p[0] && p[0] !== 2.5) t0 = p[0]; for (let i = 0; i < n; i++) { cena(Math.max(t + (i / n - .4) * .03, t0)); tx.globalAlpha = 1 / (i + 1); tx.drawImage(cv, 0, 0); } X.setTransform(1, 0, 0, 1, 0, 0); X.drawImage(tmp, 0, 0); } else cena(t); X.setTransform(1, 0, 0, 1, 0, 0); X.drawImage(grao, 0, 0); base(); hud(t); base(); legenda(t); return cv.toDataURL('image/jpeg', .93); };
const F = new FontFace('Poppins', 'url(../../node_modules/@fontsource/poppins/files/poppins-latin-800-normal.woff2)', { weight: '800' }); F.load().then(x => { document.fonts.add(x); window.READY = true; });

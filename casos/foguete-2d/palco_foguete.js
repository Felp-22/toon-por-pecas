// Ajudas dos planos: luz, brilho, mãos que sobem e o fogo de cada momento.
import { COR } from '../enterrado-vivo-2d/estilo.js'; import { S, P, f, lin, em, dentro, grav, li, ra, poli, elip, rect, lerp, clamp, ss, eo, ei, back, rnd, vinheta } from '../enterrado-vivo-2d/traco.js';
import * as K from '../enterrado-vivo-2d/pecas.js'; import { X, W, H, voz, real } from '../enterrado-vivo-2d/palco.js'; import * as N from './pecas_homem.js'; import { falando, labio } from './cabeca.js';
export const E = K.EXP, pulso = (t, t0, d = .3) => Math.sin(clamp((t - t0) / d) * Math.PI), vin = v => vinheta(W, H, v), zoom = (a, b, u) => a * Math.pow(b / a, u);
export const brilho = (t, t0, x, y, s = 1) => { const b = clamp((t - t0) / .32); if (b > 0 && b < 1) em(x, y, b * 1.2, Math.sin(b * 3.14) * s, () => { X.fillStyle = '#fff'; X.fill(P('M0,-60 L7,-7 L60,0 L7,7 L0,60 L-7,7 L-60,0 L-7,-7Z')); }); };
export const leva = (k, E1 = [262, -70], ang = -1.5, L1 = 122) => { const E_ = [lerp(222, E1[0], k), lerp(-40, E1[1], k)], q = lerp(1.72, ang, k), l = lerp(119, L1, k); return { E: E_, W: [E_[0] + Math.cos(q) * l, E_[1] + Math.sin(q) * l], m: k > .3 ? 'aberta' : 'relaxada', v: k > .3 ? 1 : -1, abre: .3 + .5 * k }; };
/* cansaço: olheira que cresce com as horas */
export const cansado = (e, k) => ({ ...e, olheira: k, open: e.open * (1 - .1 * k) });

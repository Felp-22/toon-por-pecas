// Capacetes de vidro (o dele e o do cachorro) e o cachorro do espaço. O anel fica preso no pescoço; o vidro é redondo.
import { COR } from '../enterrado-vivo-2d/estilo.js'; import { S, P, f, lin, em, dentro, grav, li, elip, rect, lerp, clamp, ss } from '../enterrado-vivo-2d/traco.js'; import * as D from './pecas_cao.js';
const ANEL = '#e8862e';
export function domo(r, { brilho = 1, ab = 0 } = {}) { const X = S.X, v = elip(0, 0, r); X.globalAlpha = .13; f(v, '#cfeffa', 0); X.globalAlpha = 1; lin(v, 6); X.globalAlpha = .8 * brilho; f(P(`M${-r * .78},${-r * .22} C${-r * .68},${-r * .62} ${-r * .42},${-r * .82} ${-r * .14},${-r * .88} C${-r * .4},${-r * .7} ${-r * .58},${-r * .5} ${-r * .64},${-r * .16}Z`), '#fff', 0); f(elip(-r * .7, r * .06, r * .035, r * .07, .1), '#fff', 0); X.globalAlpha = .4; lin(P(`M${r * .55},${r * .62} Q${r * .82},${r * .34} ${r * .86},0`), 6, '#fff'); X.globalAlpha = 1; if (ab > 0) { X.globalAlpha = ab; f(elip(0, r * .42, r * .5, r * .3), 'rgba(240,250,255,.8)', 0); X.globalAlpha = 1; } }
/* o dele: (0,0) = o centro da cabeça; anel na base do pescoço */
export const RH = 184; export function dele(o = {}) { domo(RH, o); const a = P('M-138,122 C-120,146 120,146 138,122 L146,160 C120,190 -120,190 -146,160Z'); f(a, ANEL, 5.6); grav(a, [-146, 122, 146, 190], .75, 9, li(140, 0, 0, 0, .65)); lin('M-134,134 C-110,156 110,156 134,134', 4, '#ffd9a0'); for (const d of [-1, 1]) f(rect(d * 112 - 13, 134, 26, 36, 6), COR.metal, 4.4); }
/* o do cachorro, no espaço da cabeça dele (mesma inclinação) */
export const doCao = (olha = 0, o = {}) => em(158, -256, -.06 - olha * .55, 1.06, () => em(24, -26, 0, 1, () => { domo(142, o); const a = P('M-126,64 C-96,132 -10,152 60,128 L66,160 C-10,186 -118,164 -156,86Z'); f(a, ANEL, 5.4); grav(a, [-156, 64, 66, 186], .75, 8, .35); }));
/* em pé, andando, de capacete */
export const caoAndar = (t, dist = 0, olha = 0, o) => { D.cao(t, 0, false, 0, olha, dist); em(0, 3 * Math.sin(dist / D.PASSADA * 12.566), 0, 1, () => doCao(olha, o)); };
export const caoSentar = (t, olha = 0, o) => { D.caoSentado(t, olha); em(0, 2.5 * Math.sin(t * 9), 0, 1, () => doCao(olha, o)); };
/* só o busto, para as janelas: (0,0) = meio do vidro; s em unidades de 1 m = 100 */
export const naJanela = (t, s = .34, olha = .15, lado = 1) => em(-8 * lado, 14, 0, [s * lado, s], () => em(-176, 262, 0, 1, () => { caoSentarJan(t, olha); }));
const caoSentarJan = (t, olha) => { D.cao(t, 0, false, 0, olha, 0); doCao(olha); };

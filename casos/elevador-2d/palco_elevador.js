// O palco: poses do homem, as duas câmeras (de fora, de frente para ele; de dentro, de frente para a porta) e a luz da hora.
import { COR } from '../enterrado-vivo-2d/estilo.js';
import { S, P, f, lin, em, dentro, grav, li, ra, poli, elip, rect, lerp, clamp, ss, eo, ei, back, rnd, vinheta } from '../enterrado-vivo-2d/traco.js';
import * as K from '../enterrado-vivo-2d/pecas.js'; import * as L from '../enterrado-vivo-2d/cenarios.js'; import * as C from '../enterrado-vivo-2d/comuns.js'; import * as R from '../enterrado-vivo-2d/roma.js';
import { X, W, H, TX, voz, labios, respira, base, cam, treme, pisca } from '../enterrado-vivo-2d/palco.js'; import * as N from './pecas_elevador.js'; import * as M from './maos.js'; import * as D from './pecas_cao.js';
export const E = K.EXP, pulso = (t, t0, d = .3) => Math.sin(clamp((t - t0) / d) * Math.PI), vin = v => vinheta(W, H, v), G = N.G;
export const hora = t => t < 34.7 ? 0 : t < 43.1 ? .8 : 1.75;
export const luzPisca = t => t < 43.1 ? 1 : clamp(.78 + .22 * Math.sin(t * 9) - .5 * pulso(t, 43.62, .14) - .6 * pulso(t, 43.86, .1) - .4 * pulso(t, 45.2, .12), .5, 1);
export const cansado = (e, t, o = {}) => ({ ...e, t, olheira: t < 34.7 ? 0 : t < 43 ? .45 : 1, ...o });
export const firme = (t, o = {}) => { const e = C.fala({ ...E.medo, w: 44 }, voz(t), labios(t), 1.45); e.o = Math.min(1, e.o * 1.35); return cansado({ ...e, open: 1.2, bA: .9, bY: 13, s: -.6, gx: .1, gy: 0, suor: 1.2, ...o }, t); };
/* de fora, olhando para ele. h = pose; o = opções do saguão */
export function frente(t, h, o = {}) { N.saguao(t, { porao: 1, grade: 1, dial: null, aceso: 1, ...o, frente: () => em(h.x || 0, o.desce || 0, 0, 1, () => N.garras(h)) }, () => { em(h.x || 0, h.y || 0, 0, 1, () => N.homem({ ombro: 3 + respira(t), ...h })); }); N.banho(o.h ?? hora(t), luzPisca(t)); }
/* de dentro, olhando para a porta, com ele de costas embaixo. e = { grade, dial, tij, porta, treme, bicho, ele } */
export function dentroDele(t, e) { N.cabine(t, { grade: e.grade ?? 1, dial: e.dial || { g: G.p }, aceso: e.aceso ?? 1, luz: luzPisca(t) }, () => { if (e.tij !== undefined) N.tijolos(e.tij); if (e.dy === undefined || e.dy < 952) N.andarPorao(t, e.porta_ ?? (e.grade ?? 1), e, e.dy || 0); }); /* depois da frase 6: sempre o mesmo andar */ N.banho(e.h ?? hora(t), luzPisca(t)); if (e.ele) { L.sombraChao; em(e.ele[0], e.ele[1], 0, e.ele[2] || 1.25, () => { N.costas(e.ele[3] || 0, 0); if (e.laco) em(4, -266, .1, 1.1, N.gravata); }); } }
/* o mesmo corredor: frases 7, 12, 17, 27 e 30 chamam esta função; a grade recolhe para a esquerda */
export const abre = (t, a, d = .34) => 1 - ss(a, a + d, t);

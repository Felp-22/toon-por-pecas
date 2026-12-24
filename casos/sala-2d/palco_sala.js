// O palco: ele na cadeira, no meio da sala de cunhas, e a porta à direita. (0,0) = assento dele; a porta tem o pé em (PX, PISO).
import { COR } from '../enterrado-vivo-2d/estilo.js';
import { S, em, rect, f, lerp, clamp, ss, eo, vinheta } from '../enterrado-vivo-2d/traco.js';
import * as K from '../enterrado-vivo-2d/pecas.js'; import * as L from '../enterrado-vivo-2d/cenarios.js';
import { X, W, H, maos, respira, cam } from '../enterrado-vivo-2d/palco.js'; import * as Q from './pecas_espelho.js'; import * as Z from './pecas_sala.js';
export const pulso = (t, t0, d = .3) => Math.sin(clamp((t - t0) / d) * Math.PI), vin = v => vinheta(W, H, v), PX = 432, PY = Z.PISO;
export const luz = t => t < 25.7 ? 0 : t < 38.75 ? .8 : t < 49.7 ? 2 : t < 74.4 ? 2.75 : 0;
const corpo = (t, h) => ({ ombro: [0, 1].map(i => 5 + respira(t) + 2 * Math.sin(t * 6 + i * 2.6)), maos: maos(t, { abre: .2, treme: .2 }), ...h });
export function cenario(t, o = {}) { const k = o.luz ?? luz(t); Z.sala(); em(PX, PY, 0, 1, () => Z.porta(o.porta)); if (S.cinza) return; Z.luz(k); for (const r of o.porta?.riscos || []) em(PX, PY, 0, 1, () => Z.risco(r)); if (o.fresta ?? (k > .5)) em(PX, PY, 0, 1, () => Z.fresta(clamp(.35 + k * .3), o.sombra, o.larg)); }
export function homem(t, h) { K.sombraCadeira(-60, 24, '#1a1020', .62); L.sombraChao(-10, 338, 270, 30, .9); K.sentado(corpo(t, h)); if ((h.peito ?? 1) >= 1) Q.remendo(); }
export function cena(t, h, o = {}) { cenario(t, o); homem(t, h); o.frente?.(); }
export const LARGO = [196, -120, 1.0], ROSTO = [4, -286];
export const largo = (t, a, b, fn, z0 = 1, z1 = 1.05) => cam(LARGO[0], LARGO[1], lerp(z0, z1, ss(a, b, t)), 0, fn);
export const rosto = (t, a, b, z0, z1, fn, dx = 0, dy = 0, r = 0) => cam(ROSTO[0] + dx, ROSTO[1] + dy, lerp(z0, z1, ss(a, b, t)), r, fn);

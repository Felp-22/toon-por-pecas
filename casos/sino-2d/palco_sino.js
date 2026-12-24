// O palco: quando a corda range, quando o sino bate, a luz da hora, ele embaixo do sino e os enquadramentos.
import { S, em, rect, f, lerp, clamp, ss, eo, vinheta } from '../enterrado-vivo-2d/traco.js';
import * as K from '../enterrado-vivo-2d/pecas.js'; import * as L from '../enterrado-vivo-2d/cenarios.js';
import { X, W, H, maos, respira, cam, E as ESC } from '../enterrado-vivo-2d/palco.js'; import * as Z from './pecas_sino.js';
export const pulso = (t, t0, d = .3) => Math.sin(clamp((t - t0) / d) * Math.PI), vin = v => vinheta(W, H, v);
/* cada par: [rangido, toque]. Toque ausente = o cachorro só segurou a ponta e soltou */
export const PARES = [[11.46, 13.68], [17.56, 18.84], [19.39, 20.7], [32.63, 0, 37.0], [54.82, 56.84]];
export function estado(t) { let puxa = 0, ang = 0, bad = 0, forca = 0; for (const [n, b, solta] of PARES) { if (t < n || (n < 18 && n > 17 && t > 19.34)) continue; const p = 16 * eo(n, n + .14, t); if (!b) { puxa += p * (1 - ss(solta, solta + .4, t)); continue; } if (t > b + 4) continue; const q = b - .2, d = t - b; puxa += (p + 44 * ss(q, b, t)) * (1 - ss(b + .1, b + .8, t)); if (d < 0) ang += .012 * p / 16 + .23 * ss(q, b, t); else { const a = .242 * Math.exp(-d * 1.05); ang += a * Math.cos(d * 6.2); bad += .2 * Math.exp(-d * 1.05) * Math.sin(d * 6.2 + .9); forca = Math.max(forca, Math.exp(-d * 1.7)); } }
  if (t > 41.16 && t < 43.2) puxa += 20 + 20 * Math.sin((t - 41.3) * 9.5); return { puxa, ang, bad, forca, folga: 1 - clamp(puxa / 14) }; }
export const hora = t => t < 16.4 ? 0 : t < 31 ? .3 : t < 38.34 ? .95 : 2;
export function homem(t, h, k = estado(t).forca) { K.sombraCadeira(-60, 24, '#1a1020', .5); L.sombraChao(-10, 338, 270, 30, .9); const v = Math.sin(t * 82) * k; Z.sentado({ ombro: [0, 1].map(i => 5 + respira(t) + 2 * Math.sin(t * 6 + i * 2.6) + 14 * k), maos: maos(t, { abre: .2, treme: .2 + k }), ...h, dx: (h.dx || 0) + 6 * v, bochecha: .045 * v, grava: { y: 30 * k * Math.abs(Math.sin(t * 17)) + (h.grava?.y || 0), r: .22 * k * Math.sin(t * 33) + (h.grava?.r || 0) } }); }
export function cena(t, h, o = {}) { const s = estado(t); Z.camara({ hora: hora(t), ...s, ...o }); homem(t, h, o.forca ?? s.forca); o.frente?.(); }
/* a corda acesa, por cima da noite: é nela que o olho tem de ficar */
export function cordaViva(t, k, o = {}) { if (k <= 0) return; const s = { ...estado(t), ...o }; X.save(); X.globalAlpha = k; Z.corda(s.ang, s.puxa, s.folga); X.restore(); }
export const LARGO = [60, -95, .85], ROSTO = [4, -286];
export const largo = (t, a, b, fn, z0 = .85, z1 = .88) => cam(LARGO[0], LARGO[1], lerp(z0, z1, ss(a, b, t)), 0, fn);
export const rosto = (t, a, b, z0, z1, fn, dx = 0, dy = 0, r = 0) => cam(ROSTO[0] + dx, ROSTO[1] + dy, lerp(z0, z1, ss(a, b, t)), r, fn);
/* um quadro dentro da tela, entre y0 e y1; (x, y) do mundo cai em (478, cy) */
export function painel(y0, y1, cy, x, y, z, fn) { X.save(); X.beginPath(); X.rect(0, y0, 1080, y1 - y0); X.clip(); X.translate(478, cy); X.scale(z, z); X.translate(-x, -y); S.z = z; fn(); S.z = 1; X.restore(); }

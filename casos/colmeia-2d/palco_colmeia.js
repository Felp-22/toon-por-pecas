// A sala do castigo da colmeia: homem, mel, abelhas pousadas e luz, tudo em função do instante.
import { S, P, f, lin, em, elip, lerp, clamp, ss, eo, rnd, vinheta } from '../enterrado-vivo-2d/traco.js';
import * as K from '../enterrado-vivo-2d/pecas.js'; import * as L from '../enterrado-vivo-2d/cenarios.js'; import * as M from '../enterrado-vivo-2d/mesa.js'; import * as C from '../enterrado-vivo-2d/comuns.js';
import { X, W, H, maos, respira, X0, A0 } from '../enterrado-vivo-2d/palco.js'; import * as Q from './pecas_colmeia.js';
export const pulso = (t, t0, d = .3) => Math.sin(clamp((t - t0) / d) * Math.PI);
export const vin = v => vinheta(W, H, v);
/* ---- as abelhas pousadas. Coordenadas do corpo (0,0 = assento; rosto em y -318). Cada uma: hora de pousar, lugar e caminhadas ---- */
const AB = [], add = (t0, x, y, mv = [], voa = 1) => AB.push({ t0, x, y, mv, voa });
const Qx = 40.85; // sobem ao queixo; 44.96 à boca; 54.5 recuam; 56.9 voltam a virar
add(18.86, -146, -180, [[Qx + .05, 41.55, -112, -262], [54.52, 55.1, -150, -170]]); add(19.12, 144, -184, [[Qx + .2, 41.75, 114, -258], [54.6, 55.2, 150, -168]]);
add(19.62, -170, -140); add(20.1, 168, -136); add(22.3, -124, -150); add(22.5, 128, -148); add(22.72, -196, -92); add(22.95, 196, -96);
for (const [x, y] of [[-206, -44], [206, -48], [-158, -92], [160, -88]]) add(32.04, x, y, [], 0);
[[-90, -166, [[Qx + .1, 41.7, -104, -212], [54.5, 55.0, -96, -164], [56.7, 57.3, -92, -206]]], [92, -168, [[Qx + .3, 41.9, 104, -214], [45.68, 46.2, 36, -190, 8, -222], [54.5, 55.1, 98, -160], [56.86, 57.44, 90, -204]]], [-60, -134, [[Qx + .35, 42.0, -58, -186], [45.1, 45.75, -72, -228, 0, -236], [54.5, 55.05, -56, -140], [56.78, 57.4, -44, -184]]], [62, -130, [[Qx + .5, 42.1, 56, -187], [45.4, 46.1, 73, -232, 0, -238], [54.55, 55.15, 60, -134], [56.92, 57.5, 47, -182]]], [-28, -160, [[Qx + .55, 42.15, -22, -180], [54.6, 55.2, -24, -146]]], [30, -156, [[Qx + .65, 42.25, 20, -179], [54.6, 55.25, 28, -142]]], [2, -124, []], [-70, -88, []], [74, -84, []]].forEach(([x, y, m], i) => add(32.74 + i * .11, x, y, m));
for (const [x, y] of [[-36, -92], [40, -96], [-106, -126], [108, -122]]) add(39.84, x, y, [], 0);
const vira = (a, b, k) => { let d = (b - a) % 6.2832; if (d > 3.1416) d -= 6.2832; if (d < -3.1416) d += 6.2832; return a + d * k; };
const rostoDe = (x, y) => Math.atan2(-x * .8, y + 318) + 0, paraRosto = (x, y) => Math.atan2(-x, 318 + y);
function estado(b, i, t) { let x = b.x, y = b.y, anda = 0, a = (i * 2.399) % 6.283; const q = Math.sin(t * .9 + i * 2.1); a += q * .5 * (t < 34.4 ? 1 : 0); a = vira(a, paraRosto(x, y), ss(34.42 + (i % 9) * .07, 34.72 + (i % 9) * .07, t)); if (t < 34) { x += Math.sin(t * 1.3 + i) * 3; y += Math.cos(t * 1.1 + i * 2) * 3; }
  for (const [ta, tb, nx, ny, ax, ay] of b.mv) { if (t < ta) break; const fim = ay === undefined ? paraRosto(nx, ny) : Math.atan2(ax - nx, ny - ay), k = ss(ta, tb, t), d = Math.atan2(nx - x, y - ny); if (t < tb) { a = vira(a, d, ss(ta, ta + .12, t) * (1 - ss(tb - .1, tb, t))); if (t > tb - .1) a = vira(d, fim + 2.6 * (ta > 54 && ta < 56 ? 1 : 0), ss(tb - .1, tb, t)); anda = 1; } else a = fim + (ta > 54 && ta < 56 ? 2.6 * (1 - ss(56.3 + (i % 8) * .05, 56.6 + (i % 8) * .05, t)) : 0); x = lerp(x, nx, k) + (anda ? Math.sin(t * 19 + i) * 1.6 : 0); y = lerp(y, ny, k); }
  return { x, y, a, anda }; }
export function abelhas(t, p, ver = () => true) { const cab = []; AB.forEach((b, i) => { if (!ver(b, i)) return; const d = b.voa ? .46 : 0; if (t < b.t0 - d) return; if (t < b.t0) { const u = ss(b.t0 - d, b.t0, t), s = Math.sign(b.x) || 1, x = lerp(s * 40, b.x, u) + s * 110 * Math.sin(u * 3.14), y = lerp(-560, b.y, u * u * .6 + u * .4); em(x, y, 0, [s * (u < .5 ? 1 : -1), 1], () => M.abelha(t, i, lerp(1.0, .95, u))); return; } const e = estado(b, i, t); if (e.y < -186 && Math.abs(e.x) < 118 && t > Qx && t < 55.3) cab.push([e, i]); else Q.abelhaCima(t, i, e.x, e.y, e.a, .94, e.anda); });
  if (cab.length) C.naCabeca(p, () => cab.forEach(([e, i]) => Q.abelhaCima(t, i, e.x, e.y + 318, e.a, .86, e.anda))); }
/* abelhas voando em volta dele; as da frente passam por fora do rosto */
export function ronda(t, n, frente, { cy = -300, rx = 235, ry = 60, seed = 0 } = {}) { for (let i = 0; i < n; i++) { const q = rnd(i * 17 + 9 + seed), a = t * (1.7 + q() * 1.3) * (i % 2 ? 1 : -1) + i * 2.4, z = Math.sin(a), alt = q(); if ((z > 0) !== !!frente) continue; const x = Math.cos(a) * (rx + q() * 60), y = cy + (alt - .5) * 260 + z * ry * .5 + Math.sin(t * 6 + i * 2) * 14; if (frente && Math.abs(x) < 120 && y > -440 && y < -190) continue; em(x, y, 0, [(-Math.sin(a)) * (i % 2 ? 1 : -1) > 0 ? 1 : -1, 1], () => M.abelha(t, i, .95 + z * .15)); } }
/* ---- estado do mel e da luz pelo instante ---- */
export const mel = t => ({ cab: ss(12.28, 13.5, t), om: t < 16.32 ? .55 * ss(12.95, 13.9, t) : 1, colo: t < 16.32 ? 0 : 1 });
export const luz = t => t < 16.32 ? 0 : t < 32.04 ? .3 : t < 39.84 ? 1 : 2;
/* a sala inteira. q: { hive, bico: mel caindo, brilho, tras(), frente(), limpo, voo } */
export function sala(t, o, q = {}) { C.salaAlta(0, 0, 260); Q.prateleira(q.brilho || 0, t >= 52.86); C.luzSala(q.luz ?? luz(t)); if (q.hive !== null) Q.colmeiaPresa(t, q.hive || {}); const m = q.limpo ? { cab: 0, om: 0, colo: 0 } : mel(t);
  em(X0, A0, 0, 1, () => { K.sombraCadeira(-64, 26, '#3a2415', .75); L.sombraChao(-10, 338, 270, 30, .9); q.tras?.(); if (q.voo) ronda(t, q.voo, 0); const p = { ...o, ombro: o.ombro || [0, 1].map(i => 5 + respira(t) + 3 * Math.sin(t * 7 + i * 2.6)), maos: o.maos || maos(t, { abre: .3, treme: .6 }) }; if (m.cab > .5) p.exp = { ...p.exp, molhado: [Q.MEL_ || '#f2a51c', .55] }; K.sentado(p); Q.melOmbros(m.om, m.colo); C.naCabeca(p, () => { Q.capaMel(m.cab, t); if (m.cab >= 1) Q.bigodeMel(1); q.cabeca?.(); }); if (!q.limpo) abelhas(t, p); if (q.voo) ronda(t, q.voo, 1); q.frente?.(p); }); q.fim?.(); }
export const topoCareca = o => [X0 + (o.dx || 0) + (o.tilt || 0) * 130, A0 - 196 - (o.hy || 0) + (o.bob || 0) - 254];

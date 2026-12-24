// O palco: a sala com a mesinha, a luz da hora, ele com o braço livre e os enquadramentos que se repetem na virada.
import { COR } from '../enterrado-vivo-2d/estilo.js';
import { S, P, f, em, rect, lerp, clamp, ss, vinheta } from '../enterrado-vivo-2d/traco.js';
import * as K from '../enterrado-vivo-2d/pecas.js'; import * as L from '../enterrado-vivo-2d/cenarios.js'; import * as C from '../enterrado-vivo-2d/comuns.js';
import { X, W, H, voz, labios, maos, respira, cam } from '../enterrado-vivo-2d/palco.js'; import * as Z from './pecas_telefone.js';
export const pulso = (t, t0, d = .3) => Math.sin(clamp((t - t0) / d) * Math.PI), vin = v => vinheta(W, H, v);
export const luz = t => t < 19.6 ? 0 : t < 39.36 ? .85 : 1.75; // dia, fim de tarde, noite
function banho(k, semLuz) { if (k <= 0) return; const a = clamp(k), b = clamp(k - 1), n = clamp((k - 1.2) * 2), c = [lerp(lerp(255, 236, a), 104, b), lerp(lerp(255, 178, a), 100, b), lerp(lerp(255, 126, a), 148, b)].map((v, i) => Math.round(v * (k > 1.2 ? lerp(255, [118, 128, 184][i], n) / 255 : 1))); X.save(); X.globalCompositeOperation = 'multiply'; X.fillStyle = `rgb(${c})`; X.fillRect(-1100, -1900, 3000, 3700);
  if (n > 0) { X.globalCompositeOperation = 'screen'; let g = X.createLinearGradient(0, -740, 0, 760); g.addColorStop(0, `rgba(255,214,120,${.24 * n})`); g.addColorStop(.7, `rgba(255,190,100,${.11 * n})`); g.addColorStop(1, 'rgba(255,190,100,0)'); X.fillStyle = g; for (let i = 0; i < 5; i++) { X.beginPath(); X.moveTo(239 - i * 3, -732); X.lineTo(323 + i * 3, -732); X.lineTo(790 + i * 50, 760); X.lineTo(-340 - i * 50, 760); X.closePath(); X.fill(); } g = X.createRadialGradient(200, -330, 40, 200, -200, 620); g.addColorStop(0, `rgba(255,206,130,${.34 * n})`); g.addColorStop(1, 'rgba(255,206,130,0)'); X.fillStyle = g; X.fillRect(-1100, -1900, 3000, 3700); } X.restore();
  if (n > 0 && !semLuz) { f(P('M195,-732 C201,-786 239,-794 281,-794 C323,-794 361,-786 367,-732Z'), '#7c2331', 5); f('M251,-732 a30,26 0 0 0 60,0Z', '#fff6cf', 4.4); } }
export function sala(t, k = luz(t), larga = 0, semLuz = 0) { em(-505 * (larga ? 1.4 : 1), -1000, 0, larga ? [1.4, 1] : 1, () => L.sala()); // larga: só nos planos do chão, para o fio caber
  Z.tomada(); if (semLuz) f(rect(150, -1900, 262, 1215), '#f1e0bd', 0); banho(k, semLuz); }
/* tudo: sala, ele, mesinha, fio e telefone. o.tel = opções do aparelho; o.solta = fone fora do gancho */
export function cena(t, h, o = {}) { sala(t, o.k, o.larga, o.semLuz); K.sombraCadeira(-60, 24, '#3a2415', .7); L.sombraChao(-10, 338, 270, 30, .9); if (!o.semMesa) { if (!o.semFio) Z.fioChao(t, o.ergue || 0, o.corre || 0); Z.mesinha(); } if (!o.semTel) em(Z.MX, Z.TAMPO, 0, Z.TE, () => Z.aparelho(t, { ...o.tel, no: h.mao?.f || h.escora ? 0 : 1 })); Z.sentado(t, { ombro: [0, 1].map(i => 5 + respira(t) + 2 * Math.sin(t * 6 + i * 2.6)), maos: maos(t, { abre: .2, treme: .2 }), ...h }); o.frente?.(); }
export const LARGO = [192, -52, .95], ROSTO = [58, -276, 1.72], MEIO = [205, -170, 1.25];
export const largo = (t, a, b, fn) => cam(LARGO[0], LARGO[1], lerp(LARGO[2], LARGO[2] + .03, ss(a, b, t)), 0, fn);
export const rosto = (t, a, b, z0, z1, fn, dx = 0, dy = 0, r = 0) => cam(ROSTO[0] + dx, ROSTO[1] + dy, lerp(z0, z1, ss(a, b, t)), r, fn);
export const naOrelha = (o = {}) => ({ ...Z.ORELHA, segue: 1, ...o });
/* A POSE da frase 9: volta igual na metade esquerda da tela dividida */
export function errado(t, k = 0, semLuz = 0) { const v = voz(t), l = labios(t), fim = ss(17.42, 17.56, t), e = C.fala({ ...K.EXP.deboche, w: 50, s: 1.05, bA: -.1, bY: 9, open: .5, gx: .55, yaw: .12 }, v, l, 1.35); Object.assign(e, K.mix(e, { ...K.EXP.deboche, open: .62, s: 1.15, w: 52, o: .1, gx: .3, yaw: .1, fala: 0 }, fim)); cena(t, { exp: e, tilt: .06 + .045 * Math.sin((t - 16.2) * 11) * (1 - fim), bob: -9 * Math.abs(Math.sin((t - 16.2) * 9)) * (1 - fim) - 3 * fim * Math.abs(Math.sin(t * 11)), mao: naOrelha(), maos: maos(t, { toca: 1 }) }, { k, semLuz }); }
/* um quadro dentro da tela, de x0 a x1; (x, y) do mundo cai em (cx, cy) */
export function painel(x0, x1, cx, cy, x, y, z, fn) { X.save(); X.beginPath(); X.rect(x0, -10, x1 - x0, 1940); X.clip(); X.translate(cx, cy); X.scale(z, z); X.translate(-x, -y); S.z = z; fn(); S.z = 1; X.restore(); }

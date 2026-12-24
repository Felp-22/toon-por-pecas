// O palco: ele na cadeira, o espelho ao lado ou de frente, e o reflexo, que é o MESMO homem com os lados trocados (escala x negativa).
import { COR } from '../enterrado-vivo-2d/estilo.js';
import { S, P, f, lin, em, dentro, grav, li, ra, poli, elip, rect, lerp, clamp, ss, eo, ei, back, rnd, tom, vinheta } from '../enterrado-vivo-2d/traco.js';
import * as K from '../enterrado-vivo-2d/pecas.js'; import * as L from '../enterrado-vivo-2d/cenarios.js'; import * as C from '../enterrado-vivo-2d/comuns.js';
import { X, W, H, maos, respira, cam } from '../enterrado-vivo-2d/palco.js'; import * as Q from './pecas_espelho.js';
export const pulso = (t, t0, d = .3) => Math.sin(clamp((t - t0) / d) * Math.PI), vin = v => vinheta(W, H, v), A0 = 1000;
export const luz = t => t < 28.99 ? 0 : t < 43.19 ? .85 : 1.75; // dia, fim de tarde, noite
const corpo = (t, h) => ({ ombro: [0, 1].map(i => 5 + respira(t) + 2 * Math.sin(t * 6 + i * 2.6)), maos: maos(t, { abre: .2, treme: .2 }), ...h });
/* a sala com (0,0) no assento, na luz da hora */
export function salaEm(t, k = luz(t)) { em(-505, -A0, 0, 1, () => { L.sala(); C.luzSala(k); }); }
export function homem(t, h) { K.sombraCadeira(-60, 24, '#3a2415', .7); L.sombraChao(-10, 338, 270, 30, .9); K.sentado(corpo(t, h)); }
/* o que o espelho mostra. (x, y) = onde cai o assento do reflexo; s = tamanho; r = pose; atras/frente = o que mais existe do lado de lá */
export function mundoDeLa(t, { x = 0, y = 0, s = 1, r, atras, frente, k }) { em(x, y, 0, [-s, s], () => { salaEm(t, k); atras?.(); if (r) homem(t, r); frente?.(); }); }
/* ele à esquerda e o espelho à direita, lado a lado. hx = assento dele no mundo; m = { x, y, rx, ry, s, ry0 } */
export const PERTO = { x: 312, y: -212, rx: 152, ry: 292, s: .87, sy: -40 }, LARGO = { x: 452, y: -150, rx: 188, ry: 306, s: .74, sy: 42 };
export function dupla(t, h, r, m = PERTO, o = {}) { salaEm(t); homem(t, h); em(m.x, m.y, 0, 1, () => Q.espelhao({ rx: m.rx, ry: m.ry, chao: 330 - m.y, brilho: o.brilho }, () => mundoDeLa(t, { y: m.sy - m.y, s: m.s, r, atras: o.atras, frente: o.frenteR }))); o.frente?.(); }
export const olhoR = m => [m.x, m.sy - 332 * m.s]; // altura dos olhos do reflexo
/* só o espelho, de frente; nuca dele em primeiro plano se nu = [x, y, escala] */
export function sozinho(t, r, o = {}) { salaEm(t); const m = { rx: 300, ry: 470, y: -170, s: .92, x: 0, sy: 30, ...o.m }; em(m.px || 0, m.y, 0, 1, () => Q.espelhao({ rx: m.rx, ry: m.ry, chao: 400 - m.y, frio: m.frio, brilho: o.brilho, pano: o.pano }, () => mundoDeLa(t, { x: m.x, y: m.sy - m.y, s: m.s, r, atras: o.atras, frente: o.frenteR }))); o.frente?.(); }
export const quadro = (x, y, z, r, fn) => cam(x, y, z, r, fn);
/* ---- a cena do começo, em cinza: o espelho com o reflexo que segura a câmera e, do lado de fora, ele de mãos vazias.
   No começo a câmera do filme só pega o espelho; na volta ela se afasta e mostra os dois. É a mesma cena. ---- */
export const MX = 560, HOM = -150; export function cenaDaFoto(t, r, h, vidro = 0) { S.cinza = 1; f(rect(-1500, -1200, 4000, 4200), '#262024', 0); f(rect(-1500, 1290, 4000, 1800), '#5b5055', 5.4); for (let i = -16; i <= 22; i++) lin(poli([[300 + i * 90, 1290], [300 + i * 270, 2300]], false), 4); grav(rect(-1500, 1290, 4000, 1000), [-1500, 1290, 2500, 2290], .75, 12, ra(300, 1330, 460, 1300, .7));
  const g = X.createRadialGradient(HOM, 860, 60, HOM, 860, 620); g.addColorStop(0, 'rgba(222,212,216,.62)'); g.addColorStop(1, 'rgba(222,212,216,0)'); X.fillStyle = g; X.fillRect(-1500, 100, 2300, 1190);
  em(HOM, 905, 0, .94, () => { L.sombraChao(0, 414, 260, 26, .9); Q.dePe(h); });
  em(MX, 780, 0, 1, () => Q.espelhao({ rx: 320, ry: 500, chao: 540, frio: .16, vidro }, () => { S.cinza = 1; f(rect(-340, -520, 680, 1040), '#d8d0d2', 0); grav(null, [-340, -520, 340, 520], .75, 12, ra(40, -60, 300, 620, .8)); f(rect(-340, 480, 680, 60), '#8d8386', 5); em(0, 116, 0, [-.94, .94], () => { L.sombraChao(0, 414, 260, 26, .9); Q.dePe(r); }); })); S.cinza = 0; }

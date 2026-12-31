// O palco: idioma, relógio das palavras, câmera, mãos, cova e tudo o que os planos dividem.
import { COR, LEG } from './estilo.js';
import { S, P, f, lin, em, poli, lerp, clamp, ss, ei } from './traco.js';
import * as K from './pecas.js'; import * as L from './cenarios.js';
const q = new URLSearchParams(location.search); export const LING = q.get('lang') || 'pt';
const le = async l => (await fetch(`./idiomas/${l}.json`)).json(), PT = await le('pt'); export const ID = LING === 'pt' ? PT : await le(LING), TX = ID.textos; const REF = ID.base && ID.base !== 'pt' ? await le(ID.base) : PT; // base: qual final em português serviu de molde
/* Os planos são escritos no tempo da narração em português. Cada marco é uma palavra falada: noutro idioma,
   a ação acontece quando a palavra equivalente é dita. roteiro(real) e real(roteiro) fazem a troca. */
const marca = (d, [i, l]) => d.palavras[i][l], PARES = Object.keys(REF.marcos).filter(k => ID.marcos[k]).map(k => [marca(ID, ID.marcos[k]), marca(REF, REF.marcos[k])]).sort((a, b) => a[0] - b[0]);
const troca = (x, a, b) => { if (LING === 'pt') return x; let i = 0; while (i < PARES.length - 2 && x >= PARES[i + 1][a]) i++; const p = PARES[i], r = PARES[i + 1]; return x < PARES[0][a] ? x : x >= PARES[PARES.length - 1][a] ? PARES[PARES.length - 1][b] + x - PARES[PARES.length - 1][a] : p[b] + (x - p[a]) * (r[b] - p[b]) / (r[a] - p[a]); };
export const roteiro = x => troca(x, 0, 1), real = x => troca(x, 1, 0), falada = i => roteiro(ID.palavras[i].a);
export const W = +(q.get('w') || 540), H = +(q.get('h') || 960), E = W / 1080, cv = document.getElementById('c'); cv.width = W; cv.height = H; export const X = S.X = cv.getContext('2d', { willReadFrequently: true });
export const voz = t => { const i = real(t) * 30, a = Math.floor(i); return lerp(ID.energia[a] || 0, ID.energia[a + 1] || 0, i - a); };
// boca pela letra: cada som tem abertura e largura; média curta para não pular
const FORMA = { a: [1, 1], e: [.62, 1.08], i: [.3, 1.16], o: [.72, .72], u: [.38, .6], m: [0, .92], f: [.1, .95], c: [.3, 1], '-': [.05, .96] };
export const labios = t => { t = real(t); let o = 0, w = 0, s = 0; for (const [a, b, k] of ID.visemas) { const d = Math.max(0, a - t, t - b), p = d > .09 ? 0 : (1 - d / .09) ** 2; if (p) { o += FORMA[k][0] * p; w += FORMA[k][1] * p; s += p; } } return s ? { o: o / s, w: w / s } : { o: 0, w: 1 }; };
// mãos e ombros
export const tambor = (t, v = 9) => [0, 1, 2, 3].map(i => Math.max(0, Math.sin(t * v - i * .9)) ** 3);
export const maos = (t, { toca = 0, abre = 0, forca = 0, treme: tr = 0 } = {}) => [0, 1].map(k => ({ abre: clamp(abre + tr * .16 * Math.sin(t * 41 + k * 2)), forca, sobe: tambor(t + k * .21).map((x, i) => x * toca + tr * .18 * (.5 + .5 * Math.sin(t * 47 + i * 1.7 + k))) }));
export const respira = t => 3.5 * Math.sin(t * 3.4);
export const base = () => { X.setTransform(E, 0, 0, E, 0, 0); X.globalAlpha = 1; S.z = 1; S.cinza = 0; };
/* o palco: tudo encolhe para .9 e sobe, para a legenda (centro em 1230) não tapar a história; y na tela = .9 * antigo - 70 */ export const PAL = .9, PALY = 794;
export function cam(x, y, z, r, fn) { z *= PAL; X.save(); X.translate(540, PALY); if (r) X.rotate(r); X.scale(z, z); X.translate(-x, -y); S.z = z; fn(); S.z = 1; X.restore(); }
export const treme = (t, t0, a, d = .3) => t < t0 || t > t0 + d ? [0, 0] : [Math.sin((t - t0) * 90) * a * (1 - (t - t0) / d), Math.cos((t - t0) * 77) * a * (1 - (t - t0) / d)];
export const pisca = (e, t, em_) => { let k = 1; for (const b of em_) k = Math.min(k, clamp(Math.abs(t - b) / .07)); return { ...e, open: e.open * k }; };
export const X0 = 505, A0 = 1000; // assento do homem no mundo
/* ---- cova ---- */
export const nivel = t => 1372 - 112 * ss(11.95, 13.0, t) - 105 * ss(15.75, 16.6, t) - 136 * ss(16.8, 17.6, t) - 140 * ss(31.45, 32.4, t) - 66 * ss(36.2, 37.35, t) - 50 * ss(40.5, 41.2, t);
export function pazada(t, t0, lado = 1) { // a pá aparece na borda, despeja e sai
  const u = ss(t0 - .22, t0, t), s = ss(t0 + .32, t0 + .55, t); if (u <= 0 || s >= 1) return; em(X0 + lado * lerp(210, 105, u), lerp(-60, 330, u) - 520 * s, lado * lerp(.15, .5 + .75 * ss(t0, t0 + .2, t), u), 1.02, () => K.paDespeja(1 - ss(t0, t0 + .3, t)));
}
export function homemCova(t, o) { L.covaFundo(t); em(X0, A0 + (o.dy || 0), 0, 1, () => { if (!(o.dy < -30)) K.sombraCadeira(-58, 26, T0, .85); if (o.corda) for (const x of [-172, 172]) em(0, -1700 * ei(6.36, 6.68, t), 0, 1, () => { lin(poli([[x, -392], [x * .7, -2400]], false), 13); lin(poli([[x, -392], [x * .7, -2400]], false), 7, '#d9b77f'); for (let i = 0; i < 30; i++) lin(poli([[x * (1 - i * .0045) - 4, -400 - i * 30], [x * (1 - i * .0045) + 4, -412 - i * 30]], false), 2); }); K.sentado(o); }); const g = X.createRadialGradient(X0 + 60, 660, 150, X0, 830, 560); g.addColorStop(0, 'rgba(255,226,170,.10)'); g.addColorStop(.42, 'rgba(40,14,22,0)'); g.addColorStop(1, 'rgba(24,8,16,.62)'); X.fillStyle = g; X.fillRect(L.COVA.x0, L.COVA.y0, 680, 960); }
export const T0 = '#120a0a';

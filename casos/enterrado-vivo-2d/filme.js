// O filme: cada plano segue a narração. window.frame(t) devolve um JPEG do instante t (tempo real do áudio).
import { COR, LEG } from './estilo.js';
import { S, P, f, lin, em, rect, lerp, clamp, ss, eo, back, rnd } from './traco.js';
import * as K from './pecas.js'; import * as A from './planos_01_20.js'; import * as B from './planos_21_42.js';
import { X, cv, W, H, E, ID, TX, base, roteiro, real } from './palco.js';
/* ---- relógio de bolso à esquerda, medidor de dor à direita ---- */
const DOR = [[12.6, 1], [15.9, 2], [17.2, 3], [18, 4], [22.98, 5], [31.0, 6], [33.0, 7], [34.32, 8], [38.4, 9], [46.4, 10]], HORA = [[10.06, 'minuto1', .017, .017], [15.5, 'minuto10', .017, .17], [30.5, 'hora1', .17, 1], [35.2, 'hora2', 0, 1]];
const MOSTRA = [[10.06, 23.38], [30.42, 51.72], [53.52, 54.6]];
function hud(t) {
  if (!MOSTRA.some(([a, b]) => t >= a && t < b)) return; const lembra = t >= 42.96 && t < 43.74; if (lembra) t = 15.3; const pal = (x, d = .3) => Math.sin(clamp((t - x) / d) * 3.14);
  const e = back(10.08, 10.3, t), c = ss(10.86, 11.14, t), hs = HORA.filter(h => t >= h[0]), h = hs[hs.length - 1] || HORA[0], fr = lerp(h[2], h[3], eo(h[0], h[0] + .6, t)), giro = t * 1.1 + (h[0] > 20 ? eo(h[0], h[0] + .7, t) * 12.566 : 0), pul = h[0] > 11 ? 1 + .14 * pal(h[0]) : 1;
  const halo = (x, y, rx, ry, a) => { const g = X.createRadialGradient(0, 0, .3, 0, 0, 1); g.addColorStop(0, `rgba(18,8,8,${a})`); g.addColorStop(1, 'rgba(18,8,8,0)'); X.save(); X.translate(x, y); X.scale(rx, ry); X.fillStyle = g; X.fillRect(-1, -1, 2, 2); X.restore(); }; halo(205, 425, 250, 270, .62 * c); halo(858, 420, 290, 250, .62 * clamp((t - 11) / .2));
  em(lerp(478, 206, c), lerp(730, 394, c), 0, lerp(2.7, 1, c) * e * pul, () => { S.z = 1; K.relogio(fr, giro); em(0, 132, 0, 1, () => K.placa(TX[h[1]], '#1a1412', 38)); });
  const m = back(11.0, 11.24, t); if (m <= 0) return; let v = 0, mp = 1; for (const [x, n] of DOR) { v += eo(x, x + .2, t); mp += (n > 7 ? .15 : .1) * pal(x, .25); }
  em(lerp(1300, 858, m), 412, 0, 1.08 * mp, () => { S.z = 1; K.medidor(v, ss(46.5, 46.56, t)); em(0, 62, 0, 1, () => K.placa(TX.dor + ' ' + Math.round(v), v >= 7.6 ? COR.vermelho : '#1a1412', 40)); });
}
/* ---- legenda: blocos e destaque vêm da tabela do idioma ---- */
const PAL = ID.palavras, [AB, FE] = ID.aspas;
const blocos = []; { let i = 0; for (const [n, y] of ID.blocos) { const g = PAL.slice(i, i + n); i += n; const a = blocos.length && g[0].a - blocos[blocos.length - 1].b < .5 ? g[0].a : g[0].a; let s = g.map(p => p.w).join(' '); if (g[0].h && !PAL[i - n - 1]?.h) s = AB + s; if (g[0].h && !PAL[i]?.h) s += FE; blocos.push({ s: y ? s.toLocaleUpperCase(ID.lingua) : s, y, a, b: g[n - 1].b }); } blocos.forEach((b, j) => { const p = blocos[j + 1]; b.f = p && p.a - b.b < .45 ? p.a : b.b + .25; }); } // a legenda sai junto com o corte de plano
const CORTES = [2.5, 3.58, 5.5, 7.5, 9.02, 10.04, 23.38, 30.42, 42.34, 42.96, 43.74, 48.88, 49.84, 51.72, 53.52, 54.6, 57.28, 59.32, 60.74].map(real); blocos.forEach(b => { const c = CORTES.find(c => c > b.b - .06 && c < b.f); if (c) b.f = c + .02; });
function legenda(t) { const b = blocos.find(b => t >= b.a - .02 && t < b.f - .02); if (!b) return; const k = lerp(.86, 1, back(b.a - .02, b.a + .1, t)); X.save(); X.translate(LEG.x, LEG.y); X.font = `800 ${LEG.size}px Poppins`; const w = X.measureText(b.s).width, e = k * Math.min(1, LEG.larg / (w + 26)); X.scale(e, e); X.textAlign = 'center'; X.textBaseline = 'middle'; X.lineJoin = 'round'; X.strokeStyle = '#17120f'; X.lineWidth = 25; X.strokeText(b.s, 0, 6); X.strokeText(b.s, 0, 0); X.fillStyle = b.y ? COR.amarelo : '#fffdf6'; X.fillText(b.s, 0, 0); X.restore(); }
/* ---- montagem ---- */
const PL = [[0, A.gancho], [2.5, A.esteCara], [3.58, A.cadeira], [5.5, A.enterro], [7.5, A.arrepender], [8.46, A.relance], [9.02, A.confia], [10.04, A.minutoUm], [11.2, A.sapatos], [13.36, A.poca], [15.44, A.minutoDez], [16.62, A.joelhos], [18.0, A.para],
  [19.52, B.silencio], [20.85, B.espera], [23.38, B.romaCartaz], [26.5, B.lamparina], [27.86, B.sentenca], [30.42, B.horaUm], [32.7, B.dor], [35.1, B.horaDois], [38.4, B.mentira], [40.4, B.labiosNaTerra], [42.34, B.lembra], [43.74, B.malRespira], [46.32, B.semAr], [48.88, B.paraDeNovo], [49.84, B.folego], [53.52, B.fuiEu], [54.6, B.escrito], [57.28, B.escolha], [59.32, B.aColmeia], [60.74, B.oTanque]];
const plano = t => { let r = PL[0]; for (const p of PL) if (t >= p[0]) r = p; return r[1]; };
function chicote(t) { // passagem do monte para o homem: a câmera sobe num golpe
  const u = ss(2.4, 2.62, t); X.save(); X.translate(0, 1920 * u); A.gancho(Math.min(t, 2.5)); base(); X.translate(0, 1920 * u); X.fillStyle = `rgba(30,24,28,${ss(.1, .8, u)})`; X.fillRect(0, -10, 1080, 1940); X.restore(); base(); X.save(); X.translate(0, -1920 * (1 - u)); X.beginPath(); X.rect(0, 0, 1080, 1920); X.clip(); A.esteCara(Math.max(t, 2.5)); X.restore(); S.cinza = 0; }
const cena = t => { base(); if (t > 2.4 && t < 2.62) chicote(t); else plano(t)(t); base(); };
const BORRA = [[2.4, 2.62], [3.0, 3.14], [3.68, 3.8], [3.86, 3.98], [4.2, 4.33], [4.57, 4.7], [5.5, 5.56], [9.02, 9.08], [24.4, 24.6], [57.28, 57.46], [59.32, 59.44], [60.74, 60.86]]; const tmp = new OffscreenCanvas(W, H), tx = tmp.getContext('2d');
const grao = new OffscreenCanvas(W, H); { const g = grao.getContext('2d'), d = g.createImageData(W, H), r = rnd(99); for (let i = 0; i < d.data.length; i += 4) { const v = r() * 255; d.data[i] = d.data[i + 1] = d.data[i + 2] = v; d.data[i + 3] = 9; } g.putImageData(d, 0, 0); }
window.frame = tr => { const t = roteiro(tr); X.setTransform(1, 0, 0, 1, 0, 0); X.clearRect(0, 0, W, H); if (BORRA.some(([a, b]) => t >= a && t < b)) { const n = t < 2.7 ? 26 : 8; let t0 = 0; for (const p of PL) if (t >= p[0] && p[0] !== 2.5) t0 = p[0]; for (let i = 0; i < n; i++) { cena(Math.max(t + (i / n - .4) * .03, t0)); tx.globalAlpha = 1 / (i + 1); tx.drawImage(cv, 0, 0); } X.setTransform(1, 0, 0, 1, 0, 0); X.drawImage(tmp, 0, 0); } else cena(t); X.setTransform(1, 0, 0, 1, 0, 0); X.drawImage(grao, 0, 0); base(); hud(t); base(); legenda(tr); return cv.toDataURL('image/jpeg', .93); };
const F = new FontFace('Poppins', 'url(../../node_modules/@fontsource/poppins/files/poppins-latin-800-normal.woff2)', { weight: '800' }); F.load().then(x => { document.fonts.add(x); window.DUR = ID.duracao; window.READY = true; });

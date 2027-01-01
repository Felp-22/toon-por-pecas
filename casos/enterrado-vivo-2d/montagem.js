// Montagem que serve a qualquer vídeo da série: relógio, medidor, legenda, borrão de câmera e window.frame.
// Cada caso só entrega os planos e os instantes; nada de um vídeo específico mora aqui.
// Planos e instantes ficam no tempo do português; roteiro(tr) leva o tempo real do outro idioma até ele (marcos em idiomas/*.json). A legenda usa o tempo real.
import { COR, LEG } from './estilo.js';
import { lerp, clamp, ss, eo, back, rnd, S, em } from './traco.js';
import * as K from './pecas.js';
import { X, cv, W, H, ID, TX, base, roteiro, real } from './palco.js';
export function montar({ planos, dor, horas, mostra, lembra = [0, 0, 0], trinca = 1e9, especiais = [], borra = [], emendas = [], sombraHud = .5 }) {
  const T0 = horas[0][0], pal = (t, x, d = .3) => Math.sin(clamp((t - x) / d) * 3.14);
  const halo = (x, y, rx, ry, a) => { const g = X.createRadialGradient(0, 0, .3, 0, 0, 1); g.addColorStop(0, `rgba(18,8,8,${a})`); g.addColorStop(1, 'rgba(18,8,8,0)'); X.save(); X.translate(x, y); X.scale(rx, ry); X.fillStyle = g; X.fillRect(-1, -1, 2, 2); X.restore(); };
  function hud(t) { // horas: [instante, chave do texto, fatia inicial, fatia final]; dor: [instante, valor]
    if (!mostra.some(([a, b]) => t >= a && t < b)) return; if (t >= lembra[0] && t < lembra[1]) t = lembra[2];
    const e = back(T0 + .02, T0 + .24, t), c = ss(T0 + .72, T0 + 1, t), hs = horas.filter(h => t >= h[0]), h = hs[hs.length - 1] || horas[0], pri = h === horas[0], fr = lerp(h[2], h[3], eo(h[0], h[0] + .6, t)), giro = t * 1.1 + (hs.length > 2 ? eo(h[0], h[0] + .7, t) * 12.566 : 0), pul = pri ? 1 : 1 + .14 * pal(t, h[0]);
    halo(205, 425, 250, 270, sombraHud * c); halo(858, 420, 290, 250, sombraHud * clamp((t - T0 - .85) / .2));
    em(lerp(478, 206, c), lerp(730, 394, c), 0, lerp(2.7, 1, c) * e * pul, () => { S.z = 1; const an = hs[hs.length - 2], REL = h[5] || K.relogio; if (h[4]) { const k = eo(h[0], h[0] + .7, t), w = .035 * Math.sin((t % 1) * 40) * Math.exp(-(t % 1) * 9), [h0, m0] = an?.[4] || h[4], sobe = (x, y) => y + (y < x - 1e-6 ? 6.2832 : 0); REL(fr, lerp(m0, sobe(m0, h[4][1]) + (an ? 12.566 : 0), k) + w, lerp(h0, sobe(h0, h[4][0]), k), t - T0); } else REL(fr, giro, undefined, t - T0); /* horas[4] = [ângulo da hora, ângulo do minuto]: ponteiro e etiqueta batem; horas[5] = outro desenho de relógio */ em(0, 132, 0, 1, () => K.placa(TX[h[1]], '#1a1412', 38)); });
    const m = back(T0 + .82, T0 + 1.06, t); if (m <= 0) return; let v = 0, mp = 1, ant = 0; for (const [x, n] of dor) { v += (n - ant) * eo(x, x + .2, t); ant = n; mp += (n > 7 ? .15 : .1) * pal(t, x, .25); }
    em(lerp(1300, 858, m), 412, 0, 1.08 * mp, () => { S.z = 1; K.medidor(v, ss(trinca, trinca + .06, t)); em(0, 62, 0, 1, () => K.placa(TX.dor + ' ' + Math.round(v), v >= 7.6 ? COR.vermelho : '#1a1412', 40)); });
  }
  /* legenda: blocos e destaque vêm da tabela; sai junto com o corte de plano */
  const PAL = ID.palavras, [AB, FE] = ID.aspas, blocos = []; { let i = 0; for (const [n, y] of ID.blocos) { const g = PAL.slice(i, i + n); i += n; let s = g.map(p => p.w).join(' '); if (g[0].h && !PAL[i - n - 1]?.h) s = AB + s; if (g[0].h && !PAL[i]?.h) s += FE; blocos.push({ s: y ? s.toLocaleUpperCase(ID.lingua) : s, y, a: g[0].a, b: g[n - 1].b }); } }
  const cortes = planos.map(p => p[0]).concat(emendas).map(real); blocos.forEach((b, j) => { const p = blocos[j + 1]; b.f = p && p.a - b.b < .45 ? p.a : b.b + .25; const c = cortes.find(c => c > b.b - .06 && c < b.f); if (c) b.f = Math.max(b.b, c) + .02; const k = cortes.find(c => Math.abs(c - b.a) < .07); b.ini = k === undefined ? b.a - .02 : k; }); // legenda nova entra junto com o plano novo
  blocos.forEach((b, j) => { const p = blocos[j + 1]; if (p && b.f >= p.a - .001) b.f = p.ini + .02; });
  function legenda(t) { const b = blocos.find(b => t >= b.ini && t < b.f - .02); if (!b) return; const k = lerp(.86, 1, back(b.ini, b.ini + .12, t)); X.save(); X.translate(LEG.x, LEG.y); X.font = `800 ${LEG.size}px Poppins`; const w = X.measureText(b.s).width, e = k * Math.min(1, LEG.larg / (w + 26)); X.scale(e, e); X.textAlign = 'center'; X.textBaseline = 'middle'; X.lineJoin = 'round'; X.strokeStyle = '#17120f'; X.lineWidth = 25; X.strokeText(b.s, 0, 6); X.strokeText(b.s, 0, 0); X.fillStyle = b.y ? COR.amarelo : '#fffdf6'; X.fillText(b.s, 0, 0); X.restore(); }
  const dono = t => { let r = planos[0]; for (const p of planos) if (t >= p[0]) r = p; return r; };
  const cena = t => { base(); const e = especiais.find(([a, b]) => t > a && t < b); (e ? e[2] : dono(t)[1])(t); base(); };
  const tmp = new OffscreenCanvas(W, H), tx = tmp.getContext('2d'), grao = new OffscreenCanvas(W, H); { const g = grao.getContext('2d'), d = g.createImageData(W, H), r = rnd(99); for (let i = 0; i < d.data.length; i += 4) { const v = r() * 255; d.data[i] = d.data[i + 1] = d.data[i + 2] = v; d.data[i + 3] = 9; } g.putImageData(d, 0, 0); }
  window.frame = tr => { const t = roteiro(tr); X.setTransform(1, 0, 0, 1, 0, 0); X.clearRect(0, 0, W, H); const bo = borra.find(([a, b]) => t >= a && t < b);
    if (bo) { const n = bo[2] || 8, t0 = especiais.some(([a, b]) => t > a && t < b) ? 0 : dono(t)[0]; for (let i = 0; i < n; i++) { cena(Math.max(t + (i / n - .4) * .03, t0)); tx.globalAlpha = 1 / (i + 1); tx.drawImage(cv, 0, 0); } X.setTransform(1, 0, 0, 1, 0, 0); X.drawImage(tmp, 0, 0); } else cena(t);
    X.setTransform(1, 0, 0, 1, 0, 0); X.drawImage(grao, 0, 0); base(); hud(t); base(); legenda(tr); return cv.toDataURL('image/jpeg', .93); };
  new FontFace('Poppins', 'url(../../node_modules/@fontsource/poppins/files/poppins-latin-800-normal.woff2)', { weight: '800' }).load().then(x => { document.fonts.add(x); window.DUR = ID.duracao; window.READY = true; });
}

/* Legenda (uma palavra), selos do topo e símbolo de rebobinar. Medidas em 1080x1920. */
import { clamp, suave, volta } from './util.js';
export async function sobrepor(palavras, T) {
  await document.fonts.load('900 60px Nunito'); 
  const selos = [
    ['alerta', 'ESMAGADO', T.esmaga + .10, T.REB0 - .02], ['certo', 'CASCA GROSSA', T.c3 + .04, T.agora - .16], ['certo', 'O BICO QUICA', T.quica + .07, T.mas + .16],
    ['alerta', 'PESADO DEMAIS PRA VOAR', T.tanto, T.levanta + .55], ['certo', 'ASAS TRAVADAS', T.quebra + .34, 99]];
  const pal = palavras.map(([s, a], i) => ({ s: s.replace(/[.,!?]/g, '').toUpperCase(), a, b: i + 1 < palavras.length ? palavras[i + 1][1] : 19.75 }));
  return (c, W, H, t) => {
    c.save(); c.scale(W / 1080, W / 1080); c.textBaseline = 'alphabetic'; c.lineJoin = 'round';
    const p = pal.find(q => t >= q.a && t < q.b);
    if (p) { let tam = 74; c.font = `900 ${tam}px Nunito`; const l = c.measureText(p.s).width; if (l > 740) { tam *= 740 / l; c.font = `900 ${tam}px Nunito`; } c.textAlign = 'center'; const y = 1440 + tam * .35; c.lineWidth = tam * .25; c.strokeStyle = '#0c0c0e'; c.strokeText(p.s, 478, y + 3); c.fillStyle = '#fff'; c.fillText(p.s, 478, y); }
    for (const [tipo, txt, a, b] of selos) {
      if (t < a || t > b + .16) continue; const k = volta(a, a + .22, t, 2.2), al = clamp((t - a) / .1) * (1 - suave(b, b + .16, t)); c.save(); c.globalAlpha = al; c.font = '900 46px Nunito'; c.letterSpacing = '1.5px'; const lt = c.measureText(txt).width, L = lt + 142, A = 92;
      c.translate(505, 300); c.scale(.7 + .3 * k, .7 + .3 * k); c.beginPath(); c.roundRect(-L / 2, -A / 2, L, A, A / 2); c.fillStyle = '#0b0b0d'; c.fill(); c.lineWidth = 5; c.strokeStyle = '#f0cf3c'; c.stroke();
      const x = -L / 2 + 52; if (tipo === 'certo') { c.beginPath(); c.arc(x, 0, 29, 0, 7); c.fillStyle = '#2ecc5b'; c.fill(); c.beginPath(); c.moveTo(x - 13, 1); c.lineTo(x - 3, 11); c.lineTo(x + 14, -10); c.lineWidth = 8; c.lineCap = 'round'; c.strokeStyle = '#fff'; c.stroke(); }
      else { c.beginPath(); c.moveTo(x, -23); c.lineTo(x + 26, 21); c.lineTo(x - 26, 21); c.closePath(); c.fillStyle = '#f6c928'; c.strokeStyle = '#f6c928'; c.lineWidth = 8; c.fill(); c.stroke(); c.fillStyle = '#141414'; c.fillRect(x - 3.2, -11, 6.4, 18); c.beginPath(); c.arc(x, 15, 3.8, 0, 7); c.fill(); }
      c.fillStyle = '#fff'; c.textAlign = 'left'; c.fillText(txt, -L / 2 + 96, 16.5); c.restore();
    }
    const r = suave(T.REB0, T.REB0 + .05, t) * (1 - suave(T.REB1 - .08, T.REB1, t)); if (r > .01) { c.globalAlpha = r * .85; c.fillStyle = '#f2f2f2'; for (const x of [440, 505]) { c.beginPath(); c.moveTo(x, 470); c.lineTo(x + 62, 434); c.lineTo(x + 62, 506); c.closePath(); c.fill(); } }
    c.restore();
  };
}

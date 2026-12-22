/* Legenda (uma palavra), selos, placa, rótulo com linha e régua. Medidas em 1080x1920, dentro da área segura. */
import { clamp, lerp, suave, volta } from './util.js';
export async function sobrepor(palavras, T, F) {
  await document.fonts.load('900 60px Nunito');
  const pal = palavras.map(([s, a], i) => ({ s: s.replace(/[.,!?]/g, '').toUpperCase(), a, b: i + 1 < palavras.length ? palavras[i + 1][1] : T.DUR }));
  const cont = (c, s, x, y, l) => { c.lineWidth = l; c.strokeStyle = '#0c0c0e'; c.strokeText(s, x, y); c.fillStyle = '#fff'; c.fillText(s, x, y); };
  const some = (a, b, t) => t < a || t > b + .14 ? 0 : clamp((t - a) / .10) * (1 - suave(b, b + .14, t));
  return (c, W, H, t, pt) => { // pt(nome) -> ponto na tela
    c.save(); c.scale(W / 1080, W / 1080); c.textBaseline = 'alphabetic'; c.lineJoin = 'round';
    for (const [medida, a, b] of F.reguas) { const al = some(a, b, t); if (!al) continue; const m = medida(t); if (!m) continue; const x = clamp(m.x, 80, 760), y0 = m.y0, y1 = Math.max(m.y1, y0 + 14); c.globalAlpha = al; c.lineCap = 'round'; for (const [cor, l] of [['#0c0c0e', 13], ['#fff', 6]]) { c.strokeStyle = cor; c.lineWidth = l; c.beginPath(); c.moveTo(x - 30, y0); c.lineTo(x, y0); c.lineTo(x, y1); c.lineTo(x - 30, y1); c.stroke(); }
      c.textAlign = 'left'; c.font = '900 78px Nunito'; const y = (y0 + y1) / 2 + 26; cont(c, m.n, x + 26, y, 17); const l = c.measureText(m.n).width; c.font = '900 42px Nunito'; cont(c, m.u, x + 32 + l, y, 12); c.globalAlpha = 1; }
    for (const [txt, nome, a, b, yt] of F.rotulos) { const al = some(a, b, t); if (!al) continue; const p = pt(nome); if (!p) continue; const k = volta(a, a + .22, t, 1.6), lx = (c.font = '900 56px Nunito', c.measureText(txt).width / 2 + txt.length * .5), x = clamp(p[0], 78 + lx, 1002 - lx), y = clamp(yt ?? p[1] - 330, 300, 1500), yf = lerp(y + 26, p[1], clamp(k)); c.globalAlpha = al; c.lineCap = 'round'; for (const [cor, l] of [['#0c0c0e', 15], ['#fff', 7]]) { c.strokeStyle = cor; c.lineWidth = l; c.beginPath(); c.moveTo(x, y + 26); c.lineTo(p[0], yf); c.stroke(); } c.beginPath(); c.arc(p[0], yf, 14, 0, 7); c.fillStyle = '#0c0c0e'; c.fill(); c.beginPath(); c.arc(p[0], yf, 9, 0, 7); c.fillStyle = '#fff'; c.fill(); c.textAlign = 'center'; c.font = '900 56px Nunito'; c.letterSpacing = '1px'; cont(c, txt, x, y, 15); c.letterSpacing = '0px'; c.globalAlpha = 1; }
    const p = pal.find(q => t >= q.a && t < q.b); if (p) { let tam = 55; c.font = `900 ${tam}px Nunito`; const l = c.measureText(p.s).width; if (l > 690) { tam *= 690 / l; c.font = `900 ${tam}px Nunito`; } c.textAlign = 'center'; const y = 1187 + tam * .35; c.lineWidth = tam * .25; c.strokeStyle = '#0c0c0e'; c.strokeText(p.s, 540, y + 3); c.fillStyle = '#fff'; c.fillText(p.s, 540, y); }
    for (const [tipo, txt, a, b, yy] of F.selos) {
      if (t < a || t > b + .16) continue; const k = volta(a, a + .22, t, 2.2), al = clamp((t - a) / .1) * (1 - suave(b, b + .16, t)), pl = tipo === 'placa'; c.save(); c.globalAlpha = al; const tf = pl ? 54 : 46; c.font = `900 ${tf}px Nunito`; c.letterSpacing = '1.5px'; const lt = c.measureText(txt).width, L = lt + (pl ? 84 : 142), A = pl ? 84 : 92;
      c.translate(540, yy ?? 296); c.scale(.7 + .3 * k, .7 + .3 * k); c.beginPath(); c.roundRect(-L / 2, -A / 2, L, A, pl ? 14 : A / 2); c.fillStyle = '#0b0b0d'; c.fill(); c.lineWidth = 5; c.strokeStyle = '#f0cf3c'; c.stroke();
      const x = -L / 2 + 52; if (tipo === 'certo') { c.beginPath(); c.arc(x, 0, 29, 0, 7); c.fillStyle = '#2ecc5b'; c.fill(); c.beginPath(); c.moveTo(x - 13, 1); c.lineTo(x - 3, 11); c.lineTo(x + 14, -10); c.lineWidth = 8; c.lineCap = 'round'; c.strokeStyle = '#fff'; c.stroke(); }
      else if (tipo === 'alerta') { c.beginPath(); c.moveTo(x, -23); c.lineTo(x + 26, 21); c.lineTo(x - 26, 21); c.closePath(); c.fillStyle = '#f6c928'; c.strokeStyle = '#f6c928'; c.lineWidth = 8; c.fill(); c.stroke(); c.fillStyle = '#141414'; c.fillRect(x - 3.2, -11, 6.4, 18); c.beginPath(); c.arc(x, 15, 3.8, 0, 7); c.fill(); }
      c.fillStyle = '#fff'; c.textAlign = 'left'; c.fillText(txt, pl ? -L / 2 + 42 : -L / 2 + 96, tf * .358); c.restore(); }
    c.restore(); };
}

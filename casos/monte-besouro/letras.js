/* Legenda (uma palavra), selos do topo e símbolo de rebobinar. Medidas em 1080x1920. */
import { clamp, lerp, suave, volta } from './util.js';
export async function sobrepor(palavras, T) {
  await document.fonts.load('900 60px Nunito'); 
  const selos = [
    ['alerta', 'ESMAGADO', T.esmaga + .12, T.REB0 - .04], ['certo', 'CASCA GROSSA', T.c1 + .12, T.comp - .05], ['certo', 'O BICO QUICA', T.quica + .10, T.capas - .06],
    ['alerta', 'ABRE NO MEIO', T.abrem + .10, T.ali - .02], ['alerta', 'ALI O PNEU RACHA', T.racha + .02, T.entao2 + .30], ['certo', 'ASAS TRAVADAS', T.travam + .30, T.voce - .10],
    ['alerta', 'NUNCA MAIS VOA', T.nunca, T.mas2 - .06], ['certo', 'UM ESCUDO SÓ', T.escudo + .04, T.mas3 - .04],
    ['alerta', 'LAGARTO COM FOME', T.lagarto + .06, T.vira - .10], ['alerta', 'PARTE MOLE', T.parte - .04, T.entao3 + .30], ['certo', 'SE FINGE DE MORTO', T.finge + .06, T.pedrinha + .45],
    ['alerta', 'TE VÊ DE LONGE', T.qualquer + .30, T.longe + .20], ['certo', 'CASCA ÁSPERA', T.aspera + .35, T.arvore - .05], ['certo', 'SUMIU', T.some - .10, T.so - .10],
    ['alerta', 'O CARRO ESTÁ VOLTANDO', T.carro2 + .10, T.uma - .02], ['alerta', 'QUEBRA QUE NEM OVO', T.quebra2 - .02, T.entao5 - .12], ['certo', 'ENCAIXES QUE CEDEM', T.cedem + .06, T.choque - .10],
    ['certo', '39 MIL VEZES O SEU PESO', T.trinta, T.pneu2 - .06], ['certo', 'BESOURO DIABÓLICO DE FERRO', T.diabolico - .10, T.segue - .10]];
  const pal = palavras.map(([s, a], i) => ({ s: s.replace(/[.,!?]/g, '').toUpperCase(), a, b: i + 1 < palavras.length ? palavras[i + 1][1] : T.DUR - .15 }));
  return (c, W, H, t, extra = {}) => {
    c.save(); c.scale(W / 1080, W / 1080); c.textBaseline = 'alphabetic'; c.lineJoin = 'round';
    const p = pal.find(q => t >= q.a && t < q.b);
    if (p) { let tam = 55; c.font = `900 ${tam}px Nunito`; const l = c.measureText(p.s).width; if (l > 690) { tam *= 690 / l; c.font = `900 ${tam}px Nunito`; } c.textAlign = 'center'; const y = 1187 + tam * .35; c.lineWidth = tam * .25; c.strokeStyle = '#0c0c0e'; c.strokeText(p.s, 540, y + 3); c.fillStyle = '#fff'; c.fillText(p.s, 540, y); }
    if (extra.pergunta) { const { p, k } = extra.pergunta, e = volta(0, 1, k, 2.2); c.save(); c.translate(clamp(p[0], 150, 940), clamp(p[1], 520, 880)); c.scale(e * 1.12, e * 1.12); c.rotate(.09 * Math.sin(t * 4.2)); c.lineCap = 'round'; const tr = () => { c.beginPath(); c.moveTo(-52, -62); c.bezierCurveTo(-60, -140, 62, -146, 56, -62); c.bezierCurveTo(52, -14, 4, -14, 6, 34); }; for (const [cor, l, r] of [['#0c0c0e', 50, 31], ['#f0cf3c', 30, 21]]) { c.strokeStyle = cor; c.lineWidth = l; tr(); c.stroke(); c.fillStyle = cor; c.beginPath(); c.arc(8, 88, r, 0, 7); c.fill(); } c.restore(); }
    for (const [tipo, txt, a, b] of selos) {
      if (t < a || t > b + .16) continue; const k = volta(a, a + .22, t, 2.2), al = clamp((t - a) / .1) * (1 - suave(b, b + .16, t)); c.save(); c.globalAlpha = al; let tf = 46; c.font = '900 46px Nunito'; c.letterSpacing = '1.5px'; let lt = c.measureText(txt).width; if (lt > 740) { tf = 46 * 740 / lt; c.font = `900 ${tf}px Nunito`; lt = c.measureText(txt).width; } const L = lt + 142, A = 92;
      c.translate(540, 296); c.scale(.7 + .3 * k, .7 + .3 * k); c.beginPath(); c.roundRect(-L / 2, -A / 2, L, A, A / 2); c.fillStyle = '#0b0b0d'; c.fill(); c.lineWidth = 5; c.strokeStyle = '#f0cf3c'; c.stroke();
      const x = -L / 2 + 52; if (tipo === 'certo') { c.beginPath(); c.arc(x, 0, 29, 0, 7); c.fillStyle = '#2ecc5b'; c.fill(); c.beginPath(); c.moveTo(x - 13, 1); c.lineTo(x - 3, 11); c.lineTo(x + 14, -10); c.lineWidth = 8; c.lineCap = 'round'; c.strokeStyle = '#fff'; c.stroke(); }
      else { c.beginPath(); c.moveTo(x, -23); c.lineTo(x + 26, 21); c.lineTo(x - 26, 21); c.closePath(); c.fillStyle = '#f6c928'; c.strokeStyle = '#f6c928'; c.lineWidth = 8; c.fill(); c.stroke(); c.fillStyle = '#141414'; c.fillRect(x - 3.2, -11, 6.4, 18); c.beginPath(); c.arc(x, 15, 3.8, 0, 7); c.fill(); }
      c.fillStyle = '#fff'; c.textAlign = 'left'; c.fillText(txt, -L / 2 + 96, tf * .358); c.restore();
    }
    const r = suave(T.REB0, T.REB0 + .05, t) * (1 - suave(T.REB1 - .08, T.REB1, t)); if (r > .01) { c.globalAlpha = r * .85; c.fillStyle = '#f2f2f2'; for (const x of [462, 540]) { c.beginPath(); c.moveTo(x, 410); c.lineTo(x + 74, 372); c.lineTo(x + 74, 448); c.closePath(); c.fill(); } }
    c.restore();
  };
}

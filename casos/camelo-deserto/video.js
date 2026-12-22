/* Página que filma o VÍDEO INTEIRO: junta os planos, o título, a legenda de uma palavra e o laço do fim.
   Expõe window.frame(t) e window.READY (contrato do núcleo). Os cortes vêm de fichas/planos.json (feito por fazer_planos.py em cima da voz).
   Contrato de um plano: export function tNN(ctx, t, D, F)  ->  t em segundos do vídeo; D(frase, 'palavra', n) devolve {a, b} da palavra na voz;
   F = {de, ate} do plano. Um plano só usa D e F para o tempo: quando a voz muda, tudo anda junto. */
import { W, H, suave, clamp } from './motor2d.js';
import { carregarFonte } from '../../nucleo/legenda.js';
import { prepararLegenda, desenharLegendaPalavra } from './legenda_palavra.js';
import { LEGENDA, TITULO, SEGURA } from './estilo.js';
import { titulo } from './pecas/hud.js';
import { t01 } from './takes/t01.js'; import { t02 } from './takes/t02.js'; import { t03 } from './takes/t03.js';

const num = k => +((location.href.match(new RegExp('[?&]' + k + '=(\\d+)')) || [])[1] || 0);
const w = num('w') || W, h = num('h') || H, guia = /[?&]guia/.test(location.href), semLegenda = /[?&]semlegenda/.test(location.href);
const cv = document.createElement('canvas'); cv.width = w; cv.height = h; document.body.style.margin = '0'; document.body.appendChild(cv); const ctx = cv.getContext('2d');
const ler = async u => (await fetch(u)).json();
const [voz, vozV1, roteiro, fichas] = await Promise.all([ler('narracao/palavras.json'), ler('narracao/palavras_v1.json'), ler('narracao/roteiro.json'), ler('fichas/planos.json')]);
await carregarFonte('Poppins', '/node_modules/@fontsource/poppins/files/poppins-latin-800-normal.woff2', 800);
const legenda = prepararLegenda(voz.palavras);
const deixa = lista => (frase, palavra, n = 0) => { const p = lista.filter(x => x.frase === frase && x.w.toLowerCase() === palavra)[n]; if (!p) throw new Error(`deixa não achada: frase ${frase}, "${palavra}"`); return p; };
const D = deixa(voz.palavras), DV1 = deixa(vozV1.palavras);

/* Os três primeiros planos foram desenhados no relógio da voz antiga. Aqui o tempo da voz nova é levado ao tempo antigo palavra por palavra:
   cada gesto continua preso à mesma palavra (início e fim de cada palavra são pontos de amarração). */
const ANTIGO = { t01: [0, 5.76], t02: [5.76, 12.6], t03: [12.6, 17.0] };
function relogioAntigo(F) {
  const [a0, a1] = ANTIGO[F.id], pts = [[F.de, a0]];
  for (const n of F.frases) { const nv = voz.palavras.filter(x => x.frase === n), an = vozV1.palavras.filter(x => x.frase === n);
    nv.forEach((p, i) => { if (an[i]) { pts.push([p.a, an[i].a]); pts.push([p.b, an[i].b]); } }); }
  pts.push([F.ate, a1]); pts.sort((p, q) => p[0] - q[0]);
  const ok = [pts[0]]; for (const p of pts.slice(1)) if (p[0] > ok[ok.length - 1][0] + 1e-4 && p[1] >= ok[ok.length - 1][1] && p[1] <= a1) ok.push(p);
  return t => { if (t <= ok[0][0]) return a0; for (let i = 1; i < ok.length; i++) if (t <= ok[i][0]) { const [x0, y0] = ok[i - 1], [x1, y1] = ok[i]; return y0 + (y1 - y0) * (t - x0) / (x1 - x0); } return a1 - 1e-3; };
}
const TAKES = {}; const porId = Object.fromEntries(fichas.takes.map(f => [f.id, f]));
for (const [id, fn] of [['t01', t01], ['t02', t02], ['t03', t03]]) { const rel = relogioAntigo(porId[id]); TAKES[id] = (c, t) => fn(c, rel(t), DV1); TAKES[id].rel = rel; }
let anterior = 't03';
for (const f of fichas.takes.slice(3)) {                              // planos novos: se o arquivo ainda não existe, fica o plano anterior parado no último quadro
  try { const m = await import(`./takes/${f.id}.js`); if (typeof m[f.id] !== 'function') throw new Error('sem função ' + f.id); TAKES[f.id] = (c, t) => m[f.id](c, t, D, f); anterior = f.id; }
  catch (e) { console.log('PLANO FALTANDO', f.id, String(e.message || e).slice(0, 120)); const ant = anterior, fa = porId[ant]; TAKES[f.id] = (c, t) => TAKES[ant](c, fa.ate - 1 / 60); }
}
const avisado = {};
function plano(c, t) {
  const f = fichas.takes.find(k => t >= k.de && t < k.ate) || fichas.takes[fichas.takes.length - 1];
  c.save(); c.beginPath(); c.rect(0, 0, W, H); c.clip();
  try { TAKES[f.id](c, t); } catch (e) { if (!avisado[f.id]) { avisado[f.id] = 1; console.error('ERRO NO PLANO ' + f.id + ' em t=' + t.toFixed(2) + ': ' + (e.stack || e)); } }
  c.restore(); return f;
}
const tituloEm = t => titulo(ctx, roteiro.titulo_topo, (SEGURA.x0 + SEGURA.x1) / 2, TITULO.y, TITULO.tamanho, t < porId.t01.ate ? 1 - suave(TAKES.t01.rel(t), TITULO.some - .25, TITULO.some) : 0);

window.frame = t => {
  ctx.setTransform(w / W, 0, 0, h / H, 0, 0); ctx.globalAlpha = 1; ctx.clearRect(0, 0, W, H);
  plano(ctx, t); tituloEm(t);
  if (!semLegenda) desenharLegendaPalavra(ctx, legenda, t, LEGENDA);
  const k = suave(t, fichas.duracao - fichas.laco, fichas.duracao - .02);          // laço: o fim derrete para o primeiro quadro
  if (k > 0) { ctx.save(); ctx.globalAlpha = k; plano(ctx, 0); ctx.globalAlpha = k; tituloEm(0); ctx.restore(); }
  if (guia) { ctx.save(); ctx.strokeStyle = 'rgba(0,255,255,.9)'; ctx.lineWidth = 3; ctx.setLineDash([14, 10]); ctx.beginPath();
    ctx.moveTo(SEGURA.x0, SEGURA.y0); ctx.lineTo(SEGURA.x1, SEGURA.y0); ctx.lineTo(SEGURA.x1, SEGURA.yMeio); ctx.lineTo(SEGURA.x1Baixo, SEGURA.yMeio); ctx.lineTo(SEGURA.x1Baixo, SEGURA.y1); ctx.lineTo(SEGURA.x0, SEGURA.y1); ctx.closePath(); ctx.stroke();
    ctx.strokeStyle = 'rgba(255,0,255,.9)'; ctx.beginPath(); ctx.moveTo(0, SEGURA.chaoMax); ctx.lineTo(W, SEGURA.chaoMax); ctx.stroke(); ctx.restore(); }
  return cv.toDataURL('image/jpeg', 0.92);
};
window.READY = true;

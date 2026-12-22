/* Página que filma o trecho: junta os takes, o título e a legenda. Expõe window.frame(t) e window.READY (contrato do núcleo). */
import { W, H, suave } from './motor2d.js';
import { carregarFonte } from '../../nucleo/legenda.js';
import { prepararLegenda, desenharLegendaPalavra } from './legenda_palavra.js';
import { LEGENDA, TITULO, SEGURA } from './estilo.js';
import { titulo } from './pecas/hud.js';
import { t01 } from './takes/t01.js'; import { t02, t02PorCima } from './takes/t02.js'; import { t03 } from './takes/t03.js';

const num = k => +((location.href.match(new RegExp('[?&]' + k + '=(\\d+)')) || [])[1] || 0);   // aceita ?guia?w=.. (o núcleo sempre acrescenta ?w=&h=)
const w = num('w') || W, h = num('h') || H, guia = /[?&]guia/.test(location.href);   // pagina=.../trecho.html?guia liga a moldura da área segura
const cv = document.createElement('canvas'); cv.width = w; cv.height = h; document.body.style.margin = '0'; document.body.appendChild(cv); const ctx = cv.getContext('2d');
const ler = async u => (await fetch(u)).json();
const [voz, roteiro, fichas] = await Promise.all([ler('narracao/palavras_v1.json'), ler('narracao/roteiro.json'), ler('fichas/cortes.json')]);
await carregarFonte('Poppins', '/node_modules/@fontsource/poppins/files/poppins-latin-800-normal.woff2', 800);
const legenda = prepararLegenda(voz.palavras.filter(p => p.a < (fichas.fimDaFala ?? 1e9)));
const D = (frase, palavra, n = 0) => { const p = voz.palavras.filter(x => x.frase === frase && x.w.toLowerCase() === palavra)[n]; if (!p) throw new Error(`deixa não achada: frase ${frase}, "${palavra}"`); return p; };
const TAKES = { t01: { desenhar: t01 }, t02: { desenhar: t02, porCima: t02PorCima }, t03: { desenhar: t03 } };

window.frame = t => {
  ctx.setTransform(w / W, 0, 0, h / H, 0, 0); ctx.clearRect(0, 0, W, H);
  const ficha = fichas.takes.find(k => t >= k.de && t < k.ate) || fichas.takes[fichas.takes.length - 1], take = TAKES[ficha.id];
  ctx.save(); ctx.beginPath(); ctx.rect(0, 0, W, H); ctx.clip(); take.desenhar(ctx, t, D); ctx.restore();
  titulo(ctx, roteiro.titulo_topo, (SEGURA.x0 + SEGURA.x1) / 2, TITULO.y, TITULO.tamanho, 1 - suave(t, TITULO.some - .25, TITULO.some));
  const leg = desenharLegendaPalavra(ctx, legenda, t, LEGENDA);
  if (take.porCima) take.porCima(ctx, t, D, leg);
  if (guia) { ctx.save(); ctx.strokeStyle = 'rgba(0,255,255,.9)'; ctx.lineWidth = 3; ctx.setLineDash([14, 10]); ctx.beginPath();
    ctx.moveTo(SEGURA.x0, SEGURA.y0); ctx.lineTo(SEGURA.x1, SEGURA.y0); ctx.lineTo(SEGURA.x1, SEGURA.yMeio); ctx.lineTo(SEGURA.x1Baixo, SEGURA.yMeio); ctx.lineTo(SEGURA.x1Baixo, SEGURA.y1); ctx.lineTo(SEGURA.x0, SEGURA.y1); ctx.closePath(); ctx.stroke();
    ctx.strokeStyle = 'rgba(255,0,255,.9)'; ctx.beginPath(); ctx.moveTo(0, SEGURA.chaoMax); ctx.lineTo(W, SEGURA.chaoMax); ctx.stroke(); ctx.restore(); }
  return cv.toDataURL('image/jpeg', 0.92);
};
window.READY = true;

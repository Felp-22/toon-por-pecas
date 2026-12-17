/* Vídeo do caso edicao-um-prompt, versão sobre a filmagem real (correção do Felipe: "copiar somente o estilo de edição, não refazer 3D").
   Base: a faixa do meio da filmagem original, já sem o texto em inglês (ferramentas/limpar.py grava saida/limpo/NNNNN.jpg).
   Por cima: só a edição em português, nos mesmos lugares e instantes do texto original (posições medidas em saida/limpo/caixas.json).
   Coordenadas dos textos: pixels da faixa do meio em 1080x608. window.frame(t) devolve o quadro em JPEG. */
import { clamp, back } from '../../../nucleo/core.js';
import { carregarFonte } from '../../../nucleo/legenda.js';
import * as G from '../graficos.js';
import { TELA, FONTES, PALETA as C } from '../estilo.js';

const Q = new URLSearchParams(location.search); const W = +(Q.get('w') || 1080), H = +(Q.get('h') || 1920); const k = W / TELA.W;
const BW = W, BH = Math.round(TELA.faixaH * k), BY = Math.round(TELA.faixaY * k), FPS = 25;
const out = document.createElement('canvas'); out.width = W; out.height = H; document.body.appendChild(out); const X = out.getContext('2d');
const banda = document.createElement('canvas'); banda.width = BW; banda.height = BH; const B = banda.getContext('2d');

const palavras = await (await fetch('../narracao/palavras.json')).json();
for (const f of FONTES) await carregarFonte(f.nome, f.url, f.peso);
/* palavras da frase "F06", da posição i até j (inclusive) */
const ws = (fr, i, j = i) => palavras.filter(p => p.frase === fr).slice(i, j + 1);

/* linha de palavras que aparecem uma a uma quando são faladas (nunca antes de "desde": o corte da filmagem onde ela mora) */
function linha(t, lista, x, y, tam, o = {}) {
  const desde = o.desde ?? 0, ate = o.ate ?? 1e9; if (t >= ate || !lista.length) return;
  const t0 = Math.max(lista[0].a, desde); if (t < t0 - 0.02) return;
  B.save(); B.font = `${o.peso || 500} ${tam * k}px Poppins`; B.textBaseline = 'middle'; B.textAlign = 'left';
  const esp = B.measureText(' ').width * (o.espaco ?? 1); const lw = lista.map(p => B.measureText(p.w).width);
  const tot = lw.reduce((a, c) => a + c, 0) + esp * (lista.length - 1);
  let px = (o.alinha === 'left' ? x : o.alinha === 'right' ? x - tot / k : x - tot / k / 2) * k;
  const dx = o.saida ? o.saida(t) : 0;
  if (o.sombra !== false) { B.shadowColor = o.corSombra || 'rgba(0,0,0,0.6)'; B.shadowBlur = tam * k * 0.3; B.shadowOffsetY = tam * k * 0.05; }
  lista.forEach((p, i) => {
    const u = clamp((t - Math.max(p.a, desde) + 0.02) / 0.1);
    if (u > 0) { B.globalAlpha = u * (o.alfa ?? 1); B.fillStyle = typeof o.cor === 'function' ? o.cor(t) : (o.cor || '#fff'); B.fillText(p.w, px + dx * k, y * k + (1 - u) * tam * k * 0.15); }
    px += lw[i] + esp;
  });
  B.restore();
}
/* palavra grande que entra com um salto, no instante em que é falada */
function grande(t, p, x, y, tam, o = {}) {
  const t0 = Math.max(p.a, o.desde ?? 0); if (t < t0 - 0.02 || t >= (o.ate ?? 1e9)) return;
  const u = clamp((t - t0 + 0.02) / 0.16), s = 0.8 + 0.2 * back(u);
  B.save(); B.translate((x + (o.saida ? o.saida(t) : 0)) * k, y * k); B.scale(s, s); B.globalAlpha = clamp(u * 2);
  B.font = `${o.peso || 600} ${tam * k}px Poppins`; B.textAlign = o.alinha || 'center'; B.textBaseline = 'middle';
  if (o.sombra !== false) { B.shadowColor = o.corSombra || 'rgba(0,0,0,0.5)'; B.shadowBlur = tam * k * 0.2; B.shadowOffsetY = tam * k * 0.04; }
  B.fillStyle = typeof o.cor === 'function' ? o.cor(t) : (o.cor || '#fff'); B.fillText(o.txt || p.w, 0, 0); B.restore();
}
/* texto empurrado para a esquerda na transição (como o original faz em 12,44 s) */
const sai = (t0, dur, dist) => t => t < t0 ? 0 : -dist * clamp((t - t0) / dur) ** 2;

/* ---------- a edição em português, plano a plano (instantes dos cortes medidos na filmagem) ---------- */
const VERMELHO = 15.32; /* o fundo fica vermelho: o texto escuro vira ciano e branco */
function camada(t) {
  // P01–P02: legenda palavra a palavra, espaçada, na altura do queixo
  linha(t, ws('F01', 0, 5), 540, 311, 34, { espaco: 2.2, ate: 1.32 });
  linha(t, ws('F01', 6, 11), 540, 312, 34, { espaco: 2.0, desde: 1.32, ate: 3.1 });
  // P03: "tem" pequeno em cima de "medo." grande, onde estava "afraid"
  linha(t, ws('F01', 12), 742, 262, 24, { ate: 4.3 });
  grande(t, ws('F01', 13)[0], 731, 311, 98, { ate: 4.3, peso: 600 });
  // P04: "E ele" pequeno; depois o neon amarelo no plano do quarto
  linha(t, ws('F02', 0, 1), 541, 309, 30, { espaco: 2.4, desde: 4.36, ate: 4.98 });
  if (t >= 5.0 && t < 6.3) { B.save(); B.scale(k, k); G.neon(B, 'NEM É', 541, 292, 178, 5.04, t); if (t >= 5.36) G.neon(B, 'EDITOR.', 581, 430, 150, 5.36, t); B.restore(); }
  // P05–P06: frase alinhada à esquerda, uma palavra de cada vez
  linha(t, ws('F03', 0, 6), 245, 405, 42, { alinha: 'left', desde: 6.36, ate: 8.5 });
  linha(t, ws('F04', 0, 4), 260, 471, 42, { alinha: 'left', desde: 8.56, ate: 10.58 });
  // P07–P08: o nome grande à esquerda, empurrado para fora no corte
  const fora = sai(12.4, 0.2, 700), sombraClara = 'rgba(0,0,0,0.3)';
  linha(t, ws('F05', 0, 3), 187, 258, 40, { alinha: 'left', desde: 10.62, ate: 12.62, saida: fora, corSombra: sombraClara, cor: t => t < 11.52 ? '#3a3a3c' : '#fff' }); /* cinza enquanto o fundo é branco */
  grande(t, ws('F05', 4)[0], 134, 324, 92, { alinha: 'left', ate: 12.62, saida: fora, corSombra: sombraClara });
  grande(t, ws('F05', 5)[0], 81, 390, 84, { alinha: 'left', ate: 12.62, saida: fora, corSombra: sombraClara });
  // P09: dentro da janela, legenda espaçada
  linha(t, ws('F06', 0, 4), 540, 300, 30, { espaco: 2.2, desde: 12.66, ate: 13.76 });
  // P10–P11: "o criador mais / temido / do mundo" à direita do rosto; escuro no branco, ciano e branco no vermelho
  const escuroOuBranco = t => t < VERMELHO ? '#1d1d1f' : '#fff', escuroOuCiano = t => t < VERMELHO ? '#1d1d1f' : '#5ee7e0';
  linha(t, ws('F06', 5, 7), 668, 279, 22, { alinha: 'left', desde: 13.8, ate: 15.9, cor: escuroOuBranco, sombra: false });
  grande(t, ws('F06', 8)[0], 645, 320, 60, { alinha: 'left', ate: 15.9, cor: escuroOuCiano, sombra: false, peso: 500 });
  linha(t, ws('F06', 9, 10), 697, 362, 22, { alinha: 'left', desde: VERMELHO, ate: 15.9, cor: '#fff', sombra: false });
  // P12: "é uma pasta" no quarto; depois "no [pasta] computador dele." em volta da pasta, e o nome dentro da pílula
  linha(t, ws('F06', 11, 13), 544, 400, 26, { espaco: 1.4, desde: 15.92, ate: 16.66 });
  linha(t, ws('F06', 14), 332, 301, 26, { desde: 16.68 });
  linha(t, ws('F06', 15, 16), 700, 302, 26, { alinha: 'left', desde: 16.68 });
  if (t >= 16.68) { B.save(); B.font = `500 ${15 * k}px Poppins`; B.fillStyle = '#fff'; B.textAlign = 'center'; B.textBaseline = 'middle'; B.globalAlpha = clamp((t - 16.68) / 0.12); B.fillText('Pocket Creative Director', 540 * k, 441 * k); B.restore(); }
}

/* ---------- quadro ---------- */
const cache = new Map();
async function imagem(i) {
  if (cache.has(i)) return cache.get(i);
  const im = new Image(); im.src = `../saida/limpo/${String(i).padStart(5, '0')}.jpg`; await im.decode();
  cache.set(i, im); if (cache.size > 8) cache.delete(cache.keys().next().value); return im;
}
window.frame = async (t) => {
  const i = Math.min(Math.round(t * FPS), 2299);
  B.drawImage(await imagem(i), 0, 0, BW, BH);
  camada(t);
  X.fillStyle = '#000'; X.fillRect(0, 0, W, H); X.drawImage(banda, 0, BY); G.faixas(X, W, H);
  return out.toDataURL('image/jpeg', 0.92);
};
window.READY = true;

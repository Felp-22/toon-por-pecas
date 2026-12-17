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
const ws = (fr, i, j = i) => { const f = palavras.filter(p => p.frase === fr); return i === undefined ? f : f.slice(i, j + 1); }; /* sem i: a frase inteira */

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
  if (o.larg) { const lw = B.measureText(o.txt || p.w).width; if (lw > o.larg * k) B.font = `${o.peso || 600} ${tam * k * o.larg * k / lw}px Poppins`; } /* palavra pt mais comprida que a en: encolhe até caber no mesmo espaço */
  if (o.sombra !== false) { B.shadowColor = o.corSombra || 'rgba(0,0,0,0.5)'; B.shadowBlur = tam * k * 0.2; B.shadowOffsetY = tam * k * 0.04; }
  B.fillStyle = typeof o.cor === 'function' ? o.cor(t) : (o.cor || '#fff'); B.fillText(o.txt || p.w, 0, 0); B.restore();
}
/* texto empurrado para a esquerda na transição (como o original faz em 12,44 s) */
const sai = (t0, dur, dist) => t => t < t0 ? 0 : -dist * clamp((t - t0) / dur) ** 2;
/* contador grande que corre de "de" até "ate" entre t0 e t1 (milhar com ponto, como se escreve em pt) */
function contador(t, t0, t1, de, ate, x, y, tam, o = {}) {
  if (t < t0 - 0.02 || t >= (o.fim ?? 1e9)) return;
  const u = clamp((t - t0) / (t1 - t0)), v = Math.round(de + (ate - de) * (1 - (1 - u) ** 3));
  B.save(); B.font = `${o.peso || 600} ${tam * k}px Poppins`; B.textAlign = 'center'; B.textBaseline = 'middle';
  B.globalAlpha = clamp((t - t0 + 0.02) / 0.12) * (o.alfa ?? 1);
  B.shadowColor = 'rgba(0,0,0,0.35)'; B.shadowBlur = tam * k * 0.12; B.fillStyle = o.cor || '#fff';
  B.fillText(v.toLocaleString('pt-BR'), x * k, y * k); B.restore();
}
/* textos das telas e interfaces (notas, balões, abas, registro de mudanças): ferramentas/interface.py achou onde o texto
   em inglês estava em cada quadro; aqui o português é escrito na mesma caixa, do mesmo tamanho e com a cor da letra original */
const UI = await (await fetch('interface.json')).json();
function interface_(t) {
  const i = Math.round(t * FPS);
  for (const it of UI) {
    const q = it.q[i]; if (!q) continue;
    const [x, y, w, hq] = q, h = it.h, fonte = it.fonte === 'serif' ? 'Georgia, "Times New Roman", serif' : 'Poppins';
    let tam = h * (it.escala ?? 0.78);
    B.save(); B.font = `${it.peso || 500} ${tam * k}px ${fonte}`;
    const lw = B.measureText(it.pt).width, max = Math.max(w, it.w) * 1.15 * k;
    if (lw > max) { tam *= max / lw; B.font = `${it.peso || 500} ${tam * k}px ${fonte}`; }
    B.fillStyle = it.cor; B.textBaseline = 'middle'; B.textAlign = it.alinha === 'center' ? 'center' : 'left';
    B.fillText(it.pt, (it.alinha === 'center' ? x + w / 2 : x) * k, (y + hq / 2) * k); B.restore();
  }
}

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
  linha(t, ws('F06', 14), 332, 301, 26, { desde: 16.68, ate: 17.76 });
  linha(t, ws('F06', 15, 16), 700, 302, 26, { alinha: 'left', desde: 16.68, ate: 17.76 });
  if (t >= 16.68 && t < 17.76) { B.save(); B.font = `500 ${15 * k}px Poppins`; B.fillStyle = '#fff'; B.textAlign = 'center'; B.textBaseline = 'middle'; B.globalAlpha = clamp((t - 16.68) / 0.12); B.fillText('Pocket Creative Director', 540 * k, 441 * k); B.restore(); }

  // P13–P14 (webcam): "Ela se chama" pequeno, "Pocket Creative / Director." grande à esquerda
  linha(t, ws('F07', 0, 2), 207, 388, 30, { alinha: 'left', desde: 17.8, ate: 20.32 });
  grande(t, ws('F07', 3)[0], 120, 449, 66, { alinha: 'left', txt: 'Pocket Creative', ate: 20.32 });
  grande(t, ws('F07', 5)[0], 121, 520, 66, { alinha: 'left', ate: 20.32 });
  // P15 (escritório): uma legenda de cada vez no meio
  linha(t, ws('F08', 0, 2), 530, 304, 36, { desde: 20.36, ate: 21.24 });
  linha(t, ws('F08', 3, 4), 530, 304, 36, { desde: 21.24, ate: 21.72 });
  linha(t, ws('F08', 5, 8), 530, 304, 36, { desde: 21.72, ate: 22.64 });
  // P16 (grade de miniaturas): cada tarefa no seu quadrado, "cada vídeo," grande no meio
  const g16 = { alinha: 'left', ate: 27.96 };
  linha(t, ws('F09', 0, 1), 539, 90, 34, { desde: 22.64, ate: 26.3 });
  linha(t, ws('F09', 2), 4, 172, 38, g16);
  linha(t, ws('F09', 3), 361, 170, 38, g16);
  linha(t, ws('F09', 4), 737, 172, 38, g16);
  linha(t, ws('F09', 5), 4, 387, 38, g16);
  linha(t, ws('F09', 6, 7), 712, 386, 36, g16); /* "e legenda" numa linha só: o "e" solto batia em "vídeo," */
  linha(t, ws('F09', 8), 536, 253, 32, { ate: 27.96 });
  grande(t, ws('F09', 9)[0], 537, 318, 84, { txt: 'cada vídeo,', larg: 660, ate: 27.96 });
  // P17 (escritório e colagem): "indústria" grande à direita, o resto pequeno embaixo
  const g17 = { alinha: 'left', ate: 31.36 };
  linha(t, ws('F09', 11, 12), 728, 256, 24, { ...g17, desde: 27.96 });
  grande(t, ws('F09', 13)[0], 708, 296, 60, { alinha: 'left', larg: 360, ate: 31.36 });
  linha(t, ws('F09', 14, 16), 722, 342, 24, g17);
  linha(t, ws('F09', 17, 18), 722, 372, 24, g17);
  linha(t, ws('F09', 19, 21), 722, 402, 24, g17);
  // P18–P19 (fundo branco do Claude, depois a biblioteca): legenda escura espaçada
  const escuro = { cor: '#1d1d1f', sombra: false };
  linha(t, ws('F10', 0, 4), 540, 155, 34, { ...escuro, espaco: 2.4, desde: 31.36, ate: 32.2 });
  /* 32,2 a 32,92: "Claude" e o ícone ficam da filmagem (nome próprio, igual em pt) */
  linha(t, ws('F10', 7, 10), 540, 312, 30, { espaco: 1.6, desde: 32.92, ate: 34.12 });
  // P20
  linha(t, ws('F11'), 534, 311, 30, { espaco: 1.5, desde: 34.12, ate: 35.8 });
  // P21 (painel): "quantidade, ou qualidade." como "quantity or quality,"
  linha(t, ws('F12', 0, 2), 540, 58, 32, { desde: 35.8, ate: 37.68 });
  grande(t, ws('F12', 3)[0], 104, 316, 76, { alinha: 'left', larg: 400, ate: 37.68 });
  linha(t, ws('F12', 4), 541, 320, 28, { ate: 37.68 });
  grande(t, ws('F12', 5)[0], 696, 316, 76, { alinha: 'left', larg: 370, ate: 37.68 });
  // P22 (fundo vermelho): "nunca" pequeno, "os dois." grande em ciano
  linha(t, ws('F13', 0), 793, 281, 24, { desde: 37.68, ate: 38.72 });
  grande(t, ws('F13', 1)[0], 729, 340, 84, { alinha: 'left', txt: 'os dois.', larg: 330, cor: '#4fd8d8', ate: 38.72 });
  // P23 (teclado)
  linha(t, ws('F14'), 539, 310, 32, { espaco: 1.6, desde: 38.72, ate: 39.84 });
  // P24 (notas do Felipe na tela): três colunas embaixo
  linha(t, ws('F15'), 225, 537, 32, { desde: 39.84, ate: 43.96 });
  linha(t, ws('F16'), 539, 535, 32, { ate: 43.96 });
  linha(t, ws('F17', 0, 1), 855, 536, 32, { ate: 43.96 });
  linha(t, ws('F17', 2, 7), 540, 583, 26, { ate: 43.96 });
  // P25 (biblioteca rolando): "e ela / lembrou / de tudo."
  linha(t, ws('F18', 0, 1), 531, 223, 32, { desde: 43.9, ate: 45.72 });
  grande(t, ws('F18', 2)[0], 537, 307, 86, { larg: 522, ate: 45.72 });
  linha(t, ws('F18', 3, 4), 531, 386, 32, { ate: 45.72 });
  // P26 (visor de câmera)
  linha(t, ws('F19', 0), 527, 321, 46, { desde: 45.72, ate: 46.26 });
  linha(t, ws('F19', 1, 4), 527, 321, 46, { desde: 46.26, ate: 47.68 });
  // P27 (fundo claro): legenda escura em cima, contador até 6.400, "seguidores." embaixo
  linha(t, ws('F20', 0, 2), 542, 127, 30, { ...escuro, espaco: 1.5, desde: 47.68, ate: 50.92 });
  contador(t, ws('F20', 3)[0].a, 50.0, 0, 6400, 519, 482, 140, { fim: 50.92, alfa: 0.92 });
  linha(t, ws('F20', 7), 539, 566, 32, { ate: 50.92 });
  // P28: "Em menos de um mês, / ele tinha / 10.000"
  linha(t, ws('F21', 0, 4), 537, 218, 40, { desde: 50.92, ate: 53.28 });
  linha(t, ws('F21', 5, 6), 540, 306, 30, { ate: 53.28 });
  contador(t, ws('F21', 7)[0].a, 52.6, 6400, 10000, 538, 404, 170, { fim: 53.28 });
  // P29 (tela do After Effects): legenda preta embaixo, depois "nem uma vez." grande
  const preto = { cor: '#111', sombra: false };
  linha(t, ws('F22', 0, 3), 540, 563, 28, { ...preto, desde: 53.28, ate: 53.58 });
  linha(t, ws('F22', 4, 7), 540, 563, 28, { ...preto, desde: 53.58, ate: 54.41 });
  linha(t, ws('F22', 8, 9), 540, 563, 28, { ...preto, desde: 54.41, ate: 54.88 });
  grande(t, ws('F22', 8)[0], 531, 318, 84, { txt: 'nem uma vez.', larg: 470, desde: 54.88, ate: 55.56 });
  // P30 (chifres): legenda espaçada, depois "ter / medo / dele?" à direita do rosto
  linha(t, ws('F23', 0, 2), 556, 311, 30, { espaco: 1.6, desde: 55.56, ate: 56.02 });
  linha(t, ws('F23', 3, 4), 556, 311, 30, { espaco: 1.6, desde: 56.02, ate: 56.66 });
  linha(t, ws('F23', 5), 788, 267, 28, { desde: 56.66, ate: 57.64 });
  grande(t, ws('F23', 6)[0], 662, 311, 80, { alinha: 'left', larg: 240, desde: 56.66, ate: 57.64 });
  linha(t, ws('F23', 7), 801, 368, 32, { ate: 57.64 });
  // P31 (balões): legenda embaixo
  linha(t, ws('F24'), 541, 564, 30, { desde: 57.64, ate: 59.13 });
  linha(t, ws('F25'), 541, 564, 30, { desde: 59.13, ate: 60.52 });
  // P32: legenda em cima, depois o nome de cada programa embaixo do ícone
  linha(t, ws('F26', 0, 5), 540, 126, 32, { espaco: 1.3, desde: 60.52, ate: 62.56 });
  linha(t, ws('F26', 6, 8), 157, 445, 30, { desde: 62.56, ate: 65.36 });
  linha(t, ws('F26', 9, 11), 532, 445, 30, { ate: 65.36 });
  linha(t, ws('F26', 12, 14), 906, 445, 30, { ate: 65.36 });
  // P33 (vídeo do investidor): legenda em cima, "quadro a quadro" embaixo, "de novo." grande em cima
  linha(t, ws('F27', 0, 1), 540, 69, 32, { desde: 65.36, ate: 66.2 });
  linha(t, ws('F27', 2, 5), 540, 69, 32, { desde: 66.2, ate: 67.33 });
  linha(t, ws('F27', 6, 8), 540, 67, 32, { desde: 67.33, ate: 69.3 });
  linha(t, ws('F27', 9), 225, 537, 44, { ate: 69.44 });
  linha(t, ws('F27', 10), 540, 537, 30, { ate: 69.44 });
  linha(t, ws('F27', 11), 855, 537, 44, { ate: 69.44 });
  linha(t, ws('F27', 12, 13), 540, 556, 32, { desde: 69.3, ate: 70.72 });
  grande(t, ws('F27', 14)[0], 532, 56, 84, { txt: 'de novo.', larg: 420, ate: 70.72 });
  // P34 (webcam)
  linha(t, ws('F28'), 540, 561, 30, { desde: 70.6, ate: 72.0 });
  linha(t, ws('F29'), 540, 561, 30, { desde: 72.0, ate: 72.78 });
  // P35: "É um / departamento / criativo inteiro," à direita; legenda embaixo
  linha(t, ws('F30', 0, 1), 700, 256, 26, { ...escuro, alinha: 'left', desde: 72.78, ate: 77.36 }); /* fundo branco: texto escuro, como no original */
  const claroAtras = { cor: '#1d1d1f', corSombra: 'rgba(255,255,255,0.95)' }; /* brilho branco: a palavra passa sobre a porta escura da webcam */
  grande(t, ws('F30', 2)[0], 697, 296, 56, { ...claroAtras, alinha: 'left', larg: 362, ate: 77.36 });
  grande(t, ws('F30', 3)[0], 697, 355, 56, { ...claroAtras, alinha: 'left', txt: 'criativo inteiro,', larg: 362, ate: 77.36 });
  linha(t, ws('F30', 5, 9), 531, 535, 30, { ...escuro, desde: 74.55, ate: 75.83 });
  linha(t, ws('F30', 10, 12), 531, 535, 30, { ...escuro, desde: 75.83, ate: 77.36 });
  // P36 (registro de mudanças)
  linha(t, ws('F31', 0, 2), 540, 243, 32, { desde: 77.2, ate: 79.04 });
  grande(t, ws('F31', 3)[0], 540, 323, 64, { txt: 'ela tá em beta.', larg: 520, ate: 79.04 });
  // P37 (escuro, notificação): uma legenda de cada vez no meio
  linha(t, ws('F32', 0, 2), 540, 305, 30, { desde: 79.04, ate: 79.78 });
  linha(t, ws('F32', 3, 4), 540, 305, 30, { desde: 79.78, ate: 80.2 });
  linha(t, ws('F32', 5, 6), 540, 305, 30, { desde: 80.2, ate: 81.01 });
  linha(t, ws('F32', 7, 10), 540, 305, 30, { desde: 81.01, ate: 82.44 });
  // P38 (colagem, depois vermelho): "com o / fim de semana / dele."
  linha(t, ws('F33', 0, 3), 540, 284, 32, { espaco: 1.6, desde: 82.44, ate: 83.28 });
  linha(t, ws('F33', 4, 7), 540, 284, 32, { espaco: 1.6, desde: 83.28, ate: 84.8 });
  linha(t, ws('F33', 8, 9), 541, 237, 30, { desde: 84.8, ate: 85.56 });
  grande(t, ws('F33', 10)[0], 538, 308, 90, { txt: 'fim de semana', larg: 560, desde: 84.8, ate: 85.56 });
  linha(t, ws('F33', 13), 538, 372, 30, { desde: 84.8, ate: 85.56 });
  // P39–P41: legenda embaixo; a contagem 3, 2 é a da filmagem (números)
  linha(t, ws('F34'), 535, 563, 32, { desde: 85.56, ate: 86.88 });
  linha(t, ws('F35'), 538, 562, 32, { desde: 86.88, ate: 88.0 });
  linha(t, ws('F36', 0, 4), 538, 562, 32, { desde: 88.0, ate: 89.1 });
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
  interface_(t); camada(t);
  X.fillStyle = '#000'; X.fillRect(0, 0, W, H); X.drawImage(banda, 0, BY); G.faixas(X, W, H);
  return out.toDataURL('image/jpeg', 0.92);
};
window.READY = true;

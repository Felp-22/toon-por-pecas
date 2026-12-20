/* Trecho v2 (planos 1 a 20, 0,00 a 15,75 s). Mesma linha de tempo da v1 (takes/trecho_planos.js, lida também pela mixagem),
   desenho novo (pecas_v2.js): close grande, traço grosso, sombra em blocos, chuva e bokeh, legenda em CAIXA ALTA e plaquinha
   preta com borda dourada. Entradas: só arquivos deste caso, a fonte Poppins do node_modules e fontes do sistema. */
import * as P from '../pecas_v2.js';
import { blocosDeLegenda, carregarFonte } from '../../../nucleo/legenda.js';
import { PLANOS, DUR } from './trecho_planos.js';

const q = new URLSearchParams(location.search); const w = +q.get('w') || 1080, h = +q.get('h') || 1920, B = w / 1080;
const tela = Object.assign(document.createElement('canvas'), { width: w, height: h }); document.body.appendChild(tela);
const ctx = tela.getContext('2d');
const novo = () => Object.assign(document.createElement('canvas'), { width: w, height: h });
const A = novo(), Bc = novo();
const ZOOM_MAX = 1.1, CHAO = 1340;

/* ---------- tempo e câmera ---------- */
const cl = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const suave = x => { x = cl(x); return x * x * (3 - 2 * x); };
const sai = x => 1 - Math.pow(1 - cl(x), 3);
const pop = (tl, t0, d = 0.16) => { const x = (tl - t0) / d; if (x < 0) return 0; if (x >= 1) return 1; return 0.55 + 0.6 * Math.sin(x * Math.PI * 0.72); };
function camera(c, k, ax = 540, ay = CHAO) { k = Math.min(k, ZOOM_MAX); c.translate(ax, ay); c.scale(k, k); c.translate(-ax, -ay); }
const respira = (c, tl, d, alvo = 1.05, ay = CHAO) => camera(c, 1 + (alvo - 1) * suave(tl / d), 540, ay);
function treme(c, tl, t0, amp = 14, d = 0.22) { const x = tl - t0; if (x < 0 || x > d) return; const f = amp * (1 - x / d); c.translate(Math.sin(x * 90) * f, Math.cos(x * 70) * f * 0.6); }
function clarao(c, tl, t0, forca = 0.6, d = 0.18) { const x = tl - t0; if (x < 0 || x > d) return; c.save(); c.fillStyle = `rgba(255,255,255,${forca * (1 - x / d)})`; c.fillRect(0, 0, 1080, 1920); c.restore(); }
function brilhos(c, tl, t0, pts, cor = '#fff2c0') {
  const x = tl - t0; if (x < 0 || x > 0.6) return; c.save();
  for (const [px, py, s] of pts) { const k = Math.sin(cl(x / 0.6) * Math.PI) * s; c.save(); c.translate(px, py); c.rotate(x * 2); c.fillStyle = cor; c.beginPath(); for (let i = 0; i < 8; i++) { const r = i % 2 ? 7 * k : 36 * k, a = i * Math.PI / 4; c.lineTo(Math.cos(a) * r, Math.sin(a) * r); } c.fill(); c.restore(); }
  c.restore();
}
const put = (c, x, y, s, f) => { c.save(); c.translate(x, y); c.scale(s, s); f(c); c.restore(); };
const dur = i => PLANOS[i + 1] ? PLANOS[i + 1].ini - PLANOS[i].ini : DUR - PLANOS[i].ini;
const L = (i, T) => T - PLANOS[i].ini;

/* roda de seis com anel fino ligando os medalhões */
function roda(c, cx, cy, R, r, giro, vis = () => 1) {
  c.save(); c.beginPath(); c.arc(cx, cy, R, 0, 7); c.lineWidth = 4; c.strokeStyle = 'rgba(190,170,255,0.45)'; c.stroke(); c.restore();
  for (let k = 0; k < 6; k++) { const s = vis(k); if (s <= 0) continue; const a = giro + k * Math.PI / 3 - Math.PI / 2; c.save(); c.translate(cx + Math.cos(a) * R, cy + Math.sin(a) * R); c.scale(s, s); P.medalhao(c, 0, 0, r, P.SEIS[k]); c.restore(); }
}
/* código nas costas do Fukasaku: números em letra de mão escura, surgem um a um com a fala */
const NUMEROS = [['9', -250, -110, 120, 0.00], ['31', -40, -110, 96, 0.12], ['8', 190, -110, 96, 0.24], ['106', -230, 60, 96, 0.40], ['7', -60, 60, 96, 0.52], ['207', 120, 60, 96, 0.62], ['15', 290, 60, 90, 0.72]];
function codigo(c, prog) {
  c.save(); c.fillStyle = '#1c1a12'; c.textAlign = 'center'; c.textBaseline = 'middle';
  for (const [t, x, y, fs, t0] of NUMEROS) { const a = cl((prog - t0) / 0.1); if (a <= 0) continue; c.globalAlpha = a; c.font = `700 ${fs}px Georgia, "Times New Roman", serif`; c.save(); c.translate(x, y); if (t === '9') c.rotate(-0.12); c.scale(0.9 + 0.1 * a, 0.9 + 0.1 * a); c.fillText(t, 0, 0); c.restore(); }
  c.restore();
}
/* faixa com os olhos de um corpo (plano 20) */
function faixaOlhos(c, y, alt, tipo, dx) {
  c.save(); c.translate(dx, 0);
  c.beginPath(); c.rect(70, y, 955, alt); c.save(); c.clip();
  c.fillStyle = '#f5871e'; c.fillRect(70, y, 955, alt);
  put(c, 548, y + alt * 0.5 + 40, 2.3, k => P.pain(k, tipo, { expr: 'serio' }));
  c.restore();
  c.beginPath(); c.rect(70, y, 955, alt); c.lineWidth = 8; c.strokeStyle = P.K; c.stroke();
  c.restore();
}

/* ---------- desenho de cada plano: (c, tempo local, tempo global) ---------- */
const D = {
  // 1 · "O Jiraiya viu": Jiraiya no modo sábio, sapos nos ombros, cidade com chuva
  1: (c, tl, T) => { P.fundo(c, 'noite', T); c.save(); respira(c, tl, dur(0), 1.04);
    put(c, 190, 1010, 0.95, k => P.sapoOmbro(k, false, { corpo: true })); put(c, 880, 1010, 0.95, k => P.sapoOmbro(k, true, { corpo: true }));
    put(c, 540, 770, 1.12, k => P.jiraiya(k, { sabio: true })); c.restore(); clarao(c, tl, 0, 0.7, 0.2); },
  // 2 · "seis rostos": seis medalhões em 2 colunas de 3
  2: (c, tl, T) => { P.fundo(c, 'inimigo', T); c.save(); treme(c, tl, 0.02, 10);
    [[310, 500], [760, 500], [310, 760], [760, 760], [310, 1020], [760, 1020]].forEach(([x, y], k) => { const s = pop(tl, 0.03 * k); if (s > 0) { c.save(); c.translate(x, y + Math.sin(T * 2.4 + k) * 5); c.scale(s, s); P.medalhao(c, 0, 0, 125, P.SEIS[k]); c.restore(); } }); c.restore(); },
  // 3 · "do Pain": os seis amontoados, Deva na frente
  3: (c, tl, T) => { P.fundo(c, 'inimigo', T); c.save(); camera(c, 1.08 - 0.08 * sai(tl / 0.18), 540, 900); treme(c, tl, 0.03, 8, 0.15);
    for (const [k, x, y, s] of [[1, 190, 520, 0.62], [4, 540, 430, 0.62], [3, 890, 520, 0.62], [2, 210, 820, 0.7], [5, 870, 820, 0.7]]) put(c, x, y, s, g => P.painBusto(g, P.SEIS[k], { nuvem: false }));
    put(c, 540, 860, 0.95, g => P.painBusto(g, 'deva', { nx: 260, ny: 520, ns: 1.3 })); c.restore(); },
  // 4 · "a mensagem final": costas do Fukasaku; os números aparecem enquanto a frase fala do código
  4: (c, tl, T) => { P.fundo(c, 'noite', T, { chuva: 0.8 }); c.save(); respira(c, tl, dur(3), 1.04, 900); put(c, 540, 790, 1.08, k => { P.costasSapo(k); codigo(k, (tl - 0.05) / 1.1); }); c.restore(); },
  // 5 · "o verdadeiro não estava ali": roda dos seis com o "?" no centro; em "ali" o disco cai e o "?" fica amarelo
  5: (c, tl, T) => { P.fundo(c, 'inimigo', T); c.save(); treme(c, tl, 0.88, 16, 0.28);
    roda(c, 540, 740, 300, 108, -0.2 + tl * 0.45, k => pop(tl, k * 0.06));
    const ali = 4.53 - PLANOS[4].ini, x = tl - ali;
    const r = 120 * sai(tl / 0.3) * (1 + 0.15 * Math.max(0, 1 - Math.abs(x) / 0.15));
    if (r > 1) P.discoPergunta(c, 540, 740, r, x > 0 ? '#ffd84a' : '#ffffff', x < 0.12);
    if (x > 0 && x < 0.4) { c.beginPath(); c.arc(540, 740, 120 + x * 900, 0, 7); c.lineWidth = 16 * (1 - x / 0.4); c.strokeStyle = '#ffd84a'; c.stroke(); }
    c.restore(); brilhos(c, tl, 0.6, [[660, 620, 1.2], [430, 880, 0.8]]); clarao(c, tl, ali, 0.4, 0.16); },
  // 6 · "O primeiro rosto": Pain Deva em close grande, desce 40 px
  6: (c, tl, T) => { P.fundo(c, 'noite', T); c.save(); put(c, 540, 600 + 40 * sai(tl / 0.35), 1.72, k => P.painBusto(k, 'deva', { nx: 200, ny: 470, ns: 1.25 })); c.restore(); },
  // 7 · "que confunde ele": Jiraiya surpreso em close, Fukasaku no ombro
  7: (c, tl, T) => { P.fundo(c, 'noite', T); c.save(); respira(c, tl, dur(6), 1.03);
    put(c, 150, 1060, 0.9, k => P.sapoOmbro(k, false, { corpo: true })); put(c, 560, 690, 1.5, k => P.jiraiya(k, { sabio: true, expr: 'surpreso' })); c.restore(); },
  // 8 · "é o do": Pain Deva de frente (mesma posição do Yahiko que a cortina revela)
  8: (c, tl, T) => { P.fundo(c, 'inimigo', T); c.save(); put(c, 540, 690, 1.55, k => P.painBusto(k, 'deva', { nx: 220, ny: 500, ns: 1.25 })); c.restore(); },
  // 9 · "Yahiko": a cortina revela o rosto de antes, sem piercings
  9: (c, tl, T) => { P.fundo(c, 'ouro', T); c.save(); put(c, 540, 690, 1.55, k => P.yahikoBusto(k, { expr: 'serio' })); c.restore(); brilhos(c, tl, 0.5, [[260, 520, 1.1], [830, 600, 1.3], [800, 980, 0.8]]); },
  // 10 · "um menino que ele treinou": Yahiko garoto de casaco, fundo marrom quadriculado
  10: (c, tl, T) => { P.fundo(c, 'marrom', T); c.save(); respira(c, tl, dur(9), 1.06); put(c, 540, 700, 1.55, k => P.yahikoBusto(k, { expr: 'raiva' })); c.restore(); },
  // 11 · "na Vila da Chuva": Yahiko menor sobre a cidade, ícone da chuva em cima
  11: (c, tl, T) => { P.fundo(c, 'noite', T, { chuva: 1.4 }); c.save(); respira(c, tl, dur(10), 1.04);
    put(c, 540, 1000, 0.8, k => P.yahikoBusto(k, { expr: 'sorriso' })); const s = pop(tl, 0.04); if (s > 0) { c.save(); c.translate(540, 520); c.scale(s, s); P.iconeChuva(c, 0, 0, 150); c.restore(); } c.restore(); },
  // 12 · "Os olhos": um Rinnegan enorme, anéis finos girando em volta
  12: (c, tl, T) => { P.fundo(c, 'inimigo', T); c.save(); camera(c, 1 + 0.07 * suave(tl / dur(11)), 540, 760);
    c.save(); c.translate(540, 760); c.rotate(tl * 0.25); c.strokeStyle = 'rgba(200,185,255,0.45)'; c.lineWidth = 3; for (const r of [330, 380]) { c.beginPath(); c.arc(0, 0, r, 0, 7); c.stroke(); } for (let i = 0; i < 60; i++) { const a = i / 60 * 7; c.beginPath(); c.moveTo(Math.cos(a) * 380, Math.sin(a) * 380); c.lineTo(Math.cos(a) * 395, Math.sin(a) * 395); c.stroke(); } c.restore();
    P.rinneganGrande(c, 540, 760, 900, 300); c.restore(); },
  // 13 · "Nagato": Nagato de frente com o Rinnegan à frente do peito (os olhos são dele)
  13: (c, tl, T) => { P.fundo(c, 'noite', T); c.save(); respira(c, tl, dur(12), 1.04);
    put(c, 540, 680, 0.88, k => P.nagatoBusto(k)); const s = pop(tl, 0.05);
    c.save(); c.translate(540, 1060); c.scale(s, s); c.beginPath(); c.arc(0, 0, 230, 0, 7); c.lineWidth = 4; c.strokeStyle = 'rgba(200,185,255,0.6)'; c.stroke(); P.rinneganGrande(c, 0, 0, 380, 130); c.restore(); c.restore(); },
  // 14 · "outro aluno": Nagato em close, fundo marrom
  14: (c, tl, T) => { P.fundo(c, 'marrom', T); c.save(); respira(c, tl, dur(13), 1.04); put(c, 540, 680, 1.6, k => P.nagatoBusto(k)); c.restore(); },
  // 15 · "dele": os dois alunos lado a lado
  15: (c, tl, T) => { P.fundo(c, 'marrom', T); c.save(); respira(c, tl, dur(14), 1.03);
    put(c, 310, 760, 0.95, k => P.yahikoBusto(k, { expr: 'serio' })); put(c, 770, 760, 0.95, k => P.nagatoBusto(k)); c.restore(); },
  // 16 · "E, de algum jeito": Jiraiya fora do modo sábio, com as duas marcas vermelhas fixas do rosto (não são lágrimas)
  16: (c, tl, T) => { P.fundo(c, 'ouro', T); c.save(); respira(c, tl, dur(15), 1.05); put(c, 540, 730, 1.28, k => P.jiraiya(k, { sabio: false, expr: 'sorriso' })); c.restore(); },
  // 17 · "cada um dos homens": pares de Rinnegan, duas fileiras por batida (e13, e14, e15)
  17: (c, tl, T) => { P.fundo(c, 'inimigo', T); const t = [0.0, 0.30, 0.45];
    for (let r = 0; r < 6; r++) { const s = pop(tl, t[r >> 1] + (r & 1) * 0.05); if (s <= 0) continue; const y = 330 + r * 146;
      for (const x of [300, 780]) { c.save(); c.translate(x, y); c.scale(s, s); P.rinneganGrande(c, 0, 0, 280, 96); c.restore(); } } },
  // 18 · "na frente dele": os seis medalhões em duas fileiras sobre a cidade, andando devagar
  18: (c, tl, T) => { P.fundo(c, 'noite', T); c.save(); const dx = -30 + 60 * suave(tl / dur(17));
    [[230, 580], [540, 580], [850, 580], [230, 960], [540, 960], [850, 960]].forEach(([x, y], k) => P.medalhao(c, x + dx * (y > 700 ? -1 : 1), y + Math.sin(T * 3 + k) * 5, 128, P.SEIS[k])); c.restore(); },
  // 19 · "esses": um Rinnegan enorme com uma falha de imagem
  19: (c, tl, T) => { P.fundo(c, 'inimigo', T); c.save(); camera(c, 1.1 - 0.1 * sai(tl / 0.2), 540, 760); P.rinneganGrande(c, 540, 760, 955, 420); c.restore();
    const x = tl; if (x < 0.18) { c.save(); c.globalAlpha = 0.7; c.fillStyle = '#f5871e'; c.fillRect(70, 700 + x * 300, 955, 22); c.fillStyle = '#ffffff'; c.fillRect(140, 760 - x * 200, 600, 8); c.restore(); } },
  // 20 · "mesmos olhos": três faixas, cada uma com os olhos de um corpo, entrando uma a uma (e17, e18, e19)
  20: (c, tl, T) => { P.fundo(c, 'inimigo', T);
    [[0.23, 300, 1, 'deva'], [0.45, 570, -1, 'animal'], [0.69, 840, 1, 'naraka']].forEach(([t0, y, lado, tipo]) => { const p = sai((tl - t0 + 0.12) / 0.12); if (p <= 0) return; faixaOlhos(c, y, 250, tipo, lado * (1 - p) * 1100); }); },
};

/* ---------- plaquinha do topo: etiqueta colorida sobre caixa preta com borda dourada ---------- */
const COR_TAB = { JIRAIYA: '#f2c12e', YAHIKO: '#f2c12e', PAIN: '#a68be8', NAGATO: '#a68be8' };
function tarja(c, tj, x) {
  if (x < 0) return; const s = x < 0.14 ? 0.7 + 0.3 * sai(x / 0.14) : 1;
  c.save(); c.translate(540, 307); c.scale(s, s); c.textAlign = 'center'; c.textBaseline = 'middle';
  c.font = '800 56px Poppins'; const wn = c.measureText(tj.nome).width; c.font = '800 24px Poppins'; const wl = c.measureText(tj.txt).width;
  const W = Math.max(wn + 64, wl + 70), H = 72;
  c.beginPath(); c.roundRect(-W / 2, -H / 2, W, H, 12); c.fillStyle = '#0e0c13'; c.fill(); c.lineWidth = 5; c.strokeStyle = '#d9a63a'; c.stroke();
  c.beginPath(); c.roundRect(-W / 2 + 7, -H / 2 + 7, W - 14, H - 14, 8); c.lineWidth = 1.5; c.strokeStyle = 'rgba(217,166,58,0.5)'; c.stroke();
  c.font = '800 56px Poppins'; c.fillStyle = '#ffffff'; c.fillText(tj.nome, 0, 5);
  const wt = wl + 28, ht = 30; c.beginPath(); c.roundRect(-wt / 2, -H / 2 - ht + 9, wt, ht, 6); c.fillStyle = COR_TAB[tj.nome] || '#f2c12e'; c.fill(); c.lineWidth = 3; c.strokeStyle = '#0e0c13'; c.stroke();
  c.font = '800 24px Poppins'; c.fillStyle = '#17121c'; c.fillText(tj.txt, 0, -H / 2 - ht / 2 + 10);
  c.restore();
}

/* ---------- legenda em CAIXA ALTA, palavra-chave colorida, cada palavra acende na sua hora ---------- */
let BLOCOS = [];
const AMARELO = '#ffc81e', VERMELHO = '#ff3d5a', CIANO = '#3fcaf2', ROXO = '#b996ff';
const COR_PALAVRA = { JIRAIYA: AMARELO, YAHIKO: AMARELO, SEIS: ROXO, NAGATO: ROXO, PAIN: VERMELHO, FINAL: VERMELHO, VERDADEIRO: VERMELHO, ALI: VERMELHO,
  MENSAGEM: CIANO, PRIMEIRO: CIANO, CONFUNDE: CIANO, MENINO: CIANO, TREINOU: CIANO, CHUVA: CIANO, OLHOS: CIANO, OUTRO: CIANO, JEITO: CIANO, CADA: CIANO, FRENTE: CIANO, ESSES: CIANO, MESMOS: CIANO };
function legenda(c, T) {
  const k = BLOCOS.find(b => T >= b.a - 0.02 && T < Math.min(b.next, b.b + 0.6)); if (!k) return;
  const x = T - k.a, s = x < 0.1 ? 0.88 + 0.12 * x / 0.1 : 1;
  c.save(); c.translate(478, 1440); c.scale(s, s); c.font = '800 80px Poppins'; c.textBaseline = 'middle';
  const pal = k.words.map(p => p.toUpperCase()), esp = c.measureText(' ').width, larg = pal.map(p => c.measureText(p).width), tot = larg.reduce((a, b) => a + b, 0) + esp * (pal.length - 1);
  if (tot > 780) c.scale(780 / tot, 780 / tot);
  let px = -tot / 2; c.lineJoin = 'round';
  pal.forEach((p, i) => { const a = cl((T - k.t[i] + 0.04) / 0.12) * 0.75 + 0.25 * (T >= k.t[i] - 0.04 ? 1 : 0.4);
    c.globalAlpha = a; c.lineWidth = 9; c.strokeStyle = '#0b0910'; c.strokeText(p, px, 0); c.shadowColor = 'rgba(0,0,0,0.7)'; c.shadowBlur = 14; c.shadowOffsetY = 5;
    c.fillStyle = T >= k.t[i] - 0.04 ? (COR_PALAVRA[p] || '#ffffff') : '#c8c8d0'; c.fillText(p, px, 0); c.shadowColor = 'transparent'; px += larg[i] + esp; });
  c.restore();
}

/* ---------- composição ---------- */
function pintar(i, T, alvo) {
  const c = alvo.getContext('2d'); c.setTransform(B, 0, 0, B, 0, 0); c.clearRect(0, 0, 1080, 1920);
  c.save(); D[PLANOS[i].n](c, L(i, T), T); c.restore();
  const tj = PLANOS[i].tarja; if (tj) tarja(c, tj, T - tj.ini);
}
function quadro(T) {
  let i = 0; while (i + 1 < PLANOS.length && T >= PLANOS[i + 1].ini) i++;
  const p = PLANOS[i], tr = p.entrada, x = T - p.ini;
  pintar(i, T, A); ctx.setTransform(1, 0, 0, 1, 0, 0);
  if (tr && i > 0 && x < tr.d) {
    const e = suave(x / tr.d); pintar(i - 1, T, Bc);
    if (tr.tipo === 'desliza') { const d = tr.lado || 1; ctx.drawImage(Bc, -d * w * e, 0); ctx.drawImage(A, d * w * (1 - e), 0); }
    else if (tr.tipo === 'fusao') { ctx.drawImage(Bc, 0, 0); ctx.globalAlpha = e; ctx.drawImage(A, 0, 0); ctx.globalAlpha = 1; }
    else if (tr.tipo === 'cortina') { ctx.drawImage(Bc, 0, 0); const y = h * e; ctx.save(); ctx.beginPath(); ctx.rect(0, 0, w, y); ctx.clip(); ctx.drawImage(A, 0, 0); ctx.restore(); ctx.save(); ctx.shadowColor = '#ffe9a8'; ctx.shadowBlur = 40 * B; ctx.fillStyle = '#fff3c4'; ctx.fillRect(0, y - 4 * B, w, 8 * B); ctx.restore(); }
  } else ctx.drawImage(A, 0, 0);
  ctx.setTransform(B, 0, 0, B, 0, 0); legenda(ctx, T);
}

/* ---------- início ---------- */
await carregarFonte('Poppins', '/node_modules/@fontsource/poppins/files/poppins-latin-800-normal.woff2', 800);
await carregarFonte('Poppins', '/node_modules/@fontsource/poppins/files/poppins-latin-ext-800-normal.woff2', 800);
await document.fonts.load('700 100px Georgia'); await document.fonts.load('900 100px "Yu Gothic"');
const pal = (await (await fetch('../narracao/palavras.json')).json()).filter(p => p.a < DUR);
BLOCOS = blocosDeLegenda(pal.map(p => `${p.w}|${p.a}|${p.b}`).join(';'), DUR, { maxChars: 16, maxPalavras: 3, ligacao: ['de', 'do', 'da', 'um', 'a', 'o', 'e', 'na', 'que', 'os'] });
let k = 0; for (const b of BLOCOS) { b.t = b.words.map(() => pal[k++].a); }
window.frame = T => { quadro(T); return tela.toDataURL('image/jpeg', 0.92); };
window.READY = true;

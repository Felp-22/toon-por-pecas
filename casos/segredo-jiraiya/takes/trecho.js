/* Trecho de abertura (planos 1 a 20, 0,00 a 15,75 s). Cada corte cai na palavra que o dispara (narracao/palavras.json);
   o instante de cada plano e o deslocamento dos efeitos estão em PLANOS e são lidos também pela mixagem (fichas/trecho.json). */
import { ESTILO as E } from '../estilo.js';
import * as P from '../pecas.js';
import { blocosDeLegenda, carregarFonte } from '../../../nucleo/legenda.js';
import { PLANOS, DUR } from './trecho_planos.js';

const q = new URLSearchParams(location.search); const w = +q.get('w') || 1080, h = +q.get('h') || 1920, B = w / 1080;
P.definirBase(B);
const tela = Object.assign(document.createElement('canvas'), { width: w, height: h }); document.body.appendChild(tela);
const ctx = tela.getContext('2d');
const novo = () => Object.assign(document.createElement('canvas'), { width: w, height: h });
const A = novo(), Bc = novo();

/* ---------- ajudas de tempo e câmera ---------- */
const cl = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const suave = x => { x = cl(x); return x * x * (3 - 2 * x); };
const sai = x => 1 - Math.pow(1 - cl(x), 3);
const pop = (tl, t0, d = 0.14) => { const x = (tl - t0) / d; if (x < 0) return 0; if (x >= 1) return 1; return 0.6 + 0.55 * Math.sin(x * Math.PI * 0.75); };
/* respira: zoom lento 1,00 -> k, ancorado nos pés (y 1340); nunca passa de ESTILO.zoomMax */
function camera(c, k, ax = 540, ay = E.chaoY) { k = Math.min(k, E.zoomMax); c.translate(ax, ay); c.scale(k, k); c.translate(-ax, -ay); }
const respira = (c, tl, dur, alvo = 1.06) => camera(c, 1 + (alvo - 1) * cl(tl / dur));
function treme(c, tl, t0, amp = 14, d = 0.22) { const x = tl - t0; if (x < 0 || x > d) return; const f = amp * (1 - x / d); c.translate(Math.sin(x * 90) * f, Math.cos(x * 70) * f * 0.6); }
function clarao(c, tl, t0, forca = 0.6, d = 0.18) { const x = tl - t0; if (x < 0 || x > d) return; c.save(); c.setTransform(B, 0, 0, B, 0, 0); c.fillStyle = `rgba(255,255,255,${forca * (1 - x / d)})`; c.fillRect(0, 0, 1080, 1920); c.restore(); }
function brilhos(c, tl, t0, pts, cor = '#fff6c8') {
  const x = tl - t0; if (x < 0 || x > 0.6) return; c.save();
  for (const [px, py, s] of pts) { const k = Math.sin(cl(x / 0.6) * Math.PI) * s; c.translate(px, py); c.rotate(x * 2); c.fillStyle = cor; c.beginPath(); for (let i = 0; i < 8; i++) { const r = i % 2 ? 7 * k : 34 * k, a = i * Math.PI / 4; c.lineTo(Math.cos(a) * r, Math.sin(a) * r); } c.fill(); c.rotate(-x * 2); c.translate(-px, -py); }
  c.restore();
}
/* fundos prontos */
const noite = (c, T, chuvaF = 1) => { P.fundo(c, 'noite'); P.cidade(c, T); P.chuva(c, T, chuvaF); };
const inimigo = (c, T) => { P.fundo(c, 'inimigo'); P.bokeh(c, T); };
const memoria = (c, T) => { P.fundo(c, 'memoria'); P.grade(c, T, 'rgba(255,255,255,0.13)'); };
const investiga = (c, T) => { P.fundo(c, 'investigacao'); P.grade(c, T, 'rgba(255,220,160,0.10)'); P.poeiraOuro(c, T); };
const dur = i => PLANOS[i + 1] ? PLANOS[i + 1].ini - PLANOS[i].ini : DUR - PLANOS[i].ini;
const L = (i, T) => T - PLANOS[i].ini; // tempo local

/* roda dos seis: n medalhões visíveis por tempo */
function roda(c, cx, cy, R, r, giro, vis = () => 1) {
  for (let k = 0; k < 6; k++) { const s = vis(k); if (s <= 0) continue; const a = giro + k * Math.PI / 3 - Math.PI / 2; c.save(); c.translate(cx + Math.cos(a) * R, cy + Math.sin(a) * R); c.scale(s, s); P.medalhao(c, 0, 0, r, P.SEIS[k]); c.restore(); }
}
const CODIGO = [['9 31 8', 700, 118], ['106 7 207 15', 880, 100]];
function codigo(c, prog, puxa = 0) {
  c.save(); c.fillStyle = '#16121a'; c.textAlign = 'center'; c.textBaseline = 'middle';
  CODIGO.forEach(([txt, y, fs], i) => {
    const p = cl(prog * 2 - i); if (p <= 0) return;
    c.save(); c.font = `700 ${fs}px "Segoe Print", "Ink Free", cursive`;
    const m = c.measureText(txt).width; const k = 1 - puxa;
    c.translate(540, 780 + (y - 780) * k); c.scale(k, k); c.globalAlpha = 1 - puxa * 0.6;
    c.save(); c.beginPath(); c.rect(-m / 2 - 20, -fs, (m + 40) * p, fs * 2); c.clip(); c.fillText(txt, 0, 0); c.restore();
    if (p < 1 && !puxa) { c.translate(-m / 2 - 20 + (m + 40) * p, fs * 0.1); c.rotate(-0.45); P.forma(c, () => { c.beginPath(); c.roundRect(-70, 250, 160, 260, 24); }, '#b8352f', () => c.rect(40, 240, 80, 300), '#8e2622'); P.forma(c, () => { c.beginPath(); c.roundRect(-72, 92, 160, 180, 60); }, E.pele.clara, () => c.rect(40, 80, 80, 220), E.pele.sombra); P.forma(c, () => { c.beginPath(); c.roundRect(-22, -6, 44, 150, 22); }, E.pele.clara, null, null); P.linha(c, [[-60, 150], [-20, 140]], 0.6); P.forma(c, () => { c.beginPath(); c.roundRect(-11, 0, 22, 26, 9); }, '#f7e3d3', null, null, 0.5); } // dedo do Jiraiya escrevendo
    c.restore();
  });
  c.restore();
}

/* ---------- desenho de cada plano: (c, tl, T) ---------- */
const D = {
  1: (c, tl, T) => { noite(c, T); c.save(); respira(c, tl, dur(0)); P.busto(c, 'jiraiya', 530, 760, 1.8, {}); P.sapo(c, 178, 1122, 0.85); P.sapo(c, 885, 1122, 0.85, { femea: true }); c.restore(); clarao(c, tl, 0, 0.7, 0.2); },
  2: (c, tl, T) => { inimigo(c, T); c.save(); treme(c, tl, 0.02, 10); roda(c, 540, 740, 290, 118, -0.25 + tl * 0.35); c.restore(); },
  3: (c, tl, T) => { P.fundo(c, 'inimigo'); P.bokeh(c, T, 'rgba(150,110,230,0.12)'); c.save(); camera(c, 1.06 - 0.06 * sai(tl / 0.14)); treme(c, tl, 0.03, 8, 0.15);
    for (const [k, x, y, s] of [[1, 230, 560, 0.95], [4, 540, 520, 0.95], [5, 850, 560, 0.95], [2, 260, 800, 1.25], [3, 820, 800, 1.25], [0, 540, 900, 1.55]]) P.busto(c, 'pain', x, y, s, { tipo: P.SEIS[k], expr: 'raiva' });
    c.restore(); },
  4: (c, tl, T) => { investiga(c, T); c.save(); respira(c, tl, dur(3), 1.04); P.costasSapo(c, 540, 900, 1.25); codigo(c, cl((tl - 0.05) / 1.1)); c.restore(); },
  5: (c, tl, T) => {
    const troca = suave((tl - 0.3) / 0.15);
    if (troca < 1) { c.save(); c.globalAlpha = 1; investiga(c, T); c.save(); camera(c, 1.04); P.costasSapo(c, 540, 900, 1.25); codigo(c, 1, sai(tl / 0.32)); c.restore(); c.restore(); }
    if (troca > 0) { c.save(); c.globalAlpha = troca; inimigo(c, T); c.restore(); }
    c.save(); treme(c, tl, 0.88, 18, 0.28);
    roda(c, 540, 780, 300, 112, tl * 0.6, k => pop(tl, k % 2 === 0 ? 0.16 : 0.35));
    const r = 170 * sai(tl / 0.3) * (1 + 0.12 * Math.max(0, 1 - Math.abs(tl - 0.9) / 0.15));
    if (r > 1) P.discoPergunta(c, 540, 780, r);
    for (const t0 of [0.9]) { const x = tl - t0; if (x > 0 && x < 0.4) { c.beginPath(); c.arc(540, 780, 170 + x * 900, 0, 7); c.lineWidth = 16 * (1 - x / 0.4); c.strokeStyle = E.cores.ouro; c.stroke(); } }
    c.restore();
    brilhos(c, tl, 0.6, [[660, 660, 1.3], [430, 900, 0.8]]);
    clarao(c, tl, 0.88, 0.45, 0.16);
  },
  6: (c, tl, T) => { inimigo(c, T); c.save(); P.busto(c, 'pain', 540, 700 + 60 * sai(tl / 0.3), 3.0, { tipo: 'deva' }); c.restore(); },
  7: (c, tl, T) => { noite(c, T); c.save(); respira(c, tl, dur(6), 1.04); P.busto(c, 'jiraiya', 540, 790, 2.0, { expr: 'surpreso' }); c.restore(); },
  8: (c, tl, T) => { inimigo(c, T); c.save(); camera(c, 1 + 0.08 * suave(tl / dur(7)), 540, 900); P.busto(c, 'pain', 540, 830, 2.3, { tipo: 'deva' }); c.restore(); },
  9: (c, tl, T) => { memoria(c, T); c.save(); respira(c, tl, dur(8)); P.busto(c, 'yahiko', 540, 830, 2.2, {}); c.restore(); brilhos(c, tl, 0.22, [[300, 520, 1.1], [800, 600, 1.4], [760, 980, 0.9], [270, 900, 0.8]]); },
  10: (c, tl, T) => { memoria(c, T); c.save(); respira(c, tl, dur(9)); P.busto(c, 'yahiko', 540, 860, 1.9, { casaco: true }); c.restore(); },
  11: (c, tl, T) => { noite(c, T, 1.4); c.save(); respira(c, tl, dur(10), 1.04); P.busto(c, 'yahiko', 400, 1010, 1.2, { casaco: true, expr: 'serio' }); const s = pop(tl, 0.06); if (s > 0) { c.save(); c.translate(780, 520); c.scale(s, s); P.iconeChuva(c, 0, 0, 1.25); c.restore(); } c.restore(); },
  12: (c, tl, T) => { inimigo(c, T); c.save(); camera(c, 1 + 0.08 * cl(tl / dur(11)), 540, 760); P.rinneganGrande(c, 540, 760, 1.5);
    const s = sai((tl - 0.7) / 0.2); if (s > 0) { c.save(); c.beginPath(); c.arc(540, 760, 100 * s, 0, 7); c.fillStyle = '#d8a660'; c.fill(); c.clip(); P.busto(c, 'nagato', 540, 790, 0.62, {}); c.restore(); c.beginPath(); c.arc(540, 760, 100 * s, 0, 7); c.lineWidth = 6; c.strokeStyle = '#2a1e47'; c.stroke(); }
    c.restore(); },
  13: (c, tl, T) => { memoria(c, T); c.save(); respira(c, tl, dur(12)); P.busto(c, 'nagato', 540, 830, 2.1, {}); c.restore(); },
  14: (c, tl, T) => { memoria(c, T); c.save(); respira(c, tl, dur(13), 1.04); P.busto(c, 'nagato', 540, 760, 3.0, {}); c.restore(); },
  15: (c, tl, T) => { memoria(c, T); c.save(); respira(c, tl, dur(14), 1.03); for (const [n, x, o] of [['yahiko', 320, { casaco: true }], ['nagato', 760, {}]]) { const s = 0.9 + 0.1 * pop(tl, 0); c.save(); c.translate(x, 1340); c.scale(s, s); c.translate(-x, -1340); P.busto(c, n, x, 900, 1.35, o); c.restore(); } c.restore(); },
  16: (c, tl, T) => { noite(c, T); c.save(); respira(c, tl, dur(15)); P.busto(c, 'jiraiya', 540, 800, 2.1, { sangue: cl(tl / 0.6) }); c.restore(); },
  17: (c, tl, T) => { inimigo(c, T); const linhas = [[0.0, 520], [0.30, 760], [0.45, 1000]];
    linhas.forEach(([t0, y], i) => { [300, 780].forEach((x, j) => { const s = pop(tl, t0); if (s <= 0) return; const k = P.SEIS[i * 2 + j]; c.save(); c.translate(x, y); c.scale(s, s); P.parDeOlhos(c, 0, 0, 1.25, PELE[k], CABELO[k]); c.restore(); }); }); },
  18: (c, tl, T) => { noite(c, T); c.save(); respira(c, tl, dur(17), 1.04); [[230, 640], [540, 640], [850, 640], [230, 940], [540, 940], [850, 940]].forEach(([x, y], k) => P.medalhao(c, x, y + Math.sin(T * 3 + k) * 6, 128, P.SEIS[k])); c.restore(); },
  19: (c, tl, T) => { inimigo(c, T); c.save(); camera(c, 1.1 - 0.1 * sai(tl / 0.2), 540, 780); P.rinneganGrande(c, 540, 780, 1.75, { pupila: 26 }); c.restore(); },
  20: (c, tl, T) => { P.fundo(c, 'inimigo'); c.save(); c.fillStyle = 'rgba(0,0,0,0.25)'; c.fillRect(0, 0, 1080, 1920); c.restore();
    [[0.23, 470, 1], [0.45, 760, -1], [0.69, 1030, 1]].forEach(([t0, y, lado], i) => { const p = sai((tl - t0 + 0.12) / 0.12); if (p <= 0) return; const k = ['deva', 'animal', 'humano'][i];
      c.save(); c.translate(lado * (1 - p) * 1100, 0); c.beginPath(); c.rect(60, y - 120, 960, 240); c.fillStyle = '#120e1c'; c.fill(); c.clip(); P.parDeOlhos(c, 540, y + 10, 2.6, PELE[k], CABELO[k]); c.restore();
      c.save(); c.translate(lado * (1 - p) * 1100, 0); c.beginPath(); c.rect(60, y - 120, 960, 240); c.lineWidth = 7; c.strokeStyle = E.cores.lilas; c.stroke(); c.restore(); }); },
};
const PELE = { deva: '#efc6a2', asura: '#e2b48e', humano: '#f0cfb0', animal: '#f3d0b4', preta: '#e8c4a2', naraka: '#e6bf9b' };
const CABELO = { deva: '#f07d2c', asura: '#b5673a', humano: '#3a2a28', animal: '#f07d2c', preta: null, naraka: null };

/* ---------- tarja do topo ---------- */
function tarja(c, tj, x) {
  if (x < 0) return; const s = x < 0.12 ? 0.8 + 0.2 * sai(x / 0.12) : 1;
  c.save(); c.translate(540, E.tarja.y); c.scale(s, s); c.font = `800 ${E.tarja.fonte}px Poppins`; c.textBaseline = 'middle';
  const a = tj.txt + ' · ', b = tj.nome; const wa = c.measureText(a).width, wb = c.measureText(b).width, W = wa + wb + 64, H = E.tarja.altura;
  c.beginPath(); c.roundRect(-W / 2, -H / 2, W, H, H / 2); c.fillStyle = 'rgba(10,8,16,0.72)'; c.fill(); c.lineWidth = 4; c.strokeStyle = E.cores.ouro; c.stroke();
  c.textAlign = 'left'; c.fillStyle = '#ffffff'; c.fillText(a, -W / 2 + 32, 2); c.fillStyle = E.cores.ouro; c.fillText(b, -W / 2 + 32 + wa, 2);
  c.restore();
}

/* ---------- legenda palavra por palavra ---------- */
let BLOCOS = [];
const COR_PALAVRA = { jiraiya: 'ouro', pain: 'vermelho', yahiko: 'ouro', nagato: 'ouro', seis: 'lilas', olhos: 'lilas', mesmos: 'lilas', verdadeiro: 'vermelho', rostos: 'lilas', chuva: 'ciano' };
function legenda(c, T) {
  const k = BLOCOS.find(b => T >= b.a - 0.02 && T < Math.min(b.next, b.b + 0.6)); if (!k) return;
  const L = E.legenda, x = T - k.a, s = x < 0.1 ? 0.85 + 0.15 * x / 0.1 : 1;
  c.save(); c.translate(L.x, L.y); c.scale(s, s); c.font = `${L.peso} ${L.tamanho}px ${L.fonte}`; c.textBaseline = 'middle';
  const pal = k.text.split(' '), esp = c.measureText(' ').width, larg = pal.map(p => c.measureText(p).width), tot = larg.reduce((a, b) => a + b, 0) + esp * (pal.length - 1);
  if (tot > L.largura) c.scale(L.largura / tot, L.largura / tot);
  let px = -tot / 2; c.lineJoin = 'round';
  pal.forEach((p, i) => { const cor = E.cores[COR_PALAVRA[p.toLowerCase()]] || L.cor; c.lineWidth = 12; c.strokeStyle = '#0b0910'; c.strokeText(p, px, 0); c.shadowColor = L.sombra; c.shadowBlur = 14; c.shadowOffsetY = 5; c.fillStyle = cor; c.fillText(p, px, 0); c.shadowColor = 'transparent'; px += larg[i] + esp; });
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
    else if (tr.tipo === 'cortina') { ctx.drawImage(Bc, 0, 0); const y = h * e; ctx.save(); ctx.beginPath(); ctx.rect(0, 0, w, y); ctx.clip(); ctx.drawImage(A, 0, 0); ctx.restore(); ctx.save(); ctx.shadowColor = '#ffe9a8'; ctx.shadowBlur = 30 * B; ctx.fillStyle = '#fff3c4'; ctx.fillRect(0, y - 5 * B, w, 10 * B); ctx.restore(); }
  } else ctx.drawImage(A, 0, 0);
  ctx.setTransform(B, 0, 0, B, 0, 0); legenda(ctx, T);
}

/* ---------- início ---------- */
await carregarFonte('Poppins', '/node_modules/@fontsource/poppins/files/poppins-latin-800-normal.woff2', 800);
await carregarFonte('Poppins', '/node_modules/@fontsource/poppins/files/poppins-latin-ext-800-normal.woff2', 800);
await document.fonts.load('700 100px "Segoe Print"'); await document.fonts.load('900 40px "Yu Gothic"');
const pal = await (await fetch('../narracao/palavras.json')).json();
BLOCOS = blocosDeLegenda(pal.filter(p => p.a < DUR).map(p => `${p.w}|${p.a}|${p.b}`).join(';'), DUR, { ...E.legenda, ligacao: ['de', 'do', 'da', 'um', 'a', 'o', 'e', 'na', 'que', 'os'] });
window.frame = T => { quadro(T); return tela.toDataURL('image/jpeg', 0.92); };
window.READY = true;

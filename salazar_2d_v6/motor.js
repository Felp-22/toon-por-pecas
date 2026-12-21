'use strict';
// Motor de desenho e montagem — tudo desenhado em código, nada de imagem externa.
const W = 1080, H = 1920, FPS = 30;
const OL = '#2A1C17';            // cor do contorno
const LARANJA = '#FF5A2E', OURO = '#F2B33D', ESCURO = '#1E1410';
let ctx;                          // definido no index.html
// ---------- ÁREA SEGURA (regra fixa do Felipe, 18/12; Shared\regras\AREA_SEGURA.md) ----------
// O app cobre topo 250, base 420, esquerda 70, direita 55; de y=1110 para baixo a direita livre começa em 887 (botões).
const AREA = { topo: 250, base: 420, esq: 70, dir: 55, dirBaixo: 193, yBotoes: 1110 };
// PALCO: encaixa a cena inteira (depois da câmera) na área segura. x' = cx + s*(x-540); y' = yDest + s*(y-yOrig).
// Pés a y≈1440 na cena viram y≈1311 na tela (limite 1340). Desenhe as cenas como antes; o palco faz o resto.
const PALCO = { s: .91, cx: 505, yOrig: 362, yDest: 330 };
const LEG = { x: (AREA.esq + W - AREA.dirBaixo) / 2, y: 1440, larg: 780, size: 88 }; // legenda: centro x≈478, y 1440
const TARJA_Y = 280;               // tarja do topo numa linha só
const ZOOM_MAX = 1.1;              // zoom total da câmera nunca passa disso
function palco() { ctx.translate(PALCO.cx, PALCO.yDest); ctx.scale(PALCO.s, PALCO.s); ctx.translate(-540, -PALCO.yOrig); }

// ---------- matemática ----------
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const lerp = (a, b, t) => a + (b - a) * t;
const seg = (t, a, b) => clamp((t - a) / (b - a));
const eOut = t => 1 - Math.pow(1 - t, 3);
const eIn = t => t * t * t;
const eInOut = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
const eQuart = t => 1 - Math.pow(1 - t, 4);
const eBack = t => { if (t <= 0) return 0; if (t >= 1) return 1; const c1 = 1.9, c3 = c1 + 1; return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2); };
const ruido = x => Math.sin(x * 1.7) * .5 + Math.sin(x * 3.1 + 1.3) * .3 + Math.sin(x * 7.3 + 2.1) * .2;
function aleat(sem) { let s = sem % 2147483647; if (s <= 0) s += 2147483646; return () => (s = s * 16807 % 2147483647, (s - 1) / 2147483646); }

// ---------- cor ----------
function tom(hex, f) { // f<1 escurece, f>1 clareia
  const n = parseInt(hex.slice(1), 16); let r = n >> 16, g = n >> 8 & 255, b = n & 255;
  if (f < 1) { r *= f; g *= f; b *= f; } else { const k = f - 1; r += (255 - r) * k; g += (255 - g) * k; b += (255 - b) * k; }
  return '#' + [r, g, b].map(v => Math.round(clamp(v, 0, 255)).toString(16).padStart(2, '0')).join('');
}

// ---------- formas ----------
function P() { ctx.beginPath(); }
function contorno(lw = 6, cor = OL) { ctx.lineWidth = lw; ctx.strokeStyle = cor; ctx.lineJoin = 'round'; ctx.lineCap = 'round'; ctx.stroke(); }
function encher(c) { ctx.fillStyle = c; ctx.fill(); }
function fs(c, lw = 6) { if (c) encher(c); if (lw > 0) contorno(lw); }
function ell(x, y, rx, ry, rot = 0) { ctx.moveTo(x + rx * Math.cos(rot), y + rx * Math.sin(rot)); ctx.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2); }
function poly(pts) { ctx.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]); ctx.closePath(); }
function rr(x, y, w, h, r) { ctx.roundRect(x, y, w, h, r); }
// forma com sombra chapada interna (luz vindo da esquerda)
function forma(caminho, cor, lw, corSombra, caminhoSombra) {
  P(); caminho(); encher(cor);
  if (corSombra) { ctx.save(); P(); caminho(); ctx.clip(); P(); caminhoSombra(); encher(corSombra); ctx.restore(); }
  if (lw > 0) { P(); caminho(); contorno(lw); }
}
function estrela(x, y, r, cor, lw = 0, rot = 0, pontas = 5) {
  P(); for (let i = 0; i < pontas * 2; i++) { const a = rot - Math.PI / 2 + i * Math.PI / pontas, rr2 = i % 2 ? r * .45 : r; ctx.lineTo(x + Math.cos(a) * rr2, y + Math.sin(a) * rr2); } ctx.closePath(); fs(cor, lw);
}
function brilho(x, y, r, cor, a = .5) {
  const g = ctx.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, cor); g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.save(); ctx.globalAlpha = a; ctx.fillStyle = g; ctx.fillRect(x - r, y - r, r * 2, r * 2); ctx.restore();
}
function sombraChao(x, y, rx, a = .22) { ctx.save(); ctx.globalAlpha = a; P(); ell(x, y, rx, rx * .16); encher('#000'); ctx.restore(); }
// escala em torno de um ponto (para "pulos")
function escalaEm(x, y, s, fn) { if (s <= 0.001) return; ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.translate(-x, -y); fn(); ctx.restore(); }
function alfa(a, fn) { if (a <= 0.001) return; ctx.save(); ctx.globalAlpha *= clamp(a); fn(); ctx.restore(); }
function pulo(t, t0, d = .35) { return eBack(seg(t, t0, t0 + d)); }

// ---------- texto ----------
function texto(s, x, y, o = {}) {
  const size = o.size || 80, fonte = o.fonte || 'Oswald', peso = o.peso || 700;
  ctx.save(); ctx.font = `${fonte === 'Anton' ? '' : peso} ${size}px ${fonte}`; ctx.textAlign = o.align || 'center'; ctx.textBaseline = 'middle';
  ctx.letterSpacing = (o.esp || 0) + 'px';
  if (o.rot) { ctx.translate(x, y); ctx.rotate(o.rot); x = 0; y = 0; }
  if (o.sombra !== false && o.contorno) { ctx.fillStyle = 'rgba(0,0,0,.35)'; ctx.lineWidth = o.contorno; ctx.strokeStyle = 'rgba(0,0,0,.35)'; ctx.lineJoin = 'round'; ctx.strokeText(s, x + size * .03, y + size * .07); }
  if (o.contorno) { ctx.lineWidth = o.contorno; ctx.strokeStyle = o.corContorno || OL; ctx.lineJoin = 'round'; ctx.strokeText(s, x, y); }
  ctx.fillStyle = o.cor || '#fff'; ctx.fillText(s, x, y); ctx.restore();
}
function larguraTexto(s, size, fonte = 'Oswald', peso = 700, esp = 0) { ctx.save(); ctx.font = `${fonte === 'Anton' ? '' : peso} ${size}px ${fonte}`; ctx.letterSpacing = esp + 'px'; const w = ctx.measureText(s).width; ctx.restore(); return w; }
// linha com palavras de cores diferentes, centrada
function linhaCores(partes, x, y, o) {
  const esp = o.size * .26; let tot = 0; const ws = partes.map(p => { const w = larguraTexto(p.s, o.size, o.fonte, o.peso); tot += w; return w; }); tot += esp * (partes.length - 1);
  let cx = x - tot / 2; partes.forEach((p, i) => { texto(p.s, cx, y, { ...o, align: 'left', cor: p.cor }); cx += ws[i] + esp; });
}
// cartão escuro de borda dourada (placas na cena)
function cartao(s, x, y, o = {}) {
  const size = o.size || 62, w = larguraTexto(s, size, 'Oswald', 700, o.esp || 1) + size * 1.1, h = size * 1.5;
  ctx.save(); ctx.translate(x, y); if (o.rot) ctx.rotate(o.rot);
  P(); rr(-w / 2 + 6, -h / 2 + 10, w, h, 14); encher('rgba(0,0,0,.35)');
  P(); rr(-w / 2, -h / 2, w, h, 14); fs(o.fundo || ESCURO, 0); P(); rr(-w / 2 + 6, -h / 2 + 6, w - 12, h - 12, 10); contorno(4, o.borda || OURO);
  texto(s, 0, 2, { size, cor: o.cor || '#fff', esp: o.esp || 1, sombra: false });
  ctx.restore();
}
// carimbo vermelho torto que bate na tela
function carimbo(s, x, y, t, t0, o = {}) {
  if (t < t0) return; const k = seg(t, t0, t0 + .18), sc = lerp(2.2, 1, eOut(k)), size = o.size || 110;
  const w = larguraTexto(s, size, 'Anton') + size * .8, h = size * 1.35;
  ctx.save(); ctx.globalAlpha = clamp(k * 2); ctx.translate(x, y); ctx.rotate(o.rot ?? -.08); ctx.scale(sc, sc);
  P(); rr(-w / 2 + 8, -h / 2 + 10, w, h, 18); encher('rgba(0,0,0,.25)');
  P(); rr(-w / 2, -h / 2, w, h, 18); fs('#FBEFE0', 0); P(); rr(-w / 2 + 10, -h / 2 + 10, w - 20, h - 20, 12); contorno(10, '#D92B1E');
  texto(s, 0, 4, { size, fonte: 'Anton', cor: '#D92B1E', sombra: false });
  ctx.restore();
}

// ---------- fundos genéricos ----------
function raios(cx, cy, rot, n, c1, c2) {
  ctx.fillStyle = c1; ctx.fillRect(-200, -200, W + 400, H + 400);
  ctx.fillStyle = c2; for (let i = 0; i < n; i++) { const a = rot + i * Math.PI * 2 / n, b = a + Math.PI / n; P(); ctx.moveTo(cx, cy); ctx.lineTo(cx + Math.cos(a) * 3000, cy + Math.sin(a) * 3000); ctx.lineTo(cx + Math.cos(b) * 3000, cy + Math.sin(b) * 3000); ctx.closePath(); ctx.fill(); }
}
function vinheta(a = .45) {
  const g = ctx.createRadialGradient(W / 2, H * .48, H * .28, W / 2, H * .5, H * .78); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, `rgba(0,0,0,${a})`);
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
}
function holofote(x, y, ang, comp, larg, a = .16) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(ang); const g = ctx.createLinearGradient(0, 0, 0, comp); g.addColorStop(0, `rgba(255,220,170,${a})`); g.addColorStop(1, 'rgba(255,220,170,0)');
  P(); ctx.moveTo(-20, 0); ctx.lineTo(20, 0); ctx.lineTo(larg, comp); ctx.lineTo(-larg, comp); ctx.closePath(); encher(g); ctx.restore();
}
// parede de tábuas verticais
function paredeTabuas(c, y0 = 0, y1 = H, larg = 70) {
  ctx.fillStyle = c; ctx.fillRect(-100, y0, W + 200, y1 - y0);
  for (let x = -100, i = 0; x < W + 100; x += larg, i++) { ctx.fillStyle = i % 2 ? tom(c, .93) : tom(c, 1.03); ctx.fillRect(x, y0, larg, y1 - y0); ctx.fillStyle = tom(c, .78); ctx.fillRect(x + larg - 4, y0, 4, y1 - y0); }
}
function pisoMadeira(c, y0, y1 = H + 100) {
  ctx.fillStyle = c; ctx.fillRect(-100, y0, W + 200, y1 - y0);
  for (let y = y0, i = 0; y < y1; y += 46 + i * 6, i++) { ctx.fillStyle = tom(c, .8); ctx.fillRect(-100, y, W + 200, 4); }
  ctx.fillStyle = tom(c, .65); ctx.fillRect(-100, y0, W + 200, 10);
}

// ---------- tarja do topo ----------
function pilula(s, y, size, fundo, corTxt, borda) {
  const w = larguraTexto(s, size, 'Oswald', 700, 1.5) + size * 1.4, h = size * 1.55;
  P(); rr(W / 2 - w / 2, y - h / 2, w, h, h / 2); encher(fundo); if (borda) { P(); rr(W / 2 - w / 2 + 3, y - h / 2 + 3, w - 6, h - 6, h / 2); contorno(3.5, borda); }
  texto(s, W / 2, y + 1, { size, cor: corTxt, esp: 1.5, sombra: false });
}
function tarja(pl) {
  if (!pl.tarja) return; const [ano, lugar] = pl.tarja;
  // uma linha só em y=280 (abaixo dos 250 px do topo do app), pílulas lado a lado, dentro de x 70–1025
  const itens = [[TARJA_NOME, 26, 'rgba(24,16,12,.92)', '#fff', OURO], [ano, 26, OURO, ESCURO], ...(lugar ? [[lugar, 22, 'rgba(24,16,12,.88)', '#fff']] : [])];
  const larg = itens.map(([s2, sz]) => larguraTexto(s2, sz, 'Oswald', 700, 1.5) + sz * 1.4), gap = 12, tot = larg.reduce((a, b) => a + b, 0) + gap * (larg.length - 1);
  const k = Math.min(1, (W - AREA.esq - AREA.dir - 20) / tot); let x = W / 2 - tot * k / 2;
  ctx.save(); ctx.translate(W / 2, TARJA_Y); ctx.scale(k, k); ctx.translate(-W / 2, -TARJA_Y); x = W / 2 - tot / 2;
  itens.forEach(([s2, sz, fundo, cor, borda], i) => { const cx = x + larg[i] / 2; ctx.save(); ctx.translate(cx - W / 2, 0); pilula(s2, TARJA_Y, sz, fundo, cor, borda); ctx.restore(); x += larg[i] + gap; });
  ctx.restore();
}

// ---------- legendas (tempo por palavra da voz) ----------
let GRUPOS = [];
function normal(w) { return w.toUpperCase().replace(/[.,?!;:]/g, ''); }
function montarLegendas() {
  // cada pedaço da legenda começa na palavra falada correspondente (números escritos em algarismos caem na próxima palavra falada)
  GRUPOS = [];
  const nrm = w => w.toLowerCase().replace(/[.,?!;:"“”%]/g, '');
  TEMPOS.frases.forEach(f => {
    const bruto = LEGENDA_TEXTO[f.n] || f.texto, falado = f.palavras;
    let j = 0, ult = -1;
    for (const pedaco of bruto.split('|').map(x => x.trim()).filter(Boolean)) {
      const ws = pedaco.split(/\s+/); let k = -1;
      for (let q = ult + 1; q < Math.min(falado.length, ult + 13); q++) if (nrm(falado[q].w) === nrm(ws[0])) { k = q; break; }
      const ini = k >= 0 ? k : Math.min(j, falado.length - 1);
      GRUPOS.push({ ws: ws.map(w => ({ w })), s: falado[ini].s, n: f.n, fimFrase: f.e });
      if (k >= 0) ult = k; j = ini + ws.length;
    }
  });
  for (let i = 0; i < GRUPOS.length; i++) { const nx = GRUPOS[i + 1]; GRUPOS[i].fim = nx ? (nx.s - GRUPOS[i].fimFrase > .7 ? GRUPOS[i].fimFrase + .35 : nx.s) : TEMPOS.duracao + 1; }
}function legenda(T, pl) {
  if (pl.semLegenda) return;
  const g = GRUPOS.find(g => T >= g.s - .04 && T < g.fim); if (!g) return;
  if (g.n < pl.f1 || g.n >= pl.f2) return; // só a fala deste plano
  const chaves = (pl.chave || []).map(normal), k = seg(T, g.s - .04, g.s + .1), sc = lerp(.82, 1, eBack(k));
  const y = LEG.y, size = Math.min(pl.legSize || 96, LEG.size), lx = LEG.x; // área segura: legY dos planos é ignorado
  const fit = legFit(g.ws.map(w => w.w.toUpperCase()), size);
  escalaEm(lx, y, sc * fit, () => linhaCores(g.ws.map(w => ({ s: w.w.toUpperCase(), cor: chaves.includes(normal(w.w)) ? LARANJA : '#fff' })), lx, y, { size, contorno: 17, peso: 700 }));
}
// largura real da linha (palavras + espaços de linhaCores + contorno) e ajuste para caber em 1080 com margem de 60 px de cada lado (já contando o "pulo" de entrada)
function legFit(ws, size) { const tot = ws.reduce((a, w) => a + larguraTexto(w, size), 0) + size * .26 * (ws.length - 1) + 17; return Math.min(1, LEG.larg / tot); }
function palavra(n, i) { return TEMPOS.frases[n - 1].palavras[i]; }
function frase(n) { return TEMPOS.frases[n - 1]; }

// ---------- montagem ----------
let PLANOS_CALC = [];
function montarPlanos() {
  const LEAD = .12;
  PLANOS_CALC = PLANOS.map(p => { const ini = p.inicio != null ? p.inicio : (Array.isArray(p.de) ? palavra(p.de[0], p.de[1]).s : frase(p.de).s) - LEAD; return { ...p, ini: Math.max(0, ini) }; });
  PLANOS_CALC[0].ini = 0;
  PLANOS_CALC.forEach((p, i) => { p.f1 = Array.isArray(p.de) ? p.de[0] : p.de; const nx = PLANOS_CALC[i + 1]; p.f2 = nx ? (Array.isArray(nx.de) ? nx.de[0] + (nx.de[1] > 0 ? 1 : 0) : nx.de) : 99; if (nx && Array.isArray(nx.de) && nx.de[1] > 0) p.f2 = nx.de[0] + 1; });
  for (let i = 0; i < PLANOS_CALC.length; i++) PLANOS_CALC[i].fim = i + 1 < PLANOS_CALC.length ? PLANOS_CALC[i + 1].ini : TEMPOS.duracao + .8;
  PLANOS_CALC.forEach(p => { p.dur = p.fim - p.ini; p.loc = tGlobal => tGlobal - p.ini; p.w = (n, i) => palavra(n, i).s - p.ini; p.f = n => frase(n).s - p.ini; });
}
function montarCues() {
  const cues = [];
  PLANOS_CALC.forEach(p => { (p.sons ? p.sons(p) : []).forEach(([nome, t, vol = .7, dur = null]) => cues.push({ nome, t: +(p.ini + t).toFixed(3), vol, dur })); });
  return cues;
}
let TREME = 0;
function desenhaQuadro(T) {
  ctx.setTransform(ESC, 0, 0, ESC, 0, 0);
  const pl = PLANOS_CALC.find(p => T >= p.ini && T < p.fim) || PLANOS_CALC[PLANOS_CALC.length - 1];
  const t = T - pl.ini, p = clamp(t / pl.dur);
  ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H);
  ctx.save();
  palco(); // área segura: a cena inteira encolhe para dentro do que o app não cobre
  // câmera: empurrão/deslize contínuo + "soco" de 4 quadros no corte + tremida
  const c = pl.cam || {}; const ep = eInOut(p) * .7 + p * .3;
  const zz = c.z || [1, 1.1], zf = Math.abs(zz[1] - zz[0]) < .12 ? zz[0] + (zz[1] >= zz[0] ? .12 : -.12) : zz[1]; // movimento mínimo de câmera (meta: pouco quadro parado)
  const z = Math.min(ZOOM_MAX, clamp(1 + (lerp(zz[0], zf, ep) - 1) * .55, .97, 1.07) * (1 + .025 * Math.pow(1 - seg(t, 0, .14), 2))); // área segura: zoom total ≤ 1,1 (o z dos planos vale ~metade)
  const fx = (c.foco || [540, 1400])[0], fy = Math.max((c.foco || [540, 1400])[1], 1250); // área segura: zoom ancorado perto do chão, não empurra os pés para baixo
  const dx = lerp((c.x || [0, 0])[0], (c.x || [0, 0])[1], ep), dy = lerp((c.y || [0, 0])[0], (c.y || [0, 0])[1], ep);
  TREME = 0; const tr = pl.treme ? pl.treme(t) : 0;
  const bal = pl.semBalanco ? 0 : 1; // balanço leve contínuo da câmera
  ctx.translate(fx + dx + ruido(T * 40) * tr * 18 + Math.sin(T * 1.7) * 16 * bal, fy + dy + ruido(T * 47 + 3) * tr * 18 + Math.cos(T * 1.7) * 16 * bal); ctx.rotate(Math.sin(T * .8) * .006 * bal); ctx.scale(z, z); ctx.translate(-fx, -fy); // #17: deriva circular contínua (velocidade constante) + giro leve: meta ≤ 15% parado
  pl.desenha(t, p, pl);
  ctx.restore();
  if (pl.frente) { ctx.save(); palco(); pl.frente(t, p, pl); ctx.restore(); } // placas também dentro da área segura
  vinheta(pl.vinheta ?? .42);
  tarja(pl);
  legenda(T, pl);
  if (window.GUIA) guiaArea();
}
// linhas verdes da área segura (só em prévias/folha com ?guia=1; nunca no render final)
function guiaArea() {
  ctx.save(); ctx.strokeStyle = '#2BE07A'; ctx.lineWidth = 4; ctx.setLineDash([18, 10]); P();
  ctx.moveTo(AREA.esq, AREA.topo); ctx.lineTo(W - AREA.dir, AREA.topo); ctx.lineTo(W - AREA.dir, AREA.yBotoes); ctx.lineTo(W - AREA.dirBaixo, AREA.yBotoes); ctx.lineTo(W - AREA.dirBaixo, H - AREA.base); ctx.lineTo(AREA.esq, H - AREA.base); ctx.closePath(); ctx.stroke();
  ctx.strokeStyle = '#FF3B3B'; P(); ctx.moveTo(AREA.esq, 1340); ctx.lineTo(W - AREA.dirBaixo, 1340); ctx.stroke(); ctx.restore();
}

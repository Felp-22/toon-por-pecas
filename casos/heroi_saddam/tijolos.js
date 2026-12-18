/* Texturas e desenhos do canteiro da Babilônia (código nosso, Canvas 2D).
   Erro 2 do Felipe: nenhuma parede lisa cinza. Tudo aqui tem tijolo, junta, mancha e relevo. */
import * as THREE from 'three';
import { rng, pacote, manchas, lasca } from './texturas.js';
import { desenharPessoa } from './recortes.js';

const tela = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
const texCor = (cv, rep) => { const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; if (rep) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...rep); } return t; };

/* frase do carimbo (nossa grafia do texto documentado, F2): "Na era do vitorioso Saddam Hussein, presidente da República, protetor do grande Iraque" */
export const CARIMBO = ['في عهد المنتصر صدام حسين', 'رئيس الجمهورية', 'حامي العراق العظيم'];

/* desenha o carimbo num retângulo (x, y, w, h) */
export function desenharCarimbo(c, x, y, w, h, { cor = 'rgba(90,50,20,0.85)', luz = 'rgba(255,236,190,0.55)', fundo = 'rgba(120,70,30,0.22)' } = {}) {
  c.save(); c.fillStyle = fundo; c.fillRect(x, y, w, h);
  c.lineWidth = Math.max(2, w * 0.012); c.strokeStyle = cor; c.strokeRect(x + w * 0.03, y + h * 0.06, w * 0.94, h * 0.88);
  c.direction = 'rtl'; c.textAlign = 'center'; c.textBaseline = 'middle';
  const fs = h * 0.2;
  CARIMBO.forEach((l, i) => {
    c.font = `700 ${fs}px "Segoe UI", "Arial", sans-serif`;
    const yy = y + h * (0.27 + i * 0.25);
    c.fillStyle = luz; c.fillText(l, x + w / 2 + fs * 0.04, yy + fs * 0.05, w * 0.88); /* borda clara do relevo afundado */
    c.fillStyle = cor; c.fillText(l, x + w / 2, yy, w * 0.88);
  });
  c.restore();
}

/* tijolos novos da reconstrução: amarelo-ocre, juntas claras; um em cada três sai com carimbo */
export function tijolosNovos(seed = 201, { carimbo = 0.33, tom = [214, 172, 98] } = {}) {
  const S = 1024, r = rng(seed), cor = tela(S, S), alt = tela(S, S), ru = tela(S, S);
  const c = cor.getContext('2d'), a = alt.getContext('2d'), u = ru.getContext('2d');
  c.fillStyle = '#cbb88f'; c.fillRect(0, 0, S, S); a.fillStyle = '#202020'; a.fillRect(0, 0, S, S); u.fillStyle = '#e8e8e8'; u.fillRect(0, 0, S, S);
  const bw = 256, bh = 64, j = 7;
  for (let row = 0; row < S / bh; row++) for (let col = -1; col < S / bw + 1; col++) {
    const x = col * bw + (row % 2) * bw / 2, y = row * bh;
    const k = (r() - 0.5) * 26;
    c.fillStyle = `rgb(${tom[0] + k | 0},${tom[1] + k * 0.9 | 0},${tom[2] + k * 0.7 | 0})`; c.fillRect(x + j / 2, y + j / 2, bw - j, bh - j);
    a.fillStyle = '#c8c8c8'; a.fillRect(x + j / 2, y + j / 2, bw - j, bh - j);
    u.fillStyle = `#${(170 + r() * 50 | 0).toString(16).repeat(3)}`; u.fillRect(x + j / 2, y + j / 2, bw - j, bh - j);
    /* manchas de queima nos cantos */
    const g = c.createLinearGradient(x, y, x + bw, y); g.addColorStop(0, 'rgba(120,70,30,0.18)'); g.addColorStop(0.2, 'rgba(0,0,0,0)'); g.addColorStop(0.8, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(120,70,30,0.15)');
    c.fillStyle = g; c.fillRect(x + j / 2, y + j / 2, bw - j, bh - j);
    if (r() < carimbo) { desenharCarimbo(c, x + bw * 0.22, y + 12, bw * 0.56, bh - 24, { cor: 'rgba(110,62,24,0.8)', fundo: 'rgba(140,84,36,0.18)', luz: 'rgba(255,238,200,0.35)' }); a.fillStyle = '#9a9a9a'; a.fillRect(x + bw * 0.22, y + 12, bw * 0.56, bh - 24); }
  }
  manchas(c, S, S, r, 160, 'rgba(90,60,30,A)', [10, 50], [0.03, 0.1]);
  manchas(c, S, S, r, 60, 'rgba(255,240,210,A)', [6, 30], [0.04, 0.1]);
  return pacote({ cor, alt, rough: ru, forca: 2.6 });
}

/* tijolos antigos (originais): marrom escuro, gastos, juntas de betume, sal branco */
export function tijolosAntigos(seed = 301) {
  const S = 1024, r = rng(seed), cor = tela(S, S), alt = tela(S, S), ru = tela(S, S);
  const c = cor.getContext('2d'), a = alt.getContext('2d'), u = ru.getContext('2d');
  c.fillStyle = '#2a2018'; c.fillRect(0, 0, S, S); a.fillStyle = '#000'; a.fillRect(0, 0, S, S); u.fillStyle = '#f0f0f0'; u.fillRect(0, 0, S, S);
  const bw = 256, bh = 64;
  for (let row = 0; row < S / bh; row++) for (let col = -1; col < S / bw + 1; col++) {
    const x = col * bw + (row % 2) * bw / 2 + (r() - 0.5) * 10, y = row * bh + (r() - 0.5) * 4;
    const k = (r() - 0.5) * 30, ero = 6 + r() * 10;
    c.fillStyle = `rgb(${118 + k | 0},${86 + k * 0.8 | 0},${60 + k * 0.6 | 0})`;
    c.beginPath(); c.roundRect(x + ero, y + ero * 0.6, bw - ero * 2, bh - ero * 1.2, ero); c.fill();
    a.fillStyle = `rgb(${150 + r() * 60 | 0},0,0)`; a.fillStyle = '#b4b4b4'; a.beginPath(); a.roundRect(x + ero, y + ero * 0.6, bw - ero * 2, bh - ero * 1.2, ero); a.fill();
    /* bordas lascadas */
    for (let q = 0; q < 4; q++) { c.fillStyle = '#2a2018'; a.fillStyle = '#000'; const px = x + r() * bw, py = y + (r() < 0.5 ? ero : bh - ero); lasca(c, px, py, 6 + r() * 9, r); lasca(a, px, py, 6 + r() * 9, r); }
  }
  manchas(c, S, S, r, 200, 'rgba(20,14,10,A)', [10, 60], [0.05, 0.2]);
  manchas(c, S, S, r, 90, 'rgba(235,228,210,A)', [8, 40], [0.05, 0.16]); /* sal */
  return pacote({ cor, alt, rough: ru, forca: 3.4 });
}

/* areia do canteiro, com pegadas e pedrinhas */
export function areia(seed = 401) {
  const S = 1024, r = rng(seed), cor = tela(S, S), alt = tela(S, S);
  const c = cor.getContext('2d'), a = alt.getContext('2d');
  c.fillStyle = '#c9a874'; c.fillRect(0, 0, S, S); a.fillStyle = '#808080'; a.fillRect(0, 0, S, S);
  manchas(c, S, S, r, 260, 'rgba(150,110,60,A)', [20, 90], [0.04, 0.14]);
  manchas(c, S, S, r, 160, 'rgba(240,220,180,A)', [20, 70], [0.04, 0.12]);
  manchas(a, S, S, r, 300, 'rgba(255,255,255,A)', [10, 50], [0.05, 0.2]);
  for (let i = 0; i < 900; i++) { const x = r() * S, y = r() * S, s = 1 + r() * 3; c.fillStyle = r() < 0.5 ? 'rgba(90,64,36,0.6)' : 'rgba(250,236,200,0.6)'; c.fillRect(x, y, s, s); }
  for (let i = 0; i < 40; i++) { const x = r() * S, y = r() * S; c.fillStyle = 'rgba(110,80,46,0.25)'; c.beginPath(); c.ellipse(x, y, 10, 22, r() * 3, 0, 7); c.fill(); a.fillStyle = 'rgba(0,0,0,0.3)'; a.beginPath(); a.ellipse(x, y, 10, 22, 0, 0, 7); a.fill(); }
  return pacote({ cor, alt, forca: 1.4 });
}

/* face de um tijolo solto (frente), com carimbo; para close */
export function faceTijoloNovo(seed = 9) {
  const W = 1024, H = 512, cv = tela(W, H), c = cv.getContext('2d'), r = rng(seed);
  c.fillStyle = '#d4a85e'; c.fillRect(0, 0, W, H);
  manchas(c, W, H, r, 120, 'rgba(140,90,40,A)', [10, 60], [0.05, 0.15]); manchas(c, W, H, r, 60, 'rgba(255,240,200,A)', [10, 40], [0.05, 0.12]);
  for (let i = 0; i < 1200; i++) { c.fillStyle = r() < 0.5 ? 'rgba(120,80,40,0.35)' : 'rgba(255,240,210,0.35)'; c.fillRect(r() * W, r() * H, 2, 2); }
  desenharCarimbo(c, W * 0.12, H * 0.16, W * 0.76, H * 0.68, { cor: 'rgba(100,54,18,0.95)', fundo: 'rgba(150,90,40,0.22)', luz: 'rgba(255,240,205,0.7)' });
  c.lineWidth = 10; c.strokeStyle = 'rgba(90,50,20,0.35)'; c.strokeRect(5, 5, W - 10, H - 10);
  return texCor(cv);
}

/* face do tijolo antigo de Nabucodonosor: carimbo de cunhas em 7 linhas; risco = progresso (0..1) do nome riscado ao lado */
const TRACOS = [ /* traços do nome riscado, em coordenadas 0..1 de uma caixa */
  [[0.05, 0.1], [0.05, 0.9]], [[0.0, 0.1], [0.12, 0.1]], /* z */
  [[0.22, 0.15], [0.38, 0.15], [0.38, 0.85]], [[0.22, 0.85], [0.42, 0.85]], /* b */
  [[0.55, 0.1], [0.62, 0.2], [0.62, 0.85], [0.5, 0.85]], /* n */
  [[0.72, 0.15], [0.95, 0.85]], [[0.95, 0.15], [0.72, 0.85]], [[0.84, 0.5], [0.98, 0.35]], /* alef */
];
/* ponta do graveto no instante risco (0..1), em fração da face (u da esquerda, v de cima) */
export function pontaRisco(risco) {
  const n = TRACOS.length * Math.min(0.9999, Math.max(0, risco)), i = Math.floor(n), f = n - i, pts = TRACOS[i];
  const segs = pts.length - 1, s = f * segs, k = Math.min(segs - 1, Math.floor(s)), g = s - k;
  const [p, q] = [pts[k], pts[k + 1]], px = p[0] + (q[0] - p[0]) * g, py = p[1] + (q[1] - p[1]) * g;
  return [0.76 + px * 0.2, 0.38 + py * 0.24];
}
const CUNHAS = rng(77); const LINHAS_CUNHA = Array.from({ length: 7 }, () => Array.from({ length: 9 }, () => [CUNHAS(), CUNHAS(), CUNHAS()]));
export function desenharTijoloAntigo(c, W, H, risco = 0, { fresco = false } = {}) {
  const r = rng(5);
  c.fillStyle = fresco ? '#b98a58' : '#8a6a4a'; c.fillRect(0, 0, W, H);
  manchas(c, W, H, r, 140, 'rgba(50,30,18,A)', [10, 70], [0.05, 0.2]); manchas(c, W, H, r, 60, 'rgba(240,230,210,A)', [10, 40], [0.04, fresco ? 0.06 : 0.14]);
  for (let i = 0; i < 1500; i++) { c.fillStyle = r() < 0.5 ? 'rgba(40,24,14,0.4)' : 'rgba(230,210,180,0.3)'; c.fillRect(r() * W, r() * H, 2, 2); }
  /* carimbo do rei: moldura e cunhas */
  const x0 = W * 0.3, y0 = H * 0.12, w = W * 0.4, h = H * 0.76;
  c.fillStyle = 'rgba(40,24,14,0.25)'; c.fillRect(x0, y0, w, h); c.lineWidth = 6; c.strokeStyle = 'rgba(40,24,14,0.8)'; c.strokeRect(x0, y0, w, h);
  LINHAS_CUNHA.forEach((lin, i) => {
    const yy = y0 + h * (0.1 + i * 0.12); c.strokeStyle = 'rgba(40,24,14,0.6)'; c.lineWidth = 2; c.beginPath(); c.moveTo(x0 + 8, yy + h * 0.055); c.lineTo(x0 + w - 8, yy + h * 0.055); c.stroke();
    lin.forEach(([p, q, s], k) => {
      const xx = x0 + w * (0.06 + k * 0.1) + p * 8, sz = h * 0.035 * (0.7 + s * 0.6);
      c.fillStyle = 'rgba(30,18,10,0.85)'; c.beginPath();
      if (q < 0.6) { c.moveTo(xx, yy); c.lineTo(xx + sz * 1.6, yy); c.lineTo(xx + sz * 0.8, yy + sz * 0.5); c.closePath(); c.fill(); c.fillRect(xx + sz * 0.7, yy + sz * 0.3, 2.5, sz * 1.3); }
      else { c.moveTo(xx, yy + sz * 0.6); c.lineTo(xx + sz, yy); c.lineTo(xx + sz, yy + sz * 1.2); c.closePath(); c.fill(); }
    });
  });
  /* o nome riscado (Zabina, em aramaico: 4 letras), à direita do carimbo */
  if (risco > 0) {
    const tr = TRACOS;
    const bx = W * 0.76, by = H * 0.38, bw = W * 0.2, bh = H * 0.24, n = tr.length * risco;
    c.lineCap = 'round'; c.lineJoin = 'round';
    tr.forEach((t, i) => {
      const f = Math.min(1, Math.max(0, n - i)); if (f <= 0) return;
      const pts = t.map(([px, py]) => [bx + px * bw, by + py * bh]);
      const seg = []; for (let k = 1; k < pts.length; k++) seg.push([pts[k - 1], pts[k]]);
      const tot = seg.length * f;
      for (const [esp, cor] of [[9, 'rgba(255,235,200,0.35)'], [6, 'rgba(30,16,8,0.9)']]) {
        c.lineWidth = esp; c.strokeStyle = cor; c.beginPath(); c.moveTo(pts[0][0] + (esp > 6 ? 2 : 0), pts[0][1] + (esp > 6 ? 2 : 0));
        seg.forEach(([p, q], k) => { const g = Math.min(1, Math.max(0, tot - k)); if (g > 0) c.lineTo(p[0] + (q[0] - p[0]) * g + (esp > 6 ? 2 : 0), p[1] + (q[1] - p[1]) * g + (esp > 6 ? 2 : 0)); });
        c.stroke();
      }
    });
  }
  c.lineWidth = 12; c.strokeStyle = 'rgba(30,18,10,0.45)'; c.strokeRect(6, 6, W - 12, H - 12);
}

/* painel do presidente: cores fortes e nítidas (erro 4), no mesmo traço dos bonecos; listras vermelho/branco/preto */
export function painelSaddam(SADDAM) {
  const W = 900, H = 1200, cv = tela(W, H), c = cv.getContext('2d');
  c.fillStyle = '#d4161c'; c.fillRect(0, 0, W, H / 3); c.fillStyle = '#f4f1ea'; c.fillRect(0, H / 3, W, H / 3); c.fillStyle = '#121212'; c.fillRect(0, H * 2 / 3, W, H / 3);
  /* raios dourados atrás da cabeça */
  c.save(); c.translate(W / 2, 360); c.fillStyle = 'rgba(255,200,40,0.55)';
  for (let i = 0; i < 16; i++) { c.rotate(Math.PI / 8); c.beginPath(); c.moveTo(0, 0); c.lineTo(-50, -900); c.lineTo(50, -900); c.closePath(); c.fill(); }
  c.restore();
  c.fillStyle = 'rgba(255,214,90,0.9)'; c.beginPath(); c.ellipse(W / 2, 360, 300, 300, 0, 0, 7); c.fill();
  c.lineWidth = 10; c.strokeStyle = '#7a5a10'; c.stroke();
  /* busto acenando */
  c.save(); c.translate((W - 500 * 1.55) / 2, 70); c.scale(1.55, 1.55);
  desenharPessoa(c, SADDAM, { braco: [0.1, 0.03, 2.5, 0.5], boca: 0 });
  c.restore();
  /* faixa com o nome */
  c.fillStyle = '#0e6a2e'; c.fillRect(60, H - 220, W - 120, 150); c.lineWidth = 8; c.strokeStyle = '#f2c84a'; c.strokeRect(64, H - 216, W - 128, 142);
  c.font = '700 96px "Segoe UI", Arial, sans-serif'; c.direction = 'rtl'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#ffffff'; c.fillText('صدام حسين', W / 2, H - 146);
  c.lineWidth = 22; c.strokeStyle = '#1a1410'; c.strokeRect(11, 11, W - 22, H - 22);
  return texCor(cv);
}

/* céus: dia, entardecer, manhã (gradiente + névoa de poeira no horizonte) */
export function ceu(momento) {
  const W = 256, H = 1024, cv = tela(W, H), c = cv.getContext('2d');
  const cores = { dia: ['#2f6fb8', '#7fb2e0', '#e8d6a8'], tarde: ['#1e1a48', '#a04a5a', '#f09a4a'], manha: ['#6a9ad0', '#c8d8e6', '#f4dcb0'] }[momento];
  const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, cores[0]); g.addColorStop(0.55, cores[1]); g.addColorStop(0.75, cores[2]); g.addColorStop(1, cores[2]);
  c.fillStyle = g; c.fillRect(0, 0, W, H);
  return texCor(cv);
}

/* silhueta distante: palmeiras e cúpulas, em plano grande */
export function horizonte() {
  const W = 2048, H = 512, cv = tela(W, H), c = cv.getContext('2d'), r = rng(808);
  c.fillStyle = 'rgba(0,0,0,0)'; c.clearRect(0, 0, W, H);
  c.fillStyle = '#6a5a48';
  c.beginPath(); c.moveTo(0, H); for (let x = 0; x <= W; x += 32) c.lineTo(x, H - 60 - Math.sin(x * 0.004) * 20 - r() * 10); c.lineTo(W, H); c.fill();
  for (let i = 0; i < 26; i++) {
    const x = r() * W, h = 140 + r() * 200, y = H - 60;
    c.strokeStyle = '#4a3e30'; c.lineWidth = 8; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + 10, y - h / 2, x + (r() - 0.5) * 30, y - h); c.stroke();
    c.fillStyle = '#3e4a30'; for (let k = 0; k < 8; k++) { const a = k / 8 * Math.PI * 2; c.save(); c.translate(x, y - h); c.rotate(a); c.beginPath(); c.ellipse(36, 6, 42, 9, 0.3, 0, 7); c.fill(); c.restore(); }
  }
  return texCor(cv);
}

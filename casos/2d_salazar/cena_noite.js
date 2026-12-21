/* P20-P23: madrugada (batem na porta), a porta abre com dois agentes, a cela sem dormir e os dias contados.
   Agentes de sobretudo e chapéu comuns, sem insígnia. */
import { W, H, camera, camada, pessoa, piscar, caixa, vinheta, clamp, sai, suave, rampa, lerp } from './motor2d.js';
import { retRed, contorno, elipse, rng, TINTA } from './pessoa.js';
import { bracoAte } from './pessoa.js';
import { VOCE, AGENTES } from './elenco.js';

const X0 = -300, X1 = 1380;
const PIJAMA = { ...VOCE, roupa: 'listras', humor: 'preocupada' };
function ceu(k, a, b) { const g = k.createLinearGradient(0, -300, 0, 1500); g.addColorStop(0, a); g.addColorStop(1, b); k.fillStyle = g; k.fillRect(X0, -300, X1 - X0, 2400); }
function estrelas(k, seed, n) { const r = rng(seed); k.fillStyle = 'rgba(255,250,220,0.8)'; for (let i = 0; i < n; i++) { elipse(k, X0 + r() * (X1 - X0), -200 + r() * 900, 2 + r() * 3, 2 + r() * 3); k.fill(); } }
/* linhas de impacto (batida) em volta de (x, y) */
function batida(k, x, y, idade, R = 120) {
  if (idade < 0 || idade > 0.3) return; const e = sai(idade / 0.3);
  k.save(); k.globalAlpha = 1 - e; k.strokeStyle = '#fff1c8'; k.lineWidth = 12; k.lineCap = 'round';
  for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4 + 0.3; k.beginPath(); k.moveTo(x + Math.cos(a) * R * (0.5 + e * 0.5), y + Math.sin(a) * R * (0.5 + e * 0.5)); k.lineTo(x + Math.cos(a) * R * (0.9 + e), y + Math.sin(a) * R * (0.9 + e)); k.stroke(); }
  k.restore();
}

/* ---------- P20 fachada à noite ---------- */
function p20(c, tl, tg) {
  const cam = camera([[0, -30, 0, 1.0], [1.35, 20, -30, 1.08]], tl);
  camada(c, cam, 0.1, (k) => { ceu(k, '#0b1430', '#22305a'); estrelas(k, 20, 70);
    const g = k.createRadialGradient(860, 330, 40, 860, 330, 260); g.addColorStop(0, 'rgba(240,240,210,0.5)'); g.addColorStop(1, 'rgba(240,240,210,0)'); k.fillStyle = g; k.fillRect(560, 30, 600, 600);
    k.fillStyle = '#f2efd8'; elipse(k, 860, 330, 80, 80); k.fill(); contorno(k, 5); k.fillStyle = 'rgba(180,180,160,0.5)'; elipse(k, 835, 310, 18, 14); k.fill(); elipse(k, 885, 360, 12, 10); k.fill(); });
  camada(c, cam, 0.35, (k) => { /* telhados ao longe */
    const r = rng(5); k.fillStyle = '#141c38';
    for (let x = X0; x < X1; x += 170) { const h = 520 + r() * 140; k.fillRect(x, h, 160, 900); k.beginPath(); k.moveTo(x - 10, h); k.lineTo(x + 80, h - 70); k.lineTo(x + 170, h); k.fill(); if (r() < 0.4) { k.fillStyle = '#e8c870'; k.fillRect(x + 50, h + 60, 30, 40); k.fillStyle = '#141c38'; } }
    contorno(k, 0); });
  camada(c, cam, 0.7, (k) => { /* fachada da sua casa */
    k.fillStyle = '#3a3f5e'; k.fillRect(X0, 360, X1 - X0, 1400); k.fillStyle = '#2a2e48'; for (let y = 400; y < 1340; y += 60) k.fillRect(X0, y, X1 - X0, 4);
    /* janela acesa (esquerda) */
    caixa(k, -60, 520, 260, 300, '#f2c66a', 6, 8); k.fillStyle = '#3a3f5e'; k.fillRect(62, 520, 14, 300); k.fillRect(-60, 662, 260, 14);
    const g = k.createRadialGradient(70, 670, 30, 70, 670, 330); g.addColorStop(0, 'rgba(255,210,120,0.35)'); g.addColorStop(1, 'rgba(255,210,120,0)'); k.fillStyle = g; k.fillRect(-300, 340, 740, 700);
    /* porta */
    caixa(k, 420, 520, 400, 840, '#5a2e1c', 10, 8); for (const [x, y] of [[450, 560], [630, 560], [450, 900], [630, 900]]) { retRed(k, x, y, 160, 300, 8); k.lineWidth = 5; k.strokeStyle = TINTA; k.stroke(); }
    k.fillStyle = '#d8b45a'; elipse(k, 780, 960, 16, 16); k.fill(); contorno(k, 3);
    k.fillStyle = 'rgba(255,220,150,0.9)'; k.fillRect(430, 1348, 380, 10);
    k.fillStyle = '#20243a'; k.fillRect(X0, 1350, X1 - X0, 700); k.fillStyle = '#2c3150'; for (let x = X0; x < X1; x += 90) k.fillRect(x, 1360, 80, 30);
  });
  /* dois agentes de costas, em contraluz, à porta; o da direita bate */
  const k1 = tg - 41.25, k2 = tg - 41.58;
  const bate = (k) => (k > -0.12 && k < 0) ? 1 - (-k / 0.12) : (k >= 0 && k < 0.18) ? 1 - k / 0.18 : 0;
  const b = Math.max(bate(k1), bate(k2));
  camada(c, cam, 1, (k) => {
    k.save(); k.filter = 'brightness(0.42) saturate(0.6)';
    pessoa(k, { ...AGENTES[0], costas: true }, { braco: [0.12, 0.05, 0.12, 0.05] }, 330, 1520, 1100);
    pessoa(k, { ...AGENTES[1], costas: true }, { braco: [0.12, 0.05, 0.35 + 0.15 * b, 2.5 - 0.45 * b] }, 690, 1530, 1120);
    k.restore();
    batida(k, 700, 900, k1); batida(k, 700, 900, k2);
  });
  camada(c, cam, 1.5, (k) => { /* grade de varanda na frente, desfocada */
    k.fillStyle = '#0c0f1e'; k.fillRect(X0, 1560, X1 - X0, 40); for (let x = X0; x < X1; x += 110) k.fillRect(x, 1560, 22, 500); }, 9);
  vinheta(c, 0.55, '5,8,25');
}

/* ---------- P21 por dentro: a porta abre ---------- */
function p21(c, tl, tg) {
  const cam = camera([[0, 0, 0, 1.0, 0.0], [0.4, 0, -10, 1.05, 0.06], [0.8, 10, -20, 1.08, 0.06]], tl);
  const ab = rampa(tg, 41.86, 42.06, sai);
  camada(c, cam, 0.4, (k) => { /* corredor escuro */
    k.fillStyle = '#2a2018'; k.fillRect(X0, -300, X1 - X0, 2400); k.fillStyle = '#3a2c20'; for (let x = X0; x < X1; x += 140) k.fillRect(x, -300, 70, 2400);
    k.fillStyle = '#1c140e'; k.fillRect(X0, 1340, X1 - X0, 800); });
  camada(c, cam, 0.75, (k) => {
    /* batente e a noite lá fora */
    caixa(k, 250, 360, 580, 1000, '#4a3020', 8, 8);
    k.fillStyle = '#16224a'; k.fillRect(280, 390, 520, 950);
    if (ab > 0) { /* poste e luz fria lá fora */ const g = k.createRadialGradient(540, 500, 40, 540, 600, 700); g.addColorStop(0, 'rgba(160,190,255,0.45)'); g.addColorStop(1, 'rgba(160,190,255,0)'); k.fillStyle = g; k.fillRect(280, 390, 520, 950); }
  });
  camada(c, cam, 0.85, (k) => {
    if (ab > 0.05) { k.save(); k.beginPath(); k.rect(280, 390, 520, 950); k.clip();
      pessoa(k, AGENTES[0], { braco: [0.15, 0.1, 0.15, 0.1], piscar: 0 }, 425, 1450 + (1 - ab) * 20, 1050);
      pessoa(k, AGENTES[1], { braco: [0.15, 0.1, 1.2, 1.4], piscar: 0 }, 655, 1455, 1080);
      k.restore(); }
    /* porta abrindo para dentro (encurta e escurece) */
    const lw = 520 * (1 - ab * 0.82);
    caixa(k, 280, 390, lw, 950, ab > 0 ? '#4a2416' : '#5a2e1c', 6, 8);
    if (lw > 120) { k.fillStyle = '#d8b45a'; elipse(k, 280 + lw - 40, 820, 15, 15); k.fill(); contorno(k, 3); }
    if (ab === 0) { k.fillStyle = 'rgba(160,190,255,0.8)'; k.fillRect(280, 1336, 520, 6); }
  });
  /* você de pijama, de costas, grande em primeiro plano */
  camada(c, cam, 1.15, (k) => { k.save(); k.filter = 'brightness(0.8)'; pessoa(k, { ...PIJAMA, costas: true }, { braco: [0.05, 0.02, 0.05, 0.02] }, 900, 2350, 1850); k.restore(); });
  batida(c, 540, 760, tg - 41.58, 140);
  vinheta(c, 0.5);
}

/* ---------- P22 cela: lâmpada nua, agente bate na mesa ---------- */
function p22(c, tl, tg) {
  const cam = camera([[0, 0, 0, 1.0, -0.02], [0.9, 0, 0, 1.05, -0.05], [1.46, -20, 10, 1.08, -0.05]], tl);
  const bal = Math.sin(tg * 2.2) * 0.06;
  camada(c, cam, 0.3, (k) => {
    k.fillStyle = '#4a5246'; k.fillRect(X0, -300, X1 - X0, 2400); const r = rng(9);
    for (let i = 0; i < 40; i++) { k.fillStyle = 'rgba(0,0,0,0.12)'; k.fillRect(X0 + r() * 1680, r() * 1400, 60 + r() * 120, 6); }
    caixa(k, 700, 330, 220, 170, '#101a30', 6, 8); k.fillStyle = '#3a3a3e'; for (let x = 730; x < 910; x += 44) k.fillRect(x, 330, 12, 170);
    k.fillStyle = '#2e352c'; k.fillRect(X0, 1300, X1 - X0, 900); });
  camada(c, cam, 0.8, (k) => { /* lâmpada nua que balança */
    k.save(); k.translate(540, -200); k.rotate(bal); k.strokeStyle = '#1a1410'; k.lineWidth = 6; k.beginPath(); k.moveTo(0, 0); k.lineTo(0, 560); k.stroke();
    const g = k.createRadialGradient(0, 600, 10, 0, 600, 420); g.addColorStop(0, 'rgba(255,236,170,0.7)'); g.addColorStop(1, 'rgba(255,236,170,0)'); k.fillStyle = g; k.fillRect(-450, 180, 900, 900);
    caixa(k, -20, 540, 40, 30, '#5a5a5e', 4, 4); k.fillStyle = '#fff6d8'; elipse(k, 0, 600, 34, 42); k.fill(); contorno(k, 4); k.restore();
  });
  const golpe = tg - 43.30;
  const desce = golpe < -0.35 ? 0 : golpe < 0 ? suave((golpe + 0.35) / 0.35) : 1;
  camada(c, cam, 1, (k) => {
    /* você sentado atrás da mesa, exausto */
    pessoa(k, { ...VOCE, sentado: true, humor: 'preocupada' }, { braco: [0.1, 0.4, 0.1, 0.4], piscar: 0.55, olhar: -0.5, suor: tg * 2 }, 660, 1620, 1300);
    /* mesa */
    k.fillStyle = '#6a4a2e'; k.fillRect(X0, 1130, X1 - X0, 60); contorno(k, 0); k.fillStyle = '#4a321e'; k.fillRect(X0, 1190, X1 - X0, 900);
    k.lineWidth = 6; k.strokeStyle = TINTA; k.beginPath(); k.moveTo(X0, 1130); k.lineTo(X1, 1130); k.moveTo(X0, 1190); k.lineTo(X1, 1190); k.stroke();
    /* agente em pé à esquerda; o punho desce na mesa */
    const alto = bracoAte(1, 420, 160), mesa = bracoAte(1, 390, 690);
    const br = [0.15, 0.1, lerp(alto[0], mesa[0], desce), lerp(alto[1], mesa[1], desce)];
    pessoa(k, AGENTES[0], { braco: br, maoD: 'fechada', piscar: 0 }, 270, 1450, 1100);
    batida(k, 420, 1135, golpe, 150);
  });
  camada(c, cam, 1.5, (k) => { k.fillStyle = '#20241e'; k.fillRect(1020, -300, 90, 2400); k.fillRect(-160, -300, 90, 2400); }, 10);
  vinheta(c, 0.6);
}

/* ---------- P23 close: olheiras, relógio girando, riscos dos dias ---------- */
function p23(c, tl, tg) {
  const cam = camera([[0, 0, 0, 1.0, 0.04], [1.7, 0, -30, 1.08, 0.03]], tl);
  camada(c, cam, 0.35, (k) => {
    k.fillStyle = '#3e463c'; k.fillRect(X0, -300, X1 - X0, 2400);
    /* riscos de contagem na parede: crescem com os dias */
    const n = Math.floor(4 + tl * 10 + (tg > 44.61 ? 8 : 0));
    k.strokeStyle = '#e8e2cc'; k.lineWidth = 9; k.lineCap = 'round';
    for (let i = 0; i < n; i++) { const g = Math.floor(i / 5), j = i % 5, gx = 770 + (g % 3) * 95, gy = 780 + Math.floor(g / 3) * 130;
      k.beginPath(); if (j < 4) { k.moveTo(gx + j * 18, gy); k.lineTo(gx + j * 18 + 4, gy + 90); } else { k.moveTo(gx - 8, gy + 70); k.lineTo(gx + 72, gy + 20); } k.stroke(); }
  });
  camada(c, cam, 0.6, (k) => { /* relógio de parede com ponteiros a girar */
    const x = 860, y = 540, R = 120; k.fillStyle = '#f2ecda'; elipse(k, x, y, R, R); k.fill(); contorno(k, 10);
    for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; k.fillStyle = TINTA; k.fillRect(x + Math.cos(a) * 96 - 5, y + Math.sin(a) * 96 - 5, 10, 10); }
    const v = tl * 9; k.lineCap = 'round'; k.strokeStyle = TINTA; k.lineWidth = 12; k.beginPath(); k.moveTo(x, y); k.lineTo(x + Math.sin(v / 12) * 56, y - Math.cos(v / 12) * 56); k.stroke();
    k.lineWidth = 7; k.beginPath(); k.moveTo(x, y); k.lineTo(x + Math.sin(v) * 92, y - Math.cos(v) * 92); k.stroke(); k.fillStyle = '#b3241b'; elipse(k, x, y, 12, 12); k.fill();
  });
  camada(c, cam, 1, (k) => {
    const pisc = 0.45 + 0.4 * Math.max(0, Math.sin(tl * 3.2)) * (tl > 0.6 ? 1 : 0.3);
    pessoa(k, { ...VOCE, humor: 'preocupada' }, {
      braco: [0.1, 0.1, 0.1, 0.1], piscar: Math.min(0.9, pisc), olhar: 0.3, boca: 0,
      depois: (q) => { /* olheiras */ q.strokeStyle = 'rgba(90,50,90,0.6)'; q.lineWidth = 8; q.lineCap = 'round'; for (const s of [-1, 1]) { q.beginPath(); q.arc(250 + s * 44, 180, 30, 0.35, Math.PI - 0.35); q.stroke(); } }
    }, 440, 2760, 2600);
  });
  camada(c, cam, 1.5, (k) => { k.fillStyle = '#1e221c'; k.fillRect(-120, -300, 120, 2400); }, 12);
  vinheta(c, 0.65);
}

export const planos = [
  { n: 20, ini: 40.23, fim: 41.58, trans: 'flash', rotulo: 'DE MADRUGADA', desenhar: p20 },
  { n: 21, ini: 41.58, fim: 42.38, rotulo: 'NA SUA PORTA', desenhar: p21 },
  { n: 22, ini: 42.38, fim: 43.84, trans: 'zoom', rotulo: 'NA PRISÃO', desenhar: p22 },
  { n: 23, ini: 43.84, fim: 45.54, rotulo: 'SEM DORMIR', desenhar: p23 },
];

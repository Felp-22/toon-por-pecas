/* Personagens 2D desenhados em Canvas e colados em planos dentro da cena 3D.
   O plano usa material iluminado (recebe a luz da cena) e projeta sombra com o recorte certo.
   Desenho nosso: cabeça grande, olhos redondos com brilho, bochecha rosada, barba pontilhada, roupa com trama. */
import * as THREE from 'three';
import { rng } from './texturas.js';

const tela = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
const TINTA = '#2a1b14';

/* ---------- peças de desenho (coordenadas de uma figura de 1000 de altura e 500 de largura) ---------- */
function elipse(c, x, y, rx, ry, rot = 0) { c.beginPath(); c.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2); }
function retRed(c, x, y, w, h, r) { c.beginPath(); c.roundRect(x, y, w, h, r); }
function contorno(c, lw = 4) { c.lineWidth = lw; c.strokeStyle = TINTA; c.lineJoin = 'round'; c.stroke(); }
function sombraInterna(c, cor = 'rgba(60,30,20,0.22)') { c.save(); c.clip(); c.fillStyle = cor; c.restore(); }

/* trama de tecido por cima de uma forma (linhas finas cruzadas) */
function trama(c, x, y, w, h, r, alfa = 0.08) {
  c.save(); c.clip(); c.globalAlpha = alfa; c.strokeStyle = '#000'; c.lineWidth = 1;
  for (let i = x; i < x + w; i += 3) { c.beginPath(); c.moveTo(i, y); c.lineTo(i + (r() - 0.5) * 2, y + h); c.stroke(); }
  c.globalAlpha = alfa * 0.8; c.strokeStyle = '#fff';
  for (let j = y; j < y + h; j += 4) { c.beginPath(); c.moveTo(x, j); c.lineTo(x + w, j + (r() - 0.5) * 2); c.stroke(); }
  c.restore();
}
/* costura tracejada */
function costura(c, pts, cor = 'rgba(240,230,200,0.7)') { c.save(); c.setLineDash([7, 6]); c.lineWidth = 2; c.strokeStyle = cor; c.beginPath(); pts.forEach(([x, y], i) => c[i ? 'lineTo' : 'moveTo'](x, y)); c.stroke(); c.restore(); }

const ROUPAS = {
  listras: { base: '#ece7dc', faixa: '#2f4a86', calca: '#2b2a33' },
  jaqueta: { base: '#4e6283', calca: '#2c2f3a' },
  acolchoado: { base: '#4f5a33', calca: '#25262b' },
  vestido: { base: '#6a3a26', xale: '#a3261c', calca: '#3a2418' },
  colete: { base: '#5d6066', camisa: '#e9e4d8', calca: '#2a2b30' },
  farda: { base: '#5f5b3c', calca: '#3b3826' },
  sueter: { base: '#6e5236', calca: '#2c2a2e' },
  terno: { base: '#2b2e38', camisa: '#e6e1d4', gravata: '#5a1c1c', calca: '#24262e' },
  casaco: { base: '#1c1e25', calca: '#18191e' },
  tunica: { base: '#a6a38a', calca: '#4f4d3e' },
};
const roupaDe = (o) => ({ ...(ROUPAS[o.roupa] || ROUPAS.jaqueta), ...(o.corRoupa ? { base: o.corRoupa } : {}) });

/* braço em dois segmentos a partir do ombro: ângulos em radianos (0 = para baixo, positivo = para fora) */
function braco(c, ox, oy, a1, a2, lado, cor, pele, r, mao = 'aberta') {
  const L1 = 165, L2 = 150, W = 64;
  c.save(); c.translate(ox, oy); c.rotate(-a1 * lado);
  retRed(c, -W / 2, -10, W, L1 + 20, 30); c.fillStyle = cor; c.fill(); trama(c, -W / 2, -10, W, L1 + 20, r); retRed(c, -W / 2, -10, W, L1 + 20, 30); contorno(c, 3.5);
  c.translate(0, L1); c.fillStyle = cor; elipse(c, 0, 0, W / 2 - 2, W / 2 - 2); c.fill(); c.rotate(-a2 * lado);
  retRed(c, -W / 2 + 3, -12, W - 6, L2 + 12, 26); c.fillStyle = cor; c.fill(); trama(c, -W / 2 + 3, -12, W - 6, L2 + 12, r); retRed(c, -W / 2 + 3, -12, W - 6, L2 + 12, 26); contorno(c, 3.5);
  /* punho */
  c.fillStyle = 'rgba(0,0,0,0.18)'; c.fillRect(-W / 2 + 4, L2 - 18, W - 8, 10);
  /* mão */
  c.translate(0, L2 + 14);
  if (mao === 'aberta') {
    c.fillStyle = pele; elipse(c, 0, 14, 30, 34); c.fill(); contorno(c, 3);
    for (let i = -1; i <= 2; i++) { elipse(c, i * 13 - 4, 46, 6.5, 16, i * 0.12); c.fill(); contorno(c, 2.5); }
    elipse(c, -30, 12, 8, 17, 0.8); c.fill(); contorno(c, 2.5);
  } else {
    /* rodada 4: colher na mão fechada (jantar); o cabo atravessa o punho e a concha fica além dos dedos */
    if (mao === 'colher' || mao === 'colherCheia') { c.fillStyle = '#c9ccd2'; retRed(c, -6, -30, 12, 100, 6); c.fill(); contorno(c, 2.5); elipse(c, 0, 92, 20, 28); c.fill(); contorno(c, 3);
      if (mao === 'colherCheia') { c.fillStyle = '#a8662e'; elipse(c, 0, 94, 15, 18); c.fill(); c.fillStyle = '#e8c24a'; elipse(c, -5, 88, 6, 6); c.fill(); } }
    c.fillStyle = pele; elipse(c, 0, 12, 28, 28); c.fill(); contorno(c, 3);
    c.strokeStyle = 'rgba(80,40,30,0.5)'; c.lineWidth = 2; for (let i = -1; i <= 1; i++) { c.beginPath(); c.moveTo(i * 10, 8); c.lineTo(i * 10, 30); c.stroke(); }
  }
  c.restore();
}

/* cabeça vista de frente. o = opções; a = animação {boca 0..1, olhar [-1..1], piscar 0..1} */
function cabeca(c, o, a, r) {
  const x = 250, y = 175, RX = 112 * (o.largo || 1), RY = 122 * (o.alto || 1), pele = o.pele;
  /* orelhas */
  for (const s of [-1, 1]) { c.fillStyle = pele; elipse(c, x + s * (RX - 4), y + 12, 22, 30); c.fill(); contorno(c, 3.5); c.strokeStyle = 'rgba(120,60,40,0.5)'; c.lineWidth = 3; c.beginPath(); c.arc(x + s * (RX - 2), y + 12, 11, s > 0 ? -1.2 : 1.9, s > 0 ? 1.2 : 4.3); c.stroke(); }
  /* cabelo de trás (cachos e curtos ficam atrás da cabeça) */
  cabeloTras(c, o, x, y, RX, RY, r);
  /* rosto */
  elipse(c, x, y, RX, RY); c.fillStyle = pele; c.fill();
  c.save(); elipse(c, x, y, RX, RY); c.clip();
  const g = c.createRadialGradient(x - 30, y - 40, 20, x, y, RX * 1.15); g.addColorStop(0, 'rgba(255,240,220,0.18)'); g.addColorStop(1, 'rgba(110,50,30,0.22)'); c.fillStyle = g; c.fillRect(x - RX, y - RY, RX * 2, RY * 2);
  /* barba por fazer: pontilhado */
  const rr = rng(o.seed * 7 + 1);
  for (let i = 0; i < (o.barba ? 0 : 55); i++) { const ang = 0.25 + rr() * (Math.PI - 0.5), d = 0.62 + rr() * 0.36; const px = x + Math.cos(ang) * RX * d * 0.92, py = y + 52 + Math.sin(ang) * RY * d * 0.55; c.fillStyle = `rgba(70,45,35,${0.25 + rr() * 0.35})`; elipse(c, px, py, 1.6 + rr() * 2, 1.6 + rr() * 2); c.fill(); }
  /* barba cheia */
  if (o.barba) { c.fillStyle = o.corBarba || '#77736c'; c.beginPath(); c.moveTo(x - RX, y + 5); c.quadraticCurveTo(x - RX + 10, y + RY + 10, x, y + RY + 18); c.quadraticCurveTo(x + RX - 10, y + RY + 10, x + RX, y + 5); c.lineTo(x + RX, y + RY); c.lineTo(x - RX, y + RY); c.closePath(); c.fill();
    c.fillStyle = pele; elipse(c, x, y + 58, 34, 20); c.fill();
    for (let i = 0; i < 260; i++) { const px = x + (rr() - 0.5) * RX * 2, py = y + 20 + rr() * RY; c.fillStyle = `rgba(${rr() < 0.5 ? '40,38,36' : '170,168,160'},0.45)`; c.fillRect(px, py, 2, 3); } }
  c.restore();
  elipse(c, x, y, RX, RY); contorno(c, 4);
  /* bochechas */
  for (const s of [-1, 1]) { const b = c.createRadialGradient(x + s * 66, y + 42, 2, x + s * 66, y + 42, 30); b.addColorStop(0, 'rgba(240,110,110,0.55)'); b.addColorStop(1, 'rgba(240,110,110,0)'); c.fillStyle = b; c.fillRect(x + s * 66 - 30, y + 12, 60, 60); }
  /* rugas de canto de olho (mais velhos) */
  if (o.velho) { c.strokeStyle = 'rgba(110,60,40,0.55)'; c.lineWidth = 2; for (const s of [-1, 1]) for (let k = -1; k <= 1; k++) { c.beginPath(); c.moveTo(x + s * 80, y - 10 + k * 9); c.lineTo(x + s * 96, y - 12 + k * 13); c.stroke(); } c.beginPath(); c.moveTo(x - 30, y + 40); c.quadraticCurveTo(x - 36, y + 58, x - 28, y + 72); c.moveTo(x + 30, y + 40); c.quadraticCurveTo(x + 36, y + 58, x + 28, y + 72); c.stroke(); }
  /* olhos */
  const oy = y - 8, ox = 44, pisc = a.piscar || 0;
  for (const s of [-1, 1]) {
    const ex = x + s * ox; c.fillStyle = '#fbf8f0'; elipse(c, ex, oy, 32, 36 * (1 - pisc * 0.92)); c.fill(); contorno(c, 4);
    if (pisc < 0.6) {
      c.save(); elipse(c, ex, oy, 32, 36 * (1 - pisc)); c.clip();
      const ix = ex + (a.olhar || 0) * 9, iy = oy + 4; c.fillStyle = o.iris || '#6b4a2b'; elipse(c, ix, iy, 15, 15); c.fill();
      c.fillStyle = '#111'; elipse(c, ix, iy, 7.5, 7.5); c.fill(); c.fillStyle = '#fff'; elipse(c, ix - 4, iy - 5, 3.6, 3.6); c.fill();
      c.restore();
    }
    /* pálpebra de cima mais grossa */
    c.beginPath(); c.ellipse(ex, oy, 32, 36 * (1 - pisc * 0.92), 0, Math.PI * 1.08, Math.PI * 1.92); c.lineWidth = 6; c.strokeStyle = TINTA; c.stroke();
  }
  /* sobrancelhas */
  const humor = { brava: 0.32, neutra: 0, preocupada: -0.3, alegre: -0.12 }[o.humor || 'neutra'];
  c.fillStyle = o.corSobrancelha || '#3b2a20';
  for (const s of [-1, 1]) { c.save(); c.translate(x + s * 46, oy - 54 + Math.abs(humor) * 4); c.rotate(s * humor); retRed(c, -30, -7, 60, 13, 7); c.fill(); c.restore(); }
  /* nariz (o.nariz = escala) */
  const nz = o.nariz || 1;
  c.fillStyle = 'rgba(190,110,90,0.55)'; elipse(c, x, y + 32, 13 * nz, 11 * nz); c.fill(); c.fillStyle = 'rgba(255,240,230,0.5)'; elipse(c, x - 4, y + 28, 4, 3); c.fill();
  /* bigode */
  if (o.bigode) { const bc = o.corBigode || o.corCabelo || '#3b2a20', by = y + 52, bl = o.bigode === 'grosso' ? 1.25 : o.bigode === 'fino' ? 0.75 : 1;
    c.fillStyle = bc; c.beginPath(); c.moveTo(x - 44 * bl, by + 12); c.bezierCurveTo(x - 36 * bl, by - 10, x - 8, by - 10, x, by - 2); c.bezierCurveTo(x + 8, by - 10, x + 36 * bl, by - 10, x + 44 * bl, by + 12); c.bezierCurveTo(x + 24, by + 8, x + 8, by + 6, x, by + 6); c.bezierCurveTo(x - 8, by + 6, x - 24, by + 8, x - 44 * bl, by + 12); c.fill(); contorno(c, 2.5); }
  /* boca */
  const bo = a.boca || 0, my = y + 70;
  if (bo < 0.08) { c.strokeStyle = TINTA; c.lineWidth = 4; c.lineCap = 'round'; c.beginPath(); if (o.humor === 'alegre') { c.arc(x, my - 10, 18, 0.3, Math.PI - 0.3); } else if (o.humor === 'preocupada') { c.moveTo(x - 16, my); c.quadraticCurveTo(x - 8, my - 6, x, my); c.quadraticCurveTo(x + 8, my + 6, x + 16, my); } else { c.moveTo(x - 14, my); c.quadraticCurveTo(x, my + 3, x + 14, my); } c.stroke(); }
  else { c.fillStyle = '#5a1a18'; elipse(c, x, my, 15 + bo * 6, 4 + bo * 16); c.fill(); contorno(c, 3.5); c.save(); elipse(c, x, my, 15 + bo * 6, 4 + bo * 16); c.clip(); c.fillStyle = '#fff'; c.fillRect(x - 12, my - 4 - bo * 16, 24, 7); c.fillStyle = '#d4605a'; elipse(c, x, my + 4 + bo * 14, 11, 7); c.fill(); c.restore(); }
  /* óculos redondos */
  if (o.oculos) { c.save(); c.strokeStyle = '#1a1410'; c.lineWidth = 5; for (const s of [-1, 1]) { c.beginPath(); c.arc(x + s * 44, oy, 38, 0, Math.PI * 2); c.stroke(); c.fillStyle = 'rgba(200,220,235,0.16)'; c.fill(); c.fillStyle = 'rgba(255,255,255,0.35)'; c.beginPath(); c.ellipse(x + s * 44 - 14, oy - 16, 10, 5, -0.6, 0, 7); c.fill(); }
    c.beginPath(); c.moveTo(x - 7, oy - 4); c.quadraticCurveTo(x, oy - 12, x + 7, oy - 4); c.stroke(); for (const s of [-1, 1]) { c.beginPath(); c.moveTo(x + s * 82, oy - 6); c.lineTo(x + s * (RX - 2), oy - 12); c.stroke(); } c.restore(); }
  /* suor */
  if (a.suor) { c.fillStyle = 'rgba(200,230,255,0.85)'; for (const [dx, dy, k] of [[-70, -70, 1], [78, -40, 0.8], [-88, 20, 0.7]]) { const yy = y + dy + (a.suor * 40 * k) % 30; c.beginPath(); c.moveTo(x + dx, yy - 12); c.quadraticCurveTo(x + dx + 8, yy + 4, x + dx, yy + 8); c.quadraticCurveTo(x + dx - 8, yy + 4, x + dx, yy - 12); c.fill(); } }
  /* cabelo da frente / chapéu */
  cabeloFrente(c, o, x, y, RX, RY, r);
}

/* quepe de oficial: copa larga, faixa colorida, pala preta brilhante */
function quepe(c, x, y, RX, RY, o) {
  y -= 26; /* pala acima das sobrancelhas: olhos sempre visíveis */
  const copa = o.corQuepe || '#2e3a5c', faixa = o.corFaixa || '#9c1c1c';
  c.fillStyle = copa; c.beginPath(); c.moveTo(x - RX - 30, y - RY + 40); c.quadraticCurveTo(x - RX - 20, y - RY - 40, x, y - RY - 44); c.quadraticCurveTo(x + RX + 20, y - RY - 40, x + RX + 30, y - RY + 40); c.closePath(); c.fill(); contorno(c, 4);
  c.fillStyle = 'rgba(255,255,255,0.08)'; elipse(c, x - 30, y - RY - 14, 60, 14); c.fill();
  c.fillStyle = faixa; retRed(c, x - RX - 8, y - RY + 30, RX * 2 + 16, 30, 6); c.fill(); contorno(c, 3);
  c.fillStyle = '#c9a23a'; elipse(c, x, y - RY + 45, 10, 10); c.fill(); contorno(c, 2);
  c.fillStyle = '#121214'; c.beginPath(); c.moveTo(x - RX + 4, y - RY + 60); c.quadraticCurveTo(x, y - RY + 98, x + RX - 4, y - RY + 60); c.quadraticCurveTo(x, y - RY + 74, x - RX + 4, y - RY + 60); c.fill(); contorno(c, 3);
  c.fillStyle = 'rgba(255,255,255,0.25)'; elipse(c, x - 30, y - RY + 72, 26, 4, 0.1); c.fill();
}

function cabeloTras(c, o, x, y, RX, RY, r) {
  if (o.cabelo === 'cachos') { c.fillStyle = o.corCabelo; elipse(c, x, y - 18, RX + 18, RY - 6); c.fill(); }
  if (o.cabelo === 'longo') { c.fillStyle = o.corCabelo; retRed(c, x - RX - 10, y - RY + 10, RX * 2 + 20, RY * 2 + 30, 60); c.fill(); contorno(c, 3.5); }
}
function cachos(c, x, y, RX, RY, cor, seed, limiteY) {
  const r = rng(seed);
  for (let i = 0; i < 230; i++) {
    const ang = Math.PI + r() * Math.PI * 1.0 + (r() < 0.3 ? (r() - 0.5) * 1.4 : 0), d = 0.78 + r() * 0.3;
    const px = x + Math.cos(ang) * (RX + 6) * d, py = y - 10 + Math.sin(ang) * (RY + 4) * d; if (py > limiteY) continue;
    c.fillStyle = cor; elipse(c, px, py, 10, 10); c.fill();
    c.strokeStyle = 'rgba(40,35,30,0.75)'; c.lineWidth = 2; c.beginPath(); c.arc(px, py, 7 + r() * 3, r() * 6, r() * 6 + 4.6); c.stroke();
  }
}
function cabeloFrente(c, o, x, y, RX, RY, r) {
  const cor = o.corCabelo || '#5a3a22';
  switch (o.cabelo) {
    case 'cachos': cachos(c, x, y, RX, RY, cor, o.seed, y + 10); break;
    case 'curto': {
      c.fillStyle = cor; c.beginPath(); c.ellipse(x, y - 12, RX + 4, RY - 4, 0, Math.PI * 1.02, Math.PI * 1.98); c.quadraticCurveTo(x + RX * 0.5, y - RY * 0.55, x + 10, y - RY * 0.62); c.quadraticCurveTo(x - 30, y - RY * 0.45, x - RX + 2, y - 20); c.closePath(); c.fill(); contorno(c, 3.5);
      c.strokeStyle = 'rgba(0,0,0,0.25)'; c.lineWidth = 2; for (let i = 0; i < 18; i++) { const px = x - RX + 20 + i * 11; c.beginPath(); c.moveTo(px, y - RY + 20); c.lineTo(px + 6, y - RY * 0.5); c.stroke(); }
      for (const s of [-1, 1]) { c.fillStyle = cor; retRed(c, x + s * (RX - 6) - 9, y - 40, 18, 46, 8); c.fill(); }
      break; }
    case 'bone': {
      for (const s of [-1, 1]) { c.fillStyle = o.corCabelo || '#8c8a84'; retRed(c, x + s * (RX - 8) - 12, y - 46, 24, 56, 10); c.fill(); }
      c.fillStyle = o.corBone || '#26272b'; c.beginPath(); c.ellipse(x, y - RY + 34, RX + 34, 52, 0, Math.PI, 0); c.lineTo(x + RX + 34, y - RY + 46); c.quadraticCurveTo(x, y - RY + 70, x - RX - 34, y - RY + 46); c.closePath(); c.fill(); contorno(c, 4);
      c.fillStyle = 'rgba(255,255,255,0.08)'; elipse(c, x - 30, y - RY + 4, 60, 18); c.fill();
      c.fillStyle = 'rgba(0,0,0,0.45)'; c.beginPath(); c.ellipse(x, y - RY + 58, RX + 20, 16, 0, 0, Math.PI); c.fill();
      c.fillStyle = '#111'; elipse(c, x, y - RY + 14, 5, 5); c.fill();
      break; }
    case 'lenco': {
      c.fillStyle = o.corLenco || '#b3241b'; c.beginPath(); c.moveTo(x - RX - 14, y + 10); c.quadraticCurveTo(x - RX - 10, y - RY - 30, x, y - RY - 22); c.quadraticCurveTo(x + RX + 10, y - RY - 30, x + RX + 14, y + 10); c.quadraticCurveTo(x, y - RY * 0.45, x - RX - 14, y + 10); c.fill(); contorno(c, 4);
      const rr = rng(o.seed + 5); c.fillStyle = 'rgba(255,240,220,0.85)'; for (let i = 0; i < 40; i++) { const a = Math.PI + rr() * Math.PI, d = 0.7 + rr() * 0.35; elipse(c, x + Math.cos(a) * RX * d, y - 10 + Math.sin(a) * RY * d, 3, 3); c.fill(); }
      c.fillStyle = o.corCabelo || '#5a3a22'; c.beginPath(); c.ellipse(x, y - RY * 0.42, RX * 0.7, 26, 0, Math.PI, 0); c.fill();
      break; }
    case 'gorro': {
      c.fillStyle = o.corCabelo || '#a2643a'; c.beginPath(); c.ellipse(x, y - 30, RX + 10, RY - 8, 0, Math.PI * 1.05, Math.PI * 1.95); c.lineTo(x + RX + 8, y - 34); c.lineTo(x - RX - 8, y - 34); c.closePath(); c.fill(); contorno(c, 4);
      c.save(); c.clip(); c.strokeStyle = 'rgba(60,30,10,0.45)'; c.lineWidth = 3; for (let i = -RX - 10; i < RX + 10; i += 10) { c.beginPath(); c.moveTo(x + i, y - RY - 30); c.lineTo(x + i * 1.05, y - 30); c.stroke(); } c.restore();
      retRed(c, x - RX - 10, y - 58, RX * 2 + 20, 26, 12); c.fillStyle = o.corCabelo || '#a2643a'; c.fill(); contorno(c, 3.5);
      c.fillStyle = '#8a5a2e'; c.beginPath(); c.moveTo(x - 10, y - 34); c.quadraticCurveTo(x + 12, y - 4, x + 2, y + 2); c.quadraticCurveTo(x + 4, y - 20, x - 22, y - 32); c.fill();
      break; }
    case 'repartido': { /* risca de lado, topete curto */
      c.fillStyle = cor; c.beginPath(); c.ellipse(x, y - 14, RX + 6, RY - 2, 0, Math.PI * 1.0, Math.PI * 2.0); c.quadraticCurveTo(x + RX * 0.6, y - RY * 0.5, x - 20, y - RY * 0.55); c.quadraticCurveTo(x - RX * 0.7, y - RY * 0.35, x - RX - 4, y - 10); c.closePath(); c.fill(); contorno(c, 3.5);
      c.strokeStyle = 'rgba(255,255,255,0.18)'; c.lineWidth = 3; c.beginPath(); c.moveTo(x - 40, y - RY + 6); c.quadraticCurveTo(x - 46, y - RY * 0.7, x - 38, y - RY * 0.58); c.stroke();
      c.strokeStyle = 'rgba(0,0,0,0.25)'; c.lineWidth = 2; for (let i = 0; i < 12; i++) { c.beginPath(); c.moveTo(x - 34 + i * 12, y - RY + 10); c.quadraticCurveTo(x + i * 10, y - RY * 0.75, x + 40 + i * 6, y - RY * 0.6); c.stroke(); }
      for (const s of [-1, 1]) { c.fillStyle = cor; retRed(c, x + s * (RX - 4) - 10, y - 46, 20, 54, 8); c.fill(); }
      break; }
    case 'paraTras': { /* volumoso, penteado para trás, testa alta */
      c.fillStyle = cor; c.beginPath(); c.ellipse(x, y - 30, RX + 16, RY - 2, 0, Math.PI * 1.0, Math.PI * 2.0); c.quadraticCurveTo(x + RX * 0.5, y - RY * 0.78, x, y - RY * 0.8); c.quadraticCurveTo(x - RX * 0.5, y - RY * 0.78, x - RX - 16, y - 30); c.closePath(); c.fill(); contorno(c, 3.5);
      c.strokeStyle = 'rgba(0,0,0,0.25)'; c.lineWidth = 2.5; for (let i = -5; i <= 5; i++) { c.beginPath(); c.moveTo(x + i * 18, y - RY * 0.8); c.quadraticCurveTo(x + i * 22, y - RY - 10, x + i * 14, y - RY - 30); c.stroke(); }
      for (const s of [-1, 1]) { c.fillStyle = cor; retRed(c, x + s * (RX - 2) - 12, y - 50, 24, 62, 10); c.fill(); }
      break; }
    case 'longo': { /* heroi_hitler: franja e topo da cabeça (antes o 'longo' só tinha a parte de trás e a testa ficava careca) */
      c.fillStyle = cor; c.beginPath(); c.ellipse(x, y - 16, RX + 8, RY - 2, 0, Math.PI * 1.0, Math.PI * 2.0); c.quadraticCurveTo(x + RX * 0.55, y - RY * 0.42, x, y - RY * 0.5); c.quadraticCurveTo(x - RX * 0.55, y - RY * 0.42, x - RX - 8, y - 16); c.closePath(); c.fill(); contorno(c, 3.5);
      c.strokeStyle = 'rgba(0,0,0,0.22)'; c.lineWidth = 2; for (let i = -4; i <= 4; i++) { c.beginPath(); c.moveTo(x + i * 6, y - RY + 4); c.quadraticCurveTo(x + i * 20, y - RY * 0.8, x + i * 26, y - RY * 0.5); c.stroke(); }
      break; }
    case 'chapeu': { /* heroi_salazar: chapéu de feltro (copa com vinco, fita e aba larga), para os agentes */
      for (const s of [-1, 1]) { c.fillStyle = cor; retRed(c, x + s * (RX - 6) - 10, y - 44, 20, 50, 8); c.fill(); }
      const cc = o.corChapeu || '#2a2620', yb = y - RY + 50;
      c.fillStyle = cc; c.beginPath(); c.ellipse(x, yb, RX + 52, 22, 0, 0, Math.PI * 2); c.fill(); contorno(c, 4);
      c.beginPath(); c.moveTo(x - RX + 4, yb); c.quadraticCurveTo(x - RX + 2, y - RY - 40, x - 30, y - RY - 44); c.quadraticCurveTo(x, y - RY - 28, x + 30, y - RY - 44); c.quadraticCurveTo(x + RX - 2, y - RY - 40, x + RX - 4, yb); c.closePath(); c.fill(); contorno(c, 4);
      c.fillStyle = o.corFita || '#121214'; c.beginPath(); c.moveTo(x - RX + 4, yb - 2); c.lineTo(x + RX - 4, yb - 2); c.lineTo(x + RX - 6, yb - 26); c.lineTo(x - RX + 6, yb - 26); c.closePath(); c.fill();
      c.fillStyle = 'rgba(255,255,255,0.1)'; elipse(c, x - 34, y - RY - 10, 30, 14); c.fill();
      break; }
    case 'quepe': for (const s of [-1, 1]) { c.fillStyle = cor; retRed(c, x + s * (RX - 6) - 10, y - 40, 20, 46, 8); c.fill(); } quepe(c, x, y, RX, RY, o); break;
    case 'coroa': { c.fillStyle = cor; c.beginPath(); c.ellipse(x, y - 20, RX + 4, RY - 6, 0, Math.PI * 1.05, Math.PI * 1.95); c.fill();
      c.fillStyle = '#d9a92a'; c.beginPath(); c.moveTo(x - RX - 6, y - RY + 40); for (let i = 0; i <= 6; i++) { const xx = x - RX - 6 + i * (RX * 2 + 12) / 6; c.lineTo(xx, y - RY + (i % 2 ? -10 : -50)); } c.lineTo(x + RX + 6, y - RY + 40); c.closePath(); c.fill(); contorno(c, 3.5);
      for (let i = 0; i < 4; i++) { c.fillStyle = ['#c0231b', '#2a5ac0', '#c0231b', '#2a9a50'][i]; elipse(c, x - 60 + i * 40, y - RY + 20, 9, 9); c.fill(); } break; }
    default: break;
  }
}

/* cabeça vista de trás */
function cabecaCostas(c, o, r) {
  const x = 250, y = 175, RX = 112, RY = 122;
  for (const s of [-1, 1]) { c.fillStyle = o.pele; elipse(c, x + s * (RX - 4), y + 14, 22, 30); c.fill(); contorno(c, 3.5); }
  elipse(c, x, y, RX, RY); c.fillStyle = o.pele; c.fill(); contorno(c, 4);
  const cor = o.corCabelo || '#5a3a22';
  if (o.cabelo === 'lenco') { c.fillStyle = o.corLenco || '#b3241b'; elipse(c, x, y - 8, RX + 10, RY + 2); c.fill(); contorno(c, 4); c.beginPath(); c.moveTo(x - 40, y + RY - 20); c.lineTo(x, y + RY + 60); c.lineTo(x + 40, y + RY - 20); c.fill(); contorno(c, 3.5);
    const rr = rng(o.seed + 5); c.fillStyle = 'rgba(255,240,220,0.85)'; for (let i = 0; i < 50; i++) { elipse(c, x + (rr() - 0.5) * RX * 1.6, y + (rr() - 0.6) * RY * 1.5, 3, 3); c.fill(); } return; }
  if (o.cabelo === 'bone') { c.fillStyle = o.corCabelo || '#8c8a84'; elipse(c, x, y + 20, RX - 6, RY - 20); c.fill(); c.fillStyle = o.corBone || '#26272b'; c.beginPath(); c.ellipse(x, y - RY + 40, RX + 26, 60, 0, Math.PI, 0); c.closePath(); c.fill(); contorno(c, 4); return; }
  if (o.cabelo === 'chapeu') { c.fillStyle = cor; elipse(c, x, y + 20, RX - 6, RY - 20); c.fill(); const cc = o.corChapeu || '#2a2620';
    c.fillStyle = cc; c.beginPath(); c.ellipse(x, y - RY + 50, RX + 52, 22, 0, 0, Math.PI * 2); c.fill(); contorno(c, 4); c.beginPath(); c.ellipse(x, y - RY + 30, RX - 6, 60, 0, Math.PI, 0); c.closePath(); c.fill(); contorno(c, 4);
    c.fillStyle = o.corFita || '#121214'; c.fillRect(x - RX + 8, y - RY + 24, RX * 2 - 16, 24); return; }
  if (o.cabelo === 'gorro') { c.fillStyle = cor; elipse(c, x, y - 18, RX + 6, RY - 10); c.fill(); contorno(c, 4); return; }
  if (o.cabelo === 'quepe') { c.fillStyle = cor; elipse(c, x, y + 10, RX - 4, RY - 16); c.fill(); quepe(c, x, y, RX, RY, o); c.fillStyle = o.corQuepe || '#2e3a5c'; c.beginPath(); c.ellipse(x, y - RY + 60, RX + 8, 20, 0, 0, Math.PI); c.fill(); return; }
  if (o.cabelo === 'cachos') { c.fillStyle = cor; elipse(c, x, y - 4, RX + 10, RY + 2); c.fill(); cachos(c, x, y + 60, RX, RY + 60, cor, o.seed, y + RY); return; }
  c.fillStyle = cor; elipse(c, x, y - 6, RX + 4, RY - 4); c.fill(); contorno(c, 4);
  c.strokeStyle = 'rgba(0,0,0,0.22)'; c.lineWidth = 2; for (let i = 0; i < 26; i++) { const a = Math.PI * (0.15 + i / 26 * 0.7); c.beginPath(); c.moveTo(x, y - RY + 30); c.lineTo(x + Math.cos(a) * RX, y - RY + 30 + Math.sin(a) * RY * 1.4); c.stroke(); }
}

/* tronco e pernas */
function corpo(c, o, a, r) {
  const R = roupaDe(o), x = 250, top = 300, bot = 640;
  /* pernas */
  if (!o.sentado) { c.fillStyle = R.calca; for (const s of [-1, 1]) { retRed(c, x + s * 58 - 44, bot - 20, 88, 320, 14); c.fill(); contorno(c, 3.5); } c.fillStyle = '#16120f'; for (const s of [-1, 1]) { elipse(c, x + s * 62, bot + 310, 56, 26); c.fill(); } }
  /* pescoço */
  c.fillStyle = o.pele; retRed(c, x - 32, top - 20, 64, 60, 10); c.fill(); contorno(c, 3.5);
  c.fillStyle = 'rgba(110,50,30,0.25)'; c.fillRect(x - 30, top - 18, 60, 14);
  /* tronco */
  const forma = () => { c.beginPath(); c.moveTo(x - 128, top + 50); c.quadraticCurveTo(x - 126, top + 10, x - 80, top + 6); c.lineTo(x + 80, top + 6); c.quadraticCurveTo(x + 126, top + 10, x + 128, top + 50); c.lineTo(x + 118, bot + 10); c.lineTo(x - 118, bot + 10); c.closePath(); };
  forma(); c.fillStyle = R.base; c.fill();
  c.save(); forma(); c.clip();
  if (o.roupa === 'listras') { c.fillStyle = R.faixa; for (let yy = top + 30; yy < bot + 10; yy += 34) c.fillRect(x - 140, yy, 280, 15); }
  if (o.roupa === 'acolchoado') { for (let yy = top + 40; yy < bot + 10; yy += 30) { c.fillStyle = 'rgba(0,0,0,0.28)'; c.fillRect(x - 140, yy, 280, 3); c.fillStyle = 'rgba(255,255,220,0.07)'; c.fillRect(x - 140, yy - 16, 280, 9); } }
  if (o.roupa === 'colete') { c.fillStyle = R.camisa; c.fillRect(x - 140, top, 280, bot); c.fillStyle = R.base; c.beginPath(); c.moveTo(x - 128, top + 20); c.lineTo(x - 30, top + 20); c.lineTo(x, top + 150); c.lineTo(x + 30, top + 20); c.lineTo(x + 128, top + 20); c.lineTo(x + 128, bot + 10); c.lineTo(x - 128, bot + 10); c.fill(); c.fillStyle = '#7a2420'; c.beginPath(); c.moveTo(x - 10, top + 20); c.lineTo(x + 10, top + 20); c.lineTo(x + 14, top + 130); c.lineTo(x, top + 150); c.lineTo(x - 14, top + 130); c.fill(); }
  if (o.roupa === 'vestido') { c.fillStyle = R.xale; c.beginPath(); c.moveTo(x - 135, top + 10); c.lineTo(x + 135, top + 10); c.lineTo(x, top + 260); c.closePath(); c.fill(); const rr = rng(o.seed + 9); for (let i = 0; i < 60; i++) { c.fillStyle = rr() < 0.5 ? '#e8b437' : '#f3e6c8'; const px = x + (rr() - 0.5) * 240, py = top + 10 + rr() * 240 * (1 - Math.abs(px - x) / 135); elipse(c, px, py, 4, 4); c.fill(); } }
  if (o.roupa === 'sueter') { for (let xx = x - 140; xx < x + 140; xx += 12) { c.fillStyle = 'rgba(0,0,0,0.16)'; c.fillRect(xx, top, 3, bot); c.fillStyle = 'rgba(255,230,190,0.07)'; c.fillRect(xx + 5, top, 4, bot); } c.fillStyle = 'rgba(0,0,0,0.2)'; c.fillRect(x - 140, bot - 30, 280, 6); }
  if (o.roupa === 'terno' && !o.costas) { c.fillStyle = R.camisa; c.beginPath(); c.moveTo(x - 46, top + 4); c.lineTo(x + 46, top + 4); c.lineTo(x, top + 190); c.closePath(); c.fill();
    c.fillStyle = R.gravata; c.beginPath(); c.moveTo(x - 12, top + 14); c.lineTo(x + 12, top + 14); c.lineTo(x + 16, top + 150); c.lineTo(x, top + 175); c.lineTo(x - 16, top + 150); c.fill();
    for (const s of [-1, 1]) { c.fillStyle = 'rgba(0,0,0,0.25)'; c.beginPath(); c.moveTo(x + s * 46, top + 4); c.lineTo(x + s * 80, top + 40); c.lineTo(x + s * 50, top + 70); c.lineTo(x + s * 6, top + 200); c.closePath(); c.fill(); } }
  if (o.roupa === 'casaco') { c.fillStyle = 'rgba(255,255,255,0.05)'; for (let xx = x - 140; xx < x + 140; xx += 22) c.fillRect(xx, top, 6, bot); }
  if (o.roupa === 'tunica' && !o.costas) { c.fillStyle = 'rgba(0,0,0,0.18)'; c.fillRect(x - 6, top + 10, 12, bot - top); for (const s of [-1, 1]) { retRed(c, x + s * 68 - 42, top + 70, 84, 70, 6); c.fillStyle = 'rgba(0,0,0,0.14)'; c.fill(); c.strokeStyle = 'rgba(40,30,20,0.7)'; c.lineWidth = 3; c.stroke(); c.fillStyle = '#7a775f'; retRed(c, x + s * 68 - 44, top + 62, 88, 24, 6); c.fill(); c.stroke(); } for (let k = 0; k < 5; k++) { c.fillStyle = '#d4b45a'; elipse(c, x, top + 40 + k * 62, 7, 7); c.fill(); } }
  trama(c, x - 140, top, 280, bot - top + 20, r, 0.1);
  /* sombra no pé do tronco */
  const g = c.createLinearGradient(0, top, 0, bot + 10); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,0.25)'); c.fillStyle = g; c.fillRect(x - 140, top, 280, bot - top + 20);
  c.restore(); forma(); contorno(c, 4);
  /* casaco longo: aba até o joelho, cinto com fivela */
  if (o.roupa === 'casaco') { c.fillStyle = R.base; c.beginPath(); c.moveTo(x - 118, bot); c.lineTo(x - 132, bot + 210); c.lineTo(x + 132, bot + 210); c.lineTo(x + 118, bot); c.closePath(); c.fill(); contorno(c, 4);
    if (!o.costas) { c.strokeStyle = TINTA; c.lineWidth = 3; c.beginPath(); c.moveTo(x + 10, top + 30); c.lineTo(x + 6, bot + 210); c.stroke(); for (let k = 0; k < 4; k++) { c.fillStyle = '#4a4c52'; elipse(c, x - 22, top + 70 + k * 80, 8, 8); c.fill(); elipse(c, x + 40, top + 70 + k * 80, 8, 8); c.fill(); }
      for (const s of [-1, 1]) { c.fillStyle = '#25272f'; c.beginPath(); c.moveTo(x + s * 40, top + 2); c.lineTo(x + s * 110, top + 20); c.lineTo(x + s * 70, top + 110); c.closePath(); c.fill(); contorno(c, 3); } }
    c.fillStyle = '#121216'; c.fillRect(x - 122, bot - 70, 244, 30); c.strokeStyle = '#8a8c90'; c.lineWidth = 4; c.strokeRect(x - 20, bot - 72, 40, 34); }
  if (o.roupa === 'tunica') { c.fillStyle = '#6e5a3a'; c.fillRect(x - 122, bot - 60, 244, 26); c.fillStyle = '#c9a23a'; retRed(c, x - 22, bot - 64, 44, 34, 4); c.fill(); contorno(c, 2.5);
    if (!o.costas) { c.fillStyle = R.base; retRed(c, x - 60, top - 18, 120, 40, 10); c.fill(); contorno(c, 3); } }
  /* detalhes da frente */
  if (!o.costas) {
    if (o.roupa === 'listras') {
      c.fillStyle = '#f4f0e6'; retRed(c, x - 52, top - 4, 104, 34, 14); c.fill(); contorno(c, 3);
      c.fillStyle = '#f4f0e6'; retRed(c, x - 16, top + 26, 32, 110, 6); c.fill(); contorno(c, 2.5);
      for (let k = 0; k < 3; k++) { c.fillStyle = '#ddd6c8'; elipse(c, x, top + 46 + k * 32, 7, 7); c.fill(); contorno(c, 2); }
      for (const s of [-1, 1]) { c.fillStyle = '#6b4126'; c.beginPath(); c.moveTo(x + s * 70, top + 6); c.lineTo(x + s * 96, top + 6); c.lineTo(x + s * 92, bot + 10); c.lineTo(x + s * 66, bot + 10); c.closePath(); c.fill(); contorno(c, 3); costura(c, [[x + s * 81, top + 10], [x + s * 79, bot + 6]]); c.fillStyle = '#9da3aa'; retRed(c, x + s * 79 - 16, bot - 40, 32, 22, 4); c.fill(); contorno(c, 2.5); }
    }
    if (o.roupa === 'jaqueta' || o.roupa === 'farda') {
      c.fillStyle = '#e6dcc4'; c.beginPath(); c.moveTo(x - 44, top + 4); c.lineTo(x + 44, top + 4); c.lineTo(x, top + 150); c.closePath(); c.fill(); contorno(c, 3);
      for (const s of [-1, 1]) { c.fillStyle = R.base; c.beginPath(); c.moveTo(x + s * 46, top + 4); c.lineTo(x + s * 96, top + 10); c.lineTo(x + s * 70, top + 80); c.lineTo(x + s * 4, top + 160); c.closePath(); c.fill(); contorno(c, 3); costura(c, [[x + s * 50, top + 14], [x + s * 82, top + 18], [x + s * 62, top + 78]]); }
      c.strokeStyle = TINTA; c.lineWidth = 3; c.beginPath(); c.moveTo(x, top + 150); c.lineTo(x, bot + 8); c.stroke();
      for (let k = 0; k < 3; k++) { c.fillStyle = '#2a2220'; elipse(c, x + 14, top + 190 + k * 110, 11, 11); c.fill(); }
      for (const s of [-1, 1]) { c.fillStyle = 'rgba(0,0,0,0.12)'; retRed(c, x + s * 70 - 40, bot - 110, 80, 80, 6); c.fill(); c.strokeStyle = TINTA; c.lineWidth = 3; c.stroke(); costura(c, [[x + s * 70 - 34, bot - 104], [x + s * 70 + 34, bot - 104]]); }
    }
    if (o.roupa === 'sueter') { c.fillStyle = '#e9e2d2'; c.beginPath(); c.ellipse(x, top + 6, 56, 26, 0, 0, Math.PI); c.fill(); contorno(c, 3); c.fillStyle = R.base; c.beginPath(); c.ellipse(x, top + 2, 70, 16, 0, 0, Math.PI); c.lineTo(x - 70, top - 6); c.fill(); }
    if (o.roupa === 'acolchoado') { c.strokeStyle = TINTA; c.lineWidth = 3; c.beginPath(); c.moveTo(x, top + 20); c.lineTo(x, bot + 8); c.stroke(); for (let k = 0; k < 4; k++) { c.fillStyle = '#151515'; elipse(c, x + 12, top + 60 + k * 80, 9, 9); c.fill(); } c.fillStyle = '#2b2a26'; c.beginPath(); c.moveTo(x - 40, top + 2); c.lineTo(x + 40, top + 2); c.lineTo(x, top + 50); c.fill(); }
  }
}

/* figura inteira: o = { seed, pele, cabelo, corCabelo, roupa, humor, barba, velho, costas, sentado, pose }, a = { boca, braco: [a1,a2, b1,b2], piscar, olhar } */
export function desenharPessoa(c, o, a = {}) {
  const r = rng(o.seed || 1), R = roupaDe(o);
  const br = a.braco || o.braco || [0.12, 0.05, 0.12, 0.05];
  const manga = o.roupa === 'colete' ? R.camisa : o.roupa === 'listras' ? null : R.base;
  const desenhaBraco = (lado, a1, a2) => {
    const cor = manga || R.base;
    if (o.roupa === 'listras') { /* manga listrada: desenha base e listras por cima, retas */
      braco(c, 250 + lado * 118, 336, a1, a2, lado, R.base, o.pele, r, (lado > 0 ? a.maoD : a.maoE) || a.mao || 'aberta');
    } else braco(c, 250 + lado * 118, 336, a1, a2, lado, cor, o.pele, r, (lado > 0 ? a.maoD : a.maoE) || a.mao || 'aberta');
  };
  /* braços atrás quando abaixados, à frente quando a pose cruza o tronco */
  const frenteE = a.frente || br[0] < -0.2, frenteD = a.frente || br[2] < -0.2;
  if (!frenteE) desenhaBraco(-1, br[0], br[1]); if (!frenteD) desenhaBraco(1, br[2], br[3]);
  corpo(c, o, a, r);
  if (o.costas) cabecaCostas(c, o, r); else cabeca(c, o, a, r);
  if (frenteE) desenhaBraco(-1, br[0], br[1]); if (frenteD) desenhaBraco(1, br[2], br[3]);
  /* Salazar: objetos na mão (isqueiro, fósforo, caneta...) desenhados por cima, em coordenadas da figura */
  if (a.depois) a.depois(c);
}
/* cigarro na boca (boca em 250, 245): aceso = brasa */
export function cigarroBoca(c, o, aceso = false) {
  if (o.costas) return; const x = 262, y = 250;
  c.save(); c.translate(x, y); c.rotate(0.22); c.fillStyle = '#f4f1ea'; c.fillRect(0, -5, 78, 10); c.fillStyle = '#d99a4a'; c.fillRect(0, -5, 20, 10);
  c.strokeStyle = '#1b1511'; c.lineWidth = 2.5; c.strokeRect(0, -5, 78, 10);
  if (aceso) { c.fillStyle = '#ff6a1a'; c.fillRect(74, -5, 8, 10); }
  c.restore();
}

/* rodada 4: ângulos do braço para a mão chegar ao ponto (x, y) da figura (500 x 1000). Cotovelo para fora. */
export function bracoAte(lado, x, y) {
  const L1 = 165, L2 = 178, sx = 250 + lado * 118, sy = 336, dx = (x - sx) * lado, dy = y - sy;
  const d = Math.min(L1 + L2 - 1, Math.max(Math.abs(L1 - L2) + 1, Math.hypot(dx, dy))), fi = Math.atan2(dx, dy);
  const al = Math.acos((L1 * L1 + d * d - L2 * L2) / (2 * L1 * d)), a1 = fi + al;
  const ex = Math.sin(a1) * L1, ey = Math.cos(a1) * L1, k = d / Math.hypot(dx, dy) || 1;
  return [a1, Math.atan2(dx * k - ex, dy * k - ey) - a1];
}

/* recorte: plano com textura desenhada. altura em metros da figura (1000 unidades). corte = fração de cima mostrada (1 = inteira).
   devolve { mesh, redesenhar(a) } */
export function recorte(o, { altura = 1.7, corte = 1, res = 1, desfoque = 0, a = {}, sombra = true, largura = 500, pernas = null } = {}) {
  const W = Math.round(largura * res), Hc = Math.round(1000 * corte * res);
  const cv = tela(W + 40 * res, Hc), cx = cv.getContext('2d');
  const desenhar = (an) => {
    cx.setTransform(1, 0, 0, 1, 0, 0); cx.clearRect(0, 0, cv.width, cv.height);
    cx.filter = desfoque ? `blur(${desfoque * res}px)` : 'none';
    cx.setTransform(res, 0, 0, res, 20 * res + (largura - 500) / 2 * res, 0);
    if (o.desenho) o.desenho(cx, an); else desenharPessoa(cx, o, an);
  };
  desenhar(a);
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  const larguraM = altura * (cv.width / res) / 1000, alturaM = altura * corte;
  const geo = new THREE.PlaneGeometry(larguraM, alturaM); geo.translate(0, alturaM / 2, 0);
  const mat = new THREE.MeshStandardMaterial({ map: t, alphaTest: 0.5, transparent: false, roughness: 0.92, metalness: 0, side: THREE.DoubleSide });
  /* rodada 4: nenhum recorte fica transparente, nem os desfocados (antes: alphaTest 0,02 + transparent deixava ver através) */
  const mesh = new THREE.Mesh(geo, mat); mesh.castShadow = sombra; mesh.receiveShadow = true; mesh.userData.recorte = true;
  mesh.customDepthMaterial = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map: t, alphaTest: 0.5 });
  mesh.customDistanceMaterial = new THREE.MeshDistanceMaterial({ map: t, alphaTest: 0.5 });
  /* 18/12 noite, bug "pernas que somem": o sentado era só o tronco (corte 0,66) e, embaixo de mesa de café ou de cadeira, aparecia o vazio.
     Agora ganha coxas (plano deitado, do tronco até o joelho) e canelas (plano em pé, 0,26 m à frente), até o chão. */
  if (corte < 1 && (o.sentado || pernas) && pernas !== false) {
    const calca = (pernas && pernas.calca) || roupaDe(o).calca, assento = (pernas && pernas.assento) || 0.5, u = 1000 / altura;
    const fazer = (Lm, desenho) => { const c2 = tela(cv.width, Math.round(Lm * u * res)), x2 = c2.getContext('2d');
      x2.setTransform(res, 0, 0, res, 20 * res + (largura - 500) / 2 * res, 0); desenho(x2, Lm * u);
      const t2 = new THREE.CanvasTexture(c2); t2.colorSpace = THREE.SRGBColorSpace;
      const m2 = new THREE.Mesh(new THREE.PlaneGeometry(larguraM, Lm), new THREE.MeshStandardMaterial({ map: t2, alphaTest: 0.5, roughness: 0.92, side: THREE.DoubleSide }));
      m2.castShadow = sombra; m2.receiveShadow = true; m2.customDepthMaterial = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map: t2, alphaTest: 0.5 }); return m2; };
    const coxa = fazer(0.3, (c, L) => { c.fillStyle = calca; for (const s of [-1, 1]) { retRed(c, 250 + s * 58 - 52, 0, 104, L, 18); c.fill(); contorno(c, 3.5); } });
    coxa.rotation.x = -Math.PI / 2; coxa.position.set(0, 0.03, 0.13); mesh.add(coxa);
    const Lc = assento + 0.06;
    const canela = fazer(Lc, (c, L) => { c.fillStyle = calca; for (const s of [-1, 1]) { retRed(c, 250 + s * 58 - 50, 0, 100, 90, 22); c.fill(); contorno(c, 3.5); retRed(c, 250 + s * 58 - 44, 40, 88, L - 70, 12); c.fill(); contorno(c, 3.5); }
      c.fillStyle = 'rgba(255,255,255,0.10)'; for (const s of [-1, 1]) { elipse(c, 250 + s * 58, 30, 34, 14); c.fill(); }
      c.fillStyle = '#16120f'; for (const s of [-1, 1]) { elipse(c, 250 + s * 62, L - 28, 54, 28); c.fill(); } });
    canela.position.set(0, 0.04 - Lc / 2, 0.27); mesh.add(canela);
  }
  /* o pé do recorte fica na origem do objeto: posição = ponto no chão */
  return { mesh, redesenhar: (an) => { desenhar(an); t.needsUpdate = true; }, textura: t };
}

/* sorteio de figurantes */
const PELES = ['#f1c7a0', '#e8b48e', '#f3cfae', '#d9a07a', '#eebd96'];
const CABELOS = ['#5a3a22', '#2e2119', '#8c8a84', '#a7a49b', '#6e4a2a', '#3d2b1f'];
export function figurante(seed) {
  const r = rng(seed * 13 + 7), p = (l) => l[Math.floor(r() * l.length)];
  const cabelo = p(['bone', 'bone', 'lenco', 'lenco', 'curto', 'gorro', 'cachos']);
  const roupa = cabelo === 'lenco' ? p(['vestido', 'jaqueta']) : p(['acolchoado', 'jaqueta', 'colete', 'listras']);
  return { seed, pele: p(PELES), cabelo, corCabelo: p(CABELOS), corBone: p(['#26272b', '#3a3c40', '#4a4c50']), corLenco: p(['#b3241b', '#a01d18', '#c0392b']), roupa, barba: cabelo === 'bone' && r() < 0.5, velho: r() < 0.4, humor: p(['neutra', 'neutra', 'alegre', 'preocupada']), iris: p(['#6b4a2b', '#4a6a8a', '#3d5a3a']) };
}

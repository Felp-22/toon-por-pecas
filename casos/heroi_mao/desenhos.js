/* Desenhos 2D do Mao (traço nosso): pardal, gafanhoto, as quatro pragas, percevejo, cartazes e o retrato.
   Cores saturadas e contorno firme: cartaz e retrato nunca desbotados (erro 4). */
import * as THREE from 'three';
import { rng } from './texturas.js';
import { desenharPessoa } from './recortes.js';
import { MAO } from './elenco.js';

const TINTA = '#2a1b14';
export const tela = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
const el = (c, x, y, rx, ry, r = 0) => { c.beginPath(); c.ellipse(x, y, rx, ry, r, 0, Math.PI * 2); };
const ct = (c, lw = 4) => { c.lineWidth = lw; c.strokeStyle = TINTA; c.lineJoin = 'round'; c.stroke(); };
export const textura = (cv) => { const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; };
const CHINES = '"Microsoft YaHei", "SimHei", "Noto Sans SC", sans-serif';

/* ---------- pardal de perfil, olhando para a direita. asa: 0 = asa para cima, 1 = para baixo; pousado = asa fechada ---------- */
export function pardal(c, { asa = 0.5, pousado = false, cansado = false } = {}) {
  c.save();
  /* cauda */
  c.fillStyle = '#5a3a22'; c.beginPath(); c.moveTo(70, 112); c.lineTo(10, 100 + (pousado ? 30 : 6)); c.lineTo(16, 128 + (pousado ? 24 : 0)); c.closePath(); c.fill(); ct(c, 3);
  /* corpo */
  c.fillStyle = '#b07a48'; el(c, 120, 112, 62, 40, -0.12); c.fill(); ct(c, 3.5);
  c.fillStyle = '#e6d8bc'; el(c, 130, 130, 44, 20, -0.1); c.fill();
  /* cabeça: coroa cinza com nuca castanha, bochecha branca, babador preto */
  c.fillStyle = '#8a5a32'; el(c, 178, 78, 34, 32); c.fill(); ct(c, 3.5);
  c.fillStyle = '#8c8a88'; el(c, 182, 62, 24, 14); c.fill();
  c.fillStyle = '#f4efe6'; el(c, 184, 88, 20, 14); c.fill();
  c.fillStyle = '#1b1612'; c.beginPath(); c.moveTo(190, 98); c.quadraticCurveTo(200, 122, 180, 128); c.quadraticCurveTo(170, 112, 176, 100); c.closePath(); c.fill();
  c.fillStyle = '#1b1612'; el(c, 192, 74, 6, cansado ? 2 : 6); c.fill(); if (!cansado) { c.fillStyle = '#fff'; el(c, 194, 72, 2, 2); c.fill(); }
  /* bico */
  c.fillStyle = '#3a3330'; c.beginPath(); c.moveTo(208, 76); c.lineTo(236, 84); c.lineTo(208, 92); c.closePath(); c.fill();
  /* asa com listras */
  c.save(); c.translate(118, 98);
  if (pousado) { c.fillStyle = '#7a4a26'; el(c, -6, 8, 46, 22, -0.25); c.fill(); ct(c, 3); c.strokeStyle = '#2a1a10'; c.lineWidth = 3; for (let i = 0; i < 4; i++) { c.beginPath(); c.moveTo(-38 + i * 16, 0); c.lineTo(-30 + i * 16, 22); c.stroke(); } c.fillStyle = '#f4efe6'; c.fillRect(-14, -2, 22, 5); }
  else { const ang = -1.15 + asa * 2.0; c.rotate(ang); c.fillStyle = '#7a4a26'; c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(-30, -70, -10, -96); c.quadraticCurveTo(30, -60, 30, 0); c.closePath(); c.fill(); ct(c, 3);
    c.strokeStyle = '#2a1a10'; c.lineWidth = 3; for (let i = 0; i < 4; i++) { c.beginPath(); c.moveTo(4 + i * 6, -10); c.lineTo(-8 + i * 8, -76 + i * 6); c.stroke(); } }
  c.restore();
  /* patas */
  if (pousado) { c.strokeStyle = '#5a4030'; c.lineWidth = 4; c.beginPath(); c.moveTo(110, 148); c.lineTo(106, 172); c.moveTo(134, 148); c.lineTo(138, 172); c.stroke(); }
  c.restore();
}
/* texturas do pardal (256 x 192): quadros de voo e pousado */
let _PAR = null;
export function texPardal() {
  if (_PAR) return _PAR;
  const q = (op) => { const cv = tela(256, 192); pardal(cv.getContext('2d'), op); return textura(cv); };
  _PAR = { voo: [q({ asa: 0 }), q({ asa: 0.5 }), q({ asa: 1 })], pousado: q({ pousado: true }), cansado: q({ asa: 0.8, cansado: true }) };
  return _PAR;
}

/* ---------- gafanhoto de perfil (256 x 128) ---------- */
export function gafanhoto(c, { asa = 0 } = {}) {
  c.save();
  c.strokeStyle = '#4a5a20'; c.lineWidth = 6; c.lineCap = 'round';
  c.beginPath(); c.moveTo(120, 74); c.lineTo(70, 40); c.lineTo(40, 104); c.stroke(); /* perna de salto */
  c.beginPath(); c.moveTo(160, 80); c.lineTo(170, 110); c.moveTo(180, 78); c.lineTo(196, 108); c.stroke();
  c.fillStyle = '#8aa03a'; el(c, 120, 70, 82, 22, -0.05); c.fill(); ct(c, 3);
  c.fillStyle = 'rgba(60,70,20,0.5)'; for (let i = 0; i < 6; i++) c.fillRect(60 + i * 18, 60, 3, 24);
  if (asa) { c.fillStyle = 'rgba(220,230,200,0.75)'; c.beginPath(); c.moveTo(130, 56); c.quadraticCurveTo(60, -10 + asa * 20, 20, 40); c.quadraticCurveTo(80, 50, 130, 60); c.fill(); ct(c, 2); }
  else { c.fillStyle = '#6a7a2a'; c.beginPath(); c.moveTo(150, 56); c.lineTo(30, 62); c.lineTo(150, 72); c.closePath(); c.fill(); ct(c, 2); }
  c.fillStyle = '#9ab040'; el(c, 205, 66, 24, 22); c.fill(); ct(c, 3);
  c.fillStyle = '#1b1612'; el(c, 214, 58, 6, 7); c.fill(); c.fillStyle = '#fff'; el(c, 216, 56, 2, 2); c.fill();
  c.strokeStyle = '#4a5a20'; c.lineWidth = 3; c.beginPath(); c.moveTo(214, 46); c.quadraticCurveTo(230, 10, 250, 6); c.stroke();
  c.restore();
}
let _GAF = null;
export function texGafanhoto() { if (_GAF) return _GAF; const q = (asa) => { const cv = tela(256, 128); gafanhoto(cv.getContext('2d'), { asa }); return textura(cv); }; _GAF = { pousado: q(0), voo: [q(0.2), q(1)] }; return _GAF; }

/* ---------- as pragas do cartaz (desenho centrado em 0,0, cerca de 220 px) ---------- */
const PRAGAS = {
  rato(c) { c.fillStyle = '#6a6a72'; el(c, 0, 20, 90, 50); c.fill(); ct(c); el(c, 80, 0, 44, 36); c.fill(); ct(c); c.fillStyle = '#e8a0a0'; el(c, 70, -34, 20, 20); c.fill(); ct(c, 3); c.fillStyle = '#111'; el(c, 98, -6, 6, 6); c.fill(); c.strokeStyle = '#6a6a72'; c.lineWidth = 8; c.beginPath(); c.moveTo(-86, 30); c.quadraticCurveTo(-140, 10, -120, -40); c.stroke(); c.fillStyle = '#e8a0a0'; el(c, 124, 6, 8, 6); c.fill(); },
  mosca(c) { c.fillStyle = 'rgba(200,220,240,0.85)'; el(c, -40, -40, 50, 26, 0.6); c.fill(); ct(c, 3); el(c, 40, -40, 50, 26, -0.6); c.fill(); ct(c, 3); c.fillStyle = '#2a2a30'; el(c, 0, 10, 38, 60); c.fill(); ct(c); el(c, 0, -50, 30, 26); c.fill(); ct(c); c.fillStyle = '#b02020'; el(c, -16, -56, 12, 12); c.fill(); el(c, 16, -56, 12, 12); c.fill(); },
  mosquito(c) { c.strokeStyle = '#3a3a3a'; c.lineWidth = 4; for (const s of [-1, 1]) for (let i = 0; i < 3; i++) { c.beginPath(); c.moveTo(0, -10 + i * 14); c.lineTo(s * 90, 40 + i * 30); c.stroke(); } c.fillStyle = 'rgba(200,220,240,0.85)'; el(c, -36, -40, 46, 16, 0.5); c.fill(); ct(c, 3); el(c, 36, -40, 46, 16, -0.5); c.fill(); ct(c, 3); c.fillStyle = '#4a4036'; el(c, 0, 30, 16, 60); c.fill(); ct(c, 3); el(c, 0, -40, 18, 16); c.fill(); ct(c, 3); c.strokeStyle = '#2a2a2a'; c.lineWidth = 4; c.beginPath(); c.moveTo(0, -54); c.lineTo(0, -110); c.stroke(); },
  pardal(c) { c.save(); c.translate(-128, -96); pardal(c, { pousado: true }); c.restore(); },
  percevejo(c) { c.fillStyle = '#8a3a1e'; el(c, 0, 10, 70, 86); c.fill(); ct(c); c.strokeStyle = 'rgba(40,10,0,0.6)'; c.lineWidth = 3; for (let i = 0; i < 5; i++) { c.beginPath(); c.moveTo(-64, -20 + i * 22); c.quadraticCurveTo(0, -10 + i * 22, 64, -20 + i * 22); c.stroke(); } c.fillStyle = '#6a2a14'; el(c, 0, -82, 30, 20); c.fill(); ct(c, 3); c.strokeStyle = '#3a1a0a'; c.lineWidth = 5; for (const s of [-1, 1]) for (let i = 0; i < 3; i++) { c.beginPath(); c.moveTo(s * 60, -20 + i * 36); c.lineTo(s * 104, -40 + i * 46); c.stroke(); } c.beginPath(); c.moveTo(-10, -96); c.lineTo(-30, -130); c.moveTo(10, -96); c.lineTo(30, -130); c.stroke(); },
};
function xis(c, s = 110) { c.save(); c.lineCap = 'round'; c.strokeStyle = '#1a0a0a'; c.lineWidth = 30; c.beginPath(); c.moveTo(-s, -s); c.lineTo(s, s); c.moveTo(s, -s); c.lineTo(-s, s); c.stroke(); c.strokeStyle = '#e8201a'; c.lineWidth = 20; c.stroke(); c.restore(); }
function celula(c, x, y, w, h, praga, nome) {
  c.save(); c.fillStyle = '#fbf1d6'; c.fillRect(x, y, w, h); c.strokeStyle = '#1a0a0a'; c.lineWidth = 6; c.strokeRect(x, y, w, h);
  c.translate(x + w / 2, y + h / 2 - 22); PRAGAS[praga](c); xis(c, 96);
  c.fillStyle = '#b01a14'; c.font = `900 40px ${CHINES}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(nome, 0, h / 2 - 8); c.restore();
}
/* cartaz das Quatro Pragas (768 x 1088): "除四害" (eliminar as quatro pragas), rato, mosca, mosquito e pardal com X vermelho */
export function cartazPragas() {
  const cv = tela(768, 1088), c = cv.getContext('2d'), r = rng(5);
  c.fillStyle = '#d8231b'; c.fillRect(0, 0, 768, 1088);
  for (let i = 0; i < 24; i++) { const a = i / 24 * Math.PI * 2; c.fillStyle = i % 2 ? '#e8402a' : '#c81c16'; c.beginPath(); c.moveTo(384, 150); c.lineTo(384 + Math.cos(a) * 900, 150 + Math.sin(a) * 900); c.lineTo(384 + Math.cos(a + 0.13) * 900, 150 + Math.sin(a + 0.13) * 900); c.fill(); }
  c.strokeStyle = '#f5c518'; c.lineWidth = 18; c.strokeRect(14, 14, 740, 1060);
  c.fillStyle = '#f5c518'; c.font = `900 170px ${CHINES}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineWidth = 12; c.strokeStyle = '#5a0a06'; c.strokeText('除四害', 384, 150); c.fillText('除四害', 384, 150);
  const W = 330, H = 380, X0 = 38, Y0 = 280;
  celula(c, X0, Y0, W, H, 'rato', '老鼠'); celula(c, X0 + W + 32, Y0, W, H, 'mosca', '苍蝇');
  celula(c, X0, Y0 + H + 22, W, H, 'mosquito', '蚊子'); celula(c, X0 + W + 32, Y0 + H + 22, W, H, 'pardal', '麻雀');
  for (let i = 0; i < 60; i++) { c.fillStyle = `rgba(80,40,10,${0.03 + r() * 0.05})`; el(c, r() * 768, r() * 1088, 10 + r() * 40, 10 + r() * 40); c.fill(); }
  return { cv, celulaPardal: { x: X0 + W + 32, y: Y0 + H + 22, w: W, h: H } };
}
/* remendo de 1960 colado por cima do pardal: o percevejo */
export function remendoPercevejo() {
  const cv = tela(360, 410), c = cv.getContext('2d');
  c.fillStyle = '#fff6dc'; c.fillRect(0, 0, 360, 410); c.strokeStyle = '#1a0a0a'; c.lineWidth = 8; c.strokeRect(4, 4, 352, 402);
  c.save(); c.translate(180, 182); PRAGAS.percevejo(c); xis(c, 100); c.restore();
  c.fillStyle = '#b01a14'; c.font = `900 44px ${CHINES}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('臭虫', 180, 372);
  c.fillStyle = 'rgba(200,170,90,0.35)'; c.fillRect(0, 0, 360, 20); c.fillRect(0, 390, 360, 20); /* cola */
  return cv;
}
/* cartaz do aço (768 x 1088): "大炼钢铁" (fazer aço em massa), fornalha com fogo e "×2" (a meta de dobrar o aço em 1958) */
export function cartazAco() {
  const cv = tela(768, 1088), c = cv.getContext('2d');
  const g = c.createLinearGradient(0, 0, 0, 1088); g.addColorStop(0, '#f2b21a'); g.addColorStop(1, '#e05a12'); c.fillStyle = g; c.fillRect(0, 0, 768, 1088);
  c.strokeStyle = '#b01a14'; c.lineWidth = 18; c.strokeRect(14, 14, 740, 1060);
  c.fillStyle = '#c01a12'; c.font = `900 140px ${CHINES}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineWidth = 10; c.strokeStyle = '#fff2c8'; c.strokeText('大炼钢铁', 384, 140); c.fillText('大炼钢铁', 384, 140);
  /* fornalha */
  c.fillStyle = '#8a4a2a'; c.beginPath(); c.moveTo(230, 880); c.lineTo(280, 440); c.lineTo(490, 440); c.lineTo(540, 880); c.closePath(); c.fill(); ct(c, 8);
  c.strokeStyle = 'rgba(40,10,0,0.5)'; c.lineWidth = 4; for (let y = 480; y < 880; y += 50) { c.beginPath(); c.moveTo(240, y); c.lineTo(530, y); c.stroke(); }
  c.fillStyle = '#ffde3a'; c.beginPath(); c.arc(385, 780, 70, Math.PI, 0); c.lineTo(455, 860); c.lineTo(315, 860); c.closePath(); c.fill(); ct(c, 6);
  for (let i = 0; i < 5; i++) { c.fillStyle = ['#ffde3a', '#ff8a1a', '#e8201a'][i % 3]; c.beginPath(); const x = 300 + i * 42; c.moveTo(x - 30, 440); c.quadraticCurveTo(x - 20, 330 - i % 2 * 50, x, 270 - (i % 3) * 30); c.quadraticCurveTo(x + 20, 340, x + 30, 440); c.fill(); }
  /* ×2 com seta */
  c.fillStyle = '#ffffff'; c.font = '900 210px Poppins'; c.lineWidth = 14; c.strokeStyle = '#6a0a06'; c.strokeText('×2', 600, 640); c.fillText('×2', 600, 640);
  c.fillStyle = '#c01a12'; c.beginPath(); c.moveTo(120, 760); c.lineTo(120, 520); c.lineTo(70, 520); c.lineTo(150, 420); c.lineTo(230, 520); c.lineTo(180, 520); c.lineTo(180, 760); c.closePath(); c.fill(); ct(c, 6);
  c.fillStyle = '#6a0a06'; c.font = `900 64px Poppins`; c.fillText('1958', 384, 970);
  return cv;
}
/* placa da embaixada (1024 x 256) */
export function placaEmbaixada() {
  const cv = tela(1024, 256), c = cv.getContext('2d');
  c.fillStyle = '#f3efe4'; c.fillRect(0, 0, 1024, 256); c.strokeStyle = '#b8902a'; c.lineWidth = 14; c.strokeRect(7, 7, 1010, 242);
  c.fillStyle = '#c8202a'; c.fillRect(30, 30, 110, 196); c.fillStyle = '#ffffff'; c.fillRect(30, 30, 110, 98);
  c.fillStyle = '#1a1a1a'; c.font = '900 64px Poppins'; c.textAlign = 'left'; c.textBaseline = 'middle'; c.fillText('EMBAIXADA', 170, 88); c.fillText('DA POLÔNIA', 170, 172);
  return cv;
}
/* retrato do Mao (600 x 800): o mesmo traço 2D, fundo vermelho com raios, moldura dourada; saturado e nítido */
export function retratoMao(c = null) {
  const cv = tela(600, 800), x = cv.getContext('2d');
  const g = x.createRadialGradient(300, 330, 40, 300, 380, 520); g.addColorStop(0, '#ff4a2a'); g.addColorStop(1, '#b0100e'); x.fillStyle = g; x.fillRect(0, 0, 600, 800);
  for (let i = 0; i < 28; i++) { const a = i / 28 * Math.PI * 2; x.fillStyle = 'rgba(255,220,120,0.22)'; x.beginPath(); x.moveTo(300, 330); x.lineTo(300 + Math.cos(a) * 800, 330 + Math.sin(a) * 800); x.lineTo(300 + Math.cos(a + 0.09) * 800, 330 + Math.sin(a + 0.09) * 800); x.fill(); }
  x.save(); x.translate(300 - 250 * 1.28, 60); x.scale(1.28, 1.28); desenharPessoa(x, MAO, { braco: [0.1, 0.05, 0.1, 0.05] }); x.restore();
  x.strokeStyle = '#d4a43a'; x.lineWidth = 34; x.strokeRect(17, 17, 566, 766); x.strokeStyle = '#7a5418'; x.lineWidth = 6; x.strokeRect(34, 34, 532, 732);
  return cv;
}

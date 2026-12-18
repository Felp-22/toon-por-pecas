/* Desenhos 2D do Vargas (traço nosso): retrato, painel do rádio, notas de música, balão do discurso, jornal,
   placas, carimbo, faixas e bandeiras genéricas. Cores saturadas e contorno firme: nada desbotado (erro 4). */
import * as THREE from 'three';
import { rng } from './texturas.js';
import { desenharPessoa } from './recortes.js';
import { VARGAS, charuto } from './elenco.js';

const TINTA = '#2a1b14';
export const tela = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
const el = (c, x, y, rx, ry, r = 0) => { c.beginPath(); c.ellipse(x, y, rx, ry, r, 0, Math.PI * 2); };
const ct = (c, lw = 4) => { c.lineWidth = lw; c.strokeStyle = TINTA; c.lineJoin = 'round'; c.stroke(); };
export const textura = (cv) => { const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; };
const texto = (c, s, x, y, { tam = 60, cor = '#1a1a1a', peso = 900, borda = 0, corBorda = '#fff', alinha = 'center', max } = {}) => {
  c.font = `${peso} ${tam}px Poppins`; c.textAlign = alinha; c.textBaseline = 'middle';
  if (borda) { c.lineJoin = 'round'; c.lineWidth = borda; c.strokeStyle = corBorda; c.strokeText(s, x, y, max); }
  c.fillStyle = cor; c.fillText(s, x, y, max);
};

/* Vargas de busto (cabeça e ombros) para retrato e balão */
function bustoVargas(c, cx, top, esc) { c.save(); c.translate(cx - 250 * esc, top); c.scale(esc, esc); desenharPessoa(c, VARGAS, { braco: [0.1, 0.05, 0.1, 0.05] }); charuto(c); c.restore(); }

/* retrato oficial (600 x 800): fundo verde e amarelo com raios, moldura dourada; saturado e nítido */
export function retratoVargas(legenda = true) {
  const cv = tela(600, 800), x = cv.getContext('2d');
  const g = x.createRadialGradient(300, 330, 40, 300, 380, 520); g.addColorStop(0, '#2fae5a'); g.addColorStop(1, '#0c5a2a'); x.fillStyle = g; x.fillRect(0, 0, 600, 800);
  for (let i = 0; i < 28; i++) { const a = i / 28 * Math.PI * 2; x.fillStyle = 'rgba(255,220,60,0.28)'; x.beginPath(); x.moveTo(300, 330); x.lineTo(300 + Math.cos(a) * 800, 330 + Math.sin(a) * 800); x.lineTo(300 + Math.cos(a + 0.09) * 800, 330 + Math.sin(a + 0.09) * 800); x.fill(); }
  bustoVargas(x, 300, 70, 1.28);
  if (legenda) { x.fillStyle = '#f5c518'; x.fillRect(60, 650, 480, 90); x.strokeStyle = TINTA; x.lineWidth = 5; x.strokeRect(60, 650, 480, 90); texto(x, 'ESTADO NOVO', 300, 697, { tam: 62, cor: '#0c4a22', max: 450 }); }
  x.strokeStyle = '#d4a43a'; x.lineWidth = 34; x.strokeRect(17, 17, 566, 766); x.strokeStyle = '#7a5418'; x.lineWidth = 6; x.strokeRect(34, 34, 532, 732);
  return cv;
}

/* painel do rádio (512 x 256): escala de estações iluminada, ponteiro e letreiro.
   p = posição do ponteiro (0..1); letreiro = texto da janelinha (ou ''); verm = 0..1 tinge de vermelho */
export function painelRadio(c, { p = 0.3, letreiro = '', aceso = 1, verm = 0 } = {}) {
  c.clearRect(0, 0, 512, 256);
  const g = c.createLinearGradient(0, 0, 0, 256); const k = 0.25 + 0.75 * aceso;
  g.addColorStop(0, `rgb(${255 * k | 0},${(214 - 150 * verm) * k | 0},${(120 - 90 * verm) * k | 0})`); g.addColorStop(1, `rgb(${230 * k | 0},${(160 - 120 * verm) * k | 0},${(70 - 60 * verm) * k | 0})`);
  c.fillStyle = g; c.fillRect(0, 0, 512, 256);
  c.strokeStyle = '#3a1a08'; c.lineWidth = 3; for (let i = 0; i <= 20; i++) { const x = 30 + i * 22.6; c.beginPath(); c.moveTo(x, 40); c.lineTo(x, i % 5 ? 62 : 76); c.stroke(); }
  c.font = '700 22px Poppins'; c.fillStyle = '#3a1a08'; c.textAlign = 'center'; c.textBaseline = 'middle';
  ['550', '700', '900', '1100', '1400', '1600'].forEach((s, i) => c.fillText(s, 30 + i * 90.4, 98));
  c.fillStyle = '#b01010'; c.fillRect(26 + p * 452, 24, 8, 96);
  if (letreiro) { c.fillStyle = '#1a0a04'; c.fillRect(40, 140, 432, 92); c.strokeStyle = '#d4a43a'; c.lineWidth = 6; c.strokeRect(40, 140, 432, 92);
    texto(c, letreiro, 256, 188, { tam: 54, cor: verm > 0.5 ? '#ff4a3a' : '#ffd23a', max: 410 }); }
}

/* notas musicais (256 x 256) */
export function notas() {
  const cv = tela(256, 256), c = cv.getContext('2d');
  c.fillStyle = '#ffd23a'; c.strokeStyle = TINTA; c.lineWidth = 7;
  const nota = (x, y, s) => { el(c, x, y, 26 * s, 19 * s, -0.4); c.fill(); ct(c, 5); c.fillRect(x + 20 * s, y - 120 * s, 10 * s, 120 * s); c.strokeRect(x + 20 * s, y - 120 * s, 10 * s, 120 * s); };
  nota(70, 200, 1); nota(170, 170, 0.9);
  c.fillStyle = '#ffd23a'; c.beginPath(); c.moveTo(90, 82); c.lineTo(194, 60); c.lineTo(194, 82); c.lineTo(90, 104); c.closePath(); c.fill(); ct(c, 5);
  return cv;
}
/* balão de discurso (512 x 384): o Vargas pequeno falando e "BLÁ BLÁ BLÁ" */
export function balao(rotulo = 'BLÁ BLÁ BLÁ') {
  const cv = tela(512, 384), c = cv.getContext('2d');
  c.fillStyle = '#ffffff'; c.beginPath(); c.roundRect(12, 12, 488, 300, 60); c.fill(); ct(c, 8);
  c.beginPath(); c.moveTo(120, 300); c.lineTo(80, 376); c.lineTo(200, 306); c.fillStyle = '#ffffff'; c.fill(); ct(c, 8); c.fillRect(110, 290, 96, 20);
  c.save(); c.beginPath(); c.arc(130, 160, 96, 0, 7); c.clip(); c.fillStyle = '#2fae5a'; c.fillRect(30, 60, 200, 200); bustoVargas(c, 130, 52, 0.52); c.restore();
  c.beginPath(); c.arc(130, 160, 96, 0, 7); ct(c, 6);
  texto(c, rotulo.split(' ')[0], 360, 110, { tam: 70, cor: '#c01a12', max: 250 }); texto(c, rotulo.split(' ').slice(1).join(' '), 360, 200, { tam: 70, cor: '#c01a12', max: 250 });
  return cv;
}

/* jornal (768 x 1024): primeira página com manchete; recorte = true desenha o buraco da matéria cortada */
export function jornal({ nome = 'O ESTADO DE S. PAULO', manchete = 'GOVERNO FECHA O CONGRESSO', recorte = 0 } = {}) {
  const cv = tela(768, 1024), c = cv.getContext('2d'), r = rng(44);
  c.fillStyle = '#f2ead6'; c.fillRect(0, 0, 768, 1024);
  texto(c, nome, 384, 70, { tam: 64, cor: '#111', max: 720 }); c.fillStyle = '#111'; c.fillRect(24, 112, 720, 6); c.fillRect(24, 122, 720, 2);
  texto(c, manchete, 384, 190, { tam: 60, cor: '#111', max: 720 });
  for (let col = 0; col < 3; col++) for (let i = 0; i < 30; i++) { c.fillStyle = '#5a5650'; c.fillRect(30 + col * 244, 270 + i * 24, 210 * (0.7 + 0.3 * r()), 9); }
  c.fillStyle = '#8a8478'; c.fillRect(276, 270, 216, 160);
  if (recorte > 0) { c.save(); c.globalCompositeOperation = 'destination-out'; c.fillRect(24, 140, 720 * Math.min(1, recorte), 110); c.restore(); }
  return cv;
}

/* placa (w x h) com texto em uma ou duas linhas */
export function placa(linhas, { w = 1024, h = 256, fundo = '#f3efe4', cor = '#1a1a1a', borda = '#b8902a', tam = 80 } = {}) {
  const cv = tela(w, h), c = cv.getContext('2d');
  c.fillStyle = fundo; c.fillRect(0, 0, w, h); c.strokeStyle = borda; c.lineWidth = 14; c.strokeRect(7, 7, w - 14, h - 14);
  const L = Array.isArray(linhas) ? linhas : [linhas];
  L.forEach((s, i) => texto(c, s, w / 2, h * (i + 1) / (L.length + 1), { tam: i ? tam * 0.55 : tam, cor, max: w - 60 }));
  return cv;
}
/* carimbo "CENSURADO" (512 x 192), vermelho com falhas */
export function carimbo(s = 'CENSURADO') {
  const cv = tela(512, 192), c = cv.getContext('2d'), r = rng(9);
  c.strokeStyle = '#d0141a'; c.lineWidth = 14; c.strokeRect(12, 12, 488, 168); texto(c, s, 256, 98, { tam: 92, cor: '#d0141a', max: 460 });
  c.globalCompositeOperation = 'destination-out'; for (let i = 0; i < 140; i++) { el(c, r() * 512, r() * 192, 1 + r() * 4, 1 + r() * 3); c.fill(); }
  return cv;
}
/* bandeira genérica de estado (256 x 170): faixas e um círculo; NÃO copia bandeira real */
export function bandeiraEstado(seed) {
  const cv = tela(256, 170), c = cv.getContext('2d'), r = rng(seed * 31 + 3);
  const cores = ['#d0141a', '#1a4a9a', '#ffffff', '#f5c518', '#1a8a3a', '#111111'];
  const a = cores[Math.floor(r() * 6)], b = cores[(cores.indexOf(a) + 1 + Math.floor(r() * 5)) % 6], d = cores[Math.floor(r() * 6)];
  const tipo = Math.floor(r() * 3);
  c.fillStyle = a; c.fillRect(0, 0, 256, 170); c.fillStyle = b;
  if (tipo === 0) for (let i = 0; i < 5; i += 2) c.fillRect(0, i * 34, 256, 34);
  else if (tipo === 1) c.fillRect(0, 0, 90, 170);
  else { c.beginPath(); c.moveTo(0, 0); c.lineTo(256, 170); c.lineTo(256, 120); c.lineTo(60, 0); c.fill(); }
  c.fillStyle = d === a ? b : d; el(c, 170, 85, 30, 30); c.fill();
  c.strokeStyle = TINTA; c.lineWidth = 6; c.strokeRect(3, 3, 250, 164);
  return cv;
}
/* papel de parede listrado com florzinha (512 x 512) */
export function papelParede(base = '#cfe0c2', faixa = '#8fb27e', flor = '#c8402a') {
  const cv = tela(512, 512), c = cv.getContext('2d'), r = rng(12);
  c.fillStyle = base; c.fillRect(0, 0, 512, 512);
  for (let x = 0; x < 512; x += 64) { c.fillStyle = faixa; c.fillRect(x, 0, 14, 512); c.fillRect(x + 22, 0, 4, 512); }
  for (let y = 32; y < 512; y += 64) for (let x = 44; x < 512; x += 64) { c.fillStyle = flor; for (let k = 0; k < 5; k++) { el(c, x + Math.cos(k * 1.256) * 7, y + (x / 64 % 2 ? 32 : 0) + Math.sin(k * 1.256) * 7, 5, 5); c.fill(); } c.fillStyle = '#f5c518'; el(c, x, y + (x / 64 % 2 ? 32 : 0), 3.5, 3.5); c.fill(); }
  for (let i = 0; i < 900; i++) { c.fillStyle = `rgba(80,60,30,${r() * 0.06})`; c.fillRect(r() * 512, r() * 512, 2, 2); }
  return cv;
}
/* cartaz de propaganda (600 x 860): o Vargas sorrindo e "TRABALHO · ORDEM" */
export function cartazPropaganda() {
  const cv = tela(600, 860), c = cv.getContext('2d');
  c.fillStyle = '#f5c518'; c.fillRect(0, 0, 600, 860);
  for (let i = 0; i < 20; i++) { const a = i / 20 * Math.PI * 2; c.fillStyle = i % 2 ? '#ffd84a' : '#e8b010'; c.beginPath(); c.moveTo(300, 330); c.lineTo(300 + Math.cos(a) * 900, 330 + Math.sin(a) * 900); c.lineTo(300 + Math.cos(a + 0.16) * 900, 330 + Math.sin(a + 0.16) * 900); c.fill(); }
  bustoVargas(c, 300, 80, 1.15);
  c.fillStyle = '#0c6a2a'; c.fillRect(0, 640, 600, 220); texto(c, 'TRABALHO', 300, 712, { tam: 92, cor: '#ffffff', borda: 10, corBorda: '#063a16', max: 560 }); texto(c, 'E ORDEM', 300, 806, { tam: 80, cor: '#f5c518', borda: 10, corBorda: '#063a16', max: 560 });
  c.strokeStyle = TINTA; c.lineWidth = 10; c.strokeRect(5, 5, 590, 850);
  return cv;
}
/* calendário de parede (256 x 320) */
export function calendario(ano) {
  const cv = tela(256, 320), c = cv.getContext('2d');
  c.fillStyle = '#fbf6ea'; c.fillRect(0, 0, 256, 320); c.fillStyle = '#c01a12'; c.fillRect(0, 0, 256, 80); texto(c, String(ano), 128, 44, { tam: 62, cor: '#fff' });
  c.fillStyle = '#4a4a4a'; for (let i = 0; i < 35; i++) c.fillRect(18 + (i % 7) * 32, 104 + Math.floor(i / 7) * 40, 20, 20);
  c.strokeStyle = TINTA; c.lineWidth = 6; c.strokeRect(3, 3, 250, 314);
  return cv;
}

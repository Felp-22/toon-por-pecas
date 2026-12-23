/* Tham Luang, Tailândia 2018. Uma caverna só, em corte: entrada à esquerda, a saliência lá no fundo à direita. */
import { G, C, c, S, DUR, ini, fim, pal, cl, lerp, ease, seg, J, ESC, CREME, pinta, poli, ret, circ, elip, linha, membro, com, txt, titulo, iniciar } from '../../cena2d.js';
import { camera, aplicar, naTela, ceu, cavidade, mineiro, civil, escuridao, poeira, vinheta } from '../../mundo.js';

const n = k => ini(k);
const sem = i => { const x = Math.sin(i * 53.3 + 11.1) * 43758.5453; return x - Math.floor(x); };
/* teto e chão da galeria, de x=0 (boca) a x=4600; y=0 é a superfície na boca. saliência seca em x≈4100 */
const TETO = [[0, -330], [300, -60], [700, 260], [1100, 120], [1500, 420], [1900, 300], [2300, 640], [2700, 500], [3100, 720], [3500, 520], [3850, 300], [4350, 280], [4600, 520]];
const CHAO = [[0, 0], [300, 260], [700, 620], [1100, 540], [1500, 860], [1900, 700], [2300, 1020], [2700, 900], [3100, 1080], [3500, 960], [3850, 760], [4350, 740], [4600, 780]];
const meio = (L, x) => { for (let j = 1; j < L.length; j++) if (x <= L[j][0]) return lerp(L[j - 1][1], L[j][1], cl((x - L[j - 1][0]) / (L[j][0] - L[j - 1][0]))); return L[L.length - 1][1]; };
const CAM = () => camera([
  [0, 4060, 620, 1.6], [1.0, 3300, 700, 0.8, 2.0], [n(2), 4100, 600, 1.49, 1.8], [n(3), 100, -250, 0.75, 1.8], [n(4), 4100, 600, 1.55, 1.4], [n(5), 4100, 620, 1.76], [n(6), 4040, 600, 1.89],
  [n(7), 900, 420, 0.6, 1.8], [n(7) + 2.2, 2600, 750, 0.6, 2.4], [n(8), 4100, 640, 1.49, 1.6], [n(9), 4020, 600, 1.82], [n(10), 4150, 600, 1.62], [n(11), 3300, 750, 0.7, 2], [n(12), 3900, 700, 1.42], [n(13), 3950, 680, 1.62], [n(14), 4100, 600, 1.49],
  [n(15), 2400, 750, 0.55, 2], [n(16), 2000, 700, 0.75], [n(17), 3000, 830, 0.85], [n(18), 2750, 840, 1.0, 1.6], [n(19), 3500, 780, 0.9], [n(20), 3380, 800, 1.0, 1.6], [n(22), -400, -170, 1.15], [n(24), -350, -330, 0.85, 2],
]);
let cam;
function mundo(t, nivel, noite) {
  /* morro e rocha */
  c.beginPath(); c.moveTo(-900, 0); c.lineTo(0, 0); c.lineTo(0, -330); c.quadraticCurveTo(300, -900, 1400, -760); c.quadraticCurveTo(2800, -620, 3600, -900); c.lineTo(5600, -500); c.lineTo(5600, 2400); c.lineTo(-900, 2400); c.closePath(); pinta('#6b5847', 14);
  ['#63503f', '#584637', '#4c3c30', '#40332a', '#352a24'].forEach((cor, i) => { const y = i * 360 + 40; c.beginPath(); c.moveTo(-900, y); for (let x = -900; x <= 5600; x += 160) c.lineTo(x, y + Math.sin(x * 0.005 + i) * 46); c.lineTo(5600, 2400); c.lineTo(-900, 2400); c.closePath(); pinta(cor, 0); });
  c.fillStyle = '#5d8a4a'; c.fillRect(-900, 0, 900, 40);
  for (let i = 0; i < 300; i++) elip(sem(i) * 5200, sem(i + 700) * 2200 - 200, 8 + sem(i + 1) * 30, 7 + sem(i + 2) * 14, 'rgba(0,0,0,0.14)', 0, sem(i + 3));
  for (let i = 0; i < 46; i++) { const x = sem(i + 30) * 4600 - 100, y = -560 - sem(i + 31) * 260 + (x > 2600 ? -60 : 0); if (x > 80) { ret(x - 9, y + 40, 18, 120, 4, '#4a3527', 5); circ(x, y, 70 + sem(i) * 50, ['#2b6b3d', '#3f8f4e', '#24573a'][i % 3], 7); } }
  /* galeria */
  const forma = () => { c.beginPath(); TETO.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); for (let i = CHAO.length - 1; i >= 0; i--) c.lineTo(...CHAO[i]); c.closePath(); };
  forma(); pinta('#1b1614', 18);
  for (let i = 0; i < 60; i++) { const x = 80 + i * 76 + sem(i) * 40; if (x > 4500) break; const y = meio(TETO, x); poli([[x - 22, y], [x + 22, y], [x + sem(i + 1) * 8, y + 40 + sem(i + 2) * 90]], '#4c3c30', 6); if (i % 3 === 0) { const b = meio(CHAO, x + 30); poli([[x + 6, b], [x + 54, b], [x + 30, b - 30 - sem(i + 4) * 60]], '#4c3c30', 6); } }
  /* água: sobe nos trechos baixos */
  if (nivel > 0) { c.save(); forma(); c.clip(); const y = lerp(1120, 800, nivel); const p = [[0, y]]; for (let x = 100; x <= 3900; x += 100) p.push([x, y + Math.sin(x * 0.02 + t * 2.4) * 10]); poli([...p, [3900, 1400], [500, 1400], [0, 1400]], 'rgba(62,128,140,0.82)', 0); linha(p, '#cdf3ee', 7); for (let i = 0; i < 40; i++) { const x = 200 + (i * 197 + t * 120) % 3600, yy = y + 40 + (i * 61) % 340; linha([[x, yy], [x + 70, yy]], 'rgba(205,243,238,0.35)', 6); } c.restore(); }
  /* saliência seca */
  poli([[3720, 900], [3850, 760], [4350, 740], [4480, 800], [4480, 960], [3720, 1000]], '#6b5847', 12);
}
const CAMISAS = ['#c73a2e', '#2f6fa8', '#d9a12a', '#3f8f4e', '#8e3b5a'];
function time(t, o = {}) { for (let i = 0; i < 12; i++) { const x = 3885 + (i % 6) * 82 + (i > 5 ? 30 : 0), y = 750 - (i > 5 ? 74 : 0); mineiro(x, y, 0.36, i, t, { cabeca: 'cabelo', camisa: CAMISAS[i % 5], sentado: o.sentado !== false, ...o }); } mineiro(4395, 748, 0.4, 20, t, { cabeca: 'cabelo', camisa: CREME, sentado: o.sentado !== false, ...o }); }
function mergulhador(x, y, s, t, flip = 1) { com(x, y, s, Math.sin(t * 2) * 0.05, () => { for (const [i, dy] of [[0, -16], [1, 20]]) { const q = Math.sin(t * 6 + i * 3) * 22; membro([[-70, dy * 0.4], [-160, dy + q]], '#20242c', 34); poli([[-152, dy + q - 12], [-240, dy + q - 36], [-248, dy + q + 34], [-152, dy + q + 12]], '#ffb020', 7); } ret(-80, -92, 150, 56, 24, '#cdd5dc', 8); ret(-100, -40, 190, 82, 38, '#2a3140', 8); circ(128, -8, 56, '#2a3140', 8); elip(150, -6, 30, 28, '#a8e6f0', 7); ret(120, -72, 40, 24, 8, '#ffd34d', 6); membro([[40, 16], [120, 64], [190, 44]], '#2a3140', 28); }, flip); }
function cilindro(x, y) { ret(x - 16, y - 70, 32, 70, 14, '#cdd5dc', 6); ret(x - 7, y - 84, 14, 16, 4, '#5a5f68', 5); }

const naAgua = x => (Math.max(800, meio(TETO, x)) + meio(CHAO, x)) / 2;
function cena(u, k, t) {
  cam = cam || CAM(); const v = cam(t);
  const nivel = t < n(3) ? 1 : t < n(7) ? 0 : t < n(8) ? seg(t, n(7), fim(7)) : t < n(22) ? 1 : 0.25; const noite = 0;
  ceu(v, noite);
  c.save(); aplicar(v, 0, t); mundo(t, nivel, noite);
  const F = [];
  if (t < n(3)) { time(t, {}); F.push([4100, 660, 380]); }
  else if (t < n(7)) { if (t < n(4)) { const q = seg(t, n(3), fim(3)); for (let i = 0; i < 13; i++) { const x = -720 + i * 58 + q * 560; mineiro(Math.min(x, 180 - (12 - i) * 6), Math.min(x, 180 - (12 - i) * 6) > 0 ? meio(CHAO, Math.min(x, 180 - (12 - i) * 6)) : 4, i === 12 ? 0.5 : 0.36, i, t, { cabeca: 'cabelo', camisa: i === 12 ? CREME : '#c73a2e', anda: true }); } } else { time(t, { sentado: false, boca: 'sorri', braco: t >= n(4) && t < n(5) ? 1 : 0 }); F.push([4100, 650, 420]); } }
  else if (t < n(8)) { const q = seg(t, n(7), fim(7)); for (let i = 0; i < 13; i++) { const x = 500 + i * 48 + q * 3200; mineiro(Math.min(x, 3900 + i * 40), meio(CHAO, Math.min(x, 3900 + i * 40)), 0.34, i, t, { cabeca: 'cabelo', camisa: i === 12 ? CREME : CAMISAS[i % 5], anda: true, boca: 'aberta' }); F.push([x, meio(CHAO, x) - 80, 190]); } }
  else {
    const fora = t >= n(22);
    if (!fora) {
      time(t, { boca: t >= n(16) && t < n(18) ? 'sorri' : undefined, cima: t >= n(9) && t < n(10), fechado: (t >= n(11) && t < n(12) && sem(Math.floor(t)) < 0) || (t >= pal('meditar', 11) - 0.3 && t < n(12)) || t >= n(19) && t < n(21) });
      F.push([4000, 660, 300], [4300, 660, 280]);
      if (t >= n(9) && t < n(10)) for (let i = 0; i < 4; i++) { const f = (t * 0.8 + i / 4) % 1; const x = 3920 + i * 120; elip(x, meio(TETO, x) + f * 300, 8, 14, '#8fe3ee', 4); }
      if (t >= n(12) && t < n(17)) { const d = seg(t, n(12), n(12) + 3); const x = lerp(3100, 3640, d); mergulhador(x, naAgua(x), 0.6, t); mergulhador(x - 190, naAgua(x - 190), 0.6, t + 1.3); F.push([x + 120, naAgua(x), 420]); }
      if (t >= n(17) && t < n(18)) { const d = seg(t, n(17), fim(17)); const x = lerp(3550, 2500, d); mergulhador(x, naAgua(x), 0.7, t, -1); F.push([x - 100, naAgua(x), 340]); }
      if (t >= n(18) && t < n(19)) { const morreu = pal('morreu', 18); const d = seg(Math.min(t, morreu), n(18), fim(18)); const x = lerp(2450, 2900, d), y = naAgua(x); const apaga = seg(t, morreu + 0.2, morreu + 2.4);
        c.save(); c.globalAlpha = 1 - 0.75 * apaga; mergulhador(x, y, 0.7, Math.min(t, morreu)); for (let i = 0; i < 3; i++) cilindro(x - 40 + i * 40, y + 66); c.restore(); if (apaga > 0) circ(x + 105, y - 40, 14, `rgba(20,24,30,${apaga})`, 0); F.push([x + 100, y, 300, 1 - apaga]); }
      if (t >= n(20) && t < n(22)) { const q = seg(t, n(20), fim(21)); for (let i = 0; i < 2; i++) { const x = lerp(3600, 3050, cl(q * 1.15 - i * 0.12)) + i * 40, y = naAgua(x); mergulhador(x, y - 10, 0.55, t + i, -1); ret(x + 40, y + 6, 120, 46, 22, CAMISAS[i], 7); circ(x + 52, y + 20, 24, '#e3a27a', 6); elip(x + 40, y + 20, 16, 20, '#a8e6f0', 5); F.push([x, y, 300]); } }
    }
  }
  if (t >= n(22)) { for (let i = 0; i < 5; i++) civil(-820 + i * 74, -34, 0.4, i, t, { pulo: true }); for (let i = 0; i < 13; i++) mineiro(-800 + i * 60, 6 + (i % 2) * 14, i === 12 ? 0.55 : 0.4, i, t, { cabeca: 'cabelo', camisa: i === 12 ? CREME : CAMISAS[i % 5], braco: t >= pal('fora', 22) && i % 2 ? 1 : 0, boca: 'sorri' }); }
  c.restore();
  if (v.y > 150) escuridao(v, F, 0.66);
  poeira(t, 50, 0.2); vinheta(0.55); telas(t, v);
}
function folhinha(x, y, num, rot) { ret(x - 140, y - 130, 280, 260, 30, CREME, 10); ret(x - 140, y - 130, 280, 76, 26, '#e0412b', 10); txt(rot, x, y - 90, 44); txt(String(num), x, y + 42, 140, ESC, 0); }
function telas(t, v) {
  if (t < n(3)) { G.pilula(c, 1080, 1920, ['UMA HISTÓRIA REAL', 'TAILÂNDIA'], 1, 0, 0.133); titulo([['12 MENINOS', C.destaque]], seg(t, 0.15, 0.4), 104, 390); if (t > n(2)) titulo([['SEM SAÍDA', '#ff5a4a']], seg(t, n(2), n(2) + 0.25), 92, 510); }
  else if (t < n(4)) { G.pilula(c, 1080, 1920, ['23 DE JUNHO', '2018'], seg(t, n(3), n(3) + 0.3), 0, 0.133); titulo([['TAILÂNDIA', C.destaque]], seg(t, n(3) + 0.2, n(3) + 0.45), 120, 390); }
  else if (t < n(5)) titulo([['JAVALIS SELVAGENS', C.destaque]], seg(t, pal('javalis', 4) - 0.3, pal('javalis', 4)), 74);
  else if (t < n(6)) titulo([['11 A 16 ANOS']], seg(t, n(5), n(5) + 0.25), 100);
  else if (t < n(7)) { titulo([['O TREINADOR · 25', C.destaque]], seg(t, n(6), n(6) + 0.25), 76); }
  else if (t < n(8)) titulo([['A ÁGUA SUBIU', '#8fe3ee']], seg(t, n(7), n(7) + 0.25), 96);
  else if (t < n(9)) titulo([['SEM COMIDA', '#ff5a4a']], seg(t, n(8), n(8) + 0.25), 104);
  else if (t < n(10)) titulo([['ÁGUA DAS PAREDES', '#8fe3ee']], seg(t, n(9), n(9) + 0.25), 76);
  else if (t < n(11)) titulo([['MEDITAÇÃO', C.destaque]], seg(t, pal('meditar', 10) - 0.3, pal('meditar', 10)), 100);
  else if (t < n(13)) folhinha(505, 540, 1 + Math.round(seg(t, n(11), n(11) + 1.6) * 8), 'DIA');
  else if (t < n(14)) G.balao(c, 1080, 1920, 'QUANTOS VOCÊS SÃO?', naTela(v, 3660, 790), [480, 560], seg(t, n(13) + 0.5, n(13) + 0.8), 58);
  else if (t < n(16)) G.balao(c, 1080, 1920, 'TREZE!', naTela(v, 4060, 640), [600, 520], seg(t, pal('treze', 15) - 0.2, pal('treze', 15) + 0.1), 100);
  else if (t < n(17)) titulo([['TODOS VIVOS', '#7be09a']], seg(t, n(16), n(16) + 0.25), 100);
  else if (t < n(18)) titulo([['E PARA SAIR?', '#ff7a5a']], seg(t, n(17), n(17) + 0.25), 100);
  else if (t < n(19)) { G.cracha(c, 1080, 1920, 'EX-MERGULHADOR DA MARINHA', 'SAMAN KUNAN', seg(t, pal('saman', 18) - 0.3, pal('saman', 18)), 0.15); }
  else if (t < n(21)) titulo([['SEDADOS', C.destaque]], seg(t, n(20), n(20) + 0.25), 110);
  else if (t < n(22)) folhinha(505, 540, 8 + Math.min(2, Math.floor(seg(t, n(21), fim(21)) * 3)), 'JULHO');
  else if (t < n(24)) titulo([['13 DE 13', '#7be09a']], seg(t, pal('fora', 22) - 0.2, pal('fora', 22) + 0.1), 150, 420);
  else { c.fillStyle = `rgba(8,14,10,${0.6 * seg(t, n(24), n(24) + 0.4)})`; c.fillRect(0, 0, 1080, 1920); c.globalAlpha = seg(t, n(24), n(24) + 0.3); txt('SEGUE O PERFIL', 505, 640, 92); txt('PRA NÃO PERDER', 505, 760, 80); txt('O PRÓXIMO', 505, 880, 110, C.destaque); c.globalAlpha = 1; }
}
await iniciar({ água: '#8fe3ee', saída: '#ff5a4a', javalis: C.destaque, comida: '#ff5a4a', meditar: C.destaque, treze: '#7be09a', vivos: '#7be09a', morreu: '#ff5a4a', sedados: C.destaque, fora: '#7be09a' }, () => [[0, cena]]);

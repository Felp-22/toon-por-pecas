/* Objetos 2D do Salazar (canvas, código nosso; nenhum brasão nem emblema real).
   Cada função desenha centrada em (x, y) com escala s, no contexto c já transformado pela câmera. */
import { retRed, contorno, elipse, rng, TINTA } from './pessoa.js';
import { texto, caixa, FONTE } from './motor2d.js';
import { desenharSalazar } from './elenco.js';

const P9 = (t) => `900 ${t}px Poppins`, P7 = (t) => `700 ${t}px Poppins`;
function txt(c, s, x, y, font, cor, max, al = 'center') { c.font = font; c.fillStyle = cor; c.textAlign = al; c.textBaseline = 'middle'; c.fillText(s, x, y, max); }
function emCentro(c, x, y, s, W, H, rot, fn) { c.save(); c.translate(x, y); if (rot) c.rotate(rot); c.scale(s, s); c.translate(-W / 2, -H / 2); fn(); c.restore(); }

/* licença de isqueiro (900 x 600) */
export function licenca(c, x, y, s, { velha = false, rot = 0, ano = '1956' } = {}) {
  const W = 900, H = 600;
  emCentro(c, x, y, s, W, H, rot, () => {
    c.fillStyle = 'rgba(0,0,0,0.25)'; retRed(c, 14, 18, W, H, 18); c.fill();
    retRed(c, 0, 0, W, H, 18); c.fillStyle = velha ? '#e0d2a4' : '#f3ead0'; c.fill();
    c.save(); retRed(c, 0, 0, W, H, 18); c.clip(); c.fillStyle = '#1e6a3a'; c.fillRect(0, 0, W, 130); c.fillRect(0, H - 34, W, 34); c.restore();
    txt(c, 'MINISTÉRIO DAS FINANÇAS', W / 2, 44, P7(40), '#f3ead0', 820);
    txt(c, 'LICENÇA DE ISQUEIRO', W / 2, 96, P9(60), '#ffffff', 840);
    txt(c, 'Nº 004318', 50, 190, P9(46), '#b3241b', 400, 'left');
    txt(c, 'Uso pessoal e intransmissível', 50, 250, P7(34), '#2a2a2a', 560, 'left');
    for (let i = 0; i < 4; i++) { c.fillStyle = '#7a7060'; c.fillRect(50, 330 + i * 56, 520, 3); }
    c.save(); c.translate(730, 350); c.rotate(-0.12); c.fillStyle = '#c8202a'; c.fillRect(-110, -120, 220, 240);
    c.strokeStyle = '#fff'; c.lineWidth = 6; c.setLineDash([10, 8]); c.strokeRect(-98, -108, 196, 216); c.setLineDash([]);
    txt(c, 'ANO', 0, -50, P9(46), '#fff'); txt(c, ano, 0, 30, P9(72), '#fff', 190); c.restore();
    if (velha) { const g = c.createRadialGradient(W * 0.6, H * 0.5, 60, W * 0.6, H * 0.5, 700); g.addColorStop(0, 'rgba(90,60,20,0)'); g.addColorStop(1, 'rgba(90,60,20,0.45)'); c.fillStyle = g; retRed(c, 0, 0, W, H, 18); c.fill(); }
    retRed(c, 0, 0, W, H, 18); c.lineWidth = 10; c.strokeStyle = TINTA; c.stroke();
  });
}
/* talão de multa (600 x 800): u = quanto do valor já foi escrito */
export function talao(c, x, y, s, u = 1, rot = 0) {
  const W = 600, H = 800;
  emCentro(c, x, y, s, W, H, rot, () => {
    retRed(c, 0, 0, W, H, 12); c.fillStyle = '#f6f1e2'; c.fill();
    c.save(); retRed(c, 0, 0, W, H, 12); c.clip(); c.fillStyle = '#b3241b'; c.fillRect(0, 0, W, 140); c.restore();
    txt(c, 'AUTO DE MULTA', W / 2, 52, P9(64), '#fff', 560); txt(c, 'ISQUEIRO SEM LICENÇA', W / 2, 108, P7(34), '#fff', 560);
    for (let i = 0; i < 5; i++) { c.fillStyle = '#c9bfa8'; c.fillRect(40, 220 + i * 60, W - 80, 3); }
    c.save(); c.beginPath(); c.rect(0, 0, 40 + (W - 80) * u, H); c.clip();
    txt(c, '250$00', W / 2, 610, P9(160), '#13306a', 540); c.restore();
    retRed(c, 0, 0, W, H, 12); c.lineWidth = 10; c.strokeStyle = TINTA; c.stroke();
  });
}
/* caixa de fósforos (400 x 280) */
export function caixaFosforos(c, x, y, s, seed = 1, rot = 0) {
  const W = 400, H = 280, r = rng(seed);
  const pal = [['#c8202a', '#f2c230'], ['#1f4fa8', '#f2efe6'], ['#1e6a3a', '#f2c230'], ['#e0601a', '#1a1a1e']][Math.floor(r() * 4)];
  emCentro(c, x, y, s, W, H, rot, () => {
    c.fillStyle = '#5a3a24'; retRed(c, 6, H - 10, W - 12, 40, 6); c.fill(); contorno(c, 6);
    retRed(c, 0, 0, W, H, 10); c.fillStyle = pal[0]; c.fill(); c.fillStyle = pal[1]; c.fillRect(18, 18, W - 36, H - 36); c.fillStyle = pal[0]; c.fillRect(32, 32, W - 64, H - 64);
    c.save(); c.translate(W / 2, 110); c.fillStyle = pal[1]; c.beginPath(); for (let i = 0; i < 16; i++) { const a = i / 16 * Math.PI * 2, rr = i % 2 ? 40 : 70; c.lineTo(Math.cos(a) * rr, Math.sin(a) * rr); } c.fill(); c.restore();
    txt(c, 'FÓSFOROS', W / 2, 206, P9(62), pal[1], 320);
    retRed(c, 0, 0, W, H, 10); c.lineWidth = 8; c.strokeStyle = TINTA; c.stroke();
  });
}
/* fósforo (pau e cabeça), aceso opcional fica a cargo de chama() */
export function fosforo(c, x, y, s, ang = 0) {
  c.save(); c.translate(x, y); c.rotate(ang); c.scale(s, s); c.fillStyle = '#e8c88a'; retRed(c, -6, -120, 12, 130, 4); c.fill(); contorno(c, 3);
  c.fillStyle = '#b3241b'; elipse(c, 0, -124, 11, 16); c.fill(); contorno(c, 3); c.restore();
}
/* cigarro solto (comprimento 160*s) */
export function cigarro(c, x, y, s, ang = 0, aceso = false) {
  c.save(); c.translate(x, y); c.rotate(ang); c.scale(s, s);
  caixa(c, 0, -10, 160, 20, '#f4f1ea', 4, 3); c.fillStyle = '#d99a4a'; c.fillRect(2, -8, 40, 16);
  if (aceso) { c.fillStyle = '#ff6a1a'; c.fillRect(150, -8, 10, 16); }
  c.restore();
}
/* página de jornal O DIÁRIO (800 x 1120): riscos[0..1] em três parágrafos, carimbo 0..1 */
export function jornal(c, x, y, s, { riscos = [0, 0, 0], carimbo = 0, rot = 0 } = {}) {
  const W = 800, H = 1120;
  emCentro(c, x, y, s, W, H, rot, () => {
    const r = rng(41); c.fillStyle = 'rgba(0,0,0,0.3)'; c.fillRect(16, 20, W, H);
    c.fillStyle = '#efe8d6'; c.fillRect(0, 0, W, H);
    txt(c, 'O DIÁRIO', W / 2, 74, P9(96), '#141414', 740);
    c.fillStyle = '#141414'; c.fillRect(30, 128, W - 60, 6);
    txt(c, 'PREÇO DO PÃO SOBE OUTRA VEZ', W / 2, 184, P9(44), '#141414', 740);
    for (let col = 0; col < 3; col++) for (let l = 0; l < 30; l++) { const xx = 40 + col * 250, yy = 250 + l * 28; c.fillStyle = '#4a4640'; c.fillRect(xx, yy, 210 * (0.7 + r() * 0.3), 9); }
    [[40, 250, 9], [290, 418, 7], [540, 600, 8]].forEach(([px, py, n], i) => { const u = riscos[i] || 0; if (u <= 0) return;
      c.strokeStyle = '#1a4fe0'; c.lineWidth = 16; c.lineCap = 'round';
      for (let k = 0; k < n; k++) { const f = Math.min(1, Math.max(0, u * n - k)); if (f <= 0) break; c.beginPath(); c.moveTo(px - 6, py + k * 28 + 4); c.lineTo(px - 6 + 222 * f, py + k * 28 + 4 + (k % 2 ? -3 : 3)); c.stroke(); } });
    if (carimbo > 0) { c.save(); c.translate(W / 2, 960); c.rotate(-0.09); const e = 1 + 0.5 * (1 - Math.min(1, carimbo * 3)); c.scale(e, e); c.globalAlpha = Math.min(1, carimbo * 3);
      c.strokeStyle = '#7a1ab0'; c.lineWidth = 12; c.strokeRect(-340, -96, 680, 192); c.lineWidth = 5; c.strokeRect(-322, -78, 644, 156);
      txt(c, 'VISADO PELA', 0, -34, P9(56), '#7a1ab0', 600); txt(c, 'COMISSÃO DE CENSURA', 0, 34, P9(56), '#7a1ab0', 600); c.restore(); }
    c.lineWidth = 8; c.strokeStyle = TINTA; c.strokeRect(0, 0, W, H);
  });
}
/* lápis azul (comprimento 420*s), ponta em (x, y) */
export function lapisAzul(c, x, y, s, ang = -0.6) {
  c.save(); c.translate(x, y); c.rotate(ang); c.scale(s, s);
  c.fillStyle = '#e8c890'; c.beginPath(); c.moveTo(0, 0); c.lineTo(40, -16); c.lineTo(40, 16); c.closePath(); c.fill(); contorno(c, 4);
  c.fillStyle = '#1a4fe0'; c.beginPath(); c.moveTo(0, 0); c.lineTo(14, -6); c.lineTo(14, 6); c.closePath(); c.fill();
  caixa(c, 40, -18, 380, 36, '#1d4fd8', 4, 4); c.fillStyle = 'rgba(255,255,255,0.3)'; c.fillRect(44, -12, 372, 8);
  caixa(c, 410, -18, 30, 36, '#c9ccd2', 3, 4); c.restore();
}
/* carimbo de mão (cabo de madeira) com base em (x, y) */
export function carimboMao(c, x, y, s) {
  c.save(); c.translate(x, y); c.scale(s, s);
  caixa(c, -120, -60, 240, 60, '#4a2c1a', 8, 5); caixa(c, -130, -14, 260, 22, '#6a1aa0', 4, 5);
  caixa(c, -30, -200, 60, 150, '#8a5a32', 20, 5); elipse(c, 0, -220, 64, 46); c.fillStyle = '#8a5a32'; c.fill(); contorno(c, 5);
  c.restore();
}
/* caderninho com linhas (u = quanto já escreveu) */
export function caderno(c, x, y, s, u = 0, rot = 0) {
  emCentro(c, x, y, s, 520, 380, rot, () => {
    caixa(c, 0, 0, 520, 380, '#2a2a2e', 14, 6); caixa(c, 24, 20, 472, 340, '#f2ecdc', 6, 3);
    c.fillStyle = '#b9b0a0'; for (let i = 0; i < 6; i++) c.fillRect(44, 70 + i * 48, 430, 3);
    c.strokeStyle = '#1a2a6a'; c.lineWidth = 6; c.lineCap = 'round';
    const tot = 3 * 60; let n = Math.floor(tot * u);
    for (let l = 0; l < 3 && n > 0; l++) { c.beginPath(); for (let i = 0; i < 60 && n > 0; i++, n--) { const xx = 50 + i * 7, yy = 60 + l * 48 + Math.sin(i * 1.3 + l) * 9; i ? c.lineTo(xx, yy) : c.moveTo(xx, yy); } c.stroke(); }
  });
}
/* envelope de dinheiro */
export function envelope(c, x, y, s, rot = -0.2) {
  emCentro(c, x, y, s, 240, 150, rot, () => {
    c.fillStyle = '#3a7a4a'; retRed(c, 20, -24, 120, 40, 4); c.fill(); contorno(c, 3); txt(c, '$', 80, -4, P9(30), '#cfe8c0');
    caixa(c, 0, 0, 240, 150, '#e6d6a8', 8, 5); c.beginPath(); c.moveTo(0, 0); c.lineTo(120, 86); c.lineTo(240, 0); c.lineWidth = 4; c.strokeStyle = TINTA; c.stroke();
  });
}
/* passaporte (300 x 420), capa vinho, sem brasão: só um círculo liso */
export function passaporte(c, x, y, s, rot = 0) {
  emCentro(c, x, y, s, 300, 420, rot, () => {
    caixa(c, 0, 0, 300, 420, '#7a1420', 14, 6); c.strokeStyle = '#e8c24a'; c.lineWidth = 5; c.strokeRect(18, 18, 264, 384);
    c.beginPath(); c.arc(150, 160, 52, 0, 7); c.lineWidth = 6; c.stroke(); txt(c, 'PASSAPORTE', 150, 300, P9(40), '#e8c24a', 250);
  });
}
/* autorização do marido (700 x 900), u = assinatura */
export function autorizacao(c, x, y, s, u = 0, rot = 0) {
  emCentro(c, x, y, s, 700, 900, rot, () => {
    caixa(c, 0, 0, 700, 900, '#f6f1e2', 8, 6);
    txt(c, 'AUTORIZAÇÃO', 350, 96, P9(74), '#141414', 640); txt(c, 'DO MARIDO', 350, 170, P9(58), '#b3241b', 640);
    txt(c, 'para a esposa sair do país', 350, 236, P7(36), '#2a2a2a', 640);
    for (let i = 0; i < 6; i++) { c.fillStyle = '#9a917c'; c.fillRect(60, 320 + i * 56, 580, 3); }
    c.fillStyle = '#141414'; c.fillRect(120, 760, 460, 5); txt(c, 'assinatura', 350, 806, P7(32), '#5a5a5a');
    if (u > 0) { c.save(); c.beginPath(); c.rect(0, 0, 120 + 460 * u, 900); c.clip(); c.strokeStyle = '#13306a'; c.lineWidth = 8; c.lineCap = 'round'; c.beginPath();
      for (let i = 0; i <= 60; i++) { const xx = 130 + i * 7.4, yy = 730 + Math.sin(i * 0.9) * 22 + Math.sin(i * 0.31) * 10; i ? c.lineTo(xx, yy) : c.moveTo(xx, yy); } c.stroke(); c.restore(); }
  });
}
/* calendário de parede (400 x 520) */
export function calendario(c, x, y, s, ano, { vermelho = false, rot = 0, folha = 0 } = {}) {
  emCentro(c, x, y, s, 400, 520, rot, () => {
    caixa(c, 0, 0, 400, 520, '#f4efe2', 10, 6); c.save(); retRed(c, 0, 0, 400, 520, 10); c.clip(); c.fillStyle = '#1e6a3a'; c.fillRect(0, 0, 400, 112); c.restore();
    txt(c, 'CALENDÁRIO', 200, 58, P9(52), '#fff', 360);
    txt(c, String(ano), 200, 310, P9(150), vermelho ? '#d0202a' : '#1a1a1e', 370);
    if (folha > 0) { c.save(); c.translate(0, 112); c.rotate(-folha * 1.3); c.globalAlpha = 1 - folha; caixa(c, 0, 0, 400, 408, '#ebe4d2', 6, 4); c.restore(); }
    c.fillStyle = '#5a5a5a'; for (const xx of [110, 290]) { elipse(c, xx, 14, 12, 12); c.fill(); }
  });
}
/* placa de pedra do Tarrafal (1000 x 760); nomes só como traços (não inventamos nomes) */
export function placa(c, x, y, s) {
  const W = 1000, H = 760, r = rng(77);
  emCentro(c, x, y, s, W, H, 0, () => {
    const g = c.createLinearGradient(0, 0, W, H); g.addColorStop(0, '#6a6a70'); g.addColorStop(1, '#45454c'); retRed(c, 0, 0, W, H, 20); c.fillStyle = g; c.fill(); contorno(c, 8);
    for (let i = 0; i < 400; i++) { c.fillStyle = `rgba(255,255,255,${r() * 0.06})`; c.fillRect(r() * W, r() * H, 3, 3); }
    txt(c, 'TARRAFAL', W / 2, 96, P9(96), '#f0e6c8', 900); txt(c, 'AQUI MORRERAM PRESOS POLÍTICOS', W / 2, 178, P7(40), '#f0e6c8', 900);
    for (let col = 0; col < 3; col++) for (let l = 0; l < 12; l++) { c.fillStyle = 'rgba(240,230,200,0.7)'; c.fillRect(80 + col * 300, 250 + l * 36, 150 + r() * 90, 12); }
    c.strokeStyle = '#c9b88a'; c.lineWidth = 10; retRed(c, 22, 22, W - 44, H - 44, 14); c.stroke();
  });
}
/* flores (ramo) aos pés da placa */
export function flores(c, x, y, s, seed = 3) {
  const r = rng(seed); c.save(); c.translate(x, y); c.scale(s, s);
  c.strokeStyle = '#2e6a2a'; c.lineWidth = 8; for (let i = 0; i < 9; i++) { const a = -Math.PI / 2 + (r() - 0.5) * 1.1; c.beginPath(); c.moveTo(0, 0); c.lineTo(Math.cos(a) * (150 + r() * 60), Math.sin(a) * (150 + r() * 60)); c.stroke(); }
  const r2 = rng(seed);
  for (let i = 0; i < 9; i++) { const a = -Math.PI / 2 + (r2() - 0.5) * 1.1, L = 150 + r2() * 60, fx = Math.cos(a) * L, fy = Math.sin(a) * L;
    const cor = ['#f2f0e8', '#e84a4a', '#f2c230', '#f2f0e8'][i % 4]; for (let k = 0; k < 6; k++) { c.fillStyle = cor; elipse(c, fx + Math.cos(k) * 18, fy + Math.sin(k) * 18, 16, 16); c.fill(); contorno(c, 2.5); } c.fillStyle = '#e8a020'; elipse(c, fx, fy, 10, 10); c.fill(); }
  c.fillStyle = '#c9b48a'; c.beginPath(); c.moveTo(-60, -40); c.lineTo(60, -40); c.lineTo(30, 40); c.lineTo(-30, 40); c.closePath(); c.fill(); contorno(c, 4);
  c.restore();
}
/* retrato do Salazar em moldura (600 x 800), fundo vermelho com raios */
export function retrato(c, x, y, s, giro = 0, boca = 0) {
  emCentro(c, x, y, s, 600, 800, 0, () => {
    c.save(); retRed(c, 0, 0, 600, 800, 10); c.clip();
    const g = c.createLinearGradient(0, 0, 0, 800); g.addColorStop(0, '#d0402a'); g.addColorStop(1, '#8a1e16'); c.fillStyle = g; c.fillRect(0, 0, 600, 800);
    c.translate(300, 300); c.rotate(giro); c.fillStyle = 'rgba(255,214,150,0.2)';
    for (let i = 0; i < 12; i++) { c.rotate(Math.PI / 6); c.beginPath(); c.moveTo(0, 0); c.lineTo(-60, -900); c.lineTo(60, -900); c.closePath(); c.fill(); }
    c.rotate(-giro); c.translate(-300, -300);
    c.save(); c.translate((600 - 500 * 1.3) / 2, 40); c.scale(1.3, 1.3); desenharSalazar(c, { braco: [0.08, 0.02, 0.08, 0.02], boca }); c.restore();
    c.restore(); retRed(c, 0, 0, 600, 800, 10); c.lineWidth = 22; c.strokeStyle = '#6a4a1a'; c.stroke(); c.lineWidth = 6; c.strokeStyle = TINTA; c.stroke();
  });
}
/* cadeira de lona (de praia) em (x, y = chão), cai = 0..1 (a lona rasga e a armação tomba) */
export function cadeiraLona(c, x, y, s, cai = 0) {
  c.save(); c.translate(x, y); c.scale(s, s); c.rotate(cai * 0.5);
  c.strokeStyle = TINTA; c.lineWidth = 22; c.lineCap = 'round';
  c.strokeStyle = '#8a5a32'; c.beginPath(); c.moveTo(-160, 0); c.lineTo(120, -420); c.moveTo(160, 0); c.lineTo(-80, -300); c.moveTo(-140, -250); c.lineTo(140, -250); c.stroke();
  c.lineWidth = 6; c.strokeStyle = TINTA; c.beginPath(); c.moveTo(-160, 0); c.lineTo(120, -420); c.moveTo(160, 0); c.lineTo(-80, -300); c.stroke();
  c.fillStyle = '#2f6aa8'; c.beginPath(); c.moveTo(-120, -260); c.lineTo(100, -400); c.quadraticCurveTo(60, -200 + cai * 140, -120, -260); c.closePath(); c.fill(); contorno(c, 5);
  c.fillStyle = '#f2efe6'; for (let i = 0; i < 3; i++) { c.beginPath(); c.moveTo(-90 + i * 60, -280 - i * 38); c.lineTo(-70 + i * 60, -292 - i * 38); c.lineTo(-40 + i * 60, -220 - i * 30 + cai * 60); c.lineTo(-60 + i * 60, -210 - i * 30 + cai * 60); c.fill(); }
  c.restore();
}
/* placa de rua em azulejo (texto curto) */
export function placaAzulejo(c, x, y, s, linhas) {
  emCentro(c, x, y, s, 420, 90 + linhas.length * 70, 0, () => {
    const H = 90 + linhas.length * 70; caixa(c, 0, 0, 420, H, '#f4f2ec', 8, 6); c.strokeStyle = '#1f4fa8'; c.lineWidth = 8; c.strokeRect(16, 16, 388, H - 32);
    linhas.forEach((l, i) => txt(c, l, 210, 80 + i * 70, P9(52), '#1f4fa8', 360));
  });
}
export { FONTE };

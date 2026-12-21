/* P24-P26: Tarrafal (Cabo Verde). Com respeito: sem vítima na tela, sem piada. P26 só a placa com flores, sem tremida. */
import { W, H, camera, camada, caixa, texto, vinheta, clamp, sai, suave, rampa, mola } from './motor2d.js';
import { retRed, contorno, elipse, rng, TINTA } from './pessoa.js';
import { placa, flores } from './objetos2d.js';

const X0 = -300, X1 = 1380;
function ceuSol(k, a, b) { const g = k.createLinearGradient(0, -300, 0, 1400); g.addColorStop(0, a); g.addColorStop(1, b); k.fillStyle = g; k.fillRect(X0, -300, X1 - X0, 2400); }
function sol(k, x, y, R, t) {
  const g = k.createRadialGradient(x, y, R * 0.6, x, y, R * 3.2); g.addColorStop(0, 'rgba(255,250,210,0.9)'); g.addColorStop(1, 'rgba(255,230,150,0)'); k.fillStyle = g; k.fillRect(x - R * 3.3, y - R * 3.3, R * 6.6, R * 6.6);
  k.save(); k.translate(x, y); k.rotate(t * 0.15); k.fillStyle = 'rgba(255,240,180,0.35)';
  for (let i = 0; i < 14; i++) { k.rotate(Math.PI / 7); k.beginPath(); k.moveTo(-20, R * 1.1); k.lineTo(20, R * 1.1); k.lineTo(0, R * 2.2); k.closePath(); k.fill(); }
  k.restore(); k.fillStyle = '#fff6d0'; elipse(k, x, y, R, R); k.fill(); k.lineWidth = 6; k.strokeStyle = '#e8a030'; k.stroke();
}
/* arame farpado entre (x0, y) e (x1, y) */
function arame(k, x0, x1, y, cor = '#2a2420', lw = 5) {
  k.strokeStyle = cor; k.lineWidth = lw; k.beginPath(); for (let x = x0; x <= x1; x += 20) { const yy = y + Math.sin(x * 0.05) * 6; x === x0 ? k.moveTo(x, yy) : k.lineTo(x, yy); } k.stroke();
  for (let x = x0 + 30; x < x1; x += 60) { k.beginPath(); k.moveTo(x - 12, y - 14); k.lineTo(x + 12, y + 14); k.moveTo(x + 12, y - 14); k.lineTo(x - 12, y + 14); k.stroke(); }
}
function poste(k, x, y0, y1) { caixa(k, x - 14, y0, 28, y1 - y0, '#6a5440', 4, 5); }

/* ---------- P24 portão do campo e o letreiro que bate ---------- */
function p24(c, tl, tg) {
  /* grua: começa no sol e desce até o portão */
  const cam = camera([[0, 0, -260, 1.0], [1.2, 0, -40, 1.04], [2.62, 0, 0, 1.08]], tl);
  camada(c, cam, 0.15, (k) => { ceuSol(k, '#f6d27a', '#fbeec0'); sol(k, 760, 180, 90, tg); });
  camada(c, cam, 0.35, (k) => { /* morros secos e o mar */
    k.fillStyle = '#4a9ab0'; k.fillRect(X0, 760, X1 - X0, 120);
    k.fillStyle = '#b07a48'; k.beginPath(); k.moveTo(X0, 820); k.quadraticCurveTo(100, 560, 380, 760); k.quadraticCurveTo(620, 600, 900, 740); k.quadraticCurveTo(1150, 620, X1, 780); k.lineTo(X1, 1500); k.lineTo(X0, 1500); k.closePath(); k.fill(); contorno(k, 5);
  });
  camada(c, cam, 0.7, (k) => {
    k.fillStyle = '#d8b07a'; k.fillRect(X0, 1080, X1 - X0, 1000);
    /* muro baixo com arame */
    k.fillStyle = '#c9b89a'; k.fillRect(X0, 900, X1 - X0, 260); contorno(k, 0); k.lineWidth = 6; k.strokeStyle = TINTA; k.strokeRect(X0, 900, X1 - X0, 260);
    for (let x = X0; x < X1; x += 120) { k.fillStyle = 'rgba(0,0,0,0.08)'; k.fillRect(x, 900, 4, 260); }
    for (let x = X0 + 40; x < X1; x += 220) poste(k, x, 760, 905);
    arame(k, X0, X1, 790); arame(k, X0, X1, 840);
    /* torre de vigia à direita */
    caixa(k, 900, 520, 160, 120, '#8a6a48', 6, 6); k.fillStyle = '#5a4430'; k.beginPath(); k.moveTo(880, 520); k.lineTo(980, 450); k.lineTo(1080, 520); k.closePath(); k.fill(); contorno(k, 5);
    k.strokeStyle = '#6a5440'; k.lineWidth = 16; k.beginPath(); k.moveTo(920, 640); k.lineTo(900, 1100); k.moveTo(1040, 640); k.lineTo(1060, 1100); k.moveTo(910, 800); k.lineTo(1050, 940); k.stroke();
    /* portão de grade */
    caixa(k, 300, 640, 70, 520, '#7a6a5a', 6, 6); caixa(k, 710, 640, 70, 520, '#7a6a5a', 6, 6);
    k.fillStyle = '#3a3230'; for (let x = 380; x < 705; x += 46) k.fillRect(x, 700, 14, 460); k.fillRect(370, 720, 340, 14); k.fillRect(370, 1000, 340, 14);
    arame(k, 370, 710, 690, '#2a2420', 5);
  });
  /* letreiro pendurado em cima do portão: cai e bate em 47.23 */
  const e = tg - 47.23, y = e < -0.18 ? -400 : e < 0 ? lerp(-400, 560, suave((e + 0.18) / 0.18)) : 560 + 18 * Math.sin(e * 14) * Math.exp(-e * 5);
  camada(c, cam, 0.85, (k) => {
    if (y < -350) return;
    k.strokeStyle = '#3a2a1a'; k.lineWidth = 6; k.beginPath(); k.moveTo(330, 650); k.lineTo(330, y + 70); k.moveTo(750, 650); k.lineTo(750, y + 70); k.stroke();
    caixa(k, 150, y - 80, 780, 170, '#f2e8cc', 14, 8); k.lineWidth = 6; k.strokeStyle = '#8a2a1a'; retRed(k, 166, y - 64, 748, 138, 10); k.stroke();
    texto(k, 'TARRAFAL', 540, y - 18, 96, '#8a2a1a', { larg: 700 }); texto(k, 'CABO VERDE', 540, y + 54, 46, '#3a2a1a', { larg: 600 });
  });
  camada(c, cam, 1.5, (k) => { arame(k, X0, X1, 1660, '#1e1814', 12); arame(k, X0, X1, 1780, '#1e1814', 12); }, 7);
  /* ar tremido de calor: leve véu claro */
  c.fillStyle = 'rgba(255,240,200,0.08)'; c.fillRect(0, 0, W, H);
}
const lerp = (a, b, k) => a + (b - a) * k;

/* ---------- P25 a "frigideira": barracão de concreto sob o sol a pino ---------- */
function p25(c, tl, tg) {
  const cam = camera([[0, -60, 0, 1.02], [1.77, 60, -20, 1.08]], tl);
  camada(c, cam, 0.12, (k) => { ceuSol(k, '#fbe7a0', '#fff4d4'); sol(k, 540, 150, 120, tg); });
  camada(c, cam, 0.4, (k) => { k.fillStyle = '#c89a60'; k.beginPath(); k.moveTo(X0, 860); k.quadraticCurveTo(300, 760, 700, 840); k.quadraticCurveTo(1000, 780, X1, 850); k.lineTo(X1, 1500); k.lineTo(X0, 1500); k.closePath(); k.fill(); contorno(k, 5); });
  camada(c, cam, 0.8, (k) => {
    k.fillStyle = '#e0bc84'; k.fillRect(X0, 1000, X1 - X0, 1200);
    /* rachaduras no chão */
    k.strokeStyle = 'rgba(90,60,30,0.6)'; k.lineWidth = 4; const r = rng(31);
    for (let i = 0; i < 14; i++) { let x = X0 + r() * 1680, y = 1150 + r() * 600; k.beginPath(); k.moveTo(x, y); for (let j = 0; j < 4; j++) { x += 30 + r() * 50; y += (r() - 0.5) * 40; k.lineTo(x, y); } k.stroke(); }
    /* barracão baixo: concreto, porta de ferro, uma fresta só */
    caixa(k, 90, 640, 900, 440, '#a8a49a', 10, 8); k.fillStyle = '#8e8a80'; k.fillRect(70, 610, 940, 50); k.lineWidth = 7; k.strokeStyle = TINTA; k.strokeRect(70, 610, 940, 50);
    for (let x = 160; x < 960; x += 140) { k.fillStyle = 'rgba(0,0,0,0.08)'; k.fillRect(x, 660, 6, 420); }
    caixa(k, 470, 760, 160, 320, '#5a4a40', 6, 6); for (let y = 800; y < 1060; y += 50) { k.fillStyle = '#4a3c34'; k.fillRect(480, y, 140, 8); }
    caixa(k, 250, 720, 120, 20, '#1e1a18', 3, 4); caixa(k, 730, 720, 120, 20, '#1e1a18', 3, 4);
    k.fillStyle = 'rgba(0,0,0,0.2)'; elipse(k, 540, 1090, 520, 30); k.fill();
  });
  /* ondas de calor subindo do teto */
  camada(c, cam, 0.85, (k) => {
    k.strokeStyle = 'rgba(255,255,255,0.45)'; k.lineWidth = 8; k.lineCap = 'round';
    for (let i = 0; i < 7; i++) { const x0 = 160 + i * 125, fase = (tg * 0.8 + i * 0.37) % 1, y0 = 600 - fase * 260;
      k.globalAlpha = Math.sin(fase * Math.PI) * 0.9; k.beginPath(); for (let j = 0; j <= 20; j++) { const yy = y0 - j * 9, xx = x0 + Math.sin(j * 0.6 + tg * 6 + i) * 14; j ? k.lineTo(xx, yy) : k.moveTo(xx, yy); } k.stroke(); }
    k.globalAlpha = 1;
  });
  /* termômetro grande na frente, à direita (preso num poste) */
  const sobe = rampa(tl, 0.1, 1.6, sai);
  camada(c, cam, 1.15, (k) => {
    caixa(k, 840, 640, 30, 760, '#6a5440', 4, 5);
    caixa(k, 790, 560, 130, 520, '#f4f0e4', 60, 7); caixa(k, 834, 600, 42, 400, '#e8e2d0', 20, 4);
    const top = 1000 - 380 * (0.35 + 0.6 * sobe); k.fillStyle = '#d0302a'; retRed(k, 840, top, 30, 1000 - top + 20, 14); k.fill();
    k.fillStyle = '#d0302a'; elipse(k, 855, 1050, 46, 46); k.fill(); contorno(k, 6);
    for (let i = 0; i < 8; i++) { k.fillStyle = TINTA; k.fillRect(886, 620 + i * 48, 22, 6); }
  });
  camada(c, cam, 1.5, (k) => { k.fillStyle = '#7a5a34'; for (let x = X0; x < X1; x += 70) { k.beginPath(); k.moveTo(x, 2000); k.lineTo(x + 20, 1620 + (x % 140 ? 40 : 0)); k.lineTo(x + 40, 2000); k.fill(); } }, 8);
  c.fillStyle = 'rgba(255,220,150,0.12)'; c.fillRect(0, 0, W, H);
}

/* ---------- P26 placa de pedra com flores: calmo, sem tremida ---------- */
function p26(c, tl, tg) {
  const cam = camera([[0, 0, 20, 1.0], [2.19, 0, -10, 1.06]], tl);
  camada(c, cam, 0.2, (k) => { ceuSol(k, '#e8c890', '#f4e4c0'); });
  camada(c, cam, 0.45, (k) => { /* muro de pedra ao fundo */
    k.fillStyle = '#b8a07e'; k.fillRect(X0, 300, X1 - X0, 1100); const r = rng(12);
    for (let y = 300; y < 1400; y += 90) for (let x = X0 + ((y / 90) % 2) * 80; x < X1; x += 160) { k.fillStyle = `rgba(90,70,50,${0.12 + r() * 0.1})`; retRed(k, x + 6, y + 6, 148, 78, 14); k.fill(); }
    k.fillStyle = '#9a8464'; k.fillRect(X0, 1250, X1 - X0, 900); });
  camada(c, cam, 1, (k) => {
    placa(k, 540, 770, 0.82);
    k.fillStyle = 'rgba(0,0,0,0.25)'; elipse(k, 540, 1110, 460, 40); k.fill();
    caixa(k, 140, 1070, 800, 60, '#7a7a80', 8, 6);
    flores(k, 330, 1170, 1.0, 3); flores(k, 760, 1180, 0.9, 8);
    /* velas pequenas acesas, paradas */
    for (const x of [520, 580]) { caixa(k, x - 14, 1100, 28, 70, '#f2ecd8', 4, 4); k.fillStyle = '#ffb030'; elipse(k, x, 1088, 8, 14 + Math.sin(tg * 9 + x) * 2); k.fill(); }
  });
  camada(c, cam, 1.45, (k) => { /* capim na frente, desfocado */
    k.fillStyle = '#6a7a3a'; for (let x = X0; x < X1; x += 36) { k.beginPath(); k.moveTo(x, 2000); k.quadraticCurveTo(x + 10, 1700, x + 30 + Math.sin(tg + x) * 6, 1560 + (x * 7 % 90)); k.lineTo(x + 26, 2000); k.fill(); } }, 9);
  vinheta(c, 0.45, '40,20,10');
}

export const planos = [
  { n: 24, ini: 45.54, fim: 48.16, trans: 'chicote', rotulo: 'TARRAFAL', desenhar: p24 },
  { n: 25, ini: 48.16, fim: 49.93, rotulo: 'MORTE LENTA', desenhar: p25 },
  { n: 26, ini: 49.93, fim: 52.12, rotulo: 'MAIS DE 30', desenhar: p26 },
];

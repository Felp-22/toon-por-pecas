/* P3 a P10: a rua de Lisboa, a licença do isqueiro, a multa, o fiscal, os fósforos nacionais e o vizinho. */
import { W, H, camera, camada, pessoa, piscar, chama, mao, isqueiro, caixa, texto, carimbo, vinheta, suave, sai, clamp, rampa, lerp, LARANJA } from './motor2d.js';
import { retRed, contorno, elipse, rng, TINTA, bracoAte, cigarroBoca } from './pessoa.js';
import { VOCE, FISCAL, VIZINHO } from './elenco.js';
import { licenca, talao, caixaFosforos, fosforo, cigarro, placaAzulejo } from './objetos2d.js';

/* ---------- cenário comum ---------- */
function ceu(k, cor1 = '#7cc4e8', cor2 = '#d8eef2') {
  const g = k.createLinearGradient(0, -300, 0, 1300); g.addColorStop(0, cor1); g.addColorStop(1, cor2); k.fillStyle = g; k.fillRect(-400, -400, W + 800, H + 800);
  k.fillStyle = 'rgba(255,255,255,0.85)'; for (const [x, y, s] of [[120, 160, 1], [760, 90, 1.3], [1180, 260, 0.9]]) { for (const [dx, dy, r] of [[0, 0, 60], [60, -20, 70], [130, 0, 55]]) { elipse(k, x + dx * s, y + dy * s, r * s, r * 0.7 * s); k.fill(); } }
}
function colinaCastelo(k) {
  k.fillStyle = '#6a9a4a'; k.beginPath(); k.moveTo(-400, 900); k.quadraticCurveTo(300, 420, 700, 520); k.quadraticCurveTo(1100, 600, 1500, 820); k.lineTo(1500, 1400); k.lineTo(-400, 1400); k.closePath(); k.fill(); contorno(k, 5);
  /* muralha com ameias (castelo genérico) */
  k.fillStyle = '#e2d2a8'; k.fillRect(330, 420, 520, 140); for (let x = 330; x < 850; x += 52) k.fillRect(x, 392, 30, 30);
  k.fillRect(420, 330, 110, 100); k.fillRect(680, 350, 100, 80); for (const tx of [420, 680]) for (let x = tx; x < tx + 100; x += 36) k.fillRect(x, tx === 420 ? 306 : 326, 22, 26);
  k.strokeStyle = TINTA; k.lineWidth = 5; k.strokeRect(330, 420, 520, 140); k.strokeRect(420, 330, 110, 100); k.strokeRect(680, 350, 100, 80);
  /* casinhas brancas e telhados na encosta */
  const r = rng(9); for (let i = 0; i < 16; i++) { const x = -300 + i * 110 + r() * 30, y = 640 + Math.abs(i - 6) * 18 + r() * 40; caixa(k, x, y, 90, 80, ['#f4efe2', '#f2d8a8', '#f0c8b8'][i % 3], 2, 3); k.fillStyle = '#c4582a'; k.beginPath(); k.moveTo(x - 8, y); k.lineTo(x + 45, y - 34); k.lineTo(x + 98, y); k.closePath(); k.fill(); contorno(k, 3); }
}
const AZUL = ['#2f6fb0', '#e0b030', '#3a8a6a', '#c8503a', '#7a5aa0'];
/* prédio com azulejo: x, largura, topo; até y = base */
function predio(k, x, w, topo, base, seed) {
  const r = rng(seed), cor = ['#f2e6c8', '#bfe0e8', '#f2c8b0', '#d8e8c0', '#f4f0e8'][seed % 5], az = AZUL[seed % 5];
  caixa(k, x, topo, w, base - topo, cor, 0, 5);
  /* padrão de azulejo */
  k.save(); k.beginPath(); k.rect(x, topo, w, base - topo); k.clip(); k.strokeStyle = az; k.globalAlpha = 0.35; k.lineWidth = 3;
  for (let yy = topo; yy < base; yy += 40) for (let xx = x; xx < x + w; xx += 40) { k.beginPath(); k.moveTo(xx + 20, yy + 4); k.lineTo(xx + 36, yy + 20); k.lineTo(xx + 20, yy + 36); k.lineTo(xx + 4, yy + 20); k.closePath(); k.stroke(); }
  k.restore();
  k.fillStyle = '#c4582a'; k.fillRect(x - 12, topo - 26, w + 24, 30); k.lineWidth = 4; k.strokeStyle = TINTA; k.strokeRect(x - 12, topo - 26, w + 24, 30);
  for (let yy = topo + 50; yy < base - 160; yy += 170) for (let xx = x + 30; xx < x + w - 60; xx += 110) {
    caixa(k, xx, yy, 70, 110, '#2a3a4a', 4, 4); k.fillStyle = 'rgba(160,210,230,0.5)'; k.fillRect(xx + 8, yy + 8, 24, 94);
    k.fillStyle = TINTA; k.fillRect(xx - 10, yy + 104, 90, 10); for (let b = 0; b < 6; b++) k.fillRect(xx - 6 + b * 16, yy + 88, 4, 20);
  }
  caixa(k, x + w / 2 - 50, base - 190, 100, 190, '#5a3a24', 10, 4);
}
function calcada(k, y0, deslize = 0) {
  k.fillStyle = '#efe9da'; k.fillRect(-400, y0, W + 800, H + 600);
  k.strokeStyle = '#2a2622'; k.lineWidth = 16; k.lineCap = 'round';
  for (let j = 0; j < 14; j++) { const y = y0 + 50 + j * 70 + j * j * 6; k.beginPath(); for (let x = -400; x <= W + 400; x += 20) { const yy = y + Math.sin((x + deslize) / 90 + j) * (14 + j * 2); x === -400 ? k.moveTo(x, yy) : k.lineTo(x, yy); } k.stroke(); }
  k.fillStyle = '#b8b0a0'; k.fillRect(-400, y0 - 14, W + 800, 18); k.lineWidth = 4; k.strokeStyle = TINTA; k.strokeRect(-400, y0 - 14, W + 800, 18);
}
function bonde(k, x, y) {
  caixa(k, x, y - 360, 620, 300, '#f2c230', 26, 6); k.fillStyle = '#f4f0e6'; k.fillRect(x + 6, y - 200, 608, 34);
  for (let i = 0; i < 5; i++) caixa(k, x + 30 + i * 116, y - 330, 90, 110, '#3a5a6a', 6, 4);
  caixa(k, x - 10, y - 380, 640, 34, '#d8a020', 10, 5); k.strokeStyle = TINTA; k.lineWidth = 5; k.beginPath(); k.moveTo(x + 300, y - 380); k.lineTo(x + 380, y - 520); k.stroke();
  k.fillStyle = '#2a2622'; for (const wx of [x + 120, x + 500]) { elipse(k, wx, y - 52, 44, 44); k.fill(); }
  texto(k, '28', x + 560, y - 280, 60, '#2a2622');
}
function poste(k, x, y) {
  k.fillStyle = '#25262b'; k.fillRect(x - 18, y - 1300, 36, 1300); k.fillRect(x - 40, y - 60, 80, 60);
  k.fillRect(x - 60, y - 1360, 120, 70); k.fillStyle = '#f8e8b0'; k.fillRect(x - 46, y - 1350, 92, 50);
}
/* fumacinha (puffs subindo) */
function fumaca(k, x, y, t, s = 1, n = 5) {
  for (let i = 0; i < n; i++) { const f = ((t * 0.6 + i / n) % 1); k.fillStyle = `rgba(235,235,235,${0.55 * (1 - f)})`; elipse(k, x + Math.sin(f * 6 + i) * 20 * s, y - f * 260 * s, (16 + f * 40) * s, (14 + f * 34) * s); k.fill(); }
}
/* desenha a figura com escala k a partir do ponto da cabeça (centro da cabeça em hx, hy) */
function busto(c, o, a, hx, hy, k, flip = false) { pessoa(c, o, a, hx, hy + 800 * k, 1000 * k, { flip }); }
const MANGA_VOCE = '#e9e4d8', MANGA_FISCAL = '#4a505a';

/* ---------- P3: grua desce sobre a rua de Lisboa até você ---------- */
function p3(c, tl, tg) {
  const cam = camera([[0, 0, -420, 1.0, 0], [1.4, -20, -120, 1.03, 0], [2.77, -30, 0, 1.07, 0.01]], tl);
  camada(c, cam, 0.1, (k) => ceu(k));
  camada(c, cam, 0.3, (k) => colinaCastelo(k));
  camada(c, cam, 0.6, (k) => { predio(k, -320, 360, 760, 1250, 1); predio(k, 60, 300, 700, 1250, 2); predio(k, 380, 340, 820, 1250, 3); predio(k, 740, 320, 720, 1250, 4); predio(k, 1080, 340, 760, 1250, 0);
    placaAzulejo(k, 210, 900, 0.6, ['LISBOA']); k.fillStyle = '#9a9488'; k.fillRect(-400, 1250, W + 800, 400); });
  camada(c, cam, 0.85, (k) => { calcada(k, 1150, 0); bonde(k, lerp(1300, -500, tl / 2.77), 1220); });
  camada(c, cam, 1, (k) => {
    const levanta = rampa(tl, 1.15, 1.45); /* 6,86 "isqueiro": levanta o isqueiro */
    const [a1, a2] = bracoAte(1, lerp(380, 340, levanta), lerp(620, 330, levanta));
    pessoa(k, VOCE, { braco: [0.1, 0.05, a1, a2], maoD: 'fechada', piscar: piscar(tg, 7), olhar: levanta * 0.6,
      depois: (q) => { cigarroBoca(q, VOCE, false); isqueiro(q, lerp(380, 340, levanta) + 4, lerp(620, 330, levanta) - 48, 0.85, 0); } }, 620, 1760, 1500);
  });
  camada(c, cam, 1.5, (k) => poste(k, 40, 1700), 6);
}

/* ---------- P4: detalhe da licença do governo entrando, com carimbo ---------- */
function p4(c, tl, tg) {
  const cam = camera([[0, 0, 0, 1.0, -0.02], [1.28, 0, -30, 1.08, 0.02]], tl);
  camada(c, cam, 0.2, (k) => { k.fillStyle = '#6a4024'; k.fillRect(-400, -400, W + 800, H + 800); k.strokeStyle = 'rgba(40,20,10,0.35)'; k.lineWidth = 5; for (let y = -300; y < H + 300; y += 46) { k.beginPath(); k.moveTo(-400, y); k.bezierCurveTo(200, y + 20, 700, y - 20, 1500, y + 10); k.stroke(); } vinheta(k, 0.5); });
  camada(c, cam, 0.5, (k) => { /* papéis da repartição na mesa */
    for (const [x, y, r] of [[160, 520, -0.2], [900, 620, 0.25], [820, 1180, -0.1], [220, 1220, 0.15]]) { k.save(); k.translate(x, y); k.rotate(r); caixa(k, -170, -220, 340, 440, '#f2ecdc', 6, 4); k.fillStyle = '#b8b0a0'; for (let i = 0; i < 8; i++) k.fillRect(-140, -180 + i * 46, 280, 6); k.restore(); }
  });
  camada(c, cam, 1, (k) => {
    const e = sai(tl / 0.35), y = lerp(1500, 760, e);
    /* mão segurando a licença por baixo */
    mao(k, 330, y + 280, 2.0, VOCE.pele, 0.25, MANGA_VOCE, true);
    licenca(k, 540, y, 1.02, { rot: lerp(0.25, -0.05, e) });
    mao(k, 330, y + 230, 1.2, VOCE.pele, 0.25, null, true);
    k.save(); k.translate(540, y); k.rotate(lerp(0.25, -0.05, e)); carimbo(k, 'GOVERNO', -160, 120, 92, '#c8202a', tl - 0.55, -0.18); k.restore();
  });
}

/* ---------- P5: close, você acende o cigarro na rua ---------- */
function p5(c, tl, tg) {
  const cam = camera([[0, 30, 0, 1.0, 0], [1.96, -20, -40, 1.09, -0.015]], tl);
  camada(c, cam, 0.3, (k) => { ceu(k, '#86c8e8', '#e6f2f2'); predio(k, -330, 420, 300, 1500, 2); predio(k, 120, 380, 200, 1500, 3); predio(k, 520, 420, 260, 1500, 4); predio(k, 960, 420, 320, 1500, 1); }, 5);
  camada(c, cam, 0.6, (k) => { for (const [x, s] of [[120, 7], [920, 12]]) pessoa(k, { seed: s, pele: '#e8b48e', cabelo: 'bone', corCabelo: '#3a2a1a', roupa: 'jaqueta', humor: 'neutra' }, { piscar: 0 }, x, 1500, 780); }, 3);
  camada(c, cam, 1, (k) => {
    const sobe = rampa(tl, 0, 0.06), aceso = tl > 0.07, olhaLado = rampa(tl, 1.35, 1.55);
    const hx = 345, hy = lerp(480, 345, sobe);
    const [a1, a2] = bracoAte(1, hx, hy);
    const o = { ...VOCE, humor: olhaLado > 0.5 ? 'preocupada' : 'neutra' };
    busto(k, o, { braco: [0.1, 0.05, a1, a2], maoD: 'fechada', frente: true, piscar: aceso && tl < 0.3 ? 0.5 : piscar(tg, 7), olhar: lerp(0.4, -1, olhaLado),
      depois: (q) => { cigarroBoca(q, o, tl > 0.5); isqueiro(q, hx - 2, hy - 44, 0.9, 1); if (aceso && tl < 1.2) chama(q, hx + 2, hy - 96, 0.9, tg); if (tl > 0.6) fumaca(q, 345, 250, tg, 0.5, 4); } }, 520, 640, 1.85);
  });
  /* Halo quente que pulsa quando acende */
  if (tl > 0.07 && tl < 1.2) { const g = c.createRadialGradient(560, 600, 20, 560, 600, 520); g.addColorStop(0, 'rgba(255,190,90,0.22)'); g.addColorStop(1, 'rgba(255,190,90,0)'); c.fillStyle = g; c.fillRect(0, 0, W, H); }
}

/* ---------- P6: o fiscal entra grande e bate o talão da multa ---------- */
function p6(c, tl, tg) {
  const cam = camera([[0, 60, 0, 1.08, 0.03], [0.4, 0, 0, 1.02, 0], [2.3, -20, -30, 1.06, -0.01]], tl);
  camada(c, cam, 0.3, (k) => { ceu(k); predio(k, -330, 460, 260, 1500, 4); predio(k, 160, 380, 340, 1500, 0); predio(k, 560, 460, 220, 1500, 2); predio(k, 1040, 380, 300, 1500, 3); }, 4);
  camada(c, cam, 0.7, (k) => calcada(k, 1350, 100));
  camada(c, cam, 1, (k) => {
    const entra = sai(tl / 0.25), bate = rampa(tl, 0.0, 0.08, sai), escreve = rampa(tl, 0.54, 1.3, (x) => clamp(x));
    const x = lerp(1300, 760, entra), K = 1.85;
    const mh = [30, 440]; const [a1, a2] = bracoAte(-1, mh[0], mh[1]);
    const pena = [lerp(-90, 70, escreve), 372 + Math.sin(tg * 40) * 6 * (escreve > 0 && escreve < 1)];
    const [b1, b2] = bracoAte(1, pena[0] + 20, pena[1] + 30);
    busto(k, FISCAL, { braco: [a1, a2, b1, b2], frente: true, maoE: 'fechada', maoD: 'fechada', piscar: piscar(tg, 61), olhar: -0.8, boca: 0,
      depois: (q) => {
        const s = lerp(0.5, 0.36, bate);
        talao(q, -10, 300, s, escreve, -0.06);
        q.save(); q.translate(pena[0] + 20, pena[1] + 30); q.rotate(-0.6); caixa(q, -7, -110, 14, 110, '#1a1a2e', 4, 3); q.restore();
      } }, x, 600, K);
  });
}

/* ---------- P7: plano americano dos dois: o fiscal arranca o seu isqueiro ---------- */
function p7(c, tl, tg) {
  const pega = 14.70 - 13.90, puxa = rampa(tl, pega, pega + 0.3, sai), chega = rampa(tl, 0.1, pega, suave);
  const cam = camera([[0, -40, 0, 1.0, -0.03], [pega, 0, -10, 1.05, 0], [pega + 0.4, 50, -30, 1.08, 0.03], [1.83, 60, -40, 1.1, 0.03]], tl);
  camada(c, cam, 0.2, (k) => ceu(k));
  camada(c, cam, 0.5, (k) => { predio(k, -330, 520, 300, 1500, 3); predio(k, 200, 460, 380, 1500, 1); predio(k, 660, 520, 260, 1500, 0); }, 4);
  camada(c, cam, 0.8, (k) => calcada(k, 1350, 300));
  const KV = 1.35, KF = 1.45, VX = 290, VY = 560, FX = 800, FY = 520;
  /* ponto da sua mão (figura) e o mesmo ponto na figura do fiscal (espelhado) */
  const mv = [420, 560], sx = VX + (mv[0] - 250) * KV, sy = VY + (mv[1] - 175) * KV;
  const alvo = [250 + (FX - sx) / KF, 175 + (sy - FY) / KF];
  camada(c, cam, 1, (k) => {
    const recua = rampa(tl, pega, pega + 0.3, sai);
    const [a1, a2] = bracoAte(1, lerp(mv[0], 380, recua), lerp(mv[1], 600, recua));
    busto(k, { ...VOCE, humor: tl > pega ? 'preocupada' : 'neutra' }, { braco: [0.12, 0.05, a1, a2], frente: true, maoD: tl > pega ? 'aberta' : 'fechada', piscar: piscar(tg, 7), olhar: 1,
      depois: (q) => { cigarroBoca(q, VOCE, true); if (tl <= pega) isqueiro(q, mv[0] + 4, mv[1] - 46, 0.9, 0); } }, VX, VY, KV);
    const mf = tl <= pega ? [lerp(330, alvo[0], chega), lerp(640, alvo[1], chega)] : [lerp(alvo[0], 360, puxa), lerp(alvo[1], 330, puxa)];
    const [b1, b2] = bracoAte(1, mf[0], mf[1]);
    busto(k, FISCAL, { braco: [0.12, 0.05, b1, b2], frente: true, maoD: 'fechada', piscar: piscar(tg, 61), olhar: tl > pega ? -0.2 : 1,
      depois: (q) => { if (tl > pega) isqueiro(q, mf[0] - 4, mf[1] - 46, 0.9, 0); } }, FX, FY, KF, true);
    if (tl > pega && tl < pega + 0.35) { k.save(); k.strokeStyle = '#fff'; k.lineWidth = 10; k.lineCap = 'round'; for (let i = 0; i < 3; i++) { k.beginPath(); k.moveTo(sx + 40, sy - 40 + i * 40); k.lineTo(sx + 120, sy - 110 + i * 40); k.stroke(); } k.restore(); }
  });
}

/* ---------- P8: vitrine da tabacaria com os fósforos nacionais ---------- */
function p8(c, tl, tg) {
  const cam = camera([[0, -60, 0, 1.0, 0], [2.2, 60, -20, 1.07, 0]], tl);
  camada(c, cam, 0.25, (k) => { k.fillStyle = '#2e5a7a'; k.fillRect(-400, -400, W + 800, H + 800); for (let x = -400; x < W + 400; x += 60) { k.fillStyle = x % 120 ? '#2a5070' : '#335f80'; k.fillRect(x, -400, 30, H + 800); } });
  camada(c, cam, 0.6, (k) => {
    /* fachada de madeira e vidro */
    caixa(k, 20, 360, 1040, 1100, '#6a3a20', 16, 6); caixa(k, 70, 560, 940, 860, '#1e2a30', 6, 5);
    /* prateleiras com pilhas de caixas */
    for (let s = 0; s < 3; s++) { const y = 820 + s * 230; k.fillStyle = '#8a5a32'; k.fillRect(90, y, 900, 22); k.lineWidth = 4; k.strokeStyle = TINTA; k.strokeRect(90, y, 900, 22);
      for (let i = 0; i < 6; i++) for (let j = 0; j < 2; j++) caixaFosforos(k, 160 + i * 150, y - 56 - j * 92, 0.34, s * 17 + i * 3 + j, (i % 2 ? 0.03 : -0.03)); }
    /* reflexo no vidro */
    k.fillStyle = 'rgba(255,255,255,0.12)'; k.beginPath(); k.moveTo(160, 560); k.lineTo(320, 560); k.lineTo(120, 1420); k.lineTo(70, 1420); k.closePath(); k.fill();
    k.beginPath(); k.moveTo(560, 560); k.lineTo(620, 560); k.lineTo(420, 1420); k.lineTo(360, 1420); k.closePath(); k.fill();
  });
  camada(c, cam, 0.8, (k) => { /* letreiro: aparece em "fósforos" (16,76) */
    const e = rampa(tl, 16.70 - 15.73, 16.95 - 15.73, sai); if (e <= 0) { caixa(k, 90, 400, 900, 140, '#3a2412', 10, 5); return; }
    k.save(); k.translate(540, 470); k.scale(lerp(1.25, 1, e), lerp(1.25, 1, e)); k.globalAlpha = 1;
    caixa(k, -450, -72, 900, 144, '#c8202a', 12, 6); k.strokeStyle = '#f2c230'; k.lineWidth = 5; k.strokeRect(-436, -58, 872, 116);
    texto(k, 'FÓSFOROS NACIONAIS', 0, 4, 92, '#f2c230', { larg: 820, borda: 10 }); k.restore();
  });
  camada(c, cam, 1.4, (k) => { poste(k, 1050, 1900); k.fillStyle = '#3a2a1a'; k.fillRect(-400, 1460, W + 800, 600); }, 6);
}

/* ---------- P9: o vizinho acende no fósforo e sorri ---------- */
function p9(c, tl, tg) {
  const risca = 18.63 - 17.93, sorri = 19.68 - 17.93;
  const cam = camera([[0, -40, 0, 1.0, 0.02], [risca, 0, -20, 1.04, 0], [sorri, 10, -40, 1.08, 0], [2.28, 20, -50, 1.1, -0.01]], tl);
  camada(c, cam, 0.2, (k) => ceu(k, '#9ad0ec', '#f2f0e0'));
  camada(c, cam, 0.5, (k) => { predio(k, -330, 520, 200, 1700, 0); predio(k, 190, 400, 120, 1700, 3); predio(k, 590, 520, 260, 1700, 1); placaAzulejo(k, 820, 600, 0.55, ['LISBOA']); }, 3);
  camada(c, cam, 1, (k) => {
    /* mão esquerda segura a caixa; a direita risca e leva o fósforo ao cigarro */
    const sobe = rampa(tl, risca, risca + 0.35, sai);
    const caixaP = [140, 600];
    const fp = sobe > 0 ? [lerp(200, 330, sobe), lerp(560, 300, sobe)] : [lerp(260, 190, rampa(tl, 0.2, risca)), 580];
    const [a1, a2] = bracoAte(-1, caixaP[0], caixaP[1]); const [b1, b2] = bracoAte(1, fp[0] + 10, fp[1] + 20);
    const o = { ...VIZINHO, humor: tl > sorri ? 'alegre' : 'neutra' };
    busto(k, o, { braco: [a1, a2, b1, b2], frente: true, maoE: 'fechada', maoD: 'fechada', piscar: tl > sorri ? 0.7 : piscar(tg, 64), olhar: sobe > 0.3 ? 0.4 : -0.6,
      depois: (q) => {
        cigarroBoca(q, o, tl > risca + 0.5);
        caixaFosforos(q, caixaP[0] + 4, caixaP[1] - 30, 0.32, 5, -0.2);
        fosforo(q, fp[0], fp[1] + 40, 0.75, -0.3 + sobe * 0.9);
        if (tl > risca) { const ang = -0.3 + sobe * 0.9; const hx = fp[0] + Math.sin(ang) * 92, hy = fp[1] + 40 - Math.cos(ang) * 92; chama(q, hx, hy, 0.55, tg); }
        if (tl > risca + 0.6) fumaca(q, 345, 250, tg, 0.6, 5);
      } }, 520, 620, 1.7);
  });
  if (tl > sorri) { const e = clamp((tl - sorri) / 0.3); c.save(); c.globalAlpha = e * (1 - clamp((tl - sorri - 0.5) / 0.3)); for (const [x, y] of [[810, 470], [860, 560], [770, 590]]) { c.fillStyle = LARANJA; c.beginPath(); for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4, r = i % 2 ? 10 : 28; c.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r); } c.fill(); } c.restore(); }
}

/* ---------- P10: você em primeiro plano, triste de cigarro apagado; o vizinho feliz ao fundo ---------- */
function p10(c, tl, tg) {
  const cam = camera([[0, -30, 0, 1.0, 0.03], [1.4, 30, -30, 1.07, 0.0]], tl);
  camada(c, cam, 0.2, (k) => { ceu(k, '#8ab8d0', '#e0e8e8'); predio(k, -330, 480, 260, 1600, 2); predio(k, 150, 420, 160, 1600, 4); predio(k, 570, 480, 300, 1600, 0); }, 3);
  camada(c, cam, 0.55, (k) => { calcada(k, 1250, 200);
    pessoa(k, { ...VIZINHO, humor: 'alegre' }, { braco: [0.1, 0.05, 0.3, 0.9], maoD: 'fechada', piscar: 0.7, depois: (q) => { cigarroBoca(q, VIZINHO, true); fumaca(q, 345, 250, tg, 0.8, 6); } }, 280, 1300, 1000);
  });
  camada(c, cam, 1, (k) => {
    busto(k, { ...VOCE, humor: 'preocupada' }, { braco: [0.12, 0.05, 0.12, 0.05], piscar: tl > 0.9 && tl < 1.0 ? 0.8 : 0.3, olhar: -0.9,
      depois: (q) => { q.save(); q.translate(262, 250); q.rotate(0.55); q.translate(-262, -250); cigarroBoca(q, VOCE, false); q.restore(); } }, 790, 700, 1.75, true);
  });
}

export const planos = [
  { n: 3, ini: 5.59, fim: 8.36, trans: 'chicote', rotulo: 'EM PORTUGAL', desenhar: p3 },
  { n: 4, ini: 8.36, fim: 9.64, rotulo: 'A LICENÇA', desenhar: p4 },
  { n: 5, ini: 9.64, fim: 11.60, rotulo: 'NA RUA', desenhar: p5 },
  { n: 6, ini: 11.60, fim: 13.90, trans: 'zoom', rotulo: 'A MULTA', desenhar: p6 },
  { n: 7, ini: 13.90, fim: 15.73, rotulo: 'O FISCAL', desenhar: p7 },
  { n: 8, ini: 15.73, fim: 17.93, rotulo: 'FÓSFOROS NACIONAIS', desenhar: p8 },
  { n: 9, ini: 17.93, fim: 20.21, trans: 'chicote', rotulo: 'SEU VIZINHO', desenhar: p9 },
  { n: 10, ini: 20.21, fim: 21.61, rotulo: 'ESSE ESTÁ EM DIA', desenhar: p10 },
];

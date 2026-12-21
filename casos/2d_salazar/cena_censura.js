/* P11–P14: a censura. Sala da Comissão, o lápis azul em plongée, o censor sob a lâmpada e o carimbo VISADO.
   Ações com som: P11 jornais deslizam 21.7–23.4 (papel), P12 lápis entra 24.08, risca 25.17–25.49 (lápis),
   P13 lâmpada balança, P14 carimbo bate 27.26 (impacto forte), sobe 27.6. */
import { W, H, camera, camada, pessoa, piscar, caixa, mao, vinheta, clamp, sai, suave, rampa, lerp } from './motor2d.js';
import { retRed, contorno, elipse, rng, TINTA, bracoAte, figurante } from './pessoa.js';
import { CENSOR } from './elenco.js';
import { jornal, lapisAzul, carimboMao } from './objetos2d.js';

const PELE_C = CENSOR.pele, MANGA_C = CENSOR.corRoupa;

/* parede da sala da censura: verde-acinzentada, janelas altas com luz, estantes de pastas */
function paredeCensura(k, t = 0) {
  k.fillStyle = '#3e4a42'; k.fillRect(-400, -300, W + 800, 1700);
  k.fillStyle = '#34403a'; for (let x = -400; x < W + 400; x += 150) k.fillRect(x, -300, 10, 1700);
  for (const x of [-180, 330, 840]) {
    caixa(k, x, 330, 260, 560, '#cfe0d8', 6, 6);
    k.fillStyle = '#e8f2ea'; k.fillRect(x + 14, 344, 232, 532);
    k.strokeStyle = TINTA; k.lineWidth = 6; k.beginPath(); k.moveTo(x + 130, 330); k.lineTo(x + 130, 890); k.moveTo(x, 610); k.lineTo(x + 260, 610); k.stroke();
    const g = k.createLinearGradient(x, 900, x + 300, 1400); g.addColorStop(0, 'rgba(255,250,220,0.22)'); g.addColorStop(1, 'rgba(255,250,220,0)');
    k.fillStyle = g; k.beginPath(); k.moveTo(x, 890); k.lineTo(x + 260, 890); k.lineTo(x + 420, 1400); k.lineTo(x + 120, 1400); k.closePath(); k.fill();
  }
  /* rodapé e chão de tacos */
  k.fillStyle = '#5a3a24'; k.fillRect(-400, 1150, W + 800, 900);
  k.strokeStyle = 'rgba(0,0,0,0.25)'; k.lineWidth = 4; for (let x = -400; x < W + 400; x += 90) { k.beginPath(); k.moveTo(x, 1150); k.lineTo(x - 140, 2000); k.stroke(); }
  k.fillStyle = '#2a1e16'; k.fillRect(-400, 1130, W + 800, 26);
}
/* estantes de arquivo (meio) */
function estantes(k) {
  for (const x of [-300, 1080]) {
    caixa(k, x, 420, 420, 760, '#6a4a2e', 6, 6);
    for (let i = 0; i < 5; i++) { k.fillStyle = '#4a3020'; k.fillRect(x + 12, 440 + i * 148, 396, 10);
      const r = rng(i + x); for (let j = 0; j < 9; j++) { const w = 30 + r() * 12; caixa(k, x + 22 + j * 43, 460 + i * 148, w, 118 - r() * 20, ['#c9b48a', '#a8423a', '#e6dcc4', '#5a6a8a'][j % 4], 3, 3); } }
  }
}
/* folha de jornal deitada na mesa (perspectiva achatada) */
function jornalDeitado(k, x, y, s, rot = 0) {
  k.save(); k.translate(x, y); k.scale(1, 0.42); k.rotate(rot); jornal(k, 0, 0, s); k.restore();
}
/* mesa do censor vista de frente: tampo e painel */
function mesa(k, y = 1040, x0 = -300, x1 = W + 300) {
  k.fillStyle = '#6a3e22'; k.beginPath(); k.moveTo(x0, y); k.lineTo(x1, y); k.lineTo(x1, y + 90); k.lineTo(x0, y + 90); k.closePath(); k.fill(); contorno(k, 6);
  caixa(k, x0 + 60, y + 90, x1 - x0 - 120, 700, '#4e2c18', 4, 6);
  k.strokeStyle = 'rgba(0,0,0,0.3)'; k.lineWidth = 5; for (let x = x0 + 200; x < x1 - 100; x += 320) { k.strokeRect(x, y + 150, 260, 260); }
}
/* lâmpada pendente: fio vem de cima, cúpula verde, ângulo de balanço */
export function lampada(k, x, yTopo, len, ang, luz = 0.5) {
  k.save(); k.translate(x, yTopo); k.rotate(ang);
  k.strokeStyle = TINTA; k.lineWidth = 6; k.beginPath(); k.moveTo(0, 0); k.lineTo(0, len); k.stroke();
  if (luz > 0) { const g = k.createLinearGradient(0, len, 0, len + 1400); g.addColorStop(0, `rgba(255,236,170,${luz})`); g.addColorStop(1, 'rgba(255,236,170,0)');
    k.fillStyle = g; k.beginPath(); k.moveTo(-90, len + 60); k.lineTo(90, len + 60); k.lineTo(520, len + 1500); k.lineTo(-520, len + 1500); k.closePath(); k.fill(); }
  k.fillStyle = '#2e6a4a'; k.beginPath(); k.moveTo(-40, len); k.lineTo(40, len); k.lineTo(120, len + 70); k.lineTo(-120, len + 70); k.closePath(); k.fill(); contorno(k, 5);
  k.fillStyle = '#fff4c8'; elipse(k, 0, len + 76, 40, 18); k.fill();
  k.restore();
}

/* P11: sala geral; jornais deslizam pela mesa até as mãos do censor */
function p11(c, tl, tg) {
  const cam = camera([[0, 0, -30, 1.0], [2.18, 0, -70, 1.08]], tl);
  camada(c, cam, 0.25, (k) => paredeCensura(k, tl));
  camada(c, cam, 0.55, (k) => {
    estantes(k);
    /* dois funcionários lendo ao fundo */
    for (const [x, sd] of [[150, 71], [930, 72]]) { caixa(k, x - 200, 1000, 400, 34, '#5a3420', 4, 4); caixa(k, x - 180, 1034, 360, 200, '#4a2a18', 4, 4); for (let i = 0; i < 4; i++) jornalDeitado(k, x + (i % 2) * 10, 990 - i * 14, 0.3, 0.1 - i * 0.04); }
  });
  camada(c, cam, 1, (k) => {
    /* o censor atrás da mesa, mãos esperando o jornal */
    const pega = clamp((tg - 23.1) / 0.35);
    const mE = bracoAte(-1, 150, 760 + pega * 40), mD = bracoAte(1, 350, 760 + pega * 40);
    pessoa(k, { ...CENSOR, sentado: true }, { braco: [mE[0], mE[1], mD[0], mD[1]], frente: true, piscar: piscar(tg, 6), olhar: lerp(-0.8, 0, rampa(tg, 22.6, 23.2)) }, 540, 1560, 1250);
    mesa(k, 1040);
    /* fila de jornais chegando da esquerda pela mesa (esteira) */
    k.fillStyle = '#3a3a3e'; k.fillRect(-300, 1050, 700, 26); for (let x = -300; x < 400; x += 60) { k.fillStyle = '#8a8c90'; elipse(k, x, 1063, 12, 12); k.fill(); }
    for (let i = 0; i < 4; i++) {
      const chega = 21.75 + i * 0.45, x = lerp(-260, 540, sai(clamp((tg - chega) / 0.9))) - i * 0;
      if (i > 0 && tg < chega) continue;
      const xi = i === 0 ? x : lerp(-360, 300 - i * 200, sai(clamp((tg - chega) / 0.9)));
      jornalDeitado(k, xi, 1040 - 8, 0.5, -0.05);
    }
  });
  /* frente desfocada: pilha de papéis e tinteiro */
  camada(c, cam, 1.5, (k) => {
    for (let i = 0; i < 6; i++) caixa(k, -120 + i * 4, 1500 - i * 26, 420, 40, i % 2 ? '#efe8d6' : '#e2d8be', 4, 4);
    caixa(k, 840, 1430, 220, 160, '#1a2a4a', 20, 5); caixa(k, 900, 1390, 100, 50, '#2a2a2e', 6, 4);
  }, 10);
  vinheta(c, 0.45);
}

/* P12: plongée sobre a página; o lápis azul entra (24.08) e risca (25.17) */
const S12 = 0.86, CX12 = 540, CY12 = 840;
const pg12 = (px, py) => [CX12 + (px - 400) * S12, CY12 + (py - 560) * S12];
function pontaLapis(u) { /* ponta do lápis no parágrafo 1 (9 linhas) quando o risco está em u */
  const n = 9, kk = Math.min(n - 1, Math.floor(u * n)), f = clamp(u * n - kk);
  return pg12(40 - 6 + 222 * f, 250 + kk * 28 + 4 + (kk % 2 ? -3 : 3));
}
/* manga que sai da mão e passa da borda da tela (braço nunca solto) */
function mangaLonga(k, x, y, ang, s) { k.save(); k.translate(x, y); k.rotate(ang); k.scale(s, s); caixa(k, -50, 26, 100, 1800, MANGA_C, 28, 4); k.fillStyle = 'rgba(0,0,0,0.18)'; k.fillRect(-46, 30, 92, 16); k.fillStyle = '#f2eee4'; k.fillRect(-46, 22, 92, 12); k.restore(); }
function maoLapis(k, x, y, ang = 0.6) {
  lapisAzul(k, x, y, 1.0, ang);
  const hx = x + Math.cos(ang) * 230, hy = y + Math.sin(ang) * 230;
  mangaLonga(k, hx, hy, -0.6, 1.3); mao(k, hx, hy, 1.3, PELE_C, -0.6, null, true);
}
function p12(c, tl, tg) {
  const cam = camera([[0, 30, 0, 1.0, 0.03], [1.7, -20, -20, 1.07, -0.02]], tl);
  camada(c, cam, 0.4, (k) => { /* tampo de madeira */
    k.fillStyle = '#7a4a2a'; k.fillRect(-400, -300, W + 800, H + 600);
    k.strokeStyle = 'rgba(40,20,10,0.25)'; k.lineWidth = 6; for (let y = -300; y < H + 300; y += 70) { k.beginPath(); k.moveTo(-400, y); k.bezierCurveTo(200, y + 20, 700, y - 20, W + 400, y + 10); k.stroke(); }
    /* outras provas por baixo */
    jornal(k, 180, 520, 0.7, { rot: -0.25 }); jornal(k, 940, 1300, 0.7, { rot: 0.3 });
  });
  const u = clamp((tg - 25.17) / 0.9);
  camada(c, cam, 1, (k) => {
    jornal(k, CX12, CY12, S12, { riscos: [u, 0, 0] });
    /* lápis: entra pela direita em 24.08 e encosta no começo do parágrafo */
    const entra = sai(clamp((tg - 24.0) / 0.45));
    const [px, py] = tg < 25.17 ? pontaLapis(0) : pontaLapis(u);
    const lev = tg < 25.17 ? 60 * (1 - rampa(tg, 24.6, 25.1)) : 0;
    k.save(); k.translate((1 - entra) * 900, (1 - entra) * 300 - lev); maoLapis(k, px, py); k.restore();
  });
  camada(c, cam, 1.5, (k) => { /* frente desfocada: canto da cúpula da lâmpada e um carimbo deitado na mesa */
    k.fillStyle = '#2e6a4a'; elipse(k, -40, 180, 260, 200); k.fill();
    caixa(k, 900, 1560, 260, 120, '#4a2c1a', 10, 5);
  }, 12);
  vinheta(c, 0.5);
}

/* P13: close do censor sob a lâmpada que balança */
function p13(c, tl, tg) {
  const cam = camera([[0, 0, 40, 1.0], [1.54, 0, 10, 1.07]], tl);
  const ang = Math.sin(tl * 3.4) * 0.16 * (1 - tl * 0.25);
  camada(c, cam, 0.2, (k) => {
    k.fillStyle = '#1e2420'; k.fillRect(-400, -300, W + 800, H + 600);
    k.fillStyle = '#262e28'; for (let x = -400; x < W + 400; x += 150) k.fillRect(x, -300, 10, H + 600);
    caixa(k, -100, 420, 300, 600, '#2c3630', 6, 5); caixa(k, 880, 420, 300, 600, '#2c3630', 6, 5);
  });
  camada(c, cam, 0.7, (k) => {
    /* mancha de luz que anda com o balanço */
    const lx = 540 + Math.sin(ang) * 700;
    const g = k.createRadialGradient(lx, 820, 40, lx, 820, 640); g.addColorStop(0, 'rgba(255,230,160,0.45)'); g.addColorStop(1, 'rgba(255,230,160,0)'); k.fillStyle = g; k.fillRect(-400, 200, W + 800, 1400);
  });
  camada(c, cam, 1, (k) => {
    const mE = bracoAte(-1, 130, 640), mD = bracoAte(1, 370, 640);
    pessoa(k, { ...CENSOR, sentado: true }, { braco: [mE[0], mE[1], mD[0], mD[1]], frente: true, piscar: piscar(tg, 9), olhar: lerp(0.7, 0, rampa(tg, 25.8, 26.3)) }, 540, 720 + 0.8 * 1780, 1780);
    /* reflexo da lâmpada nos óculos, ao ritmo do balanço */
    const hx = 540 - 250 * 1.78, hy = 720 + 0.8 * 1780 - 975 * 1.78;
    k.save(); k.translate(hx, hy); k.scale(1.78, 1.78);
    for (const s of [-1, 1]) { k.fillStyle = `rgba(255,250,220,${0.25 + 0.35 * Math.max(0, Math.sin(ang * 8 + s))})`; elipse(k, 250 + s * 44 + Math.sin(ang) * 14, 160, 14, 9, -0.6); k.fill(); }
    k.restore();
    lampada(k, 540, -300, 560, ang, 0.32);
  });
  camada(c, cam, 1.45, (k) => { /* frente desfocada: borda da mesa com papéis */
    k.fillStyle = '#5a3420'; k.fillRect(-400, 1640, W + 800, 400);
    jornal(k, 260, 1700, 0.6, { rot: 0.15 }); jornal(k, 860, 1720, 0.6, { rot: -0.2 });
  }, 12);
  vinheta(c, 0.6);
}

/* P14: carimbo desce e bate em 27.26; a câmera recua */
const BATE = 27.26;
function p14(c, tl, tg) {
  const cam = camera([[0, 0, -60, 1.1], [0.35, 0, -60, 1.1], [3.24, 0, 0, 1.0]], tl);
  const S = 0.86, CX = 540, CY = 840;
  const imp = tg - BATE;
  camada(c, cam, 0.4, (k) => {
    k.fillStyle = '#7a4a2a'; k.fillRect(-400, -300, W + 800, H + 600);
    k.strokeStyle = 'rgba(40,20,10,0.25)'; k.lineWidth = 6; for (let y = -300; y < H + 300; y += 70) { k.beginPath(); k.moveTo(-400, y); k.bezierCurveTo(200, y + 20, 700, y - 20, W + 400, y + 10); k.stroke(); }
    /* pilha de jornais já visados ao lado */
    for (let i = 0; i < 5; i++) jornal(k, -120 + i * 6, 1200 - i * 14, 0.55, { rot: 0.1 - i * 0.03, riscos: [1, 1, 1], carimbo: 1 });
    caixa(k, 960, 1180, 260, 200, '#3a1a5a', 14, 5); k.fillStyle = '#6a1aa0'; elipse(k, 1090, 1280, 100, 70); k.fill(); /* almofada de tinta */
  });
  camada(c, cam, 1, (k) => {
    jornal(k, CX, CY, S, { riscos: [1, 1, 1], carimbo: clamp(imp / 0.33) });
    /* carimbo: desce de cima (27.03–27.26), bate, sobe e sai (27.5–28.2) */
    let y;
    if (imp < 0) y = lerp(-500, 0, Math.pow(clamp((tg - 27.03) / 0.23), 2));
    else if (imp < 0.18) y = 8 * Math.sin(imp / 0.18 * Math.PI);
    else y = -lerp(0, 1400, suave(clamp((imp - 0.25) / 0.7)));
    const bx = CX, by = CY + 400 * S + 90;
    if (y > -1300) { k.save(); k.translate(0, y); carimboMao(k, bx, by, 1.4); mangaLonga(k, bx, by - 330, Math.PI, 1.5); mao(k, bx, by - 330, 1.5, PELE_C, Math.PI, null, true); k.restore(); }
    /* poeira de tinta na batida */
    if (imp >= 0 && imp < 0.3) { const r = rng(14); k.fillStyle = `rgba(122,26,176,${0.6 * (1 - imp / 0.3)})`; for (let i = 0; i < 14; i++) { const a = r() * Math.PI * 2, d = 300 + imp * 900 * r(); elipse(k, bx + Math.cos(a) * d, by - 40 + Math.sin(a) * d * 0.4, 10, 10); k.fill(); } }
  });
  camada(c, cam, 1.5, (k) => { caixa(k, 820, 1600, 360, 60, '#1d4fd8', 6, 5); caixa(k, -160, 1580, 300, 300, '#efe8d6', 6, 5); }, 12);
  vinheta(c, 0.5);
}

export const planos = [
  { n: 11, ini: 21.61, fim: 23.79, trans: 'flash', rotulo: 'O JORNAL', desenhar: p11 },
  { n: 12, ini: 23.79, fim: 25.49, rotulo: 'LÁPIS AZUL', desenhar: p12 },
  { n: 13, ini: 25.49, fim: 27.03, rotulo: 'O CENSOR', desenhar: p13 },
  { n: 14, ini: 27.03, fim: 30.27, trans: 'zoom', rotulo: 'VISADO', desenhar: p14 },
];

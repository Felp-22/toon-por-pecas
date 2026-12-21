/* P27-P32: a autorização do marido, 36 anos no gabinete, a cadeira em 68, a licença do isqueiro até 1970 e o retrato final. */
import { W, H, camera, camada, pessoa, piscar, caixa, texto, carimbo, chama, isqueiro, mao, vinheta, raios, clamp, sai, suave, rampa, lerp, pernasSentado, LARANJA } from './motor2d.js';
import { retRed, contorno, elipse, rng, TINTA, bracoAte, cigarroBoca } from './pessoa.js';
import { VOCE, ESPOSA, desenharSalazar } from './elenco.js';
import { passaporte, autorizacao, calendario, licenca, retrato, cadeiraLona, caixaFosforos } from './objetos2d.js';

const X0 = -300, X1 = 1380;
const VELHO = { ...VOCE, velho: true, corCabelo: '#b8b4ac', corBigode: '#c8c4bc' };
function parede(k, cor, faixa) { k.fillStyle = cor; k.fillRect(X0, -300, X1 - X0, 2400); if (faixa) { k.fillStyle = faixa; for (let x = X0; x < X1; x += 120) k.fillRect(x, -300, 10, 2400); } }
function chao(k, y, cor) { k.fillStyle = cor; k.fillRect(X0, y, X1 - X0, 1200); k.lineWidth = 6; k.strokeStyle = TINTA; k.beginPath(); k.moveTo(X0, y); k.lineTo(X1, y); k.stroke(); }
/* Salazar em pé/sentado com os pés (ou o fundo do tronco) em (x, y) e altura h */
function salazar(k, a, x, y, h, o = {}) { const s = h / 1000; k.save(); k.translate(x - 250 * s, y - 975 * s); k.scale(s, s); desenharSalazar(k, a, o); k.restore(); }
/* gabinete: parede verde, estante, janela com Lisboa */
export function gabinete(k) {
  parede(k, '#2e4a36', '#28402f');
  caixa(k, -200, 360, 380, 760, '#5a3a22', 6, 7); const r = rng(4);
  for (let y = 400; y < 1100; y += 140) { k.fillStyle = '#3a2414'; k.fillRect(-190, y + 110, 360, 16); for (let x = -180; x < 160; x += 34) { k.fillStyle = ['#7a2a1a', '#2a4a6a', '#8a7a3a', '#3a5a3a'][Math.floor(r() * 4)]; k.fillRect(x, y + 10 + r() * 20, 28, 100 - r() * 20); } }
  caixa(k, 1050, 380, 300, 520, '#9ac4d8', 6, 8); k.fillStyle = '#d8c8a8'; k.fillRect(1050, 700, 300, 200); k.fillStyle = '#c84a2a'; for (let x = 1060; x < 1350; x += 60) k.fillRect(x, 690 - (x % 120) / 3, 40, 20);
  k.fillStyle = '#5a3a22'; k.fillRect(1192, 380, 16, 520); k.fillRect(1050, 630, 300, 16);
}

/* ---------- P27 a esposa com o passaporte; você assina (detalhe a partir de 54,25) ---------- */
function p27(c, tl, tg) {
  if (tg < 54.25) {
    const cam = camera([[0, -30, 0, 1.0], [2.13, 30, -20, 1.07]], tl);
    camada(c, cam, 0.4, (k) => { parede(k, '#c9a878', '#bf9c6c'); caixa(k, 760, 420, 320, 260, '#8ab0c8', 6, 8); k.fillStyle = '#6a4a2e'; k.fillRect(910, 420, 14, 260); k.fillRect(760, 540, 320, 14);
      caixa(k, 140, 460, 200, 250, '#6a4a2a', 8, 6); k.fillStyle = '#e8dcc0'; k.fillRect(160, 480, 160, 210); k.fillStyle = '#b3241b'; elipse(k, 240, 585, 50, 60); k.fill(); chao(k, 1330, '#7a5434'); });
    camada(c, cam, 1, (k) => {
      /* esposa em pé, passaporte junto ao peito */
      pessoa(k, { ...ESPOSA, humor: 'preocupada' }, { braco: [0.15, 0.05, ...bracoAte(1, 320, 470)], olhar: 0.7, piscar: piscar(tg, 2), frente: false,
        depois: (q) => passaporte(q, 330, 470, 0.42, -0.15) }, 330, 1430, 1120);
      /* você sentado à mesa, à direita */
      pessoa(k, { ...VOCE, sentado: true, humor: 'neutra' }, { braco: [0.1, 0.5, 0.1, 0.5], olhar: -0.7, piscar: piscar(tg, 5) }, 760, 1640, 1180);
      caixa(k, 520, 1180, 900, 50, '#6a4a2e', 6, 6); k.fillStyle = '#4a321e'; k.fillRect(540, 1230, 860, 600);
      autorizacao(k, 760, 1150, 0.28, 0, -0.08);
    });
    camada(c, cam, 1.5, (k) => { k.fillStyle = '#3a2416'; k.fillRect(-140, -300, 130, 2400); }, 10);
    vinheta(c, 0.4);
  } else {
    /* detalhe: a mão assina a autorização */
    const t2 = tg - 54.25, cam = camera([[0, 0, 0, 1.0], [1.3, 0, -20, 1.06]], t2);
    const u = rampa(tg, 54.3, 55.3, (x) => x);
    camada(c, cam, 0.3, (k) => { k.fillStyle = '#5a3a22'; k.fillRect(X0, -300, X1 - X0, 2400); k.fillStyle = 'rgba(0,0,0,0.1)'; for (let y = -300; y < 2100; y += 70) k.fillRect(X0, y, X1 - X0, 6); });
    camada(c, cam, 0.7, (k) => passaporte(k, 900, 560, 0.7, 0.25));
    camada(c, cam, 1, (k) => {
      autorizacao(k, 500, 760, 0.86, u, -0.04);
      /* ponta da caneta no fim da assinatura */
      const i = Math.floor(u * 60), px = 500 + (130 + i * 7.4 - 350) * 0.86, py = 760 + (730 + Math.sin(i * 0.9) * 22 + Math.sin(i * 0.31) * 10 - 450) * 0.86;
      k.save(); k.translate(px, py); k.rotate(0.55); caixa(k, -10, -260, 20, 260, '#1a1a2a', 6, 4); k.fillStyle = '#c9a23a'; k.fillRect(-10, -150, 20, 10); k.restore();
      mao(k, px + 70, py - 120, 1.3, VOCE.pele, -0.4, '#e9e4d8');
    });
    vinheta(c, 0.45);
  }
}

/* ---------- P28 36 anos: Salazar no gabinete e o calendário a virar ---------- */
function p28(c, tl, tg) {
  const cam = camera([[0, 40, 0, 1.0], [1.94, -30, -20, 1.08]], tl);
  const k0 = rampa(tl, 0.2, 1.5, (x) => 1 - Math.pow(1 - x, 2)), ano = Math.round(lerp(1932, 1968, k0));
  const folha = (lerp(1932, 1968, k0) % 1);
  camada(c, cam, 0.4, (k) => gabinete(k));
  camada(c, cam, 0.7, (k) => { calendario(k, 820, 640, 0.8, ano, { vermelho: ano >= 1968, folha: ano < 1968 ? folha : 0 }); });
  camada(c, cam, 1, (k) => {
    k.save(); const s = 1.75; k.translate(400 - 250 * s, 600 - 175 * s); k.scale(s, s); desenharSalazar(k, { braco: [0.2, 0.4, 0.2, 0.4], piscar: piscar(tg, 4), olhar: 0.6 }); k.restore();
    /* mesa do gabinete */
    caixa(k, X0, 1160, X1 - X0, 60, '#6a3a1e', 4, 7); k.fillStyle = '#4a2814'; k.fillRect(X0, 1220, X1 - X0, 800);
    caixa(k, 620, 1110, 180, 50, '#e8e0c8', 4, 4); k.fillStyle = '#1a1a1a'; elipse(k, 860, 1135, 34, 24); k.fill(); contorno(k, 4);
  });
  camada(c, cam, 1.45, (k) => { k.fillStyle = '#5a1a14'; k.fillRect(-160, -300, 150, 2400); k.fillRect(1080, -300, 160, 2400); }, 10);
  /* "36 ANOS" bate junto do "36" */
  carimbo(c, '36 ANOS', 760, 1010, 76, '#d0202a', tg - 56.27, -0.1);
  vinheta(c, 0.4);
}

/* cadeira de lona vista de frente: 'tras' = encosto e lona, 'frente' = braços e pés; rasga 0..1 */
function cadeiraFrente(k, x, y, rasga, parte) {
  if (parte === 'tras') {
    k.strokeStyle = '#8a5a32'; k.lineWidth = 30; k.lineCap = 'round'; k.beginPath(); k.moveTo(x - 250, y); k.lineTo(x - 230, y - 700); k.moveTo(x + 250, y); k.lineTo(x + 230, y - 700); k.stroke();
    k.lineWidth = 6; k.strokeStyle = TINTA; k.beginPath(); k.moveTo(x - 265, y); k.lineTo(x - 245, y - 700); k.moveTo(x + 265, y); k.lineTo(x + 245, y - 700); k.stroke();
    /* lona listrada do encosto ao assento; ao rasgar, abre ao meio */
    const meio = rasga * 120;
    for (const lado of [-1, 1]) { k.save(); k.beginPath(); if (lado < 0) k.rect(x - 230, y - 690, 230 - meio / 2, 560 + rasga * 60); else k.rect(x + meio / 2, y - 690, 230 - meio / 2, 560 + rasga * 60); k.clip();
      for (let i = 0; i < 8; i++) { k.fillStyle = i % 2 ? '#f2efe6' : '#2f6aa8'; k.fillRect(x - 230 + i * 57.5, y - 690, 58, 620); } k.restore(); }
    k.lineWidth = 6; k.strokeStyle = TINTA; k.strokeRect(x - 230, y - 690, 460, 560);
  } else {
    k.fillStyle = '#8a5a32'; retRed(k, x - 300, y - 360, 110, 34, 12); k.fill(); contorno(k, 5); retRed(k, x + 190, y - 360, 110, 34, 12); k.fill(); contorno(k, 5);
    k.strokeStyle = '#8a5a32'; k.lineWidth = 26; k.beginPath(); k.moveTo(x - 280, y - 330); k.lineTo(x - 300, y); k.moveTo(x + 280, y - 330); k.lineTo(x + 300, y); k.stroke();
    k.lineWidth = 5; k.strokeStyle = TINTA; k.beginPath(); k.moveTo(x - 293, y - 330); k.lineTo(x - 313, y); k.moveTo(x + 293, y - 330); k.lineTo(x + 313, y); k.stroke();
  }
}
/* ---------- P29 a cadeira de lona cede (corte antes da queda); 1968 ---------- */
function terraco(k) {
  const g = k.createLinearGradient(0, -300, 0, 1000); g.addColorStop(0, '#7ab8e0'); g.addColorStop(1, '#d8ecf4'); k.fillStyle = g; k.fillRect(X0, -300, X1 - X0, 1400);
}
function p29(c, tl, tg) {
  const caiu = tg - 58.38;
  if (tg < 58.62) {
    const cam = camera([[0, 0, 0, 1.0, -0.02], [0.8, 0, -10, 1.05, -0.06], [1.2, 0, -10, 1.08, -0.06]], tl);
    const cai = caiu < 0 ? 0 : sai(caiu / 0.22) * 0.45;
    camada(c, cam, 0.15, (k) => { terraco(k); k.fillStyle = 'rgba(255,255,255,0.9)'; elipse(k, 200, 300, 120, 40); k.fill(); elipse(k, 900, 220, 90, 30); k.fill(); });
    camada(c, cam, 0.4, (k) => { k.fillStyle = '#4a8ab0'; k.fillRect(X0, 820, X1 - X0, 200); k.fillStyle = '#c89a6a'; for (let x = X0; x < X1; x += 90) { k.fillRect(x, 760 - (x * 13 % 70), 80, 120); } });
    camada(c, cam, 0.7, (k) => { chao(k, 1020, '#c8a07a'); k.fillStyle = '#e8e2d4'; k.fillRect(X0, 900, X1 - X0, 30); for (let x = X0; x < X1; x += 70) caixa(k, x, 930, 26, 90, '#e8e2d4', 4, 4);
      caixa(k, 30, 1080, 160, 150, '#b0583a', 10, 6); k.fillStyle = '#3a7a3a'; for (let i = 0; i < 5; i++) { elipse(k, 60 + i * 26, 1050 - (i % 2) * 30, 40, 60); k.fill(); contorno(k, 4); } });
    camada(c, cam, 1, (k) => {
      const desce = cai * 260, inc = cai * 0.35;
      k.save(); k.translate(540, 1340); k.rotate(inc * 0.5); k.translate(-540, -1340);
      cadeiraFrente(k, 540, 1340, cai, 'tras');
      /* Salazar sentado na lona (o fundo do tronco no assento) */
      const s = 1.1; k.save(); k.translate(540, 1200 + desce); k.rotate(-inc); k.translate(-250 * s, -650 * s); k.scale(s, s);
      pernasSentado(k, '#24262e', 777 - desce / s * 0.6);
      desenharSalazar(k, { braco: caiu < 0 ? [0.3, 0.6, 0.3, 0.6] : [1.9, 0.5, 1.9, 0.5], boca: caiu < 0 ? 0 : 0.8, olhar: caiu < 0 ? 0.4 : 0, piscar: caiu < 0 ? piscar(tg, 6) : 0 }, { sentado: true, humor: caiu < 0 ? 'neutra' : 'preocupada' });
      k.restore();
      cadeiraFrente(k, 540, 1340, cai, 'frente');
      k.restore();
    });
    camada(c, cam, 1.5, (k) => { k.fillStyle = '#3a7a3a'; for (let i = 0; i < 6; i++) { elipse(k, 960 + i * 40, 1650 - (i % 2) * 60, 70, 110); k.fill(); } }, 10);
  } else {
    /* depois: a cadeira tombada, vazia, e o ano */
    const t2 = tg - 58.62, cam = camera([[0, -20, 0, 1.0], [1.43, 20, -10, 1.06]], t2);
    camada(c, cam, 0.15, (k) => terraco(k));
    camada(c, cam, 0.5, (k) => { k.fillStyle = '#4a8ab0'; k.fillRect(X0, 820, X1 - X0, 200); chao(k, 1000, '#c8a07a'); k.fillStyle = '#e8e2d4'; k.fillRect(X0, 880, X1 - X0, 30); });
    camada(c, cam, 1, (k) => { k.fillStyle = 'rgba(0,0,0,0.2)'; elipse(k, 540, 1300, 420, 34); k.fill(); k.save(); k.translate(540, 1290); k.rotate(-1.4); k.translate(-540, -1290); cadeiraFrente(k, 540, 1290, 1, 'tras'); cadeiraFrente(k, 540, 1290, 1, 'frente'); k.restore(); });
    carimbo(c, '1968', 540, 700, 190, '#d0202a', tg - 59.15, -0.1);
  }
  vinheta(c, 0.35);
}

/* ---------- P30 você, velho, com a licença antiga ---------- */
function p30(c, tl, tg) {
  const cam = camera([[0, 0, 30, 1.0], [2.23, 0, -10, 1.08]], tl);
  camada(c, cam, 0.35, (k) => { parede(k, '#8a6a4a', '#7e5f42'); caixa(k, 700, 380, 300, 380, '#6a4a2a', 8, 7); k.fillStyle = '#d8c8a0'; k.fillRect(724, 404, 252, 332); k.fillStyle = '#5a7a8a'; k.fillRect(724, 560, 252, 176); });
  camada(c, cam, 0.65, (k) => { caixa(k, -220, 900, 360, 500, '#5a3a22', 10, 7); k.fillStyle = '#e8dcc0'; elipse(k, -40, 880, 120, 30); k.fill(); contorno(k, 4); });
  camada(c, cam, 1, (k) => {
    const s = 1.7, fx = 250, fy = 560;
    pessoa(k, { ...VELHO, humor: 'preocupada' }, { braco: [...bracoAte(-1, 120, 590), ...bracoAte(1, 380, 590)], frente: true, olhar: 0, piscar: piscar(tg, 7),
      depois: (q) => { licenca(q, fx, fy, 0.3, { velha: true, rot: -0.04 }); mao(q, 112, 585, 0.7, VOCE.pele, 0.4, null, true); mao(q, 388, 585, 0.7, VOCE.pele, -0.4, null, true); } }, 540, 2050, 1700);
  });
  camada(c, cam, 1.45, (k) => { k.fillStyle = '#3a2416'; k.fillRect(1060, -300, 200, 2400); }, 10);
  vinheta(c, 0.4);
}

/* ---------- P31 tabacaria, 1970: o isqueiro livre ---------- */
function p31(c, tl, tg) {
  const cam = camera([[0, 50, 0, 1.0], [2.37, -30, -20, 1.08]], tl);
  const acende = tg - 62.8, aberto = rampa(tg, 62.55, 62.75, sai);
  camada(c, cam, 0.35, (k) => {
    parede(k, '#3a5a6a', null);
    for (let y = 380; y < 1100; y += 180) { caixa(k, -260, y + 140, 1600, 24, '#6a4a2a', 3, 5); for (let x = -240; x < 1340; x += 110) caixaFosforos(k, x + 50, y + 80, 0.24, Math.floor(x * 7 + y)); }
  });
  camada(c, cam, 0.6, (k) => calendario(k, 860, 560, 0.75, 1970, { vermelho: true }));
  camada(c, cam, 1, (k) => {
    const o = { ...VELHO, humor: acende > 0.2 ? 'alegre' : 'neutra' };
    pessoa(k, o, { braco: [0.15, 0.3, ...bracoAte(1, 330, 300)], piscar: piscar(tg, 8), olhar: 0.3,
      depois: (q) => { cigarroBoca(q, o, acende > 0.15); isqueiro(q, 335, 330, 0.9, aberto); if (acende > 0) chama(q, 335 - 8, 282, 0.8, tg); } }, 440, 1520, 1300);
    caixa(k, X0, 1220, X1 - X0, 50, '#8a5a32', 4, 7); k.fillStyle = '#6a4224'; k.fillRect(X0, 1270, X1 - X0, 800);
    for (let i = 0; i < 4; i++) caixaFosforos(k, 700 + i * 90, 1190, 0.2, 30 + i, 0.05 * i);
  });
  camada(c, cam, 1.45, (k) => { k.fillStyle = '#c84a2a'; k.fillRect(-180, -300, 170, 2400); }, 10);
  vinheta(c, 0.4);
}

/* ---------- P32 retrato vermelho final (segue por baixo do CTA até o fim) ---------- */
function p32(c, tl, tg) {
  const cam = camera([[0, 0, 0, 1.0], [5.27, 0, -30, 1.08]], tl);
  camada(c, cam, 0.15, (k) => { raios(k, 540, 800, 20, '#5a120e', '#7a1c14', tl * 0.12); });
  camada(c, cam, 0.45, (k) => { k.fillStyle = 'rgba(0,0,0,0.35)'; retRed(k, 210, 380, 690, 940, 20); k.fill(); });
  camada(c, cam, 1, (k) => retrato(k, 540, 820, 1.12, tl * 0.08));
  camada(c, cam, 1.4, (k) => { /* cortinas de veludo nas bordas, desfocadas */
    for (const [x, s] of [[-60, 1], [1140, -1]]) { k.fillStyle = '#4a0a0a'; k.fillRect(x - 160, -300, 320, 2400); k.fillStyle = 'rgba(255,120,100,0.15)'; for (let i = 0; i < 4; i++) k.fillRect(x - 140 + i * 70, -300, 20, 2400); } }, 8);
  vinheta(c, 0.55);
}

export const planos = [
  { n: 27, ini: 52.12, fim: 55.55, trans: 'flash', rotulo: 'SUA ESPOSA', desenhar: p27 },
  { n: 28, ini: 55.55, fim: 57.49, trans: 'chicote', rotulo: '36 ANOS', desenhar: p28 },
  { n: 29, ini: 57.49, fim: 60.05, rotulo: 'A CADEIRA', desenhar: p29 },
  { n: 30, ini: 60.05, fim: 62.28, trans: 'chicote', rotulo: 'E O ISQUEIRO?', desenhar: p30 },
  { n: 31, ini: 62.28, fim: 64.65, rotulo: 'ATÉ 1970', desenhar: p31 },
  { n: 32, ini: 64.65, fim: 69.93, trans: 'zoom', rotulo: 'VOCÊ SOBREVIVERIA?', desenhar: p32 },
];

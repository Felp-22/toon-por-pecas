/* P15–P19: o café e os bufos. Esplanada lisboeta (travelling até o homem do jornal), olhos do bufo por cima do jornal,
   envelope por baixo da mesa, você reclamando alto e o caderninho que anota.
   Ações com som: P15 xícara no pires 30.55, jornal folheia 31.95; P16 jornal abaixa um pouco 34.4;
   P17 envelope passa 35.25–35.9 (papel), guarda no casaco 36.70; P18 punho na mesa 38.0 e 38.7; P19 caneta escreve 39.71–40.23. */
import { W, H, camera, camada, pessoa, piscar, falar, caixa, texto, mao, vinheta, clamp, sai, suave, rampa, lerp } from './motor2d.js';
import { retRed, contorno, elipse, rng, TINTA, bracoAte } from './pessoa.js';
import { VOCE, ESPOSA, BUFO, AGENTES } from './elenco.js';
import { envelope, caderno } from './objetos2d.js';

const AG = AGENTES[0];

/* fachada do café: parede creme, faixa de azulejo, janela com balcão, toldo listrado, calçada portuguesa */
function fachada(k, x0 = -400, x1 = 2200) {
  k.fillStyle = '#e9dcc0'; k.fillRect(x0, -300, x1 - x0, 1500);
  /* faixa de azulejos azuis */
  for (let x = x0; x < x1; x += 60) for (let y = 980; y < 1160; y += 60) {
    k.fillStyle = '#f4f2ec'; k.fillRect(x, y, 60, 60); k.fillStyle = '#2a5ab0';
    elipse(k, x + 30, y + 30, 16, 16); k.fill(); k.fillRect(x + 27, y, 6, 60); k.fillRect(x, y + 27, 60, 6);
  }
  k.strokeStyle = TINTA; k.lineWidth = 4; k.strokeRect(x0, 980, x1 - x0, 180);
  /* janelas do café com interior quente */
  for (let x = x0 + 120; x < x1; x += 620) {
    caixa(k, x, 470, 440, 480, '#5a3a24', 8, 6);
    const g = k.createLinearGradient(0, 490, 0, 930); g.addColorStop(0, '#f6d590'); g.addColorStop(1, '#c98a44'); k.fillStyle = g; k.fillRect(x + 20, 490, 400, 440);
    k.fillStyle = '#7a4a2a'; k.fillRect(x + 20, 800, 400, 130); k.fillStyle = '#d8b070'; for (let i = 0; i < 5; i++) { elipse(k, x + 70 + i * 75, 780, 18, 12); k.fill(); }
    k.strokeStyle = TINTA; k.lineWidth = 6; k.beginPath(); k.moveTo(x + 220, 490); k.lineTo(x + 220, 930); k.stroke();
  }
  /* toldo listrado */
  for (let x = x0; x < x1; x += 80) { k.fillStyle = (Math.floor((x - x0) / 80) % 2) ? '#f2efe6' : '#c8302a'; k.beginPath(); k.moveTo(x, 330); k.lineTo(x + 80, 330); k.lineTo(x + 80, 430); k.quadraticCurveTo(x + 40, 470, x, 430); k.closePath(); k.fill(); }
  k.strokeStyle = TINTA; k.lineWidth = 5; k.beginPath(); k.moveTo(x0, 330); k.lineTo(x1, 330); k.stroke();
  k.fillStyle = '#2a1b14'; k.fillRect(x0, 300, x1 - x0, 34);
  /* calçada */
  k.fillStyle = '#efeae0'; k.fillRect(x0, 1160, x1 - x0, 1200);
  k.strokeStyle = '#2a2a2e'; k.lineWidth = 22; for (let y = 1260; y < 2300; y += 240) { k.beginPath(); for (let x = x0; x <= x1; x += 40) { const yy = y + Math.sin(x / 140) * 50; x === x0 ? k.moveTo(x, yy) : k.lineTo(x, yy); } k.stroke(); }
}
/* mesa com toalha comprida até o chão (esconde as pernas de quem está sentado) */
function mesaToalha(k, x, yTopo, larg = 560, cor = '#f2efe6') {
  k.fillStyle = cor; k.beginPath(); k.moveTo(x - larg / 2, yTopo); k.lineTo(x + larg / 2, yTopo); k.lineTo(x + larg / 2 + 40, 1720); k.lineTo(x - larg / 2 - 40, 1720); k.closePath(); k.fill(); contorno(k, 6);
  k.strokeStyle = 'rgba(0,0,0,0.12)'; k.lineWidth = 5; for (let i = 1; i < 5; i++) { const xx = x - larg / 2 + i * larg / 5; k.beginPath(); k.moveTo(xx, yTopo + 40); k.lineTo(xx + (i - 2.5) * 16, 1710); k.stroke(); }
  k.fillStyle = 'rgba(200,48,42,0.9)'; k.fillRect(x - larg / 2 - 4, yTopo + 30, larg + 8, 16);
}
/* bica: chávena com pires e vapor */
function bica(k, x, y, s, t) {
  k.save(); k.translate(x, y); k.scale(s, s);
  k.fillStyle = '#f4f2ec'; elipse(k, 0, 6, 70, 18); k.fill(); contorno(k, 4);
  k.beginPath(); k.moveTo(-40, -50); k.lineTo(40, -50); k.quadraticCurveTo(38, 2, 0, 4); k.quadraticCurveTo(-38, 2, -40, -50); k.closePath(); k.fill(); contorno(k, 4);
  k.beginPath(); k.arc(48, -28, 14, -1.4, 1.4); k.lineWidth = 7; k.strokeStyle = TINTA; k.stroke();
  k.fillStyle = '#4a2814'; elipse(k, 0, -50, 38, 9); k.fill();
  k.strokeStyle = 'rgba(255,255,255,0.75)'; k.lineWidth = 6; k.lineCap = 'round';
  for (let i = -1; i <= 1; i++) { k.beginPath(); for (let j = 0; j < 12; j++) { const yy = -60 - j * 10, xx = i * 16 + Math.sin(t * 4 + j * 0.6 + i) * 8; j ? k.lineTo(xx, yy) : k.moveTo(xx, yy); } k.stroke(); }
  k.restore();
}
/* jornal aberto segurado (coordenadas da figura 500 x 1000): topo em y0 */
function jornalAberto(k, y0, y1 = 760, x0 = 40, x1 = 460) {
  k.save(); k.fillStyle = '#ece4d0'; k.beginPath(); k.moveTo(x0, y0 + 6); k.lineTo((x0 + x1) / 2, y0); k.lineTo(x1, y0 + 6); k.lineTo(x1, y1); k.lineTo(x0, y1); k.closePath(); k.fill(); contorno(k, 4);
  k.strokeStyle = TINTA; k.lineWidth = 3; k.beginPath(); k.moveTo((x0 + x1) / 2, y0); k.lineTo((x0 + x1) / 2, y1); k.stroke();
  const w = (x1 - x0) / 2;
  for (const xs of [x0, (x0 + x1) / 2]) {
    k.fillStyle = '#141414'; k.font = `900 ${Math.round(w * 0.2)}px Poppins`; k.textAlign = 'center'; k.textBaseline = 'middle'; k.fillText('O DIÁRIO', xs + w / 2, y0 + w * 0.16, w - 16);
    k.fillRect(xs + 10, y0 + w * 0.3, w - 20, 3);
    k.fillStyle = '#6a665e'; for (let col = 0; col < 2; col++) for (let l = 0; l < 30; l++) { const yy = y0 + w * 0.38 + l * w * 0.05; if (yy > y1 - 12) break; k.fillRect(xs + 12 + col * (w / 2 - 4), yy, w / 2 - 22, w * 0.018); }
  }
  k.restore();
}

/* P15: travelling lateral pela esplanada, de você (bica) até o homem do jornal */
const X_VOCE = 380, X_BUFO = 1460;
function p15(c, tl, tg) {
  const cam = camera([[0, -40, 0, 1.0], [0.5, 0, -10, 1.0], [1.68, 1000, -20, 1.05], [2.92, 1040, -40, 1.08]], tl);
  camada(c, cam, 0.4, (k) => fachada(k, -400, 2000));
  camada(c, cam, 0.7, (k) => { /* vasos com plantas e cadeiras vazias no meio */
    for (const x of [-120, 760, 1720]) { caixa(k, x, 1080, 150, 150, '#a8562a', 10, 5); k.fillStyle = '#3a7a3a'; for (let i = 0; i < 6; i++) { elipse(k, x + 75 + Math.cos(i) * 60, 1030 + Math.sin(i * 2) * 40, 50, 36); k.fill(); contorno(k, 3); } }
  });
  camada(c, cam, 1, (k) => {
    /* você com a bica */
    const mD = bracoAte(1, 340, 600), mE = bracoAte(-1, 170, 610);
    pessoa(k, { ...VOCE, sentado: true }, { braco: [mE[0], mE[1], mD[0], mD[1]], frente: true, piscar: piscar(tg, 2), olhar: lerp(0, 0.8, rampa(tg, 31.2, 31.8)) }, X_VOCE, 1800, 1450);
    mesaToalha(k, X_VOCE + 60, 1210, 600);
    const pousa = tg < 30.55 ? -20 * (1 - rampa(tg, 30.27, 30.55)) : 0;
    bica(k, X_VOCE + 230, 1202 + pousa, 1.15, tg);
    /* o homem do jornal na mesa ao lado: olhos de lado, para você */
    const mE2 = bracoAte(-1, 70, 520), mD2 = bracoAte(1, 430, 520);
    const desce = 30 * rampa(tg, 31.9, 32.2);
    pessoa(k, { ...BUFO, sentado: true }, { braco: [mE2[0], mE2[1], mD2[0], mD2[1]], frente: true, piscar: piscar(tg, 5), olhar: lerp(0, -1, rampa(tg, 32.0, 32.4)),
      depois: (f) => jornalAberto(f, 300 + desce, 760) }, X_BUFO, 1800, 1450);
    mesaToalha(k, X_BUFO - 40, 1210, 560);
    bica(k, X_BUFO - 240, 1202, 1.1, tg + 2);
  });
  camada(c, cam, 1.45, (k) => { /* frente desfocada: encosto de cadeira de metal e vaso */
    k.strokeStyle = '#2a2a2e'; k.lineWidth = 34; k.beginPath(); k.arc(860, 1500, 200, Math.PI, 0); k.stroke();
    k.beginPath(); k.moveTo(660, 1500); k.lineTo(660, 2200); k.moveTo(1060, 1500); k.lineTo(1060, 2200); k.stroke();
    k.fillStyle = '#3a7a3a'; for (let i = 0; i < 6; i++) { elipse(k, 2050 + Math.cos(i) * 120, 1500 + Math.sin(i * 2) * 90, 110, 80); k.fill(); }
  }, 12);
  vinheta(c, 0.4);
}

/* P16: close dos olhos do bufo por cima do jornal (inclinado) */
function p16(c, tl, tg) {
  const cam = camera([[0, 0, 0, 1.0, 0.04], [2.0, 0, -30, 1.08, 0.055]], tl);
  camada(c, cam, 0.3, (k) => { k.save(); k.translate(-300, 0); fachada(k, -400, 2000); k.restore(); }, 14);
  camada(c, cam, 0.6, (k) => { /* gente passando atrás, desfocada */
    const x = lerp(1300, -200, tl / 2); k.fillStyle = '#3a4a6a'; retRed(k, x - 120, 700, 240, 900, 80); k.fill(); k.fillStyle = '#e8b48e'; elipse(k, x, 600, 90, 100); k.fill();
  }, 8);
  camada(c, cam, 1, (k) => {
    const h = 2300, yp = 700 + 0.8 * h, abaixa = 40 * rampa(tg, 34.3, 34.6);
    pessoa(k, { ...BUFO, humor: 'brava', sentado: true }, { braco: [0.1, 0.05, 0.1, 0.05], piscar: piscar(tg, 7),
      olhar: tg < 34.0 ? lerp(-1, 1, rampa(tg, 33.4, 33.9)) : lerp(1, 0, rampa(tg, 34.3, 34.7)),
      depois: (f) => { jornalAberto(f, 222 + abaixa / 2.3, 1000, -40, 540);
        for (const [x, s] of [[30, 1], [470, -1]]) { f.save(); f.translate(x, 232 + abaixa / 2.3); f.scale(s * 0.55, 0.55); f.fillStyle = BUFO.pele; for (let i = 0; i < 4; i++) { elipse(f, -30 + i * 22, -6, 11, 22); f.fill(); contorno(f, 3); } f.restore(); } } }, 540, yp, h);
  });
  camada(c, cam, 1.5, (k) => { bica(k, 120, 1760, 3.2, tg); }, 14);
  vinheta(c, 0.55);
}

/* P17: por baixo da mesa, o agente passa o envelope ao bufo */
function perna(k, x, y0, y1, cor, sapatoX) {
  caixa(k, x - 55, y0, 110, y1 - y0, cor, 20, 5);
  k.fillStyle = '#16120f'; retRed(k, x - 60 + sapatoX, y1 - 20, 150, 60, 28); k.fill(); contorno(k, 4);
}
function manga(k, x, y, ang, cor, s = 1.4) { k.save(); k.translate(x, y); k.rotate(ang); k.scale(s, s); caixa(k, -52, 26, 104, 1400, cor, 26, 4); k.fillStyle = '#f2eee4'; k.fillRect(-48, 22, 96, 12); k.restore(); }
function p17(c, tl, tg) {
  const cam = camera([[0, 60, 0, 1.0], [1.3, 0, -10, 1.04], [2.31, -60, -20, 1.08]], tl);
  camada(c, cam, 0.3, (k) => { /* fundo: calçada e pés de outras mesas, na sombra */
    k.fillStyle = '#5a5650'; k.fillRect(-400, -300, W + 800, H + 600);
    k.fillStyle = '#efeae0'; k.fillRect(-400, 1240, W + 800, 900);
    k.strokeStyle = '#2a2a2e'; k.lineWidth = 20; for (let y = 1320; y < 2300; y += 220) { k.beginPath(); for (let x = -400; x <= W + 400; x += 40) { const yy = y + Math.sin(x / 120) * 40; x === -400 ? k.moveTo(x, yy) : k.lineTo(x, yy); } k.stroke(); }
    for (const x of [-100, 380, 1180]) caixa(k, x, 700, 40, 560, '#2a2a2e', 6, 4);
    k.fillStyle = 'rgba(0,0,0,0.35)'; k.fillRect(-400, -300, W + 800, 1540);
  });
  camada(c, cam, 0.8, (k) => { /* tampo da mesa visto de baixo e coluna */
    k.fillStyle = '#2a2622'; elipse(k, 540, 330, 900, 140); k.fill(); contorno(k, 6);
    k.fillStyle = '#d8d2c6'; elipse(k, 540, 300, 900, 120); k.fill(); contorno(k, 6);
    k.fillStyle = '#2a2622'; elipse(k, 540, 330, 860, 110); k.fill();
    caixa(k, 510, 380, 60, 900, '#3a3a3e', 8, 5); k.fillStyle = '#3a3a3e'; elipse(k, 540, 1300, 220, 46); k.fill(); contorno(k, 5);
  });
  const passa = sai(clamp((tg - 35.25) / 0.5)), leva = suave(clamp((tg - 35.95) / 0.6)), guarda = rampa(tg, 36.5, 36.9);
  camada(c, cam, 1, (k) => {
    /* pernas: bufo à esquerda (casaco marrom), agente à direita (sobretudo escuro) */
    k.fillStyle = BUFO.corRoupa; k.beginPath(); k.moveTo(-200, 380); k.lineTo(300, 380); k.lineTo(330, 640); k.lineTo(-200, 640); k.closePath(); k.fill(); contorno(k, 5);
    perna(k, 90, 600, 1300, '#3a3228', -40); perna(k, 240, 620, 1320, '#3a3228', -40);
    k.fillStyle = AG.corRoupa; k.beginPath(); k.moveTo(780, 380); k.lineTo(1300, 380); k.lineTo(1300, 700); k.lineTo(760, 700); k.closePath(); k.fill(); contorno(k, 5);
    perna(k, 850, 680, 1310, '#202228', 0); perna(k, 1000, 680, 1330, '#202228', 0);
    /* mão do agente com o envelope (vem da direita) e mão do bufo (vem da esquerda) */
    const ax = lerp(980, 600, passa) - leva * 0, ay = 820 - passa * 40;
    const bx = lerp(140, 500, sai(clamp((tg - 35.5) / 0.4))) - lerp(0, 380, leva), by = lerp(860, 800, passa) - guarda * 300;
    const comBufo = tg >= 35.9;
    const axr = comBufo ? lerp(600, 1000, suave(clamp((tg - 35.95) / 0.5))) : ax;
    manga(k, axr, ay, -1.9, AG.corRoupa); mao(k, axr, ay, 1.4, AG.pele, -1.9, null, true);
    manga(k, bx, by, 1.75, BUFO.corRoupa); mao(k, bx, by, 1.4, BUFO.pele, 1.75, null, !comBufo ? false : true);
    const ex = comBufo ? bx + 70 : axr - 80, ey = comBufo ? by - 10 : ay - 10;
    if (guarda < 1) envelope(k, ex, ey, 1.0, comBufo ? 0.25 : -0.2);
    if (comBufo) mao(k, bx, by, 1.4, BUFO.pele, 1.75, null, true);
    else mao(k, axr, ay, 1.4, AG.pele, -1.9, null, true);
  });
  camada(c, cam, 1.5, (k) => { k.strokeStyle = '#2a2a2e'; k.lineWidth = 60; k.beginPath(); k.moveTo(-120, -300); k.lineTo(-40, 2200); k.stroke(); caixa(k, 1080, 1500, 400, 400, '#2a2a2e', 30, 0); }, 14);
  vinheta(c, 0.6);
}

/* P18: você reclama alto; a esposa preocupada; o jornal do bufo desfocado na frente */
function p18(c, tl, tg) {
  const cam = camera([[0, 0, 0, 1.0], [1.97, -40, -40, 1.08]], tl);
  camada(c, cam, 0.35, (k) => { k.save(); k.translate(400, 0); fachada(k, -800, 1800); k.restore(); });
  camada(c, cam, 0.7, (k) => { for (const x of [-80, 1150]) { caixa(k, x, 1080, 150, 150, '#a8562a', 10, 5); k.fillStyle = '#3a7a3a'; for (let i = 0; i < 6; i++) { elipse(k, x + 75 + Math.cos(i) * 60, 1030 + Math.sin(i * 2) * 40, 50, 36); k.fill(); contorno(k, 3); } } });
  const soco = (t0) => { const e = tg - t0; return e < 0 ? 0 : e < 0.12 ? e / 0.12 : Math.max(0, 1 - (e - 0.12) / 0.25); };
  camada(c, cam, 1, (k) => {
    const pancada = Math.max(soco(38.0), soco(38.7));
    pessoa(k, { ...ESPOSA, humor: 'preocupada', sentado: true }, { braco: [0.2, 0.4, 0.15, 0.3], piscar: piscar(tg, 4), olhar: -1 }, 810, 1800, 1380);
    const sobe = 0.5 + 0.5 * Math.sin(tl * 9);
    const mD = bracoAte(1, 330, 610), alto = bracoAte(-1, 70 + 10 * sobe, 140 + 30 * sobe);
    const punho = pancada > 0 ? bracoAte(-1, lerp(70, 140, pancada), lerp(140, 600, pancada)) : alto;
    pessoa(k, { ...VOCE, humor: 'brava', sentado: true }, { boca: falar(tg, 37.55, 39.0), braco: [punho[0], punho[1], mD[0], mD[1]], maoE: 'punho', frente: true, piscar: piscar(tg, 1), olhar: 0.5 }, 380, 1800, 1500);
    mesaToalha(k, 520, 1240 + pancada * 6, 900);
    bica(k, 700, 1232 - pancada * 30, 1.2, tg); bica(k, 300, 1232 - pancada * 20, 1.2, tg + 1);
  });
  camada(c, cam, 1.45, (k) => { k.save(); k.translate(1000, 420); k.rotate(-0.08); k.fillStyle = '#ece4d0'; k.fillRect(0, 0, 600, 1300); contorno(k, 0); k.fillStyle = '#141414'; k.font = '900 90px Poppins'; k.fillText('O DIÁRIO', 30, 110); k.fillStyle = '#6a665e'; for (let l = 0; l < 26; l++) k.fillRect(30, 180 + l * 40, 240, 12); k.restore(); }, 13);
  vinheta(c, 0.45);
}

/* P19: detalhe do caderninho; a caneta escreve a partir de 39.71 (inclinado) */
function p19(c, tl, tg) {
  const cam = camera([[0, 0, 0, 1.02, -0.05], [0.76, 30, -20, 1.09, -0.065]], tl);
  const X = 540, Y = 900, S = 1.7, R = -0.05;
  const u = clamp((tg - 39.71) / 0.9);
  camada(c, cam, 0.4, (k) => { /* tampo de mármore */
    k.fillStyle = '#d8d2c6'; k.fillRect(-400, -300, W + 800, H + 600);
    k.strokeStyle = 'rgba(120,110,100,0.35)'; k.lineWidth = 5; const r = rng(19); for (let i = 0; i < 14; i++) { k.beginPath(); let x = r() * W, y = r() * H; k.moveTo(x, y); for (let j = 0; j < 6; j++) { x += (r() - 0.3) * 200; y += (r() - 0.5) * 200; k.lineTo(x, y); } k.stroke(); }
  });
  camada(c, cam, 0.75, (k) => { k.save(); k.translate(860, 1200); k.rotate(0.3); jornalAberto(k, 0, 700, 0, 520); k.restore(); });
  camada(c, cam, 1, (k) => {
    caderno(k, X, Y, S, u, R);
    /* ponta da caneta no último traço */
    const n = Math.max(0, Math.floor(180 * u)), l = Math.min(2, Math.floor(n / 60)), i = n % 60;
    const lx = 50 + i * 7 - 260, ly = 60 + l * 48 + Math.sin(i * 1.3 + l) * 9 - 190;
    const cr = Math.cos(R), sr = Math.sin(R);
    let px = X + (lx * cr - ly * sr) * S, py = Y + (lx * sr + ly * cr) * S;
    if (tg < 39.71) py -= 50 * (1 - rampa(tg, 39.47, 39.71));
    /* caneta: corpo para cima e direita, mão e manga do bufo saindo da borda */
    const ang = -1.0;
    k.save(); k.translate(px, py); k.rotate(ang); k.fillStyle = '#1a1a1e'; retRed(k, 10, -11, 300, 22, 8); k.fill(); contorno(k, 4); k.fillStyle = '#c9a23a'; k.fillRect(250, -11, 12, 22);
    k.fillStyle = '#d8d0b0'; k.beginPath(); k.moveTo(0, 0); k.lineTo(14, -9); k.lineTo(14, 9); k.closePath(); k.fill(); contorno(k, 3); k.restore();
    const hx = px + Math.cos(ang) * 120, hy = py + Math.sin(ang) * 120;
    manga(k, hx, hy, -2.4, BUFO.corRoupa, 1.5); mao(k, hx, hy, 1.5, BUFO.pele, -2.4, null, true);
  });
  camada(c, cam, 1.5, (k) => { bica(k, 150, 1650, 3.0, tg); }, 14);
  vinheta(c, 0.5);
}

export const planos = [
  { n: 15, ini: 30.27, fim: 33.19, trans: 'chicote', rotulo: 'NO CAFÉ', desenhar: p15 },
  { n: 16, ini: 33.19, fim: 35.19, rotulo: 'O HOMEM DO JORNAL', desenhar: p16 },
  { n: 17, ini: 35.19, fim: 37.50, trans: 'chicote', rotulo: 'A PIDE', desenhar: p17 },
  { n: 18, ini: 37.50, fim: 39.47, rotulo: 'VOCÊ RECLAMA', desenhar: p18 },
  { n: 19, ini: 39.47, fim: 40.23, rotulo: 'ELE ANOTA', desenhar: p19 },
];

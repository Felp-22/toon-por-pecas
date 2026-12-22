/* Take 8 (corte do nariz por dentro, desenhado grande): a cabeça do bicho de perfil, no mesmo traço da cabeça de perto
   (crânio marfim, músculo vermelho com fibras, olho escuro com pálpebra), com uma janela aberta no focinho que mostra a câmara do nariz.
   Primeiro o ar sai e leva as gotas embora pela narina (o problema); em "labirinto" crescem as dobras enroladas;
   em "captura" as gotas batem nas dobras e ficam grudadas; pela narina só sai ar seco ("antes que escape") e o medidor
   de água para de cair e ganha um sinal de certo. Todo o tempo vem de D e de F. */
import { W, H, lerp, clamp, suave, mola, acaso, linear, radial, curva, massa, osso, musculo } from '../motor2d.js';
import { MUSCULO, OSSO } from '../estilo.js';
import { medidor, gota } from '../pecas/extras.js';

/* A cabeça usa as mesmas medidas locais da cabeça de perto (crânio de x -340 a 468); aqui fica o ponto (0,0) dela e o tamanho. */
const DY = 50, CX = 59, CY = 890 + DY, CS = 1.85;       // DY: a cabeça inteira desceu para o medidor ficar livre, acima dela
/* A câmara do nariz, em medidas da tela: um duto estreito que vem de trás (por baixo do olho), abre numa sala e afunila até a narina, na ponta. */
const X0 = 188, X1 = 914, U = x => clamp((x - X0) / (X1 - X0));
const TETO = x => DY + lerp(868, 672 + 213 * Math.pow(U(x), 1.35), suave(x, 150, 330));
const PISO = x => DY + lerp(975, 1040 - 111 * Math.pow(U(x), 4.5), suave(x, 60, 220));
const NAR = [X1, 907 + DY];                                    // boca da narina
/* Dobras (conchas): x na parede, lado (1 = pendurada no teto, -1 = em pé no piso), tamanho, ordem de entrada. */
const DOBRAS = [
  { x: 290, lado: -1, s: 1.0, n: 0 }, { x: 395, lado: 1, s: 1.0, n: 1 }, { x: 487, lado: -1, s: .95, n: 2 }, { x: 580, lado: 1, s: .9, n: 3 },
  { x: 665, lado: -1, s: .8, n: 4 }, { x: 735, lado: 1, s: .68, n: 5 }, { x: 800, lado: -1, s: .5, n: 6 },
];
const R = 48, HASTE = 50, VOLTAS = Math.PI * 3.6, APERTA = .8, N_ESP = 36;
/* Em qual dobra cada gota gruda (as grandes recebem mais). */
const QUAL = [0, 1, 2, 3, 4, 5, 0, 1, 2, 3, 6, 4];

/* Pontos de uma dobra: haste que sai da parede e duas espirais (uma para cada lado). */
function caminhosDaDobra(d) {
  const yParede = d.lado > 0 ? TETO(d.x) : PISO(d.x), r = R * d.s, yFim = yParede + d.lado * HASTE * d.s, lados = [];
  for (const m of [-1, 1]) {
    const pts = [[d.x, yParede - d.lado * 8], [d.x, yFim]], cx = d.x + m * r;
    for (let i = 1; i <= N_ESP; i++) { const a = i / N_ESP * VOLTAS, rr = r * (1 - APERTA * i / N_ESP); pts.push([cx - m * rr * Math.cos(a), yFim + d.lado * rr * Math.sin(a)]); }
    lados.push(pts);
  }
  return { lados, yFim, r, yParede };
}
const FORMAS = DOBRAS.map(caminhosDaDobra);
/* Onde uma gota gruda: um ponto da volta de fora de uma das espirais. */
function pontoDeGrude(j, i) {
  const d = DOBRAS[j], f = FORMAS[j], m = acaso(i * 2.7 + 1) < .5 ? -1 : 1, a = (.18 + acaso(i * 5.3 + 2) * 1.45) * Math.PI, rr = f.r * (1 - APERTA * a / VOLTAS) + 8;
  return [d.x + m * f.r - m * rr * Math.cos(a), f.yFim + d.lado * rr * Math.sin(a)];
}
function tracoParcial(ctx, pts, k) {
  const n = Math.min(pts.length, Math.max(2, Math.floor(1 + clamp(k) * (pts.length - 1)))); ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < n; i++) ctx.lineTo(pts[i][0], pts[i][1]);
}
/* Caminho do ar: v de -1 (rente ao teto) a 1 (rente ao piso). Aperta no duto, abre na sala, afunila até a narina. onda = balanço entre as dobras. */
function yDoAr(x, v, onda, fase) {
  const xm = clamp(x, -60, X1), teto = TETO(xm), piso = PISO(xm), meio = (teto + piso) / 2, meia = Math.max(6, (piso - teto) / 2 - 22);
  return meio + v * meia * .8 + Math.sin(x / 70 + fase) * 16 * onda * suave(x, 250, 330) * (1 - suave(x, 760, 900));
}
function contornoDaCamara(ctx) {
  ctx.moveTo(-60, TETO(-60)); for (let x = -40; x < X1; x += 20) ctx.lineTo(x, TETO(x)); ctx.lineTo(X1 + 10, TETO(X1)); ctx.lineTo(X1 + 10, PISO(X1));
  for (let x = X1 - 14; x >= -60; x -= 20) ctx.lineTo(x, PISO(x)); ctx.closePath();
}

function fundo(ctx, t) {
  // deserto fora de foco: céu, areia e manchas macias
  ctx.fillStyle = linear(ctx, 0, 0, 0, 760, [[0, '#4C9BD8'], [.6, '#9FD0EC'], [1, '#DDEBE2']]); ctx.fillRect(0, 0, W, 760);
  ctx.fillStyle = linear(ctx, 0, 740, 0, H, [[0, '#EBD197'], [.4, '#DDB56A'], [1, '#C5964A']]); ctx.fillRect(0, 740, W, H - 740);
  for (const [x, y, r, c] of [[240, 330, 200, '255,255,255,.5'], [860, 420, 240, '255,255,255,.42'], [520, 560, 180, '255,255,255,.3'], [180, 740, 330, '214,170,100,.55'], [820, 720, 380, '205,160,92,.5'], [300, 1500, 300, '190,140,70,.3'], [860, 1650, 280, '110,150,60,.28']]) {
    const xx = x + Math.sin(t * .3 + y) * 8; ctx.fillStyle = radial(ctx, xx, y, 0, r, [[0, `rgba(${c})`], [1, `rgba(${c.replace(/,[^,]+$/, ',0')})`]]); ctx.beginPath(); ctx.arc(xx, y, r, 0, 7); ctx.fill(); }
}
/* Olho no traço da cabeça de perto: cova escura, anel de músculo (pálpebras), íris castanha escura, brilho e cílios. f = fechado (0 a 1). */
function olhoGrande(ctx, x, y, r, f, lw) {
  ctx.save(); ctx.translate(x, y); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  ctx.fillStyle = radial(ctx, 0, r * .12, r * .7, r * 1.8, [[0, 'rgba(72,24,18,.9)'], [.55, 'rgba(112,58,36,.5)'], [1, 'rgba(112,58,36,0)']]);
  ctx.beginPath(); ctx.ellipse(0, r * .12, r * 1.8, r * 1.5, 0, 0, 7); ctx.fill();
  ctx.beginPath(); ctx.ellipse(0, 0, r * 1.33, r * 1.03, 0, 0, 7);
  ctx.fillStyle = linear(ctx, 0, -r, 0, r, [[0, MUSCULO.luz], [.5, MUSCULO.base], [1, MUSCULO.sombra]]); ctx.fill();
  ctx.save(); ctx.clip(); ctx.lineWidth = lw; ctx.strokeStyle = MUSCULO.fibra;
  for (const k of [.72, .82, .92]) { ctx.beginPath(); ctx.ellipse(0, 0, r * 1.33 * k, r * 1.03 * k, 0, 0, 7); ctx.stroke(); }
  ctx.strokeStyle = MUSCULO.brilho; ctx.lineWidth = lw * 2.2; ctx.beginPath(); ctx.ellipse(0, 0, r * 1.2, r * .9, 0, Math.PI * 1.12, Math.PI * 1.62); ctx.stroke();
  ctx.restore();
  ctx.beginPath(); ctx.ellipse(0, 0, r * 1.33, r * 1.03, 0, 0, 7); ctx.lineWidth = lw; ctx.strokeStyle = MUSCULO.contorno; ctx.stroke();
  const cu = lerp(-r * 1.02, r * .4, f), cl = lerp(r * .8, r * .4, f), XA = r * 1.06;
  const abertura = () => { ctx.beginPath(); ctx.moveTo(-XA, 0); ctx.bezierCurveTo(-r * .5, cu, r * .5, cu, XA, 0); ctx.bezierCurveTo(r * .5, cl, -r * .5, cl, -XA, 0); ctx.closePath(); };
  if (f < .97) {
    ctx.save(); abertura(); ctx.clip();
    ctx.fillStyle = '#F4EBD9'; ctx.fillRect(-r * 1.2, -r * 1.2, r * 2.4, r * 2.4);
    ctx.fillStyle = radial(ctx, r * .1, 0, r * .1, r * .84, [[0, '#C27A30'], [.55, '#8E4A1A'], [.9, '#4A220C'], [1, '#2B1206']]); ctx.beginPath(); ctx.arc(r * .1, 0, r * .84, 0, 7); ctx.fill();
    ctx.strokeStyle = 'rgba(255,200,130,.22)'; ctx.lineWidth = lw * .8; for (let i = 0; i < 22; i++) { const a = i / 22 * 6.283; ctx.beginPath(); ctx.moveTo(r * .1 + Math.cos(a) * r * .4, Math.sin(a) * r * .3); ctx.lineTo(r * .1 + Math.cos(a) * r * .74, Math.sin(a) * r * .74); ctx.stroke(); }
    ctx.fillStyle = '#140805'; ctx.beginPath(); ctx.ellipse(r * .12, 0, r * .4, r * .27, 0, 0, 7); ctx.fill();
    ctx.fillStyle = linear(ctx, 0, cu * .75, 0, cu * .75 + r * .5, [[0, 'rgba(35,8,4,.6)'], [1, 'rgba(35,8,4,0)']]); ctx.fillRect(-r * 1.2, cu * .75 - 2, r * 2.4, r * .5 + 2);
    ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(r * .4, -r * .3, r * .15, 0, 7); ctx.fill(); ctx.beginPath(); ctx.arc(-r * .14, r * .26, r * .06, 0, 7); ctx.fill();
    ctx.restore();
  }
  abertura(); ctx.lineWidth = lw * 1.7; ctx.strokeStyle = '#3A0D12'; ctx.stroke();
  ctx.strokeStyle = '#2A0E0A'; ctx.lineWidth = lw * 1.15;                 // cílios
  for (let i = 0; i < 11; i++) { const u = .14 + i * .07, v = 1 - u, bx = v * v * v * -XA + 3 * v * v * u * -r * .5 + 3 * v * u * u * r * .5 + u * u * u * XA, by = 3 * v * u * cu;
    ctx.beginPath(); ctx.moveTo(bx, by); ctx.quadraticCurveTo(bx + r * .03, by + r * .14, bx + r * (.1 + .02 * (i % 3)), by + r * (.2 + .05 * ((i * 7) % 3))); ctx.stroke(); }
  ctx.restore();
}
/* A cabeça de perfil, grande: queixo, crânio, bochecha, músculo de cima do focinho, focinho e olho. */
function cabecaGrande(ctx, t) {
  const lw = (1.6 + CS) / CS, PM = { ...MUSCULO, traco: lw }, PO = { ...OSSO, traco: lw }, PO2 = { ...OSSO, luz: '#EFE3C6', base: '#DCCDA9', traco: lw };
  ctx.save(); ctx.translate(CX, CY); ctx.scale(CS, CS); ctx.lineJoin = 'round';
  const QUEIXO = [[-250, 95], [-60, 112], [150, 108], [330, 114], [418, 128], [432, 160], [390, 188], [150, 192], [-60, 204], [-210, 196], [-285, 150]];
  massa(ctx, QUEIXO, PO2, { brilho: false });                                                                              // queixo
  ctx.save(); curva(ctx, QUEIXO); ctx.clip();                                                                              // lábio de baixo: músculo que cobre a ponta do queixo, preso nele
  massa(ctx, [[312, 84], [480, 92], [490, 214], [312, 222], [290, 152]], PM, { brilho: false });
  ctx.strokeStyle = MUSCULO.fibra; ctx.lineWidth = 2; ctx.lineCap = 'round'; for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.moveTo(300, 128 + i * 16); ctx.quadraticCurveTo(370, 124 + i * 17, 440, 134 + i * 14); ctx.stroke(); }
  ctx.restore(); curva(ctx, QUEIXO); ctx.lineWidth = lw; ctx.strokeStyle = OSSO.contorno; ctx.stroke();
  massa(ctx, [[-310, -150], [-170, -222], [10, -200], [170, -140], [310, -92], [400, -50], [440, 10], [420, 80], [330, 106], [150, 110], [-40, 128], [-230, 115], [-335, 0]], PO, { brilho: false });   // crânio
  osso(ctx, -60, -6, 150, 12, 15, 12, PO);                                                                                // osso da maçã do rosto
  ctx.strokeStyle = 'rgba(133,114,80,.6)'; ctx.lineWidth = lw; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(-60, -196); ctx.quadraticCurveTo(-90, -150, -70, -96); ctx.stroke();
  massa(ctx, [[-275, -15], [-185, -62], [-75, -45], [-25, 45], [-62, 160], [-180, 200], [-285, 112]], PM, { fibras: 6, angulo: 1.5 });   // bochecha
  musculo(ctx, 112, -122, 266, -64, 22, 16, 30, PM, 3);
  massa(ctx, [[262, -104], [350, -82], [430, -40], [468, 20], [452, 82], [380, 112], [300, 104], [250, 50], [232, -30]], PM, { fibras: 6, angulo: .5 });   // focinho
  const pisca = Math.pow(Math.max(0, Math.sin(t * 1.9 + 1)), 40);
  olhoGrande(ctx, 20, -92, 56, pisca, lw);
  ctx.restore();
}
/* A janela aberta no focinho: câmara escura com a beirada clara (pele cortada) e as abas da narina na ponta. */
function camara(ctx) {
  ctx.beginPath(); contornoDaCamara(ctx); ctx.fillStyle = linear(ctx, 0, 665 + DY, 0, 1045 + DY, [[0, '#2A050F'], [.5, '#4A0C1C'], [1, '#2A050F']]); ctx.fill();
  ctx.fillStyle = linear(ctx, -60, 0, 260, 0, [[0, 'rgba(10,0,4,.75)'], [1, 'rgba(10,0,4,0)']]); ctx.fill();          // o fundo do duto some no escuro
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  for (const par of [TETO, PISO]) for (const [cor, lw] of [['#6E0A17', 20], ['#F6C9A4', 13], ['#FFE7CC', 4]]) {
    ctx.strokeStyle = cor; ctx.lineWidth = lw; ctx.beginPath(); ctx.moveTo(-60, par(-60)); for (let x = -40; x < X1; x += 20) ctx.lineTo(x, par(x)); ctx.lineTo(X1 + 6, par(X1)); ctx.stroke(); }
  const ABA = { ...MUSCULO, luz: '#F9B4AC', base: '#EC8384', sombra: '#CC4E5A', traco: 3 };
  ctx.save(); ctx.translate(0, DY);
  massa(ctx, [[876, 842], [918, 850], [940, 884], [912, 893], [882, 878]], ABA, { brilho: false });
  massa(ctx, [[882, 936], [912, 921], [940, 930], [918, 964], [876, 972]], ABA, { brilho: false });
  ctx.restore();
}
function dobras(ctx, t, cresce) {
  DOBRAS.forEach((d, j) => {
    const k = cresce(d.n); if (k <= 0) return; const f = FORMAS[j], bal = Math.sin(t * 2.4 + j * 1.3) * .018;
    ctx.save(); ctx.translate(d.x, f.yParede); ctx.rotate(bal); ctx.translate(-d.x, -f.yParede); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    for (const [cor, lw] of [['#6E0A17', 16 * d.s + 1], ['#F2798A', 10 * d.s], ['#FFC2C2', 3 * d.s]]) for (const pts of f.lados) { ctx.strokeStyle = cor; ctx.lineWidth = lw; tracoParcial(ctx, pts, k); ctx.stroke(); }
    ctx.restore();
  });
}
/* Sinal de certo: bola verde com o risco branco. k de 0 a 1 é a entrada (pula e assenta). */
function certo(ctx, x, y, r, k) {
  if (k <= 0) return; const s = mola(clamp(k));
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  ctx.beginPath(); ctx.arc(0, 0, r, 0, 7); ctx.fillStyle = '#35C759'; ctx.fill(); ctx.lineWidth = 7; ctx.strokeStyle = '#1E1410'; ctx.stroke();
  for (const [cor, lw] of [['#1E1410', r * .46], ['#fff', r * .26]]) { ctx.strokeStyle = cor; ctx.lineWidth = lw; ctx.beginPath(); ctx.moveTo(-r * .45, r * .02); ctx.lineTo(-r * .12, r * .36); ctx.lineTo(r * .48, -r * .34); ctx.stroke(); }
  ctx.restore();
}

export function t08(ctx, t, D, F) {
  const lab = D(15, 'labirinto'), capt = D(16, 'captura'), antes = D(16, 'antes'), esc = D(16, 'escape');
  const cresce = n => { const a = lab.a - .05 + n * .06; return suave(t, a, a + .45); };
  const temDobra = suave(t, lab.a, lab.b + .1);
  // dois sopros: o primeiro sem dobras (a água vai embora), o segundo com dobras (a água fica)
  const sopro1 = suave(t, F.de - .3, F.de + .1) * (1 - suave(t, lab.a - .15, lab.a + .15)), sopro2 = suave(t, capt.a - .35, capt.a);
  const ar = Math.max(sopro1, sopro2, .18);

  fundo(ctx, t);
  cabecaGrande(ctx, t);
  camara(ctx);

  // tudo que passa dentro da câmara fica recortado nela (e na saída da narina)
  ctx.save(); ctx.beginPath(); contornoDaCamara(ctx); ctx.rect(X1, 760 + DY, 220, 300); ctx.clip();
  // riscos de ar: correm de trás para a narina
  ctx.lineCap = 'round';
  for (let i = 0; i < 18; i++) {
    const vel = 760 + acaso(i * 3.3) * 260, x = ((t * vel + acaso(i * 9.1) * 1200) % 1200) - 130, v = acaso(i * 1.7) * 1.7 - .85, comp = 60 + acaso(i * 4.4) * 60;
    const some = suave(x, -100, 0) * (1 - suave(x, 960, 1040)); if (some <= 0) continue;
    ctx.strokeStyle = `rgba(255,255,255,${.5 * ar * some})`; ctx.lineWidth = 5; ctx.beginPath();
    for (let q = 0; q <= 4; q++) { const xx = x - comp * q / 4, yy = yDoAr(xx, v, temDobra, i); if (q) ctx.lineTo(xx, yy); else ctx.moveTo(xx, yy); } ctx.stroke();
  }
  ctx.restore();
  dobras(ctx, t, cresce);
  // gotas do primeiro sopro: atravessam a câmara vazia e ESCAPAM pela narina
  const fimA = Math.max(F.de + .1, lab.a - 1.0), N_A = 12;
  for (let i = 0; i < N_A; i++) {
    const nasce = lerp(F.de - .75, fimA, i / (N_A - 1)), u = (t - nasce) / .95; if (u <= 0 || u >= 1) continue;
    const x = lerp(-40, 1012, u), y = yDoAr(x, acaso(i * 6.1) * 1.5 - .75, 0, i) + (x > X1 ? (x - X1) * (acaso(i * 2.2) - .4) * .8 : 0);
    gota(ctx, x, y, 13, '#39A8F0', suave(x, -40, 20) * (1 - suave(x, 950, 1010)));
  }
  // gotas do segundo sopro: batem nas dobras e FICAM grudadas
  const N_B = 32, b0 = capt.a - .3, b1 = Math.max(b0 + .8, antes.b - .2);
  for (let i = 0; i < N_B; i++) {
    const j = QUAL[i % QUAL.length], [gx, gy] = pontoDeGrude(j, i), rg = 12 * (.72 + .28 * DOBRAS[j].s), nasce = lerp(b0, b1, i / (N_B - 1)), voo = .3 + (gx + 40) / 950 * .5, u = (t - nasce) / voo; if (u <= 0) continue;
    if (u < 1) { const x = lerp(-40, gx, u), y = lerp(yDoAr(x, acaso(i * 6.1) * 1.4 - .7, 1, i), gy, suave(u, .5, 1)); gota(ctx, x, y, rg, '#39A8F0', suave(x, -40, 20)); continue; }
    const depois = t - nasce - voo, bate = 1 - suave(depois, 0, .22), treme = Math.sin(t * 3 + i) * 1.2;
    if (bate > 0) { ctx.strokeStyle = `rgba(190,232,255,${bate})`; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(gx, gy, rg + (1 - bate) * 20, 0, 7); ctx.stroke(); }   // o estalo de quando gruda
    gota(ctx, gx, gy + treme, rg + 3 * bate);
  }
  // pela narina só sai ar seco: arcos brancos, sem gota
  const seco = .55 * suave(t, capt.a + .15, capt.a + .4) + .45 * suave(t, antes.a - .05, antes.a + .15);
  if (seco > 0) for (let i = 0; i < 3; i++) {
    const f = (t * 1.5 + i / 3) % 1, x = NAR[0] + 36 + f * 62, alt = 24 + f * 40, al = seco * Math.sin(f * Math.PI);
    for (const [cor, lw] of [[`rgba(70,45,20,${.55 * al})`, 13], [`rgba(255,255,255,${al})`, 8]]) { ctx.strokeStyle = cor; ctx.lineWidth = lw; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(x - 10, NAR[1] - alt); ctx.quadraticCurveTo(x + 14, NAR[1], x - 10, NAR[1] + alt); ctx.stroke(); }
  }
  // medidor de água: caía no primeiro sopro; com o labirinto para de cair, sobe um pouco e ganha o sinal de certo
  const nivel = .36 - .13 * suave(t, F.de, lab.a) + .07 * suave(t, capt.a + .2, esc.a);
  const firme = suave(t, capt.a, capt.a + .12) * (1 - suave(t, capt.a + .2, capt.a + .5));
  medidor(ctx, 140, 292 - 6 * firme, nivel, 'agua', t, 1, .9 + .05 * firme);
  certo(ctx, 230, 372, 44, (t - esc.a) / .35);
}

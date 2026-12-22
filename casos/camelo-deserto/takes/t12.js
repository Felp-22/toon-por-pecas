/* Take 12 (dentro de um vaso de sangue): células redondas boiam; em "água" entra água azul; em "invade" a água entra nas células;
   em "incham" elas incham e em "estouram" estouram uma a uma. Depois entram células OVAIS ("faz células"), que incham ("incham"),
   chegam ao dobro do tamanho com o selo "2×" ("dobro") e continuam inteiras ("aguentam"). Todo o tempo vem de D e de F. */
import { W, H, lerp, clamp, suave, mola, acaso, linear, radial, mistura, textoContornado } from '../motor2d.js';

const Y_TETO = 330, Y_PISO = 1580;
/* Células redondas (posição de descanso e raio) e a ordem em que estouram. */
const REDONDAS = [[250, 540, 88, 2], [790, 520, 84, 0], [520, 815, 90, 4], [250, 1108, 84, 1], [700, 1120, 88, 3]];
/* Células ovais novas (posição, giro). Na fileira de baixo ficam à esquerda de x 887 mesmo com o dobro do tamanho. */
const OVAIS = [[285, 545, -.12], [800, 560, .1], [255, 1105, .08], [690, 1125, -.1]];
const RX = 86, RY = 54;

function parede(ctx, t, cima) {
  const y0 = cima ? Y_TETO : Y_PISO, s = cima ? -1 : 1, onda = x => y0 + Math.sin(x / 120 + t * .7 + (cima ? 0 : 2)) * 22 + Math.sin(x / 47 - t * .5) * 9;
  ctx.beginPath(); ctx.moveTo(-20, cima ? -20 : H + 20); for (let x = -20; x <= W + 20; x += 20) ctx.lineTo(x, onda(x)); ctx.lineTo(W + 20, cima ? -20 : H + 20); ctx.closePath();
  ctx.fillStyle = linear(ctx, 0, y0, 0, y0 + s * 360, [[0, '#A3142A'], [.25, '#7C0B1E'], [1, '#4A0512']]); ctx.fill();
  ctx.lineJoin = 'round';
  for (const [cor, lw, dy] of [['#3A030C', 9, 0], ['rgba(255,140,150,.55)', 5, s * 16]]) { ctx.strokeStyle = cor; ctx.lineWidth = lw; ctx.beginPath(); for (let x = -20; x <= W + 20; x += 20) { const y = onda(x) + dy; if (x === -20) ctx.moveTo(x, y); else ctx.lineTo(x, y); } ctx.stroke(); }
  // relevo da parede
  ctx.fillStyle = 'rgba(40,2,8,.28)'; for (let i = 0; i < 7; i++) { const x = (acaso(i * 3.3 + (cima ? 0 : 9)) * 1300 - t * 14 + 2600) % 1300 - 110, y = y0 + s * (110 + acaso(i * 7.1) * 150); ctx.beginPath(); ctx.ellipse(x, y, 60, 24, 0, 0, 7); ctx.fill(); }
}
/* Célula do sangue vista de frente: disco (ou oval) com covinha no meio. covinha de 0 a 1; palida de 0 a 1 (cheia de água). */
function celula(ctx, x, y, rx, ry, giro, covinha = 1, palida = 0, alfa = 1) {
  ctx.save(); ctx.globalAlpha *= alfa; ctx.translate(x, y); ctx.rotate(giro);
  ctx.beginPath(); ctx.ellipse(0, 0, rx, ry, 0, 0, 7);
  ctx.fillStyle = radial(ctx, 0, 0, ry * .1, rx * 1.1, [[0, mistura('#F23A48', '#FF8FA0', palida)], [.6, mistura('#DE1F33', '#F0607C', palida)], [1, mistura('#98101F', '#C23A5C', palida)]], -rx * .3, -ry * .4); ctx.fill();
  ctx.lineWidth = 6; ctx.strokeStyle = '#4E0610'; ctx.stroke();
  if (covinha > 0) { ctx.save(); ctx.globalAlpha *= covinha;
    ctx.fillStyle = radial(ctx, 0, ry * .04, 0, rx * .52, [[0, 'rgba(120,8,24,.85)'], [.7, 'rgba(150,12,30,.5)'], [1, 'rgba(150,12,30,0)']]); ctx.beginPath(); ctx.ellipse(0, ry * .04, rx * .52, ry * .52, 0, 0, 7); ctx.fill();
    ctx.strokeStyle = 'rgba(255,170,175,.75)'; ctx.lineWidth = Math.max(3, ry * .07); ctx.lineCap = 'round'; ctx.beginPath(); ctx.ellipse(0, ry * .06, rx * .44, ry * .44, 0, .35, Math.PI - .35); ctx.stroke(); ctx.restore(); }
  ctx.fillStyle = 'rgba(255,255,255,.6)'; ctx.beginPath(); ctx.ellipse(-rx * .42, -ry * .5, rx * .24, ry * .13, -.5, 0, 7); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,.45)'; ctx.beginPath(); ctx.ellipse(-rx * .68, -ry * .2, rx * .06, ry * .1, -.3, 0, 7); ctx.fill();
  ctx.restore();
}
function estrela(ctx, x, y, r, alfa) {
  if (alfa <= 0 || r <= 0) return; ctx.save(); ctx.globalAlpha *= alfa; ctx.translate(x, y); ctx.beginPath();
  for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4, rr = i % 2 ? r * .3 : r; ctx.lineTo(Math.cos(a) * rr, Math.sin(a) * rr); } ctx.closePath();
  ctx.fillStyle = '#FFFBE0'; ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = '#B88A00'; ctx.stroke(); ctx.restore();
}
/* Flechinha de água (azul clara) que aponta para onde a água vai. */
function flecha(ctx, x, y, ang, esc, alfa) {
  if (alfa <= 0) return; ctx.save(); ctx.globalAlpha *= alfa; ctx.translate(x, y); ctx.rotate(ang); ctx.scale(esc, esc);
  ctx.beginPath(); ctx.moveTo(-22, -7); ctx.lineTo(0, -7); ctx.lineTo(0, -17); ctx.lineTo(22, 0); ctx.lineTo(0, 17); ctx.lineTo(0, 7); ctx.lineTo(-22, 7); ctx.closePath();
  ctx.lineJoin = 'round'; ctx.lineWidth = 7; ctx.strokeStyle = '#0C325F'; ctx.stroke(); ctx.fillStyle = '#D9F3FF'; ctx.fill(); ctx.restore();
}
/* Estouro: clarão, anel e estilhaços. idade em segundos desde o estouro. */
function estouro(ctx, x, y, r, idade, semente) {
  if (idade < 0 || idade > 1.1) return; const k = idade / 1.1;
  const cl = 1 - suave(idade, 0, .22);
  if (cl > 0) { ctx.fillStyle = radial(ctx, x, y, 0, r * 1.7, [[0, `rgba(255,255,255,${cl})`], [.5, `rgba(255,240,200,${cl * .8})`], [1, 'rgba(255,220,160,0)']]); ctx.beginPath(); ctx.arc(x, y, r * 1.7, 0, 7); ctx.fill(); }
  const an = 1 - suave(idade, .05, .5); if (an > 0) { ctx.strokeStyle = `rgba(255,255,255,${an})`; ctx.lineWidth = 10 * an + 2; ctx.beginPath(); ctx.arc(x, y, r * (.9 + idade * 2.4), 0, 7); ctx.stroke(); }
  // raios do estalo
  if (idade < .3) { ctx.strokeStyle = `rgba(255,245,200,${1 - idade / .3})`; ctx.lineWidth = 8; ctx.lineCap = 'round'; for (let i = 0; i < 9; i++) { const a = i / 9 * 6.283 + semente, r0 = r * (1.15 + idade * 2), r1 = r0 + 46; ctx.beginPath(); ctx.moveTo(x + Math.cos(a) * r0, y + Math.sin(a) * r0); ctx.lineTo(x + Math.cos(a) * r1, y + Math.sin(a) * r1); ctx.stroke(); } }
  const some = 1 - suave(k, .55, 1), vai = 1 - Math.pow(1 - k, 2.4);
  for (let i = 0; i < 12; i++) {
    const a = i / 12 * 6.283 + acaso(semente + i) * .6, dist = r * (.5 + (1.5 + acaso(semente + i * 3.1) * 1.3) * vai), px = x + Math.cos(a) * dist, py = y + Math.sin(a) * dist + 110 * k * k, tam = r * (.2 + acaso(semente + i * 1.7) * .2);
    ctx.save(); ctx.globalAlpha *= some; ctx.translate(px, py); ctx.rotate(a + idade * (4 + i % 3) * (i % 2 ? 1 : -1));
    ctx.beginPath(); ctx.moveTo(-tam, -tam * .5); ctx.quadraticCurveTo(0, -tam * .9, tam, -tam * .3); ctx.lineTo(tam * .3, tam * .7); ctx.closePath();
    ctx.fillStyle = i % 3 ? '#DE1F33' : '#F0607C'; ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = '#4E0610'; ctx.stroke(); ctx.restore();
  }
  for (let i = 0; i < 7; i++) { const a = i / 7 * 6.283 + 1 + semente, dist = r * (.4 + 2.3 * vai), px = x + Math.cos(a) * dist, py = y + Math.sin(a) * dist + 80 * k * k;
    ctx.fillStyle = `rgba(150,215,255,${some})`; ctx.strokeStyle = `rgba(12,50,95,${some * .9})`; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(px, py, 9 * (1 - k * .5), 0, 7); ctx.fill(); ctx.stroke(); }
}

export function t12(ctx, t, D, F) {
  const agua = D(24, 'água'), invade = D(24, 'invade'), inc1 = D(25, 'incham'), est = D(25, 'estouram'), faz = D(26, 'faz'), sangue2 = D(26, 'sangue'),
    inc2 = D(27, 'incham'), dobro = D(27, 'dobro'), agu = D(27, 'aguentam');
  const tt = t - F.de;

  // plasma: vermelho escuro no começo
  ctx.fillStyle = linear(ctx, 0, Y_TETO - 40, 0, Y_PISO + 40, [[0, '#5E0A22'], [.5, '#9A3050'], [1, '#5E0A22']]); ctx.fillRect(0, 0, W, H);
  // água azul: uma frente que entra pela direita em "água" e toma o vaso
  const frente = lerp(W + 160, -260, suave(t, agua.a - .05, invade.a + .25));
  if (frente < W + 150) {
    const borda = y => frente + Math.sin(y / 90 + t * 5) * 34 + Math.sin(y / 37 - t * 7) * 12;
    ctx.save(); ctx.beginPath(); ctx.moveTo(W + 40, 0); for (let y = 0; y <= H; y += 30) ctx.lineTo(borda(y), y); ctx.lineTo(W + 40, H); ctx.closePath();
    ctx.fillStyle = linear(ctx, 0, Y_TETO - 40, 0, Y_PISO + 40, [[0, '#2460B8'], [.5, '#4FB4F2'], [1, '#2460B8']]); ctx.fill();
    if (frente > -200) { ctx.lineWidth = 16; ctx.strokeStyle = 'rgba(225,245,255,.9)'; ctx.lineJoin = 'round'; ctx.beginPath(); for (let y = 0; y <= H; y += 30) { if (y) ctx.lineTo(borda(y), y); else ctx.moveTo(borda(y), y); } ctx.stroke();
      for (let i = 0; i < 26; i++) { const y = Y_TETO + 20 + acaso(i * 3.7) * (Y_PISO - Y_TETO - 40), x = borda(y) + 30 + acaso(i * 8.3) * 190 + Math.sin(t * 6 + i) * 8, r = 6 + acaso(i * 1.3) * 12; ctx.fillStyle = 'rgba(235,250,255,.85)'; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill(); } }
    ctx.restore();
  }
  const molhado = suave(t, agua.a + .1, invade.a + .25);
  // riscos da corrente (tudo passa devagar para a esquerda)
  ctx.lineCap = 'round';
  for (let i = 0; i < 22; i++) { const y = Y_TETO + 50 + acaso(i * 2.9) * (Y_PISO - Y_TETO - 100), vel = 60 + acaso(i * 5.1) * 90, x = W + 100 - ((tt * vel + acaso(i * 7.7) * 1400) % 1400), c = 40 + acaso(i * 1.1) * 70;
    ctx.strokeStyle = `rgba(255,255,255,${.2 + .14 * molhado})`; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + c, y); ctx.stroke(); }
  for (let i = 0; i < 18; i++) { const y = Y_TETO + 40 + acaso(i * 4.3 + 1) * (Y_PISO - Y_TETO - 80) + Math.sin(t * 1.3 + i) * 10, x = W + 60 - ((tt * (30 + acaso(i * 6.1) * 40) + acaso(i * 9.9) * 1250) % 1250);
    ctx.fillStyle = `rgba(255,220,225,${.28})`; ctx.beginPath(); ctx.arc(x, y, 5 + acaso(i * 2.2) * 6, 0, 7); ctx.fill(); }

  // bolhas que sobem na água (o vaso nunca fica parado, nem depois dos estouros)
  if (molhado > 0) for (let i = 0; i < 18; i++) { const vel = 50 + acaso(i * 3.9) * 80, alt = Y_PISO - Y_TETO + 80, y = Y_PISO + 30 - ((tt * vel + acaso(i * 8.1) * alt) % alt), x = 90 + acaso(i * 5.7) * 900 + Math.sin(t * 2 + i) * 12, r = 7 + acaso(i * 2.9) * 11;
    ctx.strokeStyle = `rgba(235,250,255,${.8 * molhado})`; ctx.lineWidth = 3.5; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.stroke(); ctx.fillStyle = `rgba(255,255,255,${.8 * molhado})`; ctx.beginPath(); ctx.arc(x - r * .35, y - r * .35, r * .22, 0, 7); ctx.fill(); }

  // ---------- células redondas: incham e estouram ----------
  const quando = ordem => lerp(est.a + .04, Math.max(est.a + .3, est.b - .12), ordem / (REDONDAS.length - 1));       // a hora em que cada uma estoura
  const entra = suave(t, invade.a, invade.b), incha = suave(t, inc1.a, inc1.b + .12);
  REDONDAS.forEach(([x0, y0, r0, ordem], i) => {
    const tb = quando(ordem);
    const x = x0 - 9 * (t - est.a) * .5 + Math.sin(t * .9 + i * 2.1) * 14, y = y0 + Math.sin(t * 1.25 + i * 1.7) * 16;
    if (t >= tb) { estouro(ctx, x, y, r0 * 1.5, t - tb, i * 13 + 3); return; }
    const aperto = suave(t, tb - .35, tb), treme = (incha * 2.5 + aperto * 5), s = 1 + .1 * entra + .09 * suave(t, invade.b, inc1.a) + .36 * incha + .1 * aperto + Math.sin(t * 9 + i) * .02 * (entra + incha);
    const cx = x + Math.sin(t * 61 + i * 5) * treme, cy = y + Math.cos(t * 53 + i * 3) * treme;
    // a água entra na célula: gotinhas correm de fora para dentro
    const puxa = suave(t, invade.a - .05, invade.a + .15) * (1 - suave(t, tb - .2, tb));
    if (puxa > 0) for (let q = 0; q < 7; q++) { const f = (t * 1.9 + q / 7 + i * .13) % 1, a = q / 7 * 6.283 + i, d = lerp(r0 * s + 120, r0 * s * .6, f), al = puxa * Math.min(1, f * 5) * (1 - suave(f, .72, 1));
      flecha(ctx, cx + Math.cos(a) * d, cy + Math.sin(a) * d, a + Math.PI, 1 - f * .3, al); }
    celula(ctx, cx, cy, r0 * s, r0 * s, Math.sin(t * .6 + i) * .2, 1 - .85 * incha, .25 * entra + .6 * incha + .15 * aperto);
    if (aperto > 0) { ctx.strokeStyle = `rgba(255,255,255,${aperto * .9})`; ctx.lineWidth = 5; ctx.lineCap = 'round'; for (let q = 0; q < 3; q++) { const a = -1 + q * 1.1 + i; ctx.beginPath(); ctx.moveTo(cx + Math.cos(a) * r0 * s * .3, cy + Math.sin(a) * r0 * s * .3); ctx.lineTo(cx + Math.cos(a + .25) * r0 * s * .62, cy + Math.sin(a + .25) * r0 * s * .62); ctx.lineTo(cx + Math.cos(a - .1) * r0 * s * .9, cy + Math.sin(a - .1) * r0 * s * .9); ctx.stroke(); } }   // rachaduras
  });

  // o que sobrou delas: pedaços que afundam devagar, girando, e somem quando as células novas chegam
  const sobra = 1 - suave(t, faz.a + .15, faz.a + .95);
  if (sobra > 0) for (let i = 0; i < 18; i++) {
    const [x0, y0, r0, ordem] = REDONDAS[i % REDONDAS.length], idade = t - quando(ordem) - .5; if (idade <= 0) continue;
    const a = i / 18 * 6.283 + acaso(i * 3.7) * 1.2, dist = r0 * (1.2 + acaso(i * 2.3) * 1.7), tam = 15 + acaso(i * 1.7) * 15;
    const x = x0 + Math.cos(a) * dist - 20 * idade + Math.sin(t * 1.4 + i) * 10, y = y0 + Math.sin(a) * dist * .8 + 50 + 55 * idade + Math.sin(t * 1.1 + i * 2) * 8;
    ctx.save(); ctx.globalAlpha *= suave(idade, 0, .45) * sobra * .92; ctx.translate(x, y); ctx.rotate(a + idade * (.9 + (i % 3) * .5) * (i % 2 ? 1 : -1));
    ctx.beginPath(); ctx.moveTo(-tam, -tam * .5); ctx.quadraticCurveTo(0, -tam * .9, tam, -tam * .3); ctx.lineTo(tam * .3, tam * .7); ctx.closePath();
    ctx.fillStyle = i % 3 ? '#DE1F33' : '#F0607C'; ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = '#4E0610'; ctx.lineJoin = 'round'; ctx.stroke(); ctx.restore();
  }

  // ---------- células ovais: entram, incham até o dobro e aguentam ----------
  const e1 = suave(t, inc2.a, inc2.b + .1), k2 = clamp((t - (dobro.a - .04)) / .5), e2 = k2 > 0 ? mola(k2) : 0, cresce = .38 * e1 + .62 * e2;
  const firme = suave(t, agu.a, agu.a + .15), quica = t > agu.a ? Math.exp(-(t - agu.a) * 4.5) * Math.sin((t - agu.a) * 22) : 0;
  OVAIS.forEach(([x0, y0, giro], i) => {
    const a = faz.a + i * .11, ke = clamp((t - a) / .75); if (ke <= 0) return;
    const chega = 1 - Math.pow(1 - ke, 3), x = x0 + (1 - chega) * 1150 + Math.sin(t * 1.0 + i * 2.3) * 10, y = y0 + Math.sin(t * 1.3 + i * 1.9) * 12 * (1 - .5 * cresce) + (1 - chega) * (i % 2 ? 60 : -60);
    const pulso = 1 + Math.sin(t * 7 + i) * .012 * e1 + quica * .07 * (i % 2 ? 1 : -1);
    const rx = RX * lerp(1, 1.9, cresce) * pulso, ry = RY * lerp(1, 2.3, cresce) / pulso, g = giro + Math.sin(t * .7 + i) * .05 + (1 - chega) * .8;
    // a água entra também nas ovais, mas elas aguentam
    const puxa = suave(t, inc2.a - .05, inc2.a + .1) * (1 - suave(t, dobro.b, dobro.b + .3));
    if (puxa > 0) for (let q = 0; q < 7; q++) { const f = (t * 1.9 + q / 7 + i * .17) % 1, an = q / 7 * 6.283 + i, d = lerp(rx + 100, rx * .6, f), al = puxa * Math.min(1, f * 5) * (1 - suave(f, .72, 1)), aj = ry / rx * .5 + .5;
      flecha(ctx, x + Math.cos(an) * d, y + Math.sin(an) * d * aj, Math.atan2(-Math.sin(an) * aj, -Math.cos(an)), 1 - f * .3, al); }
    if (firme > 0) { ctx.save(); ctx.translate(x, y); ctx.rotate(g); ctx.strokeStyle = `rgba(255,240,150,${.75 * firme * (.7 + .3 * Math.sin(t * 6 + i))})`; ctx.lineWidth = 16; ctx.beginPath(); ctx.ellipse(0, 0, rx + 10, ry + 10, 0, 0, 7); ctx.stroke(); ctx.restore(); }   // brilho de "segurou"
    celula(ctx, x, y, rx, ry, g, 1 - .55 * cresce, .22 * cresce);
    // o tamanho de antes, tracejado, para se ver o dobro
    const marca = suave(t, dobro.a, dobro.a + .2); if (marca > 0) { ctx.save(); ctx.translate(x, y); ctx.rotate(g); ctx.setLineDash([14, 12]); ctx.lineWidth = 5; ctx.strokeStyle = `rgba(255,255,255,${.8 * marca})`; ctx.beginPath(); ctx.ellipse(0, 0, RX, RY, 0, 0, 7); ctx.stroke(); ctx.restore(); }
    // brilho que varre a célula em "aguentam"
    const v = (t - agu.a - i * .08) / .5; if (v > 0 && v < 1) { ctx.save(); ctx.translate(x, y); ctx.rotate(g); ctx.beginPath(); ctx.ellipse(0, 0, rx - 4, ry - 4, 0, 0, 7); ctx.clip(); const bx = lerp(-rx * 1.4, rx * 1.4, v); ctx.fillStyle = 'rgba(255,255,255,.6)'; ctx.beginPath(); ctx.moveTo(bx - 30, -ry); ctx.lineTo(bx + 30, -ry); ctx.lineTo(bx - 10, ry); ctx.lineTo(bx - 70, ry); ctx.closePath(); ctx.fill(); ctx.restore(); }
    if (firme > 0) for (let q = 0; q < 3; q++) { const f = ((t - agu.a) * 1.3 + q / 3 + i * .21) % 1, an = -2.4 + q * 1.5 + i; estrela(ctx, x + Math.cos(an) * (rx + 26), y + Math.sin(an) * (ry + 26), 24 * Math.sin(f * Math.PI), firme * Math.sin(f * Math.PI)); }
  });

  parede(ctx, t, true); parede(ctx, t, false);

  // selo "2×" em "dobro"
  const idS = t - dobro.a;
  if (idS > 0) {
    const k = clamp(idS / .5), c = 3.4, pulo = 1 + (c + 1) * Math.pow(k - 1, 3) + c * Math.pow(k - 1, 2);                 // pula: passa uns 30% do tamanho e assenta
    const s = pulo * (1 + Math.sin(t * 5) * .02) + quica * .05, SX = 547, SY = 832;
    const cl = 1 - suave(idS, .05, .5);                                                                                    // estalo atrás do selo: anel e raios
    if (cl > 0) { ctx.save(); ctx.lineCap = 'round'; ctx.strokeStyle = `rgba(255,255,255,${cl})`; ctx.lineWidth = 12 * cl + 2; ctx.beginPath(); ctx.arc(SX, SY, 110 + idS * 420, 0, 7); ctx.stroke();
      ctx.strokeStyle = `rgba(255,236,120,${cl})`; ctx.lineWidth = 12; for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283 + .2, r0 = 150 + idS * 260, r1 = r0 + 60 * cl; ctx.beginPath(); ctx.moveTo(SX + Math.cos(a) * r0, SY + Math.sin(a) * r0 * .8); ctx.lineTo(SX + Math.cos(a) * r1, SY + Math.sin(a) * r1 * .8); ctx.stroke(); } ctx.restore(); }
    ctx.save(); ctx.translate(SX, SY - 70 * Math.pow(1 - k, 2)); ctx.scale(s, s); ctx.rotate(-.05 + .12 * Math.exp(-idS * 5) * Math.sin(idS * 20)); textoContornado(ctx, '2×', 0, 0, 210, '#FFE500', { contorno: .16 }); ctx.restore();
  }
}

/* O animal em corte: músculos vermelhos, ossos cor de marfim, costelas à mostra. De perfil, olhando para a direita.
   Medidas locais: chão em y = 0, para cima é negativo. O mesmo boneco serve do bicho atarracado ao de pernas e pescoço longos. */
import { lerp, clamp, acaso, linear, radial, curva, osso, musculo, massa, joelho } from '../motor2d.js';
import { MUSCULO, MUSCULO_LONGE, OSSO, OSSO_LONGE, ALMOFADA, CASCO } from '../estilo.js';

function bola(ctx, x, y, r, pal) { ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fillStyle = radial(ctx, x, y, r * .1, r, [[0, pal.luz], [.6, pal.base], [1, pal.sombra]], x - r * .35, y - r * .35); ctx.fill(); ctx.lineWidth = 2; ctx.strokeStyle = pal.contorno; ctx.stroke(); }

/* Almofada do pé: monte de base reta. Serve no boneco inteiro e no plano de perto. */
export function almofada(ctx, xe, xd, yBase, alt, pal, o = {}) {
  const l = xd - xe;
  const m = new Path2D(); m.moveTo(xe, yBase);
  m.bezierCurveTo(xe - l * .04, yBase - alt * .7, xe + l * .06, yBase - alt * 1.02, xe + l * .28, yBase - alt);
  m.bezierCurveTo(xe + l * .55, yBase - alt * .98, xe + l * .8, yBase - alt * (o.frente ?? .62), xd - l * .03, yBase - alt * (o.ponta ?? .3));
  m.bezierCurveTo(xd + l * .02, yBase - alt * .16, xd + l * .01, yBase - alt * .04, xd, yBase); m.closePath();
  ctx.fillStyle = linear(ctx, 0, yBase - alt, 0, yBase, [[0, pal.luz], [.5, pal.base], [1, pal.sombra]]); ctx.fill(m);
  ctx.save(); ctx.clip(m);
  ctx.fillStyle = radial(ctx, xe + l * .3, yBase - alt * .74, 0, l * .3, [[0, pal.brilho], [1, 'rgba(255,255,255,0)']]); ctx.beginPath(); ctx.ellipse(xe + l * .3, yBase - alt * .74, l * .3, alt * .3, -.1, 0, 7); ctx.fill();
  ctx.fillStyle = linear(ctx, 0, yBase - alt * .3, 0, yBase, [[0, 'rgba(90,40,10,0)'], [1, 'rgba(90,40,10,.22)']]); ctx.fillRect(xe - 10, yBase - alt * .3, l + 20, alt * .3);
  ctx.restore();
  ctx.lineWidth = o.traco || 2; ctx.strokeStyle = pal.contorno; ctx.stroke(m);
}

function perna(ctx, p, o, longe) {
  const po = longe ? OSSO_LONGE : OSSO, pm = longe ? MUSCULO_LONGE : MUSCULO, PE = o.PE;
  const k = joelho(p.hx, p.hy, p.ax, p.ay, o.L1, o.L2, p.lado), L1 = o.L1;
  osso(ctx, p.hx, p.hy, k.jx, k.jy, 21, 19, po);
  const nx = -(k.jy - p.hy) / L1, ny = (k.jx - p.hx) / L1, d = 15 * p.lado;
  musculo(ctx, p.hx - nx * d, p.hy - ny * d - 14, lerp(p.hx, k.jx, .9) - nx * d, lerp(p.hy, k.jy, .9) - ny * d, 44, 14, 52, pm, 3);
  osso(ctx, k.jx, k.jy, k.ax, k.ay, 17, 15, po);
  const L2 = o.L2, mx = -(k.ay - k.jy) / L2, my = (k.ax - k.jx) / L2, d2 = 9 * p.lado;
  musculo(ctx, k.jx + mx * d2, k.jy + my * d2, lerp(k.jx, k.ax, .62) + mx * d2, lerp(k.jy, k.ay, .62) + my * d2, 18, 7, 22, pm, 2);
  bola(ctx, k.jx, k.jy, 19, po);
  const ax = k.ax, ay = k.ay, yb = ay + PE;
  if (o.pe === 'largo') {
    almofada(ctx, ax - 46, ax + 78, yb, PE * 1.12, longe ? { ...ALMOFADA, luz: '#D9B683', base: '#C48D52', sombra: '#9E6A33' } : ALMOFADA, { frente: .72, ponta: .36 });
    osso(ctx, ax, ay, ax + 44, yb - 15, 11, 8, po);
    ctx.fillStyle = '#3B2A22'; ctx.beginPath(); ctx.ellipse(ax + 68, yb - 9, 11, 8, .5, 0, 7); ctx.fill();
  } else {
    osso(ctx, ax, ay, ax + 6, ay + 14, 11, 10, po);
    massa(ctx, [[ax - 19, ay + 7], [ax + 21, ay + 6], [ax + 34, yb], [ax - 28, yb]], longe ? { ...CASCO, luz: '#4E4038', base: '#2E221C' } : CASCO, { brilho: !longe });
  }
  bola(ctx, ax, ay, 15, po);
}

export function animal(ctx, o) {
  const L1 = 105 * o.perna, L2 = 108 * o.perna, PE = 34, S = o.passo ?? 120, ergue = o.ergue ?? 46;
  const yQ = -((L1 + L2) * .94 + PE) + (o.agacha || 0) + Math.sin((o.fase || 0) * Math.PI * 4) * (o.balanco ?? 4);
  const yC = yQ - 72, cfg = { L1, L2, PE, pe: o.pe || 'casco' };
  const alvo = (hx, df, extra = 0) => {
    const u = (((o.fase || 0) + df) % 1 + 1) % 1; let fx, fy;
    if (u < .6) { fx = S * (.5 - u / .6); fy = 0; } else { const v = (u - .6) / .4; fx = S * (-.5 + v); fy = -ergue * Math.sin(Math.PI * v); }
    return { ax: hx + fx, ay: -PE + fy + (o.afunda || 0) + extra };
  };
  const pernas = [
    { hx: -208, hy: yQ - 2, lado: -1, df: .5, longe: true }, { hx: 242, hy: yQ + 8, lado: 1, df: 0, longe: true },
    { hx: -238, hy: yQ, lado: -1, df: 0, longe: false }, { hx: 212, hy: yQ + 10, lado: 1, df: .5, longe: false },
  ].map(p => ({ ...p, ...alvo(p.hx, p.df) }));
  ctx.save(); ctx.translate(o.x, o.y); ctx.scale(o.s, o.s);
  for (const p of pernas) if (p.longe) perna(ctx, p, cfg, true);
  ctx.save(); ctx.translate(0, yC); ctx.rotate(o.inclina || 0); if (o.saida) o.saida.corpo = ctx.getTransform();   // quem chama pode desenhar por cima nas medidas do corpo
  const mg = o.magro || 0;                                         // 0 a 1: barriga encolhida e ancas murchas (fome)
  // rabo
  { const bal = Math.sin((o.t || 0) * 3) * 5, r0 = [-316, -66], r1 = [-346, -6], r2 = [-330 + bal, 66];
    const pr = u => [(1 - u) * (1 - u) * r0[0] + 2 * u * (1 - u) * r1[0] + u * u * r2[0], (1 - u) * (1 - u) * r0[1] + 2 * u * (1 - u) * r1[1] + u * u * r2[1]];
    ctx.lineCap = 'round'; for (const [cor, lw] of [[MUSCULO.contorno, 22], [MUSCULO.base, 18]]) { ctx.strokeStyle = cor; ctx.lineWidth = lw; ctx.beginPath(); ctx.moveTo(r0[0], r0[1]); ctx.quadraticCurveTo(r1[0], r1[1], r2[0], r2[1]); ctx.stroke(); }
    for (let i = 1; i <= 5; i++) { const [bx, by] = pr(i / 5.4); bola(ctx, bx, by, 6.5 - i * .5, OSSO); } }
  // pescoço
  pescocoLongo(ctx, o);                                            // 'saindo': o mesmo pescoço, sem cabeça, que sobe e sai do quadro
  // cavidade do peito
  curva(ctx, [[-250, -112], [-100, -136], [80, -136], [230, -116], [282, -30], [250, 72 - 22 * mg], [120, 136 - 70 * mg], [-60, 150 - 80 * mg], [-220, 122 - 52 * mg], [-292, 20]]);
  ctx.fillStyle = radial(ctx, 0, 10, 30, 330, [[0, '#641524'], [1, '#2E060D']]); ctx.fill();
  // lâmina rosada atrás das costelas
  curva(ctx, [[-172, -58], [0, -96], [150, -72], [204, 20], [124, 100], [-40, 116], [-172, 82], [-212, 10]]);
  ctx.fillStyle = linear(ctx, -200, -90, 180, 110, [[0, '#F0B4AD'], [.5, '#DC7F82'], [1, '#B94C58']]); ctx.fill();
  ctx.save(); ctx.clip(); ctx.strokeStyle = 'rgba(255,238,232,.45)'; ctx.lineWidth = 3;
  for (let i = -8; i < 14; i++) { ctx.beginPath(); ctx.moveTo(-240 + i * 30, -120); ctx.quadraticCurveTo(-190 + i * 30, 10, -270 + i * 30, 130); ctx.stroke(); } ctx.restore();
  // costelas
  ctx.lineCap = 'round';
  for (let i = 0; i < 12; i++) { const x0 = -178 + i * 31, yb = 112 - Math.abs(i - 5) * 7, x1 = x0 - 44 + i * 2.5;
    const risco = (cor, lw, dx = 0) => { ctx.strokeStyle = cor; ctx.lineWidth = lw; ctx.beginPath(); ctx.moveTo(x0 + dx, -120); ctx.quadraticCurveTo(x0 + 30 + dx, 5, x1 + dx, yb); ctx.stroke(); };
    risco(OSSO.contorno, 15); risco(OSSO.base, 11); risco(OSSO.luz, 4, -2.5); }
  // faixa da barriga
  curva(ctx, [[-236, 96 - 28 * mg], [-60, 130 - 78 * mg], [120, 116 - 70 * mg], [246, 52], [262, 92 - 22 * mg], [124, 162 - 86 * mg], [-60, 176 - 96 * mg], [-244, 138 - 40 * mg]]);
  ctx.fillStyle = linear(ctx, 0, 90, 0, 178, [[0, MUSCULO.luz], [.45, MUSCULO.base], [1, MUSCULO.sombra]]); ctx.fill(); ctx.lineWidth = 2; ctx.strokeStyle = MUSCULO.contorno; ctx.stroke();
  ctx.strokeStyle = MUSCULO.brilho; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(-200, 112 - 34 * mg); ctx.quadraticCurveTo(-40, 146 - 90 * mg, 200, 92 - 26 * mg); ctx.stroke();
  if (o.barrigaQuente > 0) { const q = o.barrigaQuente, pulso = .8 + .2 * Math.sin((o.t || 0) * 14);      // a barriga perto do chão quente fica em brasa
    curva(ctx, [[-236, 96 - 28 * mg], [-60, 130 - 78 * mg], [120, 116 - 70 * mg], [246, 52], [262, 92 - 22 * mg], [124, 162 - 86 * mg], [-60, 176 - 96 * mg], [-244, 138 - 40 * mg]]);
    ctx.fillStyle = linear(ctx, 0, 90, 0, 178, [[0, `rgba(255,150,40,${.25 * q})`], [1, `rgba(255,205,60,${.95 * q * pulso})`]]); ctx.fill();
    ctx.fillStyle = radial(ctx, 0, 190, 20, 380, [[0, `rgba(255,120,30,${.5 * q * pulso})`], [1, 'rgba(255,120,30,0)']]); ctx.beginPath(); ctx.ellipse(0, 190, 380, 110, 0, 0, 7); ctx.fill(); }
  // faixa das costas e espinhas das vértebras
  curva(ctx, [[-282, -98], [-100, -128], [90, -130], [262, -112], [266, -140], [90, -156], [-100, -154], [-286, -128]]);
  ctx.fillStyle = linear(ctx, 0, -158, 0, -100, [[0, '#B91C2B'], [1, '#7C0D1A']]); ctx.fill(); ctx.lineWidth = 2; ctx.strokeStyle = MUSCULO.contorno; ctx.stroke();
  { const e = o.espinhas ?? 1; if (e > 0) { ctx.save(); ctx.globalAlpha *= e;                                  // espinhas das vértebras (somem quando a pele cobre o bicho)
    for (let i = 0; i < 14; i++) { const x = -212 + i * 33, alto = 30 + Math.sin(i * .5 + .6) * 9; osso(ctx, x, -140, x - 7, -140 - alto * e, 6.5, 5, OSSO); } ctx.restore(); } }
  // garupa e ombro
  ctx.save(); ctx.translate(-250, -40); ctx.scale(1 - .2 * mg, 1 - .14 * mg); ctx.translate(250, 40);
  massa(ctx, [[-332, -70], [-286, -136], [-214, -142], [-164, -82], [-160, 22], [-196, 98], [-256, 128], [-318, 92], [-348, 10]], MUSCULO, { fibras: 6, angulo: 1.35 });
  massa(ctx, [[-268, -96], [-214, -118], [-182, -64], [-190, 30], [-232, 72], [-272, 30], [-284, -40]], MUSCULO, { fibras: 4, angulo: 1.5 });
  ctx.restore();
  massa(ctx, [[-306, -124], [-244, -140], [-216, -100], [-252, -62], [-304, -84]], OSSO, { brilho: false });
  ctx.save(); ctx.translate(236, -40); ctx.scale(1 - .2 * mg, 1 - .14 * mg); ctx.translate(-236, 40);
  massa(ctx, [[166, -112], [226, -152], [288, -136], [318, -60], [302, 42], [256, 108], [200, 96], [164, 20], [150, -50]], MUSCULO, { fibras: 6, angulo: 1.7 });
  massa(ctx, [[204, -70], [262, -84], [292, -20], [272, 52], [226, 70], [196, 20]], MUSCULO, { fibras: 4, angulo: 1.6 });
  ctx.restore();
  massa(ctx, [[226, -152], [262, -142], [250, -44], [228, -12], [206, -38], [212, -112]], OSSO, { brilho: false });
  ctx.restore();
  for (const p of pernas) if (!p.longe) perna(ctx, p, cfg, false);
  ctx.restore();
  return { yC, yQ, pernas };
}

/* Pescoço comprido em curva, com as vértebras, a traqueia e a cabeça na ponta. */
function pescocoLongo(ctx, o) {
  const b = o.cabecaBaixa || 0, vento = o.vento || 0, sai = o.pescoco === 'saindo';
  const P = sai ? [[262, -76], [430, -66], [470, -236], [720, -318]] : [[262, -76], [430, -70 + b * 30], [470 - vento * 20, -300 + b * 110], [596 - vento * 26, -306 + b * 150]];
  const ponto = u => { const v = 1 - u; return [v * v * v * P[0][0] + 3 * v * v * u * P[1][0] + 3 * v * u * u * P[2][0] + u * u * u * P[3][0], v * v * v * P[0][1] + 3 * v * v * u * P[1][1] + 3 * v * u * u * P[2][1] + u * u * u * P[3][1]]; };
  const tang = u => { const a = ponto(Math.max(0, u - .01)), c = ponto(Math.min(1, u + .01)), L = Math.hypot(c[0] - a[0], c[1] - a[1]); return [(c[0] - a[0]) / L, (c[1] - a[1]) / L]; };
  const N = 16, cima = [], baixo = [], meio = [];
  for (let i = 0; i <= N; i++) { const u = i / N, [x, y] = ponto(u), [tx, ty] = tang(u), w = sai ? lerp(66, 50, u) : lerp(64, 34, u); cima.push([x + ty * w, y - tx * w]); baixo.push([x - ty * w, y + tx * w]); meio.push([x, y, tx, ty, w]); }
  ctx.beginPath(); ctx.moveTo(cima[0][0], cima[0][1]); for (const q of cima) ctx.lineTo(q[0], q[1]); for (const q of baixo.reverse()) ctx.lineTo(q[0], q[1]); ctx.closePath(); baixo.reverse();
  ctx.fillStyle = linear(ctx, 300, -330, 520, -40, [[0, MUSCULO.luz], [.4, MUSCULO.base], [1, MUSCULO.sombra]]); ctx.fill(); ctx.lineWidth = 2; ctx.strokeStyle = MUSCULO.contorno; ctx.stroke();
  ctx.lineCap = 'round';
  for (const f of [-.62, -.2, .3]) { ctx.strokeStyle = f < -.5 ? MUSCULO.brilho : MUSCULO.fibra; ctx.lineWidth = f < -.5 ? 6 : 2.5; ctx.beginPath(); meio.forEach(([x, y, tx, ty, w], i) => { const px = x + ty * w * -f, py = y - tx * w * -f; i ? ctx.lineTo(px, py) : ctx.moveTo(px, py); }); ctx.stroke(); }
  // traqueia: tubo claro com anéis, por baixo
  for (let i = 1; i < N; i++) { const [x, y, tx, ty, w] = meio[i], [x2, y2] = meio[i + 1]; ctx.strokeStyle = i % 2 ? '#D9CDB4' : '#A99C82'; ctx.lineWidth = 15; ctx.lineCap = 'butt'; ctx.beginPath(); ctx.moveTo(x - ty * w * .86, y + tx * w * .86); ctx.lineTo(x2 - ty * w * .86, y2 + tx * w * .86); ctx.stroke(); }
  // vértebras
  for (let i = 1; i <= 8; i++) { const u = i / 9, [x, y] = ponto(u), [tx, ty] = tang(u); osso(ctx, x - tx * 13, y - ty * 13, x + tx * 13, y + ty * 13, 9, 9, OSSO); }
  if (sai) return;
  // cabeça
  const [hx, hy] = ponto(1);
  ctx.save(); ctx.translate(hx - 8, hy + 6); ctx.rotate(.06 + b * .32 + vento * .1); if (o.saida) o.saida.cabeca = ctx.getTransform();
  massa(ctx, [[-5, 30], [70, 36], [160, 36], [200, 42], [152, 56], [60, 60], [0, 60], [-22, 44]], { ...OSSO, luz: '#EFE3C6', base: '#DCCDA9' }, { brilho: false });
  massa(ctx, [[-30, -48], [40, -60], [112, -42], [186, -24], [214, 0], [202, 24], [150, 32], [60, 36], [0, 40], [-42, 8]], OSSO, { brilho: false });
  massa(ctx, [[-44, -42], [8, -64], [52, -52], [42, -22], [-10, -10], [-48, -16]], MUSCULO, { fibras: 3, angulo: .3 });
  massa(ctx, [[-22, 2], [8, -24], [44, -16], [56, 22], [36, 54], [0, 58], [-24, 34]], MUSCULO, { fibras: 4, angulo: 1.5 });
  musculo(ctx, 96, -30, 198, -6, 14, 9, 17, MUSCULO, 2);
  bola(ctx, 66, -20, 18, OSSO); ctx.fillStyle = '#2A1810'; ctx.beginPath(); ctx.arc(68, -20, 9.5, 0, 7); ctx.fill(); ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(71, -24, 3, 0, 7); ctx.fill();
  if (o.olhoFechado > 0) { ctx.fillStyle = OSSO.base; ctx.beginPath(); ctx.ellipse(66, -20 - 9 * (1 - o.olhoFechado), 17, 17 * o.olhoFechado, 0, 0, 7); ctx.fill(); ctx.strokeStyle = OSSO.contorno; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(50, -17); ctx.quadraticCurveTo(66, -11, 83, -17); ctx.stroke(); }
  ctx.fillStyle = '#3A1418'; ctx.beginPath(); ctx.ellipse(196, -4, 9, 5, .35, 0, 7); ctx.fill();
  ctx.strokeStyle = OSSO.contorno; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(70, 35); ctx.quadraticCurveTo(140, 38, 206, 30); ctx.stroke();
  ctx.restore();
}

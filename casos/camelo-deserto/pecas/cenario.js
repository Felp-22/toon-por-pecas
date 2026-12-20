/* Cenário do deserto: céu, sol, nuvens, dunas, areia com ondulações, pedrinhas e tufos. */
import { W, H, clamp, lerp, acaso, linear, radial, curva, mistura } from '../motor2d.js';
import { COR } from '../estilo.js';

export function ceu(ctx, o) {
  const k = o.tempestade || 0, hz = o.horizonte;
  ctx.fillStyle = linear(ctx, 0, 0, 0, hz, [[0, mistura(COR.ceuAlto, COR.ceuTempAlto, k)], [.55, mistura(COR.ceuMeio, '#B9B79C', k)], [1, mistura(COR.ceuBaixo, COR.ceuTempBaixo, k)]]);
  ctx.fillRect(-200, -200, W + 400, hz + 200);
  if (o.sol) { const [sx, sy] = o.sol, luz = 1 - k * .8;
    ctx.fillStyle = radial(ctx, sx, sy, 0, 520, [[0, `rgba(255,253,225,${.95 * luz})`], [.13, `rgba(255,247,200,${.6 * luz})`], [.45, `rgba(255,250,220,${.16 * luz})`], [1, 'rgba(255,255,255,0)']]);
    ctx.fillRect(-200, -200, W + 400, hz + 200); }
  const [rx, ry] = o.raiosDe || [W + 60, -80];
  ctx.save(); ctx.globalAlpha = (o.raios ?? 1) * (1 - k * .85);
  for (let i = 0; i < 9; i++) { const a0 = (o.raioDe ?? 1.75) + i * .19 + Math.sin(o.t * .25 + i) * .012, a1 = a0 + .055 + acaso(i) * .04, R = 2400;
    ctx.fillStyle = linear(ctx, rx, ry, rx + Math.cos(a0) * 1300, ry + Math.sin(a0) * 1300, [[0, 'rgba(255,255,255,.26)'], [1, 'rgba(255,255,255,0)']]);
    ctx.beginPath(); ctx.moveTo(rx, ry); ctx.lineTo(rx + Math.cos(a0) * R, ry + Math.sin(a0) * R); ctx.lineTo(rx + Math.cos(a1) * R, ry + Math.sin(a1) * R); ctx.fill(); }
  ctx.restore();
}
export function nuvem(ctx, x, y, s, k = 0) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s * .82);
  const corpo = [[-110, 8, 40], [-60, -14, 52], [0, -26, 62], [62, -10, 50], [112, 10, 36]];
  ctx.fillStyle = mistura('#C3DCEE', '#C9BC9A', k); ctx.beginPath(); for (const [cx, cy, r] of corpo) { ctx.moveTo(cx + r, cy + 12); ctx.arc(cx, cy + 12, r, 0, 7); } ctx.fill();
  ctx.fillStyle = mistura('#FFFFFF', '#E3D8BA', k); ctx.beginPath(); for (const [cx, cy, r] of corpo) { ctx.moveTo(cx + r, cy); ctx.arc(cx, cy, r, 0, 7); } ctx.rect(-112, 0, 226, 34); ctx.fill();
  ctx.restore();
}
/* Uma duna: morro com crista, lado claro e lado escuro. */
function duna(ctx, x, base, larg, alt, k) {
  const cristaX = x + larg * .08;
  ctx.fillStyle = linear(ctx, x - larg / 2, base - alt, x, base, [[0, mistura(COR.dunaLuz, '#D9C9A0', k)], [1, mistura(COR.dunaBase, '#CDB98C', k)]]);
  const e = x - larg * .62, d = x + larg * .62, topo = base - alt;
  ctx.beginPath(); ctx.moveTo(e, base); ctx.bezierCurveTo(x - larg * .34, base - alt * .1, x - larg * .2, topo + alt * .06, cristaX - larg * .05, topo + alt * .015);
  ctx.bezierCurveTo(cristaX, topo - alt * .02, cristaX + larg * .04, topo, cristaX + larg * .08, topo + alt * .08); ctx.bezierCurveTo(x + larg * .3, topo + alt * .5, x + larg * .4, base - alt * .1, d, base); ctx.fill();
  ctx.fillStyle = mistura(COR.dunaSombra, '#BFA878', k); ctx.globalAlpha = .62;
  ctx.beginPath(); ctx.moveTo(cristaX, topo + alt * .005); ctx.bezierCurveTo(cristaX + larg * .03, topo, cristaX + larg * .04, topo, cristaX + larg * .08, topo + alt * .08); ctx.bezierCurveTo(x + larg * .3, topo + alt * .5, x + larg * .4, base - alt * .1, d, base);
  ctx.lineTo(x + larg * .16, base); ctx.bezierCurveTo(x + larg * .2, base - alt * .4, x + larg * .02, topo + alt * .5, cristaX, topo + alt * .005); ctx.fill(); ctx.globalAlpha = 1;
}
export function dunas(ctx, o) {
  const hz = o.horizonte, k = o.tempestade || 0, d = o.desloca || 0;
  const longe = [[-40, 420, 120], [240, 520, 165], [560, 460, 110], [820, 560, 175], [1120, 420, 125], [1420, 500, 150]];
  for (const [x, l, a] of longe) duna(ctx, ((x - d * .06) % 1560 + 1560) % 1560 - 240, hz + 6, l, a * (o.altura || 1), k);
  ctx.fillStyle = mistura('#EED9A2', '#D9C9A0', k); ctx.globalAlpha = .55; ctx.fillRect(-200, hz - 26, W + 400, 34); ctx.globalAlpha = 1;
}
function corAreia(ctx, o) { const hz = o.horizonte; return linear(ctx, 0, hz, 0, H, [[0, COR.areiaLonge], [.42, COR.areiaMeio], [1, COR.areiaPerto]]); }
/* Chão. Desenha só de y >= de (com borda ondulada se pedir), para servir também de "areia da frente" que esconde o que afundou. */
export function chao(ctx, o, de = null, borda = 0) {
  const hz = o.horizonte, d = o.desloca || 0, yPes = o.yPes || 1290, y0 = de ?? hz;
  ctx.save();
  if (de != null) { ctx.beginPath(); ctx.moveTo(-200, y0); for (let x = -200; x <= W + 200; x += 24) ctx.lineTo(x, y0 + Math.sin((x + d) * .021) * borda + Math.sin((x + d) * .057 + 1.3) * borda * .5); ctx.lineTo(W + 200, H + 200); ctx.lineTo(-200, H + 200); ctx.closePath(); ctx.clip(); }
  ctx.fillStyle = corAreia(ctx, o); ctx.fillRect(-200, hz, W + 400, H - hz + 200);
  // ondulações: riscos curtos, mais juntos perto do horizonte
  ctx.lineCap = 'round';
  for (let i = 0; i < 26; i++) {
    const f = i / 25, y = hz + 18 + Math.pow(f, 1.7) * (H - hz), esc = (y - hz) / (yPes - hz);
    ctx.strokeStyle = COR.areiaRisco; ctx.lineWidth = 1.2 + esc * 1.6;
    for (let j = 0; j < 7; j++) { const larg = (70 + 150 * acaso(i * 9 + j)) * (.35 + esc), passo = 1500 * (.5 + esc * .6);
      const x = ((acaso(i * 5.7 + j * 2.3) * passo - d * esc) % passo + passo) % passo - 200;
      for (let x2 = x; x2 < W + 200; x2 += passo) { ctx.beginPath(); ctx.moveTo(x2, y); ctx.quadraticCurveTo(x2 + larg * .5, y - 5 * esc - 2, x2 + larg, y + 1); ctx.stroke(); } }
  }
  if (o.calor > 0) faixaQuente(ctx, o);
  for (const it of (o.objetos || [])) { const esc = (it.y - hz) / (yPes - hz), larg = 2400, x = ((it.x - d * esc) % larg + larg) % larg - 600; if (it.y >= y0 - 30) (it.tipo === 'tufo' ? tufo : pedra)(ctx, x, it.y, esc * (it.s || 1), it.semente || 1, o.t); }
  ctx.restore();
}
/* Areia quente: a areia muda de cor no lugar (calorNoLugar) ou a mancha sobe de baixo até a linha dos pés. */
function faixaQuente(ctx, o) {
  const topo = o.calorTopo ?? o.yPes, ate = o.calorAte ?? H, k = clamp(o.calor), lugar = o.calorNoLugar, borda = lugar ? topo : lerp(ate + 40, topo, k), sobe = o.calorBorda ?? 50;
  const p1 = Math.min(.45, sobe / Math.max(60, ate - borda + sobe));
  ctx.save(); ctx.globalAlpha = .92 * (lugar ? k : 1);
  ctx.fillStyle = linear(ctx, 0, borda - sobe, 0, ate, [[0, 'rgba(240,118,44,0)'], [p1, 'rgba(240,118,44,.93)'], [o.calorSome ? Math.max(p1, .62) : 1, 'rgba(226,84,32,.96)'], [1, o.calorSome ? 'rgba(226,84,32,0)' : 'rgba(226,84,32,.96)']]);
  ctx.fillRect(-200, borda - sobe, W + 400, ate - borda + sobe + 10); ctx.restore();
  ctx.strokeStyle = `rgba(150,50,10,${.28 * (lugar ? k : 1)})`; ctx.lineWidth = 2;
  for (let i = 0; i < 16; i++) { const y = borda + 20 + acaso(i * 3.3) * (ate - borda - 20); if (y > ate - 10 || y < borda) continue; const x = acaso(i * 7.7) * W; ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x + 60, y - 6, x + 130, y); ctx.stroke(); }
}
export function tufo(ctx, x, y, s, semente = 1, t = 0) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.lineCap = 'round';
  ctx.fillStyle = 'rgba(120,80,30,.22)'; ctx.beginPath(); ctx.ellipse(4, 3, 40, 7, 0, 0, 7); ctx.fill();
  for (let i = 0; i < 9; i++) { const a = -Math.PI / 2 + (i - 4) * .3 + Math.sin(t * 1.6 + i + semente) * .04, L = 34 + acaso(semente + i) * 30;
    ctx.strokeStyle = i % 2 ? COR.verde : COR.verdeEscuro; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo((i - 4) * 3, 0); ctx.quadraticCurveTo(Math.cos(a) * L * .5 + (i - 4) * 3, Math.sin(a) * L * .7, Math.cos(a) * L * 1.15, Math.sin(a) * L); ctx.stroke(); }
  ctx.restore();
}
export function pedra(ctx, x, y, s, semente = 1) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.fillStyle = 'rgba(120,80,30,.25)'; ctx.beginPath(); ctx.ellipse(5, 6, 26, 6, 0, 0, 7); ctx.fill();
  ctx.fillStyle = '#C79A5A'; ctx.beginPath(); ctx.ellipse(0, 0, 22, 11, 0, 0, 7); ctx.fill();
  ctx.fillStyle = '#E3BE80'; ctx.beginPath(); ctx.ellipse(-4, -4, 13, 5, -.2, 0, 7); ctx.fill();
  ctx.restore();
}
/* Sombra no chão sob o animal. */
export function sombra(ctx, x, y, rx, ry, alfa = .32) {
  ctx.save(); ctx.translate(x, y); ctx.scale(1, ry / rx);
  ctx.fillStyle = radial(ctx, 0, 0, rx * .2, rx, [[0, `rgba(110,65,20,${alfa})`], [.7, `rgba(110,65,20,${alfa * .75})`], [1, 'rgba(110,65,20,0)']]);
  ctx.beginPath(); ctx.arc(0, 0, rx, 0, 7); ctx.fill(); ctx.restore();
}
/* Ondinhas de calor subindo. */
export function ondasDeCalor(ctx, pontos, t, cor = 'rgba(255,255,255,.55)', esc = 1) {
  ctx.save(); ctx.lineCap = 'round'; ctx.lineWidth = 4 * esc;
  pontos.forEach(([x, y], i) => { const f = (t * .7 + acaso(i * 4.1)) % 1, yy = y - f * 110 * esc; ctx.globalAlpha = Math.sin(f * Math.PI);
    ctx.strokeStyle = cor; ctx.beginPath(); ctx.moveTo(x, yy);
    for (let k = 1; k <= 4; k++) ctx.quadraticCurveTo(x + (k % 2 ? 11 : -11) * esc, yy - (k - .5) * 14 * esc, x, yy - k * 14 * esc); ctx.stroke(); });
  ctx.restore();
}
/* Tempestade: véu de poeira, rajadas grossas que cruzam a tela, riscos de vento e grãos voando. forca de 0 a 1. O vento vem da direita. */
export function tempestade(ctx, t, forca) {
  if (forca <= 0) return;
  ctx.save();
  ctx.fillStyle = linear(ctx, 0, 0, 0, H, [[0, `rgba(170,150,105,${.34 * forca})`], [.35, `rgba(205,176,120,${.42 * forca})`], [.7, `rgba(214,184,128,${.5 * forca})`], [1, `rgba(214,184,128,${.6 * forca})`]]); ctx.fillRect(-200, -200, W + 400, H + 400);
  for (let i = 0; i < 13; i++) { const vel = 760 + acaso(i * 2.9) * 520, x = W + 600 - ((t * vel + acaso(i * 5.1) * 2400) % 2400), y = 380 + acaso(i * 8.3) * 1150, r = 200 + acaso(i * 1.7) * 190;   // rajadas
    ctx.save(); ctx.translate(x, y); ctx.rotate(-.04); ctx.scale(1.9, .5);                                  // o degradê é achatado junto com a mancha: some por igual em toda a borda
    ctx.fillStyle = radial(ctx, 0, 0, 0, r, [[0, `rgba(226,198,142,${.5 * forca})`], [.6, `rgba(222,196,145,${.26 * forca})`], [1, 'rgba(222,196,145,0)']]); ctx.beginPath(); ctx.arc(0, 0, r, 0, 7); ctx.fill(); ctx.restore(); }
  ctx.lineCap = 'round';
  for (let i = 0; i < 170; i++) { const vel = 1700 + acaso(i * 1.3) * 1700, larg = 1600, x = W + 240 - ((t * vel + acaso(i * 9.1) * larg) % larg), y = 120 + acaso(i * 4.7) * 1560 + ((t * vel * .09) % 60), L = 40 + acaso(i * 6.1) * 110;
    ctx.strokeStyle = i % 3 ? `rgba(255,246,222,${.62 * forca})` : `rgba(140,96,44,${.6 * forca})`; ctx.lineWidth = i % 3 ? 3.4 : 2.8;
    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + L, y - L * .09); ctx.stroke(); }
  for (let i = 0; i < 46; i++) { const vel = 1300 + acaso(i * 3.7) * 900, larg = 1500, x = W + 160 - ((t * vel + acaso(i * 2.3) * larg) % larg), y = 420 + acaso(i * 6.9) * 1080 + Math.sin(t * 9 + i) * 14, r = 3 + acaso(i * 4.4) * 4.5;   // grãos
    ctx.fillStyle = i % 2 ? `rgba(176,128,62,${.85 * forca})` : `rgba(236,208,150,${.9 * forca})`; ctx.beginPath(); ctx.ellipse(x, y, r * 1.5, r, 0, 0, 7); ctx.fill(); }
  ctx.restore();
}

/* 33 mineiros, Chile 2010. Um só mundo em corte lateral (superfície em y=0, abrigo lá embaixo); a câmera viaja entre os lugares. */
import { G, C, c, S, DUR, ini, fim, pal, cl, lerp, ease, seg, J, ESC, CREME, pinta, poli, ret, circ, elip, linha, membro, com, txt, titulo, iniciar } from '../../cena2d.js';
import { camera, aplicar, naTela, ceu, rocha, cavidade, viga, mineiro, civil, escuridao, poeira, vinheta, PELE } from '../../mundo.js';

/* abrigo: x 130..900, chão em 3000. sonda em x=790. poço da cápsula em x=790. rampa da mina entrando em x=230 */
const CH = 2990, HOLE = 800;
const n = k => ini(k);
const CAM = () => camera([
  [0, 505, -300, 0.85], [0.7, 505, 2760, 1.0, 3.2], [n(2), 505, 2800, 1.28], [n(3), 505, -330, 0.82, 1.4], [n(4), 330, 0, 0.95], [pal('mina', 4) - 0.4, 300, 420, 0.9],
  [n(5), 430, 1900, 0.72, 1.6], [n(5) + 1.3, 505, 2790, 1.05, 0.9], [n(6), 505, 2800, 1.3], [n(7), 420, 2830, 1.6], [n(8), 505, 2800, 1.2], [n(9), 505, 2800, 1.35],
  [n(10), 505, -270, 0.95, 1.6], [n(11), 640, -200, 0.8], [n(11) + 1.2, 640, 1500, 0.55, 2.2], [n(12), 560, 2500, 0.62], [n(13), 660, 2790, 1.05], [n(13) + 2.0, 700, 2700, 1.15], [pal('bilhete', 13) + 0.2, 700, 800, 0.8, 1.6],
  [n(14), 560, -300, 1.0, 0.9], [n(16), 505, -330, 0.85], [n(17), 505, -200, 0.6], [n(17) + 0.8, 505, 2200, 0.55, 1.8], [n(18), 700, 2300, 0.8], [n(18) + 1.4, 660, 2800, 1.15, 1.4],
  [n(19), 680, 2780, 1.3], [n(20), 700, 2700, 1.0], [n(20) + 0.6, 700, -250, 0.9, 1.7], [n(21), 660, -260, 1.15], [n(22), 505, -310, 0.82], [n(24), 505, -520, 0.7, 2],
]);
let cam;
const TENDAS = [[-60, '#c73a2e'], [200, '#2f6fa8'], [470, '#d9b25e']];
function superficie(t, noite) {
  /* boca da mina */
  poli([[60, 0], [120, -170], [330, -200], [420, 0]], '#8f6340', 12); poli([[160, 0], [170, -110], [240, -140], [310, -110], [320, 0]], '#1c1412', 9); viga(172, -118, 118, 136);
  /* torre da sonda */
  const x = HOLE; linha([[x - 90, 0], [x, -430]], ESC, 26); linha([[x + 90, 0], [x, -430]], ESC, 26); linha([[x - 90, 0], [x, -430]], '#c73a2e', 14); linha([[x + 90, 0], [x, -430]], '#c73a2e', 14); for (let i = 1; i < 6; i++) { const y = -i * 70, w = 90 * (1 - i * 70 / 430); linha([[x - w, y], [x + w, y - 40]], '#c73a2e', 9); } circ(x, -430, 30, '#f2c230', 9); com(x, -430, 1, t * 5, () => linha([[-26, 0], [26, 0]], ESC, 8));
  for (const [tx, cor] of TENDAS) { poli([[tx - 90, 0], [tx, -110], [tx + 90, 0]], cor, 9); poli([[tx - 22, 0], [tx, -56], [tx + 22, 0]], '#2a2018', 6); }
  /* bandeira */
  linha([[1010, 0], [1010, -300]], ESC, 12); const o = Math.sin(t * 4) * 12; poli([[1016, -296], [1100, -296 + o], [1180, -290], [1180, -240], [1100, -246 + o], [1016, -246]], CREME, 6); poli([[1016, -246], [1100, -246 + o], [1180, -240], [1180, -194], [1100, -198 + o], [1016, -196]], '#c73a2e', 6); ret(1016, -296, 56, 50, 4, '#26466e', 5); circ(1044, -271, 10, '#fff', 0);
  for (const [px, s] of [[-250, 1], [660, 0.8], [1260, 1.1]]) { ret(px - 9 * s, -110 * s, 18 * s, 110 * s, 6, '#4a6b3a', 6); linha([[px, -70 * s], [px - 36 * s, -70 * s], [px - 36 * s, -110 * s]], '#4a6b3a', 14 * s); }
}
const rampa = [[240, -20], [330, 330], [760, 640], [300, 1050], [700, 1500], [260, 1950], [640, 2360], [420, 2730], [500, 2900]];
function subsolo(t) {
  linha(rampa, ESC, 130); linha(rampa, '#2b211f', 108); linha(rampa, 'rgba(120,80,50,0.25)', 40);
  cavidade(120, 2560, 780, 450); for (const bx of [170, 640]) viga(bx, 2600, 390, 210);
  ret(820, 2870, 70, 130, 8, '#3a2c2a', 7); for (let i = 0; i < 3; i++) ret(150 + i * 62, 2940 - (i % 2) * 8, 56, 60, 6, '#8a6440', 6);
}
const FILA = [[215, 0.5, 1], [300, 0.56, 0], [392, 0.5, 1], [480, 0.6, 0], [570, 0.52, 1], [662, 0.57, 0], [745, 0.5, 1]];
function turma(t, o = {}) { for (let i = 0; i < 9; i++) mineiro(200 + i * 76, CH - 105, 0.36, i + 7, t, { barba: o.barba, olhar: o.olhar }); FILA.forEach(([x, s, senta], i) => mineiro(x, CH + 4, s, i, t, { sentado: senta && !o.empe, ...o })); }
const LUZES = t => FILA.map(([x, , senta], i) => [x, CH - (senta ? 140 : 235), 230 + Math.sin(t * 3 + i) * 12]);
function buraco(prof, x, cor = '#d9d5c4') { linha([[x, -430], [x, prof]], ESC, 34); linha([[x, -430], [x, prof]], '#1c1412', 22); linha([[x, -430], [x, prof - 40]], cor, 10); }
function capsula(x, y, t, comGente) { com(x, y, 1, 0, () => { linha([[0, -200], [0, -3200]], '#cdd5dc', 8); ret(-52, -200, 104, 300, 48, '#c73a2e', 9); ret(-52, -120, 104, 34, 4, CREME, 6); ret(-52, -10, 104, 34, 4, '#26466e', 6); ret(-32, -76, 64, 62, 22, '#1c1412', 7); if (comGente) { circ(0, -44, 24, PELE[0], 5); c.beginPath(); c.arc(0, -54, 27, Math.PI, 0); c.closePath(); pinta('#f2c230', 5); } for (const oy of [-200, 100]) for (const ox of [-58, 58]) circ(ox, oy + (oy < 0 ? 40 : -40), 14, '#5a5f68', 6); }); }
function pedras(t, t0) { const d = t - t0; if (d < 0) return; for (let i = 0; i < 16; i++) { const fx = 250 + (i % 4) * 46 + (i % 3) * 14, alvo = 560 - Math.floor(i / 4) * 66 + (i % 2) * 20, y = Math.min(alvo, 160 + Math.pow(Math.max(0, d - (i % 5) * 0.08), 2) * 900); if (d > (i % 5) * 0.08) com(fx, y, 1, i + (y < alvo ? d * 6 : 0), () => poli([[-44, -18], [-8, -40], [38, -22], [42, 20], [0, 40], [-36, 22]], i % 2 ? '#7d5638' : '#8f6340', 8)); } if (d < 2) { c.globalAlpha = 1 - d / 2; for (let i = 0; i < 9; i++) circ(230 + i * 34, 540 - d * 120 - (i % 3) * 40, 40 + d * 60, 'rgba(201,170,130,0.55)', 0); c.globalAlpha = 1; } }
function hud(prof, vis) { if (vis <= 0) return; c.globalAlpha = vis; ret(355, 448, 300, 100, 20, 'rgba(10,12,24,0.82)', 5); txt(`${prof} M`, 505, 500, 58, '#ffd34d', 0); c.globalAlpha = 1; }
function folhinha(x, y, num, rot) { ret(x - 160, y - 150, 320, 300, 30, CREME, 10); ret(x - 160, y - 150, 320, 82, 26, '#e0412b', 10); txt(rot, x, y - 108, 46); txt(String(num), x, y + 48, 160, ESC, 0); }

function cena(u, k, t) {
  cam = cam || CAM(); const v = cam(t); let tremor = 0; const F = [];
  const colapso = pal('desabamento', 4) + 0.2; if (t > colapso && t < colapso + 1.6) tremor = 18 * (1 - (t - colapso) / 1.6);
  const noite = t >= n(10) && t < n(11) ? 1 : 0;
  ceu(v, noite);
  c.save(); aplicar(v, tremor, t);
  rocha(6400); subsolo(t); superficie(t, noite); pedras(t, colapso);
  /* ---- gente e objetos por trecho ---- */
  if (t < n(3)) { turma(t, { olhar: undefined, cima: t > n(2) }); F.push(...LUZES(t)); }
  else if (t < n(5)) { for (let i = 0; i < 4; i++) { const d = seg(t, n(4), n(4) + 2.5); mineiro(330 + i * 40 + d * (i * 8), 1080 + i * 6, 0.4, i, t, { anda: false }); } F.push([360, 960, 300]); if (v.y > 1900) { turma(t, {}); F.push(...LUZES(t)); } }
  else if (t < n(6)) { const d = seg(t, n(5), fim(5)); for (let i = 0; i < 6; i++) { const f = cl(d * 1.35 - i * 0.07); const k2 = Math.min(rampa.length - 2, Math.floor(4 + f * 4)), r = (4 + f * 4) - k2; const x = lerp(rampa[k2][0], rampa[k2 + 1][0], cl(r)), y = lerp(rampa[k2][1], rampa[k2 + 1][1], cl(r)) + 60; mineiro(f >= 0.98 ? 230 + i * 100 : x, f >= 0.98 ? CH + 4 : y, 0.45, i, t, { anda: f < 0.98, boca: 'aberta' }); F.push([x, y - 160, 240]); } }
  else if (t >= n(10) && t < n(11)) { for (let i = 0; i < 9; i++) civil(120 + i * 105, 12 + (i % 2) * 26, 0.55, i, t); for (let i = 0; i < 7; i++) { const x = 170 + i * 130; ret(x - 8, 10, 16, 46, 4, CREME, 4); elip(x, -2 + Math.sin(t * 8 + i) * 3, 9, 16, '#ffb347', 3); } }
  else if (t >= n(14) && t < n(17)) { const festa = t >= n(16); for (let i = 0; i < 9; i++) civil(100 + i * 112, 14 + (i % 2) * 30, 0.6, i, t, { pulo: festa }); if (festa) for (let i = 0; i < 90; i++) { const x = (i * 131) % 1300 - 150, y = -900 + ((i * 217 + (t - n(16)) * 520) % 900); com(x, y, 1, t * 3 + i, () => ret(-9, -5, 18, 10, 2, ['#ffd34d', '#c73a2e', '#4cc26a', '#fff'][i % 4], 0)); } }
  else if (t >= n(22)) { for (let i = 0; i < 9; i++) mineiro(-20 + i * 130, -6 + (i % 2) * 8, 0.42, i, t, { braco: i % 3 === 0 ? 1 : 0, boca: 'sorri', barba: true }); for (let i = 0; i < 10; i++) civil(-70 + i * 130, 120 + (i % 2) * 30, 0.6, i + 2, t, { pulo: t >= n(23) }); }
  else if (t >= n(20) && t < n(22)) { const sobe = seg(t, n(20) + 0.5, n(20) + 2.2); buraco(2900, HOLE, 'rgba(217,213,196,0.3)'); capsula(HOLE, lerp(2850, -130, sobe), t, true); F.push([HOLE, lerp(2850, -130, sobe) - 40, 420]); if (t < n(20) + 0.7) { turma(t, { barba: true, cima: true }); F.push(...LUZES(t)); } if (t >= n(21)) { const s = seg(t, n(21), n(21) + 0.7); mineiro(lerp(HOLE, 640, s), 0, 0.75, 1, t, { capacete: '#f1f3f5', barba: true, braco: s > 0.9 ? 1 : 0, boca: 'sorri', anda: s < 0.95 }); for (let i = 0; i < 3; i++) civil(250 + i * 120, 40, 0.55, i, t, { pulo: true }); } }
  else { /* dentro do abrigo ou viajando */
    const barba = t > n(13);
    if (t >= n(12) && t < n(14)) { for (const [x, i] of [[40, 0], [620, 1], [1010, 2]]) { const d = seg(t, n(12) + i * 0.35, n(12) + i * 0.35 + 1.3); buraco(lerp(1400, 3150, d), x, 'rgba(217,213,196,0.6)'); if (d > 0.97 && x !== HOLE) txt('X', x, 2500, 150, '#ff5a4a'); } }
    if (t >= n(11) && t < n(12)) buraco(lerp(0, 2300, seg(t, n(11), fim(11) + 0.3)), HOLE);
    if (t >= n(13) && t < n(14)) { const bate = seg(t, n(13) + 0.6, n(13) + 1.4), volta = seg(t, pal('bilhete', 13) + 0.2, fim(13)); const py = lerp(lerp(2150, 2790, bate), 500, volta); buraco(py, HOLE); poli([[HOLE - 30, py - 10], [HOLE + 30, py - 10], [HOLE, py + 56]], '#8c939e', 9); if (t > pal('bilhete', 13) - 0.3) { ret(HOLE - 46, py - 70, 92, 64, 6, CREME, 6); linha([[HOLE - 30, py - 50], [HOLE + 30, py - 50]], '#c73a2e', 7); linha([[HOLE - 30, py - 30], [HOLE + 22, py - 30]], '#c73a2e', 7); } F.push([HOLE, py, 330]); if (bate >= 1 && volta < 0.05) for (let i = 0; i < 6; i++) circ(HOLE - 90 + i * 36, 2580 + ((t * 200 + i * 30) % 160), 10, 'rgba(201,170,130,0.6)', 0); }
    if (t >= n(18) && t < n(20)) buraco(2620, HOLE);
    turma(t, { barba, cima: t >= n(13) && t < n(14), boca: t >= n(13) && t < n(14) ? 'aberta' : (t >= n(18) && t < n(19) ? 'sorri' : undefined), braco: t >= n(8) + 0.4 && t < n(9) ? 1 : 0, empe: t >= n(8) && t < n(9) });
    F.push(...LUZES(t));
    if (t >= n(8) && t < n(9)) F.push([505, 2790, 380]);
    if (t >= n(18) && t < n(19)) { for (let i = 0; i < 3; i++) { const f = ((t - n(18)) * 0.6 + i / 3) % 1; ret(HOLE - 16, 1700 + f * 1000, 32, 100, 16, '#4cc26a', 7); F.push([HOLE, 1750 + f * 1000, 130]); } ret(HOLE - 30, 2740, 60, 120, 20, '#4cc26a', 8); }
    if (t >= n(19) && t < n(20)) { const d = seg(t, n(19), pal('fênix', 19)); capsula(HOLE, lerp(2300, 2880, d), t, false); F.push([HOLE, lerp(2250, 2830, d), 360]); }
  }
  c.restore();
  escuridao(v, F, t < n(5) && t >= n(3) ? 0.55 : 0.8);
  poeira(t, 60, v.y > 600 ? 0.28 : 0.12);
  if (t >= n(6) && t < n(7)) { c.fillStyle = `rgba(255,90,30,${0.16 + 0.05 * Math.sin(t * 5)})`; c.fillRect(0, 0, 1080, 1920); for (let i = 0; i < 9; i++) { const x = 100 + i * 112, y = 1300 - ((t * 110 + i * 90) % 600); c.beginPath(); c.moveTo(x, y); c.bezierCurveTo(x + 30, y - 40, x - 30, y - 90, x, y - 130); c.lineWidth = 8; c.strokeStyle = 'rgba(255,190,120,0.45)'; c.stroke(); } }
  vinheta(0.55);
  telas(t, v);
}

/* ---- textos e gráficos presos à tela ---- */
function telas(t, v) {
  if (t < n(2)) { G.pilula(c, 1080, 1920, ['UMA HISTÓRIA REAL', 'CHILE'], J(t, 0, fim(1) + 1, 0.01), 0, 0.133); titulo([['33 HOMENS', C.destaque]], seg(t, 0.15, 0.4), 104, 390); hud(Math.round(seg(t, 0.7, 3.9) * 600), 1); }
  else if (t < n(3)) titulo([['17 DIAS:'], ['VIVOS?', C.destaque]], seg(t, n(2), n(2) + 0.25), 104);
  else if (t < n(4)) { G.pilula(c, 1080, 1920, ['5 DE AGOSTO', '2010'], seg(t, n(3), n(3) + 0.3), 0, 0.133); titulo([['CHILE', C.destaque]], seg(t, n(3) + 0.2, n(3) + 0.45), 140, 420); }
  else if (t < n(5)) titulo([['DESABAMENTO', '#ff5a4a']], seg(t, pal('desabamento', 4), pal('desabamento', 4) + 0.25), 100);
  else if (t < n(6)) titulo([['PARA O ABRIGO', C.destaque]], seg(t, n(5) + 1.4, n(5) + 1.65), 90);
  else if (t < n(7)) { titulo([['MUITO CALOR', '#ff7a4a']], seg(t, n(6), n(6) + 0.25), 100); const h = 300 * (0.4 + 0.6 * seg(t, n(6), fim(6))); ret(880, 420, 70, 360, 35, CREME, 8); ret(898, 760 - h, 34, h, 17, '#e0412b', 0); circ(915, 790, 54, '#e0412b', 8); }
  else if (t < n(8)) { for (let i = 0; i < 6; i++) { const x = 250 + (i % 3) * 190, y = 470 + Math.floor(i / 3) * 140; ret(x, y, 150, 110, 20, '#8c939e', 8); ret(x, y + 26, 150, 58, 4, '#2f6fa8', 6); txt('ATUM', x + 75, y + 56, 34, '#fff', 0); } titulo([['SÓ 2 DIAS', '#ff5a4a']], seg(t, pal('dois', 7) - 0.3, pal('dois', 7)), 110); }
  else if (t < n(9)) titulo([['UM ACORDO', C.destaque]], seg(t, n(8), n(8) + 0.25), 104);
  else if (t < n(10)) { ret(110, 420, 790, 420, 40, 'rgba(12,16,30,0.9)', 8); const p = (a, f) => { const x = seg(t, a - 0.15, a + 0.1); if (x > 0) { c.save(); c.globalAlpha = x; f(); c.restore(); } };
    p(pal('duas', 9), () => { for (const x of [200, 285]) { linha([[x, 590], [x, 740]], '#cdd5dc', 22); elip(x, 565, 40, 54, '#cdd5dc', 8); elip(x, 560, 26, 34, '#e3a27a', 0); } txt('ATUM', 242, 796, 40); });
    p(pal('leite', 9), () => { poli([[440, 560], [570, 560], [548, 740], [462, 740]], '#e9f2f6', 9); poli([[452, 650], [558, 650], [548, 740], [462, 740]], '#fff', 0); txt('LEITE', 505, 796, 40); });
    p(pal('meio', 9), () => { c.beginPath(); c.arc(750, 650, 90, Math.PI * 0.5, Math.PI * 1.5); c.closePath(); pinta('#d9a45a', 9); for (const [x, y] of [[710, 610], [730, 690], [690, 655]]) circ(x, y, 10, '#8a5a30', 0); txt('BISCOITO', 750, 796, 40); });
    txt('A CADA 48 HORAS', 505, 478, 56, C.destaque); }
  else if (t < n(11)) titulo([['AS FAMÍLIAS'], ['ESPERAM', C.destaque]], seg(t, n(10), n(10) + 0.25), 88);
  else if (t < n(12)) { titulo([['PERFURAÇÃO', C.destaque]], seg(t, n(11), n(11) + 0.25), 100); hud(Math.round(seg(t, n(11) + 1.2, fim(11)) * 450), seg(t, n(11) + 1, n(11) + 1.3)); }
  else if (t < n(13)) titulo([['ERROU', '#ff5a4a']], seg(t, pal('erraram', 12) - 0.2, pal('erraram', 12) + 0.1), 130);
  else if (t < n(14)) { G.pilula(c, 1080, 1920, ['22 DE AGOSTO', 'DIA 17'], seg(t, n(13), n(13) + 0.3), 0, 0.133); titulo([['UM BILHETE', C.destaque]], seg(t, pal('bilhete', 13) - 0.2, pal('bilhete', 13) + 0.05), 100, 390); }
  else if (t < n(16)) { const abre = ease(seg(t, n(14), n(14) + 0.7)); c.save(); c.translate(505, 690); c.rotate(-0.035); ret(-390, -260 * abre, 780, 520 * abre, 14, '#f7f0da', 10);
    if (abre > 0.9) { for (let i = 0; i < 5; i++) linha([[-340, -160 + i * 90], [340, -160 + i * 90]], 'rgba(80,110,140,0.25)', 4); const L = ['ESTAMOS BEM', 'NO ABRIGO', 'OS 33']; L.forEach((l, i) => { const w = seg(t, n(15) - 0.2 + i * 0.75, n(15) + 0.5 + i * 0.75); if (w > 0) { c.save(); c.beginPath(); c.rect(-390, -220 + i * 150, 780 * w, 150); c.clip(); txt(l, 0, -140 + i * 150, i === 2 ? 140 : 98, '#c4201a', 0); c.restore(); } }); } c.restore(); }
  else if (t < n(17)) titulo([['VIVOS!', C.destaque]], seg(t, n(16), n(16) + 0.2), 160, 420);
  else if (t < n(18)) { titulo([['IA DEMORAR', '#ff5a4a']], seg(t, n(17), n(17) + 0.25), 104); hud(Math.round(seg(t, n(17) + 0.8, fim(17)) * 620), seg(t, n(17) + 0.8, n(17) + 1.1)); }
  else if (t < n(19)) titulo([['COMIDA E ÁGUA', '#7be09a']], seg(t, pal('comida', 18) - 0.3, pal('comida', 18)), 90);
  else if (t < n(20)) { titulo([['CÁPSULA FÊNIX', C.destaque]], seg(t, pal('fênix', 19) - 0.3, pal('fênix', 19)), 90); const w = seg(t, pal('pouco', 19), pal('pouco', 19) + 0.3); if (w > 0) { c.globalAlpha = w; const [ax, ay] = naTela(v, HOLE - 56, 2680), [bx] = naTela(v, HOLE + 56, 2680); linha([[ax, ay], [bx, ay]], '#fff', 8); for (const x of [ax, bx]) linha([[x, ay - 26], [x, ay + 26]], '#fff', 8); txt('53 CM', (ax + bx) / 2, ay - 70, 58, '#ffd34d'); c.globalAlpha = 1; } }
  else if (t < n(21)) { folhinha(250, 560, Math.max(1, Math.round(seg(t, n(20), fim(20)) * 32)), 'SUBIU'); titulo([['UM DE CADA VEZ']], seg(t, n(20), n(20) + 0.25), 84); }
  else if (t < n(22)) G.cracha(c, 1080, 1920, 'O ÚLTIMO · CHEFE DO TURNO', 'LUIS URZÚA', seg(t, n(21) + 0.4, n(21) + 0.75), 0.15);
  else if (t < n(23)) { folhinha(505, 560, Math.round(seg(t, n(22), pal('dias', 22)) * 69), 'DIAS'); }
  else if (t < n(24)) titulo([['33 DE 33', '#7be09a']], seg(t, n(23), n(23) + 0.2), 150, 420);
  else { c.fillStyle = `rgba(10,8,16,${0.6 * seg(t, n(24), n(24) + 0.4)})`; c.fillRect(0, 0, 1080, 1920); c.globalAlpha = seg(t, n(24), n(24) + 0.3); txt('SEGUE O PERFIL', 505, 640, 92); txt('PRA NÃO PERDER', 505, 760, 80); txt('O PRÓXIMO', 505, 880, 110, C.destaque); c.globalAlpha = 1; }
}
await iniciar({ vivos: C.destaque, desabamento: '#ff5a4a', calor: '#ff7a4a', atum: C.destaque, abrigo: C.destaque, bilhete: C.destaque, bem: '#7be09a', trinta: C.destaque, fênix: C.destaque, sessenta: C.destaque }, () => [[0, cena]]);

/* Juliane, parte 1, no padrão de mundo contínuo: a câmera cai do céu até a mata e segue o riacho. Mesma narração. */
import { G, C, c, S, DUR, ini, fim, pal, cl, lerp, ease, seg, J, ESC, CREME, pinta, poli, ret, circ, elip, linha, membro, com, txt, titulo, iniciar } from '../../cena2d.js';
import { camera, aplicar, naTela, escuridao, poeira, vinheta } from '../../mundo.js';
import { CHAO, sem, ceuSelva, nuvens, mata, frente, riacho, vila, raios, vagalumes, chuva, juliane, folha } from '../../selva2.js';
import { mulher, homem, aviao, poltronas } from '../../juliane-p1/takes/selva.js';

const n = k => ini(k);
const CAM = () => camera([
  [0, 540, -2500, 1.0], [n(2), 300, -700, 0.6, 2.2], [n(3), 540, 640, 1.2, 0.05], [n(4), 540, 620, 0.95], [n(5), 540, -2200, 0.9, 0.05], [n(6), 540, -2350, 0.85], [n(7), 540, -2400, 1.05], [n(8), 540, -2350, 0.9],
  [n(9), 540, -1800, 1.0, 0.8], [n(10), 540, 700, 1.1, 1.4], [n(11), 560, 660, 1.35], [n(13), 560, 620, 1.2], [n(14), 560, 780, 1.6], [n(15), 640, 760, 1.3], [n(16), 700, 660, 0.95], [n(17), 700, -350, 0.62, 1.6], [n(18), 560, 420, 0.75, 1.4], [n(19), 560, 650, 1.35], [n(20), 560, 640, 1.1],
  [n(21), 1700, 760, 0.7, 2], [n(22), 4500, 640, 0.75, 2], [n(23), 1150, 760, 1.0, 2.2], [n(24), 1500, 720, 0.85], [n(25), 1900, 680, 0.8, 2],
]);
let cam;
const queda = t => { const d = ease(cl(t / 4.6)); return [540 + Math.sin(t * 1.7) * 90, lerp(-2750, -1150, d)]; };
function cena(u, k, t) {
  cam = cam || CAM(); let v = cam(t);
  if (t < n(2)) { const [x, y] = queda(t); v = { x: lerp(x, 540, 0.3), y: y + 40, z: lerp(0.95, 1.1, seg(t, 0, n(2))) }; }
  if (t >= n(9) && t < n(10)) { const d = seg(t, n(9), fim(9)); v = { x: 540, y: lerp(-1900, 420, d), z: lerp(1.0, 0.85, d) }; }
  const clima = t < n(2) ? 'manha' : t < n(5) ? 'tarde' : t >= n(5) && t < n(10) ? 'tempestade' : t >= n(19) && t < n(20) ? 'noite' : 'dia';
  const noite = clima === 'noite';
  let tremor = 0; if (t >= n(6) && t < n(9)) tremor = 6; if (t >= n(7) + 0.3 && t < n(7) + 1.2) tremor = 24 * (1 - (t - n(7) - 0.3) / 0.9);
  const aeroporto = t >= n(3) && t < n(5); const noAr = t >= n(5) && t < n(9);
  if (aeroporto) lima(v); else ceuSelva(v, t, clima);
  c.save(); aplicar(v, tremor, t);
  nuvens(v, t, clima === 'tempestade' ? '#2c344e' : 'rgba(255,255,255,0.9)', clima === 'tempestade' ? 22 : 12, clima === 'tempestade' ? 120 : 30);
  
  if (!aeroporto && !noAr) mata(v, t, noite || clima === 'tempestade');
  if (t >= n(21) - 0.5) { riacho(v, t); vila(4250, CHAO); }
  const F = [];
  if (t < n(2)) { const [x, y] = queda(t); com(x, y, 1, Math.sin(t * 2.1) * 0.5, () => { poltronas(0, 100, 1.25, 0, 1); juliane(0, 220, 0.98, t, { boca: 'aberta', olhar: 0 }); }); for (let i = 0; i < 12; i++) { const yy = y + 420 - ((t * 900 + i * 130) % 900); linha([[x - 330 + sem(i) * 660, yy], [x - 330 + sem(i) * 660, yy + 90]], 'rgba(255,255,255,0.55)', 6); } }
  else if (t < n(3)) aviao(lerp(-200, 900, seg(t, n(2), fim(2) + 0.6)), -620, 0.8, -0.05);
  else if (t < n(5)) { ret(-200, CHAO - 560, 560, 560, 20, '#d8dde4', 9); for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) ret(-150 + i * 120, CHAO - 510 + j * 130, 80, 80, 8, '#7fb0d0', 6); txt('LIMA', 240, CHAO - 600, 70); ret(1000, CHAO - 620, 90, 620, 10, '#c7ced8', 8); ret(950, CHAO - 720, 190, 110, 16, '#7fb0d0', 8); c.fillStyle = '#7b808a'; c.fillRect(-600, CHAO, 2400, 2600); linha([[-600, CHAO], [1800, CHAO]], ESC, 10); for (let i = 0; i < 12; i++) linha([[-500 + i * 200, CHAO + 130], [-390 + i * 200, CHAO + 130]], '#f2e9c8', 14); aviao(620, CHAO - 320, 1.0); if (t >= n(4)) mulher(330, CHAO, 1.0); juliane(t < n(4) ? 540 : 620, CHAO, t < n(4) ? 1.05 : 0.95, t, { oculos: true, duas: true, boca: 'sorri', olhar: t < n(4) ? 0 : -1 }); }
  else if (t < n(6)) { com(540, -2200, 1, 0, () => { ret(-390, -450, 780, 900, 200, '#e9eef3', 12); ret(-60, -440, 120, 880, 0, '#7d8490', 7); for (let f = 0; f < 6; f++) for (const x of [-320, -220, 130, 230]) ret(x, -350 + f * 130, 80, 96, 22, (f === 3 && x === -320) ? C.destaque : '#2f5f8f', 7); }); }
  else if (t < n(9)) { const y = -2380 + Math.sin(t * 9) * 14; const quebra = t >= n(8) ? ease(seg(t, n(8), n(8) + 1.6) * 1.0) : 0; aviao(540, y, 1.05, Math.sin(t * 3) * 0.05 + quebra * 0.14, quebra);
    if (t >= n(7) && t < n(8)) { const u2 = t - n(7); if (u2 > 0.3) { const p = [[430, -3400]]; for (let i = 1; i <= 7; i++) p.push([430 + (i % 2 ? 70 : -50), lerp(-3400, y - 20, i / 7)]); if (u2 < 1.3) { linha(p, '#fff6b0', 30); linha(p, '#fff', 10); } for (let i = 0; i < 6; i++) elip(420 + i * 24, y + 40 - (t * 90 + i * 40) % 180, 22, 40, i % 2 ? '#ff9a2e' : '#ffd34d', 5); } } else if (t < n(7) && (t % 1.5) < 0.12) linha([[900, -3300], [960, -2900], [880, -2700], [940, -2300]], '#fff', 18); }
  else if (t < n(10)) { const d = seg(t, n(9), fim(9)); com(540 + Math.sin(t * 2) * 40, lerp(-1900, 380, d), 1, t * 2.6, () => { poltronas(0, 40, 0.85, 0, 3); juliane(0, 130, 0.5, t, { boca: 'aberta' }); }); }
  else if (t < n(20)) {
    const acordando = t < n(10) + 1.2;
    if (t < n(14) || t >= n(16)) poltronas(260, CHAO, 0.9, 0.55, 2);
    if (t >= n(10) && t < n(11)) juliane(620, CHAO - (acordando ? 60 : 0), 0.9, t, { rot: acordando ? 1.35 : 0, fechado: acordando, ferida: !acordando, olhar: Math.sin(t * 2) });
    else if (t < n(14)) juliane(560, CHAO, 1.0, t, { ferida: true, boca: t >= n(12) && t < n(13) ? 'aberta' : undefined, olhar: t >= n(13) ? Math.sin(t * 4) : 0 });
    else if (t < n(15)) juliane(560, CHAO, 1.0, t, { ferida: true, olhar: 0 });
    else if (t < n(16)) { juliane(470, CHAO, 0.9, t, { ferida: true, olhar: 1 }); com(770, CHAO - 50, 1, -0.2, () => { ret(-90, -60, 180, 130, 30, '#e0412b', 8); ret(-60, -20, 120, 44, 12, CREME, 5); }); for (const [a, b, cor] of [[660, CHAO + 30, '#ffd34d'], [850, CHAO + 40, '#4cc26a'], [760, CHAO + 70, '#ff9a2e']]) circ(a, b, 24, cor, 7); }
    else if (t < n(17)) { const d = seg(t, n(16), fim(16)); juliane(lerp(400, 1000, d), CHAO, 0.95, t, { ferida: true, anda: true, boca: 'aberta', olhar: Math.sin(t * 2.5) }); }
    else if (t < n(18)) { aviao(lerp(-300, 1800, seg(t, n(17), fim(17))), -620, 0.5); juliane(560, CHAO, 0.95, t, { ferida: true, braco: 1, cima: true }); }
    else if (t < n(19)) juliane(560, CHAO, 0.95, t, { ferida: true, braco: 1, boca: 'aberta', cima: true });
    else juliane(560, CHAO, 1.0, t, { ferida: true, fechado: t > n(19) + 1.2 });
  }
  else if (t < n(21)) { juliane(720, CHAO, 0.9, t, { duas: true, oculos: true, olhar: -1 }); homem(400, CHAO, 1.15, { roupa: '#4a6b3a', aponta: true }); }
  else if (t < n(23)) { if (t < n(22)) folha(1700 + Math.sin(t) * 40 + (t - n(21)) * 160, CHAO + 55, 46, Math.sin(t * 2) * 0.2, '#d9a12a'); else for (let i = 0; i < 4; i++) homem(4180 + i * 190, CHAO + 30, 0.7, { roupa: ['#c65f34', '#3b6ea5', '#4a6b3a', '#8e3b5a'][i] }); }
  else if (t < n(24)) { juliane(900, CHAO, 0.9, t, { ferida: true, olhar: 1, boca: 'sorri', anda: t < n(23) + 1.6 }); }
  else { const d = seg(t, n(24), DUR); juliane(lerp(1050, 2100, d), CHAO, 0.85, t, { ferida: true, anda: true, olhar: 1 }); }
  if (!aeroporto && !noAr && !(t >= n(15) && t < n(16)) && !(t >= n(22) && t < n(23))) frente(v, t, noite || clima === 'tempestade');
  c.restore();
  if (t >= n(10) && !noite && clima === 'dia' && v.y > 0 && !(t < n(5))) raios(t, t >= n(18) && t < n(19) ? 0.07 : 0.14);
  if (t >= n(18) && t < n(19)) { c.fillStyle = `rgba(4,22,14,${0.35 * seg(t, n(18), n(18) + 0.8)})`; c.fillRect(0, 0, 1080, 1920); }
  if (noite) { const [x, y] = naTela(v, 560, CHAO - 320); escuridao(v, [[560, CHAO - 260, 420]], 0.7); vagalumes(t); }
  if (clima === 'tempestade' && t >= n(6)) { chuva(t); if ((t % 2.3) < 0.09) { c.fillStyle = 'rgba(220,230,255,0.35)'; c.fillRect(0, 0, 1080, 1920); } }
  if (t >= n(10) && t < n(11)) { c.fillStyle = `rgba(2,6,4,${0.95 * (1 - seg(t, n(10) + 0.3, n(10) + 1.3))})`; c.fillRect(0, 0, 1080, 1920); }
  if (t >= n(20) && t < n(21)) lembranca();
  poeira(t, 40, 0.18); vinheta(0.5); telas(t, v);
}
function lembranca() { c.save(); c.beginPath(); c.rect(0, 0, 1080, 1920); c.moveTo(945, 830); c.arc(505, 830, 440, 0, Math.PI * 2, true); c.fillStyle = '#1a1209'; c.fill('evenodd'); c.restore(); c.save(); c.beginPath(); c.arc(505, 830, 440, 0, 7); c.fillStyle = 'rgba(200,140,60,0.3)'; c.fill(); c.lineWidth = 16; c.strokeStyle = '#f2e2bd'; c.stroke(); c.restore(); txt('LEMBRANÇA', 505, 455, 46, '#f2e2bd'); }
function oculos() { c.save(); c.translate(505, 480); c.scale(0.55, 0.55); c.translate(-505, -610); circ(505, 610, 215, 'rgba(12,20,34,0.9)', 16); for (const x of [405, 605]) circ(x, 610, 80, 'rgba(200,235,245,0.55)', 20); linha([[485, 600], [525, 600]], ESC, 22); linha([[325, 600], [270, 560]], ESC, 16); linha([[685, 600], [740, 560]], ESC, 16); linha([[355, 760], [655, 460]], '#ff5a4a', 30); c.restore(); }
/* Lima: céu claro, morros secos do deserto e prédios (presos ao chão da cena, com um pouco de paralaxe) */
function lima(v) { const g = c.createLinearGradient(0, 0, 0, 1920); g.addColorStop(0, '#79c3ea'); g.addColorStop(1, '#f4ecd6'); c.fillStyle = g; c.fillRect(0, 0, 1080, 1920); const [, hor] = naTela(v, 0, CHAO);
  circ(880, 620, 70, '#fff0b8', 0);
  for (const [k, alt, cor] of [[0.1, 950, '#d8b98c'], [0.2, 720, '#c49a6a']]) { c.fillStyle = cor; c.beginPath(); c.moveTo(-40, hor); for (let i = 0; i <= 6; i++) { const x = i * 220 - 80 - (v.x - 540) * k; c.quadraticCurveTo(x - 110, hor - alt * (0.55 + 0.45 * sem(i + k * 30)), x + 40, hor - alt * 0.45); } c.lineTo(1120, hor); c.closePath(); c.fill(); }
  for (let i = 0; i < 11; i++) { const w = 74 + sem(i + 3) * 44, h = 110 + sem(i + 9) * 210, x = i * 104 - 30 - (v.x - 540) * 0.35; ret(x, hor - h, w, h + 6, 6, ['#f2efe6', '#e6c9a0', '#d9dee6', '#e9b9a0'][i % 4], 6); for (let j = 0; j < Math.floor(h / 62); j++) for (let q = 0; q < 2; q++) ret(x + 12 + q * (w / 2 - 6), hor - h + 18 + j * 60, w / 2 - 22, 30, 3, '#6f97b8', 0); } }
function calendario(num) { ret(355, 430, 300, 290, 30, CREME, 10); ret(355, 430, 300, 84, 26, '#e0412b', 10); txt('DIA', 505, 472, 52); txt(String(num), 505, 620, 160, ESC, 0); }
function telas(t, v) {
  if (t < n(2)) { G.pilula(c, 1080, 1920, ['UMA HISTÓRIA REAL', 'PERU'], 1, 0, 0.133); titulo([['3.000 METROS', '#ff5a4a']], seg(t, 0.2, 0.45), 90, 390); if (t > pal('acordou', 1) - 0.1) titulo([['E ACORDOU VIVA', C.destaque]], seg(t, pal('acordou', 1) - 0.1, pal('acordou', 1) + 0.15), 78, 500); }
  else if (t < n(3)) { G.pilula(c, 1080, 1920, ['24 DE DEZEMBRO', '1971'], seg(t, n(2), n(2) + 0.3), 0, 0.133); titulo([['VÉSPERA DE NATAL', C.destaque]], seg(t, n(2) + 0.6, n(2) + 0.9), 80, 390); }
  else if (t < n(4)) G.cracha(c, 1080, 1920, 'PASSAGEIRA · 17 ANOS', 'JULIANE KOEPCKE', seg(t, n(3) + 0.2, n(3) + 0.55), 0.15);
  else if (t < n(5)) titulo([['LIMA', C.destaque], ['· NATAL']], seg(t, n(4), n(4) + 0.25), 90);
  else if (t < n(6)) titulo([['92', C.destaque], ['A BORDO']], seg(t, n(5), n(5) + 0.25), 110);
  else if (t < n(7)) { G.relogio(c, 1080, 1920, '15 MIN', J(t, n(6) + 0.2, pal('veio', 6) - 0.1, 0.2), (t - n(6)) * 0.5, '#fff', 0.24); if (t > pal('veio', 6)) titulo([['TEMPESTADE', '#8fd4ff']], seg(t, pal('veio', 6), pal('veio', 6) + 0.25), 100); }
  else if (t < n(8)) titulo([['UM RAIO', '#ffd34d']], seg(t, n(7) + 0.2, n(7) + 0.4), 120);
  else if (t < n(9)) titulo([['SE PARTIU', '#ff5a4a']], seg(t, n(8) + 0.2, n(8) + 0.45), 110);
  else if (t < n(10)) { if (t < pal('no', 9) - 0.2) titulo([['AINDA NA POLTRONA']], seg(t, n(9) + 0.3, n(9) + 0.5), 70); if (t > pal('floresta', 9) - 0.3) titulo([['AMAZÔNIA', C.destaque]], seg(t, pal('floresta', 9) - 0.3, pal('floresta', 9)), 110); }
  else if (t < n(11)) titulo([['SOZINHA', C.destaque]], seg(t, n(10) + 0.9, n(10) + 1.2), 110);
  else if (t < n(13)) { G.rotulo(c, 1080, 1920, 'CLAVÍCULA', naTela(v, 590, CHAO - 290), [800, 480], J(t, n(11) + 0.1, n(12) - 0.1, 0.25)); G.rotulo(c, 1080, 1920, 'BRAÇO', naTela(v, 645, CHAO - 240), [820, 520], J(t, n(12) + 0.1, n(13), 0.3)); G.rotulo(c, 1080, 1920, 'JOELHO', naTela(v, 530, CHAO - 80), [200, 1060], J(t, pal('joelho', 12) - 0.1, n(13), 0.3)); G.rotulo(c, 1080, 1920, 'OLHO', naTela(v, 590, CHAO - 372), [810, 700], J(t, pal('olho', 12) - 0.2, n(13), 0.3)); }
  else if (t < n(14)) { if (t < n(13) + 1.8) oculos(); titulo([['SEM ÓCULOS', C.destaque]], seg(t, n(13) + 0.1, n(13) + 0.35), 96); }
  else if (t < n(15)) titulo([['UMA SANDÁLIA', C.destaque]], seg(t, n(14), n(14) + 0.25), 92);
  else if (t < n(16)) titulo([['SÓ BALAS', C.destaque]], seg(t, n(15), n(15) + 0.25), 110);
  else if (t < n(17)) titulo([['"MÃE?"', C.destaque]], J(t, n(16) + 0.1, fim(16), 0.2), 120);
  else if (t < n(18)) titulo([['AVIÕES DE BUSCA', C.destaque]], seg(t, n(17), n(17) + 0.25), 80);
  else if (t < n(19)) titulo([['NINGUÉM VIA', '#ff5a4a']], seg(t, n(18) + 0.4, n(18) + 0.65), 96);
  else if (t < n(20)) titulo([['FICAR = MORRER', '#ff5a4a']], seg(t, n(19), n(19) + 0.25), 80);
  else if (t < n(21)) { if (t < pal('siga', 20) - 0.6) titulo([['A LIÇÃO DO PAI', C.destaque]], seg(t, n(20) + 0.1, n(20) + 0.35), 84); else titulo([['SIGA A ÁGUA', '#8fe3ee']], seg(t, pal('siga', 20) - 0.6, pal('siga', 20) - 0.3), 120); }
  else if (t < n(22)) titulo([['RIACHO → RIO', '#8fe3ee']], seg(t, n(21) + 0.3, n(21) + 0.55), 96);
  else if (t < n(23)) titulo([['PESSOAS', C.destaque]], seg(t, n(22) + 0.4, n(22) + 0.65), 110);
  else if (t < n(24)) titulo([['UM RIACHO', '#8fe3ee']], seg(t, n(23) + 0.3, n(23) + 0.55), 110);
  else if (t < n(25)) { calendario(1 + Math.floor(seg(t, n(24) + 0.2, fim(24) - 0.4) * 9.99)); titulo([['10 DIAS', '#ff5a4a']], seg(t, n(24) + 1.6, n(24) + 1.9), 120); }
  else { c.fillStyle = `rgba(3,12,8,${0.6 * seg(t, n(25), n(25) + 0.4)})`; c.fillRect(0, 0, 1080, 1920); c.globalAlpha = seg(t, n(25), n(25) + 0.3); txt('SEGUE O PERFIL', 505, 640, 92); txt('PRA VER A', 505, 760, 84); txt('PARTE 2', 505, 900, 160, C.destaque); c.globalAlpha = 1; }
}
await iniciar({ viva: C.destaque, natal: C.destaque, raio: '#ffd34d', partiu: '#ff5a4a', sozinha: C.destaque, balas: C.destaque, morrer: '#ff5a4a', água: '#8fe3ee', rio: '#8fe3ee', riacho: '#8fe3ee', dez: '#ff5a4a', parte: C.destaque }, () => [[0, cena]]);

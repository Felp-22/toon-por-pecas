/* Juliane, parte 2, no padrão de mundo contínuo: a câmera segue o riacho até a cabana e o rio abaixo. Mesma narração. */
import { G, C, c, S, DUR, ini, fim, pal, cl, lerp, ease, seg, J, ESC, CREME, pinta, poli, ret, circ, elip, linha, membro, com, txt, titulo, iniciar } from '../../cena2d.js';
import { camera, aplicar, naTela, escuridao, poeira, vinheta } from '../../mundo.js';
import { CHAO, sem, ceuSelva, nuvens, mata, frente, riacho, cabana, barcoAmarrado, raios, vagalumes, juliane, folha } from '../../selva2.js';
import { mulher, homem, poltronas, urubu } from '../../juliane-p1/takes/selva.js';

const n = k => ini(k);
/* x: 560 queda; 1100..2400 riacho; 1900 poltronas; 3900 cabana; 4200 rio (barco) */
const CAM = () => camera([
  [0, 640, 640, 0.95], [n(2), 560, 640, 1.35], [n(3), 1150, 720, 1.0, 2], [n(4), 1450, 760, 1.15], [n(5), 1650, 280, 0.75, 1.8], [n(6), 1700, 500, 0.95], [n(7), 2050, 720, 1.15, 1.6], [n(8), 2420, 660, 1.3], [n(10), 2650, 700, 0.95, 1.8], [n(11), 2850, 760, 1.4], [n(12), 2900, 640, 1.5], [n(13), 3500, 720, 0.9, 1.6], [n(14), 3850, 640, 0.9], [n(15), 3900, 660, 1.25], [n(18), 3880, 620, 1.05], [n(19), 3850, 640, 1.2], [n(20), 3450, 660, 0.85, 1.6], [n(21), 3640, 660, 1.05], [n(22), 4550, 760, 0.95, 1.8], [n(25), 5100, 640, 1.15, 0.05], [n(26), 1400, 700, 0.85, 1.8],
]);
let cam;
const barcoX = t => lerp(4150, 5050, seg(t, n(22), fim(22)));
function barco(x, y, f) { com(x, y, 1, 0, () => { if (f) f(); c.beginPath(); c.moveTo(-320, -30); c.quadraticCurveTo(0, 120, 320, -30); c.quadraticCurveTo(0, 24, -320, -30); c.closePath(); pinta('#8a5a3c', 10); }); }
function tambor(x, y, s) { com(x, y, s, 0, () => { ret(-60, -170, 120, 170, 22, '#c73a2e', 9); for (const oy of [-120, -54]) linha([[-58, oy], [58, oy]], '#7d2b24', 12); ret(-22, -194, 44, 26, 8, '#5a5f68', 7); }); }
function cena(u, k, t) {
  cam = cam || CAM(); let v = cam(t);
  if (t >= n(22) && t < n(23)) { const e = seg(t, n(22), n(22) + 1.2); v = { x: lerp(v.x, barcoX(t), e), y: lerp(v.y, 800, e), z: lerp(v.z, 1.0, e) }; }
  const noite = t >= n(18) && t < n(19);
  const clima = noite ? 'noite' : t >= n(25) && t >= pal('estudar', 25) - 0.4 && t < n(26) ? 'noite' : t >= n(19) && t < n(22) ? 'manha' : 'dia';
  const estudando = clima === 'noite' && !noite;
  ceuSelva(v, t, clima);
  c.save(); aplicar(v, 0, t);
  nuvens(v, t, 'rgba(255,255,255,0.85)', 8, 24);
  mata(v, t, clima === 'noite');
  riacho(v, t, clima === 'noite');
  if (t >= n(14) - 1.5 && t < n(22)) cabana(3990, CHAO, 1.0);
  if (t >= n(13) - 0.5 && t < n(22)) barcoAmarrado(3760, t);
  const emcima = CHAO;
  if (t < n(3)) { poltronas(300, CHAO, 0.85, 0.55, 2); juliane(620, emcima, t < n(2) ? 0.9 : 1.05, t, { ferida: true, olhar: Math.sin(t * 1.4) }); }
  else if (t < n(4)) juliane(lerp(1000, 1300, k4(t, 3)), CHAO, 0.85, t, { ferida: true, anda: true, olhar: 1 });
  else if (t < n(5)) { const x = lerp(1340, 1600, k4(t, 4)); juliane(x, CHAO + 205, 0.85, t, { ferida: true, anda: true, olhar: 1 }); c.save(); c.beginPath(); const p = []; for (let px = x - 1100; px <= x + 1100; px += 40) p.push([px, CHAO + 145 + Math.sin(px * 0.03 - t * 4) * 6]); poli([...p, [x + 1100, CHAO + 250], [x - 1100, CHAO + 250]], 'rgba(53,160,171,0.82)', 0); linha(p, '#cdf3ee', 7); c.restore(); for (let i = 0; i < 3; i++) { const f = (t * 0.7 + i / 3) % 1; c.globalAlpha = 1 - f; elip(x, CHAO + 148, 90 + f * 230, 20 + f * 34, null, 6); c.globalAlpha = 1; } }
  else if (t < n(7)) { juliane(1700, CHAO, 0.9, t, { ferida: true, cima: true, boca: t < n(6) ? 'aberta' : undefined }); for (let i = 0; i < 3; i++) urubu(1650 + Math.cos(t * 1.3 + i * 2.1) * 320, (t < n(6) ? -200 : 200) + Math.sin(t * 1.3 + i * 2.1) * 130, t < n(6) ? 1.3 : 0.9, t); }
  else if (t < n(8)) { poltronas(2120, CHAO - 110, 1.0, -0.06, 3); folha(1960, CHAO - 20, 120, 0.4, '#3f8f4e'); folha(2280, CHAO - 14, 130, -0.5, '#2b6b3d'); juliane(1760, CHAO, 0.85, t, { ferida: true, olhar: 1 }); }
  else if (t < n(10)) { juliane(2420, CHAO, 1.0, t, { ferida: true, boca: t < n(9) ? 'aberta' : undefined, fechado: t >= n(9), olhar: 0.8 }); }
  else if (t < n(12)) { juliane(lerp(2450, 2850, k4(t, 10)), CHAO, 0.9, t, { ferida: true, anda: t < n(11), olhar: 1 }); if (t >= n(11)) com(3020, CHAO - 40, 1, -0.3, () => { ret(-80, -50, 160, 110, 26, '#8c6a64', 8); ret(-52, -18, 104, 38, 10, '#c9c2b4', 5); }); }
  else if (t < n(13)) juliane(2900, CHAO, 0.9, t, { ferida: true, olhar: 0.9 });
  else if (t < n(15)) { juliane(lerp(3400, 3600, k4(t, 13)), CHAO, 0.85, t, { ferida: true, anda: t < n(14), boca: 'aberta', olhar: 1 }); }
  else if (t < n(16)) { juliane(3660, CHAO, 0.8, t, { ferida: true, olhar: 1 }); tambor(4050, CHAO - 46, 1.1); }
  else if (t < n(18)) { juliane(3660, CHAO, 0.85, t, { ferida: true, olhar: 0.9 }); tambor(4050, CHAO - 46, 1.1); }
  else if (t < n(19)) juliane(4130, CHAO - 46, 0.62, t, { ferida: true, fechado: true, rot: -1.45 });
  else if (t < n(20)) { juliane(3950, CHAO - 46, 0.85, t, { ferida: true, boca: 'aberta', olhar: -1 }); for (let i = 0; i < 3; i++) { const f = (t * 1.2 + i / 3) % 1; c.globalAlpha = 1 - f; c.beginPath(); c.arc(3350, 620, 100 + f * 260, -0.6, 0.6); c.lineWidth = 16; c.strokeStyle = '#fff'; c.stroke(); c.globalAlpha = 1; } }
  else if (t < n(22)) { const d = k4(t, 20); juliane(3990, CHAO - 46, 0.82, t, { ferida: true, olhar: -1 }); homem(lerp(3100, 3540, d), CHAO, 0.95, { boca: t >= n(21) ? 'aberta' : undefined, aponta: t >= n(21) }); homem(lerp(2900, 3360, d), CHAO, 1.0, { roupa: '#3b6ea5' }); homem(lerp(4900, 4400, d), CHAO, 0.95, { roupa: '#4a6b3a' }); }
  else if (t < n(23)) barco(barcoX(t), CHAO + 165 + Math.sin(t * 2) * 8, () => { juliane(-40, 30, 0.6, t, { ferida: true }); homem(170, 30, 0.65, {}); homem(-200, 30, 0.65, { roupa: '#3b6ea5' }); });
  else if (t >= n(24) && t < n(26)) { if (!estudando) juliane(5100, CHAO, 1.1, t, { adulta: true, duas: true, oculos: true, boca: t > S[24][0] + 1.4 ? 'sorri' : undefined, roupa: '#4a6b3a' }); else { for (let i = 0; i < 7; i++) { const x = 4500 + (i * 210 + t * 160) % 1200; urubu(x, 260 + (i * 130) % 420 + Math.sin(t * 5 + i) * 30, 0.45, t * 3); } juliane(5100, CHAO, 0.95, t, { adulta: true, duas: true, oculos: true, roupa: '#4a6b3a', cima: true }); } }
  else if (t >= n(26)) { juliane(lerp(1100, 1600, seg(t, n(26), DUR)), CHAO, 0.85, t, { ferida: true, anda: true, olhar: 1 }); }
  if (t >= n(23) - 0.1 && t < n(25)) { /* telas próprias abaixo */ }
  if (!(t >= n(12) && t < n(13)) && !(t >= n(16) && t < n(18)) && !(t >= n(22) && t < n(23)) && !(t >= n(13) && t < n(15))) frente(v, t, clima === 'noite');
  c.restore();
  if (clima === 'dia' || clima === 'manha') { if (v.y > 0) raios(t, clima === 'manha' ? 0.18 : 0.13); }
  if (t >= n(8) && t < n(10)) { c.fillStyle = `rgba(4,16,20,${0.4 * seg(t, n(8), n(8) + 0.6)})`; c.fillRect(0, 0, 1080, 1920); }
  if (noite) { escuridao(v, [[3990, CHAO - 150, 520]], 0.68); vagalumes(t); }
  if (estudando) vagalumes(t, 18);
  if (t >= n(23) && t < n(24)) numeros(t);
  if (t >= n(24) && t < S[24][0]) vela(t);
  if (t >= n(12) && t < n(13)) detalhe(t, 'larvas'); if (t >= n(16) && t < n(18)) detalhe(t, t < n(17) ? 'gotas' : 'saindo');
  poeira(t, 40, 0.18); vinheta(0.5); telas(t, v);
}
const k4 = (t, q) => seg(t, n(q), fim(q));
/* detalhe ampliado do braço: lente redonda sobre a cena escurecida */
function detalhe(t, modo) {
  c.fillStyle = 'rgba(4,14,10,0.66)'; c.fillRect(0, 0, 1080, 1920);
  c.save(); c.beginPath(); c.arc(505, 850, 420, 0, 7); c.clip(); c.fillStyle = '#2f5448'; c.fillRect(0, 300, 1080, 1100);
  poli([[20, 1010], [460, 760], [1060, 670], [1060, 930], [520, 1000], [20, 1300]], '#e8b48c', 10); linha([[500, 862], [690, 832]], '#b6372e', 34);
  if (modo !== 'saindo') for (let i = 0; i < 5; i++) elip(512 + i * 42, 856 - i * 7 + Math.sin(t * 6 + i) * 6, 11, 24, '#fff6df', 5, 0.3);
  if (modo === 'gotas') { com(720, 610, 1, 2.4, () => { ret(-60, -90, 120, 170, 20, '#8c939e', 9); ret(-20, 76, 40, 60, 8, '#5a5f68', 7); }); for (let i = 0; i < 5; i++) { const f = (t * 1.6 + i / 5) % 1; circ(665 - f * 30, 680 + f * 150, 15, '#e9d27a', 5); } }
  if (modo === 'saindo') for (let i = 0; i < 5; i++) { const d = ease(seg(t, n(17), fim(17))) * (110 + i * 34); elip(512 + i * 42 + (i - 2) * d * 0.5, 856 - i * 7 - d, 11, 24, '#fff6df', 5, 0.3 + d * 0.02); }
  c.restore(); circ(505, 850, 420, null, 16);
}
function numeros(t) { c.fillStyle = 'rgba(6,10,20,0.94)'; c.fillRect(0, 0, 1080, 1920); const q = Math.floor(seg(t, n(23), n(23) + (fim(23) - n(23)) * 0.6) * 92); for (let i = 0; i < 92; i++) { const x = 180 + (i % 12) * 60, y = 560 + Math.floor(i / 12) * 82; const cor = i === 41 ? C.destaque : i <= q ? '#3a4152' : '#cfd6e4'; circ(x, y - 16, 12, cor, 3); ret(x - 13, y - 4, 26, 34, 10, cor, 3); } }
function vela(t) { c.fillStyle = '#0b0f1a'; c.fillRect(0, 0, 1080, 1920); const g = c.createRadialGradient(505, 850, 10, 505, 850, 520); g.addColorStop(0, 'rgba(255,200,120,0.34)'); g.addColorStop(1, 'rgba(255,200,120,0)'); c.fillStyle = g; c.fillRect(0, 0, 1080, 1920); ret(461, 930, 88, 250, 14, CREME, 9); c.beginPath(); c.moveTo(505, 800 + Math.sin(t * 7) * 6); c.quadraticCurveTo(561, 890, 505, 924); c.quadraticCurveTo(449, 890, 505, 800 + Math.sin(t * 7) * 6); pinta('#ffb347', 6); }
function telas(t, v) {
  if (t < n(2)) { G.pilula(c, 1080, 1920, ['UMA HISTÓRIA REAL', 'PERU', 'PARTE 2'], 1, 0, 0.133); titulo([['SOZINHA NA'], ['AMAZÔNIA', C.destaque]], seg(t, 0.2, 0.45), 76, 390); }
  else if (t < n(3)) G.cracha(c, 1080, 1920, 'SOBREVIVENTE · 17 ANOS', 'JULIANE', seg(t, n(2) + 0.05, n(2) + 0.4), 0.15);
  else if (t < n(4)) titulo([['SIGA A ÁGUA', '#8fe3ee']], seg(t, n(3) + 0.4, n(3) + 0.65), 100);
  else if (t < n(5)) titulo([['DENTRO DA ÁGUA', C.destaque]], seg(t, n(4), n(4) + 0.25), 80);
  else if (t < n(7)) { if (t < n(5) + 1.2) G.pilula(c, 1080, 1920, ['4º DIA'], 1, 0, 0.133); else if (t < n(6)) titulo([['URUBUS', C.destaque]], seg(t, n(5) + 1.2, n(5) + 1.5), 120); }
  else if (t < n(8)) titulo([['AS POLTRONAS']], seg(t, n(7) + 0.2, n(7) + 0.45), 88);
  else if (t >= n(9) && t < n(10)) titulo([['NÃO ERA', C.destaque]], 1, 120);
  else if (t >= n(11) && t < n(12)) titulo([['SEM BALAS', '#ff5a4a']], seg(t, n(11), n(11) + 0.2), 110);
  else if (t >= n(12) && t < n(13)) titulo([['LARVAS', C.destaque]], seg(t, n(12) + 0.3, n(12) + 0.55), 120);
  else if (t >= n(13) && t < n(14)) { G.pilula(c, 1080, 1920, ['10º DIA'], seg(t, n(13), n(13) + 0.25), 0, 0.133); titulo([['UM BARCO', C.destaque]], seg(t, pal('barco', 13) - 0.3, pal('barco', 13)), 110, 390); }
  else if (t >= n(14) && t < n(15)) titulo([['UMA CABANA', C.destaque]], seg(t, n(14), n(14) + 0.25), 100);
  else if (t >= n(15) && t < n(16)) titulo([['COMBUSTÍVEL', C.destaque]], seg(t, n(15), n(15) + 0.25), 96);
  else if (t >= n(16) && t < n(17)) titulo([['NA FERIDA', C.destaque]], seg(t, pal('derramou', 16) - 0.2, pal('derramou', 16) + 0.1), 100);
  else if (t >= n(18) && t < n(19)) titulo([['UMA NOITE', '#8fd4ff']], seg(t, n(18), n(18) + 0.25), 100);
  else if (t >= n(19) && t < n(20)) titulo([['VOZES', C.destaque]], seg(t, n(19), n(19) + 0.2), 130);
  else if (t >= n(20) && t < n(21)) titulo([['TRABALHADORES']], seg(t, n(20) + 0.2, n(20) + 0.45), 80);
  else if (t >= n(21) && t < n(22)) { if (t > pal('espírito', 21) - 0.6) titulo([['ESPÍRITO DAS ÁGUAS?', '#8fe3ee']], seg(t, pal('espírito', 21) - 0.6, pal('espírito', 21) - 0.3), 70); }
  else if (t >= n(22) && t < n(23)) titulo([['RIO ABAIXO', C.destaque]], seg(t, n(22) + 0.4, n(22) + 0.65), 100);
  else if (t >= n(23) && t < n(24)) titulo([['1', C.destaque], ['DE 92']], seg(t, n(23), n(23) + 0.25), 130);
  else if (t >= n(25) && t < n(26)) titulo([[t < pal('estudar', 25) - 0.4 ? 'BIÓLOGA' : 'MORCEGOS', C.destaque]], seg(t, n(25) + 0.5, n(25) + 0.8), 120);
  else if (t >= n(26)) { c.fillStyle = `rgba(3,12,8,${0.6 * seg(t, n(26), n(26) + 0.4)})`; c.fillRect(0, 0, 1080, 1920); c.globalAlpha = seg(t, n(26), n(26) + 0.3); txt('SEGUE O PERFIL', 505, 640, 92); txt('PRA NÃO PERDER', 505, 760, 80); txt('O PRÓXIMO', 505, 880, 110, C.destaque); c.globalAlpha = 1; }
}
/* cena alegre só entra junto com a legenda "Anos depois" */
const nAnos = () => S[24][0];
await iniciar({ amazônia: C.destaque, urubus: C.destaque, mãe: C.destaque, larvas: C.destaque, barco: C.destaque, cabana: C.destaque, combustível: C.destaque, vozes: C.destaque, espírito: '#8fe3ee', sobreviveu: C.destaque, morcegos: C.destaque }, () => [[0, cena]]);

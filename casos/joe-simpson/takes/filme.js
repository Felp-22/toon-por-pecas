/* Joe Simpson, Siula Grande 1985. Uma montanha só, em corte: cume no alto, penhasco, fenda e acampamento lá embaixo. */
import { G, C, c, S, DUR, ini, fim, pal, cl, lerp, ease, seg, J, ESC, CREME, pinta, poli, ret, circ, elip, linha, membro, com, txt, titulo, iniciar } from '../../cena2d.js';
import { camera, aplicar, naTela, mineiro, escuridao, poeira, vinheta } from '../../mundo.js';

const n = k => ini(k);
const sem = i => { const x = Math.sin(i * 91.7 + 17.3) * 43758.5453; return x - Math.floor(x); };
/* perfil da montanha: cume (300,-2400), aresta, patamar de cima (y=0), penhasco, glaciar (y=900) com a fenda, acampamento (x=2300) */
const PERFIL = [[-900, -1200], [-200, -1900], [300, -2400], [460, -2050], [600, -1750], [560, -1500], [760, -1150], [720, -950], [880, -600], [830, -430], [920, -60], [900, 0], [860, 160], [870, 520], [820, 900], [1000, 920], [1180, 900], [1420, 960], [1800, 1080], [2300, 1180], [2900, 1200]];
const CAM = () => camera([
  [0, 1010, 320, 0.75], [n(2), 960, 700, 0.95], [n(3), 500, -1400, 0.34, 1.6], [n(4), 300, -2250, 0.85, 1.4], [n(5), 600, -1680, 1.15], [n(6), 640, -1600, 1.0], [n(7), 660, -1520, 1.25],
  [n(8), 760, -1100, 0.75, 1.2], [n(9), 800, -900, 0.6], [n(10), 850, -300, 0.7], [n(11), 920, -120, 0.9], [n(12), 930, 160, 1.1], [n(13), 930, 140, 1.25], [n(14), 930, -40, 0.85],
  [n(15), 960, 250, 1.0], [n(16), 960, 760, 0.8], [n(17), 1010, 900, 0.9], [n(18), 1000, 1250, 1.05], [n(19), 1020, 1150, 0.9], [n(20), 1120, 940, 1.0, 1.6], [n(21), 1600, 1000, 0.7, 1.8],
  [n(22), 2230, 1090, 1.0, 1.6], [n(23), 2240, 1080, 0.9], [n(24), 2180, 1080, 1.15], [n(25), 1700, 800, 0.62, 2],
]);
let cam;
const chao = x => { for (let j = 1; j < PERFIL.length; j++) if (PERFIL[j][0] >= x && PERFIL[j - 1][0] <= x && PERFIL[j - 1][0] >= 1180) return lerp(PERFIL[j - 1][1], PERFIL[j][1], (x - PERFIL[j - 1][0]) / (PERFIL[j][0] - PERFIL[j - 1][0])); return x < 1180 ? 900 : 1190; };
function deitado(x, t, o) { const ang = Math.atan2(chao(x + 260) - chao(x), 260); boneco(x + Math.sin(ang) * 46, chao(x) - Math.cos(ang) * 46, 0.55, 'joe', 0, t, { ...o, rot: Math.PI / 2 + ang }); }
function rastro(x0, x1) { const p = []; for (let x = x0; x <= x1; x += 30) p.push([x, chao(x) + 8]); if (p.length > 1) { linha(p, 'rgba(90,120,170,0.6)', 26); linha(p.map(([x, y]) => [x, y + 6]), 'rgba(255,255,255,0.8)', 6); } }
function ceuNeve(v, escuro, temp) {
  const g = c.createLinearGradient(0, 0, 0, 1920); const [a, b] = temp ? ['#2b3350', '#77829c'] : escuro ? ['#0a1030', '#33406a'] : ['#3f79b8', '#cfe6f2']; g.addColorStop(0, a); g.addColorStop(1, b); c.fillStyle = g; c.fillRect(0, 0, 1080, 1920);
  if (escuro) for (let i = 0; i < 80; i++) circ(sem(i) * 1080, sem(i + 5) * 1200, 1.5 + sem(i + 2) * 2, 'rgba(255,255,255,0.8)', 0);
  for (const [k, base, cor] of [[0.08, 1150, escuro || temp ? '#3c486e' : '#9bbbd6'], [0.18, 1300, escuro || temp ? '#4a577e' : '#b9d1e4']]) { c.beginPath(); c.moveTo(-50, 1920); for (let i = -1; i <= 8; i++) { const x = i * 200 - ((v.x * k) % 200), id = i + Math.floor(v.x * k / 200); c.lineTo(x, base - 120 - sem(id + k * 90) * 420 + v.y * k * 0.3); c.lineTo(x + 100, base + v.y * k * 0.3); } c.lineTo(1150, 1920); c.closePath(); c.fillStyle = cor; c.fill(); }
}
function montanha() {
  c.beginPath(); PERFIL.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); c.lineTo(2900, 2600); c.lineTo(-900, 2600); c.closePath(); pinta('#e8f0f7', 14);
  for (let i = 0; i < 240; i++) { const x = sem(i) * 3400 - 700, y = sem(i + 900) * 4200 - 2000; let topo = 9999; for (let j = 1; j < PERFIL.length; j++) if (x >= PERFIL[j - 1][0] && x <= PERFIL[j][0]) topo = Math.min(topo, lerp(PERFIL[j - 1][1], PERFIL[j][1], (x - PERFIL[j - 1][0]) / (PERFIL[j][0] - PERFIL[j - 1][0] || 1))); if (y > topo + 90 && y < 2400) poli([[x, y], [x + 60 + sem(i + 1) * 90, y + 20], [x + 20, y + 40 + sem(i + 2) * 40]], i % 3 ? 'rgba(120,150,190,0.28)' : 'rgba(80,90,120,0.30)', 0); }
  /* penhasco em rocha escura e a fenda no glaciar */
  poli([[900, 0], [860, 160], [870, 520], [820, 900], [700, 900], [640, 420], [760, 60]], '#5a6478', 9); for (let i = 0; i < 6; i++) linha([[700 + i * 24, 120 + i * 100], [840 - i * 6, 170 + i * 110]], 'rgba(230,240,250,0.5)', 7);
  poli([[880, 916], [1000, 920], [1140, 902], [1120, 1100], [1080, 1420], [1000, 1560], [930, 1420], [900, 1150]], '#1b3350', 12); poli([[900, 940], [960, 940], [950, 1300], [925, 1340]], 'rgba(120,190,230,0.25)', 0);
  ret(950, 1300, 150, 34, 10, '#cfe6f2', 7); linha([[1090, 1300], [1125, 1180], [1150, 920]], 'rgba(207,230,242,0.9)', 44);
  /* acampamento */
  for (const [x, cor] of [[2240, '#e0633a'], [2420, '#2f6fa8']]) { poli([[x - 110, 1190], [x, 1040], [x + 110, 1190]], cor, 10); poli([[x - 24, 1190], [x, 1110], [x + 24, 1190]], '#23181a', 6); }
}
/* x da borda direita da montanha numa altura; e o apoio (neve compactada) debaixo de quem está na encosta */
const FACE = [[300, -2400], [460, -2050], [600, -1750], [560, -1500], [760, -1150], [720, -950], [880, -600], [830, -430], [920, -60]];
function borda(y) { for (let j = 1; j < FACE.length; j++) if (y <= FACE[j][1]) return lerp(FACE[j - 1][0], FACE[j][0], cl((y - FACE[j - 1][1]) / (FACE[j][1] - FACE[j - 1][1]))); return FACE[FACE.length - 1][0]; }
function apoio(x, y, w = 110) { elip(x, y + 14, w, 24, '#c3d6e8', 7); elip(x, y + 4, w * 0.8, 12, '#ffffff', 0); }
const corda = (a, b, frouxa = 0) => { c.beginPath(); c.moveTo(...a); c.quadraticCurveTo((a[0] + b[0]) / 2 + frouxa, (a[1] + b[1]) / 2 + frouxa, ...b); c.lineWidth = 13; c.strokeStyle = ESC; c.stroke(); c.lineWidth = 6; c.strokeStyle = '#ffcf3a'; c.stroke(); };
const JOE = { cabeca: 'gorro', gorro: '#2f6fa8', camisa: '#c73a2e' }, SIMON = { cabeca: 'gorro', gorro: '#3f8f4e', camisa: '#e58a2a' };
const boneco = (x, y, s, quem, i, t, o = {}) => mineiro(x, y, s * 1.35, i, t, { ...(quem === 'joe' ? JOE : SIMON), barba: true, ...o });
function perna(x, y) { circ(x, y, 46, 'rgba(255,60,50,0.55)', 0); linha([[x - 24, y - 24], [x + 4, y], [x - 16, y + 8], [x + 22, y + 30]], '#fff', 9); }
function neve(t, forca, vento = 1) { c.fillStyle = 'rgba(255,255,255,0.85)'; for (let i = 0; i < 220 * forca; i++) { const x = ((sem(i) * 1300 + t * (260 * vento + sem(i + 4) * 300)) % 1300) - 100, y = (sem(i + 8) * 1920 + t * (130 + sem(i + 3) * 160)) % 1920; c.beginPath(); c.arc(x, y, 2 + sem(i + 6) * 5, 0, 7); c.fill(); } }

function cena(u, k, t) {
  cam = cam || CAM(); const v = cam(t); const escuro = t < n(3) || t >= n(10) && t < n(17) || t >= n(22) && t < n(25); const temp = t >= n(8) && t < n(10);
  let tremor = 0; const corte = pal('cortou', 16) + 0.15; if (t > corte && t < corte + 0.7) tremor = 14 * (1 - (t - corte) / 0.7);
  ceuNeve(v, escuro, temp);
  c.save(); aplicar(v, tremor, t); montanha();
  if (t < n(3)) { /* gancho: a corda se rompe e ele cai */
    const corta = 1.7; boneco(930, 0, 0.62, 'simon', 1, t, { boca: 'aberta' }); const d = cl((t - corta) / 2.2); const jy = t < corta ? 470 + Math.sin(t * 3) * 14 : lerp(470, 1290, ease(d)); const jx = lerp(980, 1010, d);
    if (t < corta) corda([945, -130], [jx, jy - 250]); else { corda([945, -130], [940, 60], 40); corda([jx, jy - 250], [jx + 60, jy - 330], 30); }
    boneco(jx, jy, 0.62, 'joe', 0, t, { boca: 'aberta', braco: 1, rot: t < corta ? Math.sin(t * 2) * 0.12 : d * 2.2 * (1 - d) }); }
  else if (t < n(6)) { /* cume */
    const desce = seg(t, n(5), n(5) + 1.5); apoio(260, -2270, 80); boneco(260, -2270, 0.6, 'simon', 1, t, { braco: t < n(5) ? 1 : 0, boca: 'sorri' });
    if (t < n(5)) { apoio(350, -2180, 70); boneco(350, -2180, 0.6, 'joe', 0, t, { braco: 1, boca: 'sorri' }); } else { const jy = lerp(-2100, -1650, desce), jx = borda(jy) - lerp(90, 300, desce); corda([265, -2370], [jx + 10, jy - 90], 10); apoio(jx + 80 * desce, jy, 70 + 80 * desce); boneco(jx, jy, 0.62, 'joe', 0, t, { rot: desce * 1.45, boca: 'aberta' }); if (desce >= 1) perna(jx + 50, jy - 10); }
    if (t < n(5)) { linha([[300, -2400], [300, -2560]], ESC, 12); poli([[306, -2560], [420, -2530], [306, -2500]], '#c73a2e', 7); } }
  else if (t < n(12)) { /* descida na corda: os dois encostados na neve até o penhasco */
    let sx, sy, jx, jy;
    if (t < n(8)) { sy = -1780; sx = borda(sy) - 190; jy = -1560; jx = borda(jy) - 290; }
    else if (t < n(11)) { const q = seg(t, n(8), n(11)); sy = lerp(-1780, -420, q); sx = borda(sy) - 190; jy = sy + 280; jx = borda(jy) - 290; }
    else { sx = 900; sy = -10; const q = seg(t, n(11), fim(11)); jx = lerp(940, 990, q); jy = lerp(220, 500, q) + Math.sin(t * 2.5) * 16; }
    if (t < n(11)) { apoio(sx, sy, 80); apoio(jx + 80, jy, 150); }
    corda([sx + 20, sy - 110], [jx + (t < n(11) ? 40 : 0), jy - (t < n(11) ? 80 : 190)], t >= n(11) ? 0 : 20);
    boneco(sx, sy, 0.6, 'simon', 1, t, { braco: 0.3 });
    boneco(jx, jy, 0.6, 'joe', 0, t, { rot: t >= n(11) ? Math.sin(t * 1.7) * 0.2 : 1.45, boca: 'aberta' }); if (t < n(11)) perna(jx + 50, jy - 10); }
  else if (t < n(17)) { /* pendurado e o corte */
    const d = cl((t - corte) / 1.1); const jx = 990 + Math.sin(t * 1.6) * 20 * (1 - d), jy = t < corte ? 500 : lerp(500, 1290, ease(d));
    boneco(900, -10, 0.6, 'simon', 1, t, { braco: t >= n(14) && t < corte ? 1 : 0.3, boca: t < corte ? 'aberta' : undefined, sentado: true });
    if (t < corte) corda([920, -90], [jx, jy - 200]); else { corda([920, -90], [950, 120], 50); }
    boneco(jx, jy, 0.6, 'joe', 0, t, { braco: t >= n(13) && t < n(15) ? 1 : 0.2, boca: 'aberta', rot: t < corte ? Math.sin(t * 1.6) * 0.25 : d * 0.35 });
    if (t >= pal('cortou', 16) - 0.5 && t < corte) { com(945, 40, 1, -0.6 + seg(t, corte - 0.35, corte) * 1.1, () => { poli([[-10, -10], [110, -22], [120, 6], [-10, 16]], '#cdd5dc', 7); ret(-80, -16, 74, 36, 10, '#6b4a33', 7); }); } }
  else if (t < n(20)) { /* fenda */
    
    if (t < n(18)) boneco(lerp(1170, 1210, seg(t, n(17), fim(17))), 925, 0.55, 'simon', 1, t, { olhar: -1, boca: 'aberta' });
    boneco(1010, 1300, 0.55, 'joe', 0, t, { sentado: true, fechado: t < n(18) + 0.8, cima: t > n(19), braco: t > n(19) + 1 ? 0.6 : 0 }); perna(1045, 1290); }
  else if (t < n(22)) { /* arrastando-se */
    const q = t < n(21) ? seg(t, n(20), fim(20)) * 0.25 : 0.25 + seg(t, n(21), fim(21)) * 0.75; const x = lerp(1190, 1980, q);
    rastro(1180, x + 20); deitado(x, t * 2, { boca: 'aberta', braco: 1 }); }
  else { /* acampamento, noite */
    const q = seg(t, n(22), n(22) + 2.2); rastro(1500, lerp(1840, 1960, q) + 20); deitado(lerp(1840, 1960, q), t, { boca: t < n(23) ? 'aberta' : 'sorri', braco: 1 });
    const corre = seg(t, n(22) + 1.4, n(22) + 3); boneco(t < n(23) || t >= n(24) ? lerp(2420, 2300, t >= n(24) ? 1 : corre) : 2390, 1195, 0.68, 'simon', 1, t, { boca: 'aberta', anda: corre > 0 && corre < 1, sentado: t >= n(23) && t < n(24) }); }
  c.restore();
  if (t < n(3) || t >= n(10) && t < n(17)) { const [lx, ly] = [t < n(12) ? 920 : 990, t < n(12) ? 100 : 420]; escuridao({ x: v.x, y: v.y, z: v.z }, [[900, -200, 260], [990, 350, 300]], 0.0); c.fillStyle = 'rgba(8,10,30,0.28)'; c.fillRect(0, 0, 1080, 1920); }
  if (escuro && t >= n(22)) { c.fillStyle = 'rgba(8,10,30,0.3)'; c.fillRect(0, 0, 1080, 1920); const [x, y] = naTela(v, 2240, 1120); const g = c.createRadialGradient(x, y, 10, x, y, 420 * v.z); g.addColorStop(0, 'rgba(255,190,110,0.28)'); g.addColorStop(1, 'rgba(255,190,110,0)'); c.save(); c.globalCompositeOperation = 'lighter'; c.fillStyle = g; c.fillRect(0, 0, 1080, 1920); c.restore(); }
  neve(t, temp ? 1 : 0.22, temp ? 2.6 : 0.4); vinheta(0.5); telas(t, v);
}
function folhinha(x, y, num, rot) { ret(x - 150, y - 140, 300, 280, 30, CREME, 10); ret(x - 150, y - 140, 300, 80, 26, '#e0412b', 10); txt(rot, x, y - 98, 46); txt(String(num), x, y + 46, 150, ESC, 0); }
function telas(t, v) {
  if (t < n(3)) { G.pilula(c, 1080, 1920, ['UMA HISTÓRIA REAL', 'PERU'], 1, 0, 0.133); titulo([['CORTARAM'], ['A CORDA', '#ff5a4a']], seg(t, 0.15, 0.4), 92, 390); }
  else if (t < n(4)) { G.pilula(c, 1080, 1920, ['PERU', '1985'], seg(t, n(3), n(3) + 0.3), 0, 0.133); titulo([['SIULA GRANDE', C.destaque]], seg(t, n(3) + 0.3, n(3) + 0.6), 100, 390); }
  else if (t < n(5)) { G.rotulo(c, 1080, 1920, 'JOE', naTela(v, 400, -2420), [760, 620], seg(t, n(4), n(4) + 0.4)); G.rotulo(c, 1080, 1920, 'SIMON', naTela(v, 250, -2490), [260, 560], seg(t, pal('simon', 4) - 0.2, pal('simon', 4) + 0.2)); titulo([['MAIS DE 6.000 M']], seg(t, pal('seis', 4) - 0.3, pal('seis', 4)), 86); }
  else if (t < n(6)) titulo([['PERNA QUEBRADA', '#ff5a4a']], seg(t, pal('quebrou', 5) - 0.2, pal('quebrou', 5) + 0.1), 88);
  else if (t < n(7)) titulo([['SEM SAÍDA?', C.destaque]], seg(t, n(6), n(6) + 0.25), 104);
  else if (t < n(8)) titulo([['ELE FICOU', '#7be09a']], seg(t, n(7), n(7) + 0.25), 104);
  else if (t < n(9)) titulo([['UM TRECHO'], ['DE CADA VEZ', C.destaque]], seg(t, n(8), n(8) + 0.25), 76);
  else if (t < n(10)) titulo([['TEMPESTADE', '#bfe0ff']], seg(t, n(9), n(9) + 0.25), 110);
  else if (t < n(12)) titulo([['ESCURO', C.destaque]], seg(t, n(10), n(10) + 0.25), 120);
  else if (t < n(14)) titulo([['PENDURADO', '#ff7a5a']], seg(t, n(12), n(12) + 0.25), 110);
  else if (t < n(16)) titulo([['SEM SAÍDA', '#ff5a4a']], seg(t, n(14), n(14) + 0.25), 104);
  else if (t < n(17)) titulo([['A CORDA', '#ffcf3a'], ['CORTADA']], seg(t, pal('cortou', 16), pal('cortou', 16) + 0.2), 90);
  else if (t < n(18)) titulo([['NO DIA SEGUINTE']], seg(t, n(17), n(17) + 0.25), 84);
  else if (t < n(20)) titulo([['ELE ESTAVA', ''], ['VIVO', '#7be09a']], seg(t, n(18) + 0.6, n(18) + 0.9), 96);
  else if (t < n(22)) { folhinha(505, 520, 1 + Math.floor(seg(t, n(21), fim(21)) * 2.99), 'DIA'); }
  else if (t < n(24)) titulo([['O ACAMPAMENTO', C.destaque]], seg(t, n(22), n(22) + 0.25), 90);
  else if (t < n(25)) titulo([['ERA O CERTO', '#7be09a']], seg(t, pal('certo', 24) - 0.3, pal('certo', 24)), 100);
  else { c.fillStyle = `rgba(6,10,26,${0.6 * seg(t, n(25), n(25) + 0.4)})`; c.fillRect(0, 0, 1080, 1920); c.globalAlpha = seg(t, n(25), n(25) + 0.3); txt('SEGUE O PERFIL', 505, 640, 92); txt('PRA NÃO PERDER', 505, 760, 80); txt('O PRÓXIMO', 505, 880, 110, C.destaque); c.globalAlpha = 1; }
}
await iniciar({ corda: '#ffcf3a', fenda: C.destaque, quebrou: '#ff5a4a', morrer: '#ff5a4a', cortou: '#ff5a4a', escuro: C.destaque, penhasco: C.destaque, morrido: '#ff5a4a', saliência: C.destaque, amigo: C.destaque, certo: '#7be09a' }, () => [[0, cena]]);

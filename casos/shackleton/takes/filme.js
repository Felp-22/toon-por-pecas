/* Shackleton e o Endurance, 1914-1916. Um mar só, de oeste para leste: Geórgia do Sul, banquisa, ilha Elefante; a câmera viaja. */
import { G, C, c, S, DUR, ini, fim, pal, cl, lerp, ease, seg, J, ESC, CREME, pinta, poli, ret, circ, elip, linha, membro, com, txt, titulo, iniciar } from '../../cena2d.js';
import { camera, aplicar, naTela, mineiro, poeira, vinheta } from '../../mundo.js';

const n = k => ini(k);
const sem = i => { const x = Math.sin(i * 37.9 + 3.1) * 43758.5453; return x - Math.floor(x); };
/* x: 0 Geórgia do Sul (porto); 2600 navio preso; 3500 acampamento; 6000 ilha Elefante; -2200 lado "errado" da Geórgia e estação de baleeiros. y=0 é o nível do mar */
const GEO = -900, NAVIO = 2600, CAMPO = 3700, ELEF = 6000;
const CAM = () => camera([
  [0, NAVIO, -200, 0.95], [n(3) , NAVIO, -450, 0.6, 1.8], [n(4), 200, -250, 0.95, 0.7], [n(5), 450, -260, 1.0], [n(6), 200, -200, 0.8], [n(7), NAVIO - 100, -250, 0.85, 2.2], [n(8), NAVIO, -220, 1.1], [n(9), NAVIO, -200, 0.95], [n(10), NAVIO + 60, -200, 1.15],
  [n(11), NAVIO + 250, -200, 0.85], [n(12), NAVIO, -60, 1.0], [n(13), CAMPO, -170, 1.0, 1.6], [n(14), CAMPO, -150, 1.2], [n(15), CAMPO, -160, 0.95], [n(16), ELEF - 200, -260, 0.75, 2.4], [n(17), 4600, -200, 0.9, 1.8], [n(18), 2000, -200, 0.75, 2.4], [n(18) + 2.4, -100, -250, 0.8, 2],
  [n(19), GEO, -380, 0.8, 1.6], [n(20), GEO - 500, -520, 0.7, 1.6], [n(20) + 3, GEO - 1300, -330, 0.95, 3], [n(21), ELEF - 420, -230, 0.62, 0.05], [n(22), ELEF + 150, -250, 0.85], [n(23), ELEF, -220, 1.2], [n(24), ELEF + 200, -300, 0.85], [n(25), ELEF + 200, -500, 0.65, 2],
]);
let cam;
const H = { cabeca: 'gorro', gorro: '#5a4a3a', barba: true };
const CAMISAS = ['#6b4a33', '#44546a', '#5f6b45', '#7a3f34', '#3c4a5c'];
const homem = (x, y, s, i, t, o = {}) => mineiro(x, y, s, i, t, { ...H, camisa: CAMISAS[i % 5], ...o });
function ceuPolar(v, t, noite, temp) {
  const g = c.createLinearGradient(0, 0, 0, 1920); const [a, b] = temp ? ['#202942', '#667089'] : noite ? ['#0b1334', '#3b4a78'] : ['#5b8fc0', '#f3dcc0']; g.addColorStop(0, a); g.addColorStop(1, b); c.fillStyle = g; c.fillRect(0, 0, 1080, 1920);
  if (noite) { for (let i = 0; i < 90; i++) circ(sem(i) * 1080, sem(i + 5) * 900, 1.5 + sem(i + 2) * 2, 'rgba(255,255,255,0.8)', 0); for (let k = 0; k < 2; k++) { c.beginPath(); for (let x = 0; x <= 1080; x += 40) { const y = 380 + k * 90 + Math.sin(x * 0.006 + t * 0.6 + k) * 70; x ? c.lineTo(x, y) : c.moveTo(x, y); } c.strokeStyle = 'rgba(120,230,170,0.16)'; c.lineWidth = 90; c.stroke(); } }
  const [, hor] = naTela(v, 0, 0);
  for (const [k, alt, cor] of [[0.06, 300, noite || temp ? '#38466e' : '#a9c3da'], [0.16, 190, noite || temp ? '#465680' : '#c6d9e8']]) { c.beginPath(); c.moveTo(-50, hor + 10); for (let i = -1; i <= 8; i++) { const x = i * 190 - ((v.x * k) % 190), id = i + Math.floor(v.x * k / 190); c.lineTo(x, hor - 30 - sem(id + k * 100) * alt); c.lineTo(x + 95, hor - 10); } c.lineTo(1150, hor + 10); c.closePath(); c.fillStyle = cor; c.fill(); }
}
function mar(t, x0, x1, bravo) { const p = []; for (let x = x0; x <= x1; x += 60) p.push([x, Math.sin(x * 0.011 + t * 2.2) * (10 + bravo * 50) + Math.sin(x * 0.027 - t * 3) * bravo * 24]); c.beginPath(); p.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); c.lineTo(x1, 1600); c.lineTo(x0, 1600); c.closePath(); const g = c.createLinearGradient(0, 0, 0, 900); g.addColorStop(0, bravo > 0.3 ? '#2c5a72' : '#2f7f98'); g.addColorStop(1, '#0d2c40'); c.fillStyle = g; c.fill(); linha(p, '#e4f6fb', 8); }
function gelo(x0, x1, y = 0) { const p = [[x0, y + 90], [x0 + 40, y - 6]]; for (let x = x0 + 130; x < x1 - 60; x += 110) p.push([x, y - 14 - sem(x) * 26]); p.push([x1 - 30, y - 8], [x1, y + 90], [x1 - 80, y + 200], [x0 + 90, y + 190]); poli(p, '#eef6fb', 10); poli([[x0 + 90, y + 190], [x1 - 80, y + 200], [x1 - 220, y + 260], [x0 + 260, y + 250]], 'rgba(160,205,228,0.8)', 0); }
function bloco(x, y, w, h) { poli([[x, y], [x + w * 0.2, y - h], [x + w * 0.45, y - h * 0.6], [x + w * 0.7, y - h * 1.1], [x + w, y]], '#dcebf5', 9); poli([[x + w * 0.45, y - h * 0.6], [x + w * 0.7, y - h * 1.1], [x + w * 0.7, y]], 'rgba(120,170,205,0.35)', 0); }
function navio(x, y, rot, s = 1) { com(x, y, s, rot, () => { for (const [mx, h] of [[-170, 500], [20, 580], [190, 440]]) { linha([[mx, -80], [mx, -h]], ESC, 22); linha([[mx, -80], [mx, -h]], '#8a6440', 11); linha([[mx - 80, -h + 90], [mx + 80, -h + 90]], '#8a6440', 9); linha([[mx - 100, -h + 210], [mx + 100, -h + 210]], '#8a6440', 9); poli([[mx - 76, -h + 98], [mx + 76, -h + 98], [mx + 94, -h + 204], [mx - 94, -h + 204]], '#e9dfc4', 6); linha([[mx, -h], [mx - 190, -90]], 'rgba(20,15,10,0.6)', 4); linha([[mx, -h], [mx + 190, -90]], 'rgba(20,15,10,0.6)', 4); } poli([[-300, -90], [290, -90], [380, -140], [300, 40], [-240, 40]], '#2b2624', 11); linha([[-290, -62], [330, -66]], '#e9dfc4', 12); ret(-200, -150, 150, 62, 8, '#8a6440', 7); txt('ENDURANCE', 40, -20, 40, '#e9dfc4', 0); }); }
function yelcho(x, y, s, nome = true) { com(x, y, s, 0, () => { linha([[-160, -90], [-160, -330]], '#3a2a1f', 16); linha([[190, -90], [190, -300]], '#3a2a1f', 16); ret(-40, -290, 80, 210, 8, '#2b2624', 9); ret(-40, -290, 80, 44, 4, '#c73a2e', 7); for (let i = 0; i < 4; i++) circ(i * 34, -340 - i * 30, 30 + i * 9, 'rgba(230,235,240,0.75)', 0); ret(-130, -160, 250, 76, 10, '#e9dfc4', 9); poli([[-300, -90], [320, -90], [270, 40], [-250, 40]], '#7a2f2a', 11); linha([[-288, -60], [308, -60]], '#e9dfc4', 12); if (nome) txt('YELCHO', 0, -18, 56, '#e9dfc4', 0); }); }
function bote(x, y, s, t, gente, o = {}) { com(x, y, s, Math.sin(t * 2 + x) * (o.bravo ? 0.16 : 0.04), () => { for (let i = 0; i < gente; i++) homem(-105 + i * (210 / Math.max(1, gente - 1)), 6, 0.32, i + 3, t, { sentado: true }); if (o.vela) { linha([[0, -20], [0, -250]], '#6b4a33', 11); poli([[8, -244], [120, -90], [8, -80]], '#e9dfc4', 7); } poli([[-170, -40], [180, -40], [130, 34], [-130, 34]], '#8a5a3c', 10); linha([[-164, -18], [170, -18]], '#e9dfc4', 8); }); }
function pinguim(x, y, s, t, i) { com(x, y, s, Math.sin(t * 6 + i) * 0.08, () => { elip(0, -60, 36, 60, '#1c2230', 7); elip(6, -52, 22, 44, '#fff', 0); circ(0, -128, 28, '#1c2230', 7); circ(10, -134, 6, '#fff', 0); poli([[24, -126], [58, -118], [24, -112]], '#ff9a2e', 5); }); }
function foca(x, y, s) { com(x, y, s, 0, () => { elip(0, -38, 110, 42, '#8b8f99', 8); circ(100, -70, 34, '#8b8f99', 8); circ(112, -78, 6, ESC, 0); poli([[-100, -40], [-160, -76], [-150, -6]], '#8b8f99', 7); }); }
function barraca(x, y, s) { poli([[x - 110 * s, y], [x - 30 * s, y - 120 * s], [x + 40 * s, y - 120 * s], [x + 120 * s, y]], '#b98a58', 9); poli([[x - 20 * s, y], [x + 4 * s, y - 66 * s], [x + 30 * s, y]], '#3a2a1f', 6); }
function terra(x, w, h, id) { const p = [[x, 60]]; for (let i = 0; i <= 8; i++) p.push([x + w * i / 8, -h * (i === 0 || i === 8 ? 0.08 : 0.35 + 0.65 * sem(i + id))]); p.push([x + w, 60], [x + w + 90, 300], [x - 90, 300]); poli(p, '#5c6472', 12); for (let i = 1; i < 8; i++) { const [px, py] = p[i + 1]; poli([[px - 70, py + 80], [px, py], [px + 70, py + 80], [px + 24, py + 60], [px - 10, py + 96]], '#eef6fb', 0); } poli([[x - 60, 40], [x + w + 60, 40], [x + w + 20, 120], [x - 20, 120]], '#4a505c', 8); }
function altura(x) { const x0 = GEO - 1700, w = 1900, i = cl((x - x0) / w) * 8, a = Math.min(7, Math.floor(i)), f = i - a; const y = k => -620 * (k === 0 || k === 8 ? 0.08 : 0.35 + 0.65 * sem(k + 3)); return lerp(y(a), y(a + 1), f); }
function praia(x0, x1) { poli([[x0, 44], [x0 + 80, -8], [x1 - 80, -8], [x1, 44], [x1 + 90, 460], [x0 - 90, 460]], '#7c828e', 11); poli([[x0 + 60, -2], [x1 - 60, -2], [x1 - 20, 22], [x0 + 20, 22]], '#eef6fb', 0); for (let i = 0; i < 40; i++) elip(x0 + 40 + sem(i + 9) * (x1 - x0 - 80), 70 + sem(i + 31) * 300, 14 + sem(i) * 22, 10, 'rgba(0,0,0,0.18)', 0); }
function casas(x) { for (let i = 0; i < 4; i++) { const px = x + i * 130; ret(px - 52, -90, 104, 90, 6, '#8a3f34', 8); poli([[px - 70, -84], [px, -150], [px + 70, -84]], '#3a2a2a', 8); ret(px - 16, -52, 32, 34, 4, '#ffd98a', 6); } ret(x + 540, -200, 34, 200, 6, '#4a505c', 8); }
function neve(t, forca) { c.fillStyle = 'rgba(255,255,255,0.85)'; for (let i = 0; i < 240 * forca; i++) { const x = ((sem(i) * 1300 + t * (120 + sem(i + 4) * 200)) % 1300) - 100, y = (sem(i + 8) * 1920 + t * (90 + sem(i + 3) * 130)) % 1920; c.beginPath(); c.arc(x, y, 2 + sem(i + 6) * 4, 0, 7); c.fill(); } }

const chegada = () => n(16) + (fim(16) - n(16)) * 0.55;
const frota = t => lerp(CAMPO + 1500, ELEF - 60, seg(t, pal('remaram', 15) - 0.4, chegada()));
function cena(u, k, t) {
  cam = cam || CAM(); let v = cam(t);
  const xBote = q => lerp(ELEF - 300, 150, seg(q, n(17), fim(18)));
  if (t >= n(17) && t < n(19)) { const e = seg(t, n(17), n(17) + 1); v = { x: lerp(v.x, xBote(t), e), y: lerp(v.y, -170, e), z: lerp(v.z, 1.05, e) }; }
  { const t0 = pal('remaram', 15) - 0.4; if (t >= t0 && t < n(17)) { const e = seg(t, t0, t0 + 1.2); const cx = lerp(frota(t) - 250, ELEF, seg(t, n(16) - 0.6, chegada())); v = { x: lerp(v.x, cx, e), y: lerp(v.y, -170, e), z: lerp(v.z, 0.75, e) }; } }
  const noite = (t >= n(8) && t < n(10)) || (t >= n(13) && t < n(14)); const temp = t >= n(17) && t < n(19);
  let tremor = 0; if (t >= n(9) && t < n(10)) tremor = 5 * (Math.sin(t * 3) > 0.6 ? 1 : 0.2);
  ceuPolar(v, t, noite, temp);
  c.save(); aplicar(v, tremor, t);
  terra(GEO - 1700, 1900, 620, 3); casas(GEO - 1900); terra(-150, 500, 330, 11); terra(ELEF + 120, 1100, 520, 21);
  mar(t, -3400, 7600, temp ? 1 : 0);
  praia(GEO - 2100, GEO + 130); praia(ELEF + 90, ELEF + 1350); casas(GEO - 1900);
  /* cais da Geórgia do Sul */
  if (t < n(8)) ret(260, -40, 260, 50, 6, '#8a6440', 8); if (t < n(8)) for (let i = 0; i < 4; i++) linha([[290 + i * 66, 10], [290 + i * 66, 120]], '#6b4a33', 18);
  /* navio: porto, travessia, preso, esmagado e afundando */
  let nx = null, ny = 0, rot = 0;
  if (t < n(2)) nx = NAVIO; else if (t < n(3)) { nx = NAVIO; const d = seg(t, n(2), fim(2) + 0.3); rot = d * 0.75; ny = d * 560; } else if (t < n(4)) nx = null; else if (t < n(7)) nx = lerp(620, 900, seg(t, n(6), fim(6))); else if (t < n(8)) nx = lerp(900, NAVIO, seg(t, n(7), n(7) + 2.6)); else if (t < n(12)) { nx = NAVIO; rot = t >= n(10) ? seg(t, n(10), fim(11)) * 0.22 : 0; } else if (t < n(13)) { nx = NAVIO; const d = seg(t, pal('afundou', 12) - 0.6, fim(12) + 0.6); rot = 0.22 + d * 0.55; ny = d * 560; }
  if (nx !== null) { navio(nx, ny - (t >= n(7) || t < n(4) ? 30 : 0), rot + (t >= n(4) && t < n(7) ? Math.sin(t * 2) * 0.03 : 0), 0.9); }
  /* banquisa em volta do navio, fechando */
  if (t < n(4) || t >= n(7) && t < n(13)) { const f = t < n(4) || t >= n(7) + 2.6 ? 1 : seg(t, n(7) + 1.4, n(7) + 3.4); if (f > 0) { gelo(lerp(NAVIO - 1300, NAVIO - 840, f), lerp(NAVIO - 560, NAVIO - 250, f), 20); gelo(lerp(NAVIO + 600, NAVIO + 260, f), lerp(NAVIO + 1300, NAVIO + 860, f), 20); if (f > 0.9 && !(t >= pal('afundou', 12) && t < n(13)) && !(t >= n(2) && t < n(4))) { bloco(NAVIO - 420, 34, 190, 90 + (t >= n(10) ? 60 : 0)); bloco(NAVIO + 250, 34, 190, 100 + (t >= n(10) ? 70 : 0)); } } }
  if (t < n(4)) for (let i = 0; i < 7; i++) homem(NAVIO - 800 + i * 72, 10, 0.34, i, t, { olhar: 1 });
  if (t >= n(5) && t < n(7)) { homem(440, -40, 0.55, 2, t, { braco: t >= n(6) ? 0 : 0, boca: 'sorri', gorro: '#c73a2e' }); for (let i = 0; i < 4; i++) homem(250 - i * 10 + i * 66, -40, 0.4, i + 5, t); }
  if (t >= n(8) && t < n(10)) for (let i = 0; i < 6; i++) homem(NAVIO - 780 + i * 76, 10, 0.36, i, t, { sentado: true, olhar: 1 });
  if (t >= n(11) && t < n(13)) { const d = seg(t, n(11) + 0.4, fim(11)); for (let i = 0; i < 9; i++) homem(lerp(NAVIO - 300, NAVIO - 780 + i * 60, cl(d * 1.3 - i * 0.03)), 8, 0.34, i, t, { anda: d < 0.95 && t < n(12), olhar: 1 }); for (let i = 0; i < 3; i++) ret(NAVIO - 700 + i * 90, -30, 60, 44, 6, '#8a6440', 6); }
  /* acampamento */
  if (t >= n(12) - 0.5 && t < n(16)) { const ab = 100 * seg(t, n(15) + 0.2, n(15) + 2.2); const lado = x => x < CAMPO + 10 ? x - ab : x + ab; if (ab > 1) { gelo(CAMPO - 800 - ab, CAMPO - ab, 10); gelo(CAMPO + ab, CAMPO + 750 + ab, 10); } else gelo(CAMPO - 800, CAMPO + 750, 10); for (const [dx, s] of [[-420, 1], [-120, 1.2], [260, 1]]) barraca(lado(CAMPO + dx), -4, s); if (t < pal('remaram', 15) + 0.5) for (let i = 0; i < 9; i++) homem(lado(CAMPO - 400 + i * 96), 14, 0.4, i, t, { sentado: t >= n(14) && t < n(15) }); if (t >= n(14) - 0.5 && t < n(15)) { for (let i = 0; i < 4; i++) pinguim(CAMPO + 420 + i * 90, 0, 0.8, t, i); foca(CAMPO - 560, 0, 0.9); const fx = CAMPO + 10; for (let i = 0; i < 4; i++) elip(fx + Math.sin(t * 9 + i) * 8, 20 - i * 16, 22 - i * 4, 30 - i * 5, i % 2 ? '#ff9a2e' : '#ffd34d', 4); } }
  /* três botes até a ilha Elefante */
  if (t >= pal('remaram', 15) - 0.4 && t < n(17)) for (let i = 0; i < 3; i++) bote(frota(t) - i * 250, 0, 0.72, t, t > chegada() + 0.3 ? 0 : 5);
  /* ilha Elefante: os que ficaram */
  if (t >= chegada() + 0.3 && t < n(17)) for (let i = 0; i < 6; i++) homem(ELEF + 130 + i * 70, 20, 0.34, i, t, { anda: false });
  if (t >= chegada() && t < n(17)) for (let i = 0; i < 4; i++) pinguim(ELEF + 320 + i * 90, 40, 0.7, t, i);
  if (t >= n(21) - 1) { ret(ELEF + 250, -46, 240, 46, 10, '#8a5a3c', 9); for (let i = 0; i < 11; i++) homem(ELEF + 140 + i * 58, 44 + (i % 2) * 18, 0.34, i, t, { braco: t >= n(22) + 1 ? 1 : 0, boca: t >= n(22) ? 'sorri' : undefined, sentado: t < n(22) }); }
  /* James Caird */
  if (t >= n(17) && t < n(19)) { bote(xBote(t), -30 + Math.sin(t * 3) * 34, 1.6, t, 6, { vela: true, bravo: true }); }
  /* lado errado e travessia das montanhas */
  if (t >= n(19) && t < n(21)) { if (t < n(20)) { bote(GEO + 260, -6, 0.9, t, 3, { vela: true }); for (let i = 0; i < 3; i++) homem(GEO + 20 - i * 80, 16, 0.45, i, t); } else { const x0 = GEO - 20, x1 = GEO - 1560, q = seg(t, n(20) + 0.4, fim(20)); const trilha = []; for (let i = 0; i <= 24; i++) { const x = lerp(x0, x1, q * i / 24); trilha.push([x, altura(x)]); } linha(trilha, 'rgba(255,154,46,0.85)', 12); for (let j = 0; j < 3; j++) { const x = lerp(x0, x1, cl(q - j * 0.035)); homem(x, altura(x) + 6, 0.42, j, t, { anda: q < 1 }); } } }
  /* resgate */
  if (t >= n(21) && t < n(22)) { const q = cl((t - n(21)) / (fim(21) - n(21))) * 3, i = Math.min(2, Math.floor(q)), f = q - i; gelo(ELEF - 590, ELEF - 330, 16); gelo(ELEF - 350, ELEF - 110, 22); for (const [dx, w, h] of [[-590, 130, 170], [-480, 150, 110], [-350, 120, 150], [-250, 110, 95]]) bloco(ELEF + dx, 26, w, h); yelcho(ELEF - 1150 + Math.sin(cl(f) * Math.PI) * 370, -10 + Math.sin(t * 3) * 6, 0.62, false); for (let j = 0; j <= i; j++) if (j < i || f > 0.5) txt('X', ELEF - 540 + j * 170, -390, 150, '#ff5a4a'); }
  if (t >= n(22) && t < n(23)) yelcho(lerp(ELEF - 700, ELEF - 180, seg(t, n(22), n(22) + 2.2)), -10, 0.7);
  if (t >= n(23)) yelcho(ELEF - 180, -10, 0.7);
  if (t >= n(17) && t < n(19)) { c.save(); c.translate(0, 62); mar(t + 0.7, -3400, 7600, 1); c.restore(); }
  c.restore();
  neve(t, temp ? 1 : t >= n(13) && t < n(14) ? 0.7 : 0.18); vinheta(0.45); telas(t, v);
}
function folhinha(x, y, num, rot) { ret(x - 160, y - 140, 320, 280, 30, CREME, 10); ret(x - 160, y - 140, 320, 80, 26, '#e0412b', 10); txt(rot, x, y - 98, 44); txt(String(num), x, y + 46, String(num).length > 3 ? 100 : 140, ESC, 0); }
function telas(t, v) {
  if (t < n(4)) { G.pilula(c, 1080, 1920, ['UMA HISTÓRIA REAL', 'ANTÁRTIDA'], 1, 0, 0.133); if (t < n(3)) titulo([['28 HOMENS', C.destaque]], seg(t, 0.15, 0.4), 104, 390); if (t > pal('presos', 1) - 0.1 && t < n(2)) titulo([['PRESOS NO GELO']], seg(t, pal('presos', 1), pal('presos', 1) + 0.2), 72, 500); if (t >= n(3)) titulo([['SEM SINAL', '#ff5a4a']], seg(t, n(3), n(3) + 0.25), 110, 390); }
  else if (t < n(5)) { G.pilula(c, 1080, 1920, ['DEZEMBRO', '1914'], seg(t, n(4), n(4) + 0.3), 0, 0.133); titulo([['GEÓRGIA DO SUL', C.destaque]], seg(t, n(4) + 0.3, n(4) + 0.6), 82, 390); }
  else if (t < n(6)) G.cracha(c, 1080, 1920, 'O EXPLORADOR', 'ERNEST SHACKLETON', seg(t, pal('ernest', 5) - 0.3, pal('ernest', 5)), 0.15);
  else if (t < n(7)) titulo([['ATRAVESSAR A PÉ']], seg(t, n(6), n(6) + 0.25), 84);
  else if (t < n(9)) { if (t >= pal('gelo', 7) - 0.3) titulo([['O GELO FECHOU', '#bfe6ff']], seg(t, pal('gelo', 7) - 0.3, pal('gelo', 7)), 90); }
  else if (t < n(10)) folhinha(505, 540, 1 + Math.floor(seg(t, n(9), fim(9)) * 5.99), 'MESES');
  else if (t < n(11)) titulo([['ESMAGADO', '#ff5a4a']], seg(t, n(10), n(10) + 0.25), 120);
  else if (t < n(12)) titulo([['ABANDONAR!', C.destaque]], seg(t, pal('abandonarem', 11) - 0.2, pal('abandonarem', 11) + 0.1), 110);
  else if (t < n(13)) titulo([['AFUNDOU', '#ff5a4a']], seg(t, pal('afundou', 12) - 0.2, pal('afundou', 12) + 0.1), 130);
  else if (t < n(14)) titulo([['SEM NAVIO']], seg(t, n(13), n(13) + 0.25), 104);
  else if (t < n(15)) titulo([['FOCAS E PINGUINS', C.destaque]], seg(t, n(14), n(14) + 0.25), 80);
  else if (t < n(16)) { G.pilula(c, 1080, 1920, ['ABRIL', '1916'], seg(t, n(15), n(15) + 0.3), 0, 0.133); titulo([['3 BOTES', C.destaque]], seg(t, pal('três', 15) - 0.2, pal('três', 15) + 0.1), 120, 390); }
  else if (t < n(17)) titulo([['ILHA ELEFANTE']], seg(t, n(16), n(16) + 0.25), 92);
  else if (t < n(19)) { titulo([['+ DE 1.200 KM', C.destaque]], seg(t, pal('mil', 17) - 0.3, pal('mil', 17)), 100); }
  else if (t < n(20)) titulo([['LADO ERRADO', '#ff5a4a']], seg(t, pal('errado', 19) - 0.4, pal('errado', 19)), 100);
  else if (t < n(21)) { folhinha(505, 520, Math.round(seg(t, n(20) + 0.4, fim(20)) * 36), 'HORAS'); }
  else if (t < n(22)) titulo([['FALHOU 3 VEZES', '#ff5a4a']], seg(t, pal('falhou', 21) - 0.2, pal('falhou', 21) + 0.1), 84);
  else if (t < n(23)) titulo([['NA QUARTA', C.destaque]], seg(t, n(22), n(22) + 0.25), 110);
  else if (t < n(25)) titulo([[t < n(24) ? 'OS 22 VIVOS' : '28 DE 28', '#7be09a']], seg(t, t < n(24) ? n(23) : n(24), (t < n(24) ? n(23) : n(24)) + 0.25), t < n(24) ? 110 : 150, 420);
  else { c.fillStyle = `rgba(6,12,28,${0.6 * seg(t, n(25), n(25) + 0.4)})`; c.fillRect(0, 0, 1080, 1920); c.globalAlpha = seg(t, n(25), n(25) + 0.3); txt('SEGUE O PERFIL', 505, 640, 92); txt('PRA NÃO PERDER', 505, 760, 80); txt('O PRÓXIMO', 505, 880, 110, C.destaque); c.globalAlpha = 1; }
}
await iniciar({ gelo: '#bfe6ff', afundou: '#ff5a4a', ninguém: '#ff5a4a', focas: C.destaque, pinguins: C.destaque, botes: C.destaque, elefante: C.destaque, errado: '#ff5a4a', falhou: '#ff5a4a', vivos: '#7be09a', sobreviveram: '#7be09a', yelcho: C.destaque }, () => [[0, cena]]);

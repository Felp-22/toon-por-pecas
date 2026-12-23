/* Mundo da Juliane: céu alto, copas em camadas, chão da mata, riacho que vira rio, cabana e vila. Desenho próprio. */
import { c, ESC, CREME, cl, lerp, ease, pinta, poli, ret, circ, elip, linha, membro, com, txt } from './cena2d.js';
import { naTela } from './mundo.js';
export const sem = n => { const x = Math.sin(n * 71.3 + 9.7) * 43758.5453; return x - Math.floor(x); };
export const CHAO = 900;
const PELE = '#e8b48c', CAB = '#b9853f';
/* céu + nuvens + mata distante em paralaxe (coordenadas de tela) */
export function ceuSelva(v, t, clima = 'dia') {
  const [a, b] = { dia: ['#5fa3d6', '#f3e6bf'], tarde: ['#3b4d7a', '#f0a868'], tempestade: ['#10152a', '#4a5270'], noite: ['#08102a', '#27406a'], manha: ['#7fb8d8', '#ffe3ae'] }[clima];
  const g = c.createLinearGradient(0, 0, 0, 1920); g.addColorStop(0, a); g.addColorStop(1, b); c.fillStyle = g; c.fillRect(0, 0, 1080, 1920);
  if (clima === 'noite') { for (let i = 0; i < 90; i++) circ(sem(i) * 1080, sem(i + 7) * 900, 1.5 + sem(i + 3) * 2, `rgba(255,255,255,${0.5 + 0.4 * Math.sin(t * 2 + i)})`, 0); circ(830, 420, 70, '#f5f0d8', 0); circ(858, 400, 58, a, 0); }
  const [, hor] = naTela(v, 0, 60);
  for (const [k, sobe, cor] of [[0.12, 300, clima === 'tempestade' || clima === 'noite' ? '#1b2b3c' : '#86b0a0'], [0.28, 190, clima === 'tempestade' || clima === 'noite' ? '#15292c' : '#5d9378'], [0.5, 90, clima === 'tempestade' || clima === 'noite' ? '#10241f' : '#3f7d58']]) {
    const base = hor - sobe + 130 * k; if (base > 2000) continue; c.fillStyle = cor; c.beginPath(); c.moveTo(-50, 2000); const desl = (v.x * k) % 130, id0 = Math.floor(v.x * k / 130);
    for (let i = -1; i <= 10; i++) { const x = i * 130 - desl; c.lineTo(x - 65, base); c.quadraticCurveTo(x, base - 90 - sem(i + id0 + k * 50) * 120, x + 65, base); } c.lineTo(1150, 2000); c.closePath(); c.fill(); }
}
export function nuvens(v, t, cor, n = 10, veloc = 30) { for (let i = 0; i < n; i++) { const x = sem(i) * 3000 - 900 + ((t * veloc) % 400), y = -3100 + sem(i + 20) * 2300; for (const [dx, dy, r] of [[-110, 20, 80], [0, -20, 110], [110, 16, 90], [0, 30, 120]]) elip(x + dx, y + dy, r, r * 0.62, cor, 0); } }
export function folha(x, y, s, rot, cor) { com(x, y, 1, rot, () => { c.beginPath(); c.moveTo(-s, 0); c.quadraticCurveTo(0, -s * 0.55, s, 0); c.quadraticCurveTo(0, s * 0.55, -s, 0); pinta(cor, 5); linha([[-s * 0.8, 0], [s * 0.8, 0]], 'rgba(10,40,20,0.6)', 4); }); }
function copa(x, y, r, cor, t, i) { const o = Math.sin(t * 1.3 + i) * 6; elip(x + o, y, r * 1.25, r * 0.85, cor, 7); elip(x - r * 0.5 + o, y - r * 0.4, r * 0.7, r * 0.5, 'rgba(255,255,230,0.10)', 0); }
/* mata inteira em coordenadas do mundo */
export function mata(v, t, noite = false) {
  const x0 = v.x - 700 / v.z - 300, x1 = v.x + 700 / v.z + 300;
  const g = c.createLinearGradient(0, -100, 0, CHAO); g.addColorStop(0, noite ? '#0d2420' : '#2c6b47'); g.addColorStop(1, noite ? '#091714' : '#173a2a'); c.fillStyle = g; c.fillRect(x0, 80, x1 - x0, CHAO - 80);
  for (let i = Math.floor(x0 / 170); i < x1 / 170; i++) { const x = i * 170 + sem(i) * 90; ret(x - 14, 60, 28, CHAO - 60, 6, noite ? '#14261c' : '#3c5540', 0); linha([[x, 200 + sem(i + 1) * 300], [x + 90 * (sem(i + 2) - 0.5), 420 + sem(i + 3) * 300]], noite ? '#14261c' : '#3c5540', 10); }
  for (let i = Math.floor(x0 / 240); i < x1 / 240; i++) { const x = i * 240 + sem(i + 50) * 150, cor = noite ? '#1d3427' : '#56452f'; poli([[x - 30, 90], [x + 30, 90], [x + 40, CHAO - 40], [x + 100, CHAO], [x - 100, CHAO], [x - 40, CHAO - 40]], cor, 9); linha([[x - 8, 120], [x - 4, CHAO - 80]], 'rgba(255,240,200,0.14)', 9); c.beginPath(); c.moveTo(x + 30, 200); c.quadraticCurveTo(x + 130 + Math.sin(t + i) * 12, 420, x + 60, 620); c.lineWidth = 9; c.strokeStyle = noite ? '#24432c' : '#5c8a45'; c.stroke(); }
  for (let i = Math.floor(x0 / 110); i < x1 / 110; i++) { const x = i * 110 + sem(i + 9) * 60; copa(x, -40 + sem(i + 4) * 120, 110 + sem(i) * 60, noite ? '#143022' : ['#2b6b3d', '#3f8f4e', '#24573a', '#4f9d54'][Math.abs(i) % 4], t, i); if (i % 2) copa(x + 40, -190 + sem(i + 6) * 90, 80 + sem(i + 2) * 50, noite ? '#10261b' : '#347a45', t, i + 3); }
  c.fillStyle = noite ? '#1a140e' : '#4a3a27'; c.fillRect(x0, CHAO, x1 - x0, 2600); linha([[x0, CHAO], [x1, CHAO]], ESC, 12);
  for (let i = Math.floor(x0 / 46); i < x1 / 46; i++) folha(i * 46 + sem(i) * 30, CHAO + 20 + sem(i + 30) * 420, 28 + sem(i + 2) * 34, sem(i + 8) * 3, noite ? '#1b2f20' : ['#3f6b3a', '#5a7a36', '#7a5a2a'][Math.abs(i) % 3]);
}
/* plantas na frente da personagem (primeiro plano) */
export function frente(v, t, noite = false) { const x0 = v.x - 700 / v.z - 200, x1 = v.x + 700 / v.z + 200; for (let i = Math.floor(x0 / 330); i < x1 / 330; i++) { const x = i * 330 + sem(i + 77) * 200; for (let k = 0; k < 4; k++) folha(x + (k - 1.5) * 46, CHAO + 390 + k % 2 * 30, 110 + sem(i + k) * 50, -1.57 + (k - 1.5) * 0.45 + Math.sin(t * 1.5 + i + k) * 0.05, noite ? '#0e1f15' : ['#2f7a44', '#24603a'][k % 2]); } }
/* riacho que começa em x=900, engrossa e vira rio depois de x=3000 */
export function riacho(v, t, noite = false) {
  const x0 = Math.max(900, v.x - 700 / v.z - 100), x1 = v.x + 700 / v.z + 100; if (x1 < 900) return;
  const alto = x => CHAO + 100 + Math.sin(x * 0.012) * 8, fundo = x => alto(x) + 4 + (70 + cl((x - 900) / 700) * 90 + cl((x - 2800) / 1600) * 170) * cl((x - 900) / 260);
  c.fillStyle = noite ? '#1f3a26' : '#4f8a3f'; c.fillRect(v.x - 800 / v.z - 300, CHAO, 1600 / v.z + 600, 30); linha([[v.x - 800 / v.z - 300, CHAO], [v.x + 800 / v.z + 300, CHAO]], ESC, 10);
  const p = []; for (let x = x0; x <= x1 + 80; x += 80) p.push([x, alto(x) + Math.sin(x * 0.03 - t * 4) * 5]); const q = [...p].reverse().map(([x]) => [x, fundo(x)]);
  poli([...p, ...q], noite ? '#14455a' : '#35a0ab', 9); linha(p, noite ? '#7fc0d0' : '#cdf3ee', 7);
  for (let i = 0; i < 26; i++) { const x = x0 + ((sem(i) * (x1 - x0) + t * 190) % (x1 - x0 || 1)), y = lerp(alto(x) + 16, fundo(x) - 10, sem(i + 5)); if (x > 960) linha([[x, y], [x + 40 + sem(i + 2) * 40, y]], noite ? 'rgba(170,215,230,0.5)' : 'rgba(225,250,248,0.65)', 6); }
}
/* barco amarrado: estaca na margem, corda e canoa na água */
export function barcoAmarrado(x, t) { const y = CHAO + 150 + Math.sin(t * 2) * 5; ret(x - 250, CHAO - 80, 26, 130, 8, '#6b4a33', 8); c.beginPath(); c.moveTo(x - 237, CHAO - 66); c.quadraticCurveTo(x - 200, CHAO + 90, x - 150, y - 34); c.lineWidth = 12; c.strokeStyle = ESC; c.stroke(); c.lineWidth = 6; c.strokeStyle = '#e8c56a'; c.stroke();
  com(x, y, 1, 0, () => { c.beginPath(); c.moveTo(-190, -46); c.quadraticCurveTo(0, 90, 190, -46); c.quadraticCurveTo(0, -4, -190, -46); c.closePath(); pinta('#b4703a', 11); linha([[-160, -34], [160, -34]], '#f2d9a0', 10); for (const ox of [-70, 50]) ret(ox, -44, 46, 16, 5, '#8a5a3c', 6); }); }
export function cabana(x, y, s) { com(x, y, s, 0, () => { for (const ox of [-190, 190]) ret(ox - 14, -250, 28, 250, 6, '#6b4a33', 8); ret(-220, -46, 440, 46, 8, '#8a6a44', 8); poli([[-285, -240], [0, -450], [285, -240]], '#b98a48', 10); for (let i = -5; i <= 5; i++) linha([[i * 46, -250], [i * 20, -400]], '#8a6330', 7); }); }
export function vila(x, y) { for (let i = 0; i < 3; i++) { const px = x + i * 230; ret(px - 80, y - 150, 160, 150, 8, '#b98a58', 9); poli([[px - 110, y - 140], [px, y - 250], [px + 110, y - 140]], '#8a4f30', 9); ret(px - 24, y - 80, 48, 80, 6, '#ffd98a', 6); } }
/* raios de luz entre as copas (tela) */
export function raios(t, a = 0.13) { c.save(); c.globalCompositeOperation = 'lighter'; for (let i = 0; i < 5; i++) { const x = 90 + i * 240 + Math.sin(t * 0.4 + i * 2) * 40; const g = c.createLinearGradient(x, 0, x - 260, 1500); g.addColorStop(0, `rgba(255,240,180,${a * (0.7 + 0.3 * Math.sin(t * 0.9 + i))})`); g.addColorStop(1, 'rgba(255,240,180,0)'); c.fillStyle = g; c.beginPath(); c.moveTo(x, 0); c.lineTo(x + 90, 0); c.lineTo(x - 180, 1600); c.lineTo(x - 420, 1600); c.fill(); } c.restore(); }
export function vagalumes(t, n = 34) { c.save(); c.globalCompositeOperation = 'lighter'; for (let i = 0; i < n; i++) { const x = sem(i) * 1080 + Math.sin(t * 0.8 + i) * 60, y = 450 + sem(i + 3) * 900 + Math.cos(t * 0.6 + i * 2) * 50, a = 0.4 + 0.6 * Math.max(0, Math.sin(t * 2.4 + i * 1.7)); const g = c.createRadialGradient(x, y, 0, x, y, 26); g.addColorStop(0, `rgba(220,255,140,${a})`); g.addColorStop(1, 'rgba(220,255,140,0)'); c.fillStyle = g; c.fillRect(x - 26, y - 26, 52, 52); } c.restore(); }
export function chuva(t, a = 0.5) { c.strokeStyle = `rgba(210,230,255,${a})`; c.lineWidth = 4; for (let i = 0; i < 150; i++) { const x = (sem(i) * 1300 - t * 180) % 1200, y = (sem(i + 8) * 1920 + t * (1300 + sem(i) * 500)) % 1920; const xx = x < -60 ? x + 1200 : x; c.beginPath(); c.moveTo(xx, y); c.lineTo(xx - 14, y + 46); c.stroke(); } }
/* Juliane animada: origem nos pés. o: anda (0/1), oculos, ferida, braco, boca, olhar, fechado, cima, adulta, rot, duas, dentro (corta na água) */
export function juliane(x, y, s, t, o = {}) {
  const resp = Math.sin(t * 2.4) * 3, passo = o.anda ? Math.sin(t * 8) : 0, pisca = ((t + 1.3) % 3.6) < 0.13;
  com(x, y, s, o.rot || 0, () => {
    if (!o.rot) elip(0, 4, 100, 18, 'rgba(0,0,0,0.3)', 0);
    const sapato = o.adulta ? '#4a3527' : CREME;
    membro([[-28, -140], [-34 - passo * 46, -14 - Math.max(0, passo) * 26]], PELE, 34); membro([[28, -140], [34 + passo * 46, -14 - Math.max(0, -passo) * 26]], PELE, 34);
    ret(-68 - passo * 46, -24 - Math.max(0, passo) * 26, 62, 24, 10, sapato, 6); ret(8 + passo * 46, -24 - Math.max(0, -passo) * 26, 62, 24, 10, o.duas ? sapato : PELE, 6);
    c.save(); c.translate(0, resp + Math.abs(passo) * -6);
    c.beginPath(); c.moveTo(-90, -330); c.quadraticCurveTo(-124 + passo * 8, -470, 0, -478); c.quadraticCurveTo(124 + passo * 8, -470, 92, -300); c.closePath(); pinta(CAB, 7);
    poli([[-56, -300], [56, -300], [96 + passo * 10, -120], [-96 + passo * 10, -120]], o.roupa || '#f4ead2', 8);
    const b = o.braco || 0; membro([[-52, -280], [-104 - passo * 20, -180 - b * 150]], PELE, 28); membro([[52, -280], [104 + b * 40 - passo * 20, -180 - b * 190]], PELE, 28);
    if (o.ferida) linha([[68, -254], [92, -222]], '#b6372e', 9);
    circ(0, -376, 80, PELE, 8); c.beginPath(); c.arc(0, -386, 83, Math.PI * 1.02, Math.PI * 1.98); c.quadraticCurveTo(10, -416, -82, -376); c.closePath(); pinta(CAB, 7);
    const ol = o.olhar ?? Math.sin(t * 0.8) * 0.8;
    for (const ox of [-28, 28]) { if (o.fechado || pisca || (o.ferida && ox > 0)) linha([[ox - 16, -372], [ox, -364], [ox + 16, -372]], ESC, 7); else { circ(ox, -370, 17, '#fff', 5); circ(ox + ol * 8, -370 + (o.cima ? -7 : 0), 9, ESC, 0); circ(ox + ol * 8 + 3, -374, 3, '#fff', 0); } }
    if (o.oculos) { for (const ox of [-30, 30]) circ(ox, -370, 26, null, 7); linha([[-6, -374], [6, -374]], ESC, 7); }
    if (o.boca === 'aberta') elip(0, -324, 14, 18, '#3a1414', 6); else if (o.boca === 'sorri') { c.beginPath(); c.arc(0, -342, 28, 0.2 * Math.PI, 0.8 * Math.PI); c.lineWidth = 8; c.strokeStyle = ESC; c.stroke(); } else linha([[-16, -324], [18, -324]], ESC, 7);
    c.restore();
  });
}

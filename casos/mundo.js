/* Mundo contínuo em corte lateral: câmera que viaja, escuridão com lâmpadas, rocha em camadas e bonecos que respiram. */
import { c, ESC, CREME, cl, lerp, ease, pinta, poli, ret, circ, elip, linha, membro, com, txt } from './cena2d.js';
export const PELE = ['#b9774d', '#a9643c', '#c98a5e', '#96583a'];
const sem = n => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
/* ---------- câmera: quadros-chave [t, x, y, zoom]; cada um assume com transição suave ---------- */
export function camera(chaves, dur = 1.1) {
  return t => { let i = 0; while (i < chaves.length - 1 && t >= chaves[i + 1][0]) i++;
    const [a, x, y, z] = chaves[i]; const de = i ? chaves[i - 1] : chaves[0]; const u = i ? ease((t - a) / (chaves[i][4] ?? dur)) : 1;
    const deriva = 1 + 0.025 * cl((t - a) / 6);   // nunca fica totalmente parada
    return { x: lerp(de[1], x, u), y: lerp(de[2], y, u), z: lerp(de[3], z, u) * deriva }; };
}
export function aplicar(cam, tremor = 0, t = 0) { c.translate(505 + Math.sin(t * 61) * tremor, 960 + Math.cos(t * 53) * tremor); c.scale(cam.z, cam.z); c.translate(-cam.x, -cam.y); }
export const naTela = (cam, x, y) => [505 + (x - cam.x) * cam.z, 960 + (y - cam.y) * cam.z];
/* ---------- céu, montanhas em profundidade e rocha ---------- */
export function ceu(cam, noite = 0) {
  const g = c.createLinearGradient(0, 0, 0, 1920); g.addColorStop(0, noite ? '#141c3a' : '#7fb4cf'); g.addColorStop(0.6, noite ? '#4a3a5c' : '#f0d9a8'); g.addColorStop(1, noite ? '#6b4350' : '#f6c98a'); c.fillStyle = g; c.fillRect(0, 0, 1080, 1920);
  const [, hor] = naTela(cam, 0, 0);
  if (hor < -200) return;
  c.save(); if (noite) for (let i = 0; i < 70; i++) circ(sem(i) * 1080, sem(i + 9) * Math.max(100, hor - 250), 1.5 + sem(i + 3) * 2.5, 'rgba(255,255,255,0.8)', 0);
  else { const sx = 860 - cam.x * 0.03; const sg = c.createRadialGradient(sx, hor - 520, 20, sx, hor - 520, 420); sg.addColorStop(0, 'rgba(255,244,200,0.95)'); sg.addColorStop(1, 'rgba(255,244,200,0)'); c.fillStyle = sg; c.fillRect(0, 0, 1080, 1920); circ(sx, hor - 520, 62, '#fff2c4', 0); }
  for (const [k, alt, cor] of [[0.15, 330, noite ? '#2c2a4a' : '#b59a8e'], [0.35, 230, noite ? '#32263a' : '#b07d5c'], [0.65, 120, noite ? '#3a2a2e' : '#a5663f']]) {
    c.beginPath(); c.moveTo(-50, hor + 40); for (let i = 0; i <= 12; i++) { const x = -50 + i * 100 - ((cam.x - 505) * k) % 100; const n = Math.floor((x + (cam.x - 505) * k) / 100); c.lineTo(x, hor - alt * (0.45 + 0.55 * sem(n + k * 100))); } c.lineTo(1150, hor + 40); c.closePath(); c.fillStyle = cor; c.fill(); }
  c.restore();
}
/* rocha do subsolo, desenhada em coordenadas do mundo (chamar depois de aplicar a câmera) */
export function rocha(fundo = 3600) {
  const cores = ['#b98a55', '#a5744a', '#8f6340', '#7d5638', '#6b4a35', '#5a4033', '#4d3830', '#43322d', '#3a2c2a'];
  cores.forEach((cor, i) => { const y = i * 400; c.beginPath(); c.moveTo(-900, y + (i ? 40 : 0)); for (let x = -900; x <= 2000; x += 100) c.lineTo(x, y + (i ? Math.sin(x * 0.006 + i * 2) * 42 + sem(x * 0.01 + i) * 30 : 0)); c.lineTo(2000, fundo); c.lineTo(-900, fundo); c.closePath(); pinta(cor, i ? 0 : 12); });
  for (let i = 0; i < 420; i++) { const x = sem(i) * 2400 - 700, y = 70 + sem(i + 1000) * (fundo - 120), r = 6 + sem(i + 7) * 22; elip(x, y, r * 1.5, r, sem(i + 2) > 0.5 ? 'rgba(0,0,0,0.16)' : 'rgba(255,230,190,0.10)', 0, sem(i + 3)); }
  for (let i = 0; i < 26; i++) { const x = sem(i + 40) * 2000 - 450, y = 300 + sem(i + 80) * (fundo - 500); linha([[x, y], [x + 70, y + 40 * (sem(i) - 0.5)], [x + 130, y + 90 * (sem(i + 5) - 0.5)]], 'rgba(20,12,10,0.35)', 6); }
}
/* cavidade escavada: contorno irregular + parede interna */
export function cavidade(x, y, w, h, cor = '#2b211f') {
  const p = []; const n = 10; for (let i = 0; i <= n; i++) p.push([x + w * i / n, y + sem(i + x) * 30 - 12]); for (let i = 1; i <= 4; i++) p.push([x + w + sem(i + y) * 30 - 8, y + h * i / 4]); for (let i = n - 1; i >= 0; i--) p.push([x + w * i / n, y + h - (i % n ? sem(i + y + 4) * 14 : 0)]); for (let i = 3; i >= 1; i--) p.push([x - sem(i + x + 7) * 30 + 8, y + h * i / 4]);
  poli(p, cor, 16); const g = c.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, 'rgba(0,0,0,0.45)'); g.addColorStop(1, 'rgba(120,80,50,0.25)'); c.fillStyle = g; c.fill();
}
export function viga(x, y, h, w) { for (const ox of [0, w]) { ret(x + ox - 14, y, 28, h, 4, '#7a5534', 7); linha([[x + ox - 4, y + 20], [x + ox - 4, y + h - 20]], 'rgba(255,220,170,0.25)', 5); } ret(x - 26, y - 14, w + 52, 30, 6, '#8a6440', 7); }
/* ---------- gente ---------- */
export function mineiro(x, y, s, i, t, o = {}) {
  const resp = Math.sin(t * 2.2 + i * 1.7) * 3, anda = o.anda ? Math.sin(t * 9 + i) : 0, pisca = ((t * 0.9 + sem(i) * 7) % 4) < 0.12, pele = PELE[i % 4];
  com(x, y, s, o.rot || 0, () => {
    elip(0, 2, 78, 15, 'rgba(0,0,0,0.35)', 0);
    if (o.sentado) { membro([[-20, -60], [-92, -52], [-100, -6]], '#3b4a63', 36); membro([[30, -60], [92, -54], [104, -6]], '#3b4a63', 36); }
    else { membro([[-24, -130], [-30 - anda * 34, -10]], '#3b4a63', 36); membro([[24, -130], [30 + anda * 34, -10]], '#3b4a63', 36); ret(-58 - anda * 34, -16, 52, 22, 8, '#241a15', 5); ret(8 + anda * 34, -16, 52, 22, 8, '#241a15', 5); }
    c.save(); if (o.sentado) c.translate(0, 70); c.translate(0, resp);
    const camisa = o.camisa || ['#d86b2c', '#c65f34', '#b8872c', '#7a8a4a'][i % 4];
    ret(-60, -262, 120, 142, 34, camisa, 8); if (!o.cabeca) linha([[-56, -170], [56, -170]], '#e9eef3', 10); else linha([[0, -255], [0, -126]], 'rgba(0,0,0,0.25)', 7);
    const b = o.braco || 0; membro([[-50, -236], [-92 - b * 8, -160 - b * 130 + anda * 16]], camisa, 28); membro([[50, -236], [92 + b * 8, -160 - b * 130 - anda * 16]], camisa, 28);
    for (const ox of [-1, 1]) circ(ox * (92 + b * 8), -160 - b * 130 + (ox < 0 ? anda : -anda) * 16, 17, pele, 5);
    circ(0, -322, 68, pele, 8); if (o.barba) { c.beginPath(); c.moveTo(-60, -306); c.quadraticCurveTo(0, -214, 60, -306); c.quadraticCurveTo(0, -270, -60, -306); pinta('rgba(40,28,20,0.9)', 0); }
    const ol = o.olhar ?? Math.sin(t * 0.7 + i * 2.3); for (const ox of [-24, 24]) { if (pisca || o.fechado) linha([[ox - 13, -320], [ox + 13, -320]], ESC, 6); else { circ(ox, -320, 14, '#fff', 4); circ(ox + ol * 6, -320 + (o.cima ? -5 : 1), 7, ESC, 0); } }
    if (o.boca === 'aberta') elip(0, -282, 12, 15, '#3a1414', 5); else if (o.boca === 'sorri') { c.beginPath(); c.arc(0, -298, 24, 0.2 * Math.PI, 0.8 * Math.PI); c.lineWidth = 7; c.strokeStyle = ESC; c.stroke(); } else linha([[-14, -282], [15, -282]], o.barba ? '#f0d0b8' : ESC, 6);
    if (o.cabeca === 'gorro') { c.beginPath(); c.arc(0, -344, 72, Math.PI, 0); c.closePath(); pinta(o.gorro || '#c73a2e', 8); ret(-74, -356, 148, 24, 10, o.gorro || '#c73a2e', 7); circ(0, -420, 18, CREME, 6); }
    else if (o.cabeca === 'cabelo') { c.beginPath(); c.arc(0, -330, 71, Math.PI * 1.02, Math.PI * 1.98); c.quadraticCurveTo(0, -366, -70, -322); c.closePath(); pinta(o.cabelo || '#17110d', 7); }
    else { c.beginPath(); c.arc(0, -348, 74, Math.PI, 0); c.closePath(); pinta(o.capacete || '#f2c230', 8); ret(-84, -354, 168, 16, 8, o.capacete || '#f2c230', 7); ret(-22, -408, 44, 32, 9, '#fff6c8', 6); }
    c.restore();
  });
}
export function civil(x, y, s, i, t, o = {}) {
  const pulo = o.pulo ? Math.abs(Math.sin(t * 7 + i * 1.3)) * 60 : 0; const cor = ['#8e3b5a', '#2f6fa8', '#3f8f4e', '#c65f34', '#5a5f9a', '#b8872c'][i % 6];
  com(x, y - pulo * s, s, 0, () => { elip(0, 2 + pulo, 70, 13, 'rgba(0,0,0,0.3)', 0); membro([[-22, -130], [-26, -10]], '#2f3340', 32); membro([[22, -130], [26, -10]], '#2f3340', 32); c.save(); c.translate(0, Math.sin(t * 2 + i) * 3); if (i % 2) poli([[-48, -262], [48, -262], [76, -110], [-76, -110]], cor, 8); else ret(-55, -262, 110, 140, 30, cor, 8); const b = o.pulo ? 1 : 0; membro([[-46, -236], [-86, -160 - b * 150]], cor, 26); membro([[46, -236], [86, -160 - b * 150]], cor, 26); circ(0, -318, 64, PELE[(i + 1) % 4], 8); c.beginPath(); c.arc(0, -326, 67, Math.PI * 1.02, Math.PI * 1.98); c.quadraticCurveTo(0, -360, -66, -318); c.closePath(); pinta(i % 3 ? '#1c130f' : '#5a3a24', 7); for (const ox of [-22, 22]) { circ(ox, -312, 12, '#fff', 4); circ(ox, -312, 6, ESC, 0); } if (o.pulo) elip(0, -282, 13, 16, '#3a1414', 5); else linha([[-13, -282], [13, -282]], ESC, 6); c.restore(); });
}
/* ---------- luz: escurece o subsolo e abre os focos das lâmpadas (posições do mundo) ---------- */
let breu = null;
export function escuridao(cam, focos, forca = 0.72) {
  const W = c.canvas.width, H = c.canvas.height, k = W / 1080; if (!breu) { breu = document.createElement('canvas'); breu.width = W; breu.height = H; }
  const g = breu.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, W, H); g.setTransform(k, 0, 0, k, 0, 0);
  const [, hor] = naTela(cam, 0, 0); const topo = Math.max(0, hor); if (topo >= 1920) return;
  const grad = g.createLinearGradient(0, hor, 0, hor + 900 * cam.z); grad.addColorStop(0, 'rgba(8,5,12,0)'); grad.addColorStop(1, `rgba(8,5,12,${forca})`); g.fillStyle = grad; g.fillRect(0, topo, 1080, 1920 - topo);
  g.globalCompositeOperation = 'destination-out';
  for (const [x, y, r, a = 1] of focos) { const [sx, sy] = naTela(cam, x, y); const R = r * cam.z; const f = g.createRadialGradient(sx, sy, R * 0.1, sx, sy, R); f.addColorStop(0, `rgba(0,0,0,${a})`); f.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = f; g.fillRect(sx - R, sy - R, 2 * R, 2 * R); }
  g.globalCompositeOperation = 'source-over'; c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.drawImage(breu, 0, 0); c.restore();
  c.save(); c.globalCompositeOperation = 'lighter'; for (const [x, y, r, a = 1] of focos) { const [sx, sy] = naTela(cam, x, y); const R = r * cam.z * 0.7; const f = c.createRadialGradient(sx, sy, 2, sx, sy, R); f.addColorStop(0, `rgba(255,210,130,${0.16 * a})`); f.addColorStop(1, 'rgba(255,210,130,0)'); c.fillStyle = f; c.fillRect(sx - R, sy - R, 2 * R, 2 * R); } c.restore();
}
export function poeira(t, n = 70, a = 0.3) { c.fillStyle = `rgba(255,232,196,${a})`; for (let i = 0; i < n; i++) { const x = (sem(i) * 1080 + Math.sin(t * 0.5 + i) * 40) % 1080, y = (sem(i + 50) * 1920 + t * (10 + sem(i) * 30)) % 1920; c.beginPath(); c.arc(x, y, 1.5 + sem(i + 9) * 3, 0, 7); c.fill(); } }
export function vinheta(a = 0.5) { const g = c.createRadialGradient(540, 900, 450, 540, 960, 1200); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, `rgba(0,0,0,${a})`); c.fillStyle = g; c.fillRect(0, 0, 1080, 1920); }

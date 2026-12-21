'use strict';
// Cenários e objetos genéricos do motor (vindos do vídeo #1, sem planos).
// ---------- natureza ----------
function ceuDia(c1 = '#A9D2E6', c2 = '#F4E7C6', y1 = 1050) { const g = ctx.createLinearGradient(0, 0, 0, y1); g.addColorStop(0, c1); g.addColorStop(1, c2); ctx.fillStyle = g; ctx.fillRect(-200, -200, W + 400, y1 + 200); }
function sol(x, y, r, t) { brilho(x, y, r * 4.2, 'rgba(255,236,170,1)', .55); P(); ell(x, y, r, r); encher('#FFE59A'); P(); ell(x, y, r * .82, r * .82); encher('#FFF0B8'); }
function nuvem(x, y, s) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); P(); ell(-70, 10, 60, 38); ell(0, -10, 72, 52); ell(70, 8, 58, 40); ell(10, 22, 110, 30); encher('rgba(255,255,255,.95)'); P(); ell(10, 34, 100, 12); encher('rgba(200,215,225,.55)'); ctx.restore(); }
function nuvens(t, lista) { for (const [x, y, s, v] of lista) nuvem(((x + t * v) % 1500 + 1500) % 1500 - 200, y, s); }
function morros(y, c1 = '#8DB46A', c2 = '#6E9A4F') {
  P(); ctx.moveTo(-200, y + 40); ctx.bezierCurveTo(100, y - 160, 300, y - 60, 520, y - 120); ctx.bezierCurveTo(720, y - 180, 900, y - 40, 1300, y - 90); ctx.lineTo(1300, y + 300); ctx.lineTo(-200, y + 300); ctx.closePath(); fs(c1, 5);
  P(); ctx.moveTo(-200, y + 60); ctx.bezierCurveTo(200, y - 60, 400, y + 20, 640, y - 30); ctx.bezierCurveTo(860, y - 70, 1000, y + 10, 1300, y - 20); ctx.lineTo(1300, y + 300); ctx.lineTo(-200, y + 300); ctx.closePath(); fs(c2, 5);
}
function chaoTerra(y0, c = '#CFA66E') {
  ctx.fillStyle = c; ctx.fillRect(-200, y0, W + 400, H - y0 + 200); ctx.fillStyle = tom(c, .86); ctx.fillRect(-200, y0, W + 400, 14);
  const r = aleat(7); ctx.strokeStyle = tom(c, .82); ctx.lineWidth = 5; ctx.lineCap = 'round';
  for (let i = 0; i < 40; i++) { const x = r() * 1300 - 100, y = y0 + 40 + r() * (H - y0); P(); ctx.moveTo(x, y); ctx.lineTo(x + 24 + r() * 30, y); ctx.stroke(); }
}
function casa(x, yb, s, o = {}) {
  ctx.save(); ctx.translate(x, yb); ctx.scale(s, s);
  const parede = o.parede || '#DDBB8A';
  forma(() => rr(-150, -230, 300, 230, 6), parede, 6, tom(parede, .88), () => ctx.rect(80, -240, 90, 250));
  P(); rr(-36, -150, 72, 150, [36, 36, 0, 0]); fs(o.portaAberta ? '#3A2618' : '#8A5A36', 6);
  if (!o.portaAberta) { P(); ell(22, -76, 5, 5); encher(OL); }
  for (const l of [-1, 1]) { P(); rr(l * 96 - 30, -170, 60, 52, 4); fs('#F1D38E', 6); P(); ctx.moveTo(l * 96, -170); ctx.lineTo(l * 96, -118); contorno(4); }
  const tel = o.telhado || '#8C5A3A';
  forma(() => poly([[-190, -220], [-110, -330], [110, -330], [190, -220]]), tel, 6, tom(tel, .82), () => ctx.rect(60, -340, 160, 130));
  ctx.strokeStyle = tom(tel, .7); ctx.lineWidth = 4; for (let i = -150; i <= 150; i += 38) { P(); ctx.moveTo(i * .72, -326); ctx.lineTo(i * 1.22, -224); ctx.stroke(); }
  ctx.restore();
}
function pintinho(x, y, s, t, fase = 0) {
  const bic = Math.max(0, Math.sin(t * 5 + fase)) > .7 ? 1 : 0;
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); sombraChao(0, 0, 40);
  ctx.rotate(bic * .35);
  P(); ell(0, -34, 36, 30); fs('#F7F1E3', 5); P(); ell(26, -62, 20, 19); fs('#F7F1E3', 5);
  P(); poly([[42, -64], [58, -58], [42, -54]]); fs('#F2A43C', 3); P(); ell(30, -66, 3.5, 3.5); encher(OL);
  P(); ell(-6, -36, 16, 12); contorno(3.5); ctx.restore();
}

// ---------- cozinha ----------
function fogo(x, y, s, t, forca = 1) {
  if (forca <= 0.02) return; ctx.save(); ctx.translate(x, y); ctx.scale(s * forca, s * (.4 + .6 * forca));
  brilho(0, -40, 160, 'rgba(255,160,60,1)', .45 * forca);
  for (const [cor, k] of [['#F0582A', 1], ['#FF9A2E', .7], ['#FFE27A', .4]]) {
    P(); const f = i => ruido(t * 6 + i) * 14 * k;
    ctx.moveTo(-60 * k, 0); ctx.quadraticCurveTo(-70 * k + f(1), -60 * k, -20 * k + f(2), -130 * k); ctx.quadraticCurveTo(-5 * k, -80 * k, 0 + f(3), -170 * k + f(4)); ctx.quadraticCurveTo(20 * k, -90 * k, 30 * k + f(5), -120 * k); ctx.quadraticCurveTo(70 * k + f(6), -60 * k, 60 * k, 0); ctx.closePath(); encher(cor);
  }
  ctx.restore();
}
function panela(x, y, s, o = {}) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  for (const l of [-1, 1]) { P(); ell(l * 150, -70, 26, 16); contorno(14, OL); }
  forma(() => { ctx.moveTo(-140, -110); ctx.quadraticCurveTo(-150, 10, 0, 10); ctx.quadraticCurveTo(150, 10, 140, -110); ctx.closePath(); }, '#3A3A40', 7, '#2A2A2E', () => ctx.rect(60, -130, 120, 160));
  P(); ell(-70, -70, 18, 30, .3); encher('rgba(255,255,255,.12)');
  P(); ell(0, -112, 150, 26); fs('#4A4A52', 7);
  if (!o.semTampa) { P(); ell(0, -122, 120, 22); fs('#55555E', 6); P(); ell(0, -150, 24, 14); fs('#2E2E33', 6); P(); ctx.rect(-10, -146, 20, 22); encher('#2E2E33'); }
  ctx.restore();
}
function vapor(x, y, t, a = 1) {
  if (a <= 0) return; for (let i = 0; i < 6; i++) { const k = ((t * .55 + i / 6) % 1); alfa(a * (1 - k) * .55, () => { P(); ell(x + Math.sin(k * 6 + i) * 22, y - k * 300, 26 + k * 40, 26 + k * 40); encher('#F4F4F4'); }); }
}
function fogao(x, yb, larg, alt) {
  ctx.save(); ctx.translate(x, yb);
  P(); ctx.rect(-larg / 2, -alt, larg, alt); fs('#B4553B', 7);
  ctx.save(); P(); ctx.rect(-larg / 2, -alt, larg, alt); ctx.clip(); ctx.strokeStyle = '#8E3E2A'; ctx.lineWidth = 4;
  for (let r = 0, y = -alt; y < 0; y += 44, r++) { P(); ctx.moveTo(-larg / 2, y); ctx.lineTo(larg / 2, y); ctx.stroke(); for (let xx = -larg / 2 + (r % 2) * 45; xx < larg / 2; xx += 90) { P(); ctx.moveTo(xx, y); ctx.lineTo(xx, y + 44); ctx.stroke(); } }
  ctx.fillStyle = 'rgba(0,0,0,.12)'; ctx.fillRect(larg / 2 - 60, -alt, 60, alt); ctx.restore();
  P(); ctx.rect(-larg / 2 - 16, -alt - 26, larg + 32, 30); fs('#9A4630', 7);
  P(); ctx.moveTo(-90, 0); ctx.lineTo(-90, -110); ctx.arc(0, -110, 90, Math.PI, 0); ctx.lineTo(90, 0); ctx.closePath(); fs('#241510', 7);
  ctx.restore();
}
function placaProibido(x, y, s) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); P(); ell(0, 8, 150, 150); encher('rgba(0,0,0,.25)'); P(); ell(0, 0, 150, 150); ctx.lineWidth = 36; ctx.strokeStyle = '#E3312A'; ctx.stroke(); P(); ctx.moveTo(-104, -104); ctx.lineTo(104, 104); ctx.stroke(); P(); ell(0, 0, 168, 168); contorno(5); P(); ell(0, 0, 132, 132); contorno(5); ctx.restore(); }
function saco(x, y, s, rot = 0, txt = 'GRÃOS') {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
  forma(() => { ctx.moveTo(-80, -100); ctx.quadraticCurveTo(-110, 40, -70, 90); ctx.quadraticCurveTo(0, 110, 70, 90); ctx.quadraticCurveTo(110, 40, 80, -100); ctx.quadraticCurveTo(0, -80, -80, -100); ctx.closePath(); }, '#C9A46A', 6, '#B08A52', () => ctx.rect(30, -120, 100, 240));
  P(); poly([[-40, -98], [-60, -140], [0, -120], [60, -140], [40, -98]]); fs('#C9A46A', 6); P(); rr(-46, -110, 92, 18, 8); fs('#8A6A3E', 5);
  texto(txt, 0, 10, { size: 40, cor: '#6B4A26', fonte: 'Anton', sombra: false, rot: -.06 });
  ctx.restore();
}

// ---------- mapa ----------
const CHINA = [[134.7, 48.3], [132.5, 47.7], [130.6, 48.9], [127.6, 49.8], [126.5, 52.8], [123.5, 53.5], [120.9, 53.3], [119.7, 50.3], [117.4, 49.6], [115.9, 47.7], [119.8, 46.7], [116.7, 46.4], [113.6, 44.8], [111.5, 44.6], [111.9, 43.7], [110.4, 42.8], [107.0, 42.4], [105.0, 41.6], [100.8, 42.6], [96.4, 42.7], [95.0, 44.3], [91.0, 46.0], [90.0, 47.8], [87.3, 49.1], [85.5, 47.0], [83.0, 47.2], [82.5, 45.4], [80.5, 44.9], [80.2, 42.2], [78.5, 41.4], [75.5, 40.6], [73.5, 39.5], [74.8, 37.3], [76.0, 35.8], [78.0, 35.5], [79.5, 34.5], [78.5, 32.6], [79.0, 31.2], [81.2, 30.0], [84.0, 28.6], [86.0, 27.9], [89.0, 28.0], [91.5, 27.9], [95.3, 29.0], [97.4, 28.3], [98.7, 27.5], [97.6, 23.9], [98.7, 24.1], [100.1, 21.6], [101.7, 21.2], [103.0, 22.6], [105.3, 23.3], [106.7, 22.8], [108.0, 21.5], [109.6, 21.6], [110.5, 21.2], [111.5, 21.6], [114.2, 22.3], [117.5, 23.6], [119.5, 25.5], [120.5, 27.5], [121.9, 30.0], [121.9, 31.2], [120.8, 32.6], [119.2, 35.0], [120.3, 36.0], [122.5, 37.2], [120.8, 37.8], [118.9, 37.4], [117.7, 38.5], [118.0, 39.2], [119.5, 39.9], [121.0, 40.9], [122.2, 40.5], [121.6, 39.0], [124.4, 40.0], [128.0, 41.5], [130.6, 42.4], [131.0, 42.8], [131.2, 44.9], [133.1, 45.1], [134.7, 48.3]];
const HAINAN = [[108.6, 19.1], [110.0, 20.1], [111.0, 19.6], [110.2, 18.3], [109.0, 18.4]];
function projeta(lon, lat, m) { return [m.x + (lon - 104) * m.k, m.y - (lat - 36) * m.k * 1.18]; }
function fundoMapa(t) { ctx.fillStyle = '#14223B'; ctx.fillRect(-200, -200, W + 400, H + 400); ctx.strokeStyle = 'rgba(120,160,220,.13)'; ctx.lineWidth = 2; for (let x = -200; x < W + 200; x += 60) { P(); ctx.moveTo(x, -200); ctx.lineTo(x, H + 200); ctx.stroke(); } for (let y = -200; y < H + 200; y += 60) { P(); ctx.moveTo(-200, y); ctx.lineTo(W + 200, y); ctx.stroke(); } }
function mapaChina(m, cor = '#EE5A30') {
  P(); poly(CHINA.map(([a, b]) => projeta(a, b, m)).map(([x, y]) => [x + 8, y + 14])); encher('rgba(0,0,0,.35)');
  P(); poly(CHINA.map(([a, b]) => projeta(a, b, m))); fs(cor, 7);
  P(); poly(HAINAN.map(([a, b]) => projeta(a, b, m))); fs(cor, 6);
}

// ---------- bandeira da China (desenhada uma vez, depois ondulada) ----------
let BANDEIRA = null;
function bandeiraBase() {
  const c = document.createElement('canvas'); c.width = 600; c.height = 400; const g = c.getContext('2d'); const old = ctx; ctx = g;
  g.fillStyle = '#DE2910'; g.fillRect(0, 0, 600, 400); estrela(100, 100, 60, '#FFDE00');
  [[200, 40], [240, 80], [240, 140], [200, 180]].forEach(([x, y], i) => estrela(x, y, 20, '#FFDE00', 0, [.6, .3, 0, -.3][i]));
  ctx = old; return c;
}
function bandeira(x, y, w, h, t) {
  if (!BANDEIRA) BANDEIRA = bandeiraBase();
  P(); rr(x - 9, y - 16, 18, h * 3.2, 6); fs('#C9C9C9', 5); P(); ell(x, y - 18, 16, 16); fs(OURO, 5);
  const N = 40, sw = w / N;
  for (let i = 0; i < N; i++) { const k = i / N, off = Math.sin(k * 6 - t * 6) * 16 * k; ctx.drawImage(BANDEIRA, i * 600 / N, 0, 600 / N + 1, 400, x + i * sw, y + off, sw + 1.2, h); const sh = Math.cos(k * 6 - t * 6) * k; if (sh > 0) { ctx.fillStyle = `rgba(0,0,0,${sh * .18})`; ctx.fillRect(x + i * sw, y + off, sw + 1.2, h); } }
  P(); ctx.moveTo(x, y); for (let i = 0; i <= N; i++) { const k = i / N; ctx.lineTo(x + i * sw, y + Math.sin(k * 6 - t * 6) * 16 * k); } for (let i = N; i >= 0; i--) { const k = i / N; ctx.lineTo(x + i * sw, y + h + Math.sin(k * 6 - t * 6) * 16 * k); } ctx.closePath(); contorno(6);
}

// ---------- roleta ----------
function cartaDitador(x, y, d, destaque, t) {
  const w = 250, h = 372;
  ctx.save(); ctx.translate(x, y);
  P(); rr(-w / 2 + 8, -h / 2 + 12, w, h, 26); encher('rgba(0,0,0,.4)');
  P(); rr(-w / 2, -h / 2, w, h, 26); const g = ctx.createLinearGradient(0, -h / 2, 0, h / 2); g.addColorStop(0, '#4A1A15'); g.addColorStop(1, '#2A0D0B'); fs(g, 6);
  ctx.save(); P(); rr(-w / 2 + 8, -h / 2 + 8, w - 16, h - 16, 20); ctx.clip();
  pessoa({ ...d.p, x: 0, y: 250, s: .64, t, semSombra: true });
  ctx.restore();
  P(); rr(-w / 2 + 14, h / 2 - 74, w - 28, 58, 12); fs('rgba(20,8,6,.92)', 0);
  texto(d.nome, 0, h / 2 - 45, { size: 40 * Math.min(1, 200 / larguraTexto(d.nome, 40, 'Oswald', 700, 1.5)), cor: '#fff', esp: 1.5, sombra: false });
  if (destaque > 0) { ctx.globalAlpha = destaque; P(); rr(-w / 2 - 10, -h / 2 - 10, w + 20, h + 20, 32); contorno(12, OURO); ctx.globalAlpha = 1; }
  ctx.restore();
}
function triangulo(x, y, s, baixo) { P(); poly(baixo ? [[x - 34 * s, y - 24 * s], [x + 34 * s, y - 24 * s], [x, y + 24 * s]] : [[x - 34 * s, y + 24 * s], [x + 34 * s, y + 24 * s], [x, y - 24 * s]]); fs(OURO, 5); }

// ---------- retrato / fundo vermelho ----------
function retratoMao(x, y, s, t, expr = 'sorriso') {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  P(); rr(-130, -160, 260, 320, 10); fs('#C9962E', 7); P(); rr(-112, -142, 224, 284, 6); fs('#D23A25', 6);
  ctx.save(); P(); rr(-112, -142, 224, 284, 6); ctx.clip(); pessoa({ ...MAO, expr, x: 0, y: 330, s: .62, t, semSombra: true }); ctx.restore();
  ctx.restore();
}
// ---------- objetos ----------
function tigela(x, y, s, cheio = 0) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  if (cheio > 0) { P(); ell(0, -40, 70 * Math.min(1, cheio + .3), 22 * cheio + 4); fs('#F3EBD6', 4); }
  P(); ctx.moveTo(-80, -40); ctx.quadraticCurveTo(-74, 30, 0, 32); ctx.quadraticCurveTo(74, 30, 80, -40); ctx.closePath(); fs('#F4F1EA', 6);
  P(); ctx.moveTo(-76, -18); ctx.quadraticCurveTo(0, 0, 76, -18); contorno(6, '#5B86C2'); P(); ell(0, -40, 80, 14); contorno(6);
  ctx.restore();
}
function livrinho(x = 0, y = 0, s = 1) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); P(); rr(-24, -34, 48, 62, 5); fs('#D8342A', 5); estrela(0, -10, 10, OURO, 0); ctx.restore(); }
function manga(x, y, s, o = {}) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.rotate(o.rot || -.25);
  const cor = o.cor || '#F7B733';
  if (o.brilho) brilho(0, 0, 160, 'rgba(255,220,120,1)', o.brilho);
  forma(() => { ctx.moveTo(-70, 10); ctx.bezierCurveTo(-80, -60, 40, -70, 76, -10); ctx.bezierCurveTo(90, 40, 0, 70, -40, 50); ctx.bezierCurveTo(-60, 40, -66, 28, -70, 10); ctx.closePath(); }, cor, 6, tom(cor, .85), () => ell(30, 40, 90, 40));
  P(); ell(-20, -26, 22, 10, -.4); encher('rgba(255,255,255,.45)');
  if (!o.podre) { P(); ctx.moveTo(-60, -20); ctx.quadraticCurveTo(-90, -70, -40, -78); ctx.quadraticCurveTo(-46, -40, -60, -20); ctx.closePath(); fs('#5E9E3A', 5); }
  else { for (const [a, b, r] of [[-20, 10, 16], [30, 0, 12], [10, 30, 10], [-40, -10, 9]]) { P(); ell(a, b, r, r * .8); encher('#5A3A1E'); } }
  ctx.restore();
}
function batataDoce(x, y, s) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.rotate(.2); forma(() => { ctx.moveTo(-90, 0); ctx.bezierCurveTo(-80, -50, 60, -56, 92, -6); ctx.bezierCurveTo(80, 44, -60, 50, -90, 0); ctx.closePath(); }, '#A0573E', 6, '#844530', () => ell(20, 40, 100, 30)); for (const [a, b] of [[-40, -6], [10, 10], [50, -12]]) { P(); ell(a, b, 6, 3); encher('#6A3424'); } ctx.restore(); }
function caixaMangas(x, y, s) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  for (let i = 0; i < 4; i++) manga(-120 + i * 80, -150, .55, { rot: -.3 + i * .2 });
  for (let i = 0; i < 3; i++) manga(-80 + i * 80, -185, .55, { rot: .2 - i * .15 });
  P(); ctx.rect(-170, -150, 340, 150); fs('#B07A45', 7);
  for (const yy of [-100, -50]) { P(); ctx.moveTo(-170, yy); ctx.lineTo(170, yy); contorno(5, '#8A5A30'); }
  P(); ctx.rect(-170, -150, 340, 150); contorno(7);
  ctx.restore();
}
function engrenagem(x, y, r, rot, cor = '#6B7684') {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); P(); const n = 10;
  for (let i = 0; i < n * 2; i++) { const a = i * Math.PI / n, rr2 = i % 2 ? r * .82 : r; ctx.lineTo(Math.cos(a - .12) * rr2, Math.sin(a - .12) * rr2); ctx.lineTo(Math.cos(a + .12) * rr2, Math.sin(a + .12) * rr2); }
  ctx.closePath(); fs(cor, 6); P(); ell(0, 0, r * .32, r * .32); fs('#2E343C', 5); ctx.restore();
}
function calendario(x, y, s, ano, virando = 0) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  P(); rr(-170, -190, 340, 380, 20); encher('rgba(0,0,0,.3)');
  P(); rr(-180, -200, 360, 380, 20); fs('#F6EEDC', 7); P(); rr(-180, -200, 360, 90, [20, 20, 0, 0]); fs('#E2412E', 7);
  texto('CALENDÁRIO', 0, -155, { size: 46, cor: '#fff', esp: 3, sombra: false });
  for (const l of [-1, 1]) { P(); rr(l * 90 - 10, -230, 20, 56, 8); fs('#8A8A90', 5); }
  ctx.save(); ctx.translate(0, -10); ctx.scale(1, 1 - Math.sin(virando * Math.PI) * .9); texto(String(ano), 0, 40, { size: 150, fonte: 'Anton', cor: ESCURO, sombra: false }); ctx.restore();
  ctx.restore();
}
function painelNumero(x, y, rot1, numero, rot2, o = {}) {
  const w = o.w || 620, h = o.h || 300; ctx.save(); ctx.translate(x, y);
  P(); rr(-w / 2 + 8, -h / 2 + 12, w, h, 22); encher('rgba(0,0,0,.4)');
  P(); rr(-w / 2, -h / 2, w, h, 22); fs('#17120F', 0); P(); rr(-w / 2 + 8, -h / 2 + 8, w - 16, h - 16, 16); contorno(5, OURO);
  texto(rot1, 0, -h / 2 + 52, { size: 40, cor: '#fff', esp: 3, sombra: false });
  texto(numero, 0, 18, { size: o.size || 150, fonte: 'Anton', cor: LARANJA, sombra: false });
  if (rot2) texto(rot2, 0, h / 2 - 46, { size: 44, cor: '#fff', esp: 4, sombra: false });
  ctx.restore();
}
function vela(x, y, s, t, acesa, fase) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  P(); rr(-16, -90, 32, 90, 4); fs('#EFE6D0', 4);
  if (acesa > 0) { alfa(acesa, () => { brilho(0, -118, 70, 'rgba(255,190,80,1)', .5); const f = ruido(t * 7 + fase) * 4; P(); ctx.moveTo(-10, -96); ctx.quadraticCurveTo(-12 + f, -126, 0 + f, -146); ctx.quadraticCurveTo(12 + f, -126, 10, -96); ctx.closePath(); encher('#FFB43C'); P(); ell(f * .5, -110, 5, 10); encher('#FFF3B0'); }); }
  ctx.restore();
}
function cortinaVermelha(c = '#8E2A20') { ctx.fillStyle = c; ctx.fillRect(-200, -200, W + 400, H + 400); for (let x = -200, i = 0; x < W + 200; x += 90, i++) { const g = ctx.createLinearGradient(x, 0, x + 90, 0); g.addColorStop(0, tom(c, .78)); g.addColorStop(.5, tom(c, 1.08)); g.addColorStop(1, tom(c, .78)); ctx.fillStyle = g; ctx.fillRect(x, -200, 90, H + 400); } }
function lanterna(x, y, t, fase = 0) { const a = Math.sin(t * 2 + fase) * .06; ctx.save(); ctx.translate(x, y - 160); ctx.rotate(a); P(); ctx.moveTo(0, 0); ctx.lineTo(0, 110); contorno(4); P(); ell(0, 160, 56, 50); fs('#E44A2C', 6); P(); ctx.rect(-26, 104, 52, 12); fs(OURO, 4); P(); ctx.rect(-4, 210, 8, 40); encher(OURO); brilho(0, 160, 120, 'rgba(255,140,60,1)', .25); ctx.restore(); }
function predios(y, t) { const cores = ['#B9A58A', '#9DA9B5', '#C7B394', '#A99987', '#8E9AA6']; for (let i = 0; i < 7; i++) { const x = -60 + i * 175, h = 280 + (i * 73 % 160); P(); ctx.rect(x, y - h, 160, h); fs(cores[i % 5], 5); for (let r = 0; r < Math.floor(h / 80); r++) for (let c = 0; c < 3; c++) { P(); ctx.rect(x + 20 + c * 46, y - h + 26 + r * 80, 28, 40); fs('#EFE1B6', 3); } } }
function aviao(x, y, s, rot) { ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s); P(); poly([[0, -90], [14, -60], [14, -10], [80, 20], [80, 36], [14, 20], [12, 60], [34, 78], [34, 90], [0, 82], [-34, 90], [-34, 78], [-12, 60], [-14, 20], [-80, 36], [-80, 20], [-14, -10], [-14, -60]]); fs('#E9EEF3', 5); P(); ctx.rect(-6, -60, 12, 18); encher('#3D6FB0'); ctx.restore(); }
const MONGOLIA = [[87.8, 49.2], [90.0, 50.5], [92.3, 50.8], [94.3, 50.6], [97.8, 51.8], [98.9, 52.1], [102.1, 51.4], [103.3, 50.3], [106.9, 50.3], [108.5, 49.3], [110.7, 49.2], [114.4, 50.3], [116.7, 49.9], [115.9, 47.7], [119.8, 46.7], [116.7, 46.4], [113.6, 44.8], [111.5, 44.6], [111.9, 43.7], [110.4, 42.8], [107.0, 42.4], [105.0, 41.6], [100.8, 42.6], [96.4, 42.7], [95.0, 44.3], [91.0, 46.0], [90.0, 47.8]];
function explosao(x, y, k) { if (k <= 0 || k >= 1.4) return; const r = aleat(5); for (let i = 0; i < 14; i++) { const a = r() * Math.PI * 2, d = r() * 160 * eOut(Math.min(1, k)), rr2 = (60 + r() * 90) * eOut(Math.min(1, k * 1.5)) * (1.3 - k * .5); alfa(1.2 - k * .7, () => { P(); ell(x + Math.cos(a) * d, y + Math.sin(a) * d * .6 - k * 80, rr2, rr2); encher(i % 3 === 0 ? '#3A3230' : i % 3 === 1 ? '#FF8A2A' : '#FFD25A'); }); } }
function placa2(l1, l2, x, y, s = 1) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); P(); rr(-300 + 8, -110 + 12, 600, 220, 18); encher('rgba(0,0,0,.35)'); P(); rr(-300, -110, 600, 220, 18); fs(ESCURO, 0); P(); rr(-292, -102, 584, 204, 13); contorno(4, OURO); texto(l1, 0, -42, { size: 58, cor: '#fff', sombra: false, esp: 1 }); texto(l2, 0, 42, { size: 84, fonte: 'Anton', cor: LARANJA, sombra: false }); ctx.restore(); }
function balaoFala(x, y, w, h, ponta, conteudo) { ctx.save(); P(); rr(x - w / 2 + 8, y - h / 2 + 12, w, h, 40); encher('rgba(0,0,0,.25)'); P(); rr(x - w / 2, y - h / 2, w, h, 40); fs('#FFFFFF', 7); P(); poly([[ponta[0] - 40, y + h / 2 - 4], [ponta[0], ponta[1]], [ponta[0] + 30, y + h / 2 - 4]]); encher('#fff'); P(); ctx.moveTo(ponta[0] - 40, y + h / 2); ctx.lineTo(ponta[0], ponta[1]); ctx.lineTo(ponta[0] + 30, y + h / 2); contorno(7); conteudo(); ctx.restore(); }
function multidao(y, s, t, n, sem = 3, bracosCima = true) { const r = aleat(sem); for (let i = 0; i < n; i++) { const x = (i + .5) * W / n + (r() - .5) * 40, f = r() * 6; pessoa({ ...POVO[i % POVO.length], x, y: y + r() * 30, s, t, fase: f, expr: 'feliz', bracoE: bracosCima ? (tt => 2.6 + Math.sin(tt * 6 + f) * .3) : .2, bracoD: bracosCima ? (tt => 2.6 + Math.sin(tt * 6 + f + 1) * .3) : .2, semSombra: true }); } }

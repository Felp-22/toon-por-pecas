'use strict';
// Planos do vídeo #4 — Kim Jong-un (ver PLANO.md). Tudo desenhado em código.
// ---------- ajudantes vindos do molde #2 ----------
// ---------- mapa do Oriente Médio ----------
const IRAQUE = [[42.4, 37.1], [44.8, 37.2], [45.4, 35.9], [46.1, 35.1], [45.6, 34.5], [46.2, 33.0], [47.4, 32.4], [47.7, 31.4], [48.0, 30.5], [48.5, 29.9], [47.7, 29.9], [47.1, 29.3], [46.5, 29.1], [44.7, 29.2], [42.1, 31.1], [39.0, 32.2], [38.8, 33.4], [41.0, 34.4], [41.4, 35.6], [41.3, 36.4]];
const IRA = [[44.0, 39.4], [48.0, 38.8], [48.9, 38.4], [49.2, 37.6], [51.0, 36.8], [53.9, 37.2], [57.3, 38.0], [60.5, 36.6], [61.2, 35.6], [60.5, 33.7], [60.9, 31.5], [61.8, 30.7], [60.9, 29.8], [61.9, 28.5], [63.3, 27.2], [62.8, 26.1], [61.5, 25.1], [57.4, 25.7], [56.4, 27.1], [54.7, 26.5], [51.5, 27.9], [50.1, 30.1], [48.5, 29.9], [48.0, 30.5], [47.7, 31.4], [47.4, 32.4], [46.2, 33.0], [45.6, 34.5], [46.1, 35.1], [45.4, 35.9], [44.8, 37.2]];
const JORDANIA = [[39.0, 32.2], [38.8, 33.4], [36.8, 32.3], [35.6, 32.7], [35.5, 31.4], [34.95, 29.5], [36.1, 29.2], [37.5, 29.9], [38.0, 30.5], [37.0, 31.5]];
function projI(lon, lat, m) { return [m.x + (lon - m.lon) * m.k, m.y - (lat - m.lat) * m.k * 1.2]; }
function pais(pts, m, cor, lw = 7) { const q = pts.map(([a, b]) => projI(a, b, m)); P(); poly(q.map(([x, y]) => [x + 8, y + 14])); encher('rgba(0,0,0,.35)'); P(); poly(q); fs(cor, lw); }
function seta(x0, y0, x1, y1, k) {
  if (k <= 0) return; const x = lerp(x0, x1, k), y = lerp(y0, y1, k), a = Math.atan2(y1 - y0, x1 - x0);
  P(); ctx.moveTo(x0, y0); ctx.lineTo(x - Math.cos(a) * 30, y - Math.sin(a) * 30); contorno(24, OL); P(); ctx.moveTo(x0, y0); ctx.lineTo(x - Math.cos(a) * 30, y - Math.sin(a) * 30); contorno(13, OURO);
  ctx.save(); ctx.translate(x, y); ctx.rotate(a); P(); poly([[12, 0], [-40, -34], [-40, 34]]); fs(OURO, 6); ctx.restore();
}

// ---------- bandeira do Iraque (vermelho, branco, preto, 3 estrelas verdes) ----------
let BAND_IQ = null;
function bandeiraBaseIQ() {
  const c = document.createElement('canvas'); c.width = 600; c.height = 400; const g = c.getContext('2d'); const old = ctx; ctx = g;
  g.fillStyle = '#CE1126'; g.fillRect(0, 0, 600, 134); g.fillStyle = '#FFFFFF'; g.fillRect(0, 133, 600, 135); g.fillStyle = '#151515'; g.fillRect(0, 267, 600, 133);
  for (const x of [170, 300, 430]) estrela(x, 202, 40, '#007A3D');
  ctx = old; return c;
}
function bandeiraIQ(x, y, w, h, t) {
  if (!BAND_IQ) BAND_IQ = bandeiraBaseIQ();
  P(); rr(x - 9, y - 16, 18, h * 3.2, 6); fs('#C9C9C9', 5); P(); ell(x, y - 18, 16, 16); fs(OURO, 5);
  const N = 40, sw = w / N;
  for (let i = 0; i < N; i++) { const k = i / N, off = Math.sin(k * 6 - t * 6) * 16 * k; ctx.drawImage(BAND_IQ, i * 600 / N, 0, 600 / N + 1, 400, x + i * sw, y + off, sw + 1.2, h); const sh = Math.cos(k * 6 - t * 6) * k; if (sh > 0) { ctx.fillStyle = `rgba(0,0,0,${sh * .18})`; ctx.fillRect(x + i * sw, y + off, sw + 1.2, h); } }
  P(); ctx.moveTo(x, y); for (let i = 0; i <= N; i++) { const k = i / N; ctx.lineTo(x + i * sw, y + Math.sin(k * 6 - t * 6) * 16 * k); } for (let i = N; i >= 0; i--) { const k = i / N; ctx.lineTo(x + i * sw, y + h + Math.sin(k * 6 - t * 6) * 16 * k); } ctx.closePath(); contorno(6);
}

// ---------- objetos ----------
function fundoLiso(c1, c2) { const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, c1); g.addColorStop(1, c2); ctx.fillStyle = g; ctx.fillRect(-200, -200, W + 400, H + 400); }
function retratoSaddam(x, y, s, t, expr = 'bravo', o = {}) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  P(); rr(-130, -160, 260, 320, 10); fs('#C9962E', 7); P(); rr(-112, -142, 224, 284, 6); fs(o.fundo || '#3E5A34', 6);
  ctx.save(); P(); rr(-112, -142, 224, 284, 6); ctx.clip(); pessoa({ ...SADDAM, ...o.p, expr, x: 0, y: 330, s: .6, t, semSombra: true, semPiscar: o.semPiscar, olhosVermelhos: o.olhos || 0 }); ctx.restore();
  ctx.restore();
}
function papel(x, y, w, h, rot, conteudo, cor = '#F6EFDE') { ctx.save(); ctx.translate(x, y); ctx.rotate(rot); P(); rr(-w / 2 + 10, -h / 2 + 14, w, h, 10); encher('rgba(0,0,0,.35)'); P(); rr(-w / 2, -h / 2, w, h, 10); fs(cor, 7); if (conteudo) conteudo(); ctx.restore(); }
function linhas(x0, y0, n, larg, esp = 46, cor = '#B9B0A0', k = 1) { for (let i = 0; i < n; i++) { const kk = clamp(k * n - i); if (kk <= 0) break; P(); ctx.moveTo(x0, y0 + i * esp); ctx.lineTo(x0 + (larg - (i % 3) * 50) * kk, y0 + i * esp); contorno(7, cor); } }
function selo(x, y, r) { P(); ell(x, y, r, r); fs('#C2302A', 5); estrela(x, y, r * .55, OURO, 0); }
function fumaca(x, y, t, a = 1, cor = '#CFCFCF', e = 1) { if (a <= 0) return; for (let i = 0; i < 6; i++) { const k = ((t * .45 + i / 6) % 1); alfa(a * (1 - k) * .7, () => { P(); ell(x + (Math.sin(k * 5 + i) * 16 + k * 40) * e, y - k * 230 * e, (12 + k * 34) * e, (12 + k * 34) * e); encher(cor); }); } }
function charuto(t, aceso, fogoK = 0) {
  ctx.save(); ctx.rotate(.55); P(); rr(-9, -96, 18, 86, 7); fs('#7A4A2A', 4); P(); ctx.rect(-9, -40, 18, 12); encher('#C9962E');
  if (aceso) { P(); ell(0, -97, 9, 6); encher('#FF6A2A'); brilho(0, -97, 30, 'rgba(255,120,40,1)', .6); }
  if (fogoK > 0) fogo(0, -100, .18, t, fogoK);
  ctx.restore();
}
function pulpito(x, yb, w, h) { P(); rr(x - w / 2, yb - h, w, h, 10); fs('#7A4E30', 7); ctx.fillStyle = 'rgba(0,0,0,.15)'; ctx.fillRect(x + w / 2 - 70, yb - h + 6, 64, h - 12); P(); ctx.rect(x - w / 2 - 20, yb - h - 26, w + 40, 34); fs('#8E5E3A', 7); selo(x, yb - h * .5, 60); for (const l of [-1, 1]) { P(); ctx.moveTo(x + l * 50, yb - h - 26); ctx.lineTo(x + l * 70, yb - h - 140); contorno(7, '#2A2A2A'); P(); ell(x + l * 72, yb - h - 150, 14, 20); fs('#3A3A3A', 5); } }
function porta(x, y, w, h, luz = 1) { P(); rr(x - w / 2 - 20, y - h / 2 - 20, w + 40, h + 40, 8); fs('#3A2418', 7); const g = ctx.createLinearGradient(x, y - h / 2, x, y + h / 2); g.addColorStop(0, '#FFF3C8'); g.addColorStop(1, '#F2C56A'); P(); ctx.rect(x - w / 2, y - h / 2, w, h); fs(g, 6); brilho(x, y, w * 1.6, 'rgba(255,230,160,1)', .35 * luz); }
function cabecinha(x, y, s, pele, bigode, morto) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); if (morto) ctx.globalAlpha = .55;
  P(); rr(-60, 40, 120, 60, [40, 40, 0, 0]); fs('#4C5A6E', 5); P(); ell(0, 0, 55, 52); fs(pele, 5);
  P(); ctx.moveTo(-56, -6); ctx.bezierCurveTo(-60, -78, 60, -78, 56, -6); ctx.quadraticCurveTo(30, -36, 0, -30); ctx.quadraticCurveTo(-30, -36, -56, -6); ctx.closePath(); fs(CABELO, 5);
  for (const l of [-1, 1]) { P(); ell(l * 20, 2, 6, 7); encher(OL); }
  if (bigode) { P(); rr(-24, 18, 48, 12, 6); encher(CABELO); } else { P(); ctx.moveTo(-14, 24); ctx.lineTo(14, 24); contorno(4); }
  ctx.globalAlpha = 1;
  if (morto) { ctx.lineCap = 'round'; for (const [a, b, c, d] of [[-50, -50, 50, 50], [50, -50, -50, 50]]) { P(); ctx.moveTo(a, b); ctx.lineTo(c * morto, d * morto + b * (1 - morto)); contorno(26, OL); P(); ctx.moveTo(a, b); ctx.lineTo(c * morto, d * morto + b * (1 - morto)); contorno(15, '#E3312A'); } }
  ctx.restore();
}
function rifle() { ctx.save(); ctx.rotate(-.15); P(); rr(-10, -170, 20, 200, 6); fs('#6A4428', 5); P(); ctx.rect(-5, -250, 10, 90); fs('#2A2A2A', 4); P(); rr(-14, -60, 28, 50, 4); fs('#2A2A2A', 4); ctx.restore(); }
function sacoAreia(x, y, s) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); P(); rr(-90, -40, 180, 80, 36); fs('#C2A46A', 6); P(); ctx.moveTo(-60, -10); ctx.quadraticCurveTo(0, 6, 60, -10); contorno(4, '#9E8250'); ctx.restore(); }
function colunaFumaca(x, yb, t, s = 1, cor = '#3A3230') { for (let i = 0; i < 7; i++) { const k = ((t * .25 + i / 7) % 1); alfa(.85 * (1 - k * .6), () => { P(); ell(x + Math.sin(k * 4 + i) * 30 * s + k * 120 * s, yb - k * 700 * s, (50 + k * 110) * s, (44 + k * 90) * s); encher(cor); }); } }
function palmeira(x, yb, s, t) {
  ctx.save(); ctx.translate(x, yb); ctx.scale(s, s);
  P(); ctx.moveTo(-14, 0); ctx.quadraticCurveTo(-30, -200, 6, -380); ctx.lineTo(26, -380); ctx.quadraticCurveTo(-6, -200, 14, 0); ctx.closePath(); fs('#8A6A42', 5);
  for (let i = 0; i < 6; i++) { const a = -Math.PI / 2 + (i - 2.5) * .55 + Math.sin(t * 2 + i) * .05; ctx.save(); ctx.translate(16, -380); ctx.rotate(a); P(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(80, -40, 170, 30); ctx.quadraticCurveTo(80, 10, 0, 0); ctx.closePath(); fs('#4E8A3E', 5); ctx.restore(); }
  ctx.restore();
}
function dunas(y, c1 = '#E2B36A', c2 = '#D29E52') { P(); ctx.moveTo(-200, y); ctx.bezierCurveTo(200, y - 120, 500, y + 20, 760, y - 60); ctx.bezierCurveTo(950, y - 110, 1100, y - 20, 1300, y - 40); ctx.lineTo(1300, 2200); ctx.lineTo(-200, 2200); ctx.closePath(); fs(c1, 5); P(); ctx.moveTo(-200, y + 160); ctx.bezierCurveTo(300, y + 60, 600, y + 200, 1300, y + 120); ctx.lineTo(1300, 2200); ctx.lineTo(-200, 2200); ctx.closePath(); fs(c2, 5); }
function casaBarro(x, yb, s, o = {}) {
  ctx.save(); ctx.translate(x, yb); ctx.scale(s, s); const c = o.cor || '#C99A62';
  forma(() => rr(-130, -200, 260, 200, 4), c, 6, tom(c, .86), () => ctx.rect(60, -210, 90, 220)); P(); ctx.rect(-150, -214, 300, 24); fs(tom(c, .9), 6);
  P(); rr(-30, -120, 60, 120, [30, 30, 0, 0]); fs('#5A3A22', 6); P(); rr(-100, -160, 44, 44, 4); fs(o.janela || '#3A2A1E', 5); P(); rr(56, -160, 44, 44, 4); fs(o.janela || '#3A2A1E', 5);
  if (o.cupula) { P(); ctx.moveTo(-80, -214); ctx.bezierCurveTo(-80, -330, 80, -330, 80, -214); ctx.closePath(); fs(o.cupula, 6); }
  ctx.restore();
}
function tvVelha(x, y, s, t, riscado) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  for (const l of [-1, 1]) { P(); ctx.moveTo(0, -230); ctx.lineTo(l * 120, -400); contorno(7, '#2A2A2A'); }
  P(); rr(-300, -230, 600, 440, 34); fs('#8A5A34', 8); P(); rr(-260, -190, 400, 360, 40); fs('#1A1A1A', 6);
  ctx.save(); P(); rr(-250, -180, 380, 340, 36); ctx.clip();
  const cores = ['#F4D03F', '#5DADE2', '#E74C3C', '#58D68D', '#AF7AC5', '#F5B041']; for (let i = 0; i < 6; i++) { ctx.fillStyle = cores[(i + Math.floor(t * 3)) % 6]; ctx.fillRect(-250 + i * 64, -180, 64, 340); }
  pessoa({ cabelo: 'mulher', corCabelo: '#E0A030', roupa: { tipo: 'blusa', cor: '#E85A8A' }, pele: PELE.clara, x: -60, y: 290, s: .6, t, expr: 'alegre', semSombra: true, bracoD: tt => 2.4 + Math.sin(tt * 8) * .4 });
  ctx.restore();
  for (const yy of [-110, -10, 90]) { P(); ell(220, yy, 28, 28); fs('#D9B068', 5); }
  P(); ctx.rect(-220, 210, 40, 70); fs('#5A3A22', 6); P(); ctx.rect(180, 210, 40, 70); fs('#5A3A22', 6);
  if (riscado > 0) { ctx.lineCap = 'round'; const k = riscado; ctx.lineWidth = 40; ctx.strokeStyle = '#E3312A'; P(); ctx.moveTo(-250, -180); ctx.lineTo(-250 + 380 * Math.min(1, k * 2), -180 + 340 * Math.min(1, k * 2)); ctx.stroke(); if (k > .5) { P(); ctx.moveTo(130, -180); ctx.lineTo(130 - 380 * (k - .5) * 2, -180 + 340 * (k - .5) * 2); ctx.stroke(); } }
  ctx.restore();
}
function parabolica(x, y, s, t) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  P(); ctx.moveTo(0, 0); ctx.lineTo(-40, 200); ctx.moveTo(0, 0); ctx.lineTo(40, 200); contorno(10, '#6A6A72');
  ctx.save(); ctx.rotate(-.5); P(); ell(0, -20, 170, 70); fs('#E4E6EA', 7); P(); ell(0, -24, 120, 46); contorno(4, '#B0B4BA'); P(); ctx.moveTo(0, -20); ctx.lineTo(0, -170); contorno(7, '#6A6A72'); P(); ell(0, -176, 16, 16); fs('#D8342A', 5); ctx.restore();
  for (let i = 0; i < 3; i++) { const k = ((t * .9 + i / 3) % 1); alfa(1 - k, () => { P(); ctx.arc(60, -260, 40 + k * 120, -1.2, -.1); contorno(7, '#FFE27A'); }); }
  ctx.restore();
}
function navio(x, y, s, t) {
  ctx.save(); ctx.translate(x, y + Math.sin(t * 2) * 6); ctx.scale(s, s); ctx.rotate(Math.sin(t * 1.6) * .02);
  const cores = ['#D8342A', '#3D7BD9', '#F2B33D', '#3E8A3A', '#8E44AD', '#E67E22'];
  for (let r = 0; r < 2; r++) for (let c = 0; c < 4; c++) { P(); rr(-230 + c * 115, -150 - r * 80, 110, 76, 4); fs(cores[(r * 4 + c) % 6], 5); }
  P(); rr(200, -260, 80, 120, 6); fs('#F0F0F0', 5);
  P(); ctx.moveTo(-320, -70); ctx.lineTo(320, -70); ctx.lineTo(260, 60); ctx.lineTo(-270, 60); ctx.closePath(); fs('#3A4250', 7); P(); ctx.rect(-300, -40, 600, 18); encher('#C2302A');
  ctx.restore();
}
function urna(x, y, s) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); P(); rr(-210, -160, 420, 320, 16); fs('#E9EAF0', 8); P(); rr(-110, -150, 220, 20, 8); encher('#2A2A30'); texto('VOTO', 0, 40, { size: 110, fonte: 'Anton', cor: '#2A3550', sombra: false }); ctx.restore(); }
function macoDinheiro(x, y, s) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); for (let i = 0; i < 3; i++) { P(); rr(-110, -40 - i * 34, 220, 60, 8); fs('#7FB06A', 6); P(); rr(-30, -44 - i * 34, 60, 68, 4); encher('#E8E0C0'); } texto('$', 0, -100, { size: 60, fonte: 'Anton', cor: '#2E5A24', sombra: false }); ctx.restore(); }
function grades(k, y0 = 300) { for (let x = 60; x < W; x += 120) { P(); rr(x - 14, lerp(-1600, y0, k), 28, 1600, 10); fs('#3A3A40', 6); } P(); ctx.rect(-100, lerp(-1600, y0, k) + 240, W + 200, 30); fs('#3A3A40', 6); }
function nuvemGas(x, y, r, k, sem) { if (k <= 0) return; const rnd = aleat(sem); for (let i = 0; i < 9; i++) { const a = rnd() * Math.PI * 2, d = rnd() * r * .7 * k, rr2 = (r * .4 + rnd() * r * .35) * eOut(clamp(k * 1.4)); alfa(.78, () => { P(); ell(x + Math.cos(a) * d * 1.4, y + Math.sin(a) * d * .45 - k * 30, rr2, rr2 * .8); encher(i % 2 ? '#C9CF4E' : '#A9B83E'); }); } }
function chaoAreia(y0, c = '#D9A75A') { ctx.fillStyle = c; ctx.fillRect(-200, y0, W + 400, H - y0 + 400); const r = aleat(21); for (let i = 0; i < 60; i++) { P(); ell(r() * 1300 - 100, y0 + r() * (H - y0 + 200), 4 + r() * 6, 3 + r() * 3); encher(tom(c, .82)); } }
function ceuNoite(t, c1 = '#0B1430', c2 = '#2A3A64', y1 = H) { const g = ctx.createLinearGradient(0, 0, 0, y1); g.addColorStop(0, c1); g.addColorStop(1, c2); ctx.fillStyle = g; ctx.fillRect(-200, -200, W + 400, H + 400); const r = aleat(4); for (let i = 0; i < 70; i++) { const x = r() * W, y = r() * 1300, a = .4 + .5 * Math.sin(t * 3 + i); P(); ell(x, y, 3, 3); encher(`rgba(255,255,255,${clamp(a)})`); } }
const ORDEM_EXEC = (() => { const r = aleat(13), a = [...Array(30).keys()]; for (let i = 29; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; })();
const fmt = n => n.toLocaleString('pt-BR');


// ================== peças novas do #3 (Stálin) ==================
const URSS = [[28, 70], [33, 69.5], [41, 67], [44, 68.5], [53, 68.5], [60, 69.8], [68, 69], [73, 72.5], [80, 73.5], [87, 75], [100, 77], [106, 77.5], [113, 73.7], [124, 73.5], [137, 71.5], [150, 71.5], [160, 70], [170, 70], [180, 69], [178, 65], [173, 61], [163, 59.8], [160, 53], [156, 51], [156, 57], [150, 59.5], [142, 59], [135, 54.5], [141, 52], [141, 47], [135, 43], [131, 42.5], [131, 45], [134, 48], [127, 50], [120, 53], [115, 49.8], [107, 50.3], [98, 52], [90, 50.5], [87, 49], [83, 47], [80, 45], [80, 42.5], [75, 40], [70, 39.5], [67, 37.4], [62, 36], [57, 38], [53, 37.4], [53, 40], [49, 41], [48, 39], [45, 39.5], [42, 41.5], [39.5, 44], [37, 45], [33.5, 44.5], [30, 45.5], [29, 47], [27, 48.3], [23.5, 49], [24, 52], [23.5, 54], [27, 56], [27.5, 57.5], [28, 59.5], [30, 60], [28.5, 61], [30, 63], [29.5, 66]];
const UCRANIA = [[22.2, 48.4], [24, 50.5], [24, 51.8], [30, 51.5], [32, 52.3], [34.5, 52.3], [36, 50.4], [40, 49.6], [40, 47.8], [38, 47], [35, 46.2], [36, 45.3], [33.5, 44.4], [32.5, 45.4], [30.8, 46.5], [29.6, 45.4], [28.2, 45.5], [28, 48], [26.6, 48.3]];
function projS(lon, lat, m) { return [m.x + (lon - m.lon) * m.k, m.y - (lat - m.lat) * m.k * 1.5]; }
function paisS(pts, m, cor, lw = 7) { const q = pts.map(([a, b]) => projS(a, b, m)); P(); poly(q.map(([x, y]) => [x + 8, y + 14])); encher('rgba(0,0,0,.35)'); P(); poly(q); fs(cor, lw); }
let BAND_SU = null;
function bandeiraBaseSU() {
  const c = document.createElement('canvas'); c.width = 600; c.height = 400; const g = c.getContext('2d'); const old = ctx; ctx = g;
  g.fillStyle = '#CC1A12'; g.fillRect(0, 0, 600, 400);
  estrela(100, 62, 24, null, 0); g.lineWidth = 5; g.strokeStyle = '#FFD23A'; g.stroke();
  g.beginPath(); g.arc(100, 152, 46, -1.1, 2.3); g.lineWidth = 15; g.strokeStyle = '#FFD23A'; g.lineCap = 'round'; g.stroke();
  g.beginPath(); g.moveTo(68, 190); g.lineTo(52, 210); g.lineWidth = 13; g.stroke();
  g.save(); g.translate(104, 150); g.rotate(-.78); g.fillStyle = '#FFD23A'; g.fillRect(-7, -56, 14, 116); g.fillRect(-30, -68, 60, 24); g.restore();
  ctx = old; return c;
}
function bandeiraSU(x, y, w, h, t) {
  if (!BAND_SU) BAND_SU = bandeiraBaseSU();
  P(); rr(x - 9, y - 16, 18, h * 3.2, 6); fs('#C9C9C9', 5); P(); ell(x, y - 18, 16, 16); fs(OURO, 5);
  const N = 40, sw = w / N;
  for (let i = 0; i < N; i++) { const k = i / N, off = Math.sin(k * 6 - t * 6) * 16 * k; ctx.drawImage(BAND_SU, i * 600 / N, 0, 600 / N + 1, 400, x + i * sw, y + off, sw + 1.2, h); const sh = Math.cos(k * 6 - t * 6) * k; if (sh > 0) { ctx.fillStyle = `rgba(0,0,0,${sh * .18})`; ctx.fillRect(x + i * sw, y + off, sw + 1.2, h); } }
  P(); ctx.moveTo(x, y); for (let i = 0; i <= N; i++) { const k = i / N; ctx.lineTo(x + i * sw, y + Math.sin(k * 6 - t * 6) * 16 * k); } for (let i = N; i >= 0; i--) { const k = i / N; ctx.lineTo(x + i * sw, y + h + Math.sin(k * 6 - t * 6) * 16 * k); } ctx.closePath(); contorno(6);
}
function retratoStalin(x, y, s, t, expr = 'neutro', o = {}) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  P(); rr(-130, -160, 260, 320, 10); fs('#C9962E', 7); P(); rr(-112, -142, 224, 284, 6); fs(o.fundo || '#B8322A', 6);
  ctx.save(); P(); rr(-112, -142, 224, 284, 6); ctx.clip(); pessoa({ ...STALIN, expr, x: 0, y: 330, s: .6, t, semSombra: true, semFumaca: true, semPiscar: o.semPiscar, olhosVermelhos: o.olhos || 0 }); ctx.restore();
  ctx.restore();
}
function vaca(x, y, s, t, o = {}) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s * (o.vira || 1), s); sombraChao(0, 0, 230, .2);
  const ph = o.anda ? t * o.anda * Math.PI * 2 : 0;
  for (const [lx, f] of [[-130, 0], [-80, Math.PI], [90, Math.PI], [140, 0]]) { const lift = o.anda ? Math.max(0, Math.sin(ph + f)) * 16 : 0; P(); rr(lx - 18, -150 - lift, 36, 150, 10); fs('#F4F1EA', 6); P(); rr(lx - 20, -30 - lift, 40, 30, 6); fs('#3A2A22', 5); }
  const ra = Math.sin(t * 3.2) * .45; ctx.save(); ctx.translate(-186, -280); ctx.rotate(.3 + ra); P(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(-30, 80, -10, 150); contorno(9); P(); ell(-10, 162, 14, 22); encher('#2E2622'); ctx.restore();
  const bob = o.anda ? Math.abs(Math.sin(ph)) * 6 : Math.sin(t * 2) * 3;
  ctx.save(); ctx.translate(0, -bob);
  P(); rr(-190, -300, 380, 180, 80); fs('#F4F1EA', 7);
  ctx.save(); P(); rr(-190, -300, 380, 180, 80); ctx.clip(); for (const [a, b, r] of [[-110, -250, 52], [40, -196, 62], [146, -272, 40]]) { P(); ell(a, b, r, r * .8); encher('#2E2622'); } ctx.restore();
  P(); rr(-190, -300, 380, 180, 80); contorno(7); P(); ell(60, -114, 40, 22); fs('#F2A7A0', 5);
  const ca = o.cabeca ?? Math.sin(t * 1.6) * .14;
  ctx.save(); ctx.translate(205, -270); ctx.rotate(ca);
  for (const l of [-1, 1]) { P(); ell(l * 72, -64, 36, 16, l * .4); fs('#F4F1EA', 5); P(); poly([[l * 36, -104], [l * 62, -152], [l * 16, -112]]); fs('#E8DCC0', 5); }
  P(); rr(-60, -112, 120, 150, 50); fs('#F4F1EA', 7);
  P(); rr(-58, -12, 116, 66, 30); fs('#F2B8A8', 6); for (const l of [-1, 1]) { P(); ell(l * 22, 18, 8, 10); encher('#6A3A30'); }
  for (const l of [-1, 1]) { P(); ell(l * 28, -60, 11, 13); encher(OL); P(); ell(l * 28 - 3, -64, 3.5, 3.5); encher('#fff'); }
  if (o.corda) { P(); ell(0, 30, 64, 16); contorno(6, '#9A7A4A'); }
  ctx.restore(); ctx.restore(); ctx.restore();
}
function vagao(x, yb, s, t, sem = 1) {
  ctx.save(); ctx.translate(x, yb); ctx.scale(s, s);
  for (const l of [-1, 1]) { P(); ell(l * 120, -26, 42, 42); fs('#2A2A2E', 6); ctx.save(); ctx.translate(l * 120, -26); ctx.rotate(t * 8); P(); ctx.moveTo(-30, 0); ctx.lineTo(30, 0); ctx.moveTo(0, -30); ctx.lineTo(0, 30); contorno(5, '#777'); ctx.restore(); }
  P(); rr(-200, -310, 400, 260, 8); fs('#8A4A2E', 7);
  ctx.strokeStyle = '#6E3A24'; ctx.lineWidth = 5; for (let i = -150; i <= 150; i += 50) { P(); ctx.moveTo(i, -300); ctx.lineTo(i, -60); ctx.stroke(); }
  P(); rr(-80, -262, 160, 82, 6); fs('#1A1410', 6);
  ctx.save(); P(); rr(-80, -262, 160, 82, 6); ctx.clip(); for (let i = 0; i < 3; i++) cabecinha(-50 + i * 50, -196 + Math.sin(t * 9 + i + sem) * 3, .44, [PELE.clara, PELE.media, PELE.clara][(i + sem) % 3], (i + sem) % 2 === 0, 0); ctx.restore();
  P(); rr(-210, -330, 420, 30, 8); fs('#5A3020', 6);
  ctx.restore();
}
function locomotiva(x, yb, s, t) {
  ctx.save(); ctx.translate(x, yb); ctx.scale(s, s);
  for (const l of [-130, 0, 130]) { P(); ell(l, -40, 56, 56); fs('#2A2A2E', 6); ctx.save(); ctx.translate(l, -40); ctx.rotate(t * 8); P(); ctx.moveTo(-40, 0); ctx.lineTo(40, 0); ctx.moveTo(0, -40); ctx.lineTo(0, 40); contorno(6, '#C2302A'); ctx.restore(); }
  P(); rr(-230, -280, 330, 200, 24); fs('#2E3238', 7); P(); rr(80, -400, 160, 320, 10); fs('#3A3E46', 7); P(); rr(112, -370, 90, 74, 6); fs('#F1D38E', 5);
  P(); rr(-200, -390, 70, 120, 6); fs('#2A2A2E', 6); estrela(-60, -180, 44, '#D8342A', 5);
  ctx.restore();
}
function trilhos(y) { P(); ctx.rect(-200, y, W + 400, 22); fs('#5A5A60', 5); for (let x = -200; x < W + 200; x += 70) { P(); ctx.rect(x, y + 18, 40, 22); fs('#5A3A22', 4); } }
function kremlin(yb, t) {
  for (const [x, r, cor] of [[350, 60, '#2E8A5A'], [450, 46, '#D8342A'], [700, 54, '#E6B23A']]) { P(); ctx.rect(x - 34, yb - 520, 68, 300); fs('#D9C9A8', 6); P(); ctx.moveTo(x - r, yb - 520); ctx.bezierCurveTo(x - r * 1.3, yb - 600, x - 8, yb - 640, x, yb - 690); ctx.bezierCurveTo(x + 8, yb - 640, x + r * 1.3, yb - 600, x + r, yb - 520); ctx.closePath(); fs(cor, 6); ctx.strokeStyle = tom(cor, .7); ctx.lineWidth = 4; for (const k of [-.5, 0, .5]) { P(); ctx.moveTo(x + k * r, yb - 520); ctx.quadraticCurveTo(x + k * r * 1.2, yb - 600, x, yb - 686); ctx.stroke(); } }
  P(); ctx.rect(-200, yb - 220, W + 400, 260); fs('#B0402E', 7);
  for (let x = -180; x < W + 200; x += 70) { P(); poly([[x, yb - 218], [x + 8, yb - 270], [x + 22, yb - 250], [x + 36, yb - 270], [x + 44, yb - 218]]); fs('#B0402E', 5); }
  for (const [x, h] of [[150, 540], [560, 680], [930, 500]]) {
    P(); ctx.rect(x - 72, yb - h, 144, h); fs('#BC4632', 7);
    P(); ctx.rect(x - 52, yb - h - 140, 104, 140); fs('#C65640', 7);
    P(); poly([[x - 62, yb - h - 140], [x, yb - h - 380], [x + 62, yb - h - 140]]); fs('#3E7A4A', 7);
    P(); rr(x - 28, yb - h + 60, 56, 84, [28, 28, 0, 0]); fs('#F1D38E', 5);
    const g = .6 + .4 * Math.sin(t * 3 + x); brilho(x, yb - h - 410, 100, 'rgba(255,60,40,1)', .45 * g); estrela(x, yb - h - 410, 46, '#E3312A', 6);
  }
}
function carroPreto(x, yb, s, t, farol = 1, roda = 0) {
  ctx.save(); ctx.translate(x, yb); ctx.scale(s, s);
  if (farol > 0) { ctx.save(); ctx.globalAlpha = .32 * farol; const g = ctx.createLinearGradient(260, 0, 950, 0); g.addColorStop(0, 'rgba(255,240,180,1)'); g.addColorStop(1, 'rgba(255,240,180,0)'); P(); poly([[250, -150], [950, -330], [950, 60]]); encher(g); ctx.restore(); }
  P(); ctx.moveTo(-290, -60); ctx.lineTo(-290, -150); ctx.quadraticCurveTo(-270, -190, -190, -200); ctx.lineTo(-130, -300); ctx.quadraticCurveTo(0, -322, 110, -300); ctx.lineTo(170, -200); ctx.quadraticCurveTo(275, -190, 288, -140); ctx.lineTo(288, -60); ctx.closePath(); fs('#16181C', 7);
  P(); poly([[-110, -285], [-20, -292], [-20, -205], [-160, -205]]); fs('#3A4250', 5); P(); poly([[0, -292], [100, -286], [150, -205], [0, -205]]); fs('#3A4250', 5);
  P(); ctx.moveTo(-290, -130); ctx.lineTo(288, -130); contorno(4, '#3A3E46');
  P(); ell(268, -150, 18, 22); fs(farol > 0 ? '#FFF3B0' : '#888', 5);
  for (const l of [-175, 175]) { P(); ell(l, -50, 58, 58); fs('#0C0C0E', 7); ctx.save(); ctx.translate(l, -50); ctx.rotate(roda); P(); ctx.moveTo(-30, 0); ctx.lineTo(30, 0); ctx.moveTo(0, -30); ctx.lineTo(0, 30); contorno(6, '#6A6A70'); ctx.restore(); }
  ctx.restore();
}
function torreVigia(x, yb, s, t) {
  ctx.save(); ctx.translate(x, yb); ctx.scale(s, s);
  for (const [a, b] of [[-90, -60], [90, 60]]) { P(); ctx.moveTo(a, 0); ctx.lineTo(b, -420); contorno(16, '#6A4A2E'); }
  P(); ctx.moveTo(-82, -60); ctx.lineTo(66, -330); ctx.moveTo(82, -60); ctx.lineTo(-66, -330); contorno(9, '#6A4A2E');
  P(); rr(-110, -560, 220, 150, 6); fs('#8A6A42', 7); P(); rr(-82, -540, 164, 72, 4); fs('#2A1E16', 5);
  ctx.save(); P(); rr(-82, -540, 164, 72, 4); ctx.clip(); cabecinha(Math.sin(t * 1.4) * 40, -486, .55, PELE.clara, false, 0); P(); rr(Math.sin(t * 1.4) * 40 - 34, -540, 68, 20, 4); encher('#2F55A4'); ctx.restore();
  P(); poly([[-150, -556], [0, -660], [150, -556]]); fs('#5A3A22', 7);
  ctx.restore();
}
function neve(t, n = 90, sem = 9, a = 1) { const r = aleat(sem); ctx.save(); ctx.globalAlpha = a; ctx.fillStyle = '#fff'; for (let i = 0; i < n; i++) { const x0 = r() * 1400 - 160, v = 90 + r() * 170, rr2 = 4 + r() * 8, f = r() * 10, y = ((r() * 2300 + t * v) % 2300) - 180, x = x0 + Math.sin(t * 1.5 + f) * 34; P(); ell(x, y, rr2, rr2); ctx.fill(); } ctx.restore(); }
function arame(y) { ctx.strokeStyle = '#3A3A40'; ctx.lineWidth = 4; for (let k = 0; k < 3; k++) { const yy = y + k * 44; P(); ctx.moveTo(-200, yy); ctx.lineTo(W + 200, yy); ctx.stroke(); for (let x = -180; x < W + 200; x += 46) { P(); ctx.moveTo(x - 9, yy - 9); ctx.lineTo(x + 9, yy + 9); ctx.moveTo(x + 9, yy - 9); ctx.lineTo(x - 9, yy + 9); ctx.stroke(); } } for (let x = -100; x < W + 200; x += 260) { P(); rr(x - 12, y - 40, 24, 200, 4); fs('#5A4030', 5); } }
function trigal(y0, t, colhido = 0, cor = '#E7B94A') {
  ctx.fillStyle = colhido ? '#C9A35A' : tom(cor, .82); ctx.fillRect(-200, y0, W + 400, H - y0 + 400);
  for (let r = 0; r < 8; r++) { const y = y0 + 30 + r * 72, s = .6 + r * .13; for (let x = -180 + (r % 2) * 40; x < W + 180; x += 78 * s) { const sw = Math.sin(t * 2.2 + x * .011 + r) * 10 * s, h = (colhido ? 26 : 110) * s; P(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x + sw * .5, y - h * .5, x + sw, y - h); contorno(5 * s, tom(cor, .66)); if (!colhido) { P(); ell(x + sw, y - h - 14 * s, 9 * s, 22 * s, sw * .02); fs(cor, 3 * s); } } }
}
function espiga(rot = 0, s = 1) { ctx.save(); ctx.rotate(rot); ctx.scale(s, s); P(); ctx.moveTo(0, 0); ctx.lineTo(0, -90); contorno(6, '#B8872E'); for (let i = 0; i < 5; i++) for (const l of [-1, 1]) { P(); ell(l * 9, -60 - i * 14, 7, 12, l * .5); fs('#F2C24A', 3); } ctx.restore(); }
function arvoreSeca(x, yb, s) { ctx.save(); ctx.translate(x, yb); ctx.scale(s, s); ctx.lineCap = 'round'; P(); ctx.moveTo(0, 0); ctx.lineTo(6, -300); ctx.moveTo(4, -180); ctx.lineTo(-80, -280); ctx.moveTo(6, -240); ctx.lineTo(90, -330); ctx.moveTo(-40, -230); ctx.lineTo(-60, -320); contorno(18, '#4A3A30'); ctx.restore(); }
function cancela(x, yb, k) { P(); rr(x - 20, yb - 200, 40, 200, 6); fs('#5A5A60', 6); ctx.save(); ctx.translate(x, yb - 170); ctx.rotate(-k * 1.2); for (let i = 0; i < 8; i++) { P(); ctx.rect(i * 90, -16, 90, 32); fs(i % 2 ? '#F4F1EA' : '#D8342A', 5); } ctx.restore(); }
function relogio(x, y, r, horas) { P(); ell(x + 6, y + 10, r, r); encher('rgba(0,0,0,.3)'); P(); ell(x, y, r, r); fs('#F6EEDC', 8); for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; P(); ctx.moveTo(x + Math.cos(a) * r * .78, y + Math.sin(a) * r * .78); ctx.lineTo(x + Math.cos(a) * r * .92, y + Math.sin(a) * r * .92); contorno(6); } const am = horas * Math.PI * 2 - Math.PI / 2, ah = horas / 12 * Math.PI * 2 - Math.PI / 2; P(); ctx.moveTo(x, y); ctx.lineTo(x + Math.cos(ah) * r * .5, y + Math.sin(ah) * r * .5); contorno(14); P(); ctx.moveTo(x, y); ctx.lineTo(x + Math.cos(am) * r * .76, y + Math.sin(am) * r * .76); contorno(9, '#C2302A'); P(); ell(x, y, 12, 12); encher(OL); }
function mala(x, yb, s) { ctx.save(); ctx.translate(x, yb); ctx.scale(s, s); P(); rr(-44, -236, 88, 56, 22); contorno(12, '#4A2E1E'); P(); rr(-150, -200, 300, 200, 18); fs('#8A5A36', 7); for (const l of [-1, 1]) { P(); ctx.rect(l * 90 - 12, -200, 24, 200); fs('#5A3A22', 4); } P(); rr(-22, -124, 44, 26, 4); fs(OURO, 4); ctx.restore(); }
function gota(x, y, t, f) { const k = ((t * 1.3 + f) % 1); alfa(1 - k, () => { P(); ctx.moveTo(x, y + k * 60 - 16); ctx.quadraticCurveTo(x + 12, y + k * 60 + 6, x, y + k * 60 + 12); ctx.quadraticCurveTo(x - 12, y + k * 60 + 6, x, y + k * 60 - 16); fs('#8FD0F2', 3); }); }
function barracao(x, yb, s) { ctx.save(); ctx.translate(x, yb); ctx.scale(s, s); P(); rr(-260, -200, 520, 200, 4); fs('#6A5240', 7); ctx.strokeStyle = '#54402E'; ctx.lineWidth = 4; for (let y = -170; y < 0; y += 34) { P(); ctx.moveTo(-260, y); ctx.lineTo(260, y); ctx.stroke(); } P(); poly([[-290, -196], [0, -300], [290, -196]]); fs('#F4F4F8', 7); for (const l of [-160, 0, 160]) { P(); rr(l - 30, -150, 60, 46, 4); fs('#F1D38E', 5); } ctx.restore(); }
function cama(x, yb, s) { ctx.save(); ctx.translate(x, yb); ctx.scale(s, s); P(); rr(-360, -150, 720, 110, 14); fs('#7A5034', 7); P(); rr(-340, -230, 680, 90, 30); fs('#E8E2D2', 6); P(); rr(-380, -330, 50, 330, 10); fs('#6A4028', 6); P(); rr(330, -260, 50, 260, 10); fs('#6A4028', 6); ctx.restore(); }
function telegrama(x, y, rot, linhasTxt, k, titulo = 'TELEGRAMA') { papel(x, y, 820, 560, rot, () => { P(); ctx.rect(-410, -280, 820, 80); encher('#D9C9A0'); texto(titulo, 0, -240, { size: 52, fonte: 'Anton', cor: '#7A2A1E', sombra: false, esp: 4 }); const tot = linhasTxt.join('').length; let usado = 0; linhasTxt.forEach((l, i) => { const n = clamp(Math.round(k * tot) - usado, 0, l.length); usado += l.length; if (n > 0) texto(l.slice(0, n), -360, -130 + i * 78, { size: 50, cor: '#2A2018', align: 'left', sombra: false }); }); }, '#F4ECD8'); }
function fotoCanal(x, y, s, t, some = 0) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  P(); rr(-440 + 10, -360 + 14, 880, 720, 12); encher('rgba(0,0,0,.4)'); P(); rr(-440, -360, 880, 720, 12); fs('#F3EAD6', 7);
  ctx.save(); P(); ctx.rect(-400, -320, 800, 560); ctx.clip(); ctx.filter = 'grayscale(1) sepia(.5)';
  const g = ctx.createLinearGradient(0, -320, 0, 60); g.addColorStop(0, '#C8D2DA'); g.addColorStop(1, '#EEF0F0'); ctx.fillStyle = g; ctx.fillRect(-400, -320, 800, 400);
  ctx.fillStyle = '#7A8A96'; ctx.fillRect(-400, 40, 800, 200); ctx.strokeStyle = '#A8B4BC'; ctx.lineWidth = 4; for (let i = 0; i < 7; i++) { const yy = 60 + i * 26, off = (t * 40 + i * 50) % 120; P(); for (let xx = -420 + off; xx < 420; xx += 120) { ctx.moveTo(xx, yy); ctx.lineTo(xx + 50, yy); } ctx.stroke(); }
  P(); ctx.rect(-400, 10, 800, 30); fs('#8E8A80', 4); for (let xx = -380; xx < 400; xx += 56) { P(); rr(xx, -80, 18, 92, 6); fs('#9E9A90', 3); } P(); ctx.rect(-400, -96, 800, 22); fs('#8E8A80', 4);
  pessoa({ ...STALIN, x: -130, y: 250, s: .78, t, expr: 'neutro', semSombra: true, semFumaca: true, olhar: [1, 0], bracoE: .1, bracoD: .1 });
  alfa(1 - some, () => pessoa({ ...IEJOV, x: 180, y: 215, s: .62, t, expr: 'sorriso', semSombra: true, olhar: [-1, 0], bracoE: .1, bracoD: .1, fase: 2 }));
  ctx.filter = 'none'; ctx.restore();
  if (some > 0 && some < 1) { const bx = 180 + Math.sin(some * 18) * 90, by = -60 + some * 260; brilho(bx, by, 120, 'rgba(255,255,255,1)', .6); ctx.save(); ctx.translate(bx, by); ctx.rotate(-.6); P(); rr(-34, -120, 68, 150, 10); fs('#E8B0A0', 5); P(); rr(-34, -120, 68, 50, 10); fs('#3D7BD9', 5); ctx.restore(); }
  ctx.restore();
}
function cabecaGrade(n, t, cols = 6, rows = 5, y0 = 470, sem = 1, mortosK = null) {
  const peles = [PELE.clara, PELE.media, PELE.clara];
  for (let idx = 0; idx < cols * rows; idx++) { const c = idx % cols, r = Math.floor(idx / cols), ap = mortosK ? 1 : clamp(n - idx); if (ap <= 0) continue; const morto = mortosK ? mortosK(idx) : 0; escalaEm(130 + c * 164, y0 + r * 142, mortosK ? 1 : eBack(ap), () => cabecinha(130 + c * 164, y0 + r * 142, .9, peles[(idx + sem) % 3], (idx + sem) % 2 === 0, morto)); }
}
function fila(y, s, n, sem, t, palmas, expr, sopra) { const r = aleat(sem); for (let i = 0; i < n; i++) { const x = (i + .5) * W / n + (r() - .5) * 40, f = r() * 6; pessoa({ ...POVO[(i + sem) % POVO.length], x, y: y + r() * 20, s, t, fase: f, expr: expr, bracoE: palmas ? (tt => 1.0 + Math.abs(Math.sin(tt * 9 + f)) * .5) : .2, bracoD: palmas ? (tt => 1.0 + Math.abs(Math.sin(tt * 9 + f)) * .5) : .2, semSombra: true }); if (sopra) gota(x + 90 * s, y - 520 * s, t, f); } }
function caixaAno(ano, t, t0, y = 1530) { escalaEm(540, y, pulo(t, t0, .35), () => { P(); rr(380, y - 80, 320, 160, 22); fs('#1B1712', 0); P(); rr(388, y - 72, 304, 144, 16); contorno(5, OURO); texto(ano, 540, y + 4, { size: 120, fonte: 'Anton', cor: '#fff', sombra: false }); }); }
function campo(t, cinza = 0) {
  ceuDia(cinza ? '#8E949A' : '#A9D2E6', cinza ? '#C2BCAE' : '#F4E7C6', 1150); nuvens(t * (cinza ? 1.8 : 1), [[100, 260, 1.1, 30], [700, 380, .8, 22], [1200, 200, 1.3, 26]]);
  morros(1160, cinza ? '#8E8E78' : '#8DB46A', cinza ? '#7A7A66' : '#6E9A4F');
}

// ---------- objetos ----------
function retratoDe(pp, x, y, s, t, o = {}) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  P(); rr(-130 + 8, -160 + 12, 260, 320, 10); encher('rgba(0,0,0,.3)');
  P(); rr(-130, -160, 260, 320, 10); fs('#C9962E', 7); P(); rr(-112, -142, 224, 284, 6); fs(o.fundo || '#7FA6CF', 6);
  ctx.save(); P(); rr(-112, -142, 224, 284, 6); ctx.clip(); brilho(0, -40, 200, 'rgba(255,255,255,1)', .35);
  pessoa({ ...pp, expr: o.expr || pp.expr || 'sorriso', x: 0, y: 330, s: .6, t, semSombra: true, semPiscar: true, olhosVermelhos: o.olhos || 0 }); ctx.restore();
  if (o.luto) { ctx.lineCap = 'round'; P(); ctx.moveTo(-130, -60); ctx.lineTo(-40, -160); contorno(30, '#111'); P(); ctx.moveTo(130, -60); ctx.lineTo(40, -160); contorno(30, '#111'); }
  if (o.sujo) { alfa(o.sujo, () => { ctx.fillStyle = 'rgba(120,100,70,.5)'; ctx.fillRect(-112, -142, 224, 284); }); }
  ctx.restore();
}
function flores(x, y, s, t, fase = 0) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); P(); ctx.moveTo(0, 0); ctx.lineTo(0, -90); contorno(7, '#3E7A3A'); const cores = ['#F2F2F2', '#F4D03F', '#F2F2F2', '#E8E0C8']; for (let i = 0; i < 5; i++) { const a = i * Math.PI * 2 / 5 + Math.sin(t * 2 + fase) * .1; P(); ell(Math.cos(a) * 22, -100 + Math.sin(a) * 22, 18, 18); fs(cores[(i + fase) % 4], 4); } P(); ell(0, -100, 14, 14); fs(OURO, 4); ctx.restore(); }
function predioNK(x, yb, w, h, cor, titulo, t) {
  P(); rr(x - w / 2 + 10, yb - h + 12, w, h, 6); encher('rgba(0,0,0,.25)'); P(); rr(x - w / 2, yb - h, w, h, 6); fs(cor, 7);
  for (let r = 0; r < Math.floor((h - 140) / 110); r++) for (let c = 0; c < Math.floor((w - 40) / 90); c++) { P(); rr(x - w / 2 + 34 + c * 90, yb - h + 120 + r * 110, 50, 66, 4); fs('#CFE0EE', 4); }
  cartao(titulo, x, yb - h + 55, { size: 44 });
}
function bancada(y0, y1, cor = '#7A5034') { P(); rr(-60, y0, W + 120, y1 - y0, 10); fs(cor, 7); ctx.fillStyle = tom(cor, .8); ctx.fillRect(-60, y0 + 24, W + 120, 10); }
function pano(t) { ctx.save(); ctx.rotate(Math.sin(t * 9) * .3); P(); rr(-34, -30, 68, 56, 10); fs('#F4F4F0', 5); ctx.restore(); }
function caderno() { ctx.save(); ctx.rotate(-.3); P(); rr(-46, -66, 92, 120, 6); fs('#D8342A', 5); P(); rr(-36, -56, 72, 100, 4); fs('#F6EFDE', 3); linhas(-26, -36, 4, 50, 20, '#B9B0A0'); ctx.restore(); }
function lupa() { ctx.save(); ctx.rotate(-.5); P(); rr(-8, -10, 16, 70, 6); fs('#4A3020', 5); P(); ell(0, -50, 40, 40); fs('rgba(200,230,255,.6)', 8); ctx.restore(); }
function tvNK(x, y, s, t, o = {}) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  P(); rr(-300 + 10, -230 + 14, 600, 440, 34); encher('rgba(0,0,0,.3)');
  P(); rr(-300, -230, 600, 440, 34); fs('#5A4E46', 8); P(); rr(-260, -190, 400, 360, 30); fs('#111', 6);
  ctx.save(); P(); rr(-250, -180, 380, 340, 26); ctx.clip(); ctx.fillStyle = '#1C2C44'; ctx.fillRect(-250, -180, 380, 340);
  if (o.conteudo) o.conteudo(); else bandeiraNK(-215, -110, 310, 155, t, false);
  ctx.fillStyle = 'rgba(255,255,255,.06)'; for (let yy = -180 + (t * 120) % 12; yy < 160; yy += 12) ctx.fillRect(-250, yy, 380, 4);
  brilho(-60, -10, 260, 'rgba(160,200,255,1)', .12 + .05 * Math.sin(t * 13)); ctx.restore();
  const giro = o.giro ? Math.sin(t * 10) * .12 : 0;
  for (const [yy, rot] of [[-90, giro], [30, 0]]) { ctx.save(); ctx.translate(220, yy); ctx.rotate(rot); P(); ell(0, 0, 32, 32); fs('#D9B068', 5); P(); ctx.moveTo(0, 0); ctx.lineTo(0, -28); contorno(6); ctx.restore(); }
  if (o.lacre) { ctx.save(); ctx.translate(220, -90); ctx.rotate(.5); P(); rr(-70, -16, 140, 32, 4); fs('#F4ECD8', 4); P(); ell(0, 0, 20, 20); fs('#C2302A', 4); ctx.restore(); }
  P(); ctx.rect(-220, 210, 40, 60); fs('#3A2A20', 6); P(); ctx.rect(180, 210, 40, 60); fs('#3A2A20', 6);
  ctx.restore();
}
function radioNK(x, y, s, t, lacre) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  P(); rr(-330 + 10, -140 + 14, 660, 280, 30); encher('rgba(0,0,0,.3)'); P(); rr(-330, -140, 660, 280, 30); fs('#8A5A34', 8);
  ctx.save(); P(); rr(-290, -100, 300, 200, 18); ctx.clip(); ctx.fillStyle = '#5A3A22'; ctx.fillRect(-290, -100, 300, 200); ctx.strokeStyle = '#3A2414'; ctx.lineWidth = 8; for (let xx = -280; xx < 10; xx += 24) { P(); ctx.moveTo(xx, -100); ctx.lineTo(xx, 100); ctx.stroke(); } ctx.restore();
  P(); rr(40, -90, 250, 70, 10); fs('#F2E2B0', 5); for (let i = 0; i < 9; i++) { P(); ctx.moveTo(60 + i * 26, -66); ctx.lineTo(60 + i * 26, -46); contorno(3); }
  P(); ctx.moveTo(110, -86); ctx.lineTo(110, -24); contorno(6, '#D8342A');
  texto('SÓ 1 ESTAÇÃO', 165, 20, { size: 30, cor: '#2A1C17', sombra: false });
  P(); ell(165, 80, 30, 30); fs('#D9B068', 5);
  if (lacre) { ctx.save(); ctx.translate(165, -56); ctx.rotate(-.35); P(); rr(-150, -18, 300, 36, 4); fs('#F4ECD8', 4); P(); ell(0, 0, 22, 22); fs('#C2302A', 4); ctx.restore(); }
  ctx.restore();
}
function monitor(x, y, s, t, conteudo) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  P(); rr(-60, 300, 120, 120, 6); fs('#8A8A90', 6); P(); rr(-200, 410, 400, 40, 12); fs('#7A7A80', 6);
  P(); rr(-420 + 10, -300 + 14, 840, 600, 30); encher('rgba(0,0,0,.3)'); P(); rr(-420, -300, 840, 600, 30); fs('#C9C4B8', 8);
  ctx.save(); P(); rr(-380, -260, 760, 520, 14); ctx.clip(); ctx.fillStyle = '#F2F4F8'; ctx.fillRect(-380, -260, 760, 520); conteudo(); ctx.restore();
  P(); rr(-380, -260, 760, 520, 14); contorno(6);
  ctx.restore();
}
function globo(x, y, r, t, k) {
  P(); ell(x, y, r, r); fs('#3D7BD9', 7); ctx.save(); P(); ell(x, y, r, r); ctx.clip();
  ctx.fillStyle = '#58B26A'; for (const [a, b, c, d] of [[-.5, -.3, .35, .25], [.3, .1, .3, .4], [-.2, .5, .25, .2], [.6, -.5, .2, .15]]) { P(); ell(x + ((a + t * .08) % 1.4 - .2) * r, y + b * r, c * r, d * r); ctx.fill(); }
  ctx.restore(); P(); ell(x, y, r, r); contorno(7);
  if (k > 0) escalaEm(x + r * .55, y + r * .5, eBack(k), () => { const cx = x + r * .55, cy = y + r * .5; P(); ctx.arc(cx, cy - 46, 40, Math.PI, 0); contorno(18, '#6A6A70'); P(); rr(cx - 62, cy - 50, 124, 104, 14); fs(OURO, 7); P(); ell(cx, cy - 6, 12, 12); encher(OL); P(); ctx.rect(cx - 5, cy, 10, 30); encher(OL); });
}
function cobertor(x, y, s, cor = '#5A6E9A') { // cobertor por cima do corpo e da cabeça, com o rosto de fora
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  P(); ctx.moveTo(-300, 40); ctx.bezierCurveTo(-320, -300, -190, -640, 0, -650); ctx.bezierCurveTo(190, -640, 320, -300, 300, 40); ctx.closePath(); ell(0, -430, 118, 112); ctx.fillStyle = cor; ctx.fill('evenodd');
  P(); ctx.moveTo(-300, 40); ctx.bezierCurveTo(-320, -300, -190, -640, 0, -650); ctx.bezierCurveTo(190, -640, 320, -300, 300, 40); ctx.closePath(); contorno(8); P(); ell(0, -430, 118, 112); contorno(7);
  ctx.strokeStyle = tom(cor, .8); ctx.lineWidth = 5; for (const [a, b] of [[-200, -100], [180, -160], [-120, -260], [140, -330]]) { P(); ctx.moveTo(a, b); ctx.quadraticCurveTo(a + 40, b + 40, a + 20, b + 100); ctx.stroke(); }
  ctx.restore();
}
function arquibancada(t, y0 = 380, y1 = 1150) {
  const r = aleat(8); ctx.fillStyle = '#7A7E86'; ctx.fillRect(-200, y0 - 40, W + 400, y1 - y0 + 60);
  for (let row = 0, y = y0; y < y1; y += 96, row++) { ctx.fillStyle = row % 2 ? '#8A8E96' : '#6E727A'; ctx.fillRect(-200, y + 40, W + 400, 22); for (let x = -40 + (row % 2) * 50; x < W + 60; x += 100) { const b = Math.sin(t * 2 + x * .03 + row) * 3; cabecinha(x, y + b, .62, r() > .5 ? PELE.clara : PELE.media, false, 0); } }
}
function gramado(y0) { ctx.fillStyle = '#5E9A4E'; ctx.fillRect(-200, y0, W + 400, H - y0 + 400); ctx.fillStyle = '#6AA85A'; for (let x = -200; x < W + 200; x += 160) ctx.fillRect(x, y0, 80, H - y0 + 400); }
function rio(y0, y1, t, cor = '#1E3A5E') { ctx.fillStyle = cor; ctx.fillRect(-200, y0, W + 400, y1 - y0); ctx.strokeStyle = 'rgba(180,210,255,.35)'; ctx.lineWidth = 5; for (let i = 0; i < 9; i++) { const yy = y0 + 20 + i * (y1 - y0 - 30) / 9, off = (t * (40 + i * 6) + i * 90) % 220; P(); for (let x = -220 + off; x < W + 200; x += 220) { ctx.moveTo(x, yy); ctx.quadraticCurveTo(x + 30, yy - 10, x + 70, yy); } ctx.stroke(); } }
function luzesCidade(x0, x1, y0, y1, n, sem, t, cor = '#FFD27A') { const r = aleat(sem); for (let i = 0; i < n; i++) { const x = lerp(x0, x1, r()), y = lerp(y0, y1, r()), a = .55 + .45 * Math.sin(t * 3 + i); brilho(x, y, 22, 'rgba(255,210,120,1)', .25 * a); P(); ell(x, y, 5, 5); encher(cor); } }
function issNave(x, y, s) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); P(); ctx.rect(-110, -6, 220, 12); fs('#BFC6CE', 3); for (const l of [-1, 1]) { P(); ctx.rect(l * 110 - 30, -60, 60, 120); fs('#3D5FA8', 3); ctx.strokeStyle = '#8AA8E0'; ctx.lineWidth = 2; P(); ctx.moveTo(l * 110, -60); ctx.lineTo(l * 110, 60); ctx.stroke(); } P(); rr(-30, -20, 60, 40, 8); fs('#E8ECEF', 3); ctx.restore(); }
function painelVoos(x, y, t) {
  P(); rr(x - 450 + 10, y - 190 + 14, 900, 380, 16); encher('rgba(0,0,0,.35)'); P(); rr(x - 450, y - 190, 900, 380, 16); fs('#14161C', 7);
  texto('PARTIDAS', x - 400, y - 140, { size: 44, cor: '#fff', align: 'left', sombra: false, esp: 4 });
  const dest = ['MACAU', 'SINGAPURA', 'BANGCOC', 'JACARTA'];
  dest.forEach((d, i) => { const yy = y - 60 + i * 70; texto(d, x - 400, yy, { size: 46, cor: '#F2C24A', align: 'left', sombra: false, esp: 2 }); const pisca = i === 0 && Math.sin(t * 8) > 0; texto(i === 0 ? 'EMBARQUE' : 'NO HORÁRIO', x + 400, yy, { size: 40, cor: pisca ? '#7CFF8A' : '#F2C24A', align: 'right', sombra: false }); });
}
function totem(x, yb, s) { ctx.save(); ctx.translate(x, yb); ctx.scale(s, s); P(); rr(-90, -420, 180, 420, 16); fs('#D9DDE3', 7); P(); rr(-66, -390, 132, 110, 8); fs('#3D7BD9', 5); texto('CHECK-IN', 0, -335, { size: 28, cor: '#fff', sombra: false }); P(); rr(-50, -240, 100, 14, 4); encher('#555'); ctx.restore(); }
function piso(y0, c1 = '#D8D4CC', c2 = '#C8C2B8') { ctx.fillStyle = c1; ctx.fillRect(-200, y0, W + 400, H - y0 + 400); ctx.fillStyle = c2; for (let r = 0, y = y0; y < H + 200; y += 90, r++) for (let x = -200 + (r % 2) * 90; x < W + 200; x += 180) ctx.fillRect(x, y, 90, 90); }
function celular(x, y, s, conteudo) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  P(); rr(-280 + 14, -520 + 18, 560, 1040, 70); encher('rgba(0,0,0,.4)'); P(); rr(-280, -520, 560, 1040, 70); fs('#1A1A1E', 8);
  ctx.save(); P(); rr(-250, -480, 500, 960, 50); ctx.clip(); conteudo(); ctx.restore(); P(); rr(-250, -480, 500, 960, 50); contorno(5, '#333');
  P(); rr(-60, -500, 120, 22, 11); encher('#000');
  ctx.restore();
}
function maoSegura(x, y, s) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); P(); rr(-90, -60, 180, 420, 80); fs(PELE.clara, 7); for (let i = 0; i < 4; i++) { P(); rr(-150, -10 + i * 70, 120, 60, 30); fs(PELE.clara, 6); } ctx.restore(); }
function carteira(x, yb, s) { ctx.save(); ctx.translate(x, yb); ctx.scale(s, s); P(); rr(-110, -200, 30, 200, 6); fs('#6A4428', 6); P(); rr(80, -200, 30, 200, 6); fs('#6A4428', 6); P(); rr(-130, -260, 260, 60, 10); fs('#8A5A36', 6); ctx.restore(); }


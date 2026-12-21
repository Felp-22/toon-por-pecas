'use strict';
// ---------- mapa (contornos aproximados) ----------
const ROMENIA = [[22.7, 47.9], [24.0, 47.95], [24.9, 47.7], [26.6, 48.25], [27.5, 47.5], [28.1, 46.9], [28.2, 46.4], [28.1, 45.6], [28.7, 45.3], [29.7, 45.2], [29.6, 44.8], [28.6, 44.3], [28.6, 43.75], [27.9, 43.98], [27.0, 44.15], [25.6, 43.65], [24.1, 43.7], [22.9, 43.85], [22.4, 44.5], [22.0, 44.6], [21.4, 44.8], [21.4, 45.2], [20.7, 45.7], [20.3, 46.1], [21.2, 46.4], [21.6, 47.0], [22.1, 47.6]];
const HUNGRIA = [[16.1, 46.85], [16.5, 47.7], [17.1, 48.0], [17.8, 47.75], [18.8, 47.9], [19.6, 48.2], [20.5, 48.55], [21.7, 48.4], [22.1, 48.4], [22.7, 47.9], [22.1, 47.6], [21.6, 47.0], [21.2, 46.4], [20.3, 46.1], [19.6, 46.2], [18.8, 45.9], [17.6, 45.95], [16.9, 46.4]];
const IUGOSLAVIA = [[18.8, 45.9], [19.6, 46.2], [20.3, 46.1], [20.7, 45.7], [21.4, 45.2], [21.4, 44.8], [22.0, 44.6], [22.4, 44.5], [22.9, 43.85], [22.4, 43.0], [22.5, 42.3], [21.5, 42.2], [20.6, 41.9], [20.0, 42.6], [19.2, 43.5], [18.5, 44.0], [17.5, 44.8], [16.5, 45.2], [17.6, 45.95]];
const BULGARIA = [[22.9, 43.85], [24.1, 43.7], [25.6, 43.65], [27.0, 44.15], [27.9, 43.98], [28.6, 43.75], [28.0, 43.2], [27.9, 42.5], [28.0, 42.0], [26.4, 41.8], [25.3, 41.25], [24.0, 41.5], [22.9, 41.35], [22.4, 42.3], [22.4, 43.0]];
const URSS_SUL = [[22.1, 48.4], [22.7, 47.9], [24.0, 47.95], [24.9, 47.7], [26.6, 48.25], [27.5, 47.5], [28.1, 46.9], [28.2, 46.4], [28.1, 45.6], [28.7, 45.3], [29.7, 45.2], [30.5, 46.0], [31.5, 46.6], [33.0, 46.0], [35.0, 46.5], [36.0, 49.5], [30.0, 50.5], [24.0, 50.5], [22.5, 49.5]];
const MAR_NEGRO = [[29.7, 45.2], [30.5, 46.0], [31.5, 46.6], [33.0, 46.0], [35.0, 45.0], [37.5, 44.0], [37.5, 40.5], [29.0, 40.9], [28.0, 42.0], [27.9, 42.5], [28.0, 43.2], [28.6, 43.75], [28.6, 44.3], [29.6, 44.8]];
const MAPA_R = { x: 540, y: 930, lon: 25.2, lat: 45.9, k: 70 };
function mapaRomenia(t, destaque = 1) {
  fundoMapa(t); const m = MAPA_R;
  const q = MAR_NEGRO.map(([a, b]) => projI(a, b, m)); P(); poly(q); encher('#1B3A5E');
  pais(URSS_SUL, m, '#3A4A66', 6); pais(HUNGRIA, m, '#3A4A66', 6); pais(IUGOSLAVIA, m, '#4A5A78', 6); pais(BULGARIA, m, '#3A4A66', 6);
  pais(ROMENIA, m, tom('#D8342A', 1 + .12 * Math.sin(t * 6) * destaque), 7);
  const [px, py] = projI(26.1, 44.43, m); estrela(px, py, 18, OURO, 4);
  return [px, py];
}

// ---------- bandeira da República Socialista da Romênia (tricolor com brasão simplificado) ----------
let BAND_RO = null;
function bandeiraBaseRO() {
  const c = document.createElement('canvas'); c.width = 600; c.height = 400; const g = c.getContext('2d'); const old = ctx; ctx = g;
  g.fillStyle = '#002B7F'; g.fillRect(0, 0, 200, 400); g.fillStyle = '#FCD116'; g.fillRect(200, 0, 200, 400); g.fillStyle = '#CE1126'; g.fillRect(400, 0, 200, 400);
  P(); ell(300, 205, 70, 82); encher('#E0A82E'); P(); ell(300, 205, 56, 68); encher('#5AA0D8');
  P(); poly([[246, 240], [280, 190], [300, 214], [326, 178], [356, 240]]); encher('#2E7A3A');
  P(); ctx.arc(300, 214, 22, Math.PI, 0); encher('#FFE08A'); estrela(300, 132, 18, '#CE1126', 0);
  g.fillStyle = '#002B7F'; g.fillRect(262, 278, 26, 12); g.fillStyle = '#FCD116'; g.fillRect(288, 278, 26, 12); g.fillStyle = '#CE1126'; g.fillRect(314, 278, 26, 12);
  ctx = old; return c;
}
function bandeiraRO(x, y, w, h, t, mastro = true) {
  if (!BAND_RO) BAND_RO = bandeiraBaseRO();
  if (mastro) { P(); rr(x - 9, y - 16, 18, h * 3.2, 6); fs('#C9C9C9', 5); P(); ell(x, y - 18, 16, 16); fs(OURO, 5); }
  const N = 40, sw = w / N;
  for (let i = 0; i < N; i++) { const k = i / N, off = Math.sin(k * 6 - t * 6) * 14 * k; ctx.drawImage(BAND_RO, i * 600 / N, 0, 600 / N + 1, 400, x + i * sw, y + off, sw + 1.2, h); const sh = Math.cos(k * 6 - t * 6) * k; if (sh > 0) { ctx.fillStyle = `rgba(0,0,0,${sh * .18})`; ctx.fillRect(x + i * sw, y + off, sw + 1.2, h); } }
  P(); ctx.moveTo(x, y); for (let i = 0; i <= N; i++) { const k = i / N; ctx.lineTo(x + i * sw, y + Math.sin(k * 6 - t * 6) * 14 * k); } for (let i = N; i >= 0; i--) { const k = i / N; ctx.lineTo(x + i * sw, y + h + Math.sin(k * 6 - t * 6) * 14 * k); } ctx.closePath(); contorno(6);
}

// ---------- cenários e objetos ----------
function blocos(yb, t, cor = '#A8A8A4') { // blocos de apartamento cinza
  for (let i = 0; i < 6; i++) { const x = -80 + i * 210, h = 520 + (i * 97 % 220); P(); ctx.rect(x, yb - h, 190, h); fs(tom(cor, .92 + (i % 2) * .08), 5);
    for (let r = 0; r < Math.floor(h / 70) - 1; r++) for (let c = 0; c < 4; c++) { const acesa = ((i * 7 + r * 3 + c) % 9) === 0; P(); ctx.rect(x + 16 + c * 44, yb - h + 26 + r * 70, 28, 38); fs(acesa ? '#E8D79A' : '#5A626C', 3); } }
}
function rua(y0, c = '#7A7A78') { ctx.fillStyle = c; ctx.fillRect(-200, y0, W + 400, H - y0 + 400); ctx.fillStyle = tom(c, 1.15); ctx.fillRect(-200, y0, W + 400, 26); }
function nota(x, y, s, rot) { ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s); P(); rr(-90, -44, 180, 88, 8); fs('#C9A0C8', 5); P(); rr(-78, -32, 156, 64, 6); contorno(3, '#7A4A7A'); P(); ell(-40, 0, 22, 22); fs('#E8D0E8', 3); texto('100', 34, 2, { size: 34, fonte: 'Anton', cor: '#5A2A5A', sombra: false }); ctx.restore(); }
function prateleiras(x, y, w, n, t) { for (let i = 0; i < n; i++) { P(); rr(x - w / 2, y + i * 200, w, 22, 4); fs('#C9A070', 5); } ctx.fillStyle = 'rgba(255,255,255,.5)'; const r = aleat(4); for (let i = 0; i < 18; i++) { const px = x - w / 2 + r() * w, py = y - 40 + ((r() * 600 + t * 30) % 600); P(); ell(px, py, 3, 3); ctx.fill(); } }
function berco(x, y, s, bebeK, fase, t) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  P(); rr(-110, -40, 220, 90, 14); fs('#F4F0E8', 6); for (let i = -90; i <= 90; i += 30) { P(); ctx.moveTo(i, -40); ctx.lineTo(i, 50); contorno(4, '#C8C0B0'); }
  if (bebeK > 0) escalaEm(0, -40, eBack(clamp(bebeK)), () => { P(); rr(-70, -70, 140, 60, 26); fs(['#8EC0E8', '#F2A8C0', '#F4E08A'][fase % 3], 5); P(); ell(-40, -62 + Math.sin(t * 9 + fase) * 3, 34, 32); fs('#F5CFA8', 5); P(); ctx.arc(-40, -56 + Math.sin(t * 9 + fase) * 3, 10, .2, Math.PI - .2); contorno(4); });
  ctx.restore();
}
function cartela(x, y, s, cortados, t) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  P(); rr(-370 + 10, -460 + 14, 740, 920, 16); encher('rgba(0,0,0,.35)'); P(); rr(-370, -460, 740, 920, 16); fs('#EDE4C8', 7);
  P(); rr(-370, -460, 740, 130, [16, 16, 0, 0]); fs('#B83A2A', 7); texto('CARTÃO DE', 0, -425, { size: 44, cor: '#fff', esp: 4, sombra: false }); texto('RACIONAMENTO', 0, -370, { size: 56, fonte: 'Anton', cor: '#fff', esp: 4, sombra: false });
  const itens = ['PÃO', 'ÓLEO', 'AÇÚCAR', 'CARNE', 'FARINHA', 'OVOS'];
  for (let i = 0; i < 6; i++) { const cx = -175 + (i % 2) * 350, cy = -220 + Math.floor(i / 2) * 230, k = clamp(cortados - i);
    if (k >= 1) { P(); rr(cx - 150, cy - 90, 300, 180, 10); ctx.setLineDash([12, 10]); contorno(4, '#B0A68A'); ctx.setLineDash([]); continue; }
    ctx.save(); ctx.translate(cx + k * 500, cy - k * 300); ctx.rotate(k * 1.2); P(); rr(-150, -90, 300, 180, 10); fs('#F8F2DE', 5); P(); rr(-140, -80, 280, 160, 8); ctx.setLineDash([10, 8]); contorno(3, '#9A8E70'); ctx.setLineDash([]);
    texto(itens[i], 0, -14, { size: 52, fonte: 'Anton', cor: '#4A3A2A', sombra: false }); texto('1 COTA/MÊS', 0, 46, { size: 28, cor: '#7A6A50', sombra: false }); ctx.restore(); }
  ctx.restore();
}
function tesoura(x, y, s, t) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); const a = Math.abs(Math.sin(t * 12)) * .45; for (const l of [-1, 1]) { ctx.save(); ctx.rotate(l * a); P(); poly([[0, 0], [150, -10 * l], [150, 6 * l]]); fs('#CFD6DC', 5); P(); ell(-50, l * 30, 34, 24); contorno(12, '#D8342A'); ctx.restore(); } P(); ell(0, 0, 8, 8); encher('#555'); ctx.restore(); }
function lojaAlimentara(x, yb, s, t) {
  ctx.save(); ctx.translate(x, yb); ctx.scale(s, s);
  P(); ctx.rect(-360, -520, 720, 520); fs('#B9B4A8', 6); P(); rr(-330, -500, 660, 90, 8); fs('#2E5A8A', 5); texto('ALIMENTARA', 0, -455, { size: 66, fonte: 'Anton', cor: '#F4E2A0', sombra: false, esp: 4 });
  P(); rr(-310, -380, 380, 260, 6); fs('#3A4450', 6); for (let i = 0; i < 3; i++) { P(); rr(-300, -360 + i * 80, 360, 10, 3); encher('#7A6A5A'); }
  P(); ell(-120, -300, 30, 22); fs('#7A9A5A', 4); // uma única lata na vitrine
  P(); rr(110, -360, 160, 360, 6); fs('#5A3A26', 6); texto('ABERTO?', 190, -260, { size: 30, cor: '#fff', sombra: false });
  ctx.restore();
}
function iconePao(x, y, s) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); P(); ell(0, 0, 90, 50); fs('#D8A050', 6); ctx.strokeStyle = '#A8702E'; ctx.lineWidth = 6; for (const a of [-40, 0, 40]) { P(); ctx.moveTo(a - 16, -30); ctx.lineTo(a + 16, 20); ctx.stroke(); } ctx.restore(); }
function iconeOleo(x, y, s) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); P(); rr(-40, -70, 80, 150, 18); fs('#F2D25A', 6); P(); rr(-18, -110, 36, 44, 6); fs('#E06A2A', 5); P(); rr(-30, -20, 60, 50, 6); fs('#fff', 3); ctx.restore(); }
function iconeAcucar(x, y, s) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); P(); rr(-60, -80, 120, 160, 10); fs('#F4F4F4', 6); P(); rr(-60, -80, 120, 40, [10, 10, 0, 0]); fs('#3D7BD9', 5); for (const [a, b] of [[-20, 10], [14, 30], [-6, 50]]) { P(); rr(a, b, 18, 18, 3); fs('#fff', 3); } ctx.restore(); }
function vagaoCarga(x, yb, s, t, txt) {
  ctx.save(); ctx.translate(x, yb); ctx.scale(s, s);
  for (const l of [-1, 1]) { P(); ell(l * 120, -26, 42, 42); fs('#2A2A2E', 6); ctx.save(); ctx.translate(l * 120, -26); ctx.rotate(t * 8); P(); ctx.moveTo(-30, 0); ctx.lineTo(30, 0); ctx.moveTo(0, -30); ctx.lineTo(0, 30); contorno(5, '#777'); ctx.restore(); }
  P(); rr(-200, -150, 400, 100, 8); fs('#5A4A3A', 7);
  for (let i = 0; i < 3; i++) { P(); rr(-180 + i * 125, -280, 110, 130, 6); fs('#C8A06A', 6); ctx.strokeStyle = '#9A7444'; ctx.lineWidth = 4; P(); ctx.moveTo(-180 + i * 125, -215); ctx.lineTo(-70 + i * 125, -215); ctx.stroke(); }
  texto(txt, 0, -330, { size: 54, fonte: 'Anton', cor: '#fff', contorno: 8 });
  ctx.restore();
}
function radiador(x, y, s) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); for (let i = 0; i < 7; i++) { P(); rr(-210 + i * 60, -140, 46, 280, 20); fs('#D8D8D4', 5); } P(); ctx.moveTo(-220, -140); ctx.lineTo(-120, -40); ctx.moveTo(-220, -60); ctx.lineTo(-150, -140); ctx.moveTo(-220, -100); ctx.quadraticCurveTo(-180, -90, -170, -140); contorno(2.5, 'rgba(255,255,255,.8)'); ctx.restore(); }
function termometro(x, y, s, k) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); P(); rr(-34, -230, 68, 400, 34); fs('#F4F4F0', 6); P(); ell(0, 180, 54, 54); fs('#3D7BD9', 6); P(); rr(-12, -200 + 260 * k, 24, 380 - 260 * k, 12); encher('#3D7BD9'); for (let i = 0; i < 8; i++) { P(); ctx.moveTo(18, -190 + i * 44); ctx.lineTo(30, -190 + i * 44); contorno(3); } ctx.restore(); }
function bafo(x, y, t, fase = 0) { for (let i = 0; i < 3; i++) { const k = ((t * .8 + fase + i / 3) % 1); alfa((1 - k) * .55, () => { P(); ell(x + k * 70, y - k * 50, 14 + k * 30, 10 + k * 22); encher('#fff'); }); } }
function janelaNeve(x, y, w, h, t) { P(); rr(x - w / 2 - 16, y - h / 2 - 16, w + 32, h + 32, 6); fs('#E8E2D2', 6); ctx.save(); P(); ctx.rect(x - w / 2, y - h / 2, w, h); ctx.clip(); ctx.fillStyle = '#5A6A84'; ctx.fillRect(x - w / 2, y - h / 2, w, h); ctx.translate(x - W / 2, y - H / 2); neve(t, 60, 4); ctx.restore(); P(); ctx.moveTo(x, y - h / 2); ctx.lineTo(x, y + h / 2); ctx.moveTo(x - w / 2, y); ctx.lineTo(x + w / 2, y); contorno(10, '#E8E2D2'); }
function lampada(x, y, t, luz) {
  const ang = Math.sin(t * 1.8) * .18; ctx.save(); ctx.translate(x, y); ctx.rotate(ang);
  P(); ctx.moveTo(0, -600); ctx.lineTo(0, 0); contorno(5, '#222'); P(); rr(-22, -10, 44, 40, 6); fs('#6A6A6A', 5);
  brilho(0, 70, 380, 'rgba(255,210,120,1)', .32 * luz); P(); ell(0, 70, 46, 54); fs(luz > .6 ? '#FFE9A0' : '#C8B880', 5);
  ctx.restore();
}
function maquina(x, y, s, t, batendo = 1) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  P(); rr(-300, -60, 600, 200, 30); fs('#2E3A3A', 8); P(); rr(-340, -120, 680, 70, 30); fs('#3A4646', 7); P(); rr(-260, -230, 520, 120, 10); fs('#F8F4E8', 5);
  const car = ((t * 1.6) % 1) * 160 * batendo; P(); rr(-350 + car * .2, -140, 40, 40, 10); fs('#B8B8B0', 5);
  for (let r = 0; r < 3; r++) for (let i = 0; i < 10 - r; i++) { const kx = -230 + i * 50 + r * 25, ky = 10 + r * 44, aperta = batendo && Math.floor(t * 14) % 11 === (i + r * 3) % 11 ? 6 : 0; P(); ell(kx, ky + aperta, 18, 16); fs('#E8E4D8', 4); }
  P(); rr(-130, 128, 260, 26, 12); fs('#E8E4D8', 4);
  ctx.restore();
}
function folhaAmostra(x, y, rot, k, titulo = 'AMOSTRA') {
  papel(x, y, 620, 760, rot, () => {
    texto(titulo, 0, -320, { size: 48, fonte: 'Anton', cor: '#7A2A1E', sombra: false, esp: 4 });
    const lin = ['ABCDEFGHIJKLM', 'NOPQRSTUVWXYZ', 'abcdefghijklm', '0123456789', 'MILIȚIA • 1983'], tot = lin.join('').length; let usado = 0;
    lin.forEach((l, i) => { const n = clamp(Math.round(k * tot) - usado, 0, l.length); usado += l.length; if (n > 0) texto(l.slice(0, n), -260, -210 + i * 92, { size: 46, fonte: 'Courier New', peso: 700, cor: '#222', sombra: false, align: 'left' }); });
  });
}
function orelha(x, y, s, t) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.rotate(Math.sin(t * 3) * .05); P(); ctx.moveTo(0, -150); ctx.bezierCurveTo(120, -160, 130, 40, 40, 80); ctx.quadraticCurveTo(10, 150, -40, 120); ctx.quadraticCurveTo(-10, 60, -30, 10); ctx.bezierCurveTo(-70, -60, -60, -140, 0, -150); ctx.closePath(); fs(PELE_R, 8); P(); ctx.moveTo(-6, -90); ctx.bezierCurveTo(70, -100, 70, 10, 20, 40); contorno(7, tom(PELE_R, .7)); ctx.restore(); }
function janelaOlho(x, y, k, t, fase) { P(); rr(x - 50, y - 60, 100, 120, 6); fs('#3A4250', 5); if (k > 0) escalaEm(x, y, eBack(clamp(k)), () => { P(); ell(x, y, 34, 22); fs('#fff', 4); P(); ell(x + Math.sin(t * 2 + fase) * 12, y, 11, 12); encher('#1D1410'); }); }
function casaVelha(x, yb, s, cor, k) { ctx.save(); ctx.translate(x, yb); ctx.scale(s, s * (1 - k * .8)); P(); ctx.rect(-130, -300, 260, 300); fs(cor, 6); for (const [a, b] of [[-70, -230], [70, -230], [-70, -120], [70, -120]]) { P(); rr(a - 28, b - 36, 56, 76, [28, 28, 4, 4]); fs('#5A4A3A', 4); } P(); poly([[-150, -300], [0, -400], [150, -300]]); fs('#9A4A30', 6); ctx.restore(); }
function igreja(x, yb, s, k) { ctx.save(); ctx.translate(x, yb); ctx.scale(s, s * (1 - k * .8)); P(); ctx.rect(-150, -330, 300, 330); fs('#E8DCC0', 6); P(); rr(-50, -150, 100, 150, [50, 50, 0, 0]); fs('#6A4428', 5); P(); ctx.rect(-60, -560, 120, 240); fs('#E8DCC0', 6); P(); ctx.moveTo(-70, -560); ctx.quadraticCurveTo(0, -700, 70, -560); ctx.closePath(); fs('#5A7A8A', 6); P(); ctx.moveTo(0, -690); ctx.lineTo(0, -770); ctx.moveTo(-26, -740); ctx.lineTo(26, -740); contorno(8, OURO); ctx.restore(); }
function guindaste(x, yb, s, t, fase = 0) { ctx.save(); ctx.translate(x, yb); ctx.scale(s, s); P(); ctx.rect(-20, -900, 40, 900); fs('#E8B23A', 5); for (let y = -880; y < 0; y += 60) { P(); ctx.moveTo(-20, y); ctx.lineTo(20, y + 60); contorno(3, '#A8822A'); } ctx.save(); ctx.translate(0, -900); ctx.rotate(Math.sin(t * .8 + fase) * .12); P(); ctx.rect(-160, -24, 620, 34); fs('#E8B23A', 5); const cx = 380; P(); ctx.moveTo(cx, 10); ctx.lineTo(cx, 300 + Math.sin(t * 2 + fase) * 30); contorno(4, '#333'); P(); rr(cx - 50, 300 + Math.sin(t * 2 + fase) * 30, 100, 50, 4); fs('#9A9A94', 4); ctx.restore(); ctx.restore(); }
function bolaDemolicao(px, py, comp, ang) { const bx = px + Math.sin(ang) * comp, by = py + Math.cos(ang) * comp; P(); ctx.moveTo(px, py); ctx.lineTo(bx, by); contorno(6, '#333'); P(); ell(bx, by, 80, 80); fs('#3A3A40', 7); P(); ell(bx - 26, by - 26, 18, 14); encher('rgba(255,255,255,.25)'); return [bx, by]; }
function poeira(x, y, k, sem = 3) { if (k <= 0) return; const r = aleat(sem); for (let i = 0; i < 12; i++) { const a = r() * Math.PI, d = 60 + r() * 260 * eOut(clamp(k)), rr2 = (50 + r() * 80) * (.4 + k), ox = r() * 200; alfa(clamp(1.3 - k * .6) * .85, () => { P(); ell(x + Math.cos(a) * d * 1.4 - 100 + ox, y - Math.sin(a) * d * .7, rr2, rr2); encher(i % 2 ? '#C8B898' : '#A89878'); }); } }
function palacio(x, yb, s, k) { // Casa do Povo: degraus largos e brancos, muitas janelas
  ctx.save(); ctx.translate(x, yb); ctx.scale(s, s); const sobe = eOut(clamp(k));
  ctx.save(); P(); ctx.rect(-700, -1400, 1400, 1400); ctx.clip(); ctx.translate(0, (1 - sobe) * 900);
  const andares = [[1300, 180], [1100, 170], [880, 150], [640, 140], [420, 130], [220, 120]]; let y = 0;
  andares.forEach(([w, h], i) => { P(); ctx.rect(-w / 2, y - h, w, h); fs(tom('#EEE6D6', 1 - i * .02), 6); for (let c = -w / 2 + 30; c < w / 2 - 30; c += 56) { P(); rr(c, y - h + 30, 30, h - 60, [15, 15, 2, 2]); fs('#8A9AAA', 3); } y -= h; });
  P(); poly([[-60, y], [0, y - 90], [60, y]]); fs('#D8342A', 5);
  ctx.restore(); ctx.restore();
}
function carpatos(y, t) { P(); ctx.moveTo(-200, y); for (let i = 0; i <= 12; i++) ctx.lineTo(-200 + i * 125, y - (i % 2 ? 360 + (i * 37 % 160) : 120)); ctx.lineTo(1300, y + 400); ctx.lineTo(-200, y + 400); ctx.closePath(); fs('#5A7A6A', 7); for (let i = 1; i <= 11; i += 2) { const px = -200 + i * 125, py = y - (360 + (i * 37 % 160)); P(); poly([[px - 50, py + 70], [px, py], [px + 50, py + 70]]); fs('#F4F4F4', 4); } }
function louros(x, y, s) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); for (const l of [-1, 1]) for (let i = 0; i < 7; i++) { const a = Math.PI * (.55 + i * .1), px = Math.cos(a) * 160 * l, py = -Math.sin(a) * 60 - 20 + i * 6; ctx.save(); ctx.translate(px, py); ctx.rotate(l * (i * .18 - .4)); P(); ell(0, 0, 34, 14); fs('#E8B23A', 4); ctx.restore(); } ctx.restore(); }
function frasco(x, y, s, t, cor, fase) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); P(); ctx.moveTo(-20, -120); ctx.lineTo(-20, -50); ctx.lineTo(-80, 60); ctx.quadraticCurveTo(0, 90, 80, 60); ctx.lineTo(20, -50); ctx.lineTo(20, -120); ctx.closePath(); fs('rgba(220,240,255,.7)', 6); P(); ctx.moveTo(-60, 30); ctx.lineTo(60, 30); ctx.lineTo(80, 60); ctx.quadraticCurveTo(0, 90, -80, 60); ctx.closePath(); encher(cor); for (let i = 0; i < 3; i++) { const k = ((t * .9 + i / 3 + fase) % 1); alfa(1 - k, () => { P(); ell(Math.sin(i * 2 + t * 3) * 14, -120 - k * 110, 10 + k * 8, 10 + k * 8); encher(cor); }); } ctx.restore(); }
function trofeu(x, y, s) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); P(); ctx.moveTo(-70, -120); ctx.lineTo(70, -120); ctx.quadraticCurveTo(70, 10, 0, 30); ctx.quadraticCurveTo(-70, 10, -70, -120); fs(OURO, 6); P(); ctx.rect(-14, 30, 28, 50); fs(OURO, 5); P(); rr(-60, 80, 120, 34, 6); fs('#5A3A26', 5); estrela(0, -60, 26, '#fff', 0); ctx.restore(); }
function sacada(yb, t) { // prédio do Comitê Central com sacada
  ctx.fillStyle = '#D8CDB8'; ctx.fillRect(-200, -200, W + 400, yb + 400); for (let x = -60; x < W + 60; x += 170) { P(); ctx.rect(x, 200, 60, yb - 200); fs('#E8DFCC', 4); }
  for (let r = 0; r < 3; r++) for (let c = 0; c < 6; c++) { P(); rr(40 + c * 170, 260 + r * 230, 90, 150, [45, 45, 4, 4]); fs('#4A5262', 4); }
  P(); rr(220, yb - 40, 640, 50, 6); fs('#C8BCA4', 6); for (let x = 240; x < 860; x += 40) { P(); ctx.rect(x, yb + 10, 16, 120); fs('#C8BCA4', 3); } P(); rr(220, yb + 120, 640, 30, 6); fs('#C8BCA4', 6);
}
function microfone(x, y, s) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); P(); ctx.moveTo(0, 0); ctx.lineTo(0, 260); contorno(10, '#333'); P(); rr(-22, -60, 44, 70, 20); fs('#555', 5); ctx.restore(); }
function helicoptero(x, y, s, t) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); P(); ctx.moveTo(-180, 0); ctx.quadraticCurveTo(-180, -110, -40, -110); ctx.lineTo(80, -110); ctx.quadraticCurveTo(170, -90, 170, 0); ctx.quadraticCurveTo(170, 50, 60, 50); ctx.lineTo(-120, 50); ctx.quadraticCurveTo(-180, 50, -180, 0); fs('#E8E4DA', 7); P(); rr(-170, -90, 160, 80, 30); fs('#7AB0D8', 5); P(); ctx.rect(160, -40, 300, 30); fs('#E8E4DA', 6); P(); ell(470, -26, 20, 4 + 56 * Math.abs(Math.sin(t * 30))); fs('rgba(60,60,60,.6)', 3); P(); ctx.rect(-12, -150, 24, 44); fs('#555', 4); const a = Math.abs(Math.sin(t * 25)); P(); ell(0, -152, 380 * (.35 + .65 * a), 14); fs('rgba(40,40,40,.55)', 3); for (const l of [-1, 1]) { P(); ctx.moveTo(l * 100, 50); ctx.lineTo(l * 120, 90); contorno(7, '#555'); } P(); ctx.moveTo(-170, 90); ctx.lineTo(170, 90); contorno(9, '#555'); ctx.fillStyle = '#2E5A8A'; ctx.fillRect(-60, -10, 140, 18); ctx.restore(); }
function paredeTijolo(y1, cor = '#9A5A44') { ctx.fillStyle = cor; ctx.fillRect(-200, -200, W + 400, y1 + 200); ctx.strokeStyle = tom(cor, .75); ctx.lineWidth = 4; for (let r = 0, y = -200; y < y1; y += 60, r++) { P(); ctx.moveTo(-200, y); ctx.lineTo(W + 200, y); ctx.stroke(); for (let x = -200 + (r % 2) * 70; x < W + 200; x += 140) { P(); ctx.moveTo(x, y); ctx.lineTo(x, y + 60); ctx.stroke(); } } }
function vaiaTexto(t, n, sem) { const r = aleat(sem); for (let i = 0; i < n; i++) { const fase = r(), lado = r() < .5, x = lado ? 90 + r() * 230 : 760 + r() * 230, sz = 56 + r() * 30, rot = (r() - .5) * .4, k = ((t * .7 + fase) % 1), y = 1500 - k * 900; alfa((1 - k) * 1.2, () => texto(i % 3 === 0 ? 'UUUH!' : i % 3 === 1 ? 'FORA!' : 'UUU!', x, y, { size: sz, fonte: 'Anton', cor: i % 2 ? '#fff' : LARANJA, contorno: 9, rot })); } }
function seloAoVivo(x, y, t) { if (Math.sin(t * 8) < -.2) return; P(); rr(x - 120, y - 40, 240, 80, 14); fs('#D8342A', 5); P(); ell(x - 80, y, 14, 14); encher('#fff'); texto('AO VIVO', x + 18, y + 2, { size: 44, fonte: 'Anton', cor: '#fff', sombra: false }); }
// (do molde do #5)
function mesaLonga(y, cor = '#7A5034') { P(); rr(-60, y, W + 120, 60, 8); fs(cor, 7); P(); ctx.rect(80, y + 60, 30, 200); fs(tom(cor, .8), 5); P(); ctx.rect(W - 110, y + 60, 30, 200); fs(tom(cor, .8), 5); }
function bonequinho(x, y, s, cinza, cor = PRETO) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); const pele = cinza > .5 ? '#9A9A9A' : PELE_K, c = cinza > .5 ? '#7A7A7A' : cor; ctx.globalAlpha = 1 - cinza * .55; P(); rr(-46, -10, 92, 110, [40, 40, 10, 10]); fs(c, 5); P(); ell(0, -50, 40, 40); fs(pele, 5); P(); ctx.moveTo(-40, -56); ctx.bezierCurveTo(-42, -104, 42, -104, 40, -56); ctx.quadraticCurveTo(0, -76, -40, -56); ctx.closePath(); fs(cinza > .5 ? '#6A6A6A' : CABELO, 4); ctx.restore(); }

// ================== #7 IDI AMIN — ajudantes de Uganda e planos (ver PLANO.md) ==================
// ---------- mapa da África Oriental (contornos aproximados) ----------
const UGANDA = [[29.6, -1.4], [29.9, -1.0], [30.5, -1.05], [31.7, -1.0], [33.9, -1.0], [34.0, 0.2], [34.4, 0.8], [34.9, 1.6], [35.0, 2.4], [34.5, 3.6], [34.0, 4.2], [33.5, 3.75], [32.5, 3.7], [31.8, 3.8], [31.2, 3.8], [30.8, 3.5], [30.9, 3.0], [30.7, 2.4], [31.3, 2.15], [30.5, 1.3], [29.9, 0.6], [29.6, -0.2]];
const QUENIA = [[34.0, 4.2], [35.0, 4.6], [36.0, 4.4], [38.0, 3.6], [39.6, 3.5], [41.0, 3.9], [41.9, 4.0], [41.0, 2.8], [41.0, -1.6], [40.2, -2.6], [39.2, -4.6], [37.7, -3.6], [33.9, -1.0], [34.0, 0.2], [34.4, 0.8], [34.9, 1.6], [35.0, 2.4], [34.5, 3.6]];
const TANZANIA = [[29.6, -1.4], [30.5, -1.05], [31.7, -1.0], [33.9, -1.0], [37.7, -3.6], [39.2, -4.6], [38.8, -6.5], [39.5, -8.0], [40.4, -10.5], [37.5, -11.6], [35.0, -11.5], [34.6, -9.6], [33.0, -9.4], [31.0, -8.6], [30.5, -7.5], [29.4, -5.9], [29.6, -4.4], [30.5, -3.4], [30.8, -2.4], [30.4, -1.6]];
const SUDAO = [[23.5, 9], [27, 4.8], [29, 4.4], [30.8, 3.5], [31.2, 3.8], [31.8, 3.8], [32.5, 3.7], [33.5, 3.75], [34.0, 4.2], [35.0, 4.6], [35.8, 5.3], [34.0, 8.5], [33.0, 12], [25, 12]];
const ZAIRE = [[29.6, -1.4], [29.6, -0.2], [29.9, 0.6], [30.5, 1.3], [31.3, 2.15], [30.7, 2.4], [30.9, 3.0], [30.8, 3.5], [29, 4.4], [27, 4.8], [23.5, 5], [20, 4.5], [20, -6], [29.4, -5.9], [29.6, -4.4], [29.0, -2.8], [29.0, -1.4]];
const RUANDA = [[29.0, -1.4], [29.6, -1.4], [30.4, -1.6], [30.8, -2.4], [29.0, -2.8]];
const VITORIA = [[31.8, -1.0], [32.2, 0.2], [33.1, 0.3], [34.0, -0.3], [34.0, -1.0], [33.2, -2.6], [32.0, -2.4], [31.6, -1.6]];
const MAPA_U = { x: 540, y: 900, lon: 32.6, lat: -0.6, k: 74 };
function mapaUganda(t, destaque = 1, corUg = '#D8342A', corTz = '#4A5A78') {
  fundoMapa(t); const m = MAPA_U;
  pais(SUDAO, m, '#3A4A66', 6); pais(ZAIRE, m, '#4A5A78', 6); pais(QUENIA, m, '#3A4A66', 6); pais(TANZANIA, m, corTz, 6); pais(RUANDA, m, '#3A4A66', 5);
  pais(UGANDA, m, tom(corUg, 1 + .12 * Math.sin(t * 6) * destaque), 7);
  P(); poly(VITORIA.map(([a, b]) => projI(a, b, m))); fs('#2A5A8E', 5);
  const [px, py] = projI(32.58, 0.32, m); estrela(px, py, 18, OURO, 4); return [px, py];
}
function rotulosMapa(a) {
  alfa(a, () => { const o = { size: 42, fonte: 'Anton', cor: 'rgba(255,255,255,.7)', contorno: 7 };
    [['SUDÃO', 31, 5.8], ['ZAIRE', 27.6, 0.5], ['QUÊNIA', 37.6, 1.2], ['TANZÂNIA', 35, -5.6], ['LAGO VITÓRIA', 33, -1.6, 28]].forEach(([s, lo, la, sz]) => { const [x, y] = projI(lo, la, MAPA_U); texto(s, x, y, { ...o, size: sz || 42 }); }); });
}

// ---------- bandeira de Uganda ----------
let BAND_UG = null;
function bandeiraBaseUG() {
  const c = document.createElement('canvas'); c.width = 600; c.height = 400; const g = c.getContext('2d'); const old = ctx; ctx = g;
  ['#111111', '#FCDC04', '#D90000', '#111111', '#FCDC04', '#D90000'].forEach((cor, i) => { g.fillStyle = cor; g.fillRect(0, i * 400 / 6, 600, 400 / 6 + 1); });
  P(); ell(300, 200, 92, 92); encher('#fff');
  P(); ell(296, 222, 30, 42, -.3); encher('#9A9A9A'); P(); ell(276, 214, 24, 13, .5); encher('#D90000');
  P(); ctx.moveTo(300, 190); ctx.quadraticCurveTo(318, 150, 304, 128); contorno(10, '#111'); P(); ell(300, 124, 14, 12); encher('#111'); P(); ell(306, 106, 15, 9); encher('#FCDC04');
  P(); ctx.moveTo(312, 128); ctx.lineTo(334, 136); contorno(5, '#D90000'); P(); ctx.moveTo(290, 258); ctx.lineTo(282, 292); ctx.moveTo(304, 258); ctx.lineTo(310, 292); contorno(5, '#111');
  ctx = old; return c;
}
function bandeiraUG(x, y, w, h, t, mastro = true) {
  if (!BAND_UG) BAND_UG = bandeiraBaseUG();
  if (mastro) { P(); rr(x - 9, y - 16, 18, h * 3.2, 6); fs('#C9C9C9', 5); P(); ell(x, y - 18, 16, 16); fs(OURO, 5); }
  const N = 40, sw = w / N;
  for (let i = 0; i < N; i++) { const k = i / N, off = Math.sin(k * 6 - t * 6) * 14 * k; ctx.drawImage(BAND_UG, i * 600 / N, 0, 600 / N + 1, 400, x + i * sw, y + off, sw + 1.2, h); const sh = Math.cos(k * 6 - t * 6) * k; if (sh > 0) { ctx.fillStyle = `rgba(0,0,0,${sh * .18})`; ctx.fillRect(x + i * sw, y + off, sw + 1.2, h); } }
  P(); ctx.moveTo(x, y); for (let i = 0; i <= N; i++) { const k = i / N; ctx.lineTo(x + i * sw, y + Math.sin(k * 6 - t * 6) * 14 * k); } for (let i = N; i >= 0; i--) { const k = i / N; ctx.lineTo(x + i * sw, y + h + Math.sin(k * 6 - t * 6) * 14 * k); } ctx.closePath(); contorno(6);
}

// ---------- placas, objetos e cenários ----------
function placaN(x, y, w, linhas) { // placa fixa (números sempre parados)
  const h = linhas.reduce((a, l) => a + l[1] * 1.25, 0) + 54;
  P(); rr(x - w / 2 + 10, y - h / 2 + 12, w, h, 20); encher('rgba(0,0,0,.4)'); P(); rr(x - w / 2, y - h / 2, w, h, 20); fs(ESCURO, 0); P(); rr(x - w / 2 + 10, y - h / 2 + 10, w - 20, h - 20, 14); contorno(4, OURO);
  let yy = y - h / 2 + 27; linhas.forEach(([s, sz, anton, cor]) => { const f = anton ? 'Anton' : 'Oswald', fit = Math.min(1, (w - 80) / larguraTexto(s, sz, f)); yy += sz * .625; texto(s, x, yy, { size: sz * fit, fonte: f, cor: cor || '#fff', sombra: false }); yy += sz * .625; });
}
function faixaTitulo(s, x, y, k, cor = '#D8342A') { if (k <= 0) return; escalaEm(x, y, eBack(clamp(k)), () => { const w = Math.min(960, larguraTexto(s, 64, 'Anton') + 120); P(); rr(x - w / 2 + 8, y - 54 + 10, w, 108, 16); encher('rgba(0,0,0,.35)'); P(); rr(x - w / 2, y - 54, w, 108, 16); fs(cor, 6); P(); rr(x - w / 2 + 10, y - 44, w - 20, 88, 10); contorno(3, OURO); const fit = Math.min(1, (w - 70) / larguraTexto(s, 64, 'Anton')); texto(s, x, y + 2, { size: 64 * fit, fonte: 'Anton', cor: '#fff', sombra: false }); }); }
function ringue(yb, t) {
  ctx.fillStyle = '#2A2230'; ctx.fillRect(-200, -200, W + 400, H + 400); holofote(540, -60, Math.sin(t) * .1, 1500, 420, .22);
  P(); poly([[-100, yb], [W + 100, yb], [W + 200, yb + 500], [-200, yb + 500]]); fs('#3D7BD9', 0); ctx.fillStyle = '#2E5AA8'; ctx.fillRect(-200, yb + 500, W + 400, 600);
  for (const x of [60, 1020]) { P(); rr(x - 18, yb - 520, 36, 560, 8); fs('#D8D8D8', 6); }
  [0, 1, 2].forEach(i => { const y = yb - 460 + i * 120 + Math.sin(t * 3 + i) * 4; P(); ctx.moveTo(60, y); ctx.quadraticCurveTo(540, y + 16, 1020, y); contorno(14, ['#D8342A', '#F4F4F0', '#3D7BD9'][i]); });
}
function luva(cor = '#D8342A') { P(); ell(0, 14, 42, 38); fs(cor, 6); P(); ell(-28, 0, 16, 20); fs(cor, 5); P(); rr(-30, -26, 60, 18, 6); fs('#F4F4F0', 4); }
function sacoPancada(x, y, t) { const a = Math.sin(t * 4) * .18; ctx.save(); ctx.translate(x, y); ctx.rotate(a); P(); ctx.moveTo(0, -300); ctx.lineTo(0, 0); contorno(6, '#333'); P(); rr(-70, 0, 140, 330, 50); fs('#8A3A2A', 7); P(); rr(-70, 40, 140, 24, 4); encher('#5A2418'); ctx.restore(); }
function cinturao(x, y, s, t) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); P(); rr(-260, -40, 520, 80, 30); fs('#2A2220', 6); P(); ell(0, 0, 110, 90); fs(OURO, 7); P(); ell(0, 0, 74, 58); fs('#F2D27A', 4); estrela(0, 0, 34, '#D8342A', 3); brilho(-40, -40, 60, 'rgba(255,255,255,1)', .4 + .3 * Math.sin(t * 6)); ctx.restore(); }
function medalhaGrande(x, y, s, txt, t, cor = OURO) { ctx.save(); ctx.translate(x, y); ctx.rotate(Math.sin(t * 2.4) * .12); ctx.scale(s, s); P(); poly([[-70, -260], [70, -260], [40, -60], [-40, -60]]); fs('#B02A2A', 6); ctx.fillStyle = '#3D7BD9'; ctx.fillRect(-14, -258, 28, 196); P(); ell(0, 40, 120, 120); fs(cor, 8); P(); ell(0, 40, 92, 92); contorno(5, tom(cor, .75)); texto(txt, 0, 46, { size: 86, fonte: 'Anton', cor: '#7A4A10', sombra: false }); brilho(-50, -10, 70, 'rgba(255,255,255,1)', .35 + .3 * Math.sin(t * 5)); ctx.restore(); }
function tanque(x, yb, s, t) { ctx.save(); ctx.translate(x, yb); ctx.scale(s, s); P(); rr(-300, -130, 600, 120, 50); fs('#3A3A30', 7); for (let i = -4; i <= 4; i++) { P(); ell(i * 62, -70, 26, 26); fs('#5A5A50', 4); ctx.save(); ctx.translate(i * 62, -70); ctx.rotate(t * 5); P(); ctx.moveTo(-18, 0); ctx.lineTo(18, 0); contorno(4, '#2A2A22'); ctx.restore(); } P(); rr(-260, -220, 520, 100, 20); fs(OLIVA, 7); P(); rr(-130, -320, 260, 110, 40); fs(tom(OLIVA, 1.08), 7); P(); rr(-450, -290, 330, 40, 12); fs(tom(OLIVA, .9), 6); estrela(180, -170, 26, '#FCDC04', 3); ctx.restore(); }
function predioKampala(y) { for (let i = 0; i < 6; i++) { const x = -60 + i * 200, h = 300 + (i * 83 % 220); P(); ctx.rect(x, y - h, 180, h); fs(['#E8D8B8', '#D8C8A8', '#F0E4CC'][i % 3], 5); for (let r = 0; r < Math.floor(h / 90); r++) for (let c = 0; c < 3; c++) { P(); rr(x + 20 + c * 54, y - h + 24 + r * 90, 34, 48, 4); fs('#6A7A8A', 3); } } }
function acacia(x, yb, s) { ctx.save(); ctx.translate(x, yb); ctx.scale(s, s); P(); ctx.moveTo(-12, 0); ctx.lineTo(-8, -220); ctx.lineTo(-90, -300); ctx.moveTo(-8, -220); ctx.lineTo(80, -310); contorno(18, '#5A3A22'); P(); ell(0, -330, 230, 56); fs('#4E7A3A', 6); ctx.restore(); }
function leao(x, yb, s, k, t) {
  ctx.save(); ctx.translate(x, yb); ctx.scale(s, s);
  P(); ctx.moveTo(130, -170); ctx.quadraticCurveTo(230, -200 + Math.sin(t * 4) * 20, 210, -270); contorno(12, '#C89040'); P(); ell(212, -276, 16, 22); encher('#8A4A1E');
  for (const l of [-110, -50, 50, 100]) { P(); rr(l, -110, 40, 110, 14); fs('#C89040', 6); }
  P(); rr(-160, -230, 320, 150, 70); fs('#D8A050', 7);
  ctx.save(); ctx.translate(-150, -200); ctx.rotate(-k * .5); ctx.translate(0, k * 50);
  for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; P(); ell(Math.cos(a) * 92, -40 + Math.sin(a) * 92, 42, 42); fs('#8A4A1E', 5); }
  P(); ell(0, -40, 82, 78); fs('#E8B868', 6); for (const l of [-1, 1]) { P(); ell(l * 30, -60, 10, k > .5 ? 3 : 11); encher('#1D1410'); } P(); ell(0, -22, 20, 13); fs('#4A2A1A', 4);
  ctx.restore(); ctx.restore();
}
function girafa(x, yb, s, k, t) {
  ctx.save(); ctx.translate(x, yb); ctx.scale(s, s);
  for (const l of [-70, -36, 40, 74]) { P(); rr(l, -270, 24, 270, 8); fs('#E8B23A', 5); }
  P(); ell(0, -310, 125, 72); fs('#E8B23A', 7); for (const [a, b] of [[-40, -320], [30, -296], [70, -330], [-10, -286], [-80, -300]]) { P(); ell(a, b, 18, 14); encher('#A8702E'); }
  ctx.save(); ctx.translate(-90, -330); ctx.rotate(-.25 - k * 1.0 + Math.sin(t * 2) * .03); P(); rr(-24, -420, 48, 430, 20); fs('#E8B23A', 6); for (const [a, b] of [[0, -320], [-6, -220], [6, -120]]) { P(); ell(a, b, 12, 16); encher('#A8702E'); }
  P(); ell(-14, -440, 62, 38); fs('#E8B23A', 6); P(); ell(-34, -450, 7, k > .5 ? 2 : 7); encher('#1D1410'); for (const l of [-1, 1]) { P(); ctx.moveTo(l * 14, -470); ctx.lineTo(l * 18, -505); contorno(8, '#8A5A2A'); }
  ctx.restore(); ctx.restore();
}
function peixe(x, y, s, cor, t, f, k) { ctx.save(); ctx.translate(x, y + Math.sin(t * 3 + f) * 10); ctx.scale(s, s); ctx.rotate(k * .7); P(); poly([[60, 0], [112, -38], [112, 38]]); fs(cor, 6); P(); ell(0, 0, 72, 42); fs(cor, 6); P(); ell(-36, -8, 8, k > .5 ? 2 : 8); encher('#1D1410'); ctx.restore(); }
function coroa(x, y, s, tracejada, t) { ctx.save(); ctx.translate(x, y + Math.sin(t * 2.5) * 10); ctx.scale(s, s); P(); ctx.moveTo(-140, 60); ctx.lineTo(-160, -60); ctx.lineTo(-80, 0); ctx.lineTo(0, -90); ctx.lineTo(80, 0); ctx.lineTo(160, -60); ctx.lineTo(140, 60); ctx.closePath(); if (tracejada) { ctx.setLineDash([22, 16]); contorno(9, '#FFE07A'); ctx.setLineDash([]); texto('?', 0, 0, { size: 110, fonte: 'Anton', cor: '#FFE07A', contorno: 8 }); } else { fs(OURO, 8); for (const a of [-80, 0, 80]) { P(); ell(a, 30, 16, 16); fs('#D8342A', 4); } } ctx.restore(); }
function montanhasEscocia(y) { P(); ctx.moveTo(-200, y); for (let i = 0; i <= 10; i++) ctx.lineTo(-200 + i * 150, y - (i % 2 ? 300 + (i * 53 % 140) : 120)); ctx.lineTo(1300, y + 500); ctx.lineTo(-200, y + 500); ctx.closePath(); fs('#5A7A5A', 7); P(); ctx.rect(760, y - 470, 200, 260); fs('#8A8A84', 6); for (const a of [760, 820, 880, 940]) { P(); ctx.rect(a, y - 500, 30, 34); fs('#8A8A84', 4); } }
function liteira(x, y, s, frente) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); if (!frente) { P(); rr(-170, -330, 340, 340, 30); fs('#B02A2A', 7); P(); rr(-140, -300, 280, 280, 20); contorno(5, OURO); } else { P(); rr(-560, -10, 1120, 34, 14); fs('#7A4A2A', 6); P(); rr(-190, -120, 380, 140, 16); fs('#C8282A', 7); P(); rr(-190, -120, 380, 26, 10); fs(OURO, 5); } ctx.restore(); }
function flashes(t, sem = 3) { const r = aleat(sem); for (let i = 0; i < 7; i++) { const x = 80 + r() * 920, y = 320 + r() * 760, f = r(), k = (t * 1.4 + f) % 1; if (k < .13) { const a = 1 - k / .13; brilho(x, y, 220, 'rgba(255,255,255,1)', .9 * a); estrela(x, y, 50 * a + 12, '#fff', 0, 0, 4); } } }
function balaoSonho(x, y, k, t, conteudo) { if (k <= 0) return; escalaEm(x, y, eBack(clamp(k)), () => { for (const [a, b, r] of [[-160, 330, 22], [-110, 260, 34]]) { P(); ell(x + a, y + b, r, r); fs('#fff', 6); } P(); for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2; ell(x + Math.cos(a) * 270, y + Math.sin(a) * 170, 90, 90); } fs('#fff', 7); P(); ell(x, y, 300, 190); encher('#fff'); conteudo(); }); }
function duka(x, yb, s, nome, cor) { ctx.save(); ctx.translate(x, yb); ctx.scale(s, s); P(); ctx.rect(-220, -420, 440, 420); fs('#F0E4CC', 6); P(); rr(-240, -480, 480, 90, 8); fs(cor, 6); const f = Math.min(1, 420 / larguraTexto(nome, 46, 'Anton')); texto(nome, 0, -434, { size: 46 * f, fonte: 'Anton', cor: '#fff', sombra: false }); for (let i = 0; i < 4; i++) { P(); ctx.moveTo(-220 + i * 110, -390); ctx.lineTo(-165 + i * 110, -330); ctx.lineTo(-110 + i * 110, -390); ctx.closePath(); fs(i % 2 ? cor : '#fff', 3); } P(); rr(-180, -300, 190, 300, 4); fs('#6A4A2A', 5); P(); rr(50, -300, 140, 160, 4); fs('#8AB0C8', 5); ctx.restore(); }
function passaporte(x, y, s, rot, txt) { ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s); P(); rr(-130, -170, 260, 340, 14); fs('#2E4A7A', 7); P(); ell(0, -50, 56, 56); contorno(5, OURO); texto('DOCUMENTO', 0, 60, { size: 30, cor: OURO, sombra: false, esp: 2 }); P(); rr(-120, 100, 240, 60, 8); fs('#F6EFDE', 4); texto(txt, 0, 131, { size: 26, fonte: 'Anton', cor: '#2E4A7A', sombra: false }); ctx.restore(); }
function carteiraVazia(x, y, s, k) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); P(); rr(-150, -90, 300, 180, 26); fs('#6A4428', 7); P(); ctx.moveTo(-150, -40); ctx.lineTo(150, -40); contorno(5, '#4A2E1A'); if (k > 0) for (let i = 0; i < 3; i++) { const kk = clamp(k * 1.5 - i * .25); alfa(1 - kk, () => { P(); ell(-60 + i * 60, -110 - kk * 200, 34, 34); fs(OURO, 5); }); } ctx.restore(); }
function caixaRegistradora(x, y, s, t) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); P(); rr(-200, -80, 400, 200, 20); fs('#8A8A94', 7); P(); rr(-170, -200, 340, 130, 14); fs('#6A6A74', 6); P(); rr(-140, -180, 280, 70, 8); fs('#1A2A1A', 5); texto(Math.floor(t * 3) % 2 ? '???' : '0,00', 0, -144, { size: 52, fonte: 'Anton', cor: '#7AF07A', sombra: false }); for (let r = 0; r < 2; r++) for (let c = 0; c < 5; c++) { P(); ell(-140 + c * 70, -20 + r * 60, 22, 18); fs('#E8E4D8', 4); } ctx.restore(); }
function livroContas(x, y, s, rot) { ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s); P(); rr(-200, -140, 400, 280, 10); fs('#F6EFDE', 6); P(); ctx.moveTo(0, -140); ctx.lineTo(0, 140); contorno(4, '#B9B0A0'); texto('CONTAS', -100, -90, { size: 40, fonte: 'Anton', cor: '#7A2A1E', sombra: false }); linhas(-180, -40, 4, 160, 40); linhas(20, -100, 6, 160, 40); ctx.restore(); }
function iconeSabao(x, y, s) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); P(); rr(-90, -50, 180, 100, 30); fs('#F2A8C0', 6); texto('SABÃO', 0, 4, { size: 40, fonte: 'Anton', cor: '#fff', sombra: false }); for (const [a, b, r] of [[-60, -80, 18], [10, -96, 14], [60, -76, 20]]) { P(); ell(a, b, r, r); fs('rgba(220,240,255,.8)', 3); } ctx.restore(); }
function xVermelho(x, y, k) { if (k <= 0) return; ctx.save(); ctx.translate(x, y); const a = eOut(clamp(k)); for (const l of [-1, 1]) { P(); ctx.moveTo(-110 * a, -110 * a * l); ctx.lineTo(110 * a, 110 * a * l); contorno(26, '#D92B1E'); } ctx.restore(); }
function gaveteiro(x, yb, s, trava, t) { ctx.save(); ctx.translate(x, yb); ctx.scale(s, s); P(); rr(-200, -620, 400, 620, 10); fs('#8A9098', 7); for (let i = 0; i < 3; i++) { P(); rr(-180, -600 + i * 200, 360, 180, 8); fs('#9AA0A8', 5); P(); rr(-50, -540 + i * 200, 100, 24, 10); fs('#C8CCD0', 4); } if (trava > 0) { const yy = lerp(-900, -470, eOut(clamp(trava))); P(); ctx.arc(0, yy, 34, Math.PI, 0); contorno(12, '#888'); P(); rr(-44, yy, 88, 76, 10); fs(OURO, 5); P(); ell(0, yy + 34, 9, 12); encher('#5A3A10'); } ctx.restore(); }
function pilhaPapel(x, y, s, n) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); for (let i = 0; i < n; i++) { P(); rr(-170 + (i % 3) * 4, -i * 14, 340, 20, 3); fs(i % 2 ? '#F6EFDE' : '#EDE4CC', 3); } P(); rr(-170, -n * 14 - 30, 340, 40, 4); fs('#7A2A1E', 4); texto('RELATÓRIO', 0, -n * 14 - 10, { size: 28, fonte: 'Anton', cor: '#fff', sombra: false }); ctx.restore(); }
function aviaoLado(x, y, s, cor = '#F4F4F0', faixa = '#2E5A8A') { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); P(); poly([[-380, -56], [-440, -210], [-360, -210], [-290, -56]]); fs(cor, 6); P(); ctx.moveTo(-420, 0); ctx.quadraticCurveTo(-420, -60, -340, -60); ctx.lineTo(320, -60); ctx.quadraticCurveTo(420, -50, 440, 0); ctx.quadraticCurveTo(420, 40, 320, 50); ctx.lineTo(-340, 50); ctx.quadraticCurveTo(-420, 50, -420, 0); fs(cor, 7); ctx.fillStyle = faixa; ctx.fillRect(-400, -4, 800, 14); for (let i = 0; i < 14; i++) { P(); ell(-260 + i * 40, -26, 9, 11); fs('#5A7A9A', 2); } P(); ell(360, -26, 26, 16); fs('#5A7A9A', 3); P(); poly([[-60, 20], [-200, 160], [-110, 160], [60, 20]]); fs(tom(cor, .88), 6); P(); rr(-110, 60, 110, 46, 20); fs(tom(cor, .8), 5); ctx.restore(); }
function torreControle(x, yb, s) { ctx.save(); ctx.translate(x, yb); ctx.scale(s, s); P(); ctx.rect(-50, -500, 100, 500); fs('#E8E2D2', 6); P(); rr(-120, -620, 240, 130, 16); fs('#E8E2D2', 6); P(); rr(-100, -600, 200, 70, 8); fs('#5A7A9A', 4); ctx.restore(); }
function pista(y) { ctx.fillStyle = '#6A6A6A'; ctx.fillRect(-200, y, W + 400, H); ctx.fillStyle = '#F4F4F0'; for (let x = -200; x < W + 200; x += 180) ctx.fillRect(x, y + 120, 100, 18); }
function radioVelho(x, y, s, t) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); P(); rr(-260, -170, 520, 340, 40); fs('#8A5A34', 8); P(); rr(-220, -130, 260, 260, 20); fs('#5A3A22', 5); for (let i = 0; i < 8; i++) { P(); ctx.moveTo(-210, -110 + i * 30); ctx.lineTo(30, -110 + i * 30); contorno(4, '#3A2414'); } P(); ell(150, -50, 56, 56); fs('#E8D8B8', 6); ctx.save(); ctx.translate(150, -50); ctx.rotate(Math.sin(t * 2) * .6); P(); ctx.moveTo(0, 0); ctx.lineTo(0, -44); contorno(6, '#D8342A'); ctx.restore(); P(); ell(150, 90, 36, 36); fs('#E8D8B8', 6); ctx.restore(); for (let i = 0; i < 3; i++) { const k = (t * .9 + i / 3) % 1; alfa(1 - k, () => { P(); ctx.arc(x - 260 * s, y - 40 * s, 80 + k * 160, Math.PI * .75, Math.PI * 1.25); contorno(8, '#fff'); }); } }
function casaArabe(x, yb, s) { ctx.save(); ctx.translate(x, yb); ctx.scale(s, s); P(); ctx.rect(-380, -420, 760, 420); fs('#F4EEE2', 7); for (const a of [-240, 0, 240]) { P(); rr(a - 70, -300, 140, 300, [70, 70, 0, 0]); fs('#C8A070', 5); } P(); ctx.rect(-400, -450, 800, 40); fs('#E0D4BC', 6); ctx.restore(); }
function cadeiraBalanco(x, yb, s, a) { ctx.save(); ctx.translate(x, yb); ctx.rotate(a); ctx.scale(s, s); P(); ctx.moveTo(-200, -20); ctx.quadraticCurveTo(0, 30, 200, -20); contorno(14, '#7A4A2A'); P(); rr(-150, -200, 300, 40, 10); fs('#9A6A3A', 6); P(); rr(-150, -520, 40, 340, 10); fs('#9A6A3A', 6); ctx.restore(); }
function martelo(x, y, s, a) { ctx.save(); ctx.translate(x, y); ctx.rotate(a); ctx.scale(s, s); P(); rr(-12, -10, 24, 200, 8); fs('#6A4028', 5); P(); rr(-90, -70, 180, 70, 16); fs('#7A4A2A', 6); ctx.restore(); }
function cadeiraVazia(x, yb, s) { ctx.save(); ctx.translate(x, yb); ctx.scale(s, s); P(); rr(-110, -330, 26, 330, 8); fs('#6A4428', 5); P(); rr(84, -330, 26, 330, 8); fs('#6A4428', 5); P(); rr(-120, -360, 240, 150, 16); fs('#8A5A34', 6); P(); rr(-130, -190, 260, 40, 10); fs('#9A6A3A', 6); ctx.restore(); }
function pessoasCinza(t, t0, cols, rows, y0, passo = .06, sem = 1) { for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) { const i = r * cols + c, k = seg(t, t0 + i * passo, t0 + .35 + i * passo); bonequinho(130 + c * (820 / (cols - 1)), y0 + r * 165, .9, k, ['#3D7BD9', '#E8B23A', '#C8285A', '#2E8A4A'][(i + sem) % 4]); } }

// ---------- planos ----------
const LG = 1590;


const TURCO = [[52.5, 41.8], [53.0, 42.1], [54.2, 42.3], [55.4, 41.3], [57.0, 41.3], [57.1, 41.9], [58.6, 42.8], [59.9, 42.3], [60.1, 41.4], [61.4, 41.3], [62.4, 40.0], [64.2, 39.0], [65.6, 38.2], [66.5, 37.4], [65.7, 37.5], [64.8, 37.1], [64.5, 36.3], [63.1, 35.9], [62.3, 35.3], [61.2, 35.6], [61.1, 36.5], [60.0, 37.0], [59.2, 37.4], [58.4, 37.6], [57.4, 38.0], [56.6, 38.1], [55.5, 38.0], [54.8, 37.4], [53.9, 37.3], [53.7, 38.5], [53.2, 39.3], [53.4, 39.9], [52.7, 40.0], [53.0, 40.7], [52.8, 41.2]];
const CASPIO = [[46, 46], [50, 46.6], [53, 46.8], [53.2, 45.3], [51.3, 44.5], [51.2, 43.2], [52.7, 42.4], [52.5, 41.8], [52.8, 41.2], [53.0, 40.7], [52.7, 40.0], [53.4, 39.9], [53.2, 39.3], [53.7, 38.5], [53.9, 37.3], [52, 36.7], [50.3, 37.3], [49, 38], [48.9, 38.5], [49.4, 40.3], [50.4, 40.3], [49.2, 41], [48, 42.4], [47.5, 43], [47, 44.2]];
const MAPA_T = { x: 540, y: 930, lon: 59.3, lat: 39.0, k: 66 };
const ASG = [58.38, 37.95];
const CIDADES_T = [[63.58, 39.07], [61.83, 37.6], [59.96, 41.84], [54.37, 39.51], [53.3, 40.3], [60.5, 37.38], [65.2, 37.8], [56.3, 38.5], [62.9, 37.2], [57.6, 40.6], [61.0, 39.6]];
function pT(lon, lat) { return projI(lon, lat, MAPA_T); }
function mapaTurco(t, destaque = 1, corT = '#2E9A54') {
  ctx.fillStyle = '#C9B48A'; ctx.fillRect(-400, -400, W + 800, H + 800);
  const r = aleat(5); ctx.fillStyle = 'rgba(150,120,70,.22)'; for (let i = 0; i < 46; i++) { P(); ell(r() * 1400 - 150, r() * 2100 - 100, 30 + r() * 70, 8 + r() * 10); ctx.fill(); }
  P(); poly(CASPIO.map(([a, b]) => pT(a, b))); fs('#3E7FB8', 6);
  ctx.strokeStyle = 'rgba(255,255,255,.4)'; ctx.lineWidth = 4; for (let i = 0; i < 6; i++) { const [x, y] = pT(50.2 + (i % 2) * 1.2, 37.8 + i * 1.25); const dx = Math.sin(t * 2 + i) * 14; P(); ctx.moveTo(x - 50 + dx, y); ctx.quadraticCurveTo(x + dx, y - 14, x + 50 + dx, y); ctx.stroke(); }
  P(); poly(TURCO.map(([a, b]) => pT(a, b))); fs('#B8A27A', 7);
  alfa(destaque, () => { P(); poly(TURCO.map(([a, b]) => pT(a, b))); fs(corT, 7); });
  const rot = (s, lon, lat, sz = 34) => { const [x, y] = pT(lon, lat); texto(s, x, y, { size: sz, fonte: 'Anton', cor: 'rgba(60,40,20,.55)', sombra: false, esp: 3 }); };
  rot('CAZAQUISTÃO', 57, 44.6); rot('UZBEQUISTÃO', 63.6, 41.9); rot('IRÃ', 56.4, 36.2); rot('AFEGANISTÃO', 64.2, 34.6);
  const [cx, cy] = pT(50.6, 41.6); texto('MAR CÁSPIO', cx + 40, cy, { size: 30, fonte: 'Anton', cor: 'rgba(255,255,255,.75)', sombra: false, rot: -1.2, esp: 3 });
  return pT(ASG[0], ASG[1]);
}
let BAND_TM = null, BAND_URSS = null;
function bandeiraBaseTM() {
  const c = document.createElement('canvas'); c.width = 600; c.height = 400; const g = c.getContext('2d'); const old = ctx; ctx = g;
  g.fillStyle = '#1F8A48'; g.fillRect(0, 0, 600, 400); g.fillStyle = '#C42A30'; g.fillRect(70, 0, 110, 400);
  for (let i = 0; i < 5; i++) { const cy = 44 + i * 78; P(); ctx.moveTo(125, cy - 34); ctx.lineTo(166, cy); ctx.lineTo(125, cy + 34); ctx.lineTo(84, cy); ctx.closePath(); encher('#F2E6C8'); P(); ctx.moveTo(125, cy - 20); ctx.lineTo(148, cy); ctx.lineTo(125, cy + 20); ctx.lineTo(102, cy); ctx.closePath(); encher('#E08A2A'); P(); ell(125, cy, 7, 7); encher('#1F5A34'); }
  P(); ell(275, 100, 54, 54); encher('#fff'); P(); ell(296, 88, 50, 50); encher('#1F8A48');
  for (let i = 0; i < 5; i++) { const a = -1.05 + i * .42; estrela(300 + Math.cos(a) * 62, 98 + Math.sin(a) * 70, 12, '#fff', 0); }
  ctx = old; return c;
}
function bandeiraBaseSU() {
  const c = document.createElement('canvas'); c.width = 600; c.height = 400; const g = c.getContext('2d'); const old = ctx; ctx = g;
  g.fillStyle = '#C8201E'; g.fillRect(0, 0, 600, 400); estrela(110, 62, 22, '#F2C230', 0); P(); ctx.arc(106, 150, 44, Math.PI * .15, Math.PI * 1.25); contorno(12, '#F2C230'); P(); ctx.moveTo(78, 196); ctx.lineTo(140, 120); contorno(11, '#F2C230'); P(); rr(126, 100, 44, 22, 4); encher('#F2C230');
  ctx = old; return c;
}
function bandeiraImg(img, x, y, w, h, t, mastro = true) { const o = BAND_UG; BAND_UG = img; bandeiraUG(x, y, w, h, t, mastro); BAND_UG = o; }
function bandeiraTM(x, y, w, h, t, mastro = true) { if (!BAND_TM) BAND_TM = bandeiraBaseTM(); bandeiraImg(BAND_TM, x, y, w, h, t, mastro); }
function bandeiraSU(x, y, w, h, t, mastro = true) { if (!BAND_URSS) BAND_URSS = bandeiraBaseSU(); bandeiraImg(BAND_URSS, x, y, w, h, t, mastro); }
function ceuNoiteT() { const g = ctx.createLinearGradient(0, 0, 0, 1400); g.addColorStop(0, '#0E1430'); g.addColorStop(1, '#2A3A66'); ctx.fillStyle = g; ctx.fillRect(-300, -300, W + 600, H + 600); const r = aleat(9); ctx.fillStyle = 'rgba(255,255,255,.8)'; for (let i = 0; i < 60; i++) { P(); ell(r() * 1300 - 100, r() * 1100, 2 + r() * 3, 2 + r() * 3); ctx.fill(); } }
function chaoAsg(y0) { ctx.fillStyle = '#E8DCC0'; ctx.fillRect(-300, y0, W + 600, H); ctx.fillStyle = '#D8CBAA'; for (let i = -3; i < 12; i++) { P(); poly([[i * 140, y0], [i * 140 + 70, y0], [540 + (i * 140 - 540) * 3, H + 300], [540 + (i * 140 + 70 - 540) * 3, H + 300]]); ctx.fill(); } }
function predioBranco(x, yb, w, h, cupula) { P(); ctx.rect(x - w / 2, yb - h, w, h); fs('#F6F4EE', 6); for (let r = 0; r < Math.floor(h / 110); r++) for (let c = 0; c < Math.floor(w / 80); c++) { P(); rr(x - w / 2 + 22 + c * 80, yb - h + 30 + r * 110, 40, 66, [20, 20, 2, 2]); fs('#7FB2D8', 3); } if (cupula) { P(); ctx.arc(x, yb - h, w * .3, Math.PI, 0); fs(OURO, 6); P(); ctx.moveTo(x, yb - h - w * .3); ctx.lineTo(x, yb - h - w * .3 - 50); contorno(6, OURO); } }
function cidadeBranca(yb) { predioBranco(120, yb, 220, 520, true); predioBranco(960, yb, 240, 600, false); predioBranco(330, yb, 160, 380, false); predioBranco(780, yb, 170, 420, true); }
// estátua dourada que gira (ang de -1 a 1: virando para os lados)
function estatuaOuro(x, y, s, ang, t, pp = ESTATUA) {
  const v = .5 + .5 * Math.cos(ang * 1.2), lado = ang > 0 ? 1 : -1;
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  P(); ctx.moveTo(-90 * v, -320); ctx.quadraticCurveTo((-230 - ang * 90) * v, -160, (-190 - ang * 140), 0); ctx.lineTo((190 - ang * 140), 0); ctx.quadraticCurveTo((230 - ang * 90) * v, -160, 90 * v, -320); ctx.closePath(); fs('#C88A1C', 7);
  ctx.restore();
  pessoa({ ...pp, x, y, s, t, vira: v, olhar: [lado * Math.min(1, Math.abs(ang) * 1.5), -.3], bracoE: 2.55, bracoD: 2.55, semSombra: true });
  brilho(x - 50 * s * v, y - 520 * s, 200 * s, 'rgba(255,244,190,1)', .3 + .2 * Math.sin(t * 4));
}
function arcoNeutralidade(x, yb, s, k, ang, t) {
  ctx.save(); ctx.translate(x, yb + (1 - eOut(clamp(k))) * 1000 * s); ctx.scale(s, s);
  P(); poly([[-40, 0], [40, 0], [22, -660], [-22, -660]]); fs('#D6CFBF', 6);
  P(); poly([[-340, 0], [-250, 0], [-36, -660], [-78, -660]]); fs('#F4F0E6', 7);
  P(); poly([[340, 0], [250, 0], [36, -660], [78, -660]]); fs('#F4F0E6', 7);
  P(); rr(-60, -930, 120, 290, 12); fs('#F4F0E6', 7); P(); rr(-86, -700, 172, 40, 10); fs(OURO, 5); P(); rr(-80, -955, 160, 34, 10); fs(OURO, 5);
  ctx.restore();
  estatuaOuro(x, yb + (1 - eOut(clamp(k))) * 1000 * s - 955 * s, .42 * s, ang, t);
}
function notaManat(x, y, s, rot, t) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
  P(); rr(-260 + 8, -120 + 10, 520, 240, 14); encher('rgba(0,0,0,.25)');
  P(); rr(-260, -120, 520, 240, 14); fs('#9CC79A', 6); P(); rr(-240, -100, 480, 200, 10); contorno(4, '#4E8A54');
  texto('MANAT', -110, -40, { size: 60, fonte: 'Anton', cor: '#2E6A3A', sombra: false, esp: 4 }); estrela(-110, 40, 30, '#E8B23A', 3);
  P(); ell(130, 0, 92, 100); fs('#E8F0DC', 5); ctx.save(); P(); ell(130, 0, 88, 96); ctx.clip(); pessoa({ ...NIYAZOV, x: 130, y: 230, s: .42, t, semSombra: true, semPiscar: true, expr: 'sorriso' }); ctx.restore(); P(); ell(130, 0, 92, 100); contorno(5, '#4E8A54');
  ctx.restore();
}
function relogioPulso(x, y, s, t) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  P(); rr(-120, -720, 240, 1440, 40); fs('#6A4428', 7); for (let i = -6; i <= 6; i++) { if (Math.abs(i) < 2) continue; P(); ell(0, i * 100, 12, 12); fs('#4A2E1A', 3); }
  P(); ell(0, 0, 280, 280); fs(OURO, 9); P(); ell(0, 0, 240, 240); fs('#F6EEDC', 6);
  ctx.save(); P(); ell(0, 0, 236, 236); ctx.clip(); brilho(0, -40, 260, 'rgba(120,170,220,1)', .4); pessoa({ ...NIYAZOV, x: 0, y: 330, s: .62, t, semSombra: true, expr: 'sorriso' }); ctx.restore();
  for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; P(); ctx.moveTo(Math.cos(a) * 210, Math.sin(a) * 210); ctx.lineTo(Math.cos(a) * 232, Math.sin(a) * 232); contorno(i % 3 ? 4 : 9, ESCURO); }
  const ah = t * .5 - 1, am = t * 5;
  P(); ctx.moveTo(0, 0); ctx.lineTo(Math.cos(ah) * 120, Math.sin(ah) * 120); contorno(14, ESCURO); P(); ctx.moveTo(0, 0); ctx.lineTo(Math.cos(am) * 190, Math.sin(am) * 190); contorno(8, '#D8342A'); P(); ell(0, 0, 16, 16); fs(OURO, 4);
  P(); rr(268, -40, 50, 80, 12); fs(OURO, 5); brilho(-120, -150, 120, 'rgba(255,255,255,1)', .35);
  ctx.restore();
}
function montanhasKD(y, t) {
  P(); ctx.moveTo(-300, y); const pts = [[-300, y], [-60, y - 560], [180, y - 300], [420, y - 760], [640, y - 420], [860, y - 820], [1100, y - 380], [1380, y - 600], [1380, y + 600], [-300, y + 600]]; ctx.moveTo(pts[0][0], pts[0][1]); pts.forEach(p => ctx.lineTo(p[0], p[1])); ctx.closePath(); fs('#A88A62', 7);
  for (const [x, yy] of [[-60, y - 560], [420, y - 760], [860, y - 820], [1380, y - 600]]) { P(); poly([[x - 70, yy + 90], [x, yy], [x + 70, yy + 90]]); fs('#8E7250', 4); }
  ctx.fillStyle = '#C8A878'; ctx.fillRect(-300, y + 200, W + 600, 1000);
}
const TRILHA = [[150, 1520], [620, 1400], [280, 1260], [720, 1130], [360, 990], [760, 860], [480, 730], [700, 600]];
function trilhaConcreto(k, lw = 26) { let tot = 0; const segs = []; for (let i = 1; i < TRILHA.length; i++) { const d = Math.hypot(TRILHA[i][0] - TRILHA[i - 1][0], TRILHA[i][1] - TRILHA[i - 1][1]); segs.push(d); tot += d; } let rest = tot * clamp(k); P(); ctx.moveTo(TRILHA[0][0], TRILHA[0][1]); for (let i = 1; i < TRILHA.length && rest > 0; i++) { const f = Math.min(1, rest / segs[i - 1]); ctx.lineTo(lerp(TRILHA[i - 1][0], TRILHA[i][0], f), lerp(TRILHA[i - 1][1], TRILHA[i][1], f)); rest -= segs[i - 1]; } contorno(lw + 12, OL); ctx.stroke(); contorno(lw, '#E4E0D6'); ctx.setLineDash([18, 22]); contorno(4, '#A8A49A'); ctx.setLineDash([]); }
function noTrilha(u) { u = clamp(u) * (TRILHA.length - 1); const i = Math.min(TRILHA.length - 2, Math.floor(u)), f = u - i; return [lerp(TRILHA[i][0], TRILHA[i + 1][0], f), lerp(TRILHA[i][1], TRILHA[i + 1][1], f), TRILHA[i + 1][0] > TRILHA[i][0] ? 1 : -1]; }
function gotaSuor(x, y, k) { if (k <= 0) return; alfa(1 - k, () => { P(); ctx.moveTo(x, y + k * 60 - 16); ctx.quadraticCurveTo(x + 12, y + k * 60 + 6, x, y + k * 60 + 12); ctx.quadraticCurveTo(x - 12, y + k * 60 + 6, x, y + k * 60 - 16); fs('#7AC8F0', 3); }); }
function livroRuhnama(x, y, s, rot, t, aberto = 0) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
  if (aberto > 0) { ctx.save(); ctx.scale(1, 1); P(); rr(-340, -230, 340, 460, 12); fs('#F6EFDE', 6); P(); rr(0, -230, 340, 460, 12); fs('#F6EFDE', 6); linhas(-300, -160, 7, 260, 44); linhas(40, -160, 7, 260, 44); ctx.restore(); ctx.restore(); return; }
  brilho(0, 0, 330, 'rgba(255,210,120,1)', .25 + .12 * Math.sin(t * 4));
  P(); rr(-170 + 10, -230 + 12, 340, 460, 14); encher('rgba(0,0,0,.3)');
  P(); rr(-170, -230, 340, 460, 14); fs('#C23A72', 7); P(); rr(-170, -230, 40, 460, [14, 0, 0, 14]); fs('#9A2A58', 5);
  P(); rr(-118, -196, 260, 392, 8); contorno(5, OURO);
  P(); ell(12, 40, 74, 74); contorno(6, OURO); estrela(12, 40, 40, OURO, 0, t * .3, 8);
  texto('RUHNAMA', 12, -120, { size: 58, fonte: 'Anton', cor: '#FFE08A', sombra: false, esp: 3 });
  ctx.restore();
}
function pena(x, y, s, rot) { ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s); P(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(-60, -160, 20, -320); ctx.quadraticCurveTo(70, -160, 0, 0); fs(OURO, 5); P(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(10, -160, 20, -310); contorno(3, '#A8741A'); ctx.restore(); }
function paginaMes(x, y, s, rot, nome, cor = '#E2412E', risco = 0, novo = null, kNovo = 0) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
  P(); rr(-230 + 10, -270 + 12, 460, 540, 18); encher('rgba(0,0,0,.3)'); P(); rr(-230, -270, 460, 540, 18); fs('#F6EEDC', 7); P(); rr(-230, -270, 460, 120, [18, 18, 0, 0]); fs(cor, 7);
  const f = Math.min(1, 400 / larguraTexto(nome, 70, 'Anton')); texto(nome, 0, -208, { size: 70 * f, fonte: 'Anton', cor: '#fff', sombra: false, esp: 2 });
  for (let r = 0; r < 5; r++) for (let c = 0; c < 7; c++) { P(); rr(-196 + c * 57, -120 + r * 70, 44, 50, 6); fs(r === 2 && c === 3 ? '#F2C8C0' : '#E8DEC8', 2); }
  if (risco > 0) { const k = eOut(clamp(risco)); P(); ctx.moveTo(-200, -200); ctx.lineTo(-200 + 400 * k, -216); contorno(16, '#D92B1E'); }
  if (novo && kNovo > 0) escalaEm(0, 110, eBack(clamp(kNovo)), () => { const w = Math.min(520, larguraTexto(novo, 76, 'Anton') + 70); P(); rr(-w / 2, 50, w, 120, 16); fs(LARANJA, 7); const ff = Math.min(1, (w - 50) / larguraTexto(novo, 76, 'Anton')); texto(novo, 0, 112, { size: 76 * ff, fonte: 'Anton', cor: '#fff', sombra: false }); });
  ctx.restore();
}
function paoTurco(x, y, s, t) { ctx.save(); ctx.translate(x, y); ctx.rotate(Math.sin(t * 1.5) * .04); ctx.scale(s, s); P(); ell(0, 10, 300, 110); encher('rgba(0,0,0,.25)'); P(); ell(0, 0, 300, 120); fs('#D99A48', 8); P(); ell(0, -6, 200, 74); fs('#E8B868', 5); for (let i = 0; i < 16; i++) { const a = i / 16 * Math.PI * 2; P(); ell(Math.cos(a) * 130, -6 + Math.sin(a) * 46, 9, 6); encher('#A8682A'); } P(); ell(0, -6, 40, 16); fs('#C88A40', 4); brilho(-100, -60, 90, 'rgba(255,255,255,1)', .25); ctx.restore(); }
function etiqueta(x, y, s, rot, txt, cor = '#F6EEDC', corTxt = ESCURO) { ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s); const w = larguraTexto(txt, 64, 'Anton') + 80; P(); rr(-w / 2, -60, w, 120, 14); fs(cor, 6); P(); ell(-w / 2 + 30, 0, 12, 12); fs('#fff', 3); texto(txt, 14, 4, { size: 64, fonte: 'Anton', cor: corTxt, sombra: false }); ctx.restore(); return w * s; }
function palcoShow(yb, t) { ctx.fillStyle = '#3A1A2A'; ctx.fillRect(-300, -300, W + 600, yb + 300); holofote(260, -60, .25, 1800, 260, .18); holofote(820, -60, -.25, 1800, 260, .18); P(); ctx.rect(-300, yb, W + 600, 900); fs('#7A4A2A', 0); ctx.fillStyle = '#5A3420'; for (let x = -300; x < W + 300; x += 120) ctx.fillRect(x, yb, 6, 900); P(); ctx.rect(-300, yb, W + 600, 26); fs('#9A6A3A', 0); }
function cortinas(k, t) { const y = lerp(-2000, 0, eIn(clamp(k))); for (const l of [-1, 1]) { P(); ctx.rect(l < 0 ? -300 : W - 120, -300, 420, H + 600); encher('#9A1A24'); } P(); ctx.rect(-300, y - 400, W + 600, 2100); fs('#B8202C', 0); ctx.strokeStyle = '#8A1620'; ctx.lineWidth = 10; for (let x = -280; x < W + 300; x += 90) { P(); ctx.moveTo(x + Math.sin(t * 2 + x) * 8, y - 400); ctx.lineTo(x, y + 1700); ctx.stroke(); } P(); rr(-300, -120, W + 600, 200, 0); fs('#B8202C', 0); for (let x = -260; x < W + 300; x += 160) { P(); ctx.arc(x, 80, 80, 0, Math.PI); fs('#9A1A24', 5); } }
function fitaGravada(x, y, s, t) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); P(); rr(-200, -120, 400, 240, 18); fs('#2A2A30', 7); P(); rr(-170, -96, 340, 110, 10); fs('#F2E2B8', 4); texto('FITA GRAVADA', 0, -42, { size: 40, fonte: 'Anton', cor: '#7A2A1E', sombra: false }); for (const l of [-1, 1]) { P(); ell(l * 90, 60, 40, 40); fs('#E8E4D8', 5); ctx.save(); ctx.translate(l * 90, 60); ctx.rotate(t * 6); for (let i = 0; i < 3; i++) { ctx.rotate(Math.PI * 2 / 3); P(); ctx.rect(-4, -34, 8, 22); encher('#2A2A30'); } ctx.restore(); } ctx.restore(); }
function caixaSom(x, yb, s) { ctx.save(); ctx.translate(x, yb); ctx.scale(s, s); P(); rr(-110, -420, 220, 420, 14); fs('#2A2A30', 7); for (const [yy, r] of [[-300, 70], [-110, 50]]) { P(); ell(0, yy, r, r); fs('#4A4A52', 5); P(); ell(0, yy, r * .4, r * .4); fs('#1A1A1E', 3); } ctx.restore(); }
function bocaDente(x, y, s, t, ouro = 1) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); P(); ctx.moveTo(-360, -40); ctx.quadraticCurveTo(0, -150, 360, -40); ctx.quadraticCurveTo(0, 260, -360, -40); fs('#C8505A', 10); P(); ctx.moveTo(-300, -30); ctx.quadraticCurveTo(0, -100, 300, -30); ctx.quadraticCurveTo(0, 170, -300, -30); fs('#5A1E22', 6);
  for (let i = -4; i <= 4; i++) { const xx = i * 62, yy = -60 + Math.abs(i) * 4; P(); rr(xx - 28, yy, 56, 74, [4, 4, 16, 16]); fs(i === 1 && ouro ? OURO : '#F8F6EE', 5); }
  if (ouro) { brilho(62, -20, 120, 'rgba(255,240,160,1)', .6 + .3 * Math.sin(t * 10)); estrela(80, -40, 30 + 8 * Math.sin(t * 10), '#fff', 0, t * 2, 4); }
  ctx.restore(); }
function cachorro(x, yb, s, t) { ctx.save(); ctx.translate(x, yb); ctx.scale(s, s); const m = Math.sin(t * 14) * 6;
  P(); ctx.moveTo(150, -150); ctx.quadraticCurveTo(230, -230 + Math.sin(t * 12) * 40, 210, -280); contorno(16, '#B8803A');
  P(); rr(-170, -200, 330, 130, 60); fs('#D9A050', 7); for (const xx of [-130, -60, 70, 130]) { P(); rr(xx - 20, -100, 40, 100, 14); fs('#D9A050', 6); }
  P(); ell(-200, -230 + m * .3, 90, 80); fs('#E8B868', 7); P(); ell(-250, -300, 30, 60, -.5); fs('#8A5A2A', 5); P(); ell(-150, -300, 30, 60, .5); fs('#8A5A2A', 5);
  P(); ell(-215, -245, 9, 10); encher('#1D1410'); P(); ell(-280, -210, 20, 14); encher('#2A1C17');
  ctx.save(); ctx.translate(-300, -170 + m); ctx.rotate(.2 + Math.sin(t * 7) * .1); P(); rr(-90, -14, 180, 28, 14); ell(-90, -16, 22, 18); ell(-90, 16, 22, 18); ell(90, -16, 22, 18); ell(90, 16, 22, 18); fs('#F4EEDC', 5); ctx.restore();
  ctx.restore(); }
function hospital(x, yb, s, aceso = 1) { ctx.save(); ctx.translate(x, yb); ctx.scale(s, s); P(); ctx.rect(-360, -620, 720, 620); fs('#F4F2EE', 7); for (let r = 0; r < 3; r++) for (let c = 0; c < 5; c++) { if (c === 2 && r === 2) continue; P(); rr(-310 + c * 130, -560 + r * 170, 80, 110, 6); fs(aceso ? '#8AC0E0' : '#4A5460', 4); } P(); rr(-90, -200, 180, 200, 8); fs('#5A8AB0', 6); P(); rr(-130, -720, 260, 120, 16); fs('#2E6AB8', 6); texto('H', 0, -658, { size: 90, fonte: 'Anton', cor: '#fff', sombra: false }); ctx.restore(); }
function iconeH(x, y, s, apagado) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); P(); rr(-34, -34, 68, 68, 12); fs(apagado ? '#5A5A60' : '#2E6AB8', 5); texto('H', 0, 3, { size: 50, fonte: 'Anton', cor: apagado ? '#8A8A90' : '#fff', sombra: false }); ctx.restore(); }
function cadeado(x, y, s, k = 1) { if (k <= 0) return; const yy = y - (1 - eOut(clamp(k))) * 200; alfa(clamp(k * 3), () => { ctx.save(); ctx.translate(x, yy); ctx.scale(s, s); P(); ctx.arc(0, -20, 34, Math.PI, 0); contorno(14, '#8A8A90'); P(); rr(-50, -20, 100, 84, 12); fs(OURO, 6); P(); ell(0, 16, 10, 14); encher('#5A3A10'); ctx.restore(); }); }
function estetoscopio() { P(); ctx.moveTo(-20, -60); ctx.quadraticCurveTo(-40, 40, 20, 60); contorno(8, '#2A2A30'); P(); ell(26, 66, 20, 20); fs('#C8CCD0', 5); }
function placaEstrada(x, yb, s, txt, t) { ctx.save(); ctx.translate(x, yb); ctx.rotate(Math.sin(t * 1.3) * .02); ctx.scale(s, s); P(); rr(-14, -460, 28, 460, 6); fs('#8A8A90', 5); const w = larguraTexto(txt, 60, 'Anton') + 140; P(); poly([[-w / 2, -520], [w / 2 - 50, -520], [w / 2, -460], [w / 2 - 50, -400], [-w / 2, -400]]); fs('#2E8A4A', 7); texto(txt, -20, -458, { size: 60, fonte: 'Anton', cor: '#fff', sombra: false }); ctx.restore(); }
function calor(t, y0) { ctx.strokeStyle = 'rgba(255,255,255,.25)'; ctx.lineWidth = 5; for (let i = 0; i < 6; i++) { const x = 100 + i * 170, k = (t * .6 + i * .3) % 1; P(); for (let j = 0; j <= 8; j++) { const yy = y0 - k * 300 - j * 16; j ? ctx.lineTo(x + Math.sin(j + t * 6) * 10, yy) : ctx.moveTo(x, yy); } ctx.stroke(); } }
function biblioteca(x, yb, s, kPorta) { ctx.save(); ctx.translate(x, yb); ctx.scale(s, s); P(); ctx.rect(-400, -640, 800, 640); fs('#E8D8B8', 7); P(); poly([[-440, -640], [0, -820], [440, -640]]); fs('#A85A3A', 7); for (const a of [-300, -170, 170, 300]) { P(); ctx.rect(a - 30, -560, 60, 560); fs('#F4ECD8', 5); } P(); rr(-280, -620, 560, 70, 10); fs('#5A3A26', 5); texto('BIBLIOTECA', 0, -585, { size: 54, fonte: 'Anton', cor: '#F4E2A0', sombra: false, esp: 4 });
  P(); rr(-120, -380, 240, 380, 6); fs('#2A1C14', 6); const k = eOut(clamp(kPorta)); for (const l of [-1, 1]) { P(); ctx.rect(l < 0 ? -120 : 120 - 120 * k, -380, 120 * k, 380); fs('#7A4A2A', 5); }
  if (k < 1) { const r = aleat(3); for (let i = 0; i < 8; i++) { P(); rr(-100 + i * 25, -300 + (i % 2) * 6, 20, 70 - (i % 3) * 8, 3); fs(['#C8282A', '#3D7BD9', '#2E8A4A', '#E8B23A'][i % 4], 2); } }
  ctx.restore(); }
function estante(x, y, s, t, soRuhnama = 1) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); P(); rr(-360, -500, 720, 1000, 10); fs('#8A5A34', 8); for (let i = 0; i < 4; i++) { P(); rr(-330, -470 + i * 240, 660, 200, 6); fs('#5A3A22', 4); }
  if (!soRuhnama) { const r = aleat(7); for (let i = 0; i < 4; i++) for (let j = 0; j < 10; j++) { P(); rr(-320 + j * 64, -440 + i * 240, 50, 160 - r() * 30, 4); fs(['#C8282A', '#3D7BD9', '#2E8A4A', '#E8B23A', '#7A3AA8'][(i + j) % 5], 3); } }
  ctx.restore(); if (soRuhnama) livroRuhnama(x, y - 110 * s + Math.sin(t * 2) * 6, .42 * s, 0, t); }
function envelope(x, y, s, rot, txt, corte = 0) { const k = eOut(clamp(corte)); for (const l of [-1, 1]) { ctx.save(); ctx.translate(x + l * k * 60, y + k * 40); ctx.rotate(rot + l * k * .25); ctx.scale(s, s); ctx.beginPath(); ctx.rect(l < 0 ? -300 : (k > 0 ? 0 : -300), -170, k > 0 ? 300 : 600, 340); ctx.clip(); P(); rr(-280, -160, 560, 320, 12); fs('#F0E2C0', 7); P(); ctx.moveTo(-280, -160); ctx.lineTo(0, 20); ctx.lineTo(280, -160); contorno(5, '#C8B080'); P(); rr(-230, 60, 460, 70, 8); fs('#2E6A3A', 4); texto(txt, 0, 96, { size: 42, fonte: 'Anton', cor: '#fff', sombra: false }); ctx.restore(); if (k <= 0) break; } }
function velas(xs, y, t) { xs.forEach((x, i) => { P(); rr(x - 18, y - 90, 36, 90, 6); fs('#F4F0E4', 5); const fl = 1 + Math.sin(t * 9 + i) * .15; brilho(x, y - 112, 70, 'rgba(255,200,100,1)', .45); P(); ell(x, y - 112, 12 * fl, 22 * fl); encher('#FFC84A'); }); }
function dente(x, y, s, t) { ctx.save(); ctx.translate(x, y + Math.sin(t * 2.4) * 10); ctx.rotate(Math.sin(t * 1.7) * .08); ctx.scale(s, s); P(); ctx.moveTo(-110, -90); ctx.bezierCurveTo(-120, -170, -30, -170, 0, -130); ctx.bezierCurveTo(30, -170, 120, -170, 110, -90); ctx.bezierCurveTo(100, 0, 80, 150, 50, 150); ctx.bezierCurveTo(20, 150, 20, 40, 0, 40); ctx.bezierCurveTo(-20, 40, -20, 150, -50, 150); ctx.bezierCurveTo(-80, 150, -100, 0, -110, -90); fs('#FBFAF4', 8); brilho(-40, -90, 60, 'rgba(255,255,255,1)', .6); ctx.restore(); }
function espelhoDentista() { P(); ctx.moveTo(0, 0); ctx.lineTo(60, -150); contorno(8, '#9AA0A8'); P(); ell(66, -170, 26, 26); fs('#CFE4F0', 5); }
function faixaPresidente(x, y, s, rot) { ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s); P(); rr(-60, -260, 120, 520, 10); fs('#1F8A48', 6); P(); rr(-60, -260, 30, 520, 4); fs('#C42A30', 0); estrela(10, 140, 30, OURO, 4); ctx.restore(); }
function pedestal(x, yb, s) { ctx.save(); ctx.translate(x, yb); ctx.scale(s, s); P(); poly([[-330, 0], [330, 0], [280, -300], [-280, -300]]); fs('#F4F2EC', 8); ctx.strokeStyle = '#D8D4CA'; ctx.lineWidth = 6; for (const [a, b, c, d] of [[-250, -40, -120, -220], [60, -30, 200, -250], [-60, -280, 20, -120]]) { P(); ctx.moveTo(a, b); ctx.lineTo(c, d); ctx.stroke(); } ctx.restore(); }
function cavaloOuro(x, yb, s, t, pp = BERDI_OURO) {
  ctx.save(); ctx.translate(x, yb); ctx.scale(s, s); const O = '#E8B23A', O2 = '#C88A1C';
  P(); ctx.moveTo(250, -320); ctx.quadraticCurveTo(350, -280, 320, -120); contorno(34, O2);
  for (const lx of [150, -120]) { P(); rr(lx - 24, -230, 48, 230, 18); fs(O2, 6); P(); rr(lx - 30, -24, 60, 26, 8); fs('#A8741A', 4); }
  P(); ell(20, -300, 260, 115); fs(O, 8);
  P(); rr(156, -240, 52, 240, 18); fs(O, 6); P(); rr(150, -24, 64, 26, 8); fs('#A8741A', 4);
  ctx.save(); ctx.translate(-170, -250); ctx.rotate(-1.0); P(); rr(-26, 0, 52, 120, 18); fs(O, 6); ctx.translate(0, 120); ctx.rotate(1.3); P(); rr(-24, 0, 48, 100, 16); fs(O, 6); ctx.restore();
  P(); poly([[-180, -370], [-250, -520], [-150, -560], [-90, -390]]); fs(O, 8);
  P(); ell(-275, -500, 110, 52, -.55); fs(O, 8); P(); ell(-352, -452, 28, 22, -.55); fs(O2, 5);
  P(); poly([[-200, -560], [-182, -620], [-158, -552]]); fs(O, 5); P(); ell(-262, -528, 9, 9); encher('#7A4A10');
  P(); ctx.moveTo(-170, -568); ctx.quadraticCurveTo(-110, -470, -90, -380); contorno(20, O2);
  ctx.restore();
  pessoa({ ...pp, x: x + 10 * s, y: yb - 258 * s, s: .75 * s, t, semPernas: true, semSombra: true, bracoD: 2.5, bracoE: .3 });
  ctx.save(); ctx.translate(x, yb); ctx.scale(s, s); P(); ctx.moveTo(30, -330); ctx.quadraticCurveTo(70, -270, 50, -200); contorno(46, OL); contorno(36, '#D49A26'); P(); rr(20, -214, 80, 36, 14); fs('#B8801C', 5); ctx.restore();
  brilho(x - 120 * s, yb - 520 * s, 260 * s, 'rgba(255,244,190,1)', .3 + .2 * Math.sin(t * 4));
}
function panoRevela(x, yb, s, k, t) { if (k >= 1) return; const y = lerp(0, 900, eIn(clamp(k))); alfa(1 - clamp(k * 1.4 - .2), () => { ctx.save(); ctx.translate(x, yb + y * s); ctx.scale(s, s); P(); ctx.moveTo(-340, 0); ctx.quadraticCurveTo(-380, -500, -120, -800); ctx.quadraticCurveTo(0, -880, 120, -800); ctx.quadraticCurveTo(380, -500, 340, 0); ctx.closePath(); fs('#7A2A6A', 8); ctx.strokeStyle = '#5A1A4E'; ctx.lineWidth = 8; for (const a of [-200, -60, 80, 220]) { P(); ctx.moveTo(a * .6, -760); ctx.quadraticCurveTo(a + Math.sin(t * 3 + a) * 20, -400, a, 0); ctx.stroke(); } ctx.restore(); }); }
function brilhos(t, n = 10, sem = 4) { const r = aleat(sem); for (let i = 0; i < n; i++) { const x = 80 + r() * 920, y = 300 + r() * 1000, f = r(), k = (t * 1.2 + f) % 1; estrela(x, y, 30 * Math.sin(k * Math.PI), '#FFF4C0', 0, t, 4); } }
function portaoCeu(x, y, s, k, t) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); brilho(0, -100, 500, 'rgba(255,250,210,1)', .6 * k + .2); const a = eOut(clamp(k)); for (const l of [-1, 1]) { ctx.save(); ctx.translate(l * 260, 0); ctx.scale(1 - a * .75, 1); P(); ctx.rect(l < 0 ? 0 : -260, -400, 260, 400); fs('rgba(255,236,160,.25)', 0); for (let i = 0; i < 6; i++) { P(); ctx.rect((l < 0 ? 20 : -240) + i * 40, -400, 14, 400); fs(OURO, 3); } ctx.restore(); } P(); ctx.arc(0, -400, 270, Math.PI, 0); contorno(18, OURO); ctx.restore(); }
function carroLado(x, yb, s, t, cor = '#3D7BD9') { ctx.save(); ctx.translate(x, yb); ctx.scale(s, s); P(); rr(-330, -200, 660, 150, 40); fs(cor, 7); P(); ctx.moveTo(-200, -200); ctx.lineTo(-130, -330); ctx.lineTo(150, -330); ctx.lineTo(230, -200); ctx.closePath(); fs(cor, 7); P(); ctx.moveTo(-170, -205); ctx.lineTo(-115, -305); ctx.lineTo(0, -305); ctx.lineTo(0, -205); ctx.closePath(); fs('#9ACAE8', 5); P(); ctx.moveTo(25, -205); ctx.lineTo(25, -305); ctx.lineTo(140, -305); ctx.lineTo(195, -205); ctx.closePath(); fs('#9ACAE8', 5); for (const l of [-1, 1]) { P(); ell(l * 200, -50, 62, 62); fs('#2A2A30', 7); ctx.save(); ctx.translate(l * 200, -50); ctx.rotate(t * 3); P(); ell(0, 0, 26, 26); fs('#C8CCD0', 4); P(); ctx.moveTo(-26, 0); ctx.lineTo(26, 0); contorno(4); ctx.restore(); } P(); rr(-60, -390, 120, 60, 8); fs('#F2E24A', 5); texto('AUTO', 0, -359, { size: 34, fonte: 'Anton', cor: ESCURO, sombra: false }); ctx.restore(); }
function folhaProva(x, y, s, rot, t) { ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s); P(); rr(-320 + 10, -300 + 12, 640, 600, 12); encher('rgba(0,0,0,.3)'); P(); rr(-320, -300, 640, 600, 12); fs('#F8F4E8', 7); texto('PROVA DE DIREÇÃO', 0, -236, { size: 56, fonte: 'Anton', cor: '#2E5A8A', sombra: false }); P(); ctx.moveTo(-280, -186); ctx.lineTo(280, -186); contorno(4, '#C8C0B0'); texto('PERGUNTA 1:', -150, -120, { size: 44, cor: ESCURO, sombra: false }); texto('O QUE DIZ', 0, -40, { size: 66, fonte: 'Anton', cor: '#C23A72', sombra: false }); texto('O RUHNAMA?', 0, 40, { size: 66, fonte: 'Anton', cor: '#C23A72', sombra: false }); for (let i = 0; i < 3; i++) { P(); rr(-250, 110 + i * 60, 34, 34, 6); fs('#fff', 4); linhas(-190, 128 + i * 60, 1, 380, 0); } ctx.restore(); }
function grua(x, yb, s, t, carga) { ctx.save(); ctx.translate(x, yb); ctx.scale(s, s); P(); ctx.rect(-26, -1200, 52, 1200); fs('#E8B23A', 6); for (let y = -1180; y < 0; y += 70) { P(); ctx.moveTo(-26, y); ctx.lineTo(26, y + 70); contorno(4, '#A8822A'); } P(); ctx.rect(-760, -1240, 900, 46); fs('#E8B23A', 6); P(); rr(80, -1290, 120, 90, 8); fs('#5A5A60', 5); ctx.restore(); if (carga) carga(x - 640 * s, yb - 1194 * s); }


// =================== #11 BOKASSA — ajudantes da República Centro-Africana ===================
// (LEGENDA_TEXTO do Bokassa removida: a do Marcos fica em planos_a.js)

// ---------- mapa da África Central (contornos aproximados) ----------
const CAR = [[14.4, 6.0], [15.1, 7.5], [16.6, 7.9], [17.6, 8.0], [18.6, 8.9], [20.1, 9.1], [21.0, 9.5], [21.7, 10.6], [22.9, 10.9], [23.5, 10.5], [24.2, 8.7], [25.3, 7.8], [26.4, 6.6], [27.4, 5.1], [25.5, 5.3], [22.9, 4.8], [22.4, 4.1], [20.5, 4.4], [19.4, 5.1], [18.6, 4.4], [18.5, 3.5], [16.6, 3.5], [16.2, 2.2], [15.9, 3.0], [15.0, 3.9], [14.6, 4.9]];
const CHADE = [[15.1, 7.5], [16.6, 7.9], [17.6, 8.0], [18.6, 8.9], [20.1, 9.1], [21.0, 9.5], [21.7, 10.6], [22.9, 10.9], [23.4, 13.5], [22, 16], [15.5, 16], [14.2, 12], [15.2, 10], [15.5, 8.5]];
const SUDAO_C = [[22.9, 10.9], [23.5, 10.5], [24.2, 8.7], [25.3, 7.8], [26.4, 6.6], [27.4, 5.1], [30, 3.8], [34, 4.5], [34, 16], [22, 16], [23.4, 13.5]];
const ZAIRE_C = [[27.4, 5.1], [25.5, 5.3], [22.9, 4.8], [22.4, 4.1], [20.5, 4.4], [19.4, 5.1], [18.6, 4.4], [18.5, 3.5], [17.6, -3], [30, -3], [30, 3.8]];
const CONGO_C = [[18.5, 3.5], [16.6, 3.5], [16.2, 2.2], [13.5, 1.5], [11, -3], [17.6, -3]];
const CAMAROES_C = [[15.1, 7.5], [14.4, 6.0], [14.6, 4.9], [15.0, 3.9], [15.9, 3.0], [16.2, 2.2], [13.5, 1.5], [9.5, 2.2], [8.5, 4.5], [10, 6.5], [11.8, 7], [13, 9.5], [14.2, 12], [15.2, 10], [15.5, 8.5]];
const MAPA_C = { x: 540, y: 900, lon: 20.9, lat: 6.8, k: 62 };
function mapaRCA(t, destaque = 1) {
  fundoMapa(t); const m = MAPA_C;
  pais(CHADE, m, '#3A4A66', 6); pais(SUDAO_C, m, '#4A5A78', 6); pais(ZAIRE_C, m, '#3A4A66', 6); pais(CONGO_C, m, '#4A5A78', 6); pais(CAMAROES_C, m, '#4A5A78', 6);
  pais(CAR, m, tom('#2E9A54', 1 + .12 * Math.sin(t * 6) * destaque), 7);
  const [px, py] = projI(18.56, 4.36, m); estrela(px, py, 18, OURO, 4); return [px, py];
}
function rotulosRCA(a) {
  alfa(a, () => { const o = { size: 40, fonte: 'Anton', cor: 'rgba(255,255,255,.7)', contorno: 7 };
    [['CHADE', 18.5, 11.6], ['SUDÃO', 28, 9.6], ['ZAIRE', 23.5, 1.6], ['CONGO', 15.8, 0.8]].forEach(([s, lo, la]) => { const [x, y] = projI(lo, la, MAPA_C); texto(s, x, y, o); });
    texto('CAMARÕES', 80, 1000, { ...o, size: 36, rot: -Math.PI / 2 }); });
}

// ---------- bandeiras ----------
let BAND_CF = null, BAND_FR = null;
function bandeiraBaseCF() {
  const c = document.createElement('canvas'); c.width = 600; c.height = 400; const g = c.getContext('2d'); const old = ctx; ctx = g;
  ['#003082', '#FFFFFF', '#289728', '#FFCE00'].forEach((cor, i) => { g.fillStyle = cor; g.fillRect(0, i * 100, 600, 101); });
  g.fillStyle = '#D21034'; g.fillRect(250, 0, 100, 400); estrela(80, 50, 36, '#FFCE00', 0);
  ctx = old; return c;
}
function bandeiraBaseFR() {
  const c = document.createElement('canvas'); c.width = 600; c.height = 400; const g = c.getContext('2d');
  g.fillStyle = '#0055A4'; g.fillRect(0, 0, 200, 400); g.fillStyle = '#FFFFFF'; g.fillRect(200, 0, 200, 400); g.fillStyle = '#EF4135'; g.fillRect(400, 0, 200, 400);
  return c;
}
function bandeiraCF(x, y, w, h, t, mastro = true) { if (!BAND_CF) BAND_CF = bandeiraBaseCF(); bandeiraImg(BAND_CF, x, y, w, h, t, mastro); }
function bandeiraFR(x, y, w, h, t, mastro = true) { if (!BAND_FR) BAND_FR = bandeiraBaseFR(); bandeiraImg(BAND_FR, x, y, w, h, t, mastro); }

// ---------- coroa, manto, trono, Napoleão ----------
function coroaImp(x, y, s, t, racha = 0) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  const metade = (l) => {
    ctx.save(); if (racha > 0) { ctx.translate(l * racha * 60, racha * 30); ctx.rotate(l * racha * .25); }
    P(); ctx.rect(l < 0 ? -200 : 0, -260, 200, 400); ctx.clip();
    P(); ctx.moveTo(-118, -8); ctx.bezierCurveTo(-118, -170, 118, -170, 118, -8); ctx.closePath(); fs('#A8182A', 6);
    for (const a of [[-118, -110], [0, 0], [118, 110]]) { P(); ctx.moveTo(a[0], -8); if (a[0] === 0) ctx.lineTo(0, -150); else ctx.quadraticCurveTo(a[1], -150, 0, -150); contorno(24, OL); contorno(14, OURO); }
    P(); ell(0, -168, 26, 26); fs(OURO, 6); P(); ctx.moveTo(0, -194); ctx.lineTo(0, -236); ctx.moveTo(-16, -218); ctx.lineTo(16, -218); contorno(14, OL); contorno(8, OURO);
    P(); rr(-135, -14, 270, 66, 14); fs(OURO, 7); for (const a of [-92, 92]) { P(); ell(a, 19, 15, 15); fs('#D8342A', 4); } for (const a of [-52, 52]) { P(); ell(a, 19, 11, 11); fs('#3D7BD9', 4); }
    P(); poly([[0, -16], [30, 8], [0, 50], [-30, 8]]); fs('#E6F6FF', 5); P(); ctx.moveTo(-30, 8); ctx.lineTo(30, 8); ctx.moveTo(0, -16); ctx.lineTo(0, 50); contorno(2.5, '#9AC8E0');
    ctx.restore();
  };
  metade(-1); metade(1);
  if (racha > 0) { P(); ctx.moveTo(0, -240); for (let i = 1; i <= 8; i++) ctx.lineTo((i % 2 ? 14 : -14), -240 + i * 36); contorno(6 * clamp(racha * 3), '#1D1410'); }
  brilho(0, 16, 90, 'rgba(255,255,255,1)', .45 + .35 * Math.sin(t * 7)); estrela(16, 0, 18 + 8 * Math.sin(t * 7), '#fff', 0, 0, 4);
  ctx.restore();
}
function mantoImp(x, y, s) { // capa vermelha atrás do corpo (desenhar antes da pessoa)
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  P(); poly([[-150, -330], [150, -330], [290, 0], [-290, 0]]); fs('#B8202C', 7);
  for (const l of [-1, 1]) { P(); poly([[l * 150, -330], [l * 190, -330], [l * 330, 0], [l * 290, 0]]); fs('#F6F2EA', 5); for (let i = 0; i < 6; i++) { P(); ell(l * (180 + i * 22), -290 + i * 55, 5, 9); encher('#1D1410'); } }
  ctx.restore();
}
function tronoAguia(x, yb, s, t) {
  ctx.save(); ctx.translate(x, yb); ctx.scale(s, s);
  for (const l of [-1, 1]) for (let i = 0; i < 6; i++) { ctx.save(); ctx.translate(l * 70, -520); ctx.rotate(-l * (1.5 + i * .21)); P(); rr(-30, 0, 60, 250 + i * 24, 30); fs(i % 2 ? '#E8B23A' : '#D49A26', 6); ctx.restore(); }
  P(); ell(0, -520, 110, 170); fs('#E8B23A', 7); for (let i = 0; i < 4; i++) { P(); ctx.arc(0, -560 + i * 50, 60, .3, Math.PI - .3); contorno(5, '#B8821E'); }
  P(); ell(0, -720, 62, 58); fs('#F0C24A', 7); P(); poly([[30, -730], [92, -712], [40, -690]]); fs('#E8862A', 5); P(); ell(16, -734, 9, 9); encher('#1D1410');
  P(); rr(-200, -330, 400, 90, 26); fs('#B8202C', 7); P(); rr(-230, -250, 460, 250, 24); fs('#D49A26', 7); P(); rr(-190, -210, 380, 170, 16); contorno(5, '#B8821E');
  brilho(-60, -600, 140, 'rgba(255,255,255,1)', .25 + .2 * Math.sin(t * 5));
  ctx.restore();
}
function bicorne(x, y, s) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  P(); ctx.moveTo(-210, 0); ctx.quadraticCurveTo(0, -200, 210, 0); ctx.quadraticCurveTo(0, -46, -210, 0); fs('#1A1A22', 7);
  P(); ctx.moveTo(-190, -10); ctx.quadraticCurveTo(0, -176, 190, -10); contorno(5, OURO);
  P(); ell(60, -70, 30, 30); fs('#EF4135', 4); P(); ell(60, -70, 20, 20); encher('#fff'); P(); ell(60, -70, 10, 10); encher('#0055A4');
  ctx.restore();
}
const NAPOLEAO = { cabelo: 'curto', corCabelo: '#4A3428', pele: '#F0C9A2', roupa: { tipo: 'farda', cor: '#24356E', calca: '#F2EEE4', dragonas: true, faixa: '#D8342A' }, expr: 'mal', naCabeca: () => bicorne(0, -545, .82) };
const BOK_COROA = { ...BOK_IMP, naCabeca: (t) => coroaImp(0, -556, .95, t) };
function quadroMoldura(x, y, s, pp, t, legenda, fundo = '#6A8AAA', manto = false) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  P(); rr(-200 + 12, -280 + 16, 400, 560, 10); encher('rgba(0,0,0,.35)'); P(); rr(-200, -280, 400, 560, 10); fs('#C9962E', 8); P(); rr(-176, -256, 352, 512, 6); fs(fundo, 6);
  ctx.save(); P(); rr(-176, -256, 352, 512, 6); ctx.clip(); brilho(0, -80, 280, 'rgba(255,255,255,1)', .3); if (manto) mantoImp(0, 460, .78); pessoa({ ...pp, x: 0, y: 460, s: .78, t, semSombra: true, semPiscar: true, bracoE: .2, bracoD: .2 }); ctx.restore();
  P(); rr(-130, 296, 260, 62, 8); fs('#C9962E', 5); texto(legenda, 0, 328, { size: 36, fonte: 'Anton', cor: '#3A2410', sombra: false });
  ctx.restore();
}

// ---------- festa e conta ----------
function fogos(t, sem = 2, n = 6) {
  const r = aleat(sem); for (let i = 0; i < n; i++) {
    const x = 120 + r() * 840, y = 260 + r() * 520, f = r(), cor = ['#FFD24A', '#FF6A4A', '#7AD0FF', '#FFFFFF', '#9AF07A'][i % 5], k = (t * .8 + f) % 1; if (k > .75) continue;
    const kk = k / .75, rad = 40 + eOut(kk) * 170;
    alfa(1 - kk, () => { brilho(x, y, rad * 1.3, 'rgba(255,240,200,1)', .25); for (let j = 0; j < 14; j++) { const a = j / 14 * Math.PI * 2; P(); ctx.moveTo(x + Math.cos(a) * rad * .55, y + Math.sin(a) * rad * .55); ctx.lineTo(x + Math.cos(a) * rad, y + Math.sin(a) * rad); contorno(7, cor); } });
  }
}
function garrafa(x, y, s, rot, k) { // champanhe; k = rolha saindo
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
  if (k > 0) { const kk = clamp(k); P(); ell(0, -200 - eOut(kk) * 260, 16, 22); fs('#D8B888', 4); alfa(1 - kk * .6, () => { for (let i = 0; i < 7; i++) { const a = -Math.PI / 2 + (i - 3) * .22; P(); ell(Math.cos(a) * 90 * kk, -190 + Math.sin(a) * 120 * kk, 16, 16); fs('#FFF8DC', 3); } }); }
  P(); rr(-18, -180, 36, 120, 10); fs('#2E6A3A', 5); P(); rr(-24, -186, 48, 56, 8); fs(OURO, 5);
  P(); rr(-46, -80, 92, 240, 32); fs('#2E6A3A', 6); P(); rr(-38, 0, 76, 70, 8); fs('#F4ECD0', 4); P(); ell(-22, -30, 6, 40); encher('rgba(255,255,255,.3)');
  ctx.restore();
}
function notaFiscal(x, y0, w, k, t) {
  const h = lerp(160, 1100, eOut(clamp(k)));
  P(); rr(x - w / 2 + 10, y0 + 14, w, h, 6); encher('rgba(0,0,0,.3)'); P(); ctx.rect(x - w / 2, y0, w, h); fs('#FBF8EE', 5);
  texto('NOTA FISCAL', x, y0 + 50, { size: 44, fonte: 'Anton', cor: ESCURO, sombra: false });
  const itens = ['COROA', 'MANTO', 'TRONO ÁGUIA', 'CHAMPANHE', 'MERCEDES', 'BANQUETE', 'FOGOS', 'CONVITES', 'DECORAÇÃO', 'TOTAL'];
  itens.forEach((s, i) => { const yy = y0 + 120 + i * 96; if (yy > y0 + h - 40) return; texto(s, x - w / 2 + 30, yy, { size: 34, cor: '#3A3430', sombra: false, align: 'left' }); P(); ctx.moveTo(x + 40, yy + 12); for (let j = 0; j < 6; j++) ctx.lineTo(x + 50 + j * 22, yy + (j % 2 ? -8 : 10)); contorno(3, '#6A6460'); });
}
function pizzaOrcamento(x, y, r, k, t) {
  const a0 = -Math.PI / 2, a1 = a0 + Math.PI * 2 / 3, sai = eOut(clamp(k)) * 70, am = (a0 + a1) / 2;
  P(); ctx.moveTo(x, y); ctx.arc(x, y, r, a1, a0 + Math.PI * 2); ctx.closePath(); fs('#E8B23A', 8);
  for (let i = 1; i < 4; i++) { const a = a1 + i * (Math.PI * 4 / 3) / 4; P(); ctx.moveTo(x, y); ctx.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r); contorno(5, '#B8821E'); }
  const ox = Math.cos(am) * sai, oy = Math.sin(am) * sai;
  P(); ctx.moveTo(x + ox, y + oy); ctx.arc(x + ox, y + oy, r, a0, a1); ctx.closePath(); fs('#D8342A', 8);
  coroaImp(x + ox + Math.cos(am) * r * .55, y + oy + Math.sin(am) * r * .55 + 30, .9, t);
}
function caixaJoias(x, y, s, k, t) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  P(); rr(-110, -40, 220, 110, 12); fs('#7A1E2A', 6);
  if (k > 0) { for (const [a, b] of [[-50, -44], [0, -56], [50, -44]]) { P(); poly([[a, b - 20], [a + 22, b], [a, b + 24], [a - 22, b]]); fs('#E6F6FF', 4); } brilho(0, -50, 120, 'rgba(255,255,255,1)', .5 * k + .2 * Math.sin(t * 8)); }
  ctx.save(); ctx.translate(-110, -40); ctx.rotate(-eOut(clamp(k)) * 1.9); P(); rr(0, -40, 220, 44, 12); fs('#8A2A36', 6); ctx.restore();
  ctx.restore();
}
function diamante(x, y, s, t) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.rotate(Math.sin(t * 2) * .08);
  brilho(0, 0, 260, 'rgba(200,240,255,1)', .5 + .2 * Math.sin(t * 6));
  P(); poly([[-150, -50], [-90, -120], [90, -120], [150, -50], [0, 150]]); fs('#DFF4FF', 7);
  P(); ctx.moveTo(-150, -50); ctx.lineTo(150, -50); ctx.moveTo(-90, -120); ctx.lineTo(-40, -50); ctx.lineTo(0, -120); ctx.lineTo(40, -50); ctx.lineTo(90, -120); ctx.moveTo(-40, -50); ctx.lineTo(0, 150); ctx.lineTo(40, -50); contorno(4, '#8AC0DA');
  estrela(-70, -80, 28 + 10 * Math.sin(t * 7), '#fff', 0, 0, 4); ctx.restore();
}
function jornal(x, y, s, rot) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
  P(); rr(-300 + 12, -380 + 16, 600, 760, 6); encher('rgba(0,0,0,.35)'); P(); rr(-300, -380, 600, 760, 6); fs('#F4F0E4', 7);
  texto('EDIÇÃO EXTRA', 0, -320, { size: 56, fonte: 'Anton', cor: ESCURO, sombra: false, esp: 4 }); P(); ctx.moveTo(-270, -280); ctx.lineTo(270, -280); contorno(5, ESCURO);
  texto('OS DIAMANTES', 0, -210, { size: 74, fonte: 'Anton', cor: '#B8202C', sombra: false }); texto('DO BOKASSA', 0, -130, { size: 74, fonte: 'Anton', cor: '#B8202C', sombra: false });
  P(); rr(-260, -70, 250, 220, 6); fs('#C8D8E4', 4); diamante(-135, 30, .5, 0);
  linhas(20, -50, 5, 240, 44); linhas(-260, 200, 4, 520, 40); ctx.restore();
}

// ---------- escola e protesto ----------
function uniformeCabide(x, y, s) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  P(); ctx.moveTo(0, -200); ctx.quadraticCurveTo(0, -240, 26, -236); contorno(6, '#777'); P(); ctx.moveTo(-170, -130); ctx.lineTo(0, -196); ctx.lineTo(170, -130); contorno(8, '#8A6A40');
  P(); poly([[-170, -130], [-60, -170], [0, -130], [60, -170], [170, -130], [230, 0], [160, 30], [130, -40], [130, 220], [-130, 220], [-130, -40], [-160, 30], [-230, 0]]); fs('#C8B080', 7);
  P(); poly([[-60, -170], [0, -110], [60, -170]]); fs('#F4F0E4', 5); P(); rr(40, -60, 60, 60, 6); contorno(4, '#8A7448'); for (let i = 0; i < 4; i++) { P(); ell(0, -80 + i * 70, 8, 8); fs('#6A5A3A', 2); }
  ctx.restore();
}
function cartaz(txt, cor = '#F6EEDC') { return () => { P(); ctx.moveTo(0, 0); ctx.lineTo(0, -260); contorno(10, '#7A4A2A'); const w = Math.max(200, larguraTexto(txt, 44, 'Anton') + 50); P(); rr(-w / 2, -400, w, 150, 10); fs(cor, 6); texto(txt, 0, -324, { size: 44, fonte: 'Anton', cor: '#B8202C', sombra: false }); }; }
function coracao(x, y, s, cor = '#E8344A') { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); P(); ctx.moveTo(0, 30); ctx.bezierCurveTo(-60, -10, -40, -60, 0, -30); ctx.bezierCurveTo(40, -60, 60, -10, 0, 30); fs(cor, 4); ctx.restore(); }
function salaPalacio() { paredeTabuas('#C8A878', 0, 1300); pisoMadeira('#7A5034', 1300); P(); rr(380, 330, 320, 210, 8); fs('#C9962E', 6); }
function tronoSimples(x, yb, s) { cadeiraVazia(x, yb, s); P(); rr(x - 120 * s, yb - 360 * s, 240 * s, 150 * s, 16 * s); fs('#B8202C', 6); }


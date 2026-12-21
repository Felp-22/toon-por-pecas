'use strict';
// Salazar (Portugal, 1932–1968): peças novas (bandeira, Lisboa, elétrico, isqueiro, licença, multa, fósforos, censura, café, PIDE, prisão, Tarrafal).
let BAND_PT = null;
function bandeiraBasePT() {
  const c = document.createElement('canvas'); c.width = 600; c.height = 400; const g = c.getContext('2d'); const old = ctx; ctx = g;
  g.fillStyle = '#046A38'; g.fillRect(0, 0, 240, 400); g.fillStyle = '#DA291C'; g.fillRect(240, 0, 360, 400);
  // esfera armilar (simplificada) e escudo
  P(); ell(240, 200, 92, 92); contorno(14, '#FFE000'); P(); ctx.moveTo(150, 200); ctx.lineTo(330, 200); contorno(10, '#FFE000'); P(); ell(240, 200, 92, 36); contorno(8, '#FFE000');
  P(); rr(196, 150, 88, 104, [8, 8, 44, 44]); fs('#FFFFFF', 0); P(); rr(196, 150, 88, 104, [8, 8, 44, 44]); contorno(10, '#DA291C');
  for (const [x, y] of [[240, 175], [218, 200], [262, 200], [240, 225]]) { P(); rr(x - 9, y - 11, 18, 22, 4); encher('#1E3A8A'); }
  ctx = old; return c;
}
function bandeiraPT(x, y, w, h, t, mastro = true) { if (!BAND_PT) BAND_PT = bandeiraBasePT(); bandeiraImg(BAND_PT, x, y, w, h, t, mastro); }

// ---------- Lisboa: casas coloridas com telhado, azulejo, calçada portuguesa ----------
function casaLisboa(x, yb, w, h, cor, sem = 1) {
  P(); ctx.rect(x, yb - h, w, h); fs(cor, 6);
  P(); poly([[x - 14, yb - h], [x + w + 14, yb - h], [x + w - 10, yb - h - 60], [x + 10, yb - h - 60]]); fs('#B8502E', 6);
  const r = aleat(sem), cols = Math.max(2, Math.floor(w / 90)), rows = Math.max(1, Math.floor((h - 120) / 130));
  for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) { const cx = x + (i + .5) * w / cols, cy = yb - h + 60 + j * 130; P(); rr(cx - 26, cy, 52, 84, [26, 26, 4, 4]); fs(r() < .2 ? '#FFD27A' : '#3A4A5E', 4); P(); ctx.rect(cx - 34, cy + 84, 68, 10); fs('#F4F0E6', 3); }
  P(); rr(x + w / 2 - 40, yb - 150, 80, 150, [40, 40, 0, 0]); fs('#6A3E26', 5);
}
function calcada(y0) { ctx.fillStyle = '#E8E2D4'; ctx.fillRect(-800, y0, W + 1600, H + 800); ctx.strokeStyle = '#3A3A40'; ctx.lineWidth = 10; for (let x = -800; x < W + 800; x += 220) { P(); ctx.moveTo(x, y0 + 40); ctx.quadraticCurveTo(x + 55, y0 + 90, x + 110, y0 + 40); ctx.quadraticCurveTo(x + 165, y0 - 10, x + 220, y0 + 40); ctx.stroke(); } ctx.fillStyle = '#B9B2A2'; ctx.fillRect(-800, y0, W + 1600, 10); }
function ruaLisboa(t, yb = 1250, noiteK = 0) {
  ceuG('#8CC4E8', '#F6E6C0', -300, yb);
  const cores = ['#F2C94C', '#E89A7A', '#9CC6D8', '#F4F0E6', '#E8B8A0', '#B8D4A0'];
  for (let i = 0; i < 7; i++) casaLisboa(-160 + i * 200, yb, 190, 420 + (i * 83 % 180), cores[i % cores.length], i + 3);
  calcada(yb);
  if (noiteK > 0) noite(noiteK);
}
// elétrico amarelo de Lisboa (de lado)
function eletrico(x, yb, s, t) {
  ctx.save(); ctx.translate(x, yb); ctx.scale(s, s);
  P(); ctx.moveTo(0, -330); ctx.lineTo(60, -520); contorno(6, '#2A2A2E');
  P(); rr(-300, -330, 600, 270, 30); fs('#F2C230', 8); P(); rr(-300, -120, 600, 60, [0, 0, 20, 20]); fs('#F4F0E6', 6);
  for (let i = 0; i < 5; i++) { P(); rr(-270 + i * 112, -300, 86, 120, 10); fs('#CFE4F0', 5); }
  P(); rr(-300, -350, 600, 30, 12); fs('#8A2A22', 6); texto('28', 230, -230, { size: 46, fonte: 'Anton', cor: ESCURO, sombra: false });
  for (const l of [-180, 180]) { P(); ell(l, -50, 46, 46); fs('#2A2A2E', 6); P(); ell(l, -50, 16, 16); encher('#8A8A90'); }
  ctx.restore();
}
function trilhoRua(y) { ctx.strokeStyle = '#8A8478'; ctx.lineWidth = 8; for (const d of [0, 34]) { P(); ctx.moveTo(-800, y + d); ctx.lineTo(W + 800, y + d); ctx.stroke(); } }

// ---------- objetos pequenos ----------
// isqueiro de metal (aceso: chama)
function isqueiro(x, y, s, rot, aceso, t) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
  if (aceso > 0) { const fl = 1 + Math.sin(t * 23) * .08; brilho(0, -150, 160, 'rgba(255,190,80,1)', .5 * aceso); P(); ctx.moveTo(0, -230 * fl); ctx.bezierCurveTo(34, -170, 26, -110, 0, -106); ctx.bezierCurveTo(-26, -110, -34, -170, 0, -230 * fl); fs('#FFB238', 4); P(); ell(0, -136, 10, 22); encher('#FFF3C0'); }
  P(); rr(-60, -100, 120, 40, 10); fs('#9AA0A8', 6); P(); ell(26, -102, 22, 22); fs('#6A6E76', 5);
  P(); rr(-70, -64, 140, 200, 18); fs('#C8CCD2', 7); P(); rr(-50, -40, 30, 150, 10); encher('rgba(255,255,255,.5)');
  ctx.restore();
}
// cartão "LICENÇA DE ISQUEIRO" (k: carimbo do governo)
function licenca(x, y, s, rot, k = 0, t = 0, velha = 0) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
  const cor = velha ? '#E2D2A8' : '#F4ECD6';
  P(); rr(-300 + 12, -190 + 16, 600, 380, 16); encher('rgba(0,0,0,.35)'); P(); rr(-300, -190, 600, 380, 16); fs(cor, 7);
  P(); rr(-300, -190, 600, 90, [16, 16, 0, 0]); fs('#046A38', 0); P(); rr(-300, -190, 600, 90, 16); contorno(7);
  texto('LICENÇA', 0, -146, { size: 62, fonte: 'Anton', cor: '#fff', sombra: false, esp: 6 });
  texto('ISQUEIRO • PORTUGAL', 0, -54, { size: 40, cor: '#7A2A1E', sombra: false, esp: 2 });
  linhas(-250, 10, 3, 300, 46, '#B9B0A0');
  P(); ctx.rect(150, -10, 110, 130); fs('#D8D0BC', 4); pessoa({ ...VOCE_PT, x: 205, y: 160, s: .2, t, semSombra: true });
  if (k > 0) { ctx.save(); ctx.globalAlpha = clamp(k * 2); ctx.translate(-110, 120); ctx.rotate(-.18); ctx.scale(lerp(1.8, 1, eOut(clamp(k))), lerp(1.8, 1, eOut(clamp(k)))); P(); ell(0, 0, 112, 56); contorno(8, '#B8202C'); texto('GOVERNO', 0, 4, { size: 44, fonte: 'Anton', cor: '#B8202C', sombra: false }); ctx.restore(); }
  if (velha) { ctx.save(); ctx.globalAlpha = .25; P(); rr(-300, -190, 600, 380, 16); encher('#8A6A3A'); ctx.restore(); }
  ctx.restore();
}
function cigarro(x, y, s, rot, aceso, t) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
  P(); rr(-110, -14, 220, 28, 12); fs('#F8F6F0', 5); P(); rr(-110, -14, 60, 28, [12, 0, 0, 12]); fs('#E2A04A', 5);
  if (aceso) { P(); rr(100, -14, 18, 28, 6); encher('#FF6A2A'); brilho(110, 0, 60, 'rgba(255,120,40,1)', .5); }
  ctx.restore();
  if (aceso) fumaca(x + Math.cos(rot) * 110 * s, y + Math.sin(rot) * 110 * s - 10, t, .8, '#D8D8D8', s * 1.2);
}
// talão de multa
function multa(x, y, s, rot, k = 1) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
  const h = 520 * eOut(clamp(k));
  ctx.save(); P(); ctx.rect(-240, -260, 480, h + 20); ctx.clip();
  P(); rr(-230 + 10, -260 + 14, 460, 520, 8); encher('rgba(0,0,0,.3)'); P(); rr(-230, -260, 460, 520, 8); fs('#FBF7EE', 7);
  P(); ctx.rect(-230, -260, 460, 86); fs('#B8202C', 0); P(); rr(-230, -260, 460, 520, 8); contorno(7);
  texto('MULTA', 0, -214, { size: 64, fonte: 'Anton', cor: '#fff', sombra: false, esp: 8 });
  texto('ISQUEIRO SEM LICENÇA', 0, -120, { size: 34, cor: ESCURO, sombra: false });
  linhas(-190, -50, 2, 260, 44, '#C8BFAE');
  texto('250$00', 0, 120, { size: 120, fonte: 'Anton', cor: '#B8202C', sombra: false });
  texto('ESCUDOS', 0, 205, { size: 40, cor: ESCURO, sombra: false, esp: 6 });
  ctx.restore(); ctx.restore();
}
// caixa de fósforos "FÓSFOROS NACIONAIS"
function caixaFosforos(x, y, s, rot, aberta = 0) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
  if (aberta > 0) { const dx = 120 * aberta; P(); rr(-200 + dx, -110, 400, 220, 10); fs('#E8D6A8', 6); for (let i = 0; i < 7; i++) { P(); rr(-170 + dx + i * 4, -90 + i * 26, 300, 12, 6); fs('#D8B880', 2); P(); ell(-170 + dx + i * 4 + 300, -84 + i * 26, 16, 10); encher('#C8282A'); } }
  P(); rr(-220 + 10, -124 + 14, 440, 248, 14); encher('rgba(0,0,0,.35)'); P(); rr(-220, -124, 440, 248, 14); fs('#F2C230', 7);
  P(); rr(-200, -104, 400, 208, 10); contorno(5, '#B8202C');
  texto('FÓSFOROS', 0, -38, { size: 70, fonte: 'Anton', cor: '#B8202C', sombra: false }); texto('NACIONAIS', 0, 46, { size: 58, fonte: 'Anton', cor: '#046A38', sombra: false });
  ctx.restore();
}
function fosforo(x, y, s, rot, aceso, t) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
  P(); rr(-8, 0, 16, 200, 6); fs('#E8CC90', 4); P(); ell(0, -4, 16, 22); fs('#C8282A', 4);
  if (aceso > 0) { const fl = 1 + Math.sin(t * 21) * .1; brilho(0, -50, 130, 'rgba(255,190,80,1)', .5 * aceso); P(); ctx.moveTo(0, -110 * fl); ctx.bezierCurveTo(26, -60, 20, -10, 0, -8); ctx.bezierCurveTo(-20, -10, -26, -60, 0, -110 * fl); fs('#FFB238', 3); }
  ctx.restore();
}
// fábrica de fósforos (fundo)
function fabrica(x, yb, s, t) {
  ctx.save(); ctx.translate(x, yb); ctx.scale(s, s);
  for (const cx of [-220, 220]) { P(); ctx.rect(cx - 40, -620, 80, 420); fs('#A85A3A', 6); fumaca(cx, -640, t + 500 + cx, 1, '#D8D4CC', 2); }
  P(); ctx.rect(-400, -300, 800, 300); fs('#C8784A', 7); P(); poly([[-420, -300], [-200, -420], [0, -300], [200, -420], [420, -300]]); fs('#8A4A2E', 7);
  for (let i = 0; i < 5; i++) { P(); rr(-340 + i * 150, -230, 80, 110, 6); fs('#FFD27A', 4); }
  P(); rr(-260, -80, 520, 70, 8); fs('#F4F0E6', 5); texto('FÓSFOROS NACIONAIS', 0, -44, { size: 40, fonte: 'Anton', cor: '#B8202C', sombra: false });
  ctx.restore();
}
// jornal português (riscos azuis k 0..1; carimbo visado)
function jornalPT(x, y, s, rot, risco = 0, visado = 0) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
  P(); rr(-300 + 12, -380 + 16, 600, 760, 6); encher('rgba(0,0,0,.35)'); P(); rr(-300, -380, 600, 760, 6); fs('#F4F0E4', 7);
  texto('DIÁRIO DE LISBOA', 0, -322, { size: 54, fonte: 'Anton', cor: ESCURO, sombra: false, esp: 2 }); P(); ctx.moveTo(-270, -280); ctx.lineTo(270, -280); contorno(5, ESCURO);
  P(); rr(-260, -250, 520, 70, 4); encher('#3A3A40'); P(); rr(-260, -160, 250, 180, 4); encher('#B9B0A0');
  linhas(20, -140, 4, 230, 46); linhas(-260, 60, 6, 520, 46);
  // riscos de lápis azul por cima de parágrafos
  const riscos = [[-260, -230, 520], [20, -118, 220], [20, -26, 220], [-260, 82, 500], [-260, 174, 460], [-260, 266, 480]];
  riscos.forEach(([rx, ry, rw], i) => { const kk = clamp(risco * riscos.length - i); if (kk <= 0) return; P(); ctx.moveTo(rx, ry); for (let xx = 0; xx <= rw * kk; xx += 30) ctx.lineTo(rx + xx, ry + (xx / 30 % 2 ? -14 : 14)); contorno(16, '#1E4AB8'); });
  if (visado > 0) { ctx.save(); ctx.globalAlpha = clamp(visado * 2); ctx.translate(40, 150); ctx.rotate(-.2); const sc = lerp(2, 1, eOut(clamp(visado))); ctx.scale(sc, sc); P(); rr(-230, -90, 460, 180, 14); contorno(10, '#B8202C'); texto('VISADO PELA', 0, -32, { size: 52, fonte: 'Anton', cor: '#B8202C', sombra: false }); texto('COMISSÃO DE CENSURA', 0, 42, { size: 40, fonte: 'Anton', cor: '#B8202C', sombra: false }); ctx.restore(); }
  ctx.restore();
}
function lapisAzul(x, y, s, rot) { ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s); P(); rr(-20, -360, 40, 330, 4); fs('#1E4AB8', 5); P(); poly([[-20, -30], [20, -30], [0, 30]]); fs('#F2D8B0', 4); P(); poly([[-6, 10], [6, 10], [0, 30]]); encher('#1E4AB8'); ctx.restore(); }
// mesa do censor vista de cima com pilha de jornais
function mesaCensor(t) { mesaCima('#6A4A30'); P(); rr(-200, 1350, 560, 380, 8); fs('#F4F0E4', 6); P(); rr(-180, 1330, 560, 380, 8); fs('#F4F0E4', 6); }
// carimbo de mão (cabo e base) que desce
function carimboMao(x, y, k, cor = '#B8202C') { if (k <= 0) return; const sc = lerp(1.5, 1, eIn(clamp(k))); ctx.save(); ctx.translate(x, y - (1 - eIn(clamp(k))) * 260); ctx.scale(sc, sc); P(); rr(-50, -260, 100, 200, 30); fs('#7A4A2A', 6); P(); rr(-130, -70, 260, 70, 12); fs('#3A3A40', 6); P(); rr(-130, -10, 260, 20, 6); encher(cor); ctx.restore(); }

// ---------- café ----------
function cafeInterior(t) {
  ctx.fillStyle = '#E8DCC4'; ctx.fillRect(-800, -800, W + 1600, 2200);
  // azulejos azuis
  for (let y = 700; y < 1250; y += 70) for (let x = -800 + (y / 70 % 2) * 35; x < W + 800; x += 70) { P(); rr(x + 4, y + 4, 62, 62, 4); fs('#F4F4F8', 2); P(); ell(x + 35, y + 35, 16, 16); contorno(5, '#2E5AA8'); }
  P(); rr(60, 260, 420, 300, 10); fs('#5A3A26', 7); P(); rr(80, 280, 380, 260, 6); fs('#CFE4F0', 4); texto('CAFÉ', 270, 420, { size: 90, fonte: 'Anton', cor: '#7A2A1E', sombra: false });
  P(); rr(620, 300, 360, 220, 10); fs('#2A1E16', 6); texto('BICA', 800, 380, { size: 60, fonte: 'Anton', cor: '#F4F0E6', sombra: false }); texto('GALÃO', 800, 450, { size: 52, fonte: 'Anton', cor: '#F4F0E6', sombra: false });
  ctx.fillStyle = "#6A4428"; ctx.fillRect(-800, 1250, W + 1600, 1600);
}
function mesaCafe(x, yb, s) { ctx.save(); ctx.translate(x, yb); ctx.scale(s, s); P(); rr(-12, -300, 24, 300, 6); fs('#3A3A40', 5); P(); rr(-90, -14, 180, 20, 8); fs('#3A3A40', 5); P(); ell(0, -300, 210, 40); fs('#F4F0E6', 7); ctx.restore(); }
function chavena(x, y, s, t, vapor_ = 1) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); P(); ell(0, 6, 70, 16); fs('#F4F4F8', 4); P(); ctx.moveTo(-44, -60); ctx.lineTo(44, -60); ctx.lineTo(34, 0); ctx.lineTo(-34, 0); ctx.closePath(); fs('#F4F4F8', 5); P(); ell(52, -32, 18, 18); contorno(7); ctx.restore(); if (vapor_) vapor(x, y - 70 * s, t, .7); }
// jornal aberto que esconde o rosto (o bufo lendo); furo = olho espiando
function jornalAberto(x, y, s, rot, espia = 0) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
  for (const l of [-1, 1]) { P(); ctx.moveTo(0, -260); ctx.lineTo(l * 300, -280); ctx.lineTo(l * 300, 240); ctx.lineTo(0, 260); ctx.closePath(); fs('#F2EEE2', 7); linhas(l < 0 ? -270 : 30, -180, 8, 220, 50); }
  texto('DIÁRIO', -150, -220, { size: 44, fonte: 'Anton', cor: ESCURO, sombra: false });
  if (espia > 0) { P(); ell(150, -110, 60 * espia, 34 * espia); fs('#2A221C', 4); P(); ell(150, -110, 46 * espia, 26 * espia); encher('#F8F6F0'); P(); ell(160, -110, 16 * espia, 16 * espia); encher('#1A1210'); }
  ctx.restore();
}
function caderninho(x, y, s, rot, k = 1) { ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s); P(); rr(-130, -180, 260, 360, 12); fs('#2A2A30', 6); P(); rr(-114, -164, 228, 328, 6); fs('#F6F0DE', 4); texto('PIDE', 0, -120, { size: 44, fonte: 'Anton', cor: '#B8202C', sombra: false }); linhas(-90, -50, 4, 180, 46, '#2A2A30', k); ctx.restore(); }
function notas(x, y, s, rot, n = 3) { for (let i = 0; i < n; i++) { ctx.save(); ctx.translate(x + i * 18, y - i * 14); ctx.rotate(rot + i * .08); ctx.scale(s, s); P(); rr(-160, -80, 320, 160, 10); fs('#B8D4A0', 6); P(); ell(0, 0, 50, 50); contorno(5, '#4A7A3A'); texto('20$', 0, 6, { size: 50, fonte: 'Anton', cor: '#2E5A2A', sombra: false }); ctx.restore(); } }

// ---------- noite, porta e prisão ----------
function portaMadeira(x, yb, s, bate = 0, t = 0) {
  ctx.save(); ctx.translate(x, yb); ctx.scale(s, s); const tr = bate > 0 ? Math.sin(bate * Math.PI * 6) * 6 * (1 - bate) : 0;
  P(); ctx.rect(-260, -820, 520, 820); fs('#3A2A20', 8); ctx.translate(tr, 0);
  P(); rr(-220, -790, 440, 790, 6); fs('#7A4A2A', 7);
  for (const [a, b] of [[-190, -760], [-190, -360]]) { P(); rr(a, b, 380, 330, 8); contorno(6, '#5A341C'); }
  P(); ell(160, -400, 20, 20); fs(OURO, 5); P(); rr(-40, -600, 80, 26, 6); fs('#3A3A40', 4);
  ctx.restore();
}
function celaPT(t, luz = 1) {
  cheio('#4A4E56'); for (let y = -800; y < 1300; y += 90) for (let x = -800 + (y / 90 % 2) * 60; x < W + 800; x += 120) { P(); rr(x, y, 114, 84, 6); fs('#55595F', 3); }
  ctx.fillStyle = '#3A3C42'; ctx.fillRect(-800, 1300, W + 1600, 800);
  P(); rr(720, 380, 200, 220, 8); fs('#1A1C22', 6); brilho(820, 490, 220, 'rgba(160,190,230,1)', .25 * luz); for (let i = 0; i < 4; i++) { P(); ctx.rect(745 + i * 45, 380, 14, 220); fs('#6A6E76', 3); }
}
// Tarrafal: campo no sol de Cabo Verde
function tarrafal(t, yb = 1200) {
  ceuG('#F2D28A', '#F6E8C4', -300, yb); sol(840, 360, 90, t); calor(t, yb - 300);
  ctx.fillStyle = '#C9A266'; ctx.fillRect(-800, yb, W + 1600, 900);
  P(); ctx.moveTo(-800, yb); ctx.lineTo(-100, yb - 260); ctx.lineTo(300, yb); ctx.closePath(); fs('#A88654', 6);
  barracao(250, yb + 40, .9); barracao(760, yb + 60, 1.0); torreVigia(980, yb + 40, .8, t);
  ctx.save(); ctx.translate(0, yb - 160); arame(0); ctx.restore();
}
// caixinha "frigideira" (cela de cimento no sol)
function frigideira(x, yb, s, t) { ctx.save(); ctx.translate(x, yb); ctx.scale(s, s); P(); rr(-300, -320, 600, 320, 6); fs('#B8B0A0', 8); P(); rr(-60, -240, 120, 240, 4); fs('#3A3A40', 6); P(); rr(-200, -280, 70, 30, 4); fs('#1A1A1E', 4); ctx.restore(); calor(t, yb - 340); }
// documento de autorização do marido
function autorizacao(x, y, s, rot, k = 0) {
  papel(x, y, 620 * s, 760 * s, rot, () => {
    ctx.scale(s, s);
    texto('AUTORIZAÇÃO', 0, -300, { size: 64, fonte: 'Anton', cor: ESCURO, sombra: false, esp: 4 });
    texto('DO MARIDO', 0, -230, { size: 44, cor: '#7A2A1E', sombra: false, esp: 4 });
    linhas(-250, -150, 6, 500, 50);
    if (k > 0) { P(); ctx.moveTo(-180, 230); for (let i = 0; i <= 20 * clamp(k); i++) ctx.lineTo(-180 + i * 18, 230 + Math.sin(i * 1.3) * 22); contorno(7, '#1E3A7A'); }
    P(); ctx.moveTo(-220, 270); ctx.lineTo(220, 270); contorno(4, '#8A8070');
  });
}
// cadeira de lona que desmonta (k 0 em pé, 1 caída)
function cadeiraLona(x, yb, s, k) {
  ctx.save(); ctx.translate(x, yb); ctx.scale(s, s); const a = eIn(clamp(k));
  ctx.save(); ctx.rotate(-a * .5); P(); ctx.moveTo(-150, 0); ctx.lineTo(120, -360); ctx.moveTo(150, 0); ctx.lineTo(-60, -260); contorno(18, '#8A5A34'); P(); poly([[-40, -250], [130, -380], [170, -330], [10, -190]]); fs('#2E5AA8', 6); ctx.restore();
  ctx.restore();
}
// placa de data grande
function dataGrande(txt, x, y, k, cor = '#fff') { if (k <= 0) return; escalaEm(x, y, eBack(clamp(k)), () => texto(txt, x, y, { size: 200, fonte: 'Anton', cor, contorno: 20 })); }

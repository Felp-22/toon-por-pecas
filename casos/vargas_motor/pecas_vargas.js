'use strict';
// Peças do heroi_07 Vargas (Brasil, Estado Novo 1937–1945). Coordenadas no quadro 1080x1920.

// ---------- bandeira do Brasil (desenhada) ----------
let BAND_BR = null;
function bandeiraBaseBR() {
  const c = document.createElement('canvas'); c.width = 600; c.height = 420; const g = c.getContext('2d');
  g.fillStyle = '#169B3E'; g.fillRect(0, 0, 600, 420);
  g.fillStyle = '#F7D117'; g.beginPath(); g.moveTo(300, 36); g.lineTo(564, 210); g.lineTo(300, 384); g.lineTo(36, 210); g.closePath(); g.fill();
  g.fillStyle = '#1E3F8A'; g.beginPath(); g.arc(300, 210, 104, 0, Math.PI * 2); g.fill();
  g.strokeStyle = '#FFFFFF'; g.lineWidth = 18; g.beginPath(); g.arc(300, 380, 210, -Math.PI * .69, -Math.PI * .31); g.stroke();
  g.fillStyle = '#FFFFFF'; for (const [x, y] of [[250, 250], [320, 270], [350, 235], [280, 290], [330, 300]]) { g.beginPath(); g.arc(x, y, 5, 0, Math.PI * 2); g.fill(); }
  return c;
}
function bandeiraBR(x, y, w, h, t, mastro = true) { if (!BAND_BR) BAND_BR = bandeiraBaseBR(); bandeiraImg(BAND_BR, x, y, w, h, t, mastro); }
// bandeiras dos estados: faixas de cor genéricas (não copiam bandeiras reais; regra das fontes)
const BAND_EST = {};
const CORES_EST = [['#D8342A', '#FFFFFF', '#2E5A8A'], ['#2E8A4A', '#F2C230', '#2E8A4A'], ['#1E3A8A', '#FFFFFF', '#1E3A8A'], ['#FFFFFF', '#111111', '#FFFFFF'], ['#C8285A', '#FFFFFF', '#2E8A4A'], ['#F2C230', '#D8342A', '#F2C230'], ['#2E5A8A', '#F4F2EC', '#D8342A'], ['#3A8A6A', '#FFFFFF', '#D8342A']];
function bandeiraEstado(i, x, y, w, h, t, mastro = true) {
  if (!BAND_EST[i]) { const c = document.createElement('canvas'); c.width = 600; c.height = 400; const g = c.getContext('2d'); const cs = CORES_EST[i % CORES_EST.length];
    cs.forEach((cor, j) => { g.fillStyle = cor; if (i % 2) g.fillRect(j * 200, 0, 200, 400); else g.fillRect(0, j * 134, 600, 136); });
    if (i % 3 === 0) { g.fillStyle = cs[0] === '#FFFFFF' ? '#D8342A' : '#FFFFFF'; g.beginPath(); for (let k = 0; k < 10; k++) { const a = -Math.PI / 2 + k * Math.PI / 5, r = k % 2 ? 26 : 62; g.lineTo(140 + Math.cos(a) * r, 120 + Math.sin(a) * r); } g.fill(); }
    BAND_EST[i] = c; }
  bandeiraImg(BAND_EST[i], x, y, w, h, t, mastro);
}

// ---------- Rio de Janeiro (capital em 1937): morros e Pão de Açúcar estilizados ----------
function morrosRio(y, t, cor = '#4E8A5A') {
  P(); ctx.moveTo(-300, y); ctx.lineTo(-300, y - 160); ctx.quadraticCurveTo(-60, y - 330, 120, y - 210); ctx.quadraticCurveTo(260, y - 150, 360, y - 220); ctx.quadraticCurveTo(470, y - 300, 560, y - 190);
  ctx.lineTo(700, y - 150); ctx.bezierCurveTo(740, y - 520, 900, y - 520, 930, y - 150); ctx.quadraticCurveTo(1010, y - 260, 1080, y - 230); ctx.quadraticCurveTo(1250, y - 170, 1400, y - 120); ctx.lineTo(1400, y); ctx.closePath(); fs(cor, 6);
  P(); ctx.moveTo(760, y - 380); ctx.quadraticCurveTo(830, y - 470, 890, y - 380); contorno(5, tom(cor, 1.25));
}
function mar(y, t) { ctx.fillStyle = '#3A86B8'; ctx.fillRect(-400, y, W + 800, 900); ctx.strokeStyle = 'rgba(255,255,255,.45)'; ctx.lineWidth = 5; for (let i = 0; i < 9; i++) { const yy = y + 30 + i * 46, dx = ((t * 40 + i * 90) % 300); P(); for (let x = -300 + dx; x < W + 300; x += 300) { ctx.moveTo(x, yy); ctx.lineTo(x + 90, yy); } ctx.stroke(); } }

// ---------- rádios ----------
// rádio de mesa dos anos 30 (capela), com dial; on: luz do dial; ondas: 0..1
function radioCapela(x, yb, s, t, on = 1, ondas = 1, k = 0) {
  ctx.save(); ctx.translate(x, yb); ctx.scale(s, s);
  P(); rr(-210, -20, 420, 30, 10); encher('rgba(0,0,0,.25)');
  P(); ctx.moveTo(-200, 0); ctx.lineTo(-200, -300); ctx.bezierCurveTo(-200, -520, 200, -520, 200, -300); ctx.lineTo(200, 0); ctx.closePath(); fs('#8A5230', 8);
  P(); ctx.moveTo(-150, -200); ctx.lineTo(-150, -300); ctx.bezierCurveTo(-150, -450, 150, -450, 150, -300); ctx.lineTo(150, -200); ctx.closePath(); fs('#D9B98A', 5);
  for (let i = -3; i <= 3; i++) { P(); ctx.moveTo(i * 38, -205); ctx.lineTo(i * 38, -300 - (3 - Math.abs(i)) * 30); contorno(8, '#7A4A2A'); }
  P(); rr(-150, -170, 300, 70, 14); fs(on > .5 ? '#FFE9A0' : '#C8B880', 5); if (on > .5) brilho(0, -135, 200, 'rgba(255,210,120,1)', .35 * on);
  for (let i = 0; i < 9; i++) { P(); ctx.moveTo(-130 + i * 32, -150); ctx.lineTo(-130 + i * 32, -128); contorno(3, '#7A5A3A'); }
  const ag = lerp(-120, 120, clamp(k)); P(); ctx.moveTo(ag, -165); ctx.lineTo(ag, -106); contorno(6, '#D8342A');
  for (const l of [-1, 1]) { P(); ell(l * 100, -50, 30, 30); fs('#5A3A22', 5); P(); ctx.moveTo(l * 100, -50); ctx.lineTo(l * 100 + 14, -72); contorno(5, '#E8D8B8'); }
  ctx.restore();
  for (let i = 0; i < 3 && ondas > 0; i++) { const kk = (t * .9 + i / 3) % 1; alfa((1 - kk) * ondas, () => { for (const l of [-1, 1]) { P(); ctx.arc(x, yb - 300 * s, (240 + kk * 220) * s, l < 0 ? Math.PI * .8 : -Math.PI * .2, l < 0 ? Math.PI * 1.2 : Math.PI * .2); contorno(9, '#fff'); } }); }
}
// torre de rádio treliçada com luz piscando e ondas
function torreRadio(x, yb, s, t, on = 1) {
  ctx.save(); ctx.translate(x, yb); ctx.scale(s, s);
  P(); poly([[-90, 0], [-12, -620], [12, -620], [90, 0]]); contorno(10, '#C8282A');
  for (let i = 0; i < 8; i++) { const y0 = -i * 76, w0 = 90 - i * 9.5, w1 = 90 - (i + 1) * 9.5; P(); ctx.moveTo(-w0, y0); ctx.lineTo(w1, y0 - 76); ctx.moveTo(w0, y0); ctx.lineTo(-w1, y0 - 76); contorno(6, i % 2 ? '#F4F2EC' : '#C8282A'); }
  P(); ell(0, -640, 22, 22); fs(on > .5 && Math.sin(t * 6) > -.3 ? '#FF4A3A' : '#7A2A22', 4); if (on > .5) brilho(0, -640, 90, 'rgba(255,90,60,1)', .5 * on);
  ctx.restore();
  if (on > .5) for (let i = 0; i < 3; i++) { const kk = (t * .8 + i / 3) % 1; alfa((1 - kk) * on, () => { for (const l of [-1, 1]) { P(); ctx.arc(x, yb - 640 * s, (60 + kk * 220) * s, l < 0 ? Math.PI * .75 : -Math.PI * .25, l < 0 ? Math.PI * 1.25 : Math.PI * .25); contorno(7, '#fff'); } }); }
}
// notas musicais subindo (samba)
function notasMusica(x, y, t, k = 1, sem = 3, cor = OURO) {
  if (k <= 0) return; const r = aleat(sem);
  for (let i = 0; i < 7; i++) { const f = r(), kk = (t * .55 + f) % 1, xx = x + (r() - .5) * 260 + Math.sin(kk * 7 + i) * 40, yy = y - kk * 520, sc = .8 + r() * .6;
    alfa(k * Math.sin(kk * Math.PI), () => { ctx.save(); ctx.translate(xx, yy); ctx.scale(sc, sc); ctx.rotate(Math.sin(t * 3 + i) * .2); P(); ell(0, 0, 26, 19); fs(cor, 4); P(); ctx.rect(20, -96, 9, 96); fs(cor, 3); if (i % 2) { P(); ctx.moveTo(29, -96); ctx.quadraticCurveTo(70, -70, 50, -30); contorno(9, cor); } ctx.restore(); }); }
}
// balão do discurso do governo (o mesmo em todas as estações)
function balaoDiscurso(x, y, s, k, ponta, cor = '#fff') {
  if (k <= 0) return; escalaEm(x, y, eBack(clamp(k)) * s, () => { balaoFala(x, y, 600, 250, ponta || [x - 140, y + 230], () => {
    ctx.save(); ctx.translate(x - 200, y); ctx.scale(.55, .55); bandeiraBR(-90, -70, 180, 126, 0, false); ctx.restore();
    texto('BLÁ, BLÁ,', x + 90, y - 40, { size: 64, fonte: 'Anton', cor: '#2A3550', sombra: false }); texto('BLÁ...', x + 90, y + 40, { size: 64, fonte: 'Anton', cor: '#2A3550', sombra: false }); }); });
}
// dial de sintonia grande (close): k 0..1 = posição do ponteiro
function dialGrande(x, y, s, k, t) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  P(); rr(-430, -170, 860, 340, 40); fs('#6A3E22', 8); P(); rr(-380, -120, 760, 200, 24); fs('#FFE9A0', 5); brilho(0, -20, 520, 'rgba(255,210,120,1)', .3);
  const nums = ['55', '70', '90', '110', '130', '160']; nums.forEach((n, i) => { const xx = -320 + i * 128; P(); ctx.moveTo(xx, -100); ctx.lineTo(xx, -50); contorno(5, '#7A5A3A'); texto(n, xx, 10, { size: 46, fonte: 'Anton', cor: '#7A4A2A', sombra: false }); });
  for (let i = 0; i < 26; i++) { const xx = -340 + i * 27; P(); ctx.moveTo(xx, -100); ctx.lineTo(xx, -76); contorno(3, '#9A7A5A'); }
  const ag = lerp(-320, 320, clamp(k)); P(); ctx.moveTo(ag, -116); ctx.lineTo(ag, 76); contorno(10, '#D8342A');
  ctx.restore();
}
// botão giratório grande com a mão girando
function botaoGira(x, y, s, a, pele = PELE_BR[1]) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  P(); ell(0, 0, 120, 120); fs('#4A2C18', 7); ctx.rotate(a); for (let i = 0; i < 12; i++) { const b = i * Math.PI / 6; P(); ell(Math.cos(b) * 112, Math.sin(b) * 112, 14, 14); fs('#4A2C18', 4); } P(); ctx.moveTo(0, -20); ctx.lineTo(0, -100); contorno(14, '#E8D8B8');
  ctx.rotate(-a); P(); rr(-60, -150, 130, 90, 40); fs(pele, 6); P(); rr(-90, -60, 60, 120, 30); fs(pele, 6); P(); rr(60, -120, 220, 110, 40); fs('#E8B23A', 6);
  ctx.restore();
}

// ---------- prédios e placas ----------
function predioDIP(x, yb, s, kPlaca, t) {
  ctx.save(); ctx.translate(x, yb); ctx.scale(s, s);
  P(); ctx.rect(-420, -820, 840, 820); fs('#D8CEB8', 7);
  for (let r = 0; r < 4; r++) for (let c = 0; c < 5; c++) { P(); rr(-360 + c * 150, -770 + r * 150, 90, 110, 6); fs((r + c) % 4 === 0 ? '#FFE9A0' : '#5A6A7A', 4); }
  P(); ctx.rect(-460, -850, 920, 40); fs('#C8BCA4', 6); P(); rr(-110, -200, 220, 200, [8, 8, 0, 0]); fs('#5A3A26', 6);
  ctx.restore();
  const k = eBack(clamp(kPlaca)); if (k > 0) escalaEm(x, yb - 300 * s, k, () => { const w = 760 * s, h = 190 * s, y0 = yb - 300 * s; P(); rr(x - w / 2 + 8, y0 - h / 2 + 10, w, h, 14); encher('rgba(0,0,0,.35)'); P(); rr(x - w / 2, y0 - h / 2, w, h, 14); fs('#1E2A44', 6); P(); rr(x - w / 2 + 10, y0 - h / 2 + 10, w - 20, h - 20, 10); contorno(4, OURO);
    texto('DIP', x, y0 - 22 * s, { size: 110 * s, fonte: 'Anton', cor: OURO, sombra: false, esp: 10 }); texto('DEPARTAMENTO DE IMPRENSA E PROPAGANDA', x, y0 + 58 * s, { size: 30 * s, fonte: 'Oswald', cor: '#fff', sombra: false }); });
}
function predioJornal(x, yb, s, t, k = 0) { // sede de O Estado de S. Paulo (estilizada); k: polícia na porta
  ctx.save(); ctx.translate(x, yb); ctx.scale(s, s);
  P(); ctx.rect(-440, -760, 880, 760); fs('#C9B89A', 7);
  for (let r = 0; r < 3; r++) for (let c = 0; c < 6; c++) { P(); rr(-380 + c * 130, -560 + r * 150, 80, 100, 6); fs((r * 6 + c) % 5 === 1 ? '#FFE9A0' : '#4A5A6A', 4); }
  P(); rr(-400, -730, 800, 120, 10); fs('#F4F0E4', 6); texto('O ESTADO DE S. PAULO', 0, -668, { size: 64, fonte: 'Anton', cor: ESCURO, sombra: false });
  P(); rr(-120, -220, 240, 220, [8, 8, 0, 0]); fs(k > .5 ? '#1A1410' : '#5A3A26', 6);
  ctx.restore();
}
// jornal com o nome em cima e tarjas pretas de censura (k 0..1)
function jornalBR(x, y, s, rot, nome, manchete, kCorte = 0, t = 0) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
  P(); rr(-300 + 12, -380 + 16, 600, 760, 6); encher('rgba(0,0,0,.35)'); P(); rr(-300, -380, 600, 760, 6); fs('#F4F0E4', 7);
  const fit = Math.min(1, 520 / larguraTexto(nome, 62, 'Anton')); texto(nome, 0, -318, { size: 62 * fit, fonte: 'Anton', cor: ESCURO, sombra: false }); P(); ctx.moveTo(-270, -275); ctx.lineTo(270, -275); contorno(5, ESCURO);
  if (manchete) texto(manchete, 0, -200, { size: 70 * Math.min(1, 520 / larguraTexto(manchete, 70, 'Anton')), fonte: 'Anton', cor: '#B8202C', sombra: false });
  P(); rr(-260, -130, 250, 200, 6); fs('#C8D0D8', 4); linhas(20, -110, 5, 240, 44); linhas(-260, 120, 5, 520, 44);
  for (let i = 0; i < 4; i++) { const kk = clamp(kCorte * 4 - i); if (kk > 0) { P(); ctx.rect(-270, -150 + i * 115, 540 * eOut(kk), 70); encher('#111'); } }
  ctx.restore();
}
// máscaras de teatro, rolo de filme e disco (o que passa pela mesa do censor)
function mascaras(x, y, s) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); for (const [l, cor, triste] of [[-1, '#F4F0E4', 0], [1, OURO, 1]]) { ctx.save(); ctx.translate(l * 60, l * 20); ctx.rotate(l * .2); P(); ctx.moveTo(-90, -100); ctx.quadraticCurveTo(0, -130, 90, -100); ctx.quadraticCurveTo(100, 60, 0, 120); ctx.quadraticCurveTo(-100, 60, -90, -100); fs(cor, 6); for (const e of [-1, 1]) { P(); ell(e * 36, -30, 18, 12); encher(ESCURO); } P(); if (triste) { ctx.moveTo(-40, 70); ctx.quadraticCurveTo(0, 30, 40, 70); } else { ctx.moveTo(-40, 40); ctx.quadraticCurveTo(0, 85, 40, 40); } contorno(8, ESCURO); ctx.restore(); } ctx.restore(); }
function roloFilme(x, y, s, t) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.rotate(t * 2); P(); ell(0, 0, 130, 130); fs('#3A3A44', 7); for (let i = 0; i < 5; i++) { const a = i * Math.PI * 2 / 5; P(); ell(Math.cos(a) * 70, Math.sin(a) * 70, 30, 30); encher('#1A1A20'); } P(); ell(0, 0, 18, 18); fs('#9A9AA0', 4); ctx.restore(); P(); ctx.rect(x + 60 * s, y + 90 * s, 220 * s, 60 * s); fs('#2A2A30', 4); }
function disco(x, y, s, t) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.rotate(t * 3); P(); ell(0, 0, 140, 140); fs('#1A1A1E', 7); ctx.strokeStyle = '#3A3A40'; ctx.lineWidth = 3; for (let r = 60; r < 135; r += 14) { P(); ell(0, 0, r, r); ctx.stroke(); } P(); ell(0, 0, 46, 46); fs('#D8342A', 4); P(); ell(0, 0, 8, 8); encher('#111'); ctx.restore(); }
// fuzil simples (as "armas" achadas)
function fuzil(x, y, s, rot) { ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s); P(); poly([[-220, -10], [120, -10], [120, 14], [-60, 14], [-120, 60], [-230, 60], [-230, 10]]); fs('#6A4428', 6); P(); rr(100, -22, 240, 16, 6); fs('#3A3A40', 5); P(); rr(-10, 10, 40, 40, 6); fs('#3A3A40', 4); ctx.restore(); }
// fogueira com lenha
function fogueira(x, yb, s, t, forca = 1) {
  ctx.save(); ctx.translate(x, yb); ctx.scale(s, s);
  for (const [a, cor] of [[-.35, '#6A4028'], [.35, '#5A3420'], [0, '#7A4A2A']]) { ctx.save(); ctx.rotate(a); P(); rr(-180, -26, 360, 52, 24); fs(cor, 6); ctx.restore(); }
  ctx.restore(); fogo(x, yb - 20 * s, 2.4 * s, t, forca);
}
function faiscas(x, y, t, n = 18, sem = 5, a = 1) { const r = aleat(sem); for (let i = 0; i < n; i++) { const f = r(), k = (t * .7 + f) % 1, xx = x + (r() - .5) * 420 + Math.sin(k * 6 + i) * 50, yy = y - k * 700; alfa(a * (1 - k), () => { P(); ell(xx, yy, 7, 7); encher(i % 2 ? '#FFD27A' : '#FF8A3A'); }); } }
// rádio de carro (hoje)
function radioCarro(x, y, s, t, txt = 'A VOZ DO BRASIL') {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  P(); rr(-420, -150, 840, 300, 30); fs('#26262C', 8); P(); rr(-360, -100, 720, 120, 14); fs('#0E2A1E', 5); brilho(0, -40, 400, 'rgba(120,255,180,1)', .18);
  texto(txt, 0, -38, { size: 70 * Math.min(1, 660 / larguraTexto(txt, 70, 'Anton')), fonte: 'Anton', cor: '#7CFFB0', sombra: false });
  for (let i = 0; i < 5; i++) { P(); rr(-330 + i * 140, 50, 100, 60, 12); fs('#3A3A42', 4); texto(String(i + 1), -280 + i * 140, 82, { size: 34, fonte: 'Anton', cor: '#9A9AA0', sombra: false }); }
  ctx.restore();
}
// botão de seguir do CTA
function botaoSeguir(x, y, s, k, t) {
  if (k <= 0) return; escalaEm(x, y, eBack(clamp(k)) * s * (1 + .04 * Math.sin(t * 6)), () => {
    P(); rr(x - 250 + 8, y - 70 + 12, 500, 140, 70); encher('rgba(0,0,0,.4)'); P(); rr(x - 250, y - 70, 500, 140, 70); fs('#FE2C55', 7);
    P(); ell(x - 165, y, 40, 40); encher('#fff'); P(); ctx.rect(x - 165 - 22, y - 6, 44, 12); ctx.rect(x - 165 - 6, y - 22, 12, 44); encher('#FE2C55');
    texto('SEGUIR', x + 40, y + 4, { size: 76, fonte: 'Anton', cor: '#fff', sombra: false, esp: 4 }); });
}
function setaBaixo(x, y, s, t, k = 1) { if (k <= 0) return; const dy = Math.sin(t * 7) * 18; alfa(clamp(k * 2), () => { ctx.save(); ctx.translate(x, y + dy); ctx.scale(s, s); P(); poly([[-40, -120], [40, -120], [40, 0], [90, 0], [0, 100], [-90, 0], [-40, 0]]); fs(OURO, 8); ctx.restore(); }); }
function cartaMisterio(x, y, t) { ctx.save(); ctx.translate(x, y); P(); rr(-117, -178, 250, 372, 26); encher('rgba(0,0,0,.4)'); P(); rr(-125, -186, 250, 372, 26); fs('#2A0D0B', 6); texto('?', 0, 10, { size: 220, fonte: 'Anton', cor: OURO, sombra: false }); P(); rr(-135, -196, 270, 392, 32); contorno(12, OURO); ctx.restore(); }
// cartaz de propaganda com o retrato do presidente
function cartazRetrato(x, y, s, t, k = 1) { if (k <= 0) return; escalaEm(x, y, eBack(clamp(k)) * s, () => { P(); rr(x - 170 + 8, y - 230 + 12, 340, 460, 10); encher('rgba(0,0,0,.3)'); P(); rr(x - 170, y - 230, 340, 460, 10); fs('#F4EEDC', 6); P(); rr(x - 170, y + 120, 340, 110, [0, 0, 10, 10]); fs('#169B3E', 0); texto('PRESIDENTE', x, y + 175, { size: 50, fonte: 'Anton', cor: '#F7D117', sombra: false }); retratoDe(VARGAS, x, y - 50, .95, t, { fundo: '#F7D117' }); }); }

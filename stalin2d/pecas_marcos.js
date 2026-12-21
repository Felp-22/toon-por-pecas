'use strict';
// Marcos (Filipinas): peças novas desenhadas para este vídeo (bandeira, mapa, palácio de Malacañang, sapatos, cofre suíço etc.)

// ---------- bandeira das Filipinas (azul em cima, vermelho embaixo, triângulo branco com sol e 3 estrelas) ----------
let BAND_PH = null;
function bandeiraBasePH() {
  const c = document.createElement('canvas'); c.width = 600; c.height = 400; const g = c.getContext('2d'); const old = ctx; ctx = g;
  g.fillStyle = '#0038A8'; g.fillRect(0, 0, 600, 200); g.fillStyle = '#CE1126'; g.fillRect(0, 200, 600, 200);
  P(); poly([[0, 0], [346, 200], [0, 400]]); encher('#FFFFFF');
  const sx = 118, sy = 200; for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; ctx.save(); ctx.translate(sx, sy); ctx.rotate(a); P(); poly([[-9, -40], [9, -40], [0, -78]]); encher('#FCD116'); P(); poly([[-16, -36], [-8, -36], [-12, -66]]); encher('#FCD116'); P(); poly([[8, -36], [16, -36], [12, -66]]); encher('#FCD116'); ctx.restore(); }
  P(); ell(sx, sy, 34, 34); encher('#FCD116');
  for (const [x, y] of [[34, 40], [34, 360], [300, 200]]) estrela(x, y, 20, '#FCD116', 0);
  ctx = old; return c;
}
function bandeiraPH(x, y, w, h, t, mastro = true) { if (!BAND_PH) BAND_PH = bandeiraBasePH(); bandeiraImg(BAND_PH, x, y, w, h, t, mastro); }

// ---------- mapa das Filipinas (ilhas principais, contorno simplificado) ----------
const MAPA_PH = { x: 540, y: 880, lon: 121.8, lat: 12, k: 70 };
const ILHAS_PH = {
  luzon: [[120.6, 18.5], [122.2, 18.5], [122.5, 17.0], [122.2, 16.2], [121.6, 15.8], [121.6, 14.6], [122.0, 14.2], [123.0, 13.8], [124.2, 13.0], [124.0, 12.6], [123.2, 12.9], [122.6, 13.3], [121.8, 13.9], [120.9, 13.8], [120.6, 14.4], [120.0, 14.9], [119.8, 16.0], [120.3, 16.6], [120.4, 17.5]],
  mindoro: [[120.3, 13.5], [121.2, 13.4], [121.5, 12.6], [121.2, 12.2], [120.7, 12.5], [120.3, 13.0]],
  palawan: [[119.3, 11.4], [119.6, 10.8], [118.8, 9.9], [117.6, 8.6], [117.2, 8.4], [117.4, 8.9], [118.4, 10.0], [119.0, 10.9]],
  panay: [[121.9, 11.9], [122.6, 11.6], [123.1, 11.2], [122.6, 10.6], [122.0, 10.5], [121.9, 11.2]],
  negros: [[123.0, 10.95], [123.5, 10.6], [123.3, 9.9], [123.2, 9.1], [122.9, 9.3], [122.5, 9.9], [122.4, 10.6]],
  cebu: [[123.9, 11.25], [124.05, 10.8], [123.7, 10.1], [123.3, 9.45], [123.5, 10.3]],
  bohol: [[123.8, 10.1], [124.5, 10.0], [124.4, 9.6], [123.9, 9.6]],
  samar: [[124.3, 12.55], [125.3, 12.5], [125.7, 11.2], [125.0, 11.0], [124.6, 11.4], [124.3, 12.0]],
  leyte: [[124.4, 11.5], [125.0, 11.2], [125.2, 10.2], [124.8, 10.0], [124.3, 10.8]],
  mindanao: [[121.9, 7.0], [122.2, 8.0], [123.0, 8.6], [123.8, 8.5], [124.6, 8.9], [125.4, 9.8], [125.7, 9.5], [126.6, 8.0], [126.3, 6.3], [125.6, 5.6], [125.2, 6.0], [124.2, 6.3], [124.0, 7.2], [123.6, 7.8], [122.8, 7.4]],
};
const MANILA = projI(120.98, 14.6, MAPA_PH), NEGROS = projI(122.95, 10.1, MAPA_PH);
function mapaPH(t, destaque = 0) { // destaque: 0..1 acende a ilha de Negros
  fundoMapa(t);
  for (const [nome, pts] of Object.entries(ILHAS_PH)) pais(pts, MAPA_PH, nome === 'negros' && destaque > 0 ? `rgb(${lerp(122, 232, destaque) | 0},${lerp(178, 150, destaque) | 0},${lerp(106, 60, destaque) | 0})` : '#7AB26A', 6);
  if (destaque > 0) { const [x, y] = NEGROS; P(); ell(x, y, 110 + Math.sin(t * 6) * 8, 130 + Math.sin(t * 6) * 8); contorno(7 * destaque, OURO); }
}

// ---------- palácio de Malacañang (casarão colonial branco, janelas em arco, telhado escuro) ----------
function malacanang(x, yb, s, t, noite = 0) {
  ctx.save(); ctx.translate(x, yb); ctx.scale(s, s);
  const parede = noite ? '#C9C2B4' : '#F4EEDF', luz = j => noite ? (j % 3 === 1 ? '#3A3426' : '#FFD27A') : '#8FB8C8';
  P(); poly([[-640, -470], [640, -470], [560, -600], [-560, -600]]); fs(noite ? '#2E2620' : '#5A463A', 7); // telhado
  P(); ctx.rect(-600, -470, 1200, 470); fs(parede, 7);
  P(); ctx.rect(-600, -250, 1200, 22); fs(tom(parede, .85), 5); // friso entre os andares
  for (let i = 0; i < 9; i++) { const cx = -520 + i * 130; if (Math.abs(cx) < 140) continue;
    P(); rr(cx - 40, -430, 80, 150, [40, 40, 4, 4]); fs(luz(i), 5); P(); ctx.moveTo(cx, -430); ctx.lineTo(cx, -280); contorno(4, tom(parede, .7)); // janelas de cima (capiz)
    P(); rr(cx - 44, -200, 88, 170, [44, 44, 4, 4]); fs(luz(i + 1), 5); if (noite && i % 3 !== 0) brilho(cx, -120, 90, 'rgba(255,210,120,1)', .35); }
  // pórtico central
  P(); ctx.rect(-160, -520, 320, 520); fs(tom(parede, 1.04), 7); P(); poly([[-190, -520], [190, -520], [0, -640]]); fs(tom(parede, .92), 7);
  for (const cx of [-120, -40, 40, 120]) { P(); rr(cx - 14, -500, 28, 500, 6); fs(tom(parede, 1.08), 4); }
  P(); rr(-70, -260, 140, 260, [70, 70, 0, 0]); fs(noite ? '#FFD27A' : '#6A4428', 6); if (noite) brilho(0, -130, 200, 'rgba(255,210,120,1)', .5);
  P(); ctx.rect(-640, -20, 1280, 20); fs(tom(parede, .8), 5);
  ctx.restore();
}
// portão de ferro (k: 0 fechado, 1 derrubado para dentro)
function portaoFerro(y, k, t) {
  const kk = eIn(clamp(k));
  for (const l of [-1, 1]) { ctx.save(); ctx.translate(540 + l * kk * 40, y); ctx.rotate(l * kk * .06); ctx.scale(1, Math.max(.12, 1 - kk * .85)); const x0 = l < 0 ? -480 : 0;
    for (let i = 0; i < 7; i++) { const bx = x0 + 34 + i * 68; P(); rr(bx - 8, -620, 16, 620, 4); fs('#2A2A30', 4); estrela(bx, -636, 18, OURO, 3, 0, 3); }
    for (const yy of [-560, -140]) { P(); ctx.rect(x0, yy, 480, 18); fs('#2A2A30', 4); }
    ctx.restore(); }
}

// ---------- sapatos ----------
const CORES_SAPATO = ['#C8282A', '#1A1A1E', '#E8B23A', '#E86FA0', '#F4F0E8', '#2E5AA8', '#B9BCC4', '#2E8A5A', '#8A2A6A', '#D86A2A'];
function sapato(x, y, s, cor, vira = 1, rot = 0) { // escarpim de lado (base em y)
  ctx.save(); ctx.translate(x, y); ctx.scale(s * vira, s); ctx.rotate(rot);
  P(); ctx.moveTo(-60, -46); ctx.quadraticCurveTo(-20, -30, 12, -20); ctx.quadraticCurveTo(52, -22, 64, -6); ctx.quadraticCurveTo(66, 2, 50, 2); ctx.lineTo(4, 2); ctx.quadraticCurveTo(-26, -4, -46, -20); ctx.lineTo(-60, -20); ctx.closePath(); fs(cor, 5);
  P(); rr(-62, -22, 12, 26, 3); fs(tom(cor, .7), 4);
  P(); ell(-26, -34, 26, 6); encher('rgba(0,0,0,.45)');
  P(); ctx.moveTo(-50, -40); ctx.quadraticCurveTo(-20, -28, 8, -20); contorno(3, 'rgba(255,255,255,.45)');
  ctx.restore();
}
// parede de prateleiras cheia de sapatos (k: 0..1 quantos já aparecem)
function paredeSapatos(x0, y0, cols, rows, dx, dy, s, sem = 3, k = 1) {
  const r = aleat(sem), tot = cols * rows;
  for (let j = 0; j < rows; j++) { P(); rr(x0 - dx * .6, y0 + j * dy + 4, cols * dx + dx * .2, 16, 4); fs('#C9A070', 4); }
  for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) { const n = j * cols + i, cor = CORES_SAPATO[(r() * CORES_SAPATO.length) | 0]; if (n / tot > k) continue;
    const x = x0 + i * dx; sapato(x - 16 * s, y0 + j * dy, s * .62, cor, 1); sapato(x + 18 * s, y0 + j * dy, s * .62, cor, 1); }
}
// armário (k: portas abrindo 0..1) com luz de dentro
function armario(x, y, w, h, k, t, dentro) {
  ctx.save(); P(); rr(x - w / 2 - 30, y - h / 2 - 30, w + 60, h + 60, 14); fs('#5A3A24', 7);
  P(); ctx.rect(x - w / 2, y - h / 2, w, h); ctx.save(); ctx.clip(); cheio('#3A2A20'); if (dentro) dentro(); brilho(x, y - h * .2, w * .8, 'rgba(255,240,200,1)', .45 * clamp(k * 2)); ctx.restore();
  const kk = eOut(clamp(k));
  for (const l of [-1, 1]) { const larg = (w / 2) * Math.max(.04, 1 - kk * 1.0); ctx.save(); ctx.translate(x + l * w / 2, y);
    P(); ctx.rect(l < 0 ? 0 : -larg, -h / 2, larg, h); fs('#8A5A34', 6); if (larg > 40) { P(); rr(l < 0 ? larg - 40 : -larg + 20, -30, 20, 60, 8); fs(OURO, 4); P(); ctx.rect(l < 0 ? 26 : -larg + 26, -h / 2 + 30, larg - 52, h / 2 - 60); contorno(5, '#6A4428'); P(); ctx.rect(l < 0 ? 26 : -larg + 26, 30, larg - 52, h / 2 - 60); contorno(5, '#6A4428'); }
    ctx.restore(); }
  ctx.restore();
}
// vestido longo no cabide (com mangas borboleta)
function vestido(x, y, s, cor) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  P(); ctx.moveTo(0, -40); ctx.quadraticCurveTo(0, -70, 20, -70); contorno(5, '#8A8A90'); P(); ctx.moveTo(-70, 0); ctx.lineTo(0, -40); ctx.lineTo(70, 0); contorno(6, '#8A8A90');
  P(); ctx.moveTo(-50, 0); ctx.lineTo(50, 0); ctx.lineTo(44, 120); ctx.quadraticCurveTo(120, 380, 130, 460); ctx.quadraticCurveTo(0, 480, -130, 460); ctx.quadraticCurveTo(-120, 380, -44, 120); ctx.closePath(); fs(cor, 6);
  for (const l of [-1, 1]) { P(); ctx.moveTo(l * 40, 0); ctx.quadraticCurveTo(l * 70, -40, l * 110, -36); ctx.quadraticCurveTo(l * 100, 20, l * 60, 50); ctx.closePath(); fs(tom(cor, 1.08), 5); }
  P(); ctx.moveTo(-40, 120); ctx.quadraticCurveTo(0, 136, 40, 120); contorno(5, tom(cor, .75));
  ctx.restore();
}

// ---------- documentos, jornais, Congresso ----------
function jornalPH(x, y, s, rot, nome, t) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
  P(); rr(-200 + 10, -260 + 14, 400, 520, 8); encher('rgba(0,0,0,.35)'); P(); rr(-200, -260, 400, 520, 8); fs('#EFE8D6', 6);
  texto(nome, 0, -200, { size: 58 * Math.min(1, 340 / larguraTexto(nome, 58, 'Anton')), fonte: 'Anton', cor: ESCURO, sombra: false }); P(); ctx.moveTo(-170, -160); ctx.lineTo(170, -160); contorno(4, ESCURO);
  P(); rr(-170, -140, 160, 120, 4); fs('#B8B0A0', 0); linhas(10, -130, 3, 160, 34, '#9A9284'); linhas(-170, 10, 6, 340, 34, '#9A9284');
  ctx.restore();
}
function congresso(x, yb, s, t) {
  ctx.save(); ctx.translate(x, yb); ctx.scale(s, s);
  P(); ctx.rect(-560, -40, 1120, 40); fs('#CFC6B2', 6); P(); ctx.rect(-600, 0, 1200, 30); fs('#BDB39C', 6);
  P(); ctx.rect(-500, -560, 1000, 520); fs('#ECE4D2', 7);
  P(); poly([[-560, -560], [560, -560], [0, -760]]); fs('#E2D8C2', 7); P(); ctx.rect(-580, -580, 1160, 30); fs('#D8CEB6', 6);
  for (let i = 0; i < 8; i++) { const cx = -420 + i * 120; P(); rr(cx - 30, -550, 60, 510, 6); fs('#F8F2E6', 5); P(); rr(cx - 40, -560, 80, 24, 4); fs('#E2D8C2', 4); }
  P(); rr(-130, -330, 260, 290, 6); fs('#6A4428', 6); P(); ctx.moveTo(0, -330); ctx.lineTo(0, -40); contorno(5, '#4A2E1E');
  P(); rr(-230, -660, 460, 70, 8); fs('#F8F2E6', 5); texto('CONGRESSO', 0, -624, { size: 52, fonte: 'Anton', cor: '#7A2A1E', sombra: false });
  ctx.restore();
}
function correnteX(x, y, w, k) { if (k <= 0) return; const a = eOut(clamp(k)); for (const l of [-1, 1]) { ctx.save(); ctx.translate(x, y); ctx.rotate(l * .5); const n = Math.floor(12 * a); for (let i = -6; i < -6 + n; i++) { P(); ell(i * w / 12 + w / 24, 0, w / 24 + 4, 12); contorno(8, '#8A8A92'); } ctx.restore(); } }
// TV antiga com o casal sorrindo (propaganda)
function tvCasal(x, y, s, t) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  P(); rr(-330 + 12, -260 + 16, 660, 500, 50); encher('rgba(0,0,0,.35)'); P(); rr(-330, -260, 660, 500, 50); fs('#6A4428', 8);
  P(); rr(-290, -220, 470, 420, 40); fs('#1A1A1E', 6);
  ctx.save(); P(); rr(-280, -210, 450, 400, 36); ctx.clip(); cheio('#4A86B8'); raiosG(-55, -10, t * .3, 14, '#4A86B8', '#5A96C8');
  pessoa({ ...MARCOS, x: -140, y: 330, s: .55, t, expr: 'feliz', semSombra: true, bracoD: 2.4 }); pessoa({ ...IMELDA, x: 40, y: 330, s: .55, t, expr: 'feliz', semSombra: true, bracoE: 2.4 });
  P(); rr(-280, 120, 450, 70, 0); encher('rgba(200,30,40,.92)'); texto('TUDO ÓTIMO!', -55, 156, { size: 46, fonte: 'Anton', cor: '#fff', sombra: false });
  ctx.fillStyle = 'rgba(255,255,255,.06)'; for (let yy = -210; yy < 190; yy += 8) ctx.fillRect(-280, yy + (t * 60 % 8), 450, 3);
  ctx.restore();
  for (const yy of [-120, -20]) { P(); ell(255, yy, 30, 30); fs('#C9A070', 5); }
  P(); rr(220, 60, 70, 110, 10); fs('#4A2E1E', 0); for (let i = 0; i < 4; i++) { P(); ctx.moveTo(230, 74 + i * 26); ctx.lineTo(280, 74 + i * 26); contorno(4, '#2A1A10'); }
  for (const l of [-1, 1]) { P(); ctx.moveTo(l * 220, 240); ctx.lineTo(l * 250, 300); contorno(14, '#4A2E1E'); }
  P(); ctx.moveTo(-60, -260); ctx.lineTo(-160, -420); ctx.moveTo(-20, -260); ctx.lineTo(80, -430); contorno(6, '#555');
  ctx.restore();
}

// ---------- dinheiro, Suíça, banco ----------
function alpes(y, t) {
  P(); poly([[-400, y], [-120, y - 520], [60, y - 300], [300, y - 680], [520, y - 360], [760, y - 600], [1100, y - 280], [1500, y]]); fs('#8AA0B8', 6);
  for (const [px, py] of [[-120, y - 520], [300, y - 680], [760, y - 600]]) { P(); poly([[px - 90, py + 130], [px, py], [px + 90, py + 130], [px + 40, py + 105], [px, py + 140], [px - 40, py + 105]]); encher('#F8FAFC'); }
  P(); poly([[-400, y], [-200, y - 200], [100, y - 120], [400, y - 260], [800, y - 140], [1500, y - 220], [1500, y + 400], [-400, y + 400]]); fs('#6E9A5A', 6);
}
function cofre(x, y, s, k, t, dentro) { // porta redonda do cofre (k: abre)
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  P(); rr(-360, -360, 720, 720, 30); fs('#8A9098', 8); P(); ell(0, 0, 300, 300); fs('#2A2A30', 7);
  ctx.save(); P(); ell(0, 0, 290, 290); ctx.clip(); if (dentro) dentro(); ctx.restore();
  const kk = eOut(clamp(k)); ctx.save(); ctx.translate(-300 * kk * 1.9, 0); ctx.scale(Math.max(.15, 1 - kk * .8), 1);
  P(); ell(0, 0, 300, 300); fs('#B9BEC6', 8); P(); ell(0, 0, 230, 230); contorno(8, '#8A9098');
  ctx.save(); ctx.rotate(t * 1.5 * (1 - kk)); for (let i = 0; i < 4; i++) { ctx.rotate(Math.PI / 2); P(); rr(-12, 40, 24, 140, 10); fs('#6A7078', 5); } ctx.restore();
  P(); ell(0, 0, 60, 60); fs('#6A7078', 6); for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5; P(); ell(Math.cos(a) * 265, Math.sin(a) * 265, 12, 12); fs('#8A9098', 3); }
  ctx.restore(); ctx.restore();
}
function fichaBanco(x, y, s, rot, nome, t) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
  P(); rr(-300 + 10, -170 + 14, 600, 340, 10); encher('rgba(0,0,0,.35)'); P(); rr(-300, -170, 600, 340, 10); fs('#F6F0E0', 6);
  P(); rr(-300, -170, 600, 70, [10, 10, 0, 0]); fs('#C8202C', 0); P(); ctx.rect(-276, -156, 40, 40); encher('#fff'); P(); ctx.rect(-264, -148, 16, 24); encher('#C8202C'); P(); ctx.rect(-268, -144, 24, 16); encher('#C8202C');
  texto('BANCO SUÍÇO • CONTA SECRETA', 30, -134, { size: 34, fonte: 'Anton', cor: '#fff', sombra: false });
  texto('TITULAR:', -170, -40, { size: 36, cor: '#7A7060', sombra: false });
  texto(nome, 0, 30, { size: 70 * Math.min(1, 520 / larguraTexto(nome, 70, 'Anton')), fonte: 'Anton', cor: ESCURO, sombra: false });
  linhas(-260, 100, 2, 520, 36, '#B9B0A0');
  ctx.restore();
}
function pilhaGrana(x, yb, s, n, t) { // pilha de maços que cresce (n maços)
  for (let i = 0; i < n; i++) { const c = i % 5, f = Math.floor(i / 5); macoDinheiro(x + (c - 2) * 150 * s + (f % 2) * 60 * s, yb - f * 70 * s, s); }
}

// ---------- recorde, pódio ----------
function livroRecorde(x, y, s, k, t) { // livro grosso que abre (k: 0 fechado, 1 aberto)
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); const kk = eOut(clamp(k));
  P(); rr(-360 + 14, -250 + 18, 720, 500, 20); encher('rgba(0,0,0,.35)');
  P(); rr(-360, -250, 720, 500, 20); fs('#1E3A7A', 7);
  P(); rr(-340, -230, 680, 460, 8); fs('#FBF6EA', 5); P(); ctx.moveTo(0, -230); ctx.lineTo(0, 230); contorno(5, '#C9BFA6');
  texto('RECORDES', -170, -150, { size: 54, fonte: 'Anton', cor: '#1E3A7A', sombra: false }); texto('MUNDIAIS', -170, -90, { size: 54, fonte: 'Anton', cor: '#1E3A7A', sombra: false }); linhas(-300, -20, 5, 250, 40);
  alfa(kk, () => { texto('Nº 1', 170, -150, { size: 64, fonte: 'Anton', cor: '#C8202C', sombra: false }); texto('MAIOR ROUBO', 170, -60, { size: 54, fonte: 'Anton', cor: ESCURO, sombra: false }); texto('DE UM GOVERNO', 170, 0, { size: 44, fonte: 'Anton', cor: ESCURO, sombra: false }); linhas(40, 60, 3, 250, 40); estrela(170, 190, 40, OURO, 4); });
  if (kk < .5) { ctx.save(); ctx.scale(Math.max(.02, 1 - kk * 2), 1); P(); rr(0, -250, 360, 500, [0, 20, 20, 0]); fs('#1E3A7A', 7); { P(); rr(40, -200, 280, 400, 10); contorno(6, OURO); texto('LIVRO DOS', 180, -60, { size: 46, fonte: 'Anton', cor: OURO, sombra: false }); texto('RECORDES', 180, 10, { size: 56, fonte: 'Anton', cor: OURO, sombra: false }); estrela(180, 110, 40, OURO, 0); } ctx.restore(); }
  ctx.restore();
}
function podio(x, yb, s) {
  ctx.save(); ctx.translate(x, yb); ctx.scale(s, s);
  for (const [dx, h, n, c] of [[-260, 200, '2', '#B9BCC4'], [260, 140, '3', '#C88A4A'], [0, 300, '1', OURO]]) { P(); rr(dx - 130, -h, 260, h, 8); fs(c, 7); texto(n, dx, -h / 2 + 10, { size: 110, fonte: 'Anton', cor: '#fff', contorno: 10 }); }
  ctx.restore();
}

// ---------- aeroporto ----------
function escadaAviao(x, yb, s) { // escada encostada na porta do avião (porta fica em x+300, yb-520)
  ctx.save(); ctx.translate(x, yb); ctx.scale(s, s);
  P(); poly([[-40, 0], [300, -520], [340, -520], [20, 0]]); fs('#D8D8D2', 6);
  for (let i = 0; i < 12; i++) { const k = i / 12; P(); ctx.moveTo(lerp(-30, 300, k), lerp(0, -520, k)); ctx.lineTo(lerp(20, 345, k), lerp(0, -520, k)); contorno(6, '#9A9A96'); }
  P(); ctx.moveTo(-60, -140); ctx.lineTo(280, -640); contorno(8, '#E8E8E4'); P(); ctx.moveTo(-60, -140); ctx.lineTo(-60, 0); contorno(8, '#E8E8E4');
  P(); rr(-120, -10, 240, 40, 10); fs('#5A5A60', 5); for (const dx of [-80, 80]) { P(); ell(dx, 34, 26, 26); fs('#222', 4); }
  ctx.restore();
}
function oculosSoltos(x, y, s, rot) { ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s); for (const l of [-1, 1]) { P(); ell(l * 50, 0, 42, 38); fs('rgba(200,230,255,.35)', 8); } P(); ctx.moveTo(-8, -4); ctx.quadraticCurveTo(0, -14, 8, -4); contorno(8, '#222'); P(); ctx.moveTo(-92, -6); ctx.lineTo(-150, 16); ctx.moveTo(92, -6); ctx.lineTo(150, 16); contorno(8, '#222'); ctx.restore(); }
function mar(y0, t, c = '#2E7AB8') { ctx.fillStyle = c; ctx.fillRect(-900, y0, W + 1800, H + 900); ctx.strokeStyle = 'rgba(255,255,255,.35)'; ctx.lineWidth = 6; for (let j = 0; j < 9; j++) { P(); const yy = y0 + 40 + j * 90; for (let x = -900; x < W + 900; x += 40) ctx.lineTo(x, yy + Math.sin(x * .02 + t * 2 + j) * 10); ctx.stroke(); } }
function janelaAviao(x, y, s, t, fora) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); P(); rr(-170, -240, 340, 480, 150); fs('#E8E4DA', 8); ctx.save(); P(); rr(-120, -190, 240, 380, 110); ctx.clip(); if (fora) fora(); ctx.restore(); P(); rr(-120, -190, 240, 380, 110); contorno(8, '#B9B4A8'); ctx.restore(); }

// ---------- Negros, EDSA, Havaí ----------
function canavial(y, t, n = 22, s = 1, sem = 5) { const r = aleat(sem); for (let i = 0; i < n; i++) { const x = -200 + i * (1480 / n) + (r() - .5) * 30, h = (420 + r() * 180) * s, f = r() * 6, b = Math.sin(t * 1.4 + f) * 18; P(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x + b * .5, y - h * .5, x + b, y - h); contorno(14 * s, '#6E9A3A'); for (let j = 1; j < 4; j++) { const yy = y - h * j / 4; P(); ctx.moveTo(x + b * j / 4, yy); ctx.quadraticCurveTo(x + 60 * s + b, yy - 40 * s, x + 120 * s + b, yy + 10 * s); contorno(8 * s, '#8AB84A'); } } }
function fitaAmarela(x, y, s, t) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.rotate(Math.sin(t * 3) * .08); for (const l of [-1, 1]) { P(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(l * 70, -60, l * 60, 0); ctx.quadraticCurveTo(l * 40, 30, 0, 0); fs(AMARELO_EDSA, 5); P(); poly([[0, 0], [l * 36, 110], [l * 14, 100], [l * 4, 120]]); fs(AMARELO_EDSA, 5); } P(); ell(0, 0, 16, 16); fs(tom(AMARELO_EDSA, .85), 5); ctx.restore(); }
function placaEDSA(x, y, s) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); P(); rr(-10, 0, 20, 400, 6); fs('#8A8A90', 4); P(); rr(-230, -110, 460, 150, 14); fs('#1E6A3A', 7); P(); rr(-218, -98, 436, 126, 10); contorno(4, '#fff'); texto('AV. EDSA', 0, -32, { size: 76, fonte: 'Anton', cor: '#fff', sombra: false }); ctx.restore(); }
function fuzil(x, y, s, rot, flor) { ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s); P(); rr(-200, -18, 300, 36, 8); fs('#5A4030', 5); P(); rr(80, -12, 260, 20, 6); fs('#3A3A40', 5); P(); poly([[-200, -18], [-300, -10], [-300, 40], [-200, 18]]); fs('#5A4030', 5); P(); rr(-40, 16, 30, 60, 6); fs('#3A3A40', 4); if (flor) { P(); ctx.moveTo(340, -2); ctx.lineTo(380, -30); contorno(6, '#3E8A3A'); for (let i = 0; i < 5; i++) { const a = i * Math.PI * 2 / 5; P(); ell(390 + Math.cos(a) * 18, -40 + Math.sin(a) * 18, 16, 16); fs(flor, 3); } P(); ell(390, -40, 10, 10); encher(OURO); } ctx.restore(); }
function flor(x, y, s, cor = '#F4F0E8') { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); P(); ctx.moveTo(0, 0); ctx.lineTo(0, 120); contorno(7, '#3E8A3A'); for (let i = 0; i < 5; i++) { const a = i * Math.PI * 2 / 5; P(); ell(Math.cos(a) * 20, Math.sin(a) * 20, 18, 18); fs(cor, 3); } P(); ell(0, 0, 11, 11); encher(OURO); ctx.restore(); }
function praia(t) { ceuG('#F2A35A', '#FFE0A8', -300, 900); sol(540, 760, 120, t); mar(880, t, '#2E8AB8'); ctx.fillStyle = '#F2D8A0'; P(); ctx.moveTo(-900, 1200); ctx.quadraticCurveTo(540, 1080, W + 900, 1180); ctx.lineTo(W + 900, H + 900); ctx.lineTo(-900, H + 900); ctx.closePath(); ctx.fill(); }

// ---------- salão do palácio, museu, inauguração ----------
function lustre(x, y, s, t) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.rotate(Math.sin(t * 1.5) * .03); P(); ctx.moveTo(0, -400); ctx.lineTo(0, -60); contorno(6, OURO); brilho(0, 20, 260, 'rgba(255,230,160,1)', .5); P(); ell(0, 0, 160, 50); fs(OURO, 6); for (let i = -3; i <= 3; i++) { P(); ctx.moveTo(i * 44, 30); ctx.lineTo(i * 44, 110 - Math.abs(i) * 14); contorno(5, '#E6F0FF'); P(); ell(i * 44, 116 - Math.abs(i) * 14, 10, 14); encher('#E6F0FF'); } for (const l of [-1, 1]) { P(); ell(l * 170, -10, 18, 26); encher('#FFF0C0'); } ctx.restore(); }
function salaoPalacio(t) { cheio('#E8D8B8'); for (let i = 0; i < 7; i++) { const x = -360 + i * 300; P(); rr(x - 50, -200, 100, 1700, 10); fs('#F6EEDC', 5); P(); rr(x - 70, -200, 140, 60, 8); fs(OURO, 4); } for (let i = 0; i < 4; i++) { const x = -210 + i * 300; P(); rr(x - 90, 300, 180, 700, [90, 90, 0, 0]); fs('#7A5034', 6); } pisoMadeira('#8A5A34', 1300); P(); poly([[380, 1300], [700, 1300], [1000, 2200], [80, 2200]]); fs('#B8202C', 0); }
function vitrine(x, yb, s, t, sem = 1) { ctx.save(); ctx.translate(x, yb); ctx.scale(s, s); P(); rr(-220, -200, 440, 200, 8); fs('#6A4428', 6); P(); ctx.rect(-210, -620, 420, 420); fs('rgba(200,230,255,.25)', 6); const r = aleat(sem); for (let j = 0; j < 3; j++) { P(); ctx.rect(-200, -340 - j * 130, 400, 10); fs('#E8E4DA', 3); for (let i = 0; i < 3; i++) sapato(-130 + i * 130, -342 - j * 130, .9, CORES_SAPATO[(r() * 10) | 0]); } P(); poly([[-180, -600], [-120, -600], [-200, -300], [-210, -360]]); encher('rgba(255,255,255,.35)'); ctx.restore(); }
function fitaInaug(y, k, t) { const kk = clamp(k); if (kk <= 0) { P(); ctx.moveTo(-200, y); ctx.quadraticCurveTo(540, y + 40, W + 200, y); contorno(30, '#C8202C'); fitaLaco(540, y + 20, 1, t); return; } const cai = eIn(clamp((kk - 0) * 1.4)); for (const l of [-1, 1]) { P(); ctx.moveTo(l < 0 ? -200 : W + 200, y); ctx.quadraticCurveTo(540 + l * 200, y + 40 + cai * 260, 540 + l * 30, y + 40 + cai * 520); contorno(30, '#C8202C'); } }
function fitaLaco(x, y, s, t) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); for (const l of [-1, 1]) { P(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(l * 110, -80, l * 100, 10); ctx.quadraticCurveTo(l * 60, 40, 0, 0); fs('#C8202C', 6); } P(); ell(0, 0, 26, 26); fs('#A8181E', 6); ctx.restore(); }
// barraco de madeira com telhado de zinco
function barraco(x, yb, s, cor = '#8A6A4A') { ctx.save(); ctx.translate(x, yb); ctx.scale(s, s); P(); ctx.rect(-180, -300, 360, 300); fs(cor, 7); for (let i = -150; i < 180; i += 60) { P(); ctx.moveTo(i, -300); ctx.lineTo(i, 0); contorno(4, tom(cor, .8)); } P(); poly([[-220, -290], [220, -330], [220, -370], [-220, -330]]); fs('#9AA0A8', 6); for (let i = -200; i < 220; i += 40) { P(); ctx.moveTo(i, -330 - (i + 220) / 11); ctx.lineTo(i, -290 - (i + 220) / 11); contorno(3, '#7A8088'); } P(); rr(-60, -180, 100, 180, 4); fs('#4A3424', 5); P(); rr(70, -230, 80, 70, 4); fs('#2A2420', 5); ctx.restore(); }
// rebobinar (efeito VHS: listras, chiado e o ◀◀)
function rebobina(t) { ctx.save(); ctx.globalAlpha = .5; const r = aleat(Math.floor(t * 30)); for (let i = 0; i < 9; i++) { ctx.fillStyle = r() > .5 ? 'rgba(255,255,255,.5)' : 'rgba(0,0,0,.5)'; ctx.fillRect(-300, r() * 1920, W + 600, 6 + r() * 30); } ctx.restore(); }

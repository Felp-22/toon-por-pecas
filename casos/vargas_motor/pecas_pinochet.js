'use strict';
// Peças novas do #23 Pinochet (Chile). Coordenadas no quadro 1080x1920.

// ---------- bandeira do Chile ----------
let BAND_CL = null;
function bandeiraBaseCL() {
  const c = document.createElement('canvas'); c.width = 600; c.height = 400; const g = c.getContext('2d'); const old = ctx; ctx = g;
  g.fillStyle = '#FFFFFF'; g.fillRect(0, 0, 600, 200); g.fillStyle = '#D52B1E'; g.fillRect(0, 200, 600, 200);
  g.fillStyle = '#0039A6'; g.fillRect(0, 0, 200, 200); estrela(100, 100, 52, '#FFFFFF', 0, 0);
  ctx = old; return c;
}
function bandeiraCL(x, y, w, h, t, mastro = true) { if (!BAND_CL) BAND_CL = bandeiraBaseCL(); bandeiraImg(BAND_CL, x, y, w, h, t, mastro); }

// ---------- Andes ao fundo ----------
function andes(y, t, cor = '#8A8FB0') {
  const picos = [[-200, 300], [40, 470], [220, 380], [420, 560], [640, 420], [860, 520], [1080, 360], [1300, 470]];
  P(); ctx.moveTo(-300, y); for (const [x, h] of picos) { ctx.lineTo(x - 110, y - h * .55); ctx.lineTo(x, y - h); ctx.lineTo(x + 110, y - h * .55); } ctx.lineTo(1400, y); ctx.closePath(); fs(cor, 6);
  for (const [x, h] of picos) { P(); poly([[x - 70, y - h * .72], [x, y - h], [x + 70, y - h * .72], [x + 30, y - h * .66], [x, y - h * .74], [x - 34, y - h * .66]]); fs('#F4F6FA', 4); }
}

// ---------- Estádio Nacional visto de fora, do alto (k = quão "prisão": 0 normal, 1 cinza com arame) ----------
function estadioNacional(x, yb, s, t, k = 0) {
  ctx.save(); ctx.translate(x, yb); ctx.scale(s, s);
  for (const [lx, ly] of [[-560, -420], [560, -420], [-470, -560], [470, -560]]) { P(); ctx.rect(lx - 10, ly, 20, 300); fs('#9A9AA0', 4); P(); rr(lx - 46, ly - 50, 92, 60, 8); fs('#D8D8DE', 4); for (let i = 0; i < 3; i++) { P(); ell(lx - 26 + i * 26, ly - 20, 9, 9); encher(k > .5 ? '#9A9AA0' : '#FFF6C8'); } }
  P(); ell(0, -260, 540, 200); fs('#D8D0C0', 7);
  P(); ell(0, -255, 486, 168); fs(k > .5 ? '#6E6E72' : '#9A9488', 5);
  ctx.strokeStyle = 'rgba(0,0,0,.16)'; ctx.lineWidth = 4; for (let i = 1; i < 6; i++) { P(); ell(0, -255, 486 - i * 32, 168 - i * 13); ctx.stroke(); }
  if (k <= .5) { const r = aleat(4); for (let i = 0; i < 180; i++) { const a = r() * Math.PI * 2, d = .66 + r() * .3; P(); ell(Math.cos(a) * 486 * d, -255 + Math.sin(a) * 168 * d, 7, 7); encher(['#D52B1E', '#FFFFFF', '#3D7BD9', '#E8B23A'][i % 4]); } }
  else { const r = aleat(6); for (let i = 0; i < 140; i++) { const a = r() * Math.PI * 2, d = .66 + r() * .3; P(); ell(Math.cos(a) * 486 * d, -255 + Math.sin(a) * 168 * d, 6, 6); encher('#4A4A50'); } }
  P(); ell(0, -250, 300, 96); fs(k > .5 ? '#6A7A62' : '#5E9A4E', 5);
  ctx.save(); P(); ell(0, -250, 300, 96); ctx.clip(); ctx.fillStyle = k > .5 ? 'rgba(255,255,255,.04)' : 'rgba(255,255,255,.08)'; for (let i = -6; i < 6; i += 2) ctx.fillRect(i * 50, -360, 50, 220); ctx.restore();
  P(); ell(0, -250, 220, 64); contorno(4, 'rgba(255,255,255,.7)'); P(); ctx.moveTo(0, -314); ctx.lineTo(0, -186); contorno(4, 'rgba(255,255,255,.7)');
  // fachada da frente
  P(); ctx.ellipse(0, -260, 540, 200, 0, 0, Math.PI, false); ctx.lineTo(-540, -70); ctx.ellipse(0, -70, 540, 200, 0, Math.PI, 0, true); ctx.closePath(); fs(k > .5 ? '#B8B4AC' : '#E2DACA', 7);
  ctx.save(); P(); ctx.ellipse(0, -260, 540, 200, 0, 0, Math.PI, false); ctx.lineTo(-540, -70); ctx.ellipse(0, -70, 540, 200, 0, Math.PI, 0, true); ctx.closePath(); ctx.clip();
  ctx.strokeStyle = 'rgba(0,0,0,.18)'; ctx.lineWidth = 6; for (let i = -9; i <= 9; i++) { const xx = i * 58; P(); ctx.moveTo(xx, -400); ctx.lineTo(xx, 200); ctx.stroke(); }
  ctx.fillStyle = 'rgba(0,0,0,.12)'; ctx.fillRect(-600, -150, 1200, 30); ctx.restore();
  P(); rr(-190, -80, 380, 70, 10); fs('#F6F2E8', 5); texto('ESTADIO NACIONAL', 0, -45, { size: 42, fonte: 'Anton', cor: '#1E3A7A', sombra: false });
  if (k > 0) { alfa(clamp(k), () => { for (let i = 0; i < 26; i++) { const a = Math.PI * (.05 + i * .035); const xx = Math.cos(a) * 560, yy = -70 + Math.sin(a) * 210; P(); ctx.moveTo(xx, yy); ctx.lineTo(xx, yy - 70); contorno(5, '#3A3A40'); } P(); ctx.ellipse(0, -100, 560, 210, 0, 0, Math.PI, false); contorno(4, '#3A3A40'); P(); ctx.ellipse(0, -130, 560, 210, 0, 0, Math.PI, false); contorno(3, '#3A3A40'); }); }
  ctx.restore();
}

// ---------- arquibancada vista de dentro (torcida; cinza = presos) ----------
function arquibancadaCL(t, y0, y1, k = 0, sem = 8) { // k 0: torcida colorida pulando; 1: presos cinza sentados
  const r = aleat(sem); cheio(k > .5 ? '#5A5C60' : '#7A7E86');
  for (let row = 0, y = y0; y < y1; y += 110, row++) {
    ctx.fillStyle = row % 2 ? (k > .5 ? '#6A6C70' : '#8A8E96') : (k > .5 ? '#55575B' : '#6E727A'); ctx.fillRect(-300, y + 52, W + 600, 26);
    for (let x = -60 + (row % 2) * 60; x < W + 80; x += 120) {
      const f = r() * 6, pula = k > .5 ? 0 : Math.max(0, Math.sin(t * 7 + f)) * 12, ci = Math.floor(r() * 4);
      const cor = k > .5 ? '#8A8C90' : ['#D52B1E', '#FFFFFF', '#3D7BD9', '#E8B23A'][ci];
      ctx.save(); ctx.translate(x, y - pula);
      P(); rr(-46, 18, 92, 60, [30, 30, 0, 0]); fs(cor, 5); P(); ell(0, -10, 38, 36); fs(k > .5 ? '#B8A898' : (r() > .5 ? PELE_CL[0] : PELE_CL[2]), 5);
      P(); ctx.moveTo(-38, -14); ctx.bezierCurveTo(-40, -62, 40, -62, 38, -14); ctx.quadraticCurveTo(0, -36, -38, -14); ctx.closePath(); fs(k > .5 ? '#4A4A4E' : '#2A1E18', 4);
      if (k <= .5 && ci < 2) { P(); ctx.moveTo(34, 20); ctx.lineTo(60, -80); contorno(8, cor === '#FFFFFF' ? '#D52B1E' : '#FFFFFF'); }
      ctx.restore();
    }
  }
}

// ---------- vestiário (armários, banco, camisas penduradas) ----------
function vestiario(t, luz = 1) {
  cheio('#4A5258'); ctx.fillStyle = '#3E454A'; for (let y = 0; y < 1300; y += 60) ctx.fillRect(-300, y, W + 600, 3);
  for (let i = 0; i < 8; i++) { const x = -40 + i * 150; P(); rr(x, 460, 136, 720, 6); fs('#6A7A80', 6); for (let j = 0; j < 4; j++) { P(); rr(x + 40, 500 + j * 14, 56, 6, 3); encher('#3A4448'); } P(); rr(x + 108, 780, 12, 44, 4); fs('#C8C8CC', 3); }
  for (const [x, n] of [[150, '9'], [600, '4'], [900, '11']]) { ctx.save(); ctx.translate(x, 420); P(); ctx.moveTo(-60, 0); ctx.lineTo(60, 0); contorno(5, '#2A2A2A'); P(); poly([[-80, 20], [-40, 0], [40, 0], [80, 20], [70, 70], [50, 60], [50, 200], [-50, 200], [-50, 60], [-70, 70]]); fs(luz > .5 ? '#D52B1E' : '#7A3A34', 5); texto(n, 0, 120, { size: 70, fonte: 'Anton', cor: '#fff', sombra: false }); ctx.restore(); }
  P(); ctx.rect(-300, 1180, W + 600, 700); fs('#6A6A64', 0); ctx.fillStyle = '#5E5E58'; for (let x = -300; x < W + 300; x += 90) ctx.fillRect(x, 1180, 4, 700);
  P(); rr(60, 1160, 960, 40, 8); fs('#8A6A44', 6); for (const x of [120, 940]) { P(); ctx.rect(x, 1200, 24, 120); fs('#6A6A70', 4); }
}
function cadeiraInterrog(x, yb, s) { ctx.save(); ctx.translate(x, yb); ctx.scale(s, s); P(); ctx.rect(-90, -200, 180, 24); fs('#6A6A70', 6); P(); ctx.rect(-80, -460, 22, 280); ctx.rect(58, -460, 22, 280); fs('#5A5A60', 5); P(); rr(-90, -470, 180, 120, 8); fs('#6A6A70', 6); for (const xx of [-80, 60]) { P(); ctx.rect(xx, -180, 20, 180); fs('#5A5A60', 5); } ctx.restore(); }
function sombraSoldado(x, y, s, a = .45) { alfa(a, () => { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); P(); ell(0, -700, 120, 130); ctx.rect(-40, -600, 80, 60); rr(-200, -560, 400, 520, 80); ctx.rect(-130, -60, 100, 560); ctx.rect(30, -60, 100, 560); ctx.moveTo(180, -460); ctx.lineTo(480, -900); ctx.lineTo(510, -880); ctx.lineTo(220, -420); encher('#0A0C10'); P(); ell(0, -760, 170, 70); encher('#0A0C10'); ctx.restore(); }); }

// ---------- calendário de um dia ----------
function folhinha(x, y, s, mes, dia, ano, rot = 0, virando = 0) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
  P(); rr(-200 + 12, -240 + 16, 400, 480, 22); encher('rgba(0,0,0,.35)'); P(); rr(-200, -240, 400, 480, 22); fs('#F6EEDC', 7);
  P(); rr(-200, -240, 400, 110, [22, 22, 0, 0]); fs('#D52B1E', 7); texto(mes, 0, -184, { size: 64, fonte: 'Anton', cor: '#fff', sombra: false, esp: 3 });
  for (const l of [-1, 1]) { P(); rr(l * 150 - 12, -272, 24, 50, 10); fs('#8A8A90', 5); }
  ctx.save(); ctx.scale(1, 1 - Math.sin(clamp(virando) * Math.PI) * .9); texto(String(dia), 0, 20, { size: 230, fonte: 'Anton', cor: ESCURO, sombra: false }); ctx.restore();
  texto(String(ano), 0, 176, { size: 60, fonte: 'Anton', cor: '#7A2A1E', sombra: false, esp: 4 });
  ctx.restore();
}

// ---------- caça Hawker Hunter de lado ----------
function caca(x, y, s, rot = 0, t = 0) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
  alfa(.5, () => { for (let i = 0; i < 5; i++) { P(); ell(-300 - i * 90, 8 + Math.sin(t * 20 + i) * 3, 60 + i * 20, 18 + i * 6); encher('#E8E8EC'); } });
  P(); poly([[-150, -10], [-210, -110], [-170, -110], [-90, -16]]); fs('#6E7670', 6);
  P(); ctx.moveTo(240, 0); ctx.quadraticCurveTo(200, -40, 100, -42); ctx.lineTo(-180, -30); ctx.lineTo(-220, -10); ctx.lineTo(-220, 20); ctx.lineTo(-160, 28); ctx.lineTo(120, 30); ctx.quadraticCurveTo(210, 24, 240, 0); ctx.closePath(); fs('#8A928A', 7);
  P(); ctx.moveTo(120, -40); ctx.quadraticCurveTo(80, -80, 30, -60); ctx.lineTo(20, -40); ctx.closePath(); fs('#9AC8E8', 5);
  P(); poly([[40, 10], [-120, 20], [-200, 70], [-150, 72], [-20, 30]]); fs('#6E7670', 6);
  P(); ell(140, 6, 26, 20); fs('#3A3E40', 4);
  P(); ell(-40, -6, 22, 22); fs('#0039A6', 3); estrela(-40, -6, 12, '#fff', 0);
  ctx.restore();
}

// ---------- palácio de La Moneda (dano 0..1: fumaça e fogo nas janelas) ----------
function laMoneda(x, yb, s, t, dano = 0) {
  ctx.save(); ctx.translate(x, yb); ctx.scale(s, s);
  P(); ctx.rect(-640, -30, 1280, 30); fs('#BDB39C', 6);
  P(); ctx.rect(-600, -420, 1200, 390); fs('#ECE2CC', 7);
  P(); ctx.rect(-620, -450, 1240, 36); fs('#DCD2BA', 6);
  for (let i = 0; i < 25; i++) { P(); rr(-600 + i * 50, -480, 30, 30, 4); fs('#E6DCC4', 3); }
  P(); ctx.rect(-610, -486, 1220, 10); fs('#D2C8AE', 4);
  P(); ctx.rect(-200, -440, 400, 410); fs('#F2EAD6', 6);
  for (const cx of [-150, -50, 50, 150]) { P(); rr(cx - 20, -430, 40, 400, 4); fs('#FBF6EA', 4); }
  P(); rr(-60, -230, 120, 200, [60, 60, 0, 0]); fs('#5A3A24', 5);
  for (let f = 0; f < 2; f++) for (let i = 0; i < 10; i++) { const wx = -560 + i * 100 + (i >= 4 ? 400 : 0); if (wx > 560) continue; const wy = -380 + f * 180; P(); rr(wx - 26, wy, 52, 110, 6); fs(dano > .3 && (i + f) % 3 === 0 ? '#2A1A12' : '#5A7A9A', 4); P(); ctx.rect(wx - 34, wy - 14, 68, 12); fs('#DCD2BA', 3); }
  ctx.restore();
  bandeiraCL(x - 20 * s, yb - 640 * s, 150 * s, 100 * s, t);
  if (dano > 0) {
    ctx.save(); ctx.translate(x, yb); ctx.scale(s, s);
    for (const [fx, fy] of [[-460, -330], [-160, -150], [260, -330], [460, -150]]) fogo(fx, fy, .9, t, clamp(dano * 1.2));
    ctx.restore();
    colunaFumaca(x - 300 * s, yb - 420 * s, t, 1.3 * s, '#2E2A2A'); colunaFumaca(x + 250 * s, yb - 430 * s, t + 1.7, 1.5 * s, '#3A3434');
  }
}

// ---------- rua de Santiago à noite (toque de recolher) ----------
function ruaNoite(t, yb = 1340) {
  ceuNoite(t, '#070B1E', '#1A2244', yb);
  for (let i = 0; i < 7; i++) { const x = -80 + i * 180, h = 520 + (i * 97 % 260); P(); ctx.rect(x, yb - h, 170, h); fs(['#2A2E3E', '#323648', '#262A3A'][i % 3], 5); for (let r = 0; r < Math.floor(h / 90); r++) for (let c = 0; c < 3; c++) { P(); ctx.rect(x + 22 + c * 48, yb - h + 30 + r * 90, 28, 44); encher((i * 7 + r * 3 + c) % 9 === 0 ? '#FFD27A' : '#151826'); } }
  P(); ctx.rect(-300, yb, W + 600, 700); fs('#2E2E34', 0); ctx.fillStyle = '#4A4A52'; ctx.fillRect(-300, yb, W + 600, 22);
  for (const x of [130, 950]) { P(); ctx.rect(x - 8, yb - 600, 16, 600); fs('#4A4A52', 4); P(); rr(x - 40, yb - 630, 80, 40, 10); fs('#5A5A62', 4); holofote(x, yb - 590, 0, 640, 200, .2); }
}
function caminhaoMilitar(x, yb, s, t, farol = 1) {
  ctx.save(); ctx.translate(x, yb); ctx.scale(s, s);
  if (farol > 0) holofote(300, -150, -1.45, 900, 260, .3 * farol);
  P(); rr(-400, -380, 520, 300, 30); fs('#5A6048', 7); ctx.strokeStyle = '#4A5038'; ctx.lineWidth = 5; for (let i = 1; i < 5; i++) { P(); ctx.moveTo(-400 + i * 104, -376); ctx.lineTo(-400 + i * 104, -84); ctx.stroke(); }
  P(); ctx.moveTo(130, -80); ctx.lineTo(130, -300); ctx.lineTo(260, -300); ctx.lineTo(330, -190); ctx.lineTo(330, -80); ctx.closePath(); fs('#5E6450', 7); P(); poly([[150, -280], [250, -280], [300, -200], [150, -200]]); fs('#9AB0C0', 5);
  P(); ctx.rect(-420, -100, 760, 40); fs('#3A3E30', 6);
  for (const l of [-280, -140, 220]) { P(); ell(l, -50, 56, 56); fs('#161618', 6); P(); ell(l, -50, 22, 22); fs('#6A6A70', 4); }
  P(); ell(326, -150, 14, 18); fs('#FFF3B0', 4);
  ctx.restore();
}

// ---------- cartazes de partido (proibidos) ----------
function cartazPartido(x, y, s, cor, txt, rot = 0, rasgo = 0) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
  P(); rr(-150 + 8, -200 + 10, 300, 400, 8); encher('rgba(0,0,0,.3)'); P(); rr(-150, -200, 300, 400, 8); fs('#F4EEDC', 6);
  P(); rr(-130, -180, 260, 200, 6); fs(cor, 4); texto(txt, 0, 100, { size: 58, fonte: 'Anton', cor: cor, sombra: false });
  linhas(-110, 150, 1, 220, 40, '#B9B0A0');
  if (rasgo > 0) { P(); poly([[-150, -200 + 400 * (1 - rasgo)], [150, -200 + 380 * (1 - rasgo)], [150, 200], [-150, 200]]); fs('#B8AE98', 4); }
  ctx.restore();
}

// ---------- Víctor Jara: violão ----------
function violao(x, y, s, rot = 0) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
  P(); ctx.rect(-14, -330, 28, 260); fs('#5A3A22', 5); P(); rr(-22, -400, 44, 80, 8); fs('#3A2416', 5);
  for (const yy of [-380, -360, -340]) { P(); ell(-30, yy, 8, 6); ell(30, yy, 8, 6); encher('#C8C8CC'); }
  P(); ell(0, -30, 92, 84); ell(0, 90, 120, 110); fs('#C8844A', 6); P(); ell(0, 20, 36, 36); fs('#2A1A10', 4);
  P(); ell(0, 160, 50, 12); fs('#5A3A22', 4); ctx.strokeStyle = '#EEE'; ctx.lineWidth = 2; for (let i = -2; i <= 3; i++) { P(); ctx.moveTo(i * 5, -380); ctx.lineTo(i * 5, 160); ctx.stroke(); }
  ctx.restore();
}

// ---------- Estádio Chile (ginásio coberto) com placa que troca de nome ----------
function estadioChile(x, yb, s, t, kNome = 0, noite = 0) {
  ctx.save(); ctx.translate(x, yb); ctx.scale(s, s);
  P(); ctx.rect(-560, -30, 1120, 30); fs('#A8A090', 6);
  P(); ctx.moveTo(-520, -30); ctx.lineTo(-520, -520); ctx.quadraticCurveTo(0, -720, 520, -520); ctx.lineTo(520, -30); ctx.closePath(); fs(noite ? '#7A7468' : '#D8CCB4', 7);
  P(); ctx.moveTo(-540, -520); ctx.quadraticCurveTo(0, -740, 540, -520); contorno(16, noite ? '#5A564E' : '#A89C84');
  for (let i = 0; i < 9; i++) { P(); rr(-460 + i * 115, -400, 60, 180, 6); fs(noite ? '#2A2A30' : '#6A8AA8', 4); }
  P(); rr(-110, -200, 220, 170, 6); fs('#4A3A2E', 5);
  const vira = Math.abs(Math.cos(clamp(kNome) * Math.PI)), novo = kNome >= .5;
  ctx.save(); ctx.translate(0, -580); ctx.scale(1, Math.max(.04, vira)); P(); rr(-330, -54, 660, 108, 12); fs(novo ? '#F8EBD0' : '#F4F0E6', 6);
  texto(novo ? 'ESTADIO VÍCTOR JARA' : 'ESTADIO CHILE', 0, 2, { size: novo ? 58 : 66, fonte: 'Anton', cor: novo ? '#B8202C' : '#1E3A7A', sombra: false }); ctx.restore();
  ctx.restore();
}

// ---------- futebol ----------
function bola(x, y, s, rot = 0) { ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s); P(); ell(0, 0, 40, 40); fs('#F8F8F4', 5); P(); poly([[0, -14], [13, -4], [8, 12], [-8, 12], [-13, -4]]); encher('#222'); for (let i = 0; i < 5; i++) { const a = -Math.PI / 2 + i * Math.PI * 2 / 5; P(); ell(Math.cos(a) * 32, Math.sin(a) * 32, 9, 9); encher('#222'); } ctx.restore(); }
function golRede(x, yb, s, t, bate = 0) { // gol de frente; bate: rede estufa
  ctx.save(); ctx.translate(x, yb); ctx.scale(s, s);
  const st = Math.sin(clamp(bate) * Math.PI) * 30;
  ctx.save(); P(); ctx.rect(-370, -250, 740, 250); ctx.clip(); ctx.strokeStyle = 'rgba(255,255,255,.55)'; ctx.lineWidth = 3;
  for (let i = -370; i <= 370; i += 30) { P(); ctx.moveTo(i, -250); ctx.quadraticCurveTo(i * (1 - st / 400), -120 - st, i, 0); ctx.stroke(); }
  for (let j = -250; j <= 0; j += 30) { P(); ctx.moveTo(-370, j); ctx.quadraticCurveTo(0, j - st * .7, 370, j); ctx.stroke(); } ctx.restore();
  P(); ctx.rect(-386, -266, 16, 266); ctx.rect(370, -266, 16, 266); ctx.rect(-386, -270, 772, 18); fs('#FFFFFF', 5);
  ctx.restore();
}
function placar(x, y, s, l1, l2, g1, g2, t) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  P(); rr(-440 + 12, -170 + 14, 880, 340, 20); encher('rgba(0,0,0,.4)'); P(); rr(-440, -170, 880, 340, 20); fs('#1A1A1E', 8); P(); rr(-420, -150, 840, 300, 12); contorno(4, OURO);
  texto(l1, -220, -80, { size: 66, fonte: 'Anton', cor: '#FFFFFF', sombra: false }); texto(l2, 220, -80, { size: 66, fonte: 'Anton', cor: '#FFFFFF', sombra: false });
  for (const [g, xx] of [[g1, -220], [g2, 220]]) { P(); rr(xx - 90, -20, 180, 140, 10); fs('#2A2A30', 4); texto(String(g), xx, 54, { size: 120, fonte: 'Anton', cor: '#FFD24A', sombra: false }); }
  texto('×', 0, 50, { size: 90, fonte: 'Anton', cor: '#fff', sombra: false });
  ctx.restore();
}
function campoLateral(y0, t) { // gramado em perspectiva, linha do meio
  ctx.fillStyle = '#4E8A42'; ctx.fillRect(-400, y0, W + 800, H); ctx.fillStyle = '#5A9A4C'; for (let i = 0; i < 12; i++) { const y = y0 + i * i * 9; ctx.fillRect(-400, y, W + 800, (i + 1) * 9); i++; }
  P(); ctx.moveTo(-400, y0 + 40); ctx.lineTo(W + 400, y0 + 40); contorno(6, 'rgba(255,255,255,.8)');
}

// ---------- relatórios oficiais ----------
function informe(x, y, s, rot, titulo, ano, cor) {
  papel(x, y, 420 * s, 560 * s, rot, () => { ctx.scale(s, s); P(); rr(-210, -280, 420, 150, [10, 10, 0, 0]); fs(cor, 0); texto('INFORME', 0, -238, { size: 40, fonte: 'Anton', cor: '#fff', sombra: false, esp: 4 }); texto(titulo, 0, -176, { size: 64, fonte: 'Anton', cor: '#fff', sombra: false });
    linhas(-160, -70, 6, 320, 42); texto(ano, 0, 220, { size: 52, fonte: 'Anton', cor: cor, sombra: false }); selo(130, 200, 36); }, '#F4EEDC');
}
// mural de fotos dos desaparecidos (k: quantas já apareceram 0..1)
function muralFotos(t, k, cols = 6, rows = 6, y0 = 420, sem = 3) {
  const r = aleat(sem), peles = PELE_CL;
  for (let i = 0; i < cols * rows; i++) { const c = i % cols, rw = Math.floor(i / cols), ap = clamp(k * cols * rows - i); if (ap <= 0) continue;
    const x = 120 + c * 168, y = y0 + rw * 196, rot = (r() - .5) * .12;
    escalaEm(x, y, eBack(ap), () => { ctx.save(); ctx.translate(x, y); ctx.rotate(rot); P(); rr(-70 + 6, -86 + 8, 140, 172, 6); encher('rgba(0,0,0,.35)'); P(); rr(-70, -86, 140, 172, 6); fs('#ECE6D8', 4); P(); rr(-58, -74, 116, 120, 4); fs('#9A9A96', 0);
      ctx.save(); P(); rr(-58, -74, 116, 120, 4); ctx.clip(); cabecinha(0, -6, .8, '#C8C0B4', (i + sem) % 3 === 0, 0); ctx.restore(); P(); ctx.moveTo(-50, 64); ctx.lineTo(50, 64); contorno(4, '#8A8478'); ctx.restore(); });
  }
}

// ---------- plebiscito ----------
function cedula(x, y, s, rot, kMarca = 0) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
  P(); rr(-330 + 12, -430 + 14, 660, 860, 10); encher('rgba(0,0,0,.35)'); P(); rr(-330, -430, 660, 860, 10); fs('#F6F2E6', 7);
  texto('PLEBISCITO', 0, -360, { size: 64, fonte: 'Anton', cor: ESCURO, sombra: false }); texto('5 DE OCTUBRE 1988', 0, -294, { size: 36, fonte: 'Oswald', cor: '#5A5448', sombra: false });
  for (const [txt, yy] of [['SÍ', -100], ['NO', 170]]) { texto(txt, -120, yy, { size: 130, fonte: 'Anton', cor: ESCURO, sombra: false }); P(); rr(40, yy - 70, 220, 140, 8); fs('#FFFFFF', 6); }
  if (kMarca > 0) { P(); ctx.moveTo(60, 170); ctx.lineTo(60 + 180 * eOut(clamp(kMarca)), 166); contorno(16, '#1A1A2A'); }
  ctx.restore();
}
function lapis(x, y, s, rot) { ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s); P(); rr(-20, -360, 40, 330, 4); fs('#E8B23A', 5); P(); poly([[-20, -30], [20, -30], [0, 30]]); fs('#F2D8B0', 4); P(); poly([[-6, 10], [6, 10], [0, 30]]); encher('#222'); P(); rr(-20, -400, 40, 50, 6); fs('#E88A9A', 4); ctx.restore(); }
function arcoIris(x, y, r, k, lw = 46) { const cores = ['#E8342A', '#F28A2A', '#F2D23A', '#4AAA4A', '#3A7AD8', '#7A4AB8']; ctx.lineCap = 'butt'; cores.forEach((c, i) => { const a = clamp(k * 1.3 - i * .06); if (a <= 0) return; P(); ctx.arc(x, y, r - i * lw, Math.PI, Math.PI + Math.PI * eOut(a)); contorno(lw, c); }); }
function faixaCL(x, y, s, rot) { ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s); for (const [c, i] of [['#0039A6', 0], ['#FFFFFF', 1], ['#D52B1E', 2]]) { P(); ctx.rect(-75 + i * 50, -300, 50, 600); fs(c, 0); } P(); rr(-75, -300, 150, 600, 8); contorno(5); P(); ell(0, 220, 54, 54); fs(OURO, 5); estrela(0, 220, 30, '#fff', 0); ctx.restore(); }

// ---------- Estádio Nacional hoje: cadeiras coloridas e o pedaço de madeira vazio (Escotilla 8) ----------
function arquibancadaHoje(t, y0, y1, kZoom = 0) {
  cheio('#5A5E66');
  const cores = ['#C8282A', '#2E5A9A', '#E8B23A'];
  for (let row = 0, y = y0; y < y1; y += 70, row++) {
    ctx.fillStyle = '#6E727A'; ctx.fillRect(-400, y + 40, W + 800, 26);
    for (let x = -360 + (row % 2) * 28; x < W + 380; x += 56) {
      const madeira = x > 260 && x < 820;
      if (madeira) { P(); rr(x - 26, y + 6, 54, 30, 3); fs('#9A7A54', 3); }
      else { P(); rr(x - 22, y, 44, 40, [10, 10, 4, 4]); fs(cores[(Math.floor((x + 400) / 330)) % 3], 3); }
    }
  }
  P(); ctx.rect(250, y0 - 30, 580, y1 - y0 + 60); contorno(8, '#3A3A40');
  ctx.strokeStyle = 'rgba(40,40,46,.85)'; ctx.lineWidth = 3; for (let x = 250; x <= 830; x += 26) { P(); ctx.moveTo(x, y0 - 30); ctx.lineTo(x, y0 + 90); ctx.stroke(); }
}
function placaMemoria(x, y, s, k) { // placa com a frase, em espanhol (como está no estádio)
  if (k <= 0) return; escalaEm(x, y, eBack(clamp(k)) * s, () => {
    P(); rr(x - 430 + 10, y - 150 + 12, 860, 300, 14); encher('rgba(0,0,0,.4)'); P(); rr(x - 430, y - 150, 860, 300, 14); fs('#1A1A1E', 0); P(); rr(x - 420, y - 140, 840, 280, 10); contorno(4, '#F4F0E6');
    texto('UN PUEBLO SIN MEMORIA', x, y - 50, { size: 70, fonte: 'Anton', cor: '#F4F0E6', sombra: false });
    texto('ES UN PUEBLO SIN FUTURO', x, y + 50, { size: 70, fonte: 'Anton', cor: '#F4F0E6', sombra: false });
  });
}

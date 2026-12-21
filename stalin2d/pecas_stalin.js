'use strict';
// Stálin 2D (vilaoxheroi, 22/12): peças de cena e ajudantes de filmagem. Tudo desenhado em código (traço marrom, cor chapada).
// Os ajudantes gerais (ceuG, chao, cheio, raiosG, bokeh, cabecas, carrossel, achar, noite) vêm do molde do Pinochet.

// ---------- ajudantes de filmagem (do molde) ----------
function ceuG(c1, c2, y0 = -300, y1 = 1400) { const g = ctx.createLinearGradient(0, y0, 0, y1); g.addColorStop(0, c1); g.addColorStop(1, c2); ctx.fillStyle = g; ctx.fillRect(-800, -800, W + 1600, H + 1600); }
function chao(y0, c) { ctx.fillStyle = c; ctx.fillRect(-800, y0, W + 1600, H + 1000); ctx.fillStyle = tom(c, .82); ctx.fillRect(-800, y0, W + 1600, 12); }
function cheio(c) { ctx.fillStyle = c; ctx.fillRect(-800, -800, W + 1600, H + 1600); }
function raiosG(cx, cy, rot, n, c1, c2) { cheio(c1); ctx.fillStyle = c2; for (let i = 0; i < n; i++) { const a = rot + i * Math.PI * 2 / n, b = a + Math.PI / n; P(); ctx.moveTo(cx, cy); ctx.lineTo(cx + Math.cos(a) * 3500, cy + Math.sin(a) * 3500); ctx.lineTo(cx + Math.cos(b) * 3500, cy + Math.sin(b) * 3500); ctx.closePath(); ctx.fill(); } }
function bokeh(t, n, sem, cores, a = .45, y0 = 250, y1 = 1700, r0 = 40, r1 = 120) {
  const r = aleat(sem); for (let i = 0; i < n; i++) { const x = -150 + r() * 1380, y = y0 + r() * (y1 - y0), rad = r0 + r() * (r1 - r0), f = r() * 6, cor = cores[i % cores.length];
    ctx.save(); ctx.globalAlpha = a * (.55 + .45 * Math.sin(t * 1.3 + f)); P(); ell(x + Math.sin(t * .6 + f) * 30, y + Math.cos(t * .5 + f) * 24, rad, rad); encher(cor); ctx.restore(); }
}
// fileira de cabeças vistas de trás (frente, desfocada)
function cabecas(y, n, sem, s, t, povo = POVO) {
  const r = aleat(sem); for (let i = 0; i < n; i++) { const x = -120 + i * (1320 / (n - 1)) + (r() - .5) * 60, yy = y + r() * 50, pp = povo[i % povo.length], f = r() * 6;
    ctx.save(); ctx.translate(x, yy + Math.sin(t * 2 + f) * 6); ctx.scale(s, s);
    P(); ctx.moveTo(-200, 400); ctx.bezierCurveTo(-190, 40, -110, 0, 0, 0); ctx.bezierCurveTo(110, 0, 190, 40, 200, 400); ctx.closePath(); fs((pp.roupa || {}).cor || '#556', 8);
    P(); ell(0, -110, 92, 100); fs(pp.cabelo === 'lenco' ? (pp.corCabelo || '#B8322A') : '#2A2018', 8); ctx.restore(); }
}
// roleta em carrossel (6 cartas num anel); trava seca no 'para' com a carta 0 (STÁLIN) na frente
function carrossel(t, para, cy = 900, R = 360) {
  const sp = seg(t, 0, para), up = .6 * (1 - (1 - sp) * (1 - sp)) + .4 * sp;
  const N = 6, giro = (1 - up) * Math.PI * 2 * 2.2, cs = [];
  for (let i = 0; i < N; i++) { const a = i * Math.PI * 2 / N + giro; cs.push({ i, z: Math.cos(a), x: 540 + Math.sin(a) * R }); }
  cs.sort((a, b) => a.z - b.z);
  for (const c of cs) { const d = (c.z + 1) / 2, sc = .58 + .5 * d, y = cy - (1 - d) * 90, fim = c.i === 0 && t > para ? .6 + .4 * Math.sin((t - para) * 14) : 0;
    escalaEm(c.x, y, sc, () => { cartaDitador(c.x, y, DITADORES[c.i], fim, t); if (d < .98) alfa((1 - d) * .65, () => { P(); rr(c.x - 125, y - 186, 250, 372, 26); encher('#1A0604'); }); }); }
}
// índice da palavra na fala n (pelo texto, sem acento); k = qual ocorrência
function achar(n, txt, k = 0) { const nr = s => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[.,?!;:]/g, ''); const ws = frase(n).palavras; for (let i = 0, c = 0; i < ws.length; i++) if (nr(ws[i].w) === nr(txt)) { if (c === k) return i; c++; } throw new Error('palavra não achada: ' + n + ' ' + txt); }
const PW = (n, txt, k = 0) => [n, achar(n, txt, k)];             // para "de:" dos planos
function wt(pl, n, txt, k = 0) { return pl.w(n, achar(n, txt, k)); } // tempo da palavra dentro do plano
function noite(a = .45, y0 = -800, y1 = H + 800) { alfa(a, () => { ctx.fillStyle = '#0B1028'; ctx.fillRect(-900, y0, W + 1800, y1 - y0); }); }
function interrogacao(x, y, t, t0, s = 1) { if (t < t0) return; escalaEm(x, y, pulo(t, t0, .3) * s, () => texto('?', x, y, { size: 240, fonte: 'Anton', cor: LARANJA, contorno: 18 })); }

// ---------- cenários soviéticos ----------
// papel de parede com listras e florzinhas (apartamento comunal)
function paredePapel(c = '#C9B88E', y0 = -900, y1 = H + 900) {
  ctx.fillStyle = c; ctx.fillRect(-900, y0, W + 1800, y1 - y0);
  for (let x = -900, i = 0; x < W + 900; x += 90, i++) { ctx.fillStyle = tom(c, i % 2 ? .94 : 1.02); ctx.fillRect(x, y0, 45, y1 - y0); }
  ctx.fillStyle = tom(c, .82); for (let x = -880; x < W + 900; x += 90) for (let y = y0 + 40; y < y1; y += 120) { P(); ell(x + 22 + ((y / 120) % 2) * 45, y, 7, 7); ctx.fill(); }
}
function rodape(y, c = '#5A3A26') { ctx.fillStyle = c; ctx.fillRect(-900, y - 40, W + 1800, 40); ctx.fillStyle = tom(c, .75); ctx.fillRect(-900, y - 44, W + 1800, 6); }
// retrato do Stálin na parede, com prego e sombra; olhar segue (olhar [-1..1, ...])
function retratoParede(x, y, s, t, o = {}) {
  ctx.save(); ctx.globalAlpha *= .3; P(); rr(x - 130 * s + 10 * s, y - 160 * s + 14 * s, 260 * s, 320 * s, 10 * s); encher('#000'); ctx.restore();
  P(); ctx.moveTo(x - 60 * s, y - 160 * s); ctx.lineTo(x, y - 230 * s); ctx.lineTo(x + 60 * s, y - 160 * s); contorno(4 * s, '#3A2A1E'); P(); ell(x, y - 232 * s, 7 * s, 7 * s); encher('#3A2A1E');
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  P(); rr(-130, -160, 260, 320, 10); fs('#C9962E', 7); P(); rr(-112, -142, 224, 284, 6); fs(o.fundo || '#B8322A', 6);
  ctx.save(); P(); rr(-112, -142, 224, 284, 6); ctx.clip(); brilho(0, -60, 200, 'rgba(255,220,180,1)', .25);
  pessoa({ ...STALIN, expr: o.expr || 'neutro', x: 0, y: 330, s: .6, t, semSombra: true, semFumaca: true, semPiscar: true, olhar: o.olhar || [0, 0], olhosVermelhos: o.olhos || 0 }); ctx.restore();
  ctx.restore();
}
// prédio comunal em corte (casa de bonecas): 2 andares x 2 cômodos, uma família por cômodo; k = quantos acendem
function predioCorte(t, k, retratos = 0) {
  const X0 = 110, Y0 = 520, LW = 430, LH = 380;
  P(); poly([[X0 - 40, Y0], [540, Y0 - 230], [X0 + 2 * LW + 40, Y0]]); fs('#8A4A36', 8);
  P(); ctx.rect(X0 - 20, Y0, 2 * LW + 40, 2 * LH + 60); fs('#B8AE98', 8);
  const FAM = [[VIZINHO_SU, VIZINHA_SU], [POVO_SU[0], POVO_SU[1]], [POVO_SU[2], POVO_SU[3]], [VOCE_SU]];
  const cores = ['#C9B88E', '#A8B8A0', '#C8A8A0', '#B8B0C8'];
  for (let i = 0; i < 4; i++) {
    const cx = X0 + (i % 2) * LW, cy = Y0 + 20 + Math.floor(i / 2) * LH, ac = clamp(k * 4 - i);
    P(); ctx.rect(cx, cy, LW, LH - 20); fs(tom(cores[i], .45 + .55 * ac), 6);
    ctx.save(); P(); ctx.rect(cx, cy, LW, LH - 20); ctx.clip();
    if (ac > 0) brilho(cx + LW / 2, cy + 60, 260, 'rgba(255,220,140,1)', .35 * ac);
    ctx.fillStyle = '#6A4A34'; ctx.fillRect(cx, cy + LH - 50, LW, 30);
    if (retratos > 0) { const kr = pulo(retratos, i * .12, .3); if (kr > 0) escalaEm(cx + LW / 2, cy + 110, kr, () => retratoParede(cx + LW / 2, cy + 110, .38, t)); }
    const fam = FAM[i]; fam.forEach((pp, j) => { const px = cx + LW / 2 + (fam.length === 1 ? 0 : (j ? 95 : -95)); alfa(.4 + .6 * ac, () => pessoa({ ...pp, x: px, y: cy + LH - 44, s: .42, t, fase: i * 2 + j, expr: i === 3 ? 'triste' : 'neutro', semSombra: true })); });
    ctx.restore();
    P(); ctx.rect(cx, cy, LW, LH - 20); contorno(7);
  }
  if (k > 0) { const kv = seg(k, .75, 1); if (kv > 0) alfa(kv, () => { P(); rr(X0 + LW + 20, Y0 + LH + 30, LW - 40, LH - 80, 16); contorno(10 * kv, LARANJA); }); }
}
// cômodo do apartamento por dentro (parede, piso, janela com neve)
function comodo(t, o = {}) {
  paredePapel(o.parede || '#C9B88E'); pisoMadeira(o.piso || '#7A5236', 1300); rodape(1300);
  if (o.janela !== false) janelaNeve(o.jx || 820, o.jy || 640, 260, 320, t);
}
// fábrica por fora, à noite, com chaminés e faixa
function fabrica(x, yb, s, t, luz = 1) {
  ctx.save(); ctx.translate(x, yb); ctx.scale(s, s);
  for (const [cx, h] of [[-300, 760], [-120, 900], [330, 700]]) { P(); rr(cx - 46, -h, 92, h, 6); fs('#7A4A3A', 7); for (let y = -h + 60; y < -80; y += 90) { ctx.fillStyle = '#6A3E30'; ctx.fillRect(cx - 44, y, 88, 8); } P(); rr(cx - 56, -h - 30, 112, 40, 6); fs('#5A3428', 7); }
  P(); ctx.rect(-480, -460, 960, 460); fs('#8E8A80', 8);
  for (let i = 0; i < 4; i++) { P(); poly([[-480 + i * 240, -460], [-480 + i * 240 + 120, -580], [-480 + (i + 1) * 240, -460]]); fs('#7E7A70', 7); }
  for (let r = 0; r < 2; r++) for (let c = 0; c < 6; c++) { P(); rr(-430 + c * 150, -400 + r * 160, 100, 110, 6); fs(luz > .5 ? '#F2D58A' : '#4A525C', 5); if (luz > .5) brilho(-380 + c * 150, -345 + r * 160, 90, 'rgba(255,210,120,1)', .25 * luz); }
  P(); rr(-110, -170, 220, 170, 6); fs('#5A3A26', 7);
  P(); rr(-360, -540, 720, 70, 8); fs('#C2302A', 6); texto('FÁBRICA Nº 7', 0, -504, { size: 52, fonte: 'Anton', cor: '#F4E2A0', esp: 6, sombra: false });
  ctx.restore();
}
// salão da fábrica: palco, faixas vermelhas e o retrato gigante
function salao(t, o = {}) {
  cheio('#6A2A22'); for (let x = -900, i = 0; x < W + 900; x += 120, i++) { ctx.fillStyle = i % 2 ? '#7A3028' : '#6A2A22'; ctx.fillRect(x, -900, 60, H + 1800); }
  pisoMadeira('#5A3A26', 1180);
  P(); ctx.rect(-900, 1060, W + 1800, 130); fs('#7A4E30', 7);
  for (const l of [-1, 1]) { ctx.save(); ctx.translate(540 + l * 470, 160); P(); rr(-70, 0, 140, 820, 8); fs('#C2302A', 6); estrela(0, 120, 46, OURO, 5); ctx.restore(); }
  retratoParede(540, 560, o.s || 1.55, t, { expr: 'neutro', olhos: o.olhos || 0 });
  P(); rr(140, 930, 800, 100, 12); fs('#C2302A', 6); texto(o.faixa || 'GLÓRIA AO CAMARADA STÁLIN', 540, 980, { size: 52, fonte: 'Anton', cor: '#F4E2A0', esp: 3, sombra: false });
}
// fileira de público visto de frente (de pé ou sentado); palmas: 0/1; sentaK: 0 em pé, 1 sentado
function plateia(y, s, n, sem, t, o = {}) {
  const r = aleat(sem); for (let i = 0; i < n; i++) {
    const x = (i + .5) * (W + 200) / n - 100 + (r() - .5) * 40, f = r() * 6, pp = (o.povo || POVO)[(i + sem) % (o.povo || POVO).length];
    const sk = typeof o.senta === 'function' ? o.senta(i) : (o.senta || 0), dy = sk * 170 * s;
    const pal = typeof o.palmas === 'function' ? o.palmas(i) : (o.palmas ?? 1);
    pessoa({ ...pp, x, y: y + r() * 20 + dy, s, t, fase: f, expr: typeof o.expr === 'function' ? o.expr(i) : (o.expr || 'sorriso'), olhar: o.olhar ? o.olhar(i, f) : [0, 0], semPernas: true, semSombra: true,
      bracoE: pal > .5 ? (tt => 1.0 + Math.abs(Math.sin(tt * 9 + f)) * .5) : .15, bracoD: pal > .5 ? (tt => 1.0 + Math.abs(Math.sin(tt * 9 + f)) * .5) : .15 });
    if (o.suor) gota(x + 90 * s, y + dy - 520 * s, t, f);
  }
}
// duas mãos batendo palmas, bem grandes (detalhe); ardor 0..1 deixa vermelho
function maosPalmas(x, y, s, t, ardor = 0, vel = 9) {
  const k = Math.abs(Math.sin(t * vel)), ab = 40 + k * 170, pele = ardor > 0 ? mistura('#F2CDA8', '#E8604A', ardor) : '#F2CDA8';
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  for (const l of [-1, 1]) {
    ctx.save(); ctx.translate(l * ab, 0); ctx.rotate(l * (.18 + k * .15));
    P(); rr(-70, 120, 140, 420, 50); fs('#6A5A44', 8); P(); rr(-78, 110, 156, 50, 18); fs('#5A4A36', 6);
    P(); rr(-80, -150, 160, 280, 70); fs(pele, 8);
    for (let i = 0; i < 4; i++) { P(); rr(-74 + i * 38, -250, 34, 140, 17); fs(pele, 6); }
    P(); ctx.ellipse(l * -88, 0, 30, 70, l * -.5, 0, Math.PI * 2); fs(pele, 6);
    ctx.restore();
  }
  if (k < .2) { for (let i = 0; i < 6; i++) { const a = -Math.PI / 2 + (i - 2.5) * .45; P(); ctx.moveTo(Math.cos(a) * 140, -60 + Math.sin(a) * 140); ctx.lineTo(Math.cos(a) * 210, -60 + Math.sin(a) * 210); contorno(10, '#FFF2C0'); } }
  ctx.restore();
}
function mistura(a, b, k) { const A = parseInt(a.slice(1), 16), B = parseInt(b.slice(1), 16), c = [16, 8, 0].map(s2 => Math.round(lerp(A >> s2 & 255, B >> s2 & 255, clamp(k)))); return '#' + c.map(v => v.toString(16).padStart(2, '0')).join(''); }
// foto em grupo; k 0..1 = o rosto do diretor é recortado (buraco no papel); tesoura passa antes
function fotoGrupo(x, y, s, t, k = 0, o = {}) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); if (o.rot) ctx.rotate(o.rot);
  P(); rr(-430, -340, 880, 700, 12); encher('rgba(0,0,0,.4)'); P(); rr(-440, -360, 880, 700, 12); fs('#F3EAD6', 7);
  ctx.save(); P(); ctx.rect(-400, -320, 800, 560); ctx.clip(); ctx.filter = 'grayscale(1) sepia(.55)';
  ctx.fillStyle = '#B8B4A8'; ctx.fillRect(-400, -320, 800, 560); ctx.fillStyle = '#8E8A80'; ctx.fillRect(-400, 120, 800, 140);
  pessoa({ ...POVO_SU[0], x: -260, y: 300, s: .58, t: 0, expr: 'sorriso', semSombra: true, semPiscar: true });
  pessoa({ ...DIRETOR_SU, x: 0, y: 300, s: .62, t: 0, expr: 'sorriso', semSombra: true, semPiscar: true });
  pessoa({ ...POVO_SU[3], x: 255, y: 300, s: .58, t: 0, expr: 'sorriso', semSombra: true, semPiscar: true });
  ctx.filter = 'none';
  if (k > 0) { // o buraco recortado no rosto do diretor
    ctx.save(); P(); ctx.rect(-400, -320, 800, 560); ctx.clip(); P(); const r0 = 96 * clamp(k * 1.4);
    for (let i = 0; i <= 24; i++) { const a = i / 24 * Math.PI * 2, rr2 = r0 * (1 + (i % 2 ? .1 : -.06)); ctx.lineTo(Math.cos(a) * rr2, 300 - 440 * .62 + Math.sin(a) * rr2 * 1.1); } ctx.closePath(); fs(o.furo || '#1A1410', 5); ctx.restore();
  }
  ctx.restore();
  texto(o.legenda || 'FÁBRICA Nº 7 • 1936', 0, 290, { size: 40, cor: '#5A4A3A', sombra: false });
  if (k > 0 && k < 1) { const a = k * Math.PI * 2; tesoura(Math.cos(a) * 120, 300 - 272 + Math.sin(a) * 130, .9, t); }
  ctx.restore();
}
// mural com fotos, todas com o rosto do diretor arrancado (k = quantas já furadas)
function muralFotos2(t, k) {
  cheio('#5A4A3A'); ctx.fillStyle = '#4A3C30'; for (let y = -800; y < H + 800; y += 70) ctx.fillRect(-900, y, W + 1800, 4);
  const pos = [[-210, 560, -.06], [300, 520, .05], [900, 600, -.04], [60, 1000, .04], [620, 1040, -.05], [1180, 980, .06], [-260, 1430, .05], [330, 1460, -.03], [920, 1430, .04]];
  pos.forEach(([x, y, r], i) => fotoGrupo(x, y, .62, t, clamp(k * 9 - i) >= 1 ? 1 : 0, { rot: r, legenda: ['1934', '1935', '1936', 'MAIO • 1936', 'FÁBRICA Nº 7', 'DESFILE', '1933', 'PRÊMIO', '1932'][i] }));
}
// botas subindo degraus (detalhe, de lado)
function escadaBotas(t, t0, n = 2) {
  cheio('#3A3E48'); ctx.fillStyle = '#2A2E38'; for (let i = 0; i < 9; i++) { const x = -300 + i * 200, y = 1500 - i * 130; ctx.fillStyle = '#4A4E58'; ctx.fillRect(x, y, 1600, 130); ctx.fillStyle = '#5A5E68'; ctx.fillRect(x, y, 1600, 20); ctx.fillStyle = '#2A2E38'; ctx.fillRect(x, y + 120, 1600, 10); }
  const passo = Math.max(0, t - t0) * 2.8;
  for (let b = 0; b < n; b++) for (const pe of [0, 1]) {
    const fase = passo + pe * .5 + b * .23, deg = Math.floor(fase), u = fase - deg, sobe = Math.sin(clamp(u * 2) * Math.PI) * 70, avanca = eInOut(clamp(u * 2));
    const i = deg + pe, x = -100 + (i + avanca) * 200 + b * 160 - 400, y = 1500 - (i + avanca) * 130 - sobe + b * 30 - 260;
    ctx.save(); ctx.translate(x, y); P(); rr(-50, -360, 100, 300, 14); fs('#2E3240', 7); P(); rr(-64, -80, 140, 90, 20); fs('#1A1A1E', 7); P(); rr(-70, 0, 170, 34, 12); fs('#111', 6); P(); ctx.moveTo(-40, -60); ctx.lineTo(60, -60); contorno(4, '#3A3A40'); ctx.restore();
  }
}
// corredor do apartamento: portas numeradas; bate: 0..1 (porta do vizinho), abre: 0..1
function corredor(t, o = {}) {
  paredePapel('#A89A7A'); pisoMadeira('#5A3E2A', 1320); rodape(1320, '#3A2A1E');
  for (const [x, num, alvo] of [[200, '12', false], [760, '13', true]]) {
    const ab = alvo ? (o.abre || 0) : 0, bt = alvo ? (o.bate || 0) : 0, tr = bt > 0 ? Math.sin(bt * 40) * 5 * (1 - bt) : 0;
    P(); rr(x - 170, 520, 340, 800, 6); fs('#3A2418', 8);
    if (ab > 0) { P(); ctx.rect(x - 150, 540, 300, 780); fs('#1A120C', 0); }
    ctx.save(); ctx.translate(x - 150 + tr, 540); ctx.scale(1 - ab * .8, 1); P(); ctx.rect(0, 0, 300, 780); fs('#7A4E30', 7); P(); rr(30, 40, 240, 300, 8); contorno(5, '#5A3A22'); P(); rr(30, 400, 240, 330, 8); contorno(5, '#5A3A22'); P(); ell(260, 420, 16, 16); fs(OURO, 5); ctx.restore();
    P(); rr(x - 50, 450, 100, 56, 8); fs('#D8C9A0', 5); texto(num, x, 479, { size: 40, fonte: 'Anton', cor: '#3A2A1E', sombra: false });
  }
  lampada(480, 330, t, o.luz ?? 1);
}
// teto do quarto com a luz dos faróis varrendo (k 0..1 passa da esquerda para a direita)
function tetoFarois(t, k) {
  cheio('#1A2034'); ctx.fillStyle = '#222A42'; for (let x = -900; x < W + 900; x += 160) ctx.fillRect(x, -900, 6, H + 1800);
  for (const d of [0, .16]) { const kk = clamp(k - d), x = lerp(-700, 1700, eInOut(kk)); if (kk <= 0 || kk >= 1) continue;
    ctx.save(); ctx.translate(x, 700); ctx.rotate(-.35 + kk * .7); const g = ctx.createLinearGradient(-260, 0, 260, 0); g.addColorStop(0, 'rgba(255,240,180,0)'); g.addColorStop(.5, 'rgba(255,240,180,.55)'); g.addColorStop(1, 'rgba(255,240,180,0)'); ctx.fillStyle = g; ctx.fillRect(-260, -1400, 520, 2800); ctx.restore(); }
  P(); ell(540, 380, 60, 30); fs('#3A3A40', 5); P(); ctx.moveTo(540, -900); ctx.lineTo(540, 350); contorno(5, '#111');
}
// cozinha comunal: fogão, panelas, varal, mesa
function cozinha(t, o = {}) {
  paredePapel('#B8C0A8'); ctx.fillStyle = '#E8E4D8'; for (let x = -900; x < W + 900; x += 80) for (let y = 700; y < 1260; y += 80) { ctx.fillRect(x + 2, y + 2, 76, 76); }
  pisoMadeira('#6A4A34', 1260);
  fogao(860, 1260, 300, 260); panela(800, 990, .8); panela(930, 990, .7, { tampa: true });
  ctx.strokeStyle = '#5A4A3A'; ctx.lineWidth = 4; P(); ctx.moveTo(-200, 420); ctx.quadraticCurveTo(540, 470, 1300, 420); ctx.stroke();
  for (const [x, c] of [[120, '#E8E2D2'], [300, '#8AA0C0'], [470, '#C8A0A0']]) { P(); rr(x - 50, 430, 100, 120, 6); fs(c, 5); }
  if (o.retrato) retratoParede(o.retrato[0], o.retrato[1], o.retrato[2], t, { olhos: o.olhos || 0, olhar: o.olhar });
  lampada(380, 320, t, o.luz ?? 1);
}
function mesaJantar(y, x0 = -100, x1 = W + 100) { P(); rr(x0, y, x1 - x0, 60, 10); fs('#8A5A34', 7); ctx.fillStyle = 'rgba(255,255,255,.25)'; ctx.fillRect(x0, y + 8, x1 - x0, 8); for (const x of [x0 + 120, x1 - 150]) { P(); ctx.rect(x, y + 60, 30, 300); fs('#6A4428', 5); } }
function pratoSopa(x, y, s) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); P(); ell(0, 0, 110, 34); fs('#F4F0E8', 6); P(); ell(0, -4, 80, 22); fs('#C2582A', 0); ctx.restore(); }
// cama com você deitado de roupa e sapato, olhos abertos
function camaVestido(x, yb, s, t, o = {}) {
  ctx.save(); ctx.translate(x, yb); ctx.scale(s, s);
  P(); rr(-430, -150, 860, 110, 14); fs('#6A4428', 7); P(); rr(-460, -380, 60, 380, 10); fs('#5A3A22', 6); P(); rr(400, -280, 60, 280, 10); fs('#5A3A22', 6);
  P(); rr(-400, -230, 800, 90, 30); fs('#D8D2C2', 6); P(); rr(-390, -300, 180, 90, 40); fs('#F0ECE0', 6);
  // corpo deitado: calça, jaqueta, sapatos de rua (está vestido)
  P(); rr(-100, -300, 430, 90, 40); fs('#3E3E46', 7); for (const dx of [0, 34]) { P(); rr(320 + dx * .4, -330 + dx, 70, 60, 20); fs('#1A1A1E', 6); }
  P(); rr(-270, -320, 240, 120, 50); fs(VOCE_SU.roupa.cor, 7);
  ctx.save(); ctx.translate(-300, -300); ctx.rotate(-Math.PI / 2); pessoaCabeca({ ...VOCE_SU, t, expr: o.expr || 'neutro', olhar: o.olhar || [0, -1], semPiscar: o.semPiscar }, .55); ctx.restore();
  ctx.restore();
}
// só a cabeça de uma pessoa (centro da cabeça na origem)
function pessoaCabeca(o, s) { ctx.save(); ctx.scale(s, s); ctx.translate(0, 440); ctx.save(); P(); ctx.rect(-300, -620, 600, 300); ctx.clip(); pessoa({ ...o, x: 0, y: 0, s: 1, semSombra: true, semPernas: true, bracoE: 0, bracoD: 0 }); ctx.restore(); ctx.restore(); }
// cartaz da regra, batido na parede
function cartazRegra(x, y, s, t, k) {
  papel(x, y, 760 * s, 520 * s, -.03, () => {
    ctx.save(); ctx.scale(s, s); P(); ctx.rect(-380, -260, 760, 110); encher('#C2302A'); texto('A REGRA', 0, -204, { size: 78, fonte: 'Anton', cor: '#F4E2A0', esp: 8, sombra: false });
    const ls = ['NUNCA SEJA', 'O PRIMEIRO A PARAR', 'DE APLAUDIR'], tot = ls.join('').length; let u = 0;
    ls.forEach((l, i) => { const n = clamp(Math.round(k * tot) - u, 0, l.length); u += l.length; if (n > 0) texto(l.slice(0, n), 0, -70 + i * 100, { size: i === 1 ? 74 : 80, fonte: 'Anton', cor: i === 2 ? '#B8202C' : '#2A2018', sombra: false }); });
    ctx.restore();
  }, '#F4ECD8');
}
// placa de minutos que vira (1 MIN, 5 MIN, 10 MIN)
function placaMin(x, y, s, txt, t0, t) { escalaEm(x, y, pulo(t, t0, .3) * s, () => { P(); rr(x - 190, y - 90, 380, 180, 20); fs(ESCURO, 0); P(); rr(x - 180, y - 80, 360, 160, 14); contorno(5, OURO); texto(txt, x, y + 4, { size: 110, fonte: 'Anton', cor: '#fff', sombra: false }); }); }
// "HA!" da risada
function risada(x, y, t, t0, s = 1) { if (t < t0) return; const k = seg(t, t0, t0 + .6); alfa(1 - seg(t, t0 + .5, t0 + .8), () => escalaEm(x, y - k * 60, pulo(t, t0, .25) * s, () => texto('HA!', x, y - k * 60, { size: 170, fonte: 'Anton', cor: OURO, contorno: 16, rot: -.12 }))); }
// sombra de agentes passando pelo corredor (silhuetas de quepe)
function sombraAgente(x, y, s, a = .5) { alfa(a, () => { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.fillStyle = '#0A0C14'; P(); rr(-110, -560, 220, 560, 80); ctx.fill(); P(); ell(0, -640, 90, 95); ctx.fill(); P(); rr(-120, -760, 240, 70, 20); ctx.fill(); P(); rr(-150, -700, 300, 26, 10); ctx.fill(); ctx.restore(); }); }
// quarto vazio do vizinho de manhã: cama desfeita, cadeira, retrato
function quartoVazio(t, luz = 1) {
  comodo(t, { parede: '#C8BFA8', jx: 300, jy: 620 });
  brilho(300, 700, 600, 'rgba(255,240,200,1)', .35 * luz);
  ctx.save(); ctx.translate(300 - 130, 640 - 160); ctx.globalAlpha = .25 * luz; ctx.fillStyle = '#FFF4D0'; P(); poly([[0, 0], [260, 0], [700, 700], [200, 700]]); ctx.fill(); ctx.restore();
  cama(640, 1300, .95); P(); rr(380, 1080, 560, 50, 20); fs('#B8B0A0', 5);
  cadeiraVazia(180, 1310, .9);
  retratoParede(700, 560, .55, t);
}
// número grande de horário (3:00)
function relogioDigital(x, y, s, txt) { escalaEm(x, y, s, () => texto(txt, x, y, { size: 150, fonte: 'Anton', cor: '#fff', contorno: 16 })); }
// fecho (CTA) igual ao plano 38 do Vargas (Orquestrador 21/12): botão de seguir, seta e carta-mistério
function botaoSeguir(x, y, s, k, t) {
  if (k <= 0) return; escalaEm(x, y, eBack(clamp(k)) * s * (1 + .04 * Math.sin(t * 6)), () => {
    P(); rr(x - 250 + 8, y - 70 + 12, 500, 140, 70); encher('rgba(0,0,0,.4)'); P(); rr(x - 250, y - 70, 500, 140, 70); fs('#FE2C55', 7);
    P(); ell(x - 165, y, 40, 40); encher('#fff'); P(); ctx.rect(x - 165 - 22, y - 6, 44, 12); ctx.rect(x - 165 - 6, y - 22, 12, 44); encher('#FE2C55');
    texto('SEGUIR', x + 40, y + 4, { size: 76, fonte: 'Anton', cor: '#fff', sombra: false, esp: 4 }); });
}
function setaBaixo(x, y, s, t, k = 1) { if (k <= 0) return; const dy = Math.sin(t * 7) * 18; alfa(clamp(k * 2), () => { ctx.save(); ctx.translate(x, y + dy); ctx.scale(s, s); P(); poly([[-40, -120], [40, -120], [40, 0], [90, 0], [0, 100], [-90, 0], [-40, 0]]); fs(OURO, 8); ctx.restore(); }); }
function cartaMisterio(x, y, t) { ctx.save(); ctx.translate(x, y); P(); rr(-117, -178, 250, 372, 26); encher('rgba(0,0,0,.4)'); P(); rr(-125, -186, 250, 372, 26); fs('#2A0D0B', 6); texto('?', 0, 10, { size: 220, fonte: 'Anton', cor: OURO, sombra: false }); P(); rr(-135, -196, 270, 392, 32); contorno(12, OURO); ctx.restore(); }

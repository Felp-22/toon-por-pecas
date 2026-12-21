'use strict';
// Ajudantes de filmagem herdados do motor (base Pinochet): céu, chão, carrossel da roleta, bokeh, achar(), etc.
const PLANOS = [];

// ---------- ajudantes de filmagem ----------
function ceuG(c1, c2, y0 = -300, y1 = 1400) { const g = ctx.createLinearGradient(0, y0, 0, y1); g.addColorStop(0, c1); g.addColorStop(1, c2); ctx.fillStyle = g; ctx.fillRect(-800, -800, W + 1600, H + 1600); }
function chao(y0, c) { ctx.fillStyle = c; ctx.fillRect(-800, y0, W + 1600, H + 1000); ctx.fillStyle = tom(c, .82); ctx.fillRect(-800, y0, W + 1600, 12); }
function cheio(c) { ctx.fillStyle = c; ctx.fillRect(-800, -800, W + 1600, H + 1600); }
function raiosG(cx, cy, rot, n, c1, c2) { cheio(c1); ctx.fillStyle = c2; for (let i = 0; i < n; i++) { const a = rot + i * Math.PI * 2 / n, b = a + Math.PI / n; P(); ctx.moveTo(cx, cy); ctx.lineTo(cx + Math.cos(a) * 3500, cy + Math.sin(a) * 3500); ctx.lineTo(cx + Math.cos(b) * 3500, cy + Math.sin(b) * 3500); ctx.closePath(); ctx.fill(); } }
// bolas de luz fora de foco (sempre na camada da frente, com desfoque)
function bokeh(t, n, sem, cores, a = .45, y0 = 250, y1 = 1700, r0 = 40, r1 = 120) {
  const r = aleat(sem); for (let i = 0; i < n; i++) { const x = -150 + r() * 1380, y = y0 + r() * (y1 - y0), rad = r0 + r() * (r1 - r0), f = r() * 6, cor = cores[i % cores.length];
    ctx.save(); ctx.globalAlpha = a * (.55 + .45 * Math.sin(t * 1.3 + f)); P(); ell(x + Math.sin(t * .6 + f) * 30, y + Math.cos(t * .5 + f) * 24, rad, rad); encher(cor); ctx.restore(); }
}
// folhas de palmeira entrando pela borda (frente)
function folhasFrente(lado, y, s, t, cor = '#2E6A34') {
  ctx.save(); ctx.translate(lado < 0 ? -60 : W + 60, y); ctx.scale(lado * s, s); ctx.rotate(Math.sin(t * 1.2) * .04);
  for (let i = 0; i < 5; i++) { ctx.save(); ctx.rotate(-.9 + i * .38); P(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(260, -60, 520, 30); ctx.quadraticCurveTo(260, 40, 0, 0); fs(i % 2 ? cor : tom(cor, 1.15), 6); ctx.restore(); }
  ctx.restore();
}
// alguém de costas (por cima do ombro); desenhar numa camada da frente com desfoque
function ombro(pp, x, y, s, vira = 1) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s * vira, s);
  const roupa = (pp.roupa || {}).cor || '#444', pele = pp.pele || '#6B4430';
  P(); ctx.moveTo(-460, 520); ctx.bezierCurveTo(-450, 80, -300, 10, 0, 10); ctx.bezierCurveTo(300, 10, 450, 80, 460, 520); ctx.closePath(); fs(roupa, 9);
  if ((pp.roupa || {}).dragonas) for (const l of [-1, 1]) { P(); rr(l * 300 - 80, 40, 160, 46, 20); fs(OURO, 6); }
  P(); rr(-80, -110, 160, 150, 40); fs(tom(pele, .85), 9);
  const cab = pp.cabelo && pp.cabelo !== 'careca' ? (pp.corCabelo || '#222') : pele;
  for (const l of [-1, 1]) { P(); ell(l * 150, -210, 28, 40); fs(pele, 7); }
  P(); ell(0, -230, 158, 168); fs(cab, 9);
  if (pp.chapeu === 'quepeMarechal') { P(); rr(-180, -420, 360, 120, 50); fs(pp.corChapeu || OLIVA, 9); P(); rr(-168, -322, 336, 46, 14); fs('#1A1A1A', 6); P(); ctx.moveTo(-150, -300); ctx.lineTo(150, -300); contorno(8, OURO); }
  if (pp.naCabeca === BOK_COROA.naCabeca) coroaImp(0, -400, 1.1, 0);
  ctx.restore();
}
// fileira de cabeças de plateia vistas de trás (frente, desfocada)
function cabecas(y, n, sem, s, t) {
  const r = aleat(sem); for (let i = 0; i < n; i++) { const x = -120 + i * (1320 / (n - 1)) + (r() - .5) * 60, yy = y + r() * 50, pp = POVO[i % POVO.length], f = r() * 6;
    ctx.save(); ctx.translate(x, yy + Math.sin(t * 2 + f) * 6); ctx.scale(s, s);
    P(); ctx.moveTo(-200, 400); ctx.bezierCurveTo(-190, 40, -110, 0, 0, 0); ctx.bezierCurveTo(110, 0, 190, 40, 200, 400); ctx.closePath(); fs((pp.roupa || {}).cor || '#556', 8);
    P(); ell(0, -110, 92, 100); fs(pp.cabelo === 'lenco' ? (pp.corCabelo || '#2E8A4A') : '#1A1210', 8); ctx.restore(); }
}
// mão vista de cima segurando carimbo (k: 0 alto, 1 encostou no papel)
function maoCarimbo(x, y, k, pele = PELE_A[0], manga = OLIVA, rot = -.55) {
  if (k <= 0) return; const sc = lerp(1.45, 1, eIn(clamp(k)));
  ctx.save(); ctx.globalAlpha = .25 * k; P(); ell(x + 30, y + 40, 130, 70); encher('#000'); ctx.restore();
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(sc, sc);
  P(); rr(-70, 120, 140, 900, 60); fs(manga, 7); P(); rr(-74, 110, 148, 40, 16); fs(tom(manga, .8), 5);
  P(); ell(0, 70, 92, 82); fs(pele, 7); for (const a of [-50, -17, 17, 50]) { P(); ell(a, 0, 22, 34); fs(pele, 5); }
  P(); rr(-46, -150, 92, 140, 26); fs('#7A4A2A', 6); P(); rr(-110, -190, 220, 62, 14); fs('#B8202C', 6);
  ctx.restore();
}
function mesaCima(c = '#8A5A34') { cheio(c); for (let y = -800, i = 0; y < H + 800; y += 150, i++) { ctx.fillStyle = i % 2 ? tom(c, .95) : tom(c, 1.04); ctx.fillRect(-800, y, W + 1600, 150); ctx.fillStyle = tom(c, .78); ctx.fillRect(-800, y + 146, W + 1600, 5); ctx.strokeStyle = tom(c, .88); ctx.lineWidth = 3; P(); ctx.moveTo(-800, y + 60); for (let x = -800; x < W + 800; x += 80) ctx.lineTo(x, y + 60 + Math.sin(x * .01 + i) * 14); ctx.stroke(); } }
// fachada do palácio com placa
function palacio2(x, yb, s, t) {
  ctx.save(); ctx.translate(x, yb); ctx.scale(s, s);
  P(); ctx.rect(-520, -560, 1040, 560); fs('#F2EADA', 7);
  P(); poly([[-570, -560], [570, -560], [0, -800]]); fs('#E6DCC6', 7); P(); ell(0, -650, 50, 50); fs(OURO, 6);
  for (let i = 0; i < 7; i++) { const cx = -450 + i * 150; P(); rr(cx - 32, -540, 64, 540, 8); fs('#FBF6EC', 5); P(); rr(cx - 44, -560, 88, 30, 6); fs('#E6DCC6', 5); }
  P(); ctx.rect(-560, -40, 1120, 40); fs('#D8CCB2', 6); P(); rr(-100, -300, 200, 300, [100, 100, 0, 0]); fs('#7A4E30', 6);
  ctx.restore();
}
function placaFachada(x, y, w, k, t) { // k: 0 REPÚBLICA, 1 IMPÉRIO (gira no meio)
  const vira = Math.abs(Math.cos(clamp(k) * Math.PI)), novo = k >= .5;
  ctx.save(); ctx.translate(x, y); ctx.scale(1, Math.max(.04, vira));
  P(); rr(-w / 2 + 10, -110 + 14, w, 220, 16); encher('rgba(0,0,0,.3)'); P(); rr(-w / 2, -110, w, 220, 16); fs(novo ? '#F8EBD0' : '#F6EEDC', 7); P(); rr(-w / 2 + 12, -98, w - 24, 196, 10); contorno(4, novo ? OURO : '#9AB0C8');
  if (!novo) { texto('REPÚBLICA', 0, -36, { size: 92, fonte: 'Anton', cor: '#2E5A8A', sombra: false }); texto('CENTRO-AFRICANA', 0, 58, { size: 62, fonte: 'Anton', cor: '#2E5A8A', sombra: false }); }
  else { texto('IMPÉRIO', 0, -36, { size: 100, fonte: 'Anton', cor: '#B8202C', sombra: false }); texto('CENTRO-AFRICANO', 0, 58, { size: 62, fonte: 'Anton', cor: '#B8202C', sombra: false }); }
  ctx.restore();
}
// roleta em carrossel 3D (cartas num anel, as de trás menores e escuras)
function carrossel(t, para, cy = 900, R = 360) {
  // trava seca: ainda anda um pouco no último quadro e para de uma vez no 'para' (gancho 19/12: trava no início do nome)
  const sp = seg(t, 0, para), up = .6 * (1 - (1 - sp) * (1 - sp)) + .4 * sp;
  const N = 6, giro = (1 - up) * Math.PI * 2 * 2.2, cs = [];
  for (let i = 0; i < N; i++) { const a = i * Math.PI * 2 / N + giro; cs.push({ i, z: Math.cos(a), x: 540 + Math.sin(a) * R }); }
  cs.sort((a, b) => a.z - b.z);
  for (const c of cs) { const d = (c.z + 1) / 2, sc = .58 + .5 * d, y = cy - (1 - d) * 90, fim = c.i === 0 && t > para ? .6 + .4 * Math.sin((t - para) * 14) : (c.z > .92 ? .55 : 0);
    escalaEm(c.x, y, sc, () => { cartaDitador(c.x, y, DITADORES[c.i], fim, t); if (d < .98) alfa((1 - d) * .65, () => { P(); rr(c.x - 125, y - 186, 250, 372, 26); encher('#1A0604'); }); }); }
}
function carrosselFlutua(t) { escalaEm(540, 900, 1, () => carrossel(t + 10, 0)); }
// soldado / pessoa genérica pequena para fundo
const ANDA = (s0, s1, t0, t1) => t => lerp(s0, s1, eInOut(seg(t, t0, t1)));

// índice da palavra na fala n (pelo texto, sem acento); k = qual ocorrência
function achar(n, txt, k = 0) { const nr = s => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[.,?!;:]/g, ''); const ws = frase(n).palavras; for (let i = 0, c = 0; i < ws.length; i++) if (nr(ws[i].w) === nr(txt)) { if (c === k) return i; c++; } throw new Error('palavra não achada: ' + n + ' ' + txt); }
function noite(a = .45, y0 = -800, y1 = H + 800) { alfa(a, () => { ctx.fillStyle = '#0B1028'; ctx.fillRect(-900, y0, W + 1800, y1 - y0); }); }
function interrogacao(x, y, t, t0, s = 1) { if (t < t0) return; escalaEm(x, y, pulo(t, t0, .3) * s, () => texto('?', x, y, { size: 240, fonte: 'Anton', cor: LARANJA, contorno: 18 })); }


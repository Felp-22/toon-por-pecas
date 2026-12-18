/* Objetos e artes do filme do Salazar: licença de isqueiro, talão de multa, isqueiro e fósforo com chama (halo pelo bloom),
   caixas de fósforos, prova de jornal com o lápis azul, carimbo da censura, passaporte, calendário de anos, placa do Tarrafal
   e o retrato da caricatura. Tudo código nosso; nenhum brasão nem emblema real.
   Escala real (erro 7): isqueiro 3 x 5 cm, caixa de fósforos 5 x 3,5 cm, cigarro 8 cm, licença 15 x 10 cm, jornal 40 x 56 cm. */
import * as THREE from 'three';
import * as T from './texturas.js';
import { desenharSalazar } from './elenco.js';

export const tela = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
export const texDe = (cv) => { const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; };
export const caixaEm = (scene) => (w, h, d, mat, x, y, z, pai = scene) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat); m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; pai.add(m); return m; };
export const emissor = (cor, k) => new THREE.MeshBasicMaterial({ color: new THREE.Color(cor).multiplyScalar(k) });
export const piscar = (t, f = 0) => ((t + f) % 3.1) > 2.96 ? 1 : 0;
export const lerp = (a, b, u) => a + (b - a) * u;
/* material de papel/arte que se vê bem no celular (um pouco de luz própria) */
export const papel = (tex, k = 0.18) => new THREE.MeshStandardMaterial({ map: tex, emissiveMap: tex, emissive: '#ffffff', emissiveIntensity: k, roughness: 0.75 });

const texto = (c, s, x, y, font, cor, max) => { c.font = font; c.fillStyle = cor; c.fillText(s, x, y, max); };

/* licença de isqueiro: impresso das Finanças, verde e creme, número e selo do ano */
export function licenca({ velha = false } = {}) {
  const W = 900, H = 600, cv = tela(W, H), c = cv.getContext('2d');
  c.fillStyle = velha ? '#e0d2a4' : '#f3ead0'; c.fillRect(0, 0, W, H);
  c.fillStyle = '#1e6a3a'; c.fillRect(0, 0, W, 120); c.fillRect(0, H - 34, W, 34);
  c.textAlign = 'center'; c.textBaseline = 'middle';
  texto(c, 'MINISTÉRIO DAS FINANÇAS', W / 2, 42, '700 40px Poppins', '#f3ead0', 820);
  texto(c, 'LICENÇA DE ISQUEIRO', W / 2, 92, '900 58px Poppins', '#ffffff', 840);
  c.textAlign = 'left';
  texto(c, 'Nº 004318', 50, 180, '900 44px Poppins', '#b3241b');
  texto(c, 'Uso pessoal e intransmissível', 50, 240, '700 34px Poppins', '#2a2a2a', 560);
  for (let i = 0; i < 4; i++) { c.fillStyle = '#7a7060'; c.fillRect(50, 300 + i * 56, 520, 3); }
  texto(c, 'Nome: ____________________', 50, 290, '700 30px Poppins', '#3a3a3a', 520);
  /* selo do ano (vermelho) */
  c.save(); c.translate(720, 340); c.rotate(-0.12); c.fillStyle = '#c8202a'; c.fillRect(-110, -120, 220, 240);
  c.strokeStyle = '#fff'; c.lineWidth = 6; c.setLineDash([10, 8]); c.strokeRect(-98, -108, 196, 216); c.setLineDash([]);
  c.textAlign = 'center'; texto(c, 'ANO', 0, -50, '900 46px Poppins', '#fff'); texto(c, '1956', 0, 30, '900 70px Poppins', '#fff'); c.restore();
  if (velha) { const g = c.createRadialGradient(W * 0.6, H * 0.5, 60, W * 0.6, H * 0.5, 700); g.addColorStop(0, 'rgba(90,60,20,0)'); g.addColorStop(1, 'rgba(90,60,20,0.4)'); c.fillStyle = g; c.fillRect(0, 0, W, H); }
  c.lineWidth = 8; c.strokeStyle = '#1e6a3a'; c.strokeRect(4, 4, W - 8, H - 8);
  return texDe(cv);
}
/* talão de multa: o fiscal escreve 250$00 (u = quanto já foi escrito, 0..1) */
export function talaoMulta() {
  const W = 600, H = 800, cv = tela(W, H), c = cv.getContext('2d'), t = texDe(cv);
  const desenhar = (u) => {
    c.fillStyle = '#f6f1e2'; c.fillRect(0, 0, W, H); c.fillStyle = '#b3241b'; c.fillRect(0, 0, W, 130);
    c.textAlign = 'center'; c.textBaseline = 'middle';
    texto(c, 'AUTO DE MULTA', W / 2, 50, '900 62px Poppins', '#fff', 560); texto(c, 'USO DE ISQUEIRO SEM LICENÇA', W / 2, 104, '700 30px Poppins', '#fff', 560);
    for (let i = 0; i < 6; i++) { c.fillStyle = '#c9bfa8'; c.fillRect(40, 220 + i * 60, W - 80, 3); }
    c.save(); c.beginPath(); c.rect(0, 0, W * u, H); c.clip();
    texto(c, '250$00', W / 2, 620, '900 170px Poppins', '#13306a', 560); c.restore();
    c.lineWidth = 8; c.strokeStyle = '#b3241b'; c.strokeRect(4, 4, W - 8, H - 8); t.needsUpdate = true;
  };
  desenhar(0); return { t, desenhar };
}
/* caixa de fósforos: rótulo vermelho e amarelo "FÓSFOROS" (cada seed muda a cor) */
export function rotuloFosforos(seed = 1) {
  const W = 400, H = 280, cv = tela(W, H), c = cv.getContext('2d'), r = T.rng(seed);
  const pal = [['#c8202a', '#f2c230'], ['#1f4fa8', '#f2efe6'], ['#1e6a3a', '#f2c230'], ['#e0601a', '#1a1a1e']][Math.floor(r() * 4)];
  c.fillStyle = pal[0]; c.fillRect(0, 0, W, H); c.fillStyle = pal[1]; c.fillRect(16, 16, W - 32, H - 32); c.fillStyle = pal[0]; c.fillRect(30, 30, W - 60, H - 60);
  c.textAlign = 'center'; c.textBaseline = 'middle';
  c.save(); c.translate(W / 2, 110); c.fillStyle = pal[1]; c.beginPath(); for (let i = 0; i < 16; i++) { const a = i / 16 * Math.PI * 2, rr = i % 2 ? 40 : 70; c.lineTo(Math.cos(a) * rr, Math.sin(a) * rr); } c.fill(); c.restore();
  texto(c, 'FÓSFOROS', W / 2, 205, '900 62px Poppins', pal[1], 330);
  return texDe(cv);
}
export function caixaFosforos(seed = 1) {
  const g = new THREE.Group(), lado = new THREE.MeshStandardMaterial({ color: '#5a3a24', roughness: 0.9 }), rot = papel(rotuloFosforos(seed), 0.25);
  const m = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.035, 0.015), [lado, lado, lado, lado, rot, rot]); m.castShadow = true; g.add(m); return g;
}
/* prova de página de jornal: título, colunas de texto; riscos azuis (o lápis azul) e o carimbo depois */
export function provaJornal() {
  const W = 800, H = 1120, cv = tela(W, H), c = cv.getContext('2d'), t = texDe(cv), r0 = 41;
  const base = () => { const r = T.rng(r0); c.fillStyle = '#efe8d6'; c.fillRect(0, 0, W, H);
    c.textAlign = 'center'; c.textBaseline = 'middle'; texto(c, 'O DIÁRIO', W / 2, 70, '900 92px Poppins', '#141414', 740);
    c.fillStyle = '#141414'; c.fillRect(30, 124, W - 60, 6);
    texto(c, 'PREÇO DO PÃO SOBE OUTRA VEZ', W / 2, 180, '900 44px Poppins', '#141414', 740);
    for (let col = 0; col < 3; col++) for (let l = 0; l < 30; l++) { const x = 40 + col * 250, y = 250 + l * 28; c.fillStyle = '#4a4640'; c.fillRect(x, y, 210 * (0.7 + r() * 0.3), 9); } };
  /* riscos: frações 0..1 de cada um dos três parágrafos riscados; carimbo 0..1 */
  const desenhar = (riscos = [0, 0, 0], carimbo = 0) => { base();
    c.textAlign = 'center';
    [[40, 250, 9], [290, 418, 7], [540, 600, 8]].forEach(([x, y, n], i) => { const u = riscos[i] || 0; if (u <= 0) return;
      c.strokeStyle = '#1a4fe0'; c.lineWidth = 14; c.lineCap = 'round';
      for (let k = 0; k < n; k++) { const f = Math.min(1, Math.max(0, u * n - k)); if (f <= 0) break; c.beginPath(); c.moveTo(x - 6, y + k * 28 + 4); c.lineTo(x - 6 + 222 * f, y + k * 28 + 4 + (k % 2 ? -3 : 3)); c.stroke(); }
      if (u >= 1) { c.lineWidth = 10; c.beginPath(); c.moveTo(x - 10, y - 10); c.lineTo(x + 220, y + n * 28); c.moveTo(x + 220, y - 10); c.lineTo(x - 10, y + n * 28); c.stroke(); } });
    if (carimbo > 0) { c.save(); c.translate(W / 2, 960); c.rotate(-0.09); const s = 1 + 0.3 * (1 - carimbo); c.scale(s, s); c.globalAlpha = Math.min(1, carimbo * 1.4);
      c.strokeStyle = '#7a1ab0'; c.lineWidth = 10; c.strokeRect(-330, -88, 660, 176); c.strokeRect(-316, -74, 632, 148);
      texto(c, 'VISADO PELA', 0, -32, '900 52px Poppins', '#7a1ab0', 600); texto(c, 'COMISSÃO DE CENSURA', 0, 32, '900 52px Poppins', '#7a1ab0', 600); c.restore(); }
    t.needsUpdate = true; };
  desenhar(); return { t, desenhar };
}
/* passaporte (capa) e folha de autorização do marido */
export function passaporte() {
  const W = 300, H = 420, cv = tela(W, H), c = cv.getContext('2d');
  c.fillStyle = '#7a1420'; c.fillRect(0, 0, W, H); c.strokeStyle = '#e8c24a'; c.lineWidth = 6; c.strokeRect(14, 14, W - 28, H - 28);
  c.textAlign = 'center'; c.textBaseline = 'middle'; texto(c, 'PASSAPORTE', W / 2, 300, '900 40px Poppins', '#e8c24a', 260);
  c.fillStyle = '#e8c24a'; c.beginPath(); c.arc(W / 2, 160, 50, 0, 7); c.lineWidth = 6; c.stroke();
  return texDe(cv);
}
export function autorizacao() {
  const W = 700, H = 900, cv = tela(W, H), c = cv.getContext('2d'), t = texDe(cv);
  const desenhar = (u) => { c.fillStyle = '#f6f1e2'; c.fillRect(0, 0, W, H); c.textAlign = 'center'; c.textBaseline = 'middle';
    texto(c, 'AUTORIZAÇÃO', W / 2, 90, '900 70px Poppins', '#141414', 640); texto(c, 'DO MARIDO', W / 2, 160, '900 54px Poppins', '#b3241b', 640);
    texto(c, 'para a esposa sair do país', W / 2, 230, '700 34px Poppins', '#2a2a2a', 640);
    for (let i = 0; i < 6; i++) { c.fillStyle = '#9a917c'; c.fillRect(60, 320 + i * 56, W - 120, 3); }
    c.fillStyle = '#141414'; c.fillRect(120, 760, W - 240, 4); texto(c, 'assinatura', W / 2, 800, '700 30px Poppins', '#5a5a5a');
    if (u > 0) { c.save(); c.beginPath(); c.rect(0, 0, 120 + (W - 240) * u, H); c.clip(); c.strokeStyle = '#13306a'; c.lineWidth = 7; c.lineCap = 'round'; c.beginPath();
      for (let i = 0; i <= 60; i++) { const x = 130 + i * 7.4, y = 730 + Math.sin(i * 0.9) * 22 + Math.sin(i * 0.31) * 10; i ? c.lineTo(x, y) : c.moveTo(x, y); } c.stroke(); c.restore(); }
    c.lineWidth = 6; c.strokeStyle = '#3a3a3a'; c.strokeRect(3, 3, W - 6, H - 6); t.needsUpdate = true; };
  desenhar(0); return { t, desenhar };
}
/* calendário de parede com o ANO grande (gabinete 1932 a 1968, tabacaria 1970) */
export function calendarioAno() {
  const W = 400, H = 520, cv = tela(W, H), c = cv.getContext('2d'), t = texDe(cv);
  const desenhar = (ano, vermelho = false) => { c.fillStyle = '#f4efe2'; c.fillRect(0, 0, W, H); c.fillStyle = '#1e6a3a'; c.fillRect(0, 0, W, 110);
    c.textAlign = 'center'; c.textBaseline = 'middle'; texto(c, 'CALENDÁRIO', W / 2, 56, '900 52px Poppins', '#fff', 360);
    texto(c, String(ano), W / 2, 300, '900 150px Poppins', vermelho ? '#d0202a' : '#1a1a1e', 370);
    c.strokeStyle = '#8a8070'; c.lineWidth = 4; c.strokeRect(2, 2, W - 4, H - 4); t.needsUpdate = true; };
  desenhar(1932); return { t, desenhar };
}
/* placa de pedra do Tarrafal: título e linhas de nomes (traços, sem inventar nomes) */
export function placaTarrafal() {
  const W = 1000, H = 760, cv = tela(W, H), c = cv.getContext('2d'), r = T.rng(77);
  const g = c.createLinearGradient(0, 0, W, H); g.addColorStop(0, '#5a5a5e'); g.addColorStop(1, '#3e3e44'); c.fillStyle = g; c.fillRect(0, 0, W, H);
  for (let i = 0; i < 400; i++) { c.fillStyle = `rgba(255,255,255,${r() * 0.05})`; c.fillRect(r() * W, r() * H, 3, 3); }
  c.textAlign = 'center'; c.textBaseline = 'middle';
  texto(c, 'TARRAFAL', W / 2, 90, '900 92px Poppins', '#f0e6c8', 900); texto(c, 'AQUI MORRERAM PRESOS POLÍTICOS', W / 2, 170, '700 40px Poppins', '#f0e6c8', 900);
  for (let col = 0; col < 3; col++) for (let l = 0; l < 12; l++) { c.fillStyle = 'rgba(240,230,200,0.75)'; c.fillRect(80 + col * 300, 240 + l * 38, 150 + r() * 90, 12); }
  c.strokeStyle = '#c9b88a'; c.lineWidth = 10; c.strokeRect(20, 20, W - 40, H - 40);
  return texDe(cv);
}
/* retrato da caricatura do Salazar (fundo vermelho saturado, raios) */
export function retratoSalazar() {
  const W = 600, H = 800, cv = tela(W, H), c = cv.getContext('2d');
  const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#d0402a'); g.addColorStop(1, '#8a1e16'); c.fillStyle = g; c.fillRect(0, 0, W, H);
  c.save(); c.translate(W / 2, 300); c.fillStyle = 'rgba(255,214,150,0.2)';
  for (let i = 0; i < 12; i++) { c.rotate(Math.PI / 6); c.beginPath(); c.moveTo(0, 0); c.lineTo(-40, -700); c.lineTo(40, -700); c.closePath(); c.fill(); }
  c.restore();
  c.save(); c.translate((W - 500 * 1.3) / 2, 40); c.scale(1.3, 1.3); desenharSalazar(c, { braco: [0.08, 0.02, 0.08, 0.02], boca: 0 }); c.restore();
  c.lineWidth = 14; c.strokeStyle = '#1a1410'; c.strokeRect(7, 7, W - 14, H - 14);
  return texDe(cv);
}

/* chama 3D (isqueiro, fósforo, cigarro): gota emissiva forte (halo pelo bloom) e luz quente que treme */
export function chama(scene, { k = 1, alcance = 2.2 } = {}) {
  const g = new THREE.Group(); scene.add(g);
  const nucleo = new THREE.Mesh(new THREE.SphereGeometry(0.008, 12, 10), emissor('#fff2c0', 3.2)); nucleo.scale.set(1, 2.1, 1); g.add(nucleo);
  const fora = new THREE.Mesh(new THREE.SphereGeometry(0.013, 12, 10), new THREE.MeshBasicMaterial({ color: new THREE.Color('#ff8a20').multiplyScalar(2.2), transparent: true, opacity: 0.7, depthWrite: false })); fora.scale.set(1, 2.3, 1); fora.position.y = 0.006; g.add(fora);
  const luz = new THREE.PointLight('#ffae5a', 0.5 * k, alcance, 1.6); luz.position.y = 0.02; g.add(luz);
  const tremer = (t) => { const f = 1 + 0.12 * Math.sin(t * 31) + 0.08 * Math.sin(t * 47); g.scale.set(1, f, 1); luz.intensity = 0.5 * k * f; };
  return { g, luz, tremer };
}
/* lâmpada pendente com cúpula, bulbo forte (halo pelo bloom), spot com sombra e luz de enchimento */
export function pendente(scene, x, y, z, teto, { k = 9, cor = '#ffd49a', sombra = true, cupula = '#d9d3c3', alcance = 10, angulo = 1.3, nua = false } = {}) {
  const fio = new THREE.Mesh(new THREE.BoxGeometry(0.01, teto - y, 0.01), new THREE.MeshStandardMaterial({ color: '#2a2620' })); fio.position.set(x, (teto + y) / 2, z); scene.add(fio);
  if (!nua) { const cp = new THREE.Mesh(new THREE.ConeGeometry(0.26, 0.18, 24, 1, true), new THREE.MeshStandardMaterial({ color: cupula, roughness: 0.5, side: THREE.DoubleSide })); cp.position.set(x, y, z); scene.add(cp); }
  const bulbo = new THREE.Mesh(new THREE.SphereGeometry(0.07, 14, 10), emissor('#ffe7bf', 9)); bulbo.position.set(x, y - 0.08, z); scene.add(bulbo);
  const sp = new THREE.SpotLight(cor, k, alcance, angulo, 0.85, 1.4); sp.position.set(x, y - 0.1, z); sp.target.position.set(x, 0, z);
  if (sombra) { sp.castShadow = true; sp.shadow.mapSize.set(2048, 2048); sp.shadow.radius = 5; sp.shadow.bias = -0.0008; sp.shadow.normalBias = 0.03; }
  scene.add(sp, sp.target);
  const pt = new THREE.PointLight(cor, k * 0.45, 7, 1.6); pt.position.set(x, y + 0.25, z); scene.add(pt);
  return { sp, pt, bulbo };
}
/* figura -> mundo: ponto (fx, fy) da figura 500x1000 de um recorte de frente, com pé em p e altura h */
export function pontoFigura(mesh, h, fx, fy, frente = 0.02) {
  const v = new THREE.Vector3((fx - 250) / 1000 * h, (1 - fy / 1000) * h, frente);
  return v.applyEuler(mesh.rotation).add(mesh.position);
}
/* desenhos de mão (coordenadas da figura): isqueiro de metal, fósforo, caneta, caderninho, envelope */
export function isqueiro2D(c, x, y, aberto = false) {
  c.save(); c.translate(x, y - 20); c.fillStyle = '#c9ccd2'; c.fillRect(-15, -30, 30, 50); c.fillStyle = '#eef0f4'; c.fillRect(-11, -26, 7, 42);
  c.strokeStyle = '#1b1511'; c.lineWidth = 3; c.strokeRect(-15, -30, 30, 50);
  if (aberto) { c.fillStyle = '#9aa0a8'; c.fillRect(-15, -54, 14, 24); c.strokeRect(-15, -54, 14, 24); c.fillStyle = '#3a3a3e'; c.fillRect(0, -40, 12, 10); }
  c.restore();
}
export function fosforo2D(c, x, y, ang = -0.4) {
  c.save(); c.translate(x, y); c.rotate(ang); c.fillStyle = '#e8c88a'; c.fillRect(-3, -70, 6, 70); c.fillStyle = '#b3241b'; c.beginPath(); c.ellipse(0, -72, 6, 9, 0, 0, 7); c.fill(); c.restore();
}
export function caneta2D(c, x, y, ang = 0.5, cor = '#1a1a1e') {
  c.save(); c.translate(x, y); c.rotate(ang); c.fillStyle = cor; c.fillRect(-5, -10, 10, 80); c.fillStyle = '#d8d0b0'; c.beginPath(); c.moveTo(-5, 70); c.lineTo(5, 70); c.lineTo(0, 86); c.fill(); c.restore();
}
export function caderno2D(c, x, y, cor = '#2a2a2e') {
  c.save(); c.translate(x, y); c.fillStyle = cor; c.fillRect(-46, -34, 92, 68); c.fillStyle = '#f2ecdc'; c.fillRect(-40, -28, 84, 60);
  c.fillStyle = '#5a5a5a'; for (let i = 0; i < 5; i++) c.fillRect(-32, -18 + i * 11, 60, 3); c.strokeStyle = '#1b1511'; c.lineWidth = 3; c.strokeRect(-46, -34, 92, 68); c.restore();
}
export function envelope2D(c, x, y) {
  c.save(); c.translate(x, y); c.rotate(-0.2); c.fillStyle = '#e6d6a8'; c.fillRect(-60, -36, 120, 72); c.strokeStyle = '#1b1511'; c.lineWidth = 3; c.strokeRect(-60, -36, 120, 72);
  c.beginPath(); c.moveTo(-60, -36); c.lineTo(0, 6); c.lineTo(60, -36); c.stroke(); c.fillStyle = '#3a7a4a'; c.fillRect(-50, -46, 50, 14); c.restore();
}
export function jornal2D(c, x, y, w = 260, h = 330) {
  c.save(); c.translate(x, y); c.fillStyle = '#ece4d0'; c.fillRect(-w / 2, -h / 2, w, h); c.strokeStyle = '#1b1511'; c.lineWidth = 3; c.strokeRect(-w / 2, -h / 2, w, h);
  c.fillStyle = '#141414'; c.font = '900 34px Poppins'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('O DIÁRIO', 0, -h / 2 + 30, w - 20);
  c.fillRect(-w / 2 + 12, -h / 2 + 52, w - 24, 4); c.fillStyle = '#6a665e'; for (let col = 0; col < 2; col++) for (let l = 0; l < 12; l++) c.fillRect(-w / 2 + 16 + col * (w / 2 - 6), -h / 2 + 72 + l * 20, w / 2 - 32, 6);
  c.restore();
}

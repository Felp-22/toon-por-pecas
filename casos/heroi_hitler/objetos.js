/* Objetos e artes do filme do Hitler: carro do povo (3D), jipe militar sem marcas, cartaz, cartão de selos,
   retrato da caricatura, calendário, lâmpadas com halo. Tudo código nosso; nenhum símbolo político. */
import * as THREE from 'three';
import * as T from './texturas.js';
import { desenharHitler } from './elenco.js';

export const tela = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
export const texDe = (cv) => { const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; };
export const caixaEm = (scene) => (w, h, d, mat, x, y, z, pai = scene) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat); m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; pai.add(m); return m; };
export const emissor = (cor, k) => new THREE.MeshBasicMaterial({ color: new THREE.Color(cor).multiplyScalar(k) });
export const piscar = (t, f = 0) => ((t + f) % 3.1) > 2.96 ? 1 : 0;
export const lerp = (a, b, u) => a + (b - a) * u;

/* desenho do carro de perfil (para cartaz, folheto e giz) */
export function perfilCarro(c, x, y, w, cor = '#d8262b', traco = null) {
  const h = w * 0.42; c.save(); c.translate(x, y);
  const corpo = () => { c.beginPath(); c.moveTo(-w / 2, 0); c.bezierCurveTo(-w / 2, -h * 0.55, -w * 0.32, -h * 0.62, -w * 0.18, -h * 0.95); c.bezierCurveTo(-w * 0.05, -h * 1.12, w * 0.2, -h * 1.1, w * 0.32, -h * 0.7); c.bezierCurveTo(w * 0.44, -h * 0.5, w / 2, -h * 0.3, w / 2, 0); c.closePath(); };
  if (traco) { c.strokeStyle = traco; c.lineWidth = w * 0.025; c.lineCap = c.lineJoin = 'round'; corpo(); c.stroke();
    for (const s of [-0.3, 0.3]) { c.beginPath(); c.arc(w * s, 0, w * 0.11, 0, 7); c.stroke(); }
    c.beginPath(); c.moveTo(-w * 0.12, -h * 0.85); c.lineTo(w * 0.22, -h * 0.85); c.lineTo(w * 0.22, -h * 0.55); c.lineTo(-w * 0.22, -h * 0.55); c.closePath(); c.stroke(); c.restore(); return; }
  corpo(); c.fillStyle = cor; c.fill(); c.lineWidth = w * 0.012; c.strokeStyle = '#1a0e0a'; c.stroke();
  c.fillStyle = 'rgba(255,255,255,0.35)'; c.beginPath(); c.ellipse(-w * 0.05, -h * 0.85, w * 0.18, h * 0.08, -0.15, 0, 7); c.fill();
  c.fillStyle = '#bfe0f2'; c.beginPath(); c.moveTo(-w * 0.14, -h * 0.86); c.quadraticCurveTo(0, -h * 1.0, w * 0.2, -h * 0.82); c.lineTo(w * 0.26, -h * 0.58); c.lineTo(-w * 0.26, -h * 0.58); c.closePath(); c.fill(); c.stroke();
  c.beginPath(); c.moveTo(w * 0.02, -h * 0.96); c.lineTo(w * 0.02, -h * 0.58); c.stroke();
  for (const s of [-0.3, 0.3]) { c.fillStyle = '#1a1a1e'; c.beginPath(); c.arc(w * s, 0, w * 0.11, 0, 7); c.fill(); c.fillStyle = '#d8d8dc'; c.beginPath(); c.arc(w * s, 0, w * 0.05, 0, 7); c.fill(); }
  c.fillStyle = '#ffe9a0'; c.beginPath(); c.arc(w * 0.46, -h * 0.28, w * 0.03, 0, 7); c.fill();
  c.restore();
}
/* cartaz saturado: céu azul, estrada, carro vermelho e o letreiro */
export function cartazCarro(seed = 1, { titulo = 'O CARRO DO POVO', sub = '5 MARCOS POR SEMANA' } = {}) {
  const W = 700, H = 1000, cv = tela(W, H), c = cv.getContext('2d'), r = T.rng(seed);
  const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#1a6ad8'); g.addColorStop(0.55, '#7ac4ff'); g.addColorStop(0.56, '#3a9a3a'); g.addColorStop(1, '#1e6a24'); c.fillStyle = g; c.fillRect(0, 0, W, H);
  c.fillStyle = '#ffd23a'; c.beginPath(); c.arc(560, 170, 80, 0, 7); c.fill();
  c.fillStyle = '#3a3a40'; c.beginPath(); c.moveTo(W / 2 - 30, 555); c.lineTo(W / 2 + 30, 555); c.lineTo(W, H); c.lineTo(0, H); c.closePath(); c.fill();
  c.fillStyle = '#f2f2f2'; for (let i = 0; i < 6; i++) { const y = 580 + i * i * 14, w = 4 + i * 4; c.fillRect(W / 2 - w / 2, y, w, 10 + i * 6); }
  perfilCarro(c, W / 2, 760, 500, '#e0262b');
  c.fillStyle = '#ffffff'; c.font = '900 76px Poppins'; c.textAlign = 'center'; c.textBaseline = 'middle';
  c.lineWidth = 12; c.strokeStyle = '#0e2a5a'; c.lineJoin = 'round'; c.strokeText(titulo, W / 2, 110, 640); c.fillText(titulo, W / 2, 110, 640);
  c.fillStyle = '#ffd23a'; c.font = '900 52px Poppins'; c.strokeText(sub, W / 2, 920, 640); c.fillText(sub, W / 2, 920, 640);
  c.lineWidth = 18; c.strokeStyle = '#f4ecd8'; c.strokeRect(9, 9, W - 18, H - 18);
  for (let i = 0; i < 300; i++) { c.fillStyle = `rgba(0,0,0,${r() * 0.04})`; c.fillRect(r() * W, r() * H, 3, 3); }
  return texDe(cv);
}
/* cartão de poupança com 50 casas; n selos colados (o último pode estar descendo, fora deste desenho) */
export function cartaoSelos(n = 12, { velho = false } = {}) {
  const W = 1000, H = 640, cv = tela(W, H), c = cv.getContext('2d');
  c.fillStyle = velho ? '#d8c48e' : '#f1e6c4'; c.fillRect(0, 0, W, H);
  c.fillStyle = '#b3241b'; c.fillRect(0, 0, W, 96);
  c.fillStyle = '#fff'; c.font = '900 50px Poppins'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('CARTÃO DE POUPANÇA · CARRO', W / 2, 50, 940);
  const cols = 10, rows = 4, cw = 86, ch = 112, x0 = (W - cols * cw) / 2, y0 = 130;
  for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) {
    const k = j * cols + i, x = x0 + i * cw, y = y0 + j * ch;
    c.strokeStyle = '#8a7a5a'; c.lineWidth = 2; c.strokeRect(x + 4, y + 4, cw - 8, ch - 8);
    if (k < n) selo(c, x + 8, y + 8, cw - 16, ch - 16);
  }
  if (velho) { const g = c.createRadialGradient(W * 0.7, H * 0.6, 50, W * 0.7, H * 0.6, 700); g.addColorStop(0, 'rgba(90,60,20,0)'); g.addColorStop(1, 'rgba(90,60,20,0.35)'); c.fillStyle = g; c.fillRect(0, 0, W, H); }
  c.lineWidth = 6; c.strokeStyle = '#5a4a2a'; c.strokeRect(3, 3, W - 6, H - 6);
  return texDe(cv);
}
export function selo(c, x, y, w, h) {
  c.fillStyle = '#2a7a3a'; c.fillRect(x, y, w, h); c.fillStyle = '#f4ecd0'; c.fillRect(x + 5, y + 5, w - 10, h - 10);
  c.fillStyle = '#2a7a3a'; c.font = `900 ${w * 0.5}px Poppins`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('5', x + w / 2, y + h * 0.42);
  c.font = `700 ${w * 0.2}px Poppins`; c.fillText('MARCOS', x + w / 2, y + h * 0.75, w - 12);
  c.fillStyle = '#ffffff'; for (let i = 0; i < w; i += 8) { c.beginPath(); c.arc(x + i + 4, y, 2.5, 0, 7); c.arc(x + i + 4, y + h, 2.5, 0, 7); c.fill(); }
}
export function texSelo() { const cv = tela(128, 160), c = cv.getContext('2d'); selo(c, 0, 0, 128, 160); return texDe(cv); }

/* retrato da caricatura (fundo vermelho saturado, raios) */
export function retratoHitler() {
  const W = 600, H = 800, cv = tela(W, H), c = cv.getContext('2d');
  const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#d0402a'); g.addColorStop(1, '#8a1e16'); c.fillStyle = g; c.fillRect(0, 0, W, H);
  c.save(); c.translate(W / 2, 300); c.fillStyle = 'rgba(255,214,150,0.2)';
  for (let i = 0; i < 12; i++) { c.rotate(Math.PI / 6); c.beginPath(); c.moveTo(0, 0); c.lineTo(-40, -700); c.lineTo(40, -700); c.closePath(); c.fill(); }
  c.restore();
  c.save(); c.translate((W - 500 * 1.3) / 2, 40); c.scale(1.3, 1.3); desenharHitler(c, { braco: [0.08, 0.02, 0.08, 0.02], boca: 0 }); c.restore();
  c.lineWidth = 14; c.strokeStyle = '#1a1410'; c.strokeRect(7, 7, W - 14, H - 14);
  return texDe(cv);
}
/* calendário de parede: mês e dia grande */
export function calendario(dia, vermelho = false) {
  const W = 400, H = 520, cv = tela(W, H), c = cv.getContext('2d');
  c.fillStyle = '#f4efe2'; c.fillRect(0, 0, W, H); c.fillStyle = '#2a3a5a'; c.fillRect(0, 0, W, 110);
  c.fillStyle = '#fff'; c.font = '900 52px Poppins'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('FEVEREIRO', W / 2, 46); c.font = '700 34px Poppins'; c.fillText('1943', W / 2, 90);
  c.fillStyle = vermelho ? '#d0202a' : '#1a1a1e'; c.font = '900 250px Poppins'; c.fillText(String(dia), W / 2, 320);
  c.strokeStyle = '#8a8070'; c.lineWidth = 4; c.strokeRect(2, 2, W - 4, H - 4);
  return texDe(cv);
}

/* lâmpada pendente com cúpula, bulbo forte (halo pelo bloom), spot com sombra e luz de enchimento */
export function pendente(scene, x, y, z, teto, { k = 9, cor = '#ffd49a', sombra = true, cupula = '#d9d3c3', alcance = 10, angulo = 1.3 } = {}) {
  const fio = new THREE.Mesh(new THREE.BoxGeometry(0.01, teto - y, 0.01), new THREE.MeshStandardMaterial({ color: '#2a2620' })); fio.position.set(x, (teto + y) / 2, z); scene.add(fio);
  const cp = new THREE.Mesh(new THREE.ConeGeometry(0.26, 0.18, 24, 1, true), new THREE.MeshStandardMaterial({ color: cupula, roughness: 0.5, side: THREE.DoubleSide })); cp.position.set(x, y, z); scene.add(cp);
  const bulbo = new THREE.Mesh(new THREE.SphereGeometry(0.07, 14, 10), emissor('#ffe7bf', 9)); bulbo.position.set(x, y - 0.08, z); scene.add(bulbo);
  const sp = new THREE.SpotLight(cor, k, alcance, angulo, 0.85, 1.4); sp.position.set(x, y - 0.1, z); sp.target.position.set(x, 0, z);
  if (sombra) { sp.castShadow = true; sp.shadow.mapSize.set(2048, 2048); sp.shadow.radius = 5; sp.shadow.bias = -0.0008; sp.shadow.normalBias = 0.03; }
  scene.add(sp, sp.target);
  const pt = new THREE.PointLight(cor, k * 0.45, 7, 1.6); pt.position.set(x, y + 0.25, z); scene.add(pt);
  return { sp, pt, bulbo };
}
/* holofote de teto (fábrica, escritório): caixa metálica, disco emissor e spot */
export function holofote(scene, x, y, z, alvo, { k = 30, cor = '#fff1dc', angulo = 0.6, sombra = false } = {}) {
  const g = new THREE.Group(); g.position.set(x, y, z); scene.add(g);
  const corpo = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.3, 0.3, 20, 1, true), new THREE.MeshStandardMaterial({ color: '#2a2c30', metalness: 0.7, roughness: 0.4, side: THREE.DoubleSide })); g.add(corpo);
  const disco = new THREE.Mesh(new THREE.CircleGeometry(0.26, 20), emissor('#fff6e6', 12)); disco.rotation.x = Math.PI / 2; disco.position.y = -0.14; g.add(disco);
  const sp = new THREE.SpotLight(cor, k, 30, angulo, 0.6, 1.2); sp.position.set(x, y - 0.2, z); sp.target.position.set(...alvo);
  if (sombra) { sp.castShadow = true; sp.shadow.mapSize.set(2048, 2048); sp.shadow.bias = -0.0008; sp.shadow.normalBias = 0.03; }
  scene.add(sp, sp.target); return { g, sp, disco };
}

/* carro do povo em 3D: carroceria arredondada (esferas achatadas), janelas, rodas, faróis */
export function carro3D(cor = '#c8242a') {
  const g = new THREE.Group();
  const pint = new THREE.MeshPhysicalMaterial({ color: cor, roughness: 0.25, metalness: 0.3, clearcoat: 1, clearcoatRoughness: 0.08 });
  const corpo = new THREE.Mesh(new THREE.SphereGeometry(1, 40, 24), pint); corpo.scale.set(1.95, 0.62, 0.8); corpo.position.y = 0.62; g.add(corpo);
  const cab = new THREE.Mesh(new THREE.SphereGeometry(1, 40, 24, 0, Math.PI * 2, 0, Math.PI / 2), pint); cab.scale.set(1.2, 0.62, 0.72); cab.position.set(-0.1, 0.95, 0); g.add(cab);
  const vid = new THREE.MeshStandardMaterial({ color: '#9ac6e0', roughness: 0.05, metalness: 0.6, emissive: '#1a3a5a', emissiveIntensity: 0.3 });
  for (const s of [-1, 1]) { const j = new THREE.Mesh(new THREE.PlaneGeometry(1.2, 0.3), vid); j.position.set(-0.1, 1.17, s * 0.665); j.rotation.y = s > 0 ? 0 : Math.PI; g.add(j); }
  const pneu = new THREE.MeshStandardMaterial({ color: '#141416', roughness: 0.8 }), calota = new THREE.MeshStandardMaterial({ color: '#d8d8dc', roughness: 0.2, metalness: 0.9 });
  for (const [x, z] of [[-1.15, 0.62], [1.15, 0.62], [-1.15, -0.62], [1.15, -0.62]]) { const w = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.36, 0.24, 28), pneu); w.rotation.x = Math.PI / 2; w.position.set(x, 0.36, z); g.add(w); const cc = new THREE.Mesh(new THREE.CircleGeometry(0.17, 20), calota); cc.position.set(x, 0.36, z + Math.sign(z) * 0.125); if (z < 0) cc.rotation.y = Math.PI; g.add(cc); }
  const farois = [];
  for (const z of [-0.42, 0.42]) { const f = new THREE.Mesh(new THREE.SphereGeometry(0.11, 16, 12), emissor('#fff2c8', 3)); f.position.set(1.72, 0.82, z); g.add(f); farois.push(f); }
  const para = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.08, 1.5), calota); para.position.set(1.92, 0.42, 0); g.add(para);
  const para2 = para.clone(); para2.position.x = -1.92; g.add(para2);
  g.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
  g.scale.setScalar(0.85);
  return { g, farois };
}
/* jipe militar oliva, sem marcas: caixa aberta, para-brisa rebatível, estepe, faróis fortes */
export function jipe3D() {
  const g = new THREE.Group(), cx = caixaEm(g);
  const oliva = new THREE.MeshStandardMaterial({ color: '#5a5e38', roughness: 0.75, metalness: 0.1 });
  const esc = new THREE.MeshStandardMaterial({ color: '#2a2c22', roughness: 0.8 });
  cx(3.2, 0.55, 1.5, oliva, 0, 0.75, 0); cx(1.0, 0.35, 1.5, oliva, 1.25, 1.12, 0); cx(0.06, 0.55, 1.4, esc, 0.45, 1.45, 0);
  for (const s of [-1, 1]) cx(1.5, 0.1, 0.12, oliva, -0.6, 1.08, s * 0.7);
  cx(0.5, 0.5, 1.3, esc, -0.6, 1.1, 0);
  const pneu = new THREE.MeshStandardMaterial({ color: '#141416', roughness: 0.85 });
  for (const [x, z] of [[-1.05, 0.8], [1.05, 0.8], [-1.05, -0.8], [1.05, -0.8]]) { const w = new THREE.Mesh(new THREE.CylinderGeometry(0.4, 0.4, 0.3, 24), pneu); w.rotation.x = Math.PI / 2; w.position.set(x, 0.4, z); g.add(w); }
  const est = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.36, 0.22, 24), pneu); est.rotation.z = Math.PI / 2; est.position.set(1.72, 1.0, 0); g.add(est);
  const farois = [];
  for (const z of [-0.5, 0.5]) { const f = new THREE.Mesh(new THREE.SphereGeometry(0.12, 16, 12), emissor('#fff2c8', 10)); f.position.set(1.62, 1.12, z); g.add(f); farois.push(f); }
  g.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
  g.scale.setScalar(0.8);
  return { g, farois };
}
/* mala com etiqueta */
export function mala(cor = '#6a4a2a') {
  const g = new THREE.Group(), cx = caixaEm(g);
  cx(0.5, 0.36, 0.16, new THREE.MeshStandardMaterial({ color: cor, roughness: 0.6 }), 0, 0.18, 0);
  cx(0.16, 0.04, 0.04, new THREE.MeshStandardMaterial({ color: '#2a1a10' }), 0, 0.38, 0);
  for (const x of [-0.2, 0.2]) cx(0.03, 0.37, 0.17, new THREE.MeshStandardMaterial({ color: '#c9a23a', metalness: 0.6, roughness: 0.4 }), x, 0.18, 0);
  return g;
}

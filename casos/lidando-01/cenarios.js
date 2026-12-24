/* Cenários do caso: quarto (parede azul e varal de luzinhas), cama, cozinha e banheiro. Personagem fica em z=0; parede atrás em z negativo. */
import { THREE, box, sph, cyl, capsule, torus, grp, plane, ctex, rnd, setSeed } from '../../nucleo/core.js';
import { M, S, celular, colher } from './pecas.js'; import { COR } from './estilo.js';
const base = M(COR.parede, { roughness: 0.95 });
function parede(g, cor, z = -3.2) { plane(40, 24, M(cor, { roughness: 0.95 }), { parent: g, pos: [0, 8, z] }); }
function chao(g, mat) { plane(40, 30, mat, { parent: g, pos: [0, 0, 5], rot: [-Math.PI / 2, 0, 0] }); }
function varal(g, y, z) { const cores = ['#ffe9a6', '#ffc2d2', '#cdeee4'], P = []; for (let i = 0; i <= 34; i++) { const x = -8.5 + i * 0.5, v = ((x + 40) % 4.25) / 4.25; const yy = y - Math.sin(v * Math.PI) * 0.42; P.push(new THREE.Vector3(x, yy, z)); }
  const c = new THREE.CatmullRomCurve3(P); const t = new THREE.Mesh(new THREE.TubeGeometry(c, 200, 0.016, 6), M('#e9e5dc')); g.add(t);
  g.userData.luz = P.map((p, i) => { const m = new THREE.MeshStandardMaterial({ color: cores[i % 3], emissive: cores[i % 3], emissiveIntensity: 0.55, roughness: 0.5 }); return sph(0.088, m, { ...S, parent: g, pos: [p.x, p.y - 0.1, p.z + 0.04], cast: false }); }); }
function quadro(g, x, y, w, h, cor, arte) { box(w, h, 0.1, M('#f6f1e6'), { ...S, parent: g, pos: [x, y, -3.1], r: 0.03 }); box(w - 0.16, h - 0.16, 0.05, M(cor), { ...S, parent: g, pos: [x, y, -3.05], r: 0.01 }); if (arte) arte(grp(g, [x, y, -3.0])); }
export function quarto() { const g = new THREE.Group(); parede(g, COR.parede); chao(g, M('#d9c3a0')); varal(g, 7.35, -3.0); box(40, 0.4, 0.14, M('#eee7d8'), { ...S, parent: g, pos: [0, 0.2, -3.1], r: 0.03 });
  quadro(g, -2.75, 5.6, 1.25, 1.7, '#f0a9b4', a => { sph(0.3, M('#fff3df'), { ...S, parent: a, scl: [1, 1, 0.12] }); }); quadro(g, 2.7, 6.0, 1.2, 1.5, '#f2d888', a => { for (let i = 0; i < 3; i++) box(0.65, 0.09, 0.03, M('#d79a5b'), { ...S, parent: a, pos: [0, 0.25 - i * 0.25, 0], r: 0.01 }); }); quadro(g, 2.75, 4.05, 1.1, 1.35, '#c3b0e2');
  /* cômoda com planta */
  box(1.9, 1.9, 1.0, M('#e3c493'), { ...S, parent: g, pos: [-3.3, 0.95, -2.5], r: 0.06 }); for (const y of [0.6, 1.35]) { box(1.6, 0.6, 0.06, M('#eed3a7'), { ...S, parent: g, pos: [-3.3, y, -1.98], r: 0.03 }); sph(0.07, M('#a97b46'), { ...S, parent: g, pos: [-3.3, y, -1.92] }); }
  cyl(0.3, 0.22, 0.45, M('#f3a98a'), { ...S, parent: g, pos: [-3.1, 2.12, -2.4] }); setSeed(5); for (let i = 0; i < 11; i++) { const a = i * 0.9, l = sph(0.2, M(i % 2 ? '#7fb98a' : '#649f74'), { ...S, parent: g, pos: [-3.1 + Math.cos(a) * 0.3, 2.65 + rnd() * 0.55, -2.4 + Math.sin(a) * 0.22], scl: [0.6, 1.5, 0.6], rot: [Math.sin(a) * 0.5, 0, -Math.cos(a) * 0.6] }); }
  return g; }
export function mesa(texCel) { const g = new THREE.Group(); box(7.6, 0.3, 4.2, M(COR.mesa, { roughness: 0.8 }), { ...S, parent: g, pos: [0, 2.0, 2.85], r: 0.12 }); box(7.4, 2.0, 3.9, M('#b9a7d0', { roughness: 0.85 }), { ...S, parent: g, pos: [0, 0.95, 2.85], r: 0.1 }); const c = celular(texCel); c.scale.setScalar(0.5); c.rotation.set(-Math.PI / 2, 0, -0.35); c.position.set(0.62, 2.18, 2.0); g.add(c); g.userData.cel = c; return g; }
export function cama() { const g = new THREE.Group(); parede(g, COR.parede); box(9, 0.55, 0.45, M('#dfb983'), { ...S, parent: g, pos: [0, 6.1, -1.75], r: 0.16 }); box(8.6, 5.6, 0.25, M('#e8c894'), { ...S, parent: g, pos: [0, 3.2, -1.85], r: 0.06 });
  const f = M('#fbf7f2', { roughness: 0.95 }); box(4.3, 2.9, 0.95, f, { ...S, parent: g, pos: [0, 4.05, -1.2], r: 0.45, rot: [-0.08, 0, 0] });
  box(9, 1.0, 6, f, { ...S, parent: g, pos: [0, 0.9, 1.5], r: 0.3 }); 
  return g; }
export function edredom(g) { box(7.4, 1.0, 4.2, M('#f3c9d6', { roughness: 0.95 }), { ...S, parent: g, pos: [0, 2.0, 2.3], r: 0.45 }); box(7.5, 0.5, 0.8, M('#fdf1f3', { roughness: 0.95 }), { ...S, parent: g, pos: [0, 2.35, 0.75], r: 0.24 }); }
export function cozinha() { const g = new THREE.Group(); parede(g, COR.parede); chao(g, M(COR.piso));
  const az = ctex(1024, 512, (x, w, h) => { x.fillStyle = '#c9c2b4'; x.fillRect(0, 0, w, h); setSeed(3); for (let r = 0; r < 8; r++) for (let c = -1; c < 9; c++) { const v = 232 + rnd() * 12; x.fillStyle = `rgb(${v},${v - 3},${v - 10})`; x.fillRect(c * 128 + (r % 2) * 64 + 4, r * 64 + 4, 120, 56); } }, { rep: [5, 1] });
  plane(14, 1.9, new THREE.MeshStandardMaterial({ map: az, roughness: 0.4 }), { parent: g, pos: [-2.2, 3.55, -3.15] });
  const ar = M(COR.armario), cl = M('#e8dcc4'); box(14, 1.75, 1.0, ar, { ...S, parent: g, pos: [-3.2, 5.25, -2.7], r: 0.05 }); for (let i = 0; i < 6; i++) { box(1.95, 1.5, 0.08, cl, { ...S, parent: g, pos: [-8 + i * 2.15, 5.25, -2.18], r: 0.04 }); capsule(0.035, 0.28, M('#b08b55'), { ...S, parent: g, pos: [-7.25 + i * 2.15, 4.85, -2.1] }); }
  box(14, 2.3, 1.3, ar, { ...S, parent: g, pos: [-3.2, 1.2, -2.5], r: 0.05 }); box(14.1, 0.2, 1.5, M('#f3efe8', { roughness: 0.35 }), { ...S, parent: g, pos: [-3.2, 2.45, -2.45], r: 0.06 }); for (let i = 0; i < 6; i++) { box(1.95, 1.8, 0.08, cl, { ...S, parent: g, pos: [-8 + i * 2.15, 1.25, -1.83], r: 0.04 }); capsule(0.035, 0.3, M('#b08b55'), { ...S, parent: g, pos: [-8 + i * 2.15, 1.95, -1.76], rot: [0, 0, Math.PI / 2] }); }
  /* geladeira */
  box(2.0, 6.0, 1.5, M('#bfe0ee', { roughness: 0.35 }), { ...S, parent: g, pos: [5.0, 3.0, -2.35], r: 0.16 }); box(2.02, 0.05, 1.52, M('#8fb6c6'), { ...S, parent: g, pos: [5.0, 4.0, -2.35], r: 0.01 }); for (const [y, l] of [[4.6, 0.5], [3.0, 0.9]]) capsule(0.05, l, M('#f4f4f2'), { ...S, parent: g, pos: [4.2, y, -1.52] }); box(0.3, 0.36, 0.03, M('#ffe27a'), { ...S, parent: g, pos: [5.2, 4.7, -1.58], r: 0.01 }); sph(0.07, M('#f2788c'), { ...S, parent: g, pos: [5.2, 4.88, -1.55] });
  /* pote, cafeteira */
  cyl(0.3, 0.3, 0.55, M('#f0a9b4'), { ...S, parent: g, pos: [-3.0, 2.85, -2.4] }); cyl(0.32, 0.32, 0.1, M('#f6efe2'), { ...S, parent: g, pos: [-3.0, 3.17, -2.4] }); box(0.7, 0.95, 0.6, M('#e8705a', { roughness: 0.35 }), { ...S, parent: g, pos: [2.9, 3.03, -2.5], r: 0.12 });
  return g; }
export function mesaCozinha() { const g = new THREE.Group(), m = M('#e9d3ad'); box(4.6, 0.22, 2.1, m, { ...S, parent: g, pos: [0, 1.95, 1.75], r: 0.09 }); for (const x of [-2.05, 2.05]) for (const z of [0.95, 2.55]) cyl(0.09, 0.075, 1.85, M('#d9bd90'), { ...S, parent: g, pos: [x, 0.93, z] }); return g; }
export function banheiro() { const g = new THREE.Group(); const az = ctex(512, 512, (x, w, h) => { x.fillStyle = '#dfe9e1'; x.fillRect(0, 0, w, h); setSeed(9); for (let r = 0; r < 4; r++) for (let c = 0; c < 4; c++) { const v = rnd() * 8; x.fillStyle = `rgb(${172 + v},${208 + v},${190 + v})`; x.fillRect(c * 128 + 5, r * 128 + 5, 118, 118); } }, { rep: [9, 5.4] });
  plane(30, 18, new THREE.MeshStandardMaterial({ map: az, roughness: 0.35 }), { parent: g, pos: [0, 8, -3.2] });
  const ch = ctex(512, 512, (x) => { for (let r = 0; r < 4; r++) for (let c = 0; c < 4; c++) { x.fillStyle = (r + c) % 2 ? '#cfe0e8' : '#f4f3ee'; x.fillRect(c * 128, r * 128, 128, 128); } }, { rep: [9, 9] }); plane(30, 30, new THREE.MeshStandardMaterial({ map: ch, roughness: 0.4 }), { parent: g, pos: [0, 0, 8], rot: [-Math.PI / 2, 0, 0] });
  const lou = M('#fbfaf6', { roughness: 0.22, clearcoat: 0.4 }); box(8.4, 2.05, 2.1, lou, { ...S, parent: g, pos: [-0.4, 1.02, -1.95], r: 0.4 }); box(8.6, 0.24, 2.3, lou, { ...S, parent: g, pos: [-0.4, 2.0, -1.95], r: 0.11 });
  box(4.9, 0.09, 2.7, M('#f3b6c4', { roughness: 1 }), { ...S, parent: g, pos: [0, 0.045, 1.35], r: 0.04 });
  /* cortina e prateleira */
  const cr = M('#cdbde0'); for (let i = 0; i < 7; i++) capsule(0.24, 5.4, cr, { ...S, parent: g, pos: [3.55 + i * 0.36, 5.1, -1.6 + (i % 2) * 0.12] }); cyl(0.05, 0.05, 14, M('#d9d6cf', { roughness: 0.3 }), { ...S, parent: g, pos: [0, 8.1, -1.5], rot: [0, 0, Math.PI / 2] });
  box(2.2, 0.12, 0.6, M('#e7cfa4'), { ...S, parent: g, pos: [-2.6, 4.9, -2.9], r: 0.03 }); [['#f0a9b4', 0.5], ['#f2d888', 0.36], ['#a9cfe6', 0.6]].forEach(([c, h], i) => { cyl(0.15, 0.17, h, M(c), { ...S, parent: g, pos: [-3.2 + i * 0.55, 4.97 + h / 2, -2.85] }); cyl(0.07, 0.07, 0.12, M('#fbf8f0'), { ...S, parent: g, pos: [-3.2 + i * 0.55, 5.02 + h, -2.85] }); });
  return g; }

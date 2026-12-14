import { THREE, T, B, OUTLINE, addOutline, box, cyl, sph, capsule, cone, lathe, torus, grp, plane, ctex, sign, Tube, lerp, rnd, setSeed } from './core.js';
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const tube = (pts, r, color, o = {}) => { const c = new THREE.CatmullRomCurve3(pts.map(p => V(...p))); const m = new THREE.Mesh(new THREE.TubeGeometry(c, o.seg || 24, r, 8, false), T(color)); m.castShadow = true; if (o.out !== false) addOutline(m); if (o.parent) o.parent.add(m); return m; };

/* palette from the reference */
export const C = { sky: '#8ccbf0', sand: '#f2b778', sandDark: '#e19a5c', hill: '#e9a768', hillDark: '#d98f52', pile: '#c9783f', pit: ['#eda865', '#e0904f', '#d27c43', '#c46b3a', '#b45f33'], yellow: '#f6c21a', black: '#1c1c22', white: '#f4f2ec', blueRoof: '#2f5fa8', window: '#77a9dc', green: '#1f7a3e', steel: '#3a3f4a', rock: '#a46a3f' };

export function skyTile() { const g = new THREE.Group(); g.userData.bg = C.sky; return g; }
export function hill(w = 10, h = 4, color = C.hill) { const g = new THREE.Group(); const m = sph(1, color, { parent: g, seg: 40, seg2: 20, theta: Math.PI / 2 }); m.scale.set(w / 2, h, w / 3); return g; }
export function pile(r = 2, h = 1.6) { const g = new THREE.Group(); cone(r, h, C.pile, { parent: g, pos: [0, h / 2, 0], seg: 36 }); return g; }
export function groundTile() { const g = new THREE.Group(); plane(6, 6, T(C.sand), { parent: g, rot: [-Math.PI / 2, 0, 0] }); return g; }
export function cracksTex(base, n = 40) {
  return ctex(1024, 128, (x, w, h) => { x.fillStyle = base; x.fillRect(0, 0, w, h); x.strokeStyle = 'rgba(40,20,10,0.85)'; x.lineWidth = 2; x.lineCap = 'round'; setSeed(9);
    for (let i = 0; i < n; i++) { let px = rnd() * w, py = h * (0.15 + rnd() * 0.3); x.beginPath(); x.moveTo(px, py); for (let k = 0; k < 4; k++) { px += (rnd() - 0.5) * 18; py += 10 + rnd() * 18; x.lineTo(px, py); } x.stroke(); }
    x.strokeStyle = 'rgba(40,20,10,0.5)'; x.lineWidth = 1.5; for (let i = 0; i < 3; i++) { x.beginPath(); x.moveTo(0, h * (0.55 + i * 0.12)); for (let k = 0; k <= 32; k++) x.lineTo(k * 32, h * (0.55 + i * 0.12) + Math.sin(k * 1.7 + i) * 3); x.stroke(); }
  }, { rep: [6, 1] });
}
export function pit(R = 8, steps = 5, dh = 1.1) {
  const g = new THREE.Group(); const dr = R / (steps + 1.0) / 0.55 * 0.55;
  for (let i = 0; i < steps; i++) {
    const r = R - i * dr * 0.55, y = -i * dh;
    const ri = r - dr * 0.55;
    const fl = new THREE.Mesh(new THREE.RingGeometry(ri, r, 96), T(C.pit[i], { side: THREE.DoubleSide })); fl.rotation.x = -Math.PI / 2; fl.position.y = y; fl.receiveShadow = true; g.add(fl);
    const wall = new THREE.Mesh(new THREE.CylinderGeometry(ri, ri, dh, 96, 1, true), T('#ffffff', { map: cracksTex(C.pit[Math.min(i + 1, 4)]), side: THREE.BackSide })); wall.position.y = y - dh / 2; g.add(wall);
    for (const rr of [ri]) { const lip = new THREE.Mesh(new THREE.TorusGeometry(rr, 0.025, 4, 120), B('#1c1c22')); lip.rotation.x = Math.PI / 2; lip.position.y = y + 0.01; g.add(lip); }
  }
  const bot = new THREE.Mesh(new THREE.CircleGeometry(R - steps * dr * 0.55 + 0.01, 64), T('#a95a2f')); bot.rotation.x = -Math.PI / 2; bot.position.y = -steps * dh; g.add(bot);
  return g;
}
export function rock(r = 0.25, color = C.rock, s = 1) {
  const g = new THREE.DodecahedronGeometry(r, 0); const p = g.attributes.position; setSeed(s * 31 + 7); const m = new Map();
  for (let i = 0; i < p.count; i++) { const k = `${p.getX(i).toFixed(3)},${p.getY(i).toFixed(3)},${p.getZ(i).toFixed(3)}`; if (!m.has(k)) m.set(k, 0.88 + rnd() * 0.2); const f = m.get(k); p.setXYZ(i, p.getX(i) * f, p.getY(i) * f * 0.9, p.getZ(i) * f); }
  g.computeVertexNormals(); const mesh = new THREE.Mesh(g, T(color, { flatShading: true })); mesh.castShadow = mesh.receiveShadow = true; addOutline(mesh, true);
  const edges = new THREE.LineSegments(new THREE.EdgesGeometry(g, 20), new THREE.LineBasicMaterial({ color: '#5a3518', transparent: true, opacity: 0.55 })); mesh.add(edges); return mesh;
}
export function dumpTruck(load = true) {
  const g = new THREE.Group(); const Y = C.yellow;
  box(1.9, 0.25, 3.0, '#2a2a2e', { parent: g, pos: [0, 0.62, 0], r: 0.03 });
  const s = new THREE.Shape(); s.moveTo(-1.35, 0); s.lineTo(1.3, 0); s.lineTo(1.45, 0.95); s.lineTo(-1.5, 1.05); s.closePath();
  const bg = new THREE.ExtrudeGeometry(s, { depth: 2.0, bevelEnabled: false }); bg.translate(0, 0, -1.0); bg.rotateY(Math.PI / 2);
  const bed = new THREE.Mesh(bg, T(Y)); bed.position.set(0, 0.85, -0.35); bed.castShadow = true; addOutline(bed, true); g.add(bed);
  for (let i = 0; i < 3; i++) box(0.06, 0.8, 0.06, '#d9a50f', { parent: g, pos: [1.01, 1.3, -1.3 + i * 0.9], r: 0.01, out: false });
  box(2.06, 0.12, 0.7, Y, { parent: g, pos: [0, 1.95, 1.25], r: 0.03 });
  box(0.75, 0.7, 0.8, Y, { parent: g, pos: [-0.55, 1.2, 1.25], r: 0.06 }); box(0.6, 0.35, 0.02, '#3b5d7e', { parent: g, pos: [-0.55, 1.3, 1.66], out: false, r: 0 });
  box(1.8, 0.65, 0.5, Y, { parent: g, pos: [0, 1.05, 1.45], r: 0.06 });
  for (const [x, z] of [[-0.95, 1.05], [0.95, 1.05], [-0.95, -0.95], [0.95, -0.95]]) { const w = grp(g, [x, 0.55, z]); cyl(0.55, 0.55, 0.45, '#1f1f23', { parent: w, rot: [0, 0, Math.PI / 2], seg: 28 }); cyl(0.3, 0.3, 0.47, Y, { parent: w, rot: [0, 0, Math.PI / 2], seg: 18, out: false }); for (let k = 0; k < 5; k++) sph(0.04, '#1f1f23', { parent: w, pos: [Math.sign(x) * 0.24, Math.cos(k * 1.257) * 0.17, Math.sin(k * 1.257) * 0.17], out: false }); }
  if (load) { const l = sph(1, '#a7703f', { parent: g, pos: [0, 1.55, -0.35], seg: 24, theta: Math.PI / 2 }); l.scale.set(0.85, 0.45, 1.25); for (let i = 0; i < 5; i++) { const r = rock(0.13, '#8f5a33', i + 3); r.position.set(-0.4 + i * 0.2, 1.85 + (i % 2) * 0.06, -0.9 + i * 0.3); g.add(r); } }
  return g;
}
export function pickup() {
  const g = new THREE.Group(); const W = '#f2f2f2';
  box(1.7, 0.45, 3.6, W, { parent: g, pos: [0, 0.62, 0], r: 0.1 }); box(1.55, 0.6, 1.5, W, { parent: g, pos: [0, 1.15, 0.35], r: 0.12 });
  box(1.3, 0.38, 0.02, '#3b5d7e', { parent: g, pos: [0, 1.2, 1.11], out: false, r: 0 }); for (const s of [-1, 1]) box(0.02, 0.38, 1.1, '#3b5d7e', { parent: g, pos: [s * 0.78, 1.2, 0.35], out: false, r: 0 });
  box(1.1, 0.12, 0.25, '#1c1c22', { parent: g, pos: [0, 1.5, 0.3], r: 0.03 }); for (const s of [-1, 1]) box(0.3, 0.13, 0.26, '#f2a21b', { parent: g, pos: [s * 0.3, 1.52, 0.3], r: 0.03, out: false });
  for (const s of [-1, 1]) { sph(0.07, B('#fff6c8'), { parent: g, pos: [s * 0.6, 0.72, 1.81], out: false }); box(0.12, 0.08, 0.02, '#d33', { parent: g, pos: [s * 0.65, 0.72, -1.81], out: false, r: 0 }); }
  for (const [x, z] of [[-0.85, 1.15], [0.85, 1.15], [-0.85, -1.15], [0.85, -1.15]]) { cyl(0.35, 0.35, 0.28, '#1f1f23', { parent: g, pos: [x, 0.35, z], rot: [0, 0, Math.PI / 2] }); cyl(0.17, 0.17, 0.3, '#b9bec6', { parent: g, pos: [x, 0.35, z], rot: [0, 0, Math.PI / 2], out: false }); }
  return g;
}
export function genCart() {
  const g = new THREE.Group(); box(1.1, 0.7, 0.75, C.yellow, { parent: g, pos: [0, 0.75, 0], r: 0.06 });
  for (let i = 0; i < 4; i++) box(0.02, 0.4, 0.6, '#c8960e', { parent: g, pos: [0.56, 0.78, 0], out: false, r: 0 }).position.z = -0.22 + i * 0.15;
  box(0.25, 0.2, 0.2, '#2a2a2e', { parent: g, pos: [-0.3, 1.18, 0], r: 0.03 }); cyl(0.04, 0.04, 0.35, '#2a2a2e', { parent: g, pos: [0.3, 1.25, 0.2] });
  for (const s of [-1, 1]) { cyl(0.2, 0.2, 0.1, '#1f1f23', { parent: g, pos: [0.2, 0.2, s * 0.42], rot: [Math.PI / 2, 0, 0] }); }
  tube([[-0.55, 0.55, 0], [-1.0, 0.35, 0], [-1.2, 0.25, 0]], 0.03, '#2a2a2e', { parent: g });
  return g;
}
export function office(w = 6, h = 2.2, d = 2.4, nWin = 5) {
  const g = new THREE.Group(); box(w, h, d, C.white, { parent: g, pos: [0, h / 2, 0], r: 0.03 });
  box(w + 0.25, 0.18, d + 0.25, C.blueRoof, { parent: g, pos: [0, h + 0.09, 0], r: 0.03 });
  for (let i = 0; i < nWin; i++) { const x = -w / 2 + (i + 0.5) * w / nWin; box(0.65, 0.55, 0.03, C.window, { parent: g, pos: [x, h * 0.62, d / 2 + 0.015], r: 0.005 }); }
  box(w, 0.08, d + 0.02, '#d9d6cc', { parent: g, pos: [0, 0.04, 0], out: false, r: 0 });
  return g;
}
export function guardhouse() {
  const g = new THREE.Group(); box(1.3, 1.6, 1.2, C.white, { parent: g, pos: [0, 0.8, 0], r: 0.03 }); box(1.5, 0.14, 1.4, '#2c3340', { parent: g, pos: [0, 1.67, 0], r: 0.02 });
  box(0.9, 0.55, 0.03, C.window, { parent: g, pos: [0, 1.05, 0.615], r: 0.005 }); box(0.03, 0.55, 0.8, C.window, { parent: g, pos: [0.665, 1.05, 0], r: 0.005 }); box(1.32, 0.1, 1.22, '#c9372e', { parent: g, pos: [0, 0.2, 0], r: 0, out: false });
  return g;
}
export function openShed(w = 5, d = 2.2, h = 2.0) { const g = new THREE.Group(); box(w, 0.12, d, '#3a3f4a', { parent: g, pos: [0, h, 0], r: 0.02 }); for (const x of [-w / 2 + 0.1, 0, w / 2 - 0.1]) for (const z of [-d / 2 + 0.1, d / 2 - 0.1]) cyl(0.05, 0.05, h, '#3a3f4a', { parent: g, pos: [x, h / 2, z] }); return g; }
export function waterTank() {
  const g = new THREE.Group(); for (const [x, z] of [[-0.7, -0.7], [0.7, -0.7], [-0.7, 0.7], [0.7, 0.7]]) cyl(0.06, 0.06, 4, '#8a909b', { parent: g, pos: [x, 2, z] });
  for (const y of [1.3, 2.6]) for (const [a, b] of [[[-0.7, -0.7], [0.7, -0.7]], [[0.7, -0.7], [0.7, 0.7]], [[0.7, 0.7], [-0.7, 0.7]], [[-0.7, 0.7], [-0.7, -0.7]]]) tube([[a[0], y, a[1]], [b[0], y, b[1]]], 0.025, '#8a909b', { parent: g, seg: 2 });
  cyl(1.05, 1.05, 1.5, C.white, { parent: g, pos: [0, 4.75, 0], seg: 32 }); cone(1.15, 0.55, '#9aa1ab', { parent: g, pos: [0, 5.78, 0], seg: 32 });
  return g;
}
export function lightTower(h = 5) { const g = new THREE.Group(); cyl(0.06, 0.09, h, '#6f7682', { parent: g, pos: [0, h / 2, 0] }); box(0.9, 0.12, 0.1, '#2a2e36', { parent: g, pos: [0, h, 0], r: 0.02 }); for (let i = 0; i < 4; i++) box(0.17, 0.17, 0.08, B('#fffbe6'), { parent: g, pos: [-0.33 + i * 0.22, h + 0.16, 0.02], r: 0.02 }); box(0.9, 0.28, 0.06, '#2a2e36', { parent: g, pos: [0, h + 0.16, -0.04], r: 0.02 }); return g; }
export function postSign(text = 'SAÍDA', w = 1.6, h = 0.45, o = {}) { const g = new THREE.Group(); const H = o.h || 2.2; sign(text, w, h, { parent: g, pos: [0, H, 0], bg: o.bg || C.green, fg: o.fg || '#fff', borderW: o.borderW ?? 10, border: o.border || '#ffffff', frame: false }); for (const s of [-1, 1]) cyl(0.04, 0.04, H, o.post || '#2c3038', { parent: g, pos: [s * w * 0.38, H / 2 - h / 2, -0.03] }); return g; }
export function portal(w = 3.2, h = 3.4) { const g = new THREE.Group(); for (const s of [-1, 1]) box(0.22, h, 0.22, C.steel, { parent: g, pos: [s * w / 2, h / 2, 0], r: 0.02 }); box(w + 0.22, 0.2, 0.22, C.steel, { parent: g, pos: [0, h, 0], r: 0.02 }); return g; }
export function wireFence(len = 6, h = 1.4, n = 3) { const g = new THREE.Group(); const k = Math.round(len / 2); for (let i = 0; i <= k; i++) cyl(0.035, 0.035, h, '#7d838f', { parent: g, pos: [-len / 2 + i * len / k, h / 2, 0] }); for (let j = 0; j < n; j++) { const y = h * (0.35 + j * 0.3); const w = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, len, 4), B('#2a2a2e')); w.rotation.z = Math.PI / 2; w.position.y = y; g.add(w); } return g; }
const MESH = ctex(256, 256, (x, w, h) => { x.clearRect(0, 0, w, h); x.strokeStyle = 'rgba(70,76,88,1)'; x.lineWidth = 2.4; for (let i = -8; i < 16; i++) { x.beginPath(); x.moveTo(i * 32, 0); x.lineTo(i * 32 + 256, 256); x.stroke(); x.beginPath(); x.moveTo(i * 32, 256); x.lineTo(i * 32 + 256, 0); x.stroke(); } });
MESH.wrapS = MESH.wrapT = THREE.RepeatWrapping;
export function meshFence(len = 4, h = 2.6) {
  const g = new THREE.Group(); const t = MESH.clone(); t.needsUpdate = true; t.repeat.set(len / 0.5, h / 0.5);
  const m = new THREE.Mesh(new THREE.PlaneGeometry(len, h), new THREE.MeshBasicMaterial({ map: t, transparent: true, alphaTest: 0.3, side: THREE.DoubleSide })); m.position.y = h / 2; g.add(m);
  for (const s of [-1, 1]) box(0.14, h + 0.1, 0.14, C.steel, { parent: g, pos: [s * len / 2, (h + 0.1) / 2, 0], r: 0.01 });
  box(len + 0.14, 0.12, 0.12, C.steel, { parent: g, pos: [0, h + 0.05, 0], r: 0.01 }); return g;
}
export function conveyor(len = 6) {
  const g = new THREE.Group(); const Y = C.yellow;
  for (const s of [-1, 1]) box(len, 0.14, 0.08, Y, { parent: g, pos: [0, 0.95, s * 0.45], r: 0.02 });
  box(len, 0.06, 0.82, '#23242b', { parent: g, pos: [0, 0.97, 0], r: 0.01 });
  const n = Math.round(len / 1.5); for (let i = 0; i <= n; i++) { const x = -len / 2 + i * len / n; for (const s of [-1, 1]) box(0.07, 0.95, 0.07, Y, { parent: g, pos: [x, 0.47, s * 0.45], r: 0.01 }); box(0.06, 0.06, 0.9, Y, { parent: g, pos: [x, 0.3, 0], r: 0.01, out: false }); }
  box(len, 0.05, 0.05, Y, { parent: g, pos: [0, 0.3, 0.45], r: 0.01 }); box(len, 0.05, 0.05, Y, { parent: g, pos: [0, 0.3, -0.45], r: 0.01 });
  return g;
}
export function crate(s = 0.5) { const g = new THREE.Group(); box(s, s, s, '#a8743f', { parent: g, pos: [0, s / 2, 0], r: 0.015 }); for (const y of [0.12, 0.88]) box(s * 1.01, s * 0.08, s * 1.01, '#8a5c30', { parent: g, pos: [0, s * y, 0], r: 0, out: false }); return g; }
export function diamond(size = 0.12, color = '#9fd8f5') {
  const pts = [[0, -0.85], [0.66, -0.05], [1.0, 0.1], [0.92, 0.24], [0.6, 0.42], [0, 0.42]].map(p => new THREE.Vector2(p[0] * size, p[1] * size));
  const g = new THREE.LatheGeometry(pts, 10); g.computeVertexNormals();
  const m = new THREE.Mesh(g, T(color, { flatShading: true, emissive: new THREE.Color('#cfefff').multiplyScalar(0.15) })); m.castShadow = true; addOutline(m, true);
  m.add(new THREE.LineSegments(new THREE.EdgesGeometry(g, 15), new THREE.LineBasicMaterial({ color: '#4d8fb8', transparent: true, opacity: 0.6 }))); return m;
}
export function sparkle(size = 0.5) {
  const t = ctex(256, 256, (x) => { x.translate(128, 128); x.fillStyle = '#ffffff'; x.shadowColor = '#ffffff'; x.shadowBlur = 12; for (let i = 0; i < 4; i++) { x.rotate(Math.PI / 2); x.beginPath(); x.moveTo(0, -120); x.quadraticCurveTo(14, -14, 0, 0); x.quadraticCurveTo(-14, -14, 0, -120); x.fill(); } x.beginPath(); x.arc(0, 0, 10, 0, 7); x.fill(); });
  const m = new THREE.Mesh(new THREE.PlaneGeometry(size, size), new THREE.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false })); m.renderOrder = 50; return m;
}

/* ---------------- personagem base ---------------- */
export function worker(o = {}) {
  const skin = o.skin || '#e1a87c', g = new THREE.Group(); const root = grp(g);
  const shirt = ctex(64, 512, (x, w, h) => { for (let i = 0; i < 16; i++) { x.fillStyle = i % 2 ? '#1d1d22' : '#f3f3f0'; x.fillRect(0, i * h / 16, w, h / 16 + 1); } });
  const sleeve = ctex(64, 256, (x, w, h) => { for (let i = 0; i < 8; i++) { x.fillStyle = i % 2 ? '#1d1d22' : '#f3f3f0'; x.fillRect(0, i * h / 8, w, h / 8 + 1); } });
  /* legs */
  for (const s of [-1, 1]) { tube([[s * 0.11, 0.95, 0], [s * 0.115, 0.5, 0.02], [s * 0.12, 0.1, 0]], 0.085, '#24252d', { parent: root }); box(0.17, 0.12, 0.3, '#3b2a20', { parent: root, pos: [s * 0.12, 0.06, 0.05], r: 0.05 }); }
  /* torso: barrel cylinder, striped */
  const tor = lathe([[0, 0.88], [0.2, 0.88], [0.215, 0.95], [0.22, 1.2], [0.22, 1.42], [0.2, 1.5], [0.14, 1.54], [0, 1.55]], T('#ffffff', { map: shirt }), { parent: root, seg: 32 }); tor.scale.z = 0.82;
  const vt = ctex(256, 256, (x, w, h) => { x.fillStyle = '#ff7f11'; x.fillRect(0, 0, w, h); x.fillStyle = '#eceae4'; x.fillRect(0, h * 0.24, w, h * 0.12); x.fillRect(0, h * 0.56, w, h * 0.12); x.fillStyle = 'rgba(120,50,0,0.6)'; x.fillRect(w * 0.245, 0, w * 0.02, h); });
  const vest = lathe([[0.232, 0.9], [0.236, 1.0], [0.236, 1.35], [0.232, 1.4]], T('#ffffff', { map: vt, side: THREE.DoubleSide }), { parent: root, seg: 32 }); vest.scale.z = 0.84;
  /* head */
  const head = grp(root, [0, 1.76, 0.0]);
  const ht = ctex(256, 256, (x, w, h) => { x.fillStyle = skin; x.fillRect(0, 0, w, h); const gr = x.createLinearGradient(0, h * 0.55, 0, h * 0.75); gr.addColorStop(0, skin); gr.addColorStop(1, '#b98863'); x.fillStyle = gr; x.fillRect(0, h * 0.55, w, h * 0.45); });
  const hm = sph(0.19, T('#ffffff', { map: ht }), { parent: head, seg: 36, seg2: 24 }); hm.scale.set(1, 1.12, 0.95); hm.rotation.y = -Math.PI / 2;
  sph(0.055, skin, { parent: head, pos: [0, -0.03, 0.19] }).scale.set(1, 0.9, 1);
  for (const s of [-1, 1]) sph(0.04, skin, { parent: head, pos: [s * 0.185, -0.01, -0.01] }).scale.set(0.5, 1, 0.8);
  const mask = cyl(0.196, 0.196, 0.085, T('#18181c', { side: THREE.DoubleSide }), { parent: head, pos: [0, 0.035, 0], open: true, out: false, seg: 36 }); mask.scale.z = 0.96;
  for (const s of [-1, 1]) { const e = sph(0.048, '#ffffff', { parent: head, pos: [s * 0.07, 0.035, 0.17] }); e.scale.set(1, 1, 0.7); sph(0.024, '#111114', { parent: head, pos: [s * 0.065, 0.03, 0.205], out: false }); }
  const mouth = tube([[-0.06, -0.085, 0.172], [0, -0.115, 0.18], [0.065, -0.08, 0.17]], 0.009, '#3a1b12', { parent: head, out: false });
  /* hard hat */
  const hh = sph(0.215, C.yellow, { parent: head, pos: [0, 0.06, -0.01], theta: Math.PI / 2, seg: 36 }); hh.scale.set(1, 1.0, 1.02);
  cyl(0.29, 0.29, 0.025, C.yellow, { parent: head, pos: [0, 0.065, 0.01], seg: 40 }); sph(0.035, C.yellow, { parent: head, pos: [0, 0.285, 0] }).scale.set(1, 1.3, 1);
  /* arms */
  const glove = (pos, rot) => { const h = grp(root, pos, rot); sph(0.07, '#18181c', { parent: h }).scale.set(0.8, 1.15, 0.6); capsule(0.024, 0.04, '#18181c', { parent: h, pos: [0.045, 0.02, 0.03], rot: [0, 0, -0.7] }); return h; };
  tube([[0.24, 1.42, 0], [0.36, 1.15, 0.12], [0.24, 1.6, 0.27]], 0.06, '#ffffff', { parent: root }).material = T('#ffffff', { map: sleeve });
  glove([0.22, 1.68, 0.28], [0.3, 0, 0.5]);
  tube([[-0.24, 1.42, 0], [-0.3, 1.18, 0.05], [-0.26, 0.98, 0.32]], 0.06, '#ffffff', { parent: root }).material = T('#ffffff', { map: sleeve });
  glove([-0.26, 0.92, 0.36], [0.6, 0, 0]);
  for (const s of [-1, 1]) sph(0.07, T('#ffffff', { map: sleeve }), { parent: root, pos: [s * 0.24, 1.42, 0], out: false });
  if (o.diamond !== false) { const d = diamond(0.1); d.position.set(0.24, 1.8, 0.3); d.rotation.set(0.3, 0.4, 0.2); root.add(d); }
  return g;
}

/* ================= v2 (melhorados) ================= */
export function hill2(w = 14, h = 4.5, color = C.hill) { const g = new THREE.Group(); const m = sph(1, color, { parent: g, seg: 48, seg2: 24, theta: Math.PI / 2 }); m.scale.set(w / 2, h, w / 4.5); const m2 = sph(1, color, { parent: g, pos: [w * 0.28, 0, -0.5], seg: 48, seg2: 24, theta: Math.PI / 2 }); m2.scale.set(w / 3, h * 0.82, w / 5); return g; }
export function pile2(r = 2.2, h = 1.7) { const g = new THREE.Group(); lathe([[r, 0], [r * 0.92, h * 0.07], [r * 0.7, h * 0.28], [r * 0.12, h * 0.9], [0, h]], C.pile, { parent: g, seg: 40 }); for (let i = 0; i < 6; i++) { const k = rock(0.12 + (i % 3) * 0.05, '#a8693c', i + 40); const a = i * 1.1; k.position.set(Math.cos(a) * r * 0.95, 0.06, Math.sin(a) * r * 0.95); g.add(k); } return g; }
export function cracksTex2(base) {
  return ctex(1024, 128, (x, w, h) => { x.fillStyle = base; x.fillRect(0, 0, w, h); setSeed(21); x.strokeStyle = 'rgba(60,28,12,0.9)'; x.lineCap = 'round'; x.lineJoin = 'round';
    for (let i = 0; i < 14; i++) { x.lineWidth = 2.5 + rnd() * 1.5; let px = 30 + i * 70 + rnd() * 30, py = h * (0.1 + rnd() * 0.25); x.beginPath(); x.moveTo(px, py); const n = 2 + Math.floor(rnd() * 3); for (let k = 0; k < n; k++) { px += (rnd() - 0.5) * 22; py += 16 + rnd() * 22; x.lineTo(px, py); } x.stroke(); if (rnd() > 0.5) { x.beginPath(); x.moveTo(px, py); x.lineTo(px + (rnd() - 0.5) * 30, py - 18); x.stroke(); } }
    x.strokeStyle = 'rgba(60,28,12,0.45)'; x.lineWidth = 2; x.beginPath(); x.moveTo(0, h * 0.72); for (let k = 0; k <= 16; k++) x.lineTo(k * 64, h * 0.72 + Math.sin(k * 1.3) * 4); x.stroke();
  }, { rep: [5, 1] });
}
export function pit2(R = 9, steps = 5, dh = 1.2, flat = 0.62) {
  const g = new THREE.Group(); const fw = R / (steps + 1.3);
  for (let i = 0; i < steps; i++) {
    const r = R - i * fw, ri = r - fw * flat, y = -i * dh;
    const fl = new THREE.Mesh(new THREE.RingGeometry(ri, r, 128), T(C.pit[i], { side: THREE.DoubleSide })); fl.rotation.x = -Math.PI / 2; fl.position.y = y; fl.receiveShadow = true; g.add(fl);
    const wall = new THREE.Mesh(new THREE.CylinderGeometry(ri, r - fw, dh, 128, 1, true), T('#ffffff', { map: cracksTex2(C.pit[Math.min(i + 1, 4)]), side: THREE.BackSide })); wall.position.y = y - dh / 2; g.add(wall);
    for (const [rr, yy] of [[ri, y], [r - fw, y - dh]]) { const lip = new THREE.Mesh(new THREE.TorusGeometry(rr, 0.03, 4, 160), B('#1c1c22')); lip.rotation.x = Math.PI / 2; lip.position.y = yy + 0.01; g.add(lip); }
  }
  const rb = R - steps * fw; const bot = new THREE.Mesh(new THREE.CircleGeometry(rb + 0.01, 96), T('#b0602f')); bot.rotation.x = -Math.PI / 2; bot.position.y = -steps * dh; g.add(bot);
  setSeed(3); for (let i = 0; i < 9; i++) { const a = rnd() * 6.28, rr = rnd() * rb * 0.8; const k = rock(0.18 + rnd() * 0.15, '#9a5a30', i + 60); k.position.set(Math.cos(a) * rr, -steps * dh + 0.1, Math.sin(a) * rr); g.add(k); }
  return g;
}
export function dumpTruck2(load = true) {
  const g = new THREE.Group(); const Y = C.yellow, D = '#1d1d22';
  box(1.7, 0.3, 3.2, D, { parent: g, pos: [0, 0.75, 0.05], r: 0.04 });
  /* caçamba: caixa retangular aberta com nervuras e pala sobre a cabine */
  const bed = grp(g, [0, 1.1, -0.25]);
  box(2.1, 0.12, 2.9, Y, { parent: bed, pos: [0, 0, 0], r: 0.03 });
  for (const s of [-1, 1]) { box(0.1, 0.95, 2.9, Y, { parent: bed, pos: [s * 1.0, 0.5, 0], r: 0.03 }); for (let i = 0; i < 4; i++) box(0.05, 0.9, 0.08, '#d6a10c', { parent: bed, pos: [s * 1.07, 0.5, -1.1 + i * 0.72], r: 0.01, out: false }); box(0.05, 0.08, 2.9, '#d6a10c', { parent: bed, pos: [s * 1.07, 0.95, 0], r: 0.01, out: false }); }
  box(2.1, 0.95, 0.1, Y, { parent: bed, pos: [0, 0.5, -1.42], r: 0.03 });
  box(2.1, 1.15, 0.12, Y, { parent: bed, pos: [0, 0.6, 1.42], r: 0.03 });
  box(2.2, 0.1, 0.85, Y, { parent: bed, pos: [0, 1.17, 1.8], r: 0.03 });
  /* cabine e frente */
  const cab = grp(g, [0.55, 1.25, 1.95]); box(0.7, 0.75, 0.75, Y, { parent: cab, pos: [0, 0, 0], r: 0.06 }); box(0.55, 0.32, 0.02, '#2f3d4d', { parent: cab, pos: [0, 0.12, 0.38], r: 0, out: false }); box(0.02, 0.32, 0.5, '#2f3d4d', { parent: cab, pos: [0.36, 0.12, 0], r: 0, out: false });
  box(1.9, 0.62, 0.55, D, { parent: g, pos: [0, 1.0, 2.05], r: 0.06 }); for (let i = 0; i < 5; i++) box(1.4, 0.04, 0.02, '#3a3a40', { parent: g, pos: [0, 0.82 + i * 0.09, 2.33], r: 0, out: false });
  box(2.0, 0.14, 0.18, D, { parent: g, pos: [0, 0.6, 2.35], r: 0.03 });
  for (const s of [-1, 1]) sph(0.07, B('#fff3c0'), { parent: g, pos: [s * 0.7, 1.22, 2.34], out: false });
  for (const [x, z] of [[-1.0, 1.35], [1.0, 1.35], [-1.0, -0.95], [1.0, -0.95]]) {
    const w = grp(g, [x, 0.62, z]); cyl(0.62, 0.62, 0.5, '#1b1b1f', { parent: w, rot: [0, 0, Math.PI / 2], seg: 32 });
    const hub = cyl(0.33, 0.33, 0.52, Y, { parent: w, rot: [0, 0, Math.PI / 2], seg: 24, out: false }); cyl(0.12, 0.12, 0.54, '#d6a10c', { parent: w, rot: [0, 0, Math.PI / 2], out: false });
    for (let k = 0; k < 6; k++) sph(0.035, '#1b1b1f', { parent: w, pos: [Math.sign(x) * 0.27, Math.cos(k * 1.047) * 0.21, Math.sin(k * 1.047) * 0.21], out: false });
  }
  if (load) { const l = sph(1, '#a36c3c', { parent: bed, pos: [0, 0.75, 0], seg: 28, theta: Math.PI / 2 }); l.scale.set(0.95, 0.55, 1.35); for (let i = 0; i < 7; i++) { const r = rock(0.12 + (i % 3) * 0.04, '#8a5530', i + 5); r.position.set(-0.55 + (i % 4) * 0.35, 1.05 + (i % 2) * 0.12, -0.9 + i * 0.28); bed.add(r); } }
  return g;
}
export function pickup2() {
  const g = new THREE.Group(); const W = '#f4f4f2';
  box(1.75, 0.5, 4.0, W, { parent: g, pos: [0, 0.7, 0], r: 0.1 });
  box(1.62, 0.62, 1.55, W, { parent: g, pos: [0, 1.25, 0.55], r: 0.12 });
  box(1.42, 0.4, 0.02, '#2f3d4d', { parent: g, pos: [0, 1.3, 1.34], r: 0, out: false }); for (const s of [-1, 1]) { box(0.02, 0.4, 0.62, '#2f3d4d', { parent: g, pos: [s * 0.82, 1.3, 0.8], r: 0, out: false }); box(0.02, 0.4, 0.5, '#2f3d4d', { parent: g, pos: [s * 0.82, 1.3, 0.18], r: 0, out: false }); box(0.08, 0.12, 0.16, '#1d1d22', { parent: g, pos: [s * 0.9, 1.15, 1.2], r: 0.02 }); }
  for (const s of [-1, 1]) box(0.08, 0.3, 1.75, W, { parent: g, pos: [s * 0.83, 1.1, -1.1], r: 0.03 }); box(1.75, 0.3, 0.08, W, { parent: g, pos: [0, 1.1, -1.97], r: 0.03 }); box(1.6, 0.04, 1.8, '#c9cbce', { parent: g, pos: [0, 0.96, -1.1], r: 0, out: false });
  box(1.2, 0.1, 0.25, '#1d1d22', { parent: g, pos: [0, 1.62, 0.55], r: 0.03 }); for (let i = 0; i < 4; i++) box(0.22, 0.1, 0.22, '#f2a21b', { parent: g, pos: [-0.39 + i * 0.26, 1.71, 0.55], r: 0.02, out: false });
  box(1.4, 0.25, 0.04, '#9aa0a8', { parent: g, pos: [0, 0.7, 2.01], r: 0.01, out: false }); for (const s of [-1, 1]) sph(0.08, B('#fff6c8'), { parent: g, pos: [s * 0.62, 0.82, 1.98], out: false });
  for (const [x, z] of [[-0.86, 1.3], [0.86, 1.3], [-0.86, -1.3], [0.86, -1.3]]) { cyl(0.36, 0.36, 0.3, '#1d1d22', { parent: g, pos: [x, 0.36, z], rot: [0, 0, Math.PI / 2] }); cyl(0.18, 0.18, 0.32, '#b9bec6', { parent: g, pos: [x, 0.36, z], rot: [0, 0, Math.PI / 2], out: false }); }
  return g;
}
export function genCart2() {
  const g = genCart(); box(0.5, 0.2, 0.02, '#1d1d22', { parent: g, pos: [-0.1, 0.85, 0.38], r: 0, out: false }); sph(0.04, B('#3ad35a'), { parent: g, pos: [0.25, 0.95, 0.38], out: false }); return g;
}
export function office2(w = 7, h = 2.3, d = 2.6, nWin = 5) {
  const g = new THREE.Group(); box(w, h, d, C.white, { parent: g, pos: [0, h / 2, 0], r: 0.03 });
  box(w + 0.35, 0.12, d + 0.35, C.blueRoof, { parent: g, pos: [0, h + 0.06, 0], r: 0.02 }); box(w + 0.37, 0.1, d + 0.37, '#234b88', { parent: g, pos: [0, h - 0.02, 0], r: 0.01, out: false });
  for (let i = 0; i < nWin; i++) { const x = -w / 2 + (i + 0.5) * w / nWin; box(0.82, 0.62, 0.04, '#e9e9e4', { parent: g, pos: [x, h * 0.6, d / 2 + 0.02], r: 0.01 }); box(0.7, 0.5, 0.03, C.window, { parent: g, pos: [x, h * 0.6, d / 2 + 0.04], r: 0, out: false }); box(0.7, 0.03, 0.02, '#e9e9e4', { parent: g, pos: [x, h * 0.6, d / 2 + 0.06], r: 0, out: false }); }
  box(w + 0.02, 0.18, d + 0.02, '#cfcbc0', { parent: g, pos: [0, 0.09, 0], r: 0, out: false });
  const ac = box(0.6, 0.4, 0.35, '#d9dbdf', { parent: g, pos: [w / 2 - 0.6, 0.6, d / 2 + 0.2], r: 0.03 }); cyl(0.13, 0.13, 0.02, '#8f949b', { parent: ac, pos: [0, 0, 0.18], rot: [Math.PI / 2, 0, 0], out: false });
  return g;
}
export function guardhouse2() {
  const g = new THREE.Group(); box(1.4, 1.75, 1.3, C.white, { parent: g, pos: [0, 0.875, 0], r: 0.03 }); box(1.65, 0.13, 1.55, '#2c3340', { parent: g, pos: [0, 1.82, 0], r: 0.02 });
  box(1.1, 0.62, 0.04, '#e9e9e4', { parent: g, pos: [0, 1.15, 0.66], r: 0.01 }); box(1.0, 0.52, 0.03, C.window, { parent: g, pos: [0, 1.15, 0.68], r: 0, out: false });
  box(0.04, 0.62, 0.9, '#e9e9e4', { parent: g, pos: [0.71, 1.15, 0], r: 0.01 }); box(0.03, 0.52, 0.8, C.window, { parent: g, pos: [0.73, 1.15, 0], r: 0, out: false });
  box(0.04, 1.4, 0.6, '#c9ccd1', { parent: g, pos: [-0.71, 0.7, 0.15], r: 0.01 }); box(1.42, 0.16, 1.32, '#cfcbc0', { parent: g, pos: [0, 0.08, 0], r: 0, out: false });
  return g;
}
export function shed2(w = 5.5, d = 2.4, h = 2.2) { const g = new THREE.Group(); box(w, 0.1, d, '#353a44', { parent: g, pos: [0, h, 0], r: 0.02 }); for (let i = 0; i <= 4; i++) box(0.06, 0.12, d, '#252830', { parent: g, pos: [-w / 2 + i * w / 4, h - 0.1, 0], r: 0, out: false }); for (const x of [-w / 2 + 0.1, 0, w / 2 - 0.1]) for (const z of [-d / 2 + 0.1, d / 2 - 0.1]) box(0.1, h, 0.1, '#353a44', { parent: g, pos: [x, h / 2, z], r: 0.01 }); return g; }
export function waterTank2() {
  const g = new THREE.Group(); const P = [[-0.75, -0.75], [0.75, -0.75], [0.75, 0.75], [-0.75, 0.75]];
  for (const [x, z] of P) cyl(0.06, 0.06, 4, '#8a909b', { parent: g, pos: [x, 2, z] });
  for (let k = 0; k < 4; k++) { const a = P[k], b = P[(k + 1) % 4]; for (const [y0, y1] of [[0.2, 1.9], [1.9, 3.8]]) { tube([[a[0], y0, a[1]], [b[0], y1, b[1]]], 0.02, '#8a909b', { parent: g, seg: 2 }); tube([[b[0], y0, b[1]], [a[0], y1, a[1]]], 0.02, '#8a909b', { parent: g, seg: 2 }); } }
  cyl(1.1, 1.1, 1.6, C.white, { parent: g, pos: [0, 4.8, 0], seg: 40 }); torus(1.11, 0.03, '#d7d4cb', { parent: g, pos: [0, 4.4, 0], rot: [Math.PI / 2, 0, 0], out: false, seg: 48 });
  cone(1.2, 0.6, '#9aa1ab', { parent: g, pos: [0, 5.9, 0], seg: 40 });
  for (let i = 0; i < 10; i++) box(0.3, 0.03, 0.03, '#6f7682', { parent: g, pos: [0, 0.3 + i * 0.38, 0.8], r: 0, out: false });
  for (const s of [-1, 1]) cyl(0.02, 0.02, 3.9, '#6f7682', { parent: g, pos: [s * 0.15, 2.0, 0.8], out: false });
  return g;
}
export function lightTower2(h = 5.5) { const g = new THREE.Group(); box(0.4, 0.15, 0.4, '#6f7682', { parent: g, pos: [0, 0.07, 0], r: 0.02 }); cyl(0.06, 0.09, h, '#6f7682', { parent: g, pos: [0, h / 2, 0] }); box(1.0, 0.36, 0.1, '#2a2e36', { parent: g, pos: [0, h + 0.1, -0.03], r: 0.03 }); for (let i = 0; i < 4; i++) box(0.2, 0.26, 0.05, B('#fffbe6'), { parent: g, pos: [-0.36 + i * 0.24, h + 0.1, 0.03], r: 0.02, out: false }); return g; }
const MESH2 = ctex(256, 256, (x, w, h) => { x.clearRect(0, 0, w, h); x.strokeStyle = 'rgba(55,60,72,1)'; x.lineWidth = 4; for (let i = -8; i < 16; i++) { x.beginPath(); x.moveTo(i * 32, 0); x.lineTo(i * 32 + 256, 256); x.stroke(); x.beginPath(); x.moveTo(i * 32, 256); x.lineTo(i * 32 + 256, 0); x.stroke(); } });
MESH2.wrapS = MESH2.wrapT = THREE.RepeatWrapping;
export function meshFence2(len = 4, h = 2.6) { const g = new THREE.Group(); const t = MESH2.clone(); t.needsUpdate = true; t.repeat.set(len / 0.7, h / 0.7); const m = new THREE.Mesh(new THREE.PlaneGeometry(len, h), new THREE.MeshBasicMaterial({ map: t, transparent: true, alphaTest: 0.3, side: THREE.DoubleSide })); m.position.y = h / 2; g.add(m); for (const s of [-1, 1]) box(0.16, h + 0.1, 0.16, C.steel, { parent: g, pos: [s * len / 2, (h + 0.1) / 2, 0], r: 0.01 }); box(len + 0.16, 0.14, 0.14, C.steel, { parent: g, pos: [0, h + 0.05, 0], r: 0.01 }); box(len, 0.06, 0.06, C.steel, { parent: g, pos: [0, 0.05, 0], r: 0.01 }); return g; }
export function conveyor2(len = 7, rails = true) {
  const g = new THREE.Group(); const Y = C.yellow;
  box(len, 0.16, 1.0, '#202128', { parent: g, pos: [0, 1.0, 0], r: 0.04 });
  for (const s of [-1, 1]) { box(len, 0.22, 0.09, Y, { parent: g, pos: [0, 1.0, s * 0.55], r: 0.02 }); if (rails) box(len, 0.06, 0.06, Y, { parent: g, pos: [0, 1.42, s * 0.62], r: 0.01 }); }
  const n = Math.round(len / 1.4); for (let i = 0; i <= n; i++) { const x = -len / 2 + i * len / n; for (const s of [-1, 1]) { box(0.08, 0.95, 0.08, Y, { parent: g, pos: [x, 0.47, s * 0.52], r: 0.01 }); if (rails) box(0.05, 0.45, 0.05, Y, { parent: g, pos: [x, 1.2, s * 0.62], r: 0.01 }); } box(0.06, 0.06, 1.05, Y, { parent: g, pos: [x, 0.32, 0], r: 0.01, out: false }); cyl(0.06, 0.06, 0.95, '#55565e', { parent: g, pos: [x, 0.8, 0], rot: [Math.PI / 2, 0, 0], out: false }); }
  for (const s of [-1, 1]) cyl(0.12, 0.12, 1.0, '#3a3b42', { parent: g, pos: [s * len / 2, 1.0, 0], rot: [Math.PI / 2, 0, 0] });
  return g;
}
export function sparkle2(size = 0.6) {
  const t = ctex(256, 256, (x) => { x.translate(128, 128); const rg = x.createRadialGradient(0, 0, 0, 0, 0, 60); rg.addColorStop(0, 'rgba(255,255,255,0.9)'); rg.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = rg; x.beginPath(); x.arc(0, 0, 60, 0, 7); x.fill(); x.fillStyle = '#ffffff';
    const arm = (L, W) => { x.beginPath(); x.moveTo(0, -L); x.quadraticCurveTo(W, -W, 0, 0); x.quadraticCurveTo(-W, -W, 0, -L); x.fill(); };
    for (let i = 0; i < 4; i++) { arm(122, 16); x.rotate(Math.PI / 2); } x.rotate(Math.PI / 4); for (let i = 0; i < 4; i++) { arm(45, 8); x.rotate(Math.PI / 2); } x.beginPath(); x.arc(0, 0, 12, 0, 7); x.fill(); });
  const m = new THREE.Mesh(new THREE.PlaneGeometry(size, size), new THREE.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false })); m.renderOrder = 50; return m;
}
export function worker2(o = {}) {
  const skin = o.skin || '#e2a679', g = new THREE.Group(); const root = grp(g);
  const shirt = ctex(64, 512, (x, w, h) => { for (let i = 0; i < 14; i++) { x.fillStyle = i % 2 ? '#1c1c21' : '#f4f3ef'; x.fillRect(0, i * h / 14, w, h / 14 + 1); } });
  const slv = () => { const t = ctex(64, 256, (x, w, h) => { for (let i = 0; i < 9; i++) { x.fillStyle = i % 2 ? '#1c1c21' : '#f4f3ef'; x.fillRect(0, i * h / 9, w, h / 9 + 1); } }); return T('#ffffff', { map: t }); };
  /* pernas e botas */
  for (const s of [-1, 1]) { tube([[s * 0.12, 0.98, 0], [s * 0.13, 0.52, 0.02], [s * 0.13, 0.12, 0]], 0.095, '#25262e', { parent: root }); box(0.2, 0.14, 0.34, '#4a3020', { parent: root, pos: [s * 0.13, 0.07, 0.06], r: 0.06 }); }
  /* tronco: cilindro largo */
  const tor = lathe([[0, 0.9], [0.25, 0.9], [0.27, 0.96], [0.27, 1.38], [0.255, 1.5], [0.19, 1.57], [0.09, 1.6], [0, 1.61]], T('#ffffff', { map: shirt }), { parent: root, seg: 40 }); tor.scale.z = 0.8;
  const vt = ctex(512, 256, (x, w, h) => { x.fillStyle = '#ff7d10'; x.fillRect(0, 0, w, h); x.fillStyle = '#eeebe4'; x.fillRect(0, h * 0.5, w, h * 0.13); x.fillRect(0, h * 0.75, w, h * 0.13); x.fillStyle = '#b4520a'; x.fillRect(w * 0.245, 0, w * 0.012, h); x.fillStyle = 'rgba(0,0,0,0.12)'; x.fillRect(0, 0, w, h * 0.04); });
  const vest = lathe([[0.285, 0.92], [0.29, 1.0], [0.29, 1.36], [0.285, 1.42]], T('#ffffff', { map: vt, side: THREE.DoubleSide }), { parent: root, seg: 40 }); vest.scale.z = 0.82; vest.rotation.y = 0;
  /* cabeça */
  const head = grp(root, [0, 1.84, 0.01]);
  const ht = ctex(512, 256, (x, w, h) => { x.fillStyle = skin; x.fillRect(0, 0, w, h); x.fillStyle = '#b8855e'; x.beginPath(); x.ellipse(w * 0.25, h * 0.78, w * 0.17, h * 0.2, 0, 0, 7); x.fill(); });
  const hm = sph(0.21, T('#ffffff', { map: ht }), { parent: head, seg: 40, seg2: 28 }); hm.scale.set(1, 1.1, 0.96);
  sph(0.064, skin, { parent: head, pos: [0, -0.035, 0.205] }).scale.set(1, 0.9, 0.95);
  for (const s of [-1, 1]) sph(0.045, skin, { parent: head, pos: [s * 0.205, -0.01, -0.01] }).scale.set(0.5, 1, 0.8);
  const mask = cyl(0.216, 0.216, 0.095, T('#18181c', { side: THREE.DoubleSide }), { parent: head, pos: [0, 0.04, 0], open: true, out: false, seg: 40 }); mask.scale.z = 0.965;
  for (const s of [-1, 1]) { const e = sph(0.052, '#ffffff', { parent: head, pos: [s * 0.075, 0.04, 0.185] }); e.scale.set(1, 1.05, 0.65); sph(0.026, '#111114', { parent: head, pos: [s * 0.07, 0.035, 0.22], out: false }); sph(0.008, B('#ffffff'), { parent: head, pos: [s * 0.065 + 0.008, 0.045, 0.24], out: false }); }
  tube([[-0.075, -0.1, 0.185], [-0.02, -0.125, 0.198], [0.04, -0.12, 0.195], [0.08, -0.09, 0.18]], 0.01, '#3a1b12', { parent: head, out: false });
  /* capacete */
  const hh = sph(0.235, C.yellow, { parent: head, pos: [0, 0.065, -0.01], theta: Math.PI / 2, seg: 40 }); hh.scale.set(1, 0.98, 1.03);
  cyl(0.315, 0.315, 0.03, C.yellow, { parent: head, pos: [0, 0.07, 0.015], seg: 48 }); sph(0.04, C.yellow, { parent: head, pos: [0, 0.3, 0] }).scale.set(1, 1.35, 1.2);
  /* braços grossos */
  const glove = (pos, rot, s) => { const h = grp(root, pos, rot); sph(0.085, '#18181c', { parent: h }).scale.set(0.85, 1.12, 0.65); capsule(0.03, 0.05, '#18181c', { parent: h, pos: [s * 0.06, 0.03, 0.03], rot: [0, 0, -s * 0.7] }); cyl(0.07, 0.075, 0.06, '#18181c', { parent: h, pos: [0, -0.09, 0], out: false }); return h; };
  const ar = tube([[0.28, 1.46, 0], [0.42, 1.22, 0.12], [0.29, 1.53, 0.33]], 0.078, '#ffffff', { parent: root }); ar.material = slv();
  const armPts = (k) => [[0.28, 1.46, 0], [lerp(0.4, 0.42, k), lerp(1.12, 1.22, k), lerp(0.22, 0.12, k)], [lerp(0.3, 0.29, k), lerp(0.98, 1.53, k), lerp(0.46, 0.33, k)]];
  /* mão direita segurando o diamante: palma em concha por baixo, dedos por trás, polegar na frente */
  const H = grp(root, [0.27, 1.65, 0.36], [0, -0.35, 0.12]); const GL = '#18181c';
  cyl(0.068, 0.072, 0.07, GL, { parent: H, pos: [0, -0.1, -0.01], out: false });
  sph(0.088, GL, { parent: H, pos: [0, -0.035, -0.015] }).scale.set(1.05, 0.78, 0.95);
  sph(0.075, GL, { parent: H, pos: [0, 0.035, -0.075] }).scale.set(1.1, 1.0, 0.6);
  const th = capsule(0.028, 0.06, GL, { parent: H, pos: [-0.035, 0.0, 0.07], rot: [0.35, 0, -0.75] });
  if (o.diamond !== false) { const d = diamond(0.11); d.position.set(0, 0.075, 0.005); d.rotation.set(0.12, 0.3, 0); H.add(d); g.userData.dia = d; }
  const al = tube([[-0.28, 1.46, 0], [-0.36, 1.18, 0.06], [-0.3, 1.0, 0.36]], 0.078, '#ffffff', { parent: root }); al.material = slv();
  g.userData.root = root; g.userData.head = head; g.userData.H = H;
  const lg = glove([-0.3, 0.93, 0.4], [0.7, 0, 0], -1);
  const ext = (e, w, k) => { const d = [w[0] - e[0], w[1] - e[1], w[2] - e[2]]; const n = Math.hypot(...d) || 1; return [w[0] + d[0] / n * k, w[1] + d[1] / n * k, w[2] + d[2] / n * k]; };
  const setTube = (m, pts) => { const c = new THREE.CatmullRomCurve3(pts.map(p => V(...p))); const geo = new THREE.TubeGeometry(c, 24, 0.078, 8, false); m.geometry.dispose(); m.geometry = geo; m.children.forEach(ch => { if (ch.name === 'outline') ch.geometry = geo; }); };
  const elbow = (sh, w, side) => { const m = [(sh[0] + w[0]) / 2, (sh[1] + w[1]) / 2, (sh[2] + w[2]) / 2]; const d = Math.hypot(w[0] - sh[0], w[1] - sh[1], w[2] - sh[2]); const bend = Math.max(0, 0.5 - d) * 0.6 + 0.03; return [m[0] + side * bend, m[1] - bend * 0.7, m[2] - bend * 0.15]; };
  /* pulsos em coordenadas locais; mão direita = pulso + 0,1 para cima */
  g.userData.arms = (wr, wl, hrot) => { const SR = [0.28, 1.46, 0], SL = [-0.28, 1.46, 0];
    const eR = elbow(SR, wr, 1); setTube(ar, [SR, eR, wr]); H.position.set(...ext(eR, wr, 0.1)); if (hrot) H.rotation.set(...hrot);
    const eL = elbow(SL, wl, -1); setTube(al, [SL, eL, wl]); lg.position.set(...ext(eL, wl, 0.08)); };
  g.userData.lift = (k) => g.userData.arms([lerp(0.3, 0.29, k), lerp(0.98, 1.53, k), lerp(0.46, 0.33, k)], [-0.3, 1.0, 0.36], [lerp(-0.5, 0, k), lerp(0, -0.35, k), lerp(0, 0.12, k)]);
  for (const s of [-1, 1]) sph(0.085, slv(), { parent: root, pos: [s * 0.27, 1.46, 0], out: false });
  return g;
}

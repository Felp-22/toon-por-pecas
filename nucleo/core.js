import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js';
export { THREE };

/* ---------------- materials ---------------- */
const gd = new Uint8Array([150, 150, 150, 255, 205, 205, 205, 255, 255, 255, 255, 255]);
export const RAMP = new THREE.DataTexture(gd, 3, 1, THREE.RGBAFormat);
RAMP.minFilter = RAMP.magFilter = THREE.NearestFilter; RAMP.needsUpdate = true;
const cache = new Map();
/* Modo macio (opcional, por caso): material com luz real em vez de tons chapados, sem contorno. Desligado = visual toon de sempre. */
export const MODO = { macio: false };
export function T(color, o = {}) {
  if (color && color.isMaterial) return color;
  const k = color + JSON.stringify(o);
  if (!o.map && !o.noCache && cache.has(k)) return cache.get(k);
  if (MODO.macio) { const { noCache, ...r } = o; const m = new THREE.MeshPhysicalMaterial({ color, roughness: 0.6, metalness: 0, ...r }); if (!o.map && !noCache) cache.set(k, m); return m; }
  const m = new THREE.MeshToonMaterial({ color, gradientMap: RAMP, ...o });
  delete m.noCache;
  if (!o.map) cache.set(k, m);
  return m;
}
export const B = (color, o = {}) => new THREE.MeshBasicMaterial({ color, ...o });

/* estilo: cada caso chama aplicarEstilo() antes de montar a cena.
   rampa = tons do sombreamento toon (0-255, do escuro ao claro); contorno = largura na tela e cor. */
export function aplicarEstilo(e = {}) {
  if (e.rampa) { const n = e.rampa.length; const d = new Uint8Array(n * 4); e.rampa.forEach((v, i) => d.set([v, v, v, 255], i * 4)); RAMP.image = { data: d, width: n, height: 1 }; RAMP.needsUpdate = true; }
  if (e.contorno) { if (e.contorno.largura != null) OUTW.value = e.contorno.largura; if (e.contorno.cor) OUTLINE.uniforms.uC.value.set(e.contorno.cor); }
}

/* screen-constant outline (inverted hull in view space) */
export const OUTW = { value: 0.0021 };
export const OUTLINE = new THREE.ShaderMaterial({
  uniforms: { uW: OUTW, uC: { value: new THREE.Color('#15151c') } },
  vertexShader: `uniform float uW; void main(){ vec4 mv = modelViewMatrix*vec4(position,1.0); vec3 n = normalize(normalMatrix*normal); mv.xyz += n*uW*max(0.6,-mv.z); gl_Position = projectionMatrix*mv; }`,
  fragmentShader: `uniform vec3 uC; void main(){ gl_FragColor = vec4(uC,1.0); }`,
  side: THREE.BackSide
});
const smoothCache = new WeakMap();
function smoothGeo(g) {
  if (smoothCache.has(g)) return smoothCache.get(g);
  let s = g.clone(); for (const k of Object.keys(s.attributes)) if (k !== 'position') s.deleteAttribute(k);
  s = mergeVertices(s, 1e-3); s.computeVertexNormals(); smoothCache.set(g, s); return s;
}
export function addOutline(mesh, smooth = false) {
  if (MODO.macio) return mesh;
  const o = new THREE.Mesh(smooth ? smoothGeo(mesh.geometry) : mesh.geometry, OUTLINE);
  o.castShadow = false; o.receiveShadow = false; o.name = 'outline'; mesh.add(o); return mesh;
}
function fin(m, o) {
  m.castShadow = o.cast !== false; m.receiveShadow = o.recv !== false;
  if (o.out !== false) addOutline(m, !!o.smooth);
  if (o.pos) m.position.set(...o.pos); if (o.rot) m.rotation.set(...o.rot); if (o.scl) m.scale.set(...(Array.isArray(o.scl) ? o.scl : [o.scl, o.scl, o.scl]));
  if (o.parent) o.parent.add(m); return m;
}
export function box(w, h, d, c, o = {}) { const r = o.r ?? Math.min(w, h, d) * 0.12; const g = r > 0 ? new RoundedBoxGeometry(w, h, d, 2, r) : new THREE.BoxGeometry(w, h, d); return fin(new THREE.Mesh(g, T(c)), { smooth: r <= 0, ...o }); }
export function cyl(rt, rb, h, c, o = {}) { const g = new THREE.CylinderGeometry(rt, rb, h, o.seg || 24, 1, !!o.open); return fin(new THREE.Mesh(g, T(c)), { smooth: true, ...o }); }
export function sph(r, c, o = {}) { const g = new THREE.SphereGeometry(r, o.seg || 28, o.seg2 || 18, 0, Math.PI * 2, 0, o.theta || Math.PI); return fin(new THREE.Mesh(g, T(c)), o); }
export function capsule(r, len, c, o = {}) { return fin(new THREE.Mesh(new THREE.CapsuleGeometry(r, len, 8, 18), T(c)), o); }
export function cone(r, h, c, o = {}) { return fin(new THREE.Mesh(new THREE.ConeGeometry(r, h, o.seg || 24), T(c)), { smooth: true, ...o }); }
export function lathe(pts, c, o = {}) { const g = new THREE.LatheGeometry(pts.map(p => new THREE.Vector2(p[0], p[1])), o.seg || 28); return fin(new THREE.Mesh(g, T(c, o.mat || {})), { smooth: true, ...o }); }
export function torus(r, t, c, o = {}) { return fin(new THREE.Mesh(new THREE.TorusGeometry(r, t, 10, o.seg || 32, o.arc || Math.PI * 2), T(c)), o); }
export function grp(parent, pos, rot) { const g = new THREE.Group(); if (pos) g.position.set(...pos); if (rot) g.rotation.set(...rot); if (parent) parent.add(g); return g; }
export function plane(w, h, mat, o = {}) { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat); m.receiveShadow = o.recv !== false; if (o.pos) m.position.set(...o.pos); if (o.rot) m.rotation.set(...o.rot); if (o.parent) o.parent.add(m); return m; }

/* ---------------- canvas helpers ---------------- */
export const FONT = 'Poppins';
export function ctex(w, h, draw, o = {}) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'); draw(x, w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  if (o.rep) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...o.rep); }
  return t;
}
let seed = 7; export const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
export function setSeed(s) { seed = s; }
export function speckle(base, dots, n = 900, size = 512, rmax = 3) {
  return (x, w, h) => { x.fillStyle = base; x.fillRect(0, 0, w, h); for (let i = 0; i < n; i++) { x.fillStyle = dots[i % dots.length]; x.beginPath(); x.ellipse(rnd() * w, rnd() * h, 1 + rnd() * rmax, 1 + rnd() * rmax * 0.6, rnd() * 3, 0, 7); x.fill(); } };
}
export function stripes(a, b, n, w = 64, h = 256) { return ctex(w, h, (x) => { for (let i = 0; i < n * 2; i++) { x.fillStyle = i % 2 ? b : a; x.fillRect(0, i * h / (n * 2), w, h / (n * 2) + 1); } }); }
export function fitText(x, s, maxW, fs, weight = 800) { x.font = `${weight} ${fs}px ${FONT}`; while (x.measureText(s).width > maxW && fs > 8) { fs -= 2; x.font = `${weight} ${fs}px ${FONT}`; } return fs; }
/* sign board: lines of text */
export function sign(text, w, h, o = {}) {
  const bg = o.bg || '#1e3d72', fg = o.fg || '#fff', lines = text.split('\n');
  const W = 1024, H = Math.round(1024 * h / w);
  const tex = ctex(W, H, (x) => {
    x.fillStyle = bg; x.fillRect(0, 0, W, H);
    if (o.hazard) { for (let i = -10; i < 40; i++) { x.fillStyle = i % 2 ? '#141414' : '#f2c21b'; x.beginPath(); x.moveTo(i * 60, 0); x.lineTo(i * 60 + 60, 0); x.lineTo(i * 60, H); x.lineTo(i * 60 - 60, H); x.fill(); } }
    const bw = o.borderW ?? Math.min(W, H) * 0.06; if (bw) { x.strokeStyle = o.border || fg; x.lineWidth = bw; x.strokeRect(bw * 1.2, bw * 1.2, W - bw * 2.4, H - bw * 2.4); }
    x.fillStyle = fg; x.textAlign = 'center'; x.textBaseline = 'middle';
    const fsBase = (o.fs || 0.6) * H / lines.length; let fs = fsBase; for (const L of lines) fs = Math.min(fs, fitText(x, L, W * 0.86, fsBase));
    x.font = `800 ${fs}px ${FONT}`; lines.forEach((L, i) => x.fillText(L, W / 2, H * (i + 0.5) / lines.length + fs * 0.06));
    if (o.small) { x.font = `700 ${H * 0.1}px ${FONT}`; x.fillText(o.small, W / 2, H * 0.86); }
  });
  const g = grp(o.parent, o.pos, o.rot);
  if (o.frame !== false) box(w + 0.05, h + 0.05, 0.05, o.frame || '#e7e7e7', { parent: g, pos: [0, 0, -0.03], r: 0.01 });
  const face = plane(w, h, new THREE.MeshToonMaterial({ map: tex, gradientMap: RAMP }), { parent: g, pos: [0, 0, 0.0], recv: false });
  face.position.z = 0.001;
  if (o.posts) for (const s of [-1, 1]) cyl(0.035, 0.035, o.posts, '#8c939e', { parent: g, pos: [s * w * 0.38, -h / 2 - o.posts / 2, -0.03] });
  g.face = face; return g;
}

/* ---------------- tapered tube (limbs) ---------------- */
export class Tube {
  constructor(mat, rings = 16, radial = 14) {
    this.R = rings; this.N = radial;
    const nv = (rings + 1) * (radial + 1);
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(nv * 3), 3));
    g.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(nv * 3), 3));
    const uv = new Float32Array(nv * 2); const idx = [];
    for (let i = 0; i <= rings; i++) for (let j = 0; j <= radial; j++) { const k = i * (radial + 1) + j; uv[k * 2] = j / radial; uv[k * 2 + 1] = 1 - i / rings; if (i < rings && j < radial) { const a = k, b = k + radial + 1; idx.push(a, a + 1, b, b, a + 1, b + 1); } }
    g.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); g.setIndex(idx);
    this.geo = g; this.mesh = new THREE.Mesh(g, mat); this.mesh.castShadow = true; this.mesh.frustumCulled = false;
    if (!MODO.macio) { const o = new THREE.Mesh(g, OUTLINE); o.frustumCulled = false; this.mesh.add(o); }
    this.curve = new THREE.CatmullRomCurve3([new THREE.Vector3(), new THREE.Vector3(0, 1, 0), new THREE.Vector3(0, 2, 0)], false, 'centripetal');
    this._p = new THREE.Vector3(); this._t = new THREE.Vector3(); this._n = new THREE.Vector3(); this._b = new THREE.Vector3();
  }
  update(points, radius) {
    this.curve.points = points; const P = this.geo.attributes.position.array, Nn = this.geo.attributes.normal.array;
    const R = this.R, N = this.N; const up = new THREE.Vector3(0, 0, 1);
    let prevN = null;
    for (let i = 0; i <= R; i++) {
      const u = i / R; this.curve.getPointAt(u, this._p); this.curve.getTangentAt(u, this._t);
      if (!prevN) { this._n.crossVectors(this._t, Math.abs(this._t.z) > 0.9 ? new THREE.Vector3(1, 0, 0) : up).normalize(); }
      else { this._n.copy(prevN).sub(this._t.clone().multiplyScalar(prevN.dot(this._t))).normalize(); }
      prevN = this._n.clone(); this._b.crossVectors(this._t, this._n).normalize();
      const r = radius(u);
      for (let j = 0; j <= N; j++) {
        const a = j / N * Math.PI * 2, ca = Math.cos(a), sa = Math.sin(a);
        const nx = this._n.x * ca + this._b.x * sa, ny = this._n.y * ca + this._b.y * sa, nz = this._n.z * ca + this._b.z * sa;
        const k = (i * (N + 1) + j) * 3; P[k] = this._p.x + nx * r; P[k + 1] = this._p.y + ny * r; P[k + 2] = this._p.z + nz * r; Nn[k] = nx; Nn[k + 1] = ny; Nn[k + 2] = nz;
      }
    }
    this.geo.attributes.position.needsUpdate = true; this.geo.attributes.normal.needsUpdate = true; this.geo.computeBoundingSphere();
  }
}

/* ---------------- animation helpers ---------------- */
export const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const lerp = (a, b, u) => a + (b - a) * u;
export const ease = u => { u = clamp(u); return u * u * (3 - 2 * u); };
export const easeOut = u => { u = clamp(u); return 1 - Math.pow(1 - u, 3); };
export const easeIn = u => { u = clamp(u); return u * u * u; };
export const back = u => { u = clamp(u); const c = 1.7; return 1 + (c + 1) * Math.pow(u - 1, 3) + c * Math.pow(u - 1, 2); };
export const seg = (t, a, b) => ease((t - a) / (b - a));
export const bounce = u => { u = clamp(u); if (u < 1 / 2.75) return 7.5625 * u * u; if (u < 2 / 2.75) return 7.5625 * (u -= 1.5 / 2.75) * u + 0.75; if (u < 2.5 / 2.75) return 7.5625 * (u -= 2.25 / 2.75) * u + 0.9375; return 7.5625 * (u -= 2.625 / 2.75) * u + 0.984375; };
/* keyed value: [[t, v], ...] (v number or array), eased */
export function K(keys, fn = ease) {
  return t => {
    if (t <= keys[0][0]) return keys[0][1];
    for (let i = 0; i < keys.length - 1; i++) {
      const [ta, a] = keys[i], [tb, b] = keys[i + 1];
      if (t <= tb) { const u = fn((t - ta) / (tb - ta)); return Array.isArray(a) ? a.map((v, k) => lerp(v, b[k], u)) : lerp(a, b, u); }
    }
    return keys[keys.length - 1][1];
  };
}
/* pose blending: poses are objects of arrays/numbers */
export function mixPose(a, b, u) {
  const o = {}; for (const k of new Set([...Object.keys(a), ...Object.keys(b)])) {
    const x = a[k], y = b[k];
    if (x === undefined) o[k] = y; else if (y === undefined) o[k] = x;
    else if (Array.isArray(x)) o[k] = x.map((v, i) => typeof v === 'number' ? lerp(v, y[i] ?? v, u) : (u < 0.5 ? v : y[i]));
    else if (typeof x === 'number') o[k] = lerp(x, y, u); else if (typeof x === 'object' && x && y) o[k] = mixPose(x, y, u); else o[k] = u < 0.5 ? x : y;
  } return o;
}
export function poseTrack(keys) { /* [[t, pose]] */
  return t => {
    if (t <= keys[0][0]) return keys[0][1];
    for (let i = 0; i < keys.length - 1; i++) { const [ta, a] = keys[i], [tb, b] = keys[i + 1]; if (t <= tb) return mixPose(a, b, ease((t - ta) / (tb - ta))); }
    return keys[keys.length - 1][1];
  };
}
/* camera: keys [[t, pos, look, fov]] */
export function camKeys(keys, fn = ease) {
  const P = K(keys.map(k => [k[0], k[1]]), fn), L = K(keys.map(k => [k[0], k[2]]), fn), F = K(keys.map(k => [k[0], k[3] ?? 40]), fn);
  return (cam, t, shake = 0) => {
    const p = P(t), l = L(t); cam.position.set(p[0] + Math.sin(t * 1.7) * shake, p[1] + Math.sin(t * 2.3) * shake, p[2]); cam.lookAt(l[0], l[1], l[2]);
    const f = F(t); if (cam.fov !== f) { cam.fov = f; cam.updateProjectionMatrix(); }
  };
}

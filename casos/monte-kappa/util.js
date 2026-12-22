import * as THREE from 'three';
export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const lerp = (a, b, k) => a + (b - a) * k;
export const suave = (a, b, x) => { const k = clamp((x - a) / (b - a || 1e-6)); return k * k * (3 - 2 * k); };
export const mais = (k) => { k = clamp(k); return k * k * k * (k * (k * 6 - 15) + 10); };
export const reta = (a, b, x) => clamp((x - a) / (b - a || 1e-6));
export const cai = (a, b, x) => { const k = reta(a, b, x); return k * k * k; };           // acelera e bate
export const volta = (a, b, x, s = 1.7) => { const k = reta(a, b, x) - 1; return k * k * ((s + 1) * k + s) + 1; }; // passa um pouco e assenta
export const semente = (s) => () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const hash = (x, y) => { let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263); h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
export const ruido = (x, y) => { const i = Math.floor(x), j = Math.floor(y); let f = x - i, g = y - j; f = f * f * (3 - 2 * f); g = g * g * (3 - 2 * g);
  return lerp(lerp(hash(i, j), hash(i + 1, j), f), lerp(hash(i, j + 1), hash(i + 1, j + 1), f), g); };
export const fbm = (x, y) => ruido(x, y) * .55 + ruido(x * 2.1 + 7, y * 2.1 + 3) * .3 + ruido(x * 4.3 + 1, y * 4.3 + 9) * .15;
/* calombos: distância à bolinha mais próxima de uma grade sorteada (0 a 1, com alturas diferentes) */
export const calombo = (x, y) => { const i = Math.floor(x), j = Math.floor(y); let m = 0; for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) { const p = i + a, q = j + b, px = p + .5 + (hash(p, q) - .5) * .8, py = q + .5 + (hash(p + 57, q + 13) - .5) * .8, R = .34 + .36 * hash(p + 5, q + 91), d = Math.hypot(x - px, y - py) / R; if (d < 1) m = Math.max(m, (1 - d * d) * (1 - d * d) * (.45 + .55 * hash(p + 31, q + 7))); } return m; };
export const cor = (h) => new THREE.Color(h);
/* trilha de valores: [[t, v], ...] com passagem suave */
export const trilha = (ks) => (t) => { if (t <= ks[0][0]) return ks[0][1]; for (let i = 1; i < ks.length; i++) if (t < ks[i][0]) return lerp(ks[i - 1][1], ks[i][1], mais((t - ks[i - 1][0]) / (ks[i][0] - ks[i - 1][0]))); return ks[ks.length - 1][1]; };
/* junta várias grades (nu x nv) numa geometria só; cada grade tem normais próprias */
export class Malha {
  constructor(grades) {
    this.g = grades; let nv = 0, ni = 0; for (const g of grades) { g.ini = nv; nv += g.nu * g.nv; ni += (g.nu - 1) * (g.nv - 1) * 6; }
    this.pos = new Float32Array(nv * 3); this.cor = new Float32Array(nv * 3); const idx = new Uint32Array(ni); let k = 0;
    for (const g of grades) for (let i = 0; i < g.nu - 1; i++) for (let j = 0; j < g.nv - 1; j++) {
      const a = g.ini + i * g.nv + j, b = a + g.nv;
      if (g.inv) { idx[k++] = a; idx[k++] = b; idx[k++] = a + 1; idx[k++] = b; idx[k++] = b + 1; idx[k++] = a + 1; } else { idx[k++] = a; idx[k++] = a + 1; idx[k++] = b; idx[k++] = b; idx[k++] = a + 1; idx[k++] = b + 1; } }
    this.geo = new THREE.BufferGeometry(); this.geo.setAttribute('position', new THREE.BufferAttribute(this.pos, 3)); this.geo.setAttribute('color', new THREE.BufferAttribute(this.cor, 3));
    this.geo.setIndex(new THREE.BufferAttribute(idx, 1)); this.geo.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 50);
  }
  p(g, i, j, x, y, z, r, gg, b) { const k = (this.g[g].ini + i * this.g[g].nv + j) * 3; this.pos[k] = x; this.pos[k + 1] = y; this.pos[k + 2] = z; this.cor[k] = r; this.cor[k + 1] = gg; this.cor[k + 2] = b; }
  pronto() { this.geo.attributes.position.needsUpdate = true; this.geo.attributes.color.needsUpdate = true; this.geo.computeVertexNormals(); }
}

/* ==== formas por distância: malha lisa tirada de uma função (negativa por dentro) ==== */
export const cap = (x, y, z, a, b, ra, rb) => { const bx = b[0] - a[0], by = b[1] - a[1], bz = b[2] - a[2], px = x - a[0], py = y - a[1], pz = z - a[2], h = clamp((px * bx + py * by + pz * bz) / (bx * bx + by * by + bz * bz)); return Math.hypot(px - bx * h, py - by * h, pz - bz * h) - (ra + (rb - ra) * h); };
export const elip = (x, y, z, c, r) => { const a = (x - c[0]) / r[0], b = (y - c[1]) / r[1], d = (z - c[2]) / r[2], k0 = Math.hypot(a, b, d), k1 = Math.hypot(a / r[0], b / r[1], d / r[2]); return k1 < 1e-9 ? -Math.min(...r) : k0 * (k0 - 1) / k1; };
export const une = (a, b, k) => { const h = Math.max(k - Math.abs(a - b), 0) / k; return Math.min(a, b) - h * h * k * .25; };
export const tira = (a, b, k) => -une(-a, b, k); // a menos b
/* redes de superfície: f(x,y,z) -> distância; cor(x,y,z,saida) pinta; h = tamanho da célula */
export function forma(f, mn, mx, h, cor) {
  const nx = Math.ceil((mx[0] - mn[0]) / h) + 1, ny = Math.ceil((mx[1] - mn[1]) / h) + 1, nz = Math.ceil((mx[2] - mn[2]) / h) + 1, D = new Float32Array(nx * ny * nz), I = (i, j, k) => (i * ny + j) * nz + k;
  for (let i = 0; i < nx; i++) for (let j = 0; j < ny; j++) for (let k = 0; k < nz; k++) D[I(i, j, k)] = f(mn[0] + i * h, mn[1] + j * h, mn[2] + k * h);
  const V = new Int32Array(nx * ny * nz).fill(-1), P = [], idx = [], c = new Float32Array(8);
  for (let i = 0; i < nx - 1; i++) for (let j = 0; j < ny - 1; j++) for (let k = 0; k < nz - 1; k++) {
    let m = 0; for (let q = 0; q < 8; q++) { c[q] = D[I(i + (q & 1), j + (q >> 1 & 1), k + (q >> 2 & 1))]; if (c[q] < 0) m++; } if (!m || m === 8) continue;
    let sx = 0, sy = 0, sz = 0, n = 0; for (let q = 0; q < 8; q++) for (let e = 0; e < 3; e++) { const r = q | (1 << e); if (r === q) continue; if ((c[q] < 0) === (c[r] < 0)) continue; const u = c[q] / (c[q] - c[r]); sx += (q & 1) + (e === 0 ? u : 0); sy += (q >> 1 & 1) + (e === 1 ? u : 0); sz += (q >> 2 & 1) + (e === 2 ? u : 0); n++; }
    V[I(i, j, k)] = P.length / 3; P.push(mn[0] + (i + sx / n) * h, mn[1] + (j + sy / n) * h, mn[2] + (k + sz / n) * h);
  }
  const face = (a, b, c2, d, inv) => { if (a < 0 || b < 0 || c2 < 0 || d < 0) return; if (inv) idx.push(a, c2, b, a, d, c2); else idx.push(a, b, c2, a, c2, d); };
  for (let i = 1; i < nx - 1; i++) for (let j = 1; j < ny - 1; j++) for (let k = 1; k < nz - 1; k++) { const s = D[I(i, j, k)] < 0;
    if (s !== D[I(i + 1, j, k)] < 0) face(V[I(i, j - 1, k - 1)], V[I(i, j, k - 1)], V[I(i, j, k)], V[I(i, j - 1, k)], !s);
    if (s !== D[I(i, j + 1, k)] < 0) face(V[I(i - 1, j, k - 1)], V[I(i - 1, j, k)], V[I(i, j, k)], V[I(i, j, k - 1)], !s);
    if (s !== D[I(i, j, k + 1)] < 0) face(V[I(i - 1, j - 1, k)], V[I(i, j - 1, k)], V[I(i, j, k)], V[I(i - 1, j, k)], !s); }
  const n = P.length / 3, pos = new Float32Array(P), nor = new Float32Array(n * 3), col = new Float32Array(n * 3), e = h * .35, o = [1, 1, 1];
  for (let q = 0; q < n; q++) { let x = pos[q * 3], y = pos[q * 3 + 1], z = pos[q * 3 + 2]; let gx, gy, gz, l;
    for (let r = 0; r < 4; r++) { gx = f(x + e, y, z) - f(x - e, y, z); gy = f(x, y + e, z) - f(x, y - e, z); gz = f(x, y, z + e) - f(x, y, z - e); l = Math.hypot(gx, gy, gz) || 1; gx /= l; gy /= l; gz /= l; if (r === 3) break; const d = clamp(f(x, y, z), -h, h); x -= gx * d; y -= gy * d; z -= gz * d; }
    pos[q * 3] = x; pos[q * 3 + 1] = y; pos[q * 3 + 2] = z; nor[q * 3] = gx; nor[q * 3 + 1] = gy; nor[q * 3 + 2] = gz; cor(x, y, z, o, gx, gy, gz); col[q * 3] = o[0]; col[q * 3 + 1] = o[1]; col[q * 3 + 2] = o[2]; }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.BufferAttribute(nor, 3)); g.setAttribute('color', new THREE.BufferAttribute(col, 3)); g.setIndex(idx); return g;
}
/* esqueleto solto: cada osso é um segmento; a pele segue pela distância a cada peça */
const quadroOsso = (a, d, r, L, out) => { const X = d.clone().normalize(), Z = new THREE.Vector3().crossVectors(X, r).normalize(), Y = new THREE.Vector3().crossVectors(Z, X); out.makeBasis(X.multiplyScalar(L), Y, Z); out.setPosition(a); return out; };
export class Boneco {
  /* pecas: [{osso, d(x,y,z)}], ossos: [{a, b, r}] em repouso */
  constructor(geo, ossos, pecas, mat, sigma = .025) {
    this.rest = ossos.map(o => { const a = new THREE.Vector3(...o.a), b = new THREE.Vector3(...o.b), d = b.clone().sub(a), L = d.length(); return { L, m: quadroOsso(a, d, new THREE.Vector3(...o.r), 1, new THREE.Matrix4()) }; });
    const n = geo.attributes.position.count, si = new Uint16Array(n * 4), sw = new Float32Array(n * 4), p = geo.attributes.position; const w = new Float32Array(ossos.length);
    for (let i = 0; i < n; i++) { w.fill(0); const x = p.getX(i), y = p.getY(i), z = p.getZ(i); let m = 1e9; const ds = pecas.map(q => { const d = q.d(x, y, z); if (d < m) m = d; return d; }); pecas.forEach((q, k) => { w[q.osso] += Math.exp(-(ds[k] - m) / sigma); }); const ord = [...w.keys()].sort((a, b) => w[b] - w[a]).slice(0, 4); let s = 0; for (const k of ord) s += w[k]; ord.forEach((k, e) => { si[i * 4 + e] = k; sw[i * 4 + e] = w[k] / s; }); }
    geo.setAttribute('skinIndex', new THREE.BufferAttribute(si, 4)); geo.setAttribute('skinWeight', new THREE.BufferAttribute(sw, 4));
    this.bones = ossos.map(() => { const b = new THREE.Bone(); b.matrixAutoUpdate = false; b.matrixWorldAutoUpdate = false; return b; }); this.sk = new THREE.Skeleton(this.bones, this.rest.map(r => r.m.clone().invert()));
    this.mesh = new THREE.SkinnedMesh(geo, mat); this.mesh.frustumCulled = false; this.mesh.castShadow = this.mesh.receiveShadow = true; this.mesh.bind(this.sk, new THREE.Matrix4()); this.t = new THREE.Matrix4();
  }
  /* osso i vai de A a B, com a referência R; base = matriz do corpo no mundo */
  por(i, A, B, R, base, esp = 1) { const d = B.clone().sub(A), L = d.length(); quadroOsso(A, d, R, L / this.rest[i].L, this.t); if (esp !== 1) { const m = this.t.elements; for (let k = 4; k < 7; k++) { m[k] *= esp; m[k + 4] *= esp; } } this.bones[i].matrixWorld.multiplyMatrices(base, this.t); }
}
/* dobra de dois ossos: devolve o joelho */
export const dobra = (A, B, l1, l2, polo) => { const d = B.clone().sub(A); let L = d.length(); const mx = (l1 + l2) * .999; if (L > mx) { B.copy(A).addScaledVector(d, mx / L); L = mx; } d.normalize(); const x = (l1 * l1 - l2 * l2 + L * L) / (2 * L), h = Math.sqrt(Math.max(0, l1 * l1 - x * x)), p = polo.clone().addScaledVector(d, -polo.dot(d)).normalize(); return A.clone().addScaledVector(d, x).addScaledVector(p, h); };

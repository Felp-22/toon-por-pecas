/* Escultor: junta formas simples (elipsoides, cápsulas, caixas) numa superfície lisa só e refaz a malha a cada quadro.
   Assim as juntas nunca quebram: perna e corpo são sempre a mesma pele. Só depende do three.js. */
import * as THREE from 'three';
export { THREE };
const V3 = THREE.Vector3, M4 = THREE.Matrix4;
const _q = new THREE.Quaternion(), _e = new THREE.Euler(), _s = new V3(1, 1, 1);
export const v = (x, y, z) => new V3(x, y, z);
const vec = (p) => p.isVector3 ? p : new V3(...p);
export const mat = (pos = [0, 0, 0], rot = [0, 0, 0]) => new M4().compose(vec(pos), _q.setFromEuler(_e.set(rot[0], rot[1], rot[2], 'YXZ')), _s);
const base = (t, M, p, o) => ({ t, M: o.m ? new M4().multiplyMatrices(o.m, M) : M, p, k: o.k ?? 0.03, sub: !!o.sub, tag: o.tag || null, L: 1, desl: !!o.desl });
/* elipsoide: centro, raios */
export function eli(c, r, o = {}) { const p = base(0, mat(c, o.rot), [r[0], r[1], r[2]], o); p.R = Math.max(...r); return p; }
/* cápsula de a até b com raio que muda; achX/achZ achatam a seção; zref diz para onde aponta a frente */
export function cap(a, b, ra, rb, o = {}) {
  a = vec(a); b = vec(b); const y = b.clone().sub(a); const L = Math.max(1e-5, y.length()); y.divideScalar(L);
  let z = o.zref ? vec(o.zref).clone() : new V3(0, 0, 1); z.addScaledVector(y, -z.dot(y)); if (z.lengthSq() < 1e-4) { z.set(1, 0, 0).addScaledVector(y, -y.x); } z.normalize();
  const x = new V3().crossVectors(y, z); const M = new M4().makeBasis(x, y, z).setPosition(a);
  const p = base(1, M, [ra, rb, L, o.achX || 1, o.achZ || 1], o); p.L = L; p.R = L + Math.max(ra, rb); return p;
}
/* caixa arredondada: centro, meias medidas, raio do canto */
export function cx(c, h, r, o = {}) { const p = base(2, mat(c, o.rot), [h[0] - r, h[1] - r, h[2] - r, r], o); p.R = Math.hypot(...h); return p; }
/* boca: elipsoide com o eixo x curvado (sorriso) e inclinado (sorriso de lado) */
export function boca(c, r, curva, incl, o = {}) { const p = base(3, mat(c, o.rot), [r[0], r[1], r[2], curva, incl], o); p.R = Math.max(...r) * 1.5; return p; }

const ST = 26; /* inv(12) t p(5) k sub ach.. */
function compilar(prims) {
  const n = prims.length, D = new Float64Array(n * ST), inv = new M4();
  prims.forEach((q, i) => { inv.copy(q.M).invert(); const e = inv.elements, o = i * ST;
    D[o] = e[0]; D[o + 1] = e[4]; D[o + 2] = e[8]; D[o + 3] = e[12]; D[o + 4] = e[1]; D[o + 5] = e[5]; D[o + 6] = e[9]; D[o + 7] = e[13]; D[o + 8] = e[2]; D[o + 9] = e[6]; D[o + 10] = e[10]; D[o + 11] = e[14];
    D[o + 12] = q.t; for (let j = 0; j < q.p.length; j++) D[o + 13 + j] = q.p[j]; D[o + 18] = q.k; D[o + 19] = q.sub ? 1 : 0; });
  return D;
}
function dist(D, o, x, y, z) {
  const lx = D[o] * x + D[o + 1] * y + D[o + 2] * z + D[o + 3], ly0 = D[o + 4] * x + D[o + 5] * y + D[o + 6] * z + D[o + 7], lz = D[o + 8] * x + D[o + 9] * y + D[o + 10] * z + D[o + 11];
  const t = D[o + 12]; let ly = ly0;
  if (t === 1) {
    const ra = D[o + 13], rb = D[o + 14], L = D[o + 15], ax = D[o + 16], az = D[o + 17]; const m = Math.min(ax, az);
    let u = ly / L; u = u < 0 ? 0 : u > 1 ? 1 : u; const X = lx / ax, Z = lz / az, Y = ly - u * L;
    return (Math.sqrt(X * X + Y * Y + Z * Z) - (ra + (rb - ra) * u)) * m;
  }
  if (t === 2) {
    const qx = Math.abs(lx) - D[o + 13], qy = Math.abs(ly) - D[o + 14], qz = Math.abs(lz) - D[o + 15]; const a = Math.max(qx, 0), b = Math.max(qy, 0), c = Math.max(qz, 0);
    return Math.sqrt(a * a + b * b + c * c) + Math.min(Math.max(qx, qy, qz), 0) - D[o + 16];
  }
  const rx = D[o + 13], ry = D[o + 14], rz = D[o + 15];
  if (t === 3) ly = ly - D[o + 16] * lx * lx - D[o + 17] * lx;
  const a = lx / rx, b = ly / ry, c = lz / rz; const k0 = Math.sqrt(a * a + b * b + c * c); const a2 = a / rx, b2 = b / ry, c2 = c / rz; const k1 = Math.sqrt(a2 * a2 + b2 * b2 + c2 * c2);
  return k1 < 1e-9 ? -Math.min(rx, ry, rz) : k0 * (k0 - 1) / k1;
}
let _dU = 0; /* distância da pele antes dos cortes */
function campo(D, L, nL, x, y, z) {
  let d = 1e3, cortou = false; _dU = 1e3;
  for (let q = 0; q < nL; q++) {
    const o = L[q] * ST, di = dist(D, o, x, y, z), k = D[o + 18];
    if (D[o + 19] === 0) { const h = k - Math.abs(d - di); d = Math.min(d, di); if (h > 0) d -= h * h / (4 * k); }
    else { if (!cortou) { _dU = d; cortou = true; } const e = -di, h = k - Math.abs(d - e); d = Math.max(d, e); if (h > 0) d += h * h / (4 * k); }
  }
  if (!cortou) _dU = d; return d;
}
/* buffers reaproveitados */
let G = new Float32Array(0), GS = new Int32Array(0), CI = new Int32Array(0), CS = new Int32Array(0), carimbo = 0;
const BL = 8;
/* devolve a malha: h = tamanho da célula; repouso = mesmas formas na pose de repouso (para a pintura andar com a pele) */
export function esculpir(prims, h, repouso, geo) {
  const D = compilar(prims), n = prims.length; const todos = new Int32Array(n); let kmax = 0; const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9], c = new V3();
  for (let i = 0; i < n; i++) { todos[i] = i; const q = prims[i]; kmax = Math.max(kmax, q.k); if (q.sub) continue; 
    if (q.t === 1) { const a = c.setFromMatrixPosition(q.M).toArray(); const b = new V3(0, q.L, 0).applyMatrix4(q.M).toArray(); for (let a_ = 0; a_ < 3; a_++) { lo[a_] = Math.min(lo[a_], a[a_] - q.p[0], b[a_] - q.p[1]); hi[a_] = Math.max(hi[a_], a[a_] + q.p[0], b[a_] + q.p[1]); } }
    else { c.setFromMatrixPosition(q.M); const p = c.toArray(); for (let a_ = 0; a_ < 3; a_++) { lo[a_] = Math.min(lo[a_], p[a_] - q.R); hi[a_] = Math.max(hi[a_], p[a_] + q.R); } } }
  const mg = 3 * h + kmax * 0.25; const nb = [0, 0, 0]; for (let a = 0; a < 3; a++) { lo[a] = Math.floor((lo[a] - mg) / h) * h; nb[a] = Math.ceil((hi[a] + mg - lo[a]) / h / BL); }
  const nx = nb[0] * BL + 1, ny = nb[1] * BL + 1, nz = nb[2] * BL + 1, tot = nx * ny * nz;
  if (G.length < tot) { G = new Float32Array(tot * 1.3 | 0); GS = new Int32Array(G.length); CI = new Int32Array(G.length); CS = new Int32Array(G.length); carimbo = 0; }
  carimbo++; const sx = 1, sy = nx, sz = nx * ny; const R = h * BL * 0.8661; const P = [], blocos = []; const lista = new Int32Array(n);
  for (let bz = 0; bz < nb[2]; bz++) for (let by = 0; by < nb[1]; by++) for (let bx = 0; bx < nb[0]; bx++) {
    const X = lo[0] + (bx + .5) * BL * h, Y = lo[1] + (by + .5) * BL * h, Z = lo[2] + (bz + .5) * BL * h;
    let dm = 1e9; for (let i = 0; i < n; i++) if (!prims[i].sub) dm = Math.min(dm, dist(D, i * ST, X, Y, Z)); if (dm > R * 1.6 + kmax) continue;
    let nl = 0; for (let i = 0; i < n; i++) { const di = dist(D, i * ST, X, Y, Z); if (prims[i].sub ? di < R * 1.8 + kmax : di < dm + 3.4 * R + kmax) lista[nl++] = i; }
    const d = campo(D, lista, nl, X, Y, Z); if (Math.abs(d) > R * 1.9 + kmax * .3) continue;
    const Lb = lista.slice(0, nl); blocos.push([bx, by, bz, Lb]);
    for (let k = 0; k <= BL; k++) for (let j = 0; j <= BL; j++) for (let i = 0; i <= BL; i++) { const gx = bx * BL + i, gy = by * BL + j, gz = bz * BL + k, id = gx + gy * sy + gz * sz; if (GS[id] === carimbo) continue; GS[id] = carimbo; G[id] = campo(D, Lb, nl, lo[0] + gx * h, lo[1] + gy * h, lo[2] + gz * h); }
  }
  /* um vértice por célula cortada pela superfície */
  const dono = []; const ar = [[0, 1], [2, 3], [4, 5], [6, 7], [0, 2], [1, 3], [4, 6], [5, 7], [0, 4], [1, 5], [2, 6], [3, 7]]; const g = new Float32Array(8);
  for (const B of blocos) for (let k = 0; k < BL; k++) for (let j = 0; j < BL; j++) for (let i = 0; i < BL; i++) {
    const gx = B[0] * BL + i, gy = B[1] * BL + j, gz = B[2] * BL + k, id = gx + gy * sy + gz * sz; let m = 0;
    for (let q = 0; q < 8; q++) { g[q] = G[id + (q & 1) + (q >> 1 & 1) * sy + (q >> 2) * sz]; if (g[q] < 0) m++; } if (m === 0 || m === 8) continue;
    let ax = 0, ay = 0, az = 0, c_ = 0; for (const [a, b] of ar) if (g[a] < 0 !== g[b] < 0) { const u = g[a] / (g[a] - g[b]); ax += (a & 1) + u * ((b & 1) - (a & 1)); ay += (a >> 1 & 1) + u * ((b >> 1 & 1) - (a >> 1 & 1)); az += (a >> 2) + u * ((b >> 2) - (a >> 2)); c_++; }
    CI[id] = P.length / 3; CS[id] = carimbo; P.push(lo[0] + (gx + ax / c_) * h, lo[1] + (gy + ay / c_) * h, lo[2] + (gz + az / c_) * h); dono.push(B[3]);
  }
  const idx = []; const quad = (a, b, c, d, vira) => { if (CS[a] !== carimbo || CS[b] !== carimbo || CS[c] !== carimbo || CS[d] !== carimbo) return; const A = CI[a], B = CI[b], C = CI[c], E = CI[d]; if (vira) idx.push(A, C, B, A, E, C); else idx.push(A, B, C, A, C, E); };
  for (const B of blocos) for (let k = 0; k < BL; k++) for (let j = 0; j < BL; j++) for (let i = 0; i < BL; i++) {
    const gx = B[0] * BL + i, gy = B[1] * BL + j, gz = B[2] * BL + k; const id = gx + gy * sy + gz * sz; const s = G[id] < 0;
    if (gy && gz && s !== G[id + sx] < 0) quad(id - sy - sz, id - sz, id, id - sy, !s);
    if (gx && gz && s !== G[id + sy] < 0) quad(id - sx - sz, id - sx, id, id - sz, !s);
    if (gx && gy && s !== G[id + sz] < 0) quad(id - sx - sy, id - sy, id, id - sx, !s);
  }
  /* encosta na superfície exata, normal lisa, posição de repouso e marcas */
  const nv = P.length / 3, pos = new Float32Array(P), nor = new Float32Array(nv * 3), rep = new Float32Array(nv * 3), tag = new Float32Array(nv * 4), sub = new Float32Array(nv); const e = h * .35, peso = Math.max(.006, h * 1.5);
  const Fr = (repouso || prims).map(q => { const m = q.M.elements; return [m[0], m[4], m[8], m[12], m[1], m[5], m[9], m[13], m[2], m[6], m[10], m[14], q.L]; });
  for (let i = 0; i < nv; i++) {
    const Lb = dono[i], nl = Lb.length; let x = pos[i * 3], y = pos[i * 3 + 1], z = pos[i * 3 + 2], gx, gy, gz;
    for (let it = 0; it < 2; it++) {
      const a = campo(D, Lb, nl, x + e, y - e, z - e), b = campo(D, Lb, nl, x - e, y - e, z + e), c_ = campo(D, Lb, nl, x - e, y + e, z - e), d = campo(D, Lb, nl, x + e, y + e, z + e);
      gx = (a - b - c_ + d) / (4 * e); gy = (-a - b + c_ + d) / (4 * e); gz = (-a + b - c_ + d) / (4 * e); const g2 = gx * gx + gy * gy + gz * gz + 1e-9;
      if (it < 1) for (let q = 0; q < 2; q++) { let f = campo(D, Lb, nl, x, y, z) / g2; const lim = h * .5 / Math.sqrt(g2); f = f > lim ? lim : f < -lim ? -lim : f; x -= gx * f; y -= gy * f; z -= gz * f; }
      else { const L = Math.sqrt(g2); nor[i * 3] = gx / L; nor[i * 3 + 1] = gy / L; nor[i * 3 + 2] = gz / L; }
    }
    pos[i * 3] = x; pos[i * 3 + 1] = y; pos[i * 3 + 2] = z; campo(D, Lb, nl, x, y, z); sub[i] = -_dU;
    let dm = 1e9; for (let q = 0; q < nl; q++) if (!prims[Lb[q]].sub) dm = Math.min(dm, dist(D, Lb[q] * ST, x, y, z)); let W = 0;
    for (let q = 0; q < nl; q++) { const p = Lb[q]; if (prims[p].sub) continue; const w = Math.exp(-(dist(D, p * ST, x, y, z) - dm) / peso); if (w < 1e-3) continue; W += w; const o = p * ST, F = Fr[p];
      const lx = D[o] * x + D[o + 1] * y + D[o + 2] * z + D[o + 3], ly = (D[o + 4] * x + D[o + 5] * y + D[o + 6] * z + D[o + 7]) * F[12] / prims[p].L, lz = D[o + 8] * x + D[o + 9] * y + D[o + 10] * z + D[o + 11];
      rep[i * 3] += w * (F[0] * lx + F[1] * ly + F[2] * lz + F[3]); rep[i * 3 + 1] += w * (F[4] * lx + F[5] * ly + F[6] * lz + F[7]); rep[i * 3 + 2] += w * (F[8] * lx + F[9] * ly + F[10] * lz + F[11]);
      const T = prims[p].tag; if (T) for (let a = 0; a < 4; a++) tag[i * 4 + a] += w * (T[a] || 0); }
    for (let a = 0; a < 3; a++) rep[i * 3 + a] /= W; for (let a = 0; a < 4; a++) tag[i * 4 + a] /= W;
  }
  geo = geo || new THREE.BufferGeometry(); geo.dispose(); 
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); geo.setAttribute('normal', new THREE.BufferAttribute(nor, 3)); geo.setAttribute('aRep', new THREE.BufferAttribute(rep, 3)); geo.setAttribute('aTag', new THREE.BufferAttribute(tag, 4)); geo.setAttribute('aSub', new THREE.BufferAttribute(sub, 1));
  geo.setIndex(new THREE.BufferAttribute(nv > 65535 ? new Uint32Array(idx) : new Uint16Array(idx), 1)); geo.boundingSphere = new THREE.Sphere(new V3((lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, (lo[2] + hi[2]) / 2), Math.hypot(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]));
  return geo;
}
/* material com pintura por código: glsl define vec3 pintar(vec3 r, vec4 tag, float sub, inout float rug) */
export function pele(glsl, uniforms = {}, o = {}) {
  const m = new THREE.MeshPhysicalMaterial({ color: '#ffffff', roughness: .62, sheen: .5, sheenRoughness: .5, sheenColor: new THREE.Color('#ffffff'), ...o }); m.userData.u = uniforms;
  m.onBeforeCompile = (s) => { Object.assign(s.uniforms, uniforms);
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec3 aRep; attribute vec4 aTag; attribute float aSub; varying vec3 vRep; varying vec4 vTag; varying float vSub;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvRep=aRep; vTag=aTag; vSub=aSub;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec3 vRep; varying vec4 vTag; varying float vSub;\nvec3 hx(int c){ vec3 s=vec3(float((c>>16)&255),float((c>>8)&255),float(c&255))/255.; return pow(s,vec3(2.2)); }\nfloat bd(float d){ float w=max(fwidth(d),1e-6); return smoothstep(w,-w,d); }\nfloat elp(vec2 p, vec2 r){ float a=length(p/r); return (a-1.)*min(r.x,r.y); }\nfloat rug_=1.;\n${glsl}`)
      .replace('#include <color_fragment>', '#include <color_fragment>\n{ float rr=1.; diffuseColor.rgb = pintar(vRep, vTag, vSub, rr); rug_=rr; }').replace('#include <roughnessmap_fragment>', 'float roughnessFactor = roughness*rug_;'); };
  m.customProgramCacheKey = () => glsl; return m;
}
export class Escultura extends THREE.Mesh {
  constructor(fn, h, material, poseRepouso) { super(new THREE.BufferGeometry(), material); this.fn = fn; this.h = h; this.rep = fn(poseRepouso); this.castShadow = this.receiveShadow = true; this.frustumCulled = false; this.chave = ''; }
  atualizar(p) { const pr = this.fn(p); let k = ''; for (const q of pr) { const e = q.M.elements; k += (e[0] + e[1] * 3 + e[2] * 5 + e[4] * 7 + e[5] * 11 + e[6] * 13 + e[12] * 17 + e[13] * 19 + e[14] * 23).toFixed(5) + q.p.reduce((a, b) => a * 1.37 + b, 0).toFixed(5); } if (k === this.chave) return pr; this.chave = k; esculpir(pr, this.h, this.rep, this.geometry); return pr; }
}

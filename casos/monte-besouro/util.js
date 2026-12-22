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

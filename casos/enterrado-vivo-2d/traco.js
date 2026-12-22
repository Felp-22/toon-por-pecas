// Traço de gravura em Canvas 2D: contorno que não engrossa com a câmera e hachura com espessura que varia com a sombra.
import { COR } from './estilo.js';
export const lerp = (a, b, t) => a + (b - a) * t, clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const ss = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
export const eo = (a, b, x) => 1 - Math.pow(1 - clamp((x - a) / (b - a)), 3), ei = (a, b, x) => Math.pow(clamp((x - a) / (b - a)), 2.4);
export const back = (a, b, x) => { const t = clamp((x - a) / (b - a)) - 1; return 1 + 2.4 * t * t * t + 1.4 * t * t; };
export const rnd = s => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
export const S = { X: null, z: 1, cinza: 0 };
// mundo em cinza: só o que está em VIVAS mantém a cor (roupa do homem, coleira)
const VIVAS = new Set([COR.paleto, COR.paletoE, COR.calca, COR.xadrez, COR.vermelho, COR.ouro, '#8d0f1e', '#ff8b86', COR.tinta]); const cm = new Map();
export const tom = c => { if (!S.cinza || VIVAS.has(c) || c[0] !== '#') return c; const k = c + S.cinza.toFixed(2); let r = cm.get(k); if (!r) { let h = c.slice(1); if (h.length === 3) h = [...h].map(x => x + x).join(''); const n = [0, 2, 4].map(i => parseInt(h.substr(i, 2), 16)), g = (n[0] * .3 + n[1] * .59 + n[2] * .11) * .8 + 8, q = [g * 1.0, g * .955, g * 1.02]; r = `rgb(${n.map((v, i) => Math.round(v + (Math.min(255, q[i]) - v) * S.cinza)).join()})`; cm.set(k, r); } return r; };
const memo = new Map(); export const P = d => { let p = memo.get(d); if (!p) memo.set(d, p = new Path2D(d)); return p; };
export const poli = (pts, fecha = true) => { const p = new Path2D(); pts.forEach((q, i) => i ? p.lineTo(q[0], q[1]) : p.moveTo(q[0], q[1])); if (fecha) p.closePath(); return p; };
export const elip = (x, y, rx, ry = rx, a = 0) => { const p = new Path2D(); p.ellipse(x, y, Math.abs(rx), Math.abs(ry), a, 0, 7); return p; };
export const rect = (x, y, w, h, r = 0) => { const p = new Path2D(); r ? p.roundRect(x, y, w, h, r) : p.rect(x, y, w, h); return p; };
export const lw = w => w / Math.pow(S.z, .55);
export function f(p, cor, l = 4.5, tinta = COR.tinta) { const X = S.X; if (typeof p === 'string') p = P(p); if (cor) { X.fillStyle = tom(cor); X.fill(p); } if (l) { X.strokeStyle = tom(tinta); X.lineWidth = lw(l); X.lineJoin = X.lineCap = 'round'; X.stroke(p); } return p; }
export function lin(p, l = 3, tinta = COR.tinta) { return f(p, null, l, tinta); }
export function em(x, y, r, s, fn) { const X = S.X, z = S.z; X.save(); X.translate(x, y); if (r) X.rotate(r); const a = Array.isArray(s) ? s : [s, s]; X.scale(a[0], a[1]); S.z = z * Math.abs(a[1]); fn(); S.z = z; X.restore(); }
export function dentro(p, fn) { S.X.save(); S.X.clip(typeof p === 'string' ? P(p) : p); fn(); S.X.restore(); }
// sombra: valor 'max' no ponto 0 caindo a zero no ponto 1
export const li = (x0, y0, x1, y1, max = .7) => { const dx = x1 - x0, dy = y1 - y0, d = dx * dx + dy * dy; return (x, y) => max * (1 - ((x - x0) * dx + (y - y0) * dy) / d); };
export const ra = (cx, cy, r0, r1, max = .7) => (x, y) => max * (Math.hypot(x - cx, y - cy) - r0) / (r1 - r0);
export function grav(p, b, ang, sp, fn, cor = COR.tinta, al = 1) {
  if (S.mini) return; const X = S.X; if (typeof p === 'string') p = P(p); if (typeof fn === 'number') { const k = fn; fn = () => k; }
  const s = sp / Math.pow(S.z, .62), c = Math.cos(ang), n = Math.sin(ang), cx = (b[0] + b[2]) / 2, cy = (b[1] + b[3]) / 2, R = Math.hypot(b[2] - b[0], b[3] - b[1]) / 2, st = Math.max(s * 1.5, R / 16);
  X.save(); if (p) X.clip(p); X.fillStyle = tom(cor); X.globalAlpha *= al; X.beginPath();
  const solta = r => { if (r.length < 2) return; const e = st * .45, a = r[0], z = r[r.length - 1]; X.moveTo(a[0] - c * e, a[1] - n * e); for (const q of r) X.lineTo(q[0] - n * q[2], q[1] + c * q[2]); X.lineTo(z[0] + c * e, z[1] + n * e); for (let i = r.length - 1; i >= 0; i--) X.lineTo(r[i][0] + n * r[i][2], r[i][1] - c * r[i][2]); X.closePath(); };
  for (let o = -R; o <= R; o += s) { let run = []; for (let u = -R; u <= R; u += st) { const x = cx + c * u - n * o, y = cy + n * u + c * o; const w = x < b[0] - st || x > b[2] + st || y < b[1] - st || y > b[3] + st ? 0 : clamp(fn(x, y), 0, .92) * s / 2; if (w > .05 * s) run.push([x, y, w]); else { solta(run); run = []; } } solta(run); }
  X.fill(); X.restore();
}
// vinheta gravada: linhas que engrossam para as bordas, calculada uma vez por tamanho
const vm = new Map();
export function vinheta(W, H, forca = .55, cx = .47, cy = .46, r0 = .55, r1 = 1.15, chave = '') {
  const k = [W, H, forca, cx, cy, r0, r1].join(); let c = vm.get(k);
  if (!c) { c = new OffscreenCanvas(W, H); const x = c.getContext('2d'), d = x.createImageData(W, H), e = W / 1080, sp = 11 * e, aa = 1 / sp;
    for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) { const r = Math.hypot((i / W - cx) / .62, (j / H - cy) / .72); const v = clamp((r - r0) / (r1 - r0)) * forca; const f = Math.abs(((i * .62 + j * .78) / sp % 1 + 1) % 1 - .5) * 2; const l = clamp((v * 1.05 - f) / (aa * 2) + .5) * (v > .02 ? 1 : 0); const q = (j * W + i) * 4; d.data[q] = 20; d.data[q + 1] = 12; d.data[q + 2] = 12; d.data[q + 3] = 255 * clamp(v * .55 + l * .5 * ss(0, .5, v)); }
    x.putImageData(d, 0, 0); vm.set(k, c); }
  S.X.save(); S.X.setTransform(1, 0, 0, 1, 0, 0); S.X.drawImage(c, 0, 0); S.X.restore();
}

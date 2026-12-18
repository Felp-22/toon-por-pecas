/* Texturas novas do Mao no mesmo padrão PBR do texturas.js: chão de terra batida, tijolo de barro (adobe), telha,
   palha trançada, lama do arrozal e o céu de dia. Nenhuma parede lisa (erro 2). */
import * as THREE from 'three';
import { rng } from './texturas.js';

const tela = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
function tex(c, cor = true, rep = [1, 1]) { const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rep[0], rep[1]); t.anisotropy = 8; t.colorSpace = cor ? THREE.SRGBColorSpace : THREE.NoColorSpace; return t; }
function normalDe(alt, forca = 2) {
  const w = alt.width, h = alt.height, src = alt.getContext('2d').getImageData(0, 0, w, h).data;
  const out = tela(w, h), cx = out.getContext('2d'), img = cx.createImageData(w, h), d = img.data;
  const H = (x, y) => src[(((y + h) % h) * w + ((x + w) % w)) * 4] / 255;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const dx = (H(x + 1, y) - H(x - 1, y)) * forca, dy = (H(x, y + 1) - H(x, y - 1)) * forca;
    let nx = -dx, ny = dy, nz = 1; const l = Math.hypot(nx, ny, nz); const i = (y * w + x) * 4;
    d[i] = (nx / l * 0.5 + 0.5) * 255; d[i + 1] = (ny / l * 0.5 + 0.5) * 255; d[i + 2] = (nz / l * 0.5 + 0.5) * 255; d[i + 3] = 255;
  }
  cx.putImageData(img, 0, 0); return out;
}
function manchas(cx, w, h, r, n, cor, tam = [8, 40], alfa = [0.03, 0.12]) {
  for (let i = 0; i < n; i++) { const x = r() * w, y = r() * h, s = tam[0] + r() * (tam[1] - tam[0]);
    for (const [ox, oy] of [[0, 0], [w, 0], [-w, 0], [0, h], [0, -h]]) { const g = cx.createRadialGradient(x + ox, y + oy, 0, x + ox, y + oy, s);
      g.addColorStop(0, cor.replace('A', (alfa[0] + r() * (alfa[1] - alfa[0])).toFixed(3))); g.addColorStop(1, cor.replace('A', '0')); cx.fillStyle = g; cx.fillRect(x + ox - s, y + oy - s, s * 2, s * 2); } }
}
const pacote = ({ cor, alt, forca = 2, rep = [1, 1] }) => ({ map: tex(cor, true, rep), normalMap: tex(normalDe(alt, forca), false, rep), roughnessMap: null });
export function material(p, extra = {}) { return new THREE.MeshStandardMaterial({ map: p.map, normalMap: p.normalMap, roughness: extra.roughness ?? 0.92, metalness: 0, ...extra }); }
export function repetir(p, rx, ry) { const q = {}; for (const k in p) if (p[k]) { q[k] = p[k].clone(); q[k].repeat.set(rx, ry); q[k].needsUpdate = true; } return q; }

/* terra batida: ocre com pedrinhas, marcas de pé e palha solta */
export function terra(seed = 3, base = '#9a7448') {
  const S = 1024, r = rng(seed), cor = tela(S, S), alt = tela(S, S), c = cor.getContext('2d'), a = alt.getContext('2d');
  c.fillStyle = base; c.fillRect(0, 0, S, S); a.fillStyle = '#808080'; a.fillRect(0, 0, S, S);
  manchas(c, S, S, r, 700, 'rgba(60,38,18,A)', [10, 90], [0.03, 0.12]); manchas(c, S, S, r, 400, 'rgba(230,200,150,A)', [8, 60], [0.03, 0.1]);
  manchas(a, S, S, r, 600, 'rgba(0,0,0,A)', [5, 40], [0.05, 0.2]);
  for (let i = 0; i < 900; i++) { const x = r() * S, y = r() * S, s = 1 + r() * 4, t = 90 + r() * 90 | 0; c.fillStyle = `rgb(${t},${t * 0.85 | 0},${t * 0.65 | 0})`; c.beginPath(); c.arc(x, y, s, 0, 7); c.fill(); a.fillStyle = '#d0d0d0'; a.beginPath(); a.arc(x, y, s, 0, 7); a.fill(); }
  for (let i = 0; i < 140; i++) { const x = r() * S, y = r() * S, l = 10 + r() * 26, an = r() * 6.28; c.strokeStyle = `rgba(${210 + r() * 40 | 0},${180 + r() * 30 | 0},90,0.7)`; c.lineWidth = 1.5; c.beginPath(); c.moveTo(x, y); c.lineTo(x + Math.cos(an) * l, y + Math.sin(an) * l); c.stroke(); }
  return pacote({ cor, alt, forca: 2.2 });
}
/* tijolo de barro (adobe) com reboco de barro caindo e palha aparente */
export function adobe(seed = 5, base = [150, 104, 66]) {
  const S = 1024, r = rng(seed), cor = tela(S, S), alt = tela(S, S), c = cor.getContext('2d'), a = alt.getContext('2d');
  c.fillStyle = '#5a3c26'; c.fillRect(0, 0, S, S); a.fillStyle = '#202020'; a.fillRect(0, 0, S, S);
  const bw = 128, bh = 56;
  for (let j = 0; j < S / bh + 1; j++) for (let i = -1; i < S / bw + 1; i++) {
    const x = i * bw + (j % 2) * bw / 2, y = j * bh, v = 0.82 + r() * 0.3;
    c.fillStyle = `rgb(${base[0] * v | 0},${base[1] * v | 0},${base[2] * v | 0})`; c.beginPath(); c.roundRect(x + 4, y + 4, bw - 8, bh - 8, 8); c.fill();
    a.fillStyle = `rgb(${190 + r() * 50 | 0},0,0)`; a.fillStyle = '#d8d8d8'; a.beginPath(); a.roundRect(x + 4, y + 4, bw - 8, bh - 8, 10); a.fill();
  }
  /* reboco de barro por cima, descascado */
  for (let i = 0; i < 26; i++) { const x = r() * S, y = r() * S, w = 80 + r() * 260, h = 60 + r() * 200; c.fillStyle = `rgba(${176 + r() * 20 | 0},${136 + r() * 16 | 0},${92 + r() * 14 | 0},0.9)`; c.beginPath(); for (let k = 0; k < 12; k++) { const an = k / 12 * 6.28, rr = 0.7 + r() * 0.4; c.lineTo(x + Math.cos(an) * w / 2 * rr, y + Math.sin(an) * h / 2 * rr); } c.closePath(); c.fill(); a.fillStyle = '#f0f0f0'; a.fill(); }
  manchas(c, S, S, r, 500, 'rgba(40,24,12,A)', [10, 80], [0.03, 0.14]);
  for (let i = 0; i < 400; i++) { const x = r() * S, y = r() * S, l = 6 + r() * 14, an = r() * 6.28; c.strokeStyle = 'rgba(230,200,120,0.6)'; c.lineWidth = 1.2; c.beginPath(); c.moveTo(x, y); c.lineTo(x + Math.cos(an) * l, y + Math.sin(an) * l); c.stroke(); }
  return pacote({ cor, alt, forca: 3 });
}
/* telha cinza de canal, em fileiras */
export function telha(seed = 8) {
  const S = 512, r = rng(seed), cor = tela(S, S), alt = tela(S, S), c = cor.getContext('2d'), a = alt.getContext('2d');
  const w = 32;
  for (let x = 0; x < S; x += w) for (let y = 0; y < S; y += 64) {
    const g = c.createLinearGradient(x, 0, x + w, 0), v = 70 + r() * 30 | 0; g.addColorStop(0, `rgb(${v - 30},${v - 28},${v - 24})`); g.addColorStop(0.5, `rgb(${v + 20},${v + 22},${v + 26})`); g.addColorStop(1, `rgb(${v - 30},${v - 28},${v - 24})`);
    c.fillStyle = g; c.fillRect(x, y, w, 64); c.fillStyle = 'rgba(0,0,0,0.45)'; c.fillRect(x, y + 58, w, 6);
    const h = a.createLinearGradient(x, 0, x + w, 0); h.addColorStop(0, '#202020'); h.addColorStop(0.5, '#f0f0f0'); h.addColorStop(1, '#202020'); a.fillStyle = h; a.fillRect(x, y, w, 64);
  }
  manchas(c, S, S, r, 120, 'rgba(60,80,40,A)', [8, 40], [0.05, 0.15]);
  return pacote({ cor, alt, forca: 3 });
}
/* palha trançada (cesto, esteira) */
export function palha(seed = 12) {
  const S = 256, r = rng(seed), cor = tela(S, S), alt = tela(S, S), c = cor.getContext('2d'), a = alt.getContext('2d');
  for (let y = 0; y < S; y += 16) for (let x = 0; x < S; x += 16) { const hz = ((x + y) / 16) % 2 === 0, v = 0.85 + r() * 0.25;
    c.fillStyle = `rgb(${200 * v | 0},${160 * v | 0},${90 * v | 0})`; c.fillRect(x, y, 16, 16); c.fillStyle = 'rgba(90,60,20,0.5)'; hz ? c.fillRect(x, y + 14, 16, 2) : c.fillRect(x + 14, y, 2, 16);
    a.fillStyle = hz ? '#c0c0c0' : '#909090'; a.fillRect(x, y, 16, 16); }
  return pacote({ cor, alt, forca: 2 });
}
/* lama e água do arrozal, com reflexo do céu */
export function lama(seed = 14) {
  const S = 512, r = rng(seed), cor = tela(S, S), alt = tela(S, S), c = cor.getContext('2d'), a = alt.getContext('2d');
  c.fillStyle = '#6a7a6a'; c.fillRect(0, 0, S, S); a.fillStyle = '#808080'; a.fillRect(0, 0, S, S);
  manchas(c, S, S, r, 300, 'rgba(70,60,40,A)', [10, 60], [0.05, 0.2]); manchas(c, S, S, r, 200, 'rgba(180,210,230,A)', [10, 60], [0.05, 0.2]);
  manchas(a, S, S, r, 200, 'rgba(255,255,255,A)', [6, 30], [0.05, 0.15]);
  return pacote({ cor, alt, forca: 1 });
}
/* céu de dia: azul forte em cima, claro no horizonte, nuvens fofas (fundo esférico). tom 0 = dia, 1 = cinzento */
export function ceuDia(seed = 31, tom = 0) {
  const W = 2048, H = 1024, cv = tela(W, H), c = cv.getContext('2d'), r = rng(seed);
  const mix = (a, b) => a.map((v, i) => v + (b[i] - v) * tom | 0);
  const topo = mix([46, 112, 196], [120, 126, 136]), meio = mix([120, 176, 228], [168, 170, 172]), hor = mix([236, 222, 196], [200, 196, 188]);
  const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, `rgb(${topo})`); g.addColorStop(0.38, `rgb(${meio})`); g.addColorStop(0.5, `rgb(${hor})`); g.addColorStop(1, `rgb(${hor})`);
  c.fillStyle = g; c.fillRect(0, 0, W, H);
  for (let i = 0; i < 26; i++) { const x = r() * W, y = H * (0.2 + r() * 0.26), s = 40 + r() * 80;
    for (let k = 0; k < 9; k++) { const gx = x + (r() - 0.5) * s * 3, gy = y + (r() - 0.6) * s * 0.7, gs = s * (0.5 + r() * 0.6), gg = c.createRadialGradient(gx, gy, 0, gx, gy, gs);
      gg.addColorStop(0, `rgba(255,255,255,${0.75 - tom * 0.3})`); gg.addColorStop(0.6, `rgba(250,250,252,${0.45 - tom * 0.2})`); gg.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = gg; c.fillRect(gx - gs, gy - gs, gs * 2, gs * 2); } }
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.mapping = THREE.EquirectangularReflectionMapping; return t;
}

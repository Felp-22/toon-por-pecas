/* Texturas sujas feitas em código, no padrão PBR: cor (map), aspereza (roughnessMap) e relevo (normalMap).
   Cada função desenha um mapa de altura junto com a cor; o relevo sai da altura por diferença de vizinhos. */
import * as THREE from 'three';

export function rng(seed = 1) { let a = seed >>> 0; return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
const tela = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };

function tex(c, cor = true, rep = [1, 1]) {
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rep[0], rep[1]);
  t.anisotropy = 8; t.colorSpace = cor ? THREE.SRGBColorSpace : THREE.NoColorSpace; return t;
}
/* relevo a partir da altura (canal R), com borda que dá a volta para repetir sem emenda */
function normalDe(alt, forca = 2) {
  const w = alt.width, h = alt.height, src = alt.getContext('2d').getImageData(0, 0, w, h).data;
  const out = tela(w, h), cx = out.getContext('2d'), img = cx.createImageData(w, h), d = img.data;
  const H = (x, y) => src[(((y + h) % h) * w + ((x + w) % w)) * 4] / 255;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const dx = (H(x + 1, y) - H(x - 1, y)) * forca, dy = (H(x, y + 1) - H(x, y - 1)) * forca;
    let nx = -dx, ny = dy, nz = 1; const l = Math.hypot(nx, ny, nz); nx /= l; ny /= l; nz /= l;
    const i = (y * w + x) * 4; d[i] = (nx * 0.5 + 0.5) * 255; d[i + 1] = (ny * 0.5 + 0.5) * 255; d[i + 2] = (nz * 0.5 + 0.5) * 255; d[i + 3] = 255;
  }
  cx.putImageData(img, 0, 0); return out;
}
/* ruído de manchas: muitas bolhas suaves de tamanhos variados */
function manchas(cx, w, h, r, n, cor, tam = [8, 40], alfa = [0.03, 0.12]) {
  for (let i = 0; i < n; i++) {
    const x = r() * w, y = r() * h, s = tam[0] + r() * (tam[1] - tam[0]);
    for (const [ox, oy] of [[0, 0], [w, 0], [-w, 0], [0, h], [0, -h]]) {
      const g = cx.createRadialGradient(x + ox, y + oy, 0, x + ox, y + oy, s);
      g.addColorStop(0, cor.replace('A', (alfa[0] + r() * (alfa[1] - alfa[0])).toFixed(3))); g.addColorStop(1, cor.replace('A', '0'));
      cx.fillStyle = g; cx.fillRect(x + ox - s, y + oy - s, s * 2, s * 2);
    }
  }
}
/* lascas irregulares (reboco descascado) */
function lasca(cx, x, y, s, r) {
  cx.beginPath(); const n = 9 + Math.floor(r() * 6);
  for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2, rr = s * (0.45 + r() * 0.75) * (i % 2 ? 0.55 : 1); cx[i ? 'lineTo' : 'moveTo'](x + Math.cos(a) * rr * 1.6, y + Math.sin(a) * rr * 0.7); }
  cx.closePath(); cx.fill();
}
function pacote({ cor, alt, rough, forca = 2, rep = [1, 1] }) {
  return { map: tex(cor, true, rep), normalMap: tex(normalDe(alt, forca), false, rep), roughnessMap: rough ? tex(rough, false, rep) : null };
}
export function material(p, extra = {}) {
  return new THREE.MeshStandardMaterial({ map: p.map, normalMap: p.normalMap, roughnessMap: p.roughnessMap, roughness: p.roughnessMap ? 1 : (extra.roughness ?? 0.85), metalness: 0, ...extra });
}
export function repetir(p, rx, ry) { const q = {}; for (const k in p) if (p[k]) { q[k] = p[k].clone(); q[k].repeat.set(rx, ry); q[k].needsUpdate = true; } return q; }

/* paralelepípedo: pedras arredondadas em fileiras, juntas fundas e escuras */
export function paralelepipedo(seed = 3) {
  const S = 1024, r = rng(seed), cor = tela(S, S), alt = tela(S, S), ru = tela(S, S);
  const c = cor.getContext('2d'), a = alt.getContext('2d'), u = ru.getContext('2d');
  c.fillStyle = '#1c1d22'; c.fillRect(0, 0, S, S); a.fillStyle = '#000'; a.fillRect(0, 0, S, S); u.fillStyle = '#eee'; u.fillRect(0, 0, S, S);
  const passo = 64, lin = S / passo;
  for (let j = 0; j < lin; j++) for (let i = -1; i <= lin; i++) {
    const x = (i + (j % 2) * 0.5) * passo + (r() - 0.5) * 10, y = (j + 0.5) * passo + (r() - 0.5) * 8;
    const rx = passo * (0.4 + r() * 0.06), ry = passo * (0.38 + r() * 0.06), tom = 60 + r() * 40, az = 6 + r() * 10;
    for (const ox of [0, S, -S]) for (const oy of [0, S, -S]) {
      const X = x + ox, Y = y + oy; if (X < -passo || X > S + passo || Y < -passo || Y > S + passo) continue;
      const g = a.createRadialGradient(X, Y, 0, X, Y, Math.max(rx, ry)); g.addColorStop(0, '#fff'); g.addColorStop(0.65, '#c8c8c8'); g.addColorStop(1, '#202020');
      a.fillStyle = g; a.beginPath(); a.ellipse(X, Y, rx, ry, r() * 0.4, 0, Math.PI * 2); a.fill();
      c.fillStyle = `rgb(${tom},${tom + 3},${tom + az})`; c.beginPath(); c.ellipse(X, Y, rx, ry, 0, 0, Math.PI * 2); c.fill();
      u.fillStyle = `rgb(${120 + r() * 60 | 0},0,0)`; u.fillStyle = `#${(140 + r() * 50 | 0).toString(16).repeat(3)}`; u.beginPath(); u.ellipse(X, Y, rx * 0.9, ry * 0.9, 0, 0, Math.PI * 2); u.fill();
    }
  }
  manchas(c, S, S, r, 220, 'rgba(10,8,6,A)', [10, 60], [0.05, 0.22]); manchas(c, S, S, r, 80, 'rgba(120,120,130,A)', [6, 24], [0.04, 0.1]);
  return pacote({ cor, alt, rough: ru, forca: 3.2 });
}

/* paralelepípedo irregular (células de Voronoi): pedras de formas diferentes, juntas fundas, topo gasto */
export function pedras(seed = 4, n = 14) {
  const S = 1024, r = rng(seed), cor = tela(S, S), alt = tela(S, S), ru = tela(S, S);
  const cel = S / n, pts = [];
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) pts.push({ x: (i + 0.15 + r() * 0.7) * cel, y: (j + 0.15 + r() * 0.7) * cel, tom: 0.55 + r() * 0.5, az: r() });
  const P = (i, j) => { const ii = (i + n) % n, jj = (j + n) % n, p = pts[jj * n + ii]; return [p.x + (i - ii) * cel, p.y + (j - jj) * cel, p]; };
  const ci = cor.getContext('2d').createImageData(S, S), ai = alt.getContext('2d').createImageData(S, S), ui = ru.getContext('2d').createImageData(S, S);
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
    const gi = Math.floor(x / cel), gj = Math.floor(y / cel); let d1 = 1e9, d2 = 1e9, best = null;
    for (let dj = -1; dj <= 1; dj++) for (let di = -1; di <= 1; di++) { const [px, py, p] = P(gi + di, gj + dj); const d = Math.hypot(x - px, y - py); if (d < d1) { d2 = d1; d1 = d; best = p; } else if (d < d2) d2 = d; }
    const borda = (d2 - d1) / cel; const h = Math.min(1, borda / 0.16); const hh = h * h * (3 - 2 * h);
    const k = (y * S + x) * 4, ruido = (Math.sin(x * 0.9 + y * 1.7) * Math.sin(x * 0.37 - y * 0.53)) * 0.06;
    const v = (best.tom + ruido) * (0.25 + 0.75 * hh);
    ci.data[k] = 70 * v | 0; ci.data[k + 1] = 72 * v | 0; ci.data[k + 2] = (80 + best.az * 18) * v | 0; ci.data[k + 3] = 255;
    const a = (hh * 0.85 + (1 - d1 / cel) * 0.15) * 255; ai.data[k] = ai.data[k + 1] = ai.data[k + 2] = a; ai.data[k + 3] = 255;
    const u = (0.95 - hh * 0.35 + ruido) * 255; ui.data[k] = ui.data[k + 1] = ui.data[k + 2] = u; ui.data[k + 3] = 255;
  }
  cor.getContext('2d').putImageData(ci, 0, 0); alt.getContext('2d').putImageData(ai, 0, 0); ru.getContext('2d').putImageData(ui, 0, 0);
  manchas(cor.getContext('2d'), S, S, r, 160, 'rgba(8,6,4,A)', [20, 90], [0.05, 0.2]);
  return pacote({ cor, alt, rough: ru, forca: 4 });
}

/* reboco sujo de prédio: base, faixas de andar, lascas escuras e escorridos */
export function rebocoPredio({ base = '#7a5434', seed = 5, lascas = 150, escuro = 'rgba(40,22,12,A)' } = {}) {
  const S = 1024, r = rng(seed), cor = tela(S, S), alt = tela(S, S);
  const c = cor.getContext('2d'), a = alt.getContext('2d');
  c.fillStyle = base; c.fillRect(0, 0, S, S); a.fillStyle = '#808080'; a.fillRect(0, 0, S, S);
  manchas(c, S, S, r, 500, 'rgba(0,0,0,A)', [10, 90], [0.02, 0.08]); manchas(c, S, S, r, 300, 'rgba(255,230,190,A)', [8, 60], [0.02, 0.06]);
  /* escorridos verticais */
  for (let i = 0; i < 60; i++) { const x = r() * S, y = r() * S, l = 60 + r() * 240, g = c.createLinearGradient(0, y, 0, y + l); g.addColorStop(0, escuro.replace('A', '0.18')); g.addColorStop(1, escuro.replace('A', '0')); c.fillStyle = g; c.fillRect(x, y, 2 + r() * 5, l); }
  /* juntas de painel */
  c.fillStyle = 'rgba(0,0,0,0.25)'; a.fillStyle = '#3a3a3a';
  for (let y = 0; y < S; y += 256) { c.fillRect(0, y, S, 4); a.fillRect(0, y, S, 4); }
  for (let x = 0; x < S; x += 256) { c.fillRect(x, 0, 3, S); a.fillRect(x, 0, 3, S); }
  /* lascas: o reboco caiu e mostra o fundo escuro */
  for (let i = 0; i < lascas; i++) {
    const x = r() * S, y = r() * S, s = 4 + r() * 14;
    c.fillStyle = escuro.replace('A', (0.55 + r() * 0.35).toFixed(2)); lasca(c, x, y, s, r);
    a.fillStyle = '#404040'; lasca(a, x, y, s, r);
  }
  return pacote({ cor, alt, forca: 2.5 });
}

/* parede de cozinha: reboco claro manchado em cima */
export function rebocoClaro(seed = 7, base = '#b9ac93') {
  const S = 1024, r = rng(seed), cor = tela(S, S), alt = tela(S, S), c = cor.getContext('2d'), a = alt.getContext('2d');
  c.fillStyle = base; c.fillRect(0, 0, S, S); a.fillStyle = '#808080'; a.fillRect(0, 0, S, S);
  manchas(c, S, S, r, 900, 'rgba(70,55,35,A)', [6, 70], [0.03, 0.12]); manchas(c, S, S, r, 300, 'rgba(255,250,235,A)', [6, 50], [0.03, 0.1]);
  manchas(a, S, S, r, 800, 'rgba(0,0,0,A)', [3, 20], [0.05, 0.2]);
  for (let i = 0; i < 25; i++) { c.strokeStyle = 'rgba(60,45,30,0.35)'; c.lineWidth = 1; c.beginPath(); let x = r() * S, y = r() * S; c.moveTo(x, y); for (let k = 0; k < 8; k++) { x += (r() - 0.5) * 30; y += r() * 25; c.lineTo(x, y); } c.stroke(); }
  return pacote({ cor, alt, forca: 1.5 });
}

/* barra pintada (verde) com tinta descascando em placas claras */
export function barraPintada(seed = 9, base = '#1f3326', placa = '#9c8a64') {
  const S = 1024, r = rng(seed), cor = tela(S, S), alt = tela(S, S), ru = tela(S, S);
  const c = cor.getContext('2d'), a = alt.getContext('2d'), u = ru.getContext('2d');
  c.fillStyle = base; c.fillRect(0, 0, S, S); a.fillStyle = '#909090'; a.fillRect(0, 0, S, S); u.fillStyle = '#707070'; u.fillRect(0, 0, S, S);
  manchas(c, S, S, r, 600, 'rgba(0,0,0,A)', [10, 80], [0.03, 0.15]); manchas(c, S, S, r, 200, 'rgba(90,120,90,A)', [10, 60], [0.03, 0.08]);
  for (let i = 0; i < 70; i++) {
    const x = r() * S, y = r() * S, s = 8 + r() * 26;
    c.fillStyle = placa; lasca(c, x, y, s, r); c.strokeStyle = 'rgba(40,30,15,0.7)'; c.lineWidth = 2; c.stroke();
    a.fillStyle = '#505050'; lasca(a, x, y, s, r); u.fillStyle = '#e0e0e0'; lasca(u, x, y, s, r);
  }
  return pacote({ cor, alt, rough: ru, forca: 2.5 });
}

/* piso de ladrilhos octogonais com quadradinhos escuros e rachaduras */
export function ladrilhoOctogonal(seed = 11) {
  const S = 1024, r = rng(seed), cor = tela(S, S), alt = tela(S, S), ru = tela(S, S);
  const c = cor.getContext('2d'), a = alt.getContext('2d'), u = ru.getContext('2d');
  c.fillStyle = '#1a1412'; c.fillRect(0, 0, S, S); a.fillStyle = '#202020'; a.fillRect(0, 0, S, S); u.fillStyle = '#ddd'; u.fillRect(0, 0, S, S);
  const P = 128, k = P * 0.29;
  const pts = [[k, 0], [P - k, 0], [P, k], [P, P - k], [P - k, P], [k, P], [0, P - k], [0, k]];
  const oct = (cx, x, y, m) => { const s = (P - 2 * m) / P; cx.beginPath(); pts.forEach(([px, py], i) => cx[i ? 'lineTo' : 'moveTo'](x + m + px * s, y + m + py * s)); cx.closePath(); };
  const losango = (cx, x, y, q) => { cx.beginPath(); cx.moveTo(x - q, y); cx.lineTo(x, y - q); cx.lineTo(x + q, y); cx.lineTo(x, y + q); cx.closePath(); cx.fill(); };
  for (let j = 0; j < S / P; j++) for (let i = 0; i < S / P; i++) {
    const x = i * P, y = j * P, clara = (i + j) % 2 === 0, tom = clara ? [214, 196, 160] : [168, 88, 56], v = (r() - 0.5) * 24;
    c.fillStyle = `rgb(${tom[0] + v | 0},${tom[1] + v | 0},${tom[2] + v | 0})`; oct(c, x, y, 3); c.fill();
    a.fillStyle = '#e8e8e8'; oct(a, x, y, 3); a.fill(); u.fillStyle = `#${(90 + r() * 50 | 0).toString(16).repeat(3)}`; oct(u, x, y, 3); u.fill();
    c.fillStyle = '#23262e'; a.fillStyle = '#c0c0c0';
    for (const [qx, qy] of [[x, y], [x + P, y], [x, y + P], [x + P, y + P]]) { losango(c, qx, qy, k - 4); losango(a, qx, qy, k - 4); }
    if (r() < 0.35) { c.strokeStyle = 'rgba(30,20,15,0.6)'; a.strokeStyle = '#303030'; c.lineWidth = a.lineWidth = 1.5; let px = x + r() * P, py = y + r() * P; c.beginPath(); a.beginPath(); c.moveTo(px, py); a.moveTo(px, py); for (let q = 0; q < 5; q++) { px += (r() - 0.5) * 40; py += (r() - 0.5) * 40; c.lineTo(px, py); a.lineTo(px, py); } c.stroke(); a.stroke(); }
  }
  manchas(c, S, S, r, 400, 'rgba(20,12,6,A)', [10, 80], [0.04, 0.16]);
  return pacote({ cor, alt, rough: ru, forca: 2 });
}

/* toalha xadrez vermelha e branca com trama */
export function xadrez(seed = 13) {
  const S = 512, r = rng(seed), cor = tela(S, S), alt = tela(S, S), c = cor.getContext('2d'), a = alt.getContext('2d');
  c.fillStyle = '#efe4d2'; c.fillRect(0, 0, S, S); const q = 32;
  c.fillStyle = 'rgba(196,40,40,0.55)'; for (let i = 0; i < S; i += q * 2) { c.fillRect(i, 0, q, S); c.fillRect(0, i, S, q); }
  a.fillStyle = '#808080'; a.fillRect(0, 0, S, S); for (let i = 0; i < S; i += 2) { a.fillStyle = i % 4 ? '#8a8a8a' : '#747474'; a.fillRect(i, 0, 1, S); a.fillRect(0, i, S, 1); }
  manchas(c, S, S, r, 60, 'rgba(90,40,20,A)', [5, 30], [0.04, 0.12]);
  return pacote({ cor, alt, forca: 1 });
}

/* tacos de madeira em espinha de peixe */
export function espinhaDePeixe(seed = 17, tom = [1, 0.6, 0.3]) {
  const S = 1024, r = rng(seed), cor = tela(S, S), alt = tela(S, S), ru = tela(S, S);
  const c = cor.getContext('2d'), a = alt.getContext('2d'), u = ru.getContext('2d');
  c.fillStyle = '#3a1e0e'; c.fillRect(0, 0, S, S); a.fillStyle = '#000'; a.fillRect(0, 0, S, S); u.fillStyle = '#aaa'; u.fillRect(0, 0, S, S);
  const L = 128, W = 32;
  for (let j = -2; j < S / W + 2; j++) for (let i = -2; i < S / L * 2 + 2; i++) for (const lado of [0, 1]) {
    const x0 = i * L / 2 * 2 + lado * L / 2, y0 = j * W * 2 + lado * W;
    c.save(); a.save(); u.save();
    for (const cx of [c, a, u]) { cx.translate(x0 % S, y0 % S); cx.rotate(lado ? Math.PI / 4 : -Math.PI / 4); }
    const t = 120 + r() * 50; c.fillStyle = `rgb(${(t + 40) * tom[0] | 0},${t * tom[1] | 0},${t * tom[2] | 0})`; c.fillRect(1, 1, L - 2, W - 2);
    for (let k = 0; k < 6; k++) { c.fillStyle = `rgba(60,25,8,${0.15 + r() * 0.2})`; c.fillRect(1, 2 + r() * (W - 4), L - 2, 1); }
    a.fillStyle = '#d0d0d0'; a.fillRect(1, 1, L - 2, W - 2); u.fillStyle = `#${(80 + r() * 40 | 0).toString(16).repeat(3)}`; u.fillRect(1, 1, L - 2, W - 2);
    c.restore(); a.restore(); u.restore();
  }
  manchas(c, S, S, r, 200, 'rgba(10,5,0,A)', [20, 90], [0.03, 0.1]);
  return pacote({ cor, alt, rough: ru, forca: 1.5 });
}

/* assoalho de tábuas retas (substitui o taco em espinha: o padrão fazia ganchos escuros que podiam lembrar símbolo) */
export function tabuado(seed = 31, tom = [1, 0.6, 0.3]) {
  const S = 1024, r = rng(seed), cor = tela(S, S), alt = tela(S, S), ru = tela(S, S);
  const c = cor.getContext('2d'), a = alt.getContext('2d'), u = ru.getContext('2d');
  c.fillStyle = '#3a1e0e'; c.fillRect(0, 0, S, S); a.fillStyle = '#000'; a.fillRect(0, 0, S, S); u.fillStyle = '#aaa'; u.fillRect(0, 0, S, S);
  const W = 85;
  for (let i = 0; i * W < S; i++) {
    let y = -r() * 400;
    while (y < S) {
      const comp = 300 + r() * 400, t = 120 + r() * 50;
      c.fillStyle = `rgb(${(t + 40) * tom[0] | 0},${t * tom[1] | 0},${t * tom[2] | 0})`; c.fillRect(i * W + 2, y + 2, W - 4, comp - 4);
      for (let k = 0; k < 10; k++) { c.fillStyle = `rgba(60,25,8,${0.12 + r() * 0.18})`; c.fillRect(i * W + 4 + r() * (W - 8), y + 2, 1.5, comp - 4); }
      a.fillStyle = '#d0d0d0'; a.fillRect(i * W + 2, y + 2, W - 4, comp - 4);
      u.fillStyle = `#${(80 + r() * 40 | 0).toString(16).repeat(3)}`; u.fillRect(i * W + 2, y + 2, W - 4, comp - 4);
      y += comp;
    }
  }
  manchas(c, S, S, r, 200, 'rgba(10,5,0,A)', [20, 90], [0.03, 0.1]);
  return pacote({ cor, alt, rough: ru, forca: 1.5 });
}

/* veludo vermelho com pregas verticais */
export function veludo(seed = 19, base = [120, 14, 18], pregas = 16) {
  const S = 512, r = rng(seed), cor = tela(S, S), alt = tela(S, S), c = cor.getContext('2d'), a = alt.getContext('2d');
  for (let x = 0; x < S; x++) { const f = 0.5 + 0.5 * Math.sin(x / S * Math.PI * 2 * pregas + Math.sin(x * 0.05) * 0.4); const k = 0.55 + 0.45 * f; c.fillStyle = `rgb(${base[0] * k | 0},${base[1] * k | 0},${base[2] * k | 0})`; c.fillRect(x, 0, 1, S); const g = f * 255 | 0; a.fillStyle = `rgb(${g},${g},${g})`; a.fillRect(x, 0, 1, S); }
  manchas(c, S, S, r, 80, 'rgba(0,0,0,A)', [20, 80], [0.03, 0.1]);
  return pacote({ cor, alt, forca: 4 });
}

/* madeira escura (cadeiras, mesas) */
export function madeira(seed = 23, base = [70, 40, 22]) {
  const S = 256, r = rng(seed), cor = tela(S, S), alt = tela(S, S), c = cor.getContext('2d'), a = alt.getContext('2d');
  for (let y = 0; y < S; y++) { const v = Math.sin(y * 0.35 + Math.sin(y * 0.05) * 3) * 0.5 + 0.5, k = 0.75 + v * 0.3; c.fillStyle = `rgb(${base[0] * k | 0},${base[1] * k | 0},${base[2] * k | 0})`; c.fillRect(0, y, S, 1); const g = 100 + v * 60 | 0; a.fillStyle = `rgb(${g},${g},${g})`; a.fillRect(0, y, S, 1); }
  manchas(c, S, S, r, 40, 'rgba(0,0,0,A)', [5, 30], [0.05, 0.15]);
  return pacote({ cor, alt, forca: 1 });
}

/* tecido listrado (camisa) */
export function listrado(cA = '#e9e6de', cB = '#2a3f73', n = 22) {
  const S = 256, cor = tela(S, S), c = cor.getContext('2d'); c.fillStyle = cA; c.fillRect(0, 0, S, S); c.fillStyle = cB; for (let i = 0; i < n; i++) c.fillRect(0, i * S / n, S, S / n * 0.42);
  const t = tex(cor, true); return t;
}

/* céu noturno em degradê com estrelas fracas */
export function ceuNoturno() {
  const W = 1024, H = 512, cor = tela(W, H), c = cor.getContext('2d'), r = rng(31);
  const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#05070d'); g.addColorStop(0.45, '#0d1424'); g.addColorStop(0.62, '#222c44'); g.addColorStop(1, '#2b3550');
  c.fillStyle = g; c.fillRect(0, 0, W, H);
  for (let i = 0; i < 260; i++) { c.fillStyle = `rgba(220,230,255,${0.15 + r() * 0.5})`; c.fillRect(r() * W, r() * H * 0.55, 1, 1); }
  const t = tex(cor, true); t.mapping = THREE.EquirectangularReflectionMapping; return t;
}

/* ---------- heroi_hitler ---------- */
/* papel de parede de flores em faixas (anos 30), com manchas e emendas */
export function papelParede(seed = 101, fundo = '#c8a868', faixa = '#b4924e', flor = '#8a3a2a', folha = '#4a6a3a') {
  const S = 1024, r = rng(seed), cor = tela(S, S), alt = tela(S, S), c = cor.getContext('2d'), a = alt.getContext('2d');
  c.fillStyle = fundo; c.fillRect(0, 0, S, S); a.fillStyle = '#808080'; a.fillRect(0, 0, S, S);
  for (let x = 0; x < S; x += 128) { c.fillStyle = faixa; c.fillRect(x + 54, 0, 20, S); }
  for (let j = 0; j < 8; j++) for (let i = 0; i < 8; i++) {
    const x = i * 128 + (j % 2) * 64 + 0, y = j * 128 + 64;
    c.fillStyle = folha; for (const s of [-1, 1]) { c.beginPath(); c.ellipse(x + s * 14, y + 10, 12, 5, s * 0.6, 0, 7); c.fill(); }
    c.fillStyle = flor; for (let k = 0; k < 5; k++) { const an = k / 5 * Math.PI * 2; c.beginPath(); c.ellipse(x + Math.cos(an) * 9, y + Math.sin(an) * 9, 7, 7, 0, 0, 7); c.fill(); }
    c.fillStyle = '#e8c86a'; c.beginPath(); c.arc(x, y, 5, 0, 7); c.fill();
    a.fillStyle = '#9a9a9a'; a.beginPath(); a.arc(x, y, 16, 0, 7); a.fill();
  }
  manchas(c, S, S, r, 500, 'rgba(70,45,20,A)', [10, 90], [0.03, 0.12]);
  c.fillStyle = 'rgba(60,40,20,0.25)'; for (let x = 0; x < S; x += 256) c.fillRect(x, 0, 2, S);
  return pacote({ cor, alt, forca: 1.2 });
}
/* tijolo aparente, juntas fundas */
export function tijolo(seed = 103, base = [150, 70, 48]) {
  const S = 1024, r = rng(seed), cor = tela(S, S), alt = tela(S, S), c = cor.getContext('2d'), a = alt.getContext('2d');
  c.fillStyle = '#6a6258'; c.fillRect(0, 0, S, S); a.fillStyle = '#202020'; a.fillRect(0, 0, S, S);
  const H = 64, W = 128;
  for (let j = 0; j < S / H; j++) for (let i = -1; i <= S / W; i++) {
    const x = i * W + (j % 2) * W / 2, y = j * H, v = (r() - 0.5) * 40;
    c.fillStyle = `rgb(${base[0] + v | 0},${base[1] + v * 0.6 | 0},${base[2] + v * 0.5 | 0})`; c.fillRect(x + 4, y + 4, W - 8, H - 8);
    a.fillStyle = '#d8d8d8'; a.fillRect(x + 4, y + 4, W - 8, H - 8);
  }
  manchas(c, S, S, r, 500, 'rgba(20,10,5,A)', [10, 70], [0.04, 0.16]);
  return pacote({ cor, alt, forca: 2.5 });
}
/* mármore claro em placas (átrio da universidade) */
export function marmore(seed = 105, base = '#d9d2c4') {
  const S = 1024, r = rng(seed), cor = tela(S, S), alt = tela(S, S), c = cor.getContext('2d'), a = alt.getContext('2d');
  c.fillStyle = base; c.fillRect(0, 0, S, S); a.fillStyle = '#c0c0c0'; a.fillRect(0, 0, S, S);
  manchas(c, S, S, r, 400, 'rgba(120,110,95,A)', [10, 80], [0.03, 0.1]);
  for (let i = 0; i < 40; i++) { c.strokeStyle = `rgba(110,100,90,${0.2 + r() * 0.3})`; c.lineWidth = 1 + r() * 2; c.beginPath(); let x = r() * S, y = r() * S; c.moveTo(x, y); for (let k = 0; k < 10; k++) { x += (r() - 0.3) * 60; y += (r() - 0.5) * 40; c.lineTo(x, y); } c.stroke(); }
  c.fillStyle = 'rgba(60,50,40,0.4)'; a.fillStyle = '#404040'; for (let x = 0; x < S; x += 256) { c.fillRect(x, 0, 3, S); a.fillRect(x, 0, 3, S); c.fillRect(0, x, S, 3); a.fillRect(0, x, S, 3); }
  return pacote({ cor, alt, forca: 1.5 });
}

/* Salazar: calçada portuguesa (cubinhos de calcário branco com ondas de basalto preto) */
export function calcada(seed = 201) {
  const S = 1024, r = rng(seed), cor = tela(S, S), alt = tela(S, S), ru = tela(S, S);
  const c = cor.getContext('2d'), a = alt.getContext('2d'), u = ru.getContext('2d');
  c.fillStyle = '#3a3630'; c.fillRect(0, 0, S, S); a.fillStyle = '#000'; a.fillRect(0, 0, S, S); u.fillStyle = '#ddd'; u.fillRect(0, 0, S, S);
  const p = 32;
  for (let j = 0; j < S / p; j++) for (let i = 0; i < S / p; i++) {
    const x = i * p + (r() - 0.5) * 4, y = j * p + (r() - 0.5) * 4, w = p - 4 - r() * 3, h = p - 4 - r() * 3;
    /* onda preta: faixa senoidal que repete no ladrilho (2 ciclos em x) */
    const cy = (y + p / 2) / S, cx = (x + p / 2) / S, onda = Math.abs(cy - (0.5 + 0.22 * Math.sin(cx * Math.PI * 4))) < 0.06 || Math.abs(cy - (0.0 + 0.22 * Math.sin(cx * Math.PI * 4 + Math.PI))) < 0.06 || Math.abs(cy - (1.0 + 0.22 * Math.sin(cx * Math.PI * 4 + Math.PI))) < 0.06;
    const tom = onda ? 34 + r() * 18 : 214 + r() * 30;
    c.fillStyle = onda ? `rgb(${tom},${tom},${tom + 4})` : `rgb(${tom},${tom - 6},${tom - 18})`; c.fillRect(x + 2, y + 2, w, h);
    const g = a.createRadialGradient(x + p / 2, y + p / 2, 2, x + p / 2, y + p / 2, p * 0.6); g.addColorStop(0, '#fff'); g.addColorStop(1, '#404040'); a.fillStyle = g; a.fillRect(x + 2, y + 2, w, h);
    u.fillStyle = `#${(120 + r() * 60 | 0).toString(16).repeat(3)}`; u.fillRect(x + 2, y + 2, w, h);
  }
  manchas(c, S, S, r, 120, 'rgba(60,50,40,A)', [10, 50], [0.03, 0.12]);
  return pacote({ cor, alt, rough: ru, forca: 2.4 });
}
/* Salazar: azulejo azul e branco (padrão geométrico de quatro pétalas), saturado */
export function azulejo(seed = 203, azul = '#1f4fa8', fundo = '#f2efe6') {
  const S = 512, r = rng(seed), cor = tela(S, S), alt = tela(S, S), c = cor.getContext('2d'), a = alt.getContext('2d');
  a.fillStyle = '#fff'; a.fillRect(0, 0, S, S); const n = 4, q = S / n;
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
    const x = i * q, y = j * q; c.fillStyle = fundo; c.fillRect(x, y, q, q);
    c.save(); c.translate(x + q / 2, y + q / 2); c.fillStyle = azul; c.strokeStyle = azul; c.lineWidth = 5;
    for (let k = 0; k < 4; k++) { c.rotate(Math.PI / 2); c.beginPath(); c.ellipse(0, -q * 0.22, q * 0.1, q * 0.2, 0, 0, 7); c.fill();
      c.beginPath(); c.arc(-q / 2, -q / 2, q * 0.28, 0, Math.PI / 2); c.stroke(); }
    c.beginPath(); c.arc(0, 0, q * 0.07, 0, 7); c.fillStyle = '#e8b62a'; c.fill(); c.restore();
    const g = c.createLinearGradient(x, y, x + q, y + q); g.addColorStop(0, 'rgba(255,255,255,0.18)'); g.addColorStop(1, 'rgba(0,0,0,0.06)'); c.fillStyle = g; c.fillRect(x, y, q, q);
    a.fillStyle = '#202020'; a.fillRect(x, y, q, 3); a.fillRect(x, y, 3, q);
    c.fillStyle = '#b8b0a0'; c.fillRect(x, y, q, 3); c.fillRect(x, y, 3, q);
  }
  manchas(c, S, S, r, 30, 'rgba(90,70,40,A)', [10, 40], [0.02, 0.07]);
  return pacote({ cor, alt, rough: null, forca: 2 });
}

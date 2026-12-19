/* Peças v2 do caso gato-de-rua: o vira-lata rajado (Praga), o Seu Zé padeiro e a calçada da padaria no Recife.
   Feitas do zero para o trecho v2. Superfícies lisas (sem faces planas), sombreado toon de 4 tons, pelo pintado em textura,
   mechas em cones, olhos grandes com pálpebra na cor do pelo. Unidade: metro. Frente dos personagens = +z. */
import { THREE, RAMP, lerp, clamp, ease } from '../../nucleo/core.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

/* ---------------- materiais e primitivas lisas ---------------- */
export const M = (c, o = {}) => new THREE.MeshToonMaterial({ color: c, gradientMap: RAMP, ...o });
const cacheM = new Map(); const MC = (c) => { if (!cacheM.has(c)) cacheM.set(c, M(c)); return cacheM.get(c); };
const mat = (c) => (c && c.isMaterial) ? c : MC(c);
function por(m, o = {}) {
  m.castShadow = o.cast !== false; m.receiveShadow = o.recv !== false;
  if (o.pos) m.position.set(...o.pos); if (o.rot) m.rotation.set(...o.rot);
  if (o.scl != null) m.scale.set(...(Array.isArray(o.scl) ? o.scl : [o.scl, o.scl, o.scl]));
  if (o.parent) o.parent.add(m); return m;
}
export const esf = (r, c, o = {}) => por(new THREE.Mesh(new THREE.SphereGeometry(r, o.seg || 40, o.seg2 || 28, 0, Math.PI * 2, o.t0 || 0, o.theta || Math.PI), mat(c)), o);
export const cil = (rt, rb, h, c, o = {}) => por(new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, o.seg || 32, 1, !!o.open, 0, o.arco || Math.PI * 2), mat(c)), o);
export const cap = (r, len, c, o = {}) => por(new THREE.Mesh(new THREE.CapsuleGeometry(r, len, 10, 24), mat(c)), o);
export const cone = (r, h, c, o = {}) => por(new THREE.Mesh(new THREE.ConeGeometry(r, h, o.seg || 16), mat(c)), o);
export const caixa = (w, h, d, c, o = {}) => por(new THREE.Mesh(o.r ? new RoundedBoxGeometry(w, h, d, 3, o.r) : new THREE.BoxGeometry(w, h, d), mat(c)), o);
export const toro = (r, t, c, o = {}) => por(new THREE.Mesh(new THREE.TorusGeometry(r, t, 12, o.seg || 40, o.arco || Math.PI * 2), mat(c)), o);
export const torno = (pts, c, o = {}) => por(new THREE.Mesh(new THREE.LatheGeometry(pts.map(p => new THREE.Vector2(p[0], p[1])), o.seg || 40), mat(c)), o);
export const grp = (pai, pos, rot) => { const x = new THREE.Group(); if (pos) x.position.set(...pos); if (rot) x.rotation.set(...rot); if (pai) pai.add(x); return x; };
export const plano = (w, h, m, o = {}) => por(new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat(m)), { cast: false, ...o });

/* ---------------- texturas pintadas em canvas ---------------- */
let semente = 11; const rnd = () => ((semente = (semente * 16807) % 2147483647) / 2147483647);
export function tex(w, h, desenho, rep) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; desenho(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  if (rep) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...rep); } return t;
}
/* fios de pelo: traços curtos na direção dada (ângulo), cores variando em volta da base */
function fios(x, w, h, cores, n, ang = Math.PI / 2, comp = 10, larg = 1.6, area) {
  for (let i = 0; i < n; i++) {
    const px = rnd() * w, py = rnd() * h; if (area && !area(px / w, py / h)) continue;
    const a = ang + (rnd() - 0.5) * 0.6, L = comp * (0.6 + rnd() * 0.8);
    x.strokeStyle = cores[i % cores.length]; x.lineWidth = larg * (0.6 + rnd() * 0.8); x.lineCap = 'round';
    x.beginPath(); x.moveTo(px, py); x.quadraticCurveTo(px + Math.cos(a) * L * 0.5 + (rnd() - 0.5) * 3, py + Math.sin(a) * L * 0.5, px + Math.cos(a) * L, py + Math.sin(a) * L); x.stroke();
  }
}
/* listra de rajado: faixa irregular de ponta fina, desenhada com vários traços */
function listra(x, pts, larg, cor) {
  x.fillStyle = cor; x.beginPath();
  const esq = [], dir = [];
  for (let i = 0; i < pts.length; i++) {
    const [px, py] = pts[i], [qx, qy] = pts[Math.min(i + 1, pts.length - 1)], [rx, ry] = pts[Math.max(i - 1, 0)];
    let dx = qx - rx, dy = qy - ry; const L = Math.hypot(dx, dy) || 1; dx /= L; dy /= L;
    const u = i / (pts.length - 1), lw = larg * Math.sin(Math.PI * clamp(u * 0.9 + 0.05)) * (0.8 + rnd() * 0.4);
    esq.push([px - dy * lw, py + dx * lw]); dir.push([px + dy * lw, py - dx * lw]);
  }
  x.moveTo(...esq[0]); for (const p of esq) x.lineTo(...p); for (const p of dir.reverse()) x.lineTo(...p); x.closePath(); x.fill();
}

/* cores do Praga: vira-lata rajado marrom-acinzentado, queixo e peito creme, meia branca nas patas da frente */
export const CG = {
  pelo: '#9a7a58', peloEsc: '#5a4330', listra: '#3e2d20', peloClaro: '#c9ad86', creme: '#eadcc2', branco: '#f2ece0',
  nariz: '#b8706a', bocaDentro: '#4a1c22', lingua: '#d77a80', iris: '#c9cf3a', irisEsc: '#7d8b1f', pupila: '#120d0a', delineado: '#2a1c12', orelhaDentro: '#d49a8f', cicatriz: '#d7b59a', bigode: '#f4efe4',
};

function texCorpo() { /* tubo do tronco: u em volta (0,25 = costas, 0,75 = barriga), v ao longo (topo do canvas = quadril) */
  return tex(1024, 1024, (x, w, h) => {
    x.fillStyle = CG.pelo; x.fillRect(0, 0, w, h);
    /* barriga e peito mais claros */
    const g = x.createLinearGradient(0, 0, w, 0);
    g.addColorStop(0.45, 'rgba(201,173,134,0)'); g.addColorStop(0.65, 'rgba(214,190,152,0.9)'); g.addColorStop(0.75, 'rgba(226,207,172,1)'); g.addColorStop(0.85, 'rgba(214,190,152,0.9)'); g.addColorStop(1.0, 'rgba(201,173,134,0)');
    x.fillStyle = g; x.fillRect(0, 0, w, h);
    /* mancha creme do peito (perto do pescoço = embaixo do canvas) */
    x.fillStyle = CG.creme; x.beginPath(); x.ellipse(w * 0.75, h * 0.9, w * 0.12, h * 0.26, 0, 0, 7); x.fill();
    fios(x, w, h, ['#e9dcc4', '#d8c7a8'], 900, Math.PI / 2, 22, 2.2, (u, v) => Math.abs(u - 0.75) < 0.1 && v > 0.62);
    /* listras do rajado: faixas que descem das costas para os lados */
    for (let k = 0; k < 11; k++) {
      const v0 = 0.05 + k * 0.085 + (rnd() - 0.5) * 0.02, pts = [];
      for (let s = 0; s <= 12; s++) { const u = 0.25 + (s / 12 - 0.5) * 0.62; pts.push([u * w, (v0 + Math.sin(s * 0.9 + k) * 0.012 + Math.abs(u - 0.25) * 0.08) * h]); }
      listra(x, pts.slice(0, 7), 12 + rnd() * 6, CG.listra); listra(x, pts.slice(5), 12 + rnd() * 6, CG.listra);
    }
    /* risca escura no meio das costas */
    listra(x, Array.from({ length: 12 }, (_, i) => [w * 0.25 + Math.sin(i) * 3, h * (0.02 + i * 0.08)]), 9, CG.listra);
    fios(x, w, h, ['#87694a', '#ad8d68', '#6c5038', '#b99a74'], 9000, Math.PI / 2, 16, 1.8);
  });
}
function texCabeca() { /* esfera: u=0,25 é a frente (+z), topo do canvas = topo da cabeça */
  return tex(1024, 512, (x, w, h) => {
    x.fillStyle = CG.pelo; x.fillRect(0, 0, w, h);
    const f = w * 0.25;
    /* parte de baixo da cara mais clara */
    const g = x.createRadialGradient(f, h * 0.66, 5, f, h * 0.66, w * 0.14); g.addColorStop(0, CG.creme); g.addColorStop(0.6, 'rgba(226,207,172,0.8)'); g.addColorStop(1, 'rgba(201,173,134,0)');
    x.fillStyle = g; x.fillRect(0, 0, w, h);
    x.fillStyle = CG.creme; x.beginPath(); x.ellipse(f, h * 0.86, w * 0.07, h * 0.16, 0, 0, 7); x.fill();
    /* "M" da testa: listras finas que sobem e passam por cima da cabeça */
    for (const [dx, L] of [[-0.035, 0.3], [-0.012, 0.36], [0.012, 0.36], [0.035, 0.3]]) {
      listra(x, Array.from({ length: 8 }, (_, i) => [f + dx * w * (1 + i * 0.06), h * (0.36 - i * L / 7)]), 6, CG.listra);
    }
    for (const s of [-1, 1]) {
      /* listras do lado da cabeça e da bochecha, saindo do canto do olho */
      for (let k = 0; k < 3; k++) listra(x, Array.from({ length: 8 }, (_, i) => [f + s * w * (0.075 + i * 0.016), h * (0.47 + k * 0.07 + i * 0.006)]), 5 - k, CG.listra);
      for (let k = 0; k < 4; k++) listra(x, Array.from({ length: 7 }, (_, i) => [f + s * w * (0.14 + k * 0.055), h * (0.08 + i * 0.07)]), 9, CG.listra);
    }
    /* nuca e trás da cabeça */
    for (let k = 0; k < 5; k++) listra(x, Array.from({ length: 7 }, (_, i) => [w * 0.75 + (k - 2) * w * 0.05, h * (0.05 + i * 0.1)]), 10, CG.listra);
    fios(x, w, h, ['#87694a', '#ad8d68', '#6c5038', '#b99a74'], 7000, Math.PI / 2, 12, 1.5);
  });
}
function texIris() { /* esfera do olho: íris no centro da frente (u=0,25) */
  return tex(512, 256, (x, w, h) => {
    x.fillStyle = '#efe7c8'; x.fillRect(0, 0, w, h);
    const cx = w * 0.25, cy = h * 0.5, rx = w * 0.155, ry = h * 0.31;
    x.save(); x.translate(cx, cy); x.scale(1, ry / rx);
    const g = x.createRadialGradient(0, 0, 2, 0, 0, rx); g.addColorStop(0, '#e9e36a'); g.addColorStop(0.45, CG.iris); g.addColorStop(0.85, CG.irisEsc); g.addColorStop(1, '#3a3d10');
    x.fillStyle = g; x.beginPath(); x.arc(0, 0, rx, 0, 7); x.fill();
    for (let i = 0; i < 160; i++) { const a = rnd() * 7, r0 = rx * 0.25, r1 = rx * (0.6 + rnd() * 0.35); x.strokeStyle = i % 2 ? 'rgba(90,100,20,0.35)' : 'rgba(240,235,140,0.35)'; x.lineWidth = 1.2; x.beginPath(); x.moveTo(Math.cos(a) * r0, Math.sin(a) * r0); x.lineTo(Math.cos(a) * r1, Math.sin(a) * r1); x.stroke(); }
    x.restore();
  });
}
function texCauda() { /* tubo do rabo: anéis escuros */
  return tex(256, 1024, (x, w, h) => {
    x.fillStyle = CG.pelo; x.fillRect(0, 0, w, h);
    for (let k = 0; k < 9; k++) { const y = h * (0.06 + k * 0.105); x.fillStyle = CG.listra; x.beginPath(); x.moveTo(0, y); for (let i = 0; i <= 16; i++) x.lineTo(w * i / 16, y + Math.sin(i * 0.8 + k) * 6); for (let i = 16; i >= 0; i--) x.lineTo(w * i / 16, y + 34 + Math.sin(i * 0.8 + k) * 6); x.fill(); }
    x.fillStyle = CG.listra; x.fillRect(0, h * 0.94, w, h * 0.06);
    fios(x, w, h, ['#87694a', '#ad8d68', '#6c5038'], 2500, Math.PI / 2, 14, 1.6);
  });
}
function texPata(meia) {
  return tex(256, 512, (x, w, h) => {
    x.fillStyle = CG.pelo; x.fillRect(0, 0, w, h);
    for (let k = 0; k < 5; k++) { x.fillStyle = CG.listra; x.fillRect(0, h * (0.08 + k * 0.13), w, 18); }
    if (meia) { x.fillStyle = CG.branco; x.fillRect(0, h * 0.8, w, h); }
    fios(x, w, h, ['#87694a', '#ad8d68', '#6c5038'], 1200, Math.PI / 2, 12, 1.5, (u, v) => !meia || v < 0.8);
  });
}

/* ---------------- tubo com seção circular e moldura estável (para o "costas" ficar sempre no mesmo lugar da textura) ---------------- */
export class Tubo {
  constructor(material, aneis = 24, lados = 24) {
    this.R = aneis; this.N = lados; const nv = (aneis + 1) * (lados + 1);
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(nv * 3), 3));
    g.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(nv * 3), 3));
    const uv = new Float32Array(nv * 2), idx = [];
    for (let i = 0; i <= aneis; i++) for (let j = 0; j <= lados; j++) { const k = i * (lados + 1) + j; uv[k * 2] = j / lados; uv[k * 2 + 1] = 1 - i / aneis; if (i < aneis && j < lados) { const a = k, b = k + lados + 1; idx.push(a, b, a + 1, b, b + 1, a + 1); } }
    g.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); g.setIndex(idx);
    this.geo = g; this.mesh = new THREE.Mesh(g, material); this.mesh.castShadow = true; this.mesh.receiveShadow = true; this.mesh.frustumCulled = false;
    this.curva = new THREE.CatmullRomCurve3([new THREE.Vector3(), new THREE.Vector3(0, 1, 0)], false, 'centripetal');
  }
  /* pontos: Vector3[]; raio(u); costas: vetor que aponta para as costas (define u=0,25) */
  atualizar(pontos, raio, costas = new THREE.Vector3(0, 0, -1)) {
    this.curva.points = pontos; const P = this.geo.attributes.position.array, Nn = this.geo.attributes.normal.array;
    const p = new THREE.Vector3(), t = new THREE.Vector3(), b = new THREE.Vector3(), n = new THREE.Vector3(), h = costas.clone().normalize();
    for (let i = 0; i <= this.R; i++) {
      const u = i / this.R; this.curva.getPointAt(u, p); this.curva.getTangentAt(u, t);
      b.copy(h).addScaledVector(t, -h.dot(t)); if (b.lengthSq() < 1e-6) b.set(0, 1, 0).addScaledVector(t, -t.y); b.normalize();
      n.crossVectors(b, t).normalize(); /* n = lado; ângulo π/2 = costas */
      const r = raio(u);
      for (let j = 0; j <= this.N; j++) {
        const a = j / this.N * Math.PI * 2, ca = Math.cos(a), sa = Math.sin(a);
        const nx = n.x * ca + b.x * sa, ny = n.y * ca + b.y * sa, nz = n.z * ca + b.z * sa, k = (i * (this.N + 1) + j) * 3;
        P[k] = p.x + nx * r; P[k + 1] = p.y + ny * r; P[k + 2] = p.z + nz * r; Nn[k] = nx; Nn[k + 1] = ny; Nn[k + 2] = nz;
      }
    }
    this.geo.attributes.position.needsUpdate = true; this.geo.attributes.normal.needsUpdate = true; this.geo.computeBoundingSphere();
  }
}
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const lerpV = (a, b, u) => a.clone().lerp(b, u);

/* orelha: triângulo de ponta arredondada; rasgada = com um V tirado da borda de fora */
function formaOrelha(rasgada, k = 1) {
  const s = new THREE.Shape(), W = 0.036 * k, Hh = 0.074 * k;
  s.moveTo(-W, 0);
  s.quadraticCurveTo(-W * 0.75, Hh * 0.6, -W * 0.12, Hh * 0.97); s.quadraticCurveTo(0, Hh * 1.04, W * 0.12, Hh * 0.97);
  if (rasgada) { s.lineTo(W * 0.4, Hh * 0.66); s.lineTo(W * 0.0, Hh * 0.5); s.lineTo(W * 0.55, Hh * 0.33); s.quadraticCurveTo(W * 0.85, Hh * 0.2, W, 0); }
  else s.quadraticCurveTo(W * 0.75, Hh * 0.6, W, 0);
  s.lineTo(-W, 0); return s;
}

/* =================== GATO (Praga) =================== */
/* pose(p, t): p = { sentar (0 em pé .. 1 sentado), cab:[yaw,pitch,roll], olhar:[x,y], palp:[esq,dir] (0 aberto .. 1 fechado),
   malandro (0..1: pálpebra de cima baixa e reta), boca (0..1), mastiga (0..1), orelhas:[esq,dir] (0 em pé .. 1 deitada),
   rabo (0..1 balanço), peito (0..1 estufar), fatiaBoca (bool), pupila (0 fina .. 1 redonda) } */
export function gato() {
  const raiz = new THREE.Group(); raiz.name = 'gato';
  const mCorpo = M('#ffffff', { map: texCorpo() }), mCab = M('#ffffff', { map: texCabeca() }), mRabo = M('#ffffff', { map: texCauda() });
  const mPataF = M('#ffffff', { map: texPata(true) }), mPataT = M('#ffffff', { map: texPata(false) });
  const tronco = new Tubo(mCorpo, 28, 32); raiz.add(tronco.mesh);
  const rabo = new Tubo(mRabo, 30, 14); raiz.add(rabo.mesh);
  const pernas = [0, 1, 2, 3].map(i => { const tb = new Tubo(i < 2 ? mPataF : mPataT, 16, 14); raiz.add(tb.mesh); return tb; });
  const patas = [0, 1, 2, 3].map(i => esf(0.021, i < 2 ? CG.branco : CG.pelo, { parent: raiz, scl: [1, 0.62, 1.35] }));
  const anca = [0, 1].map(() => esf(0.064, mCorpo, { parent: raiz }));
  const bumbum = esf(0.066, CG.pelo, { parent: raiz });
  /* mechas do peito (juba de gato de rua): cones creme apontando para baixo */
  const juba = grp(raiz);
  for (let i = 0; i < 7; i++) { const a = (i / 6 - 0.5) * 2.0; cone(0.022, 0.034, i % 2 ? CG.creme : '#ddcdb0', { parent: juba, pos: [Math.sin(a) * 0.043, -0.012 - Math.abs(a) * 0.006, Math.cos(a) * 0.043], rot: [Math.PI - 0.35, 0, -a * 0.35], scl: [1, 1, 0.55] }); }

  /* ---- cabeça ---- */
  const pesc = grp(raiz); const cab = grp(pesc, [0, 0.05, 0.03]);
  const cranio = esf(0.1, mCab, { parent: cab, scl: [1.14, 0.93, 0.97] });
  /* bochechas largas de gato de rua (macho) */
  for (const s of [-1, 1]) {
    esf(0.052, mCab, { parent: cab, pos: [s * 0.062, -0.035, 0.04], scl: [1, 0.8, 0.9] });
    for (let k = 0; k < 3; k++) cone(0.02, 0.045 - k * 0.006, k % 2 ? CG.peloClaro : CG.pelo, { parent: cab, pos: [s * (0.098 + k * 0.004), -0.035 - k * 0.02, 0.012 - k * 0.006], rot: [0.25, 0, s * (2.0 + k * 0.22)], scl: [1, 1, 0.5] });
  }
  /* topete despenteado */
  for (let k = 0; k < 3; k++) cone(0.012, 0.035, CG.pelo, { parent: cab, pos: [(k - 1) * 0.016, 0.088, -0.01 - k * 0.006], rot: [-0.6 + k * 0.15, 0, (k - 1) * 0.5] });
  /* focinho: almofadas do bigode, nariz, queixo (na mandíbula) e boca */
  const almof = [-1, 1].map(s => esf(0.0215, CG.creme, { parent: cab, pos: [s * 0.016, -0.034, 0.088], scl: [1, 0.8, 0.85] }));
  esf(0.026, '#a8875f', { parent: cab, pos: [0, 0.0, 0.086], scl: [0.62, 0.85, 0.5] }); /* ponte do nariz */
  const nariz = cone(0.0125, 0.012, CG.nariz, { parent: cab, pos: [0, -0.014, 0.106], rot: [Math.PI / 2 + 0.25, 0, Math.PI], seg: 3, scl: [1.1, 1, 0.7] });
  cap(0.0028, 0.03, CG.cicatriz, { parent: cab, pos: [0.047, 0.042, 0.083], rot: [0.5, 0.2, 0.55] }); /* cicatriz em cima do olho esquerdo */
  const bocaDentro = esf(0.03, CG.bocaDentro, { parent: cab, pos: [0, -0.052, 0.068], scl: [0.85, 0.55, 0.6] });
  const mand = grp(cab, [0, -0.036, 0.045]);
  const queixo = esf(0.019, CG.creme, { parent: mand, pos: [0, -0.022, 0.04], scl: [1, 0.72, 0.95] });
  esf(0.018, CG.lingua, { parent: mand, pos: [0, -0.016, 0.03], scl: [1, 0.45, 1.1] });
  cone(0.003, 0.01, '#fbf7ec', { parent: cab, pos: [0.01, -0.049, 0.097], rot: [Math.PI, 0, 0] }); /* um canino só: malandro */
  /* bigodes */
  for (const s of [-1, 1]) for (let k = 0; k < 3; k++) {
    const b = cil(0.0007, 0.0004, 0.085, CG.bigode, { parent: cab, cast: false, seg: 5 });
    b.position.set(s * 0.04, -0.033 - k * 0.006, 0.092); b.rotation.set(0, 0, s * (Math.PI / 2 + 0.08 - k * 0.1)); b.rotateX(-0.35); b.translateY(0.04);
  }
  /* olhos */
  const mIris = M('#ffffff', { map: texIris() }), mPal = M(CG.pelo), mPalC = M(CG.peloClaro);
  const olhos = [-1, 1].map(s => {
    const g = grp(cab, [s * 0.043, 0.013, 0.078], [0, s * 0.28, 0]);
    const bola = grp(g); por(new THREE.Mesh(new THREE.SphereGeometry(0.029, 40, 28), mIris), { parent: bola, cast: false });
    const pup = esf(0.012, CG.pupila, { parent: bola, pos: [0, 0, 0.0255], scl: [0.32, 1.25, 0.25], cast: false });
    esf(0.0045, '#ffffff', { parent: g, pos: [-0.009, 0.011, 0.026], cast: false }); /* brilho fixo */
    esf(0.0022, '#ffffff', { parent: g, pos: [0.008, -0.008, 0.027], cast: false });
    const inc = grp(g); /* inclinação das pálpebras (rotação no eixo da frente) */
    const cima = grp(inc), baixo = grp(inc);
    esf(0.0312, mPal, { parent: cima, theta: Math.PI / 2, cast: false });
    toro(0.031, 0.0022, CG.delineado, { parent: cima, rot: [Math.PI / 2, 0, 0], cast: false });
    esf(0.0308, mPalC, { parent: baixo, t0: Math.PI / 2, theta: Math.PI / 2, cast: false });
    toro(0.0305, 0.0015, CG.delineado, { parent: baixo, rot: [Math.PI / 2, 0, 0], cast: false });
    return { g, bola, pup, inc, cima, baixo, s };
  });
  /* orelhas: a esquerda (+x) rasgada */
  const mOre = M(CG.pelo, { side: THREE.DoubleSide }), mOreD = M(CG.orelhaDentro, { side: THREE.DoubleSide });
  const orelhas = [-1, 1].map(s => {
    const piv = grp(cab, [s * 0.058, 0.066, -0.008]); const g = grp(piv);
    const ext = { depth: 0.007, bevelEnabled: true, bevelThickness: 0.004, bevelSize: 0.004, bevelSegments: 3, curveSegments: 12 };
    por(new THREE.Mesh(new THREE.ExtrudeGeometry(formaOrelha(s > 0), ext), mOre), { parent: g, pos: [0, 0, -0.006] });
    por(new THREE.Mesh(new THREE.ShapeGeometry(formaOrelha(s > 0, 0.72), 12), mOreD), { parent: g, pos: [0, 0.006, 0.0055], cast: false });
    for (let k = 0; k < 3; k++) cone(0.004, 0.026, '#efe3cf', { parent: g, pos: [(k - 1) * 0.008, 0.02, 0.008], rot: [0.3, 0, (k - 1) * 0.3], cast: false }); /* tufo de dentro */
    return { piv, g, s };
  });
  /* mortadela na boca (aparece no punch) */
  const fatiaBoca = fatiaMortadela(0.045); fatiaBoca.scale.set(1, 1, 0.75); fatiaBoca.rotation.set(1.25, 0, 0.35); fatiaBoca.position.set(0.012, -0.03, 0.05); mand.add(fatiaBoca);

  /* ---- pose ---- */
  function pose(p = {}, t = 0) {
    const sen = p.sentar ?? 1, resp = Math.sin(t * 2 * Math.PI * 0.42) * 0.5 + 0.5, est = p.peito ?? 0;
    /* espinha: quadril → meio → peito → pescoço (sentado × em pé) */
    const H = lerpV(V(0, 0.07, -0.055), V(0, 0.165, -0.14), 1 - sen), Mm = lerpV(V(0, 0.15, -0.03 - est * 0.01), V(0, 0.172, -0.04), 1 - sen);
    const Cc = lerpV(V(0, 0.214 + est * 0.01, 0.028 + est * 0.012), V(0, 0.178, 0.07), 1 - sen), N = lerpV(V(0, 0.262 + est * 0.012, 0.05), V(0, 0.214, 0.13), 1 - sen);
    const Rb = lerpV(V(0, 0.05, -0.085), V(0, 0.17, -0.205), 1 - sen);
    const rr = (u) => { const k = 1 + resp * 0.035 * Math.sin(Math.PI * clamp((u - 0.3) / 0.5)); return k * (u < 0.12 ? lerp(0.052, 0.064, u / 0.12) : u < 0.4 ? lerp(0.064, 0.05, (u - 0.12) / 0.28) : u < 0.72 ? lerp(0.05, 0.061 + est * 0.006, (u - 0.4) / 0.32) : lerp(0.061 + est * 0.006, 0.042, (u - 0.72) / 0.28)); };
    tronco.atualizar([Rb, H, Mm, Cc, N], rr, lerpV(V(0, 0, -1), V(0, 1, 0), 1 - sen));
    bumbum.position.copy(Rb); bumbum.scale.setScalar(lerp(0.85, 0.82, 1 - sen));
    juba.position.copy(Cc).add(V(0, 0.02, 0.012)); juba.rotation.x = lerp(0, -0.9, 1 - sen);
    for (const s of [-1, 1]) { const a = anca[(s + 1) / 2]; a.position.copy(lerpV(V(s * 0.042, 0.06, -0.04), V(s * 0.03, 0.15, -0.14), 1 - sen)); a.scale.set(lerp(0.6, 0.5, 1 - sen), lerp(0.85, 0.85, 1 - sen), lerp(1.1, 0.9, 1 - sen)); }
    /* pernas: frente (0,1) e trás (2,3) */
    for (const s of [-1, 1]) {
      const i = (s + 1) / 2;
      const om = lerpV(V(s * 0.034, 0.19, 0.03), V(s * 0.036, 0.16, 0.085), 1 - sen), co = lerpV(V(s * 0.032, 0.1, 0.045), V(s * 0.036, 0.085, 0.09), 1 - sen), pf = lerpV(V(s * 0.03, 0.013, 0.07), V(s * 0.036, 0.013, 0.1), 1 - sen);
      pernas[i].atualizar([om, co, pf], u => lerp(0.02, 0.0155, u));
      patas[i].position.copy(pf).add(V(0, 0, 0.008));
      const qu = lerpV(V(s * 0.05, 0.075, -0.035), V(s * 0.038, 0.15, -0.135), 1 - sen), jo = lerpV(V(s * 0.062, 0.06, 0.02), V(s * 0.04, 0.095, -0.115), 1 - sen);
      const cal = lerpV(V(s * 0.058, 0.02, -0.035), V(s * 0.038, 0.05, -0.17), 1 - sen), pt = lerpV(V(s * 0.062, 0.013, 0.03), V(s * 0.038, 0.013, -0.15), 1 - sen);
      pernas[2 + i].atualizar([qu, jo, cal, pt], u => lerp(0.026, 0.015, u));
      patas[2 + i].position.copy(pt).add(V(0, 0, 0.008));
    }
    /* rabo: sentado enrola no chão pelo lado; em pé sobe em gancho */
    const ab = p.rabo ?? 0.5, ph = t * 2.1;
    const rs = [V(0, 0.06, -0.1), V(0.06, 0.02, -0.14), V(0.13, 0.014, -0.07), V(0.14, 0.016 + 0.01 * ab, 0.02), V(0.11 + 0.02 * Math.sin(ph) * ab, 0.03 + 0.03 * ab * (0.5 + 0.5 * Math.sin(ph * 1.3)), 0.075)];
    const re = [V(0, 0.175, -0.21), V(0, 0.26, -0.27), V(0.01 + 0.03 * Math.sin(ph) * ab, 0.35, -0.27), V(0.03 + 0.05 * Math.sin(ph) * ab, 0.39, -0.22), V(0.05 + 0.06 * Math.sin(ph + 0.6) * ab, 0.37, -0.18)];
    rabo.atualizar(rs.map((v, k) => lerpV(v, re[k], 1 - sen)), u => lerp(0.02, 0.011, u) * (u > 0.93 ? Math.sqrt((1 - u) / 0.07) * 0.9 + 0.1 : 1), V(0, 1, 0));
    /* cabeça */
    pesc.position.copy(N); const cb = p.cab || [0, 0, 0];
    cab.rotation.set(cb[1] - est * 0.1 + resp * 0.012, cb[0], cb[2]);
    /* olhos e pálpebras: borda de cima na elevação eUp, de baixo em eDn */
    const ol = p.olhar || [0, 0], pa = p.palp || [0, 0], mal = p.malandro ?? 0.4;
    for (const o of olhos) {
      o.bola.rotation.set(-ol[1] * 0.35, ol[0] * 0.4, 0);
      const pu = p.pupila ?? 0.3; o.pup.scale.set(lerp(0.3, 0.85, pu), lerp(1.2, 0.95, pu), 0.25);
      const fe = pa[(o.s + 1) / 2];
      const eUp = lerp(lerp(0.85, 0.18, mal), -0.22, fe), eDn = lerp(lerp(-0.8, -0.55, mal), -0.24, fe);
      o.cima.rotation.x = -eUp; o.baixo.rotation.x = -eDn; o.inc.rotation.z = o.s * (0.08 + mal * 0.1);
    }
    /* boca: a mandíbula desce com a fala; mastigar soma um ciclo curto */
    const bo = clamp((p.boca ?? 0) + (p.mastiga ? p.mastiga * (0.5 + 0.5 * Math.sin(t * 2 * Math.PI * 2.6)) * 0.55 : 0));
    mand.rotation.x = bo * 0.42; bocaDentro.scale.set(0.85, 0.55 + bo * 0.25, 0.6);
    fatiaBoca.visible = !!p.fatiaBoca;
    /* orelhas: viram para fora e deitam; tremidinha de vez em quando */
    const orl = p.orelhas || [0, 0];
    for (const o of orelhas) {
      const d = orl[(o.s + 1) / 2], tw = Math.max(0, Math.sin(t * 1.3 + o.s * 2.1) - 0.93) * 6;
      o.piv.rotation.set(-0.15 - d * 0.9, o.s * (0.35 + d * 0.5) + tw * 0.25 * o.s, -o.s * (0.32 + d * 0.6));
    }
  }
  pose({}, 0);
  raiz.userData = { pose, cab, cranio, olhos, mand };
  return raiz;
}

/* =================== mortadela =================== */
function texMortadela() {
  return tex(256, 256, (x, w, h) => {
    x.fillStyle = '#e39a98'; x.fillRect(0, 0, w, h);
    const g = x.createRadialGradient(w / 2, h / 2, 10, w / 2, h / 2, w / 2); g.addColorStop(0, '#eeaaa6'); g.addColorStop(1, '#d98886'); x.fillStyle = g; x.fillRect(0, 0, w, h);
    for (let i = 0; i < 26; i++) { x.fillStyle = '#f7e9e2'; x.beginPath(); x.ellipse(30 + rnd() * 196, 30 + rnd() * 196, 4 + rnd() * 6, 3 + rnd() * 5, rnd() * 3, 0, 7); x.fill(); }
    x.strokeStyle = '#b4605f'; x.lineWidth = 8; x.beginPath(); x.arc(w / 2, h / 2, w / 2 - 4, 0, 7); x.stroke();
  });
}
let _texM = null;
export function fatiaMortadela(r = 0.065) {
  const g = new THREE.Group(); _texM = _texM || texMortadela();
  const geo = new THREE.CylinderGeometry(r, r, 0.004, 40, 1);
  /* um pouco ondulada: a fatia é mole */
  const P = geo.attributes.position; for (let i = 0; i < P.count; i++) { const x = P.getX(i), z = P.getZ(i); P.setY(i, P.getY(i) + Math.sin(x / r * 2.2) * r * 0.08 + (x * x + z * z) / (r * r) * r * 0.05); }
  geo.computeVertexNormals();
  const m = new THREE.Mesh(geo, [M('#b4605f'), M('#ffffff', { map: _texM }), M('#ffffff', { map: _texM })]); m.castShadow = true; g.add(m); return g;
}

/* =================== SEU ZÉ (padeiro de avental) =================== */
export const CZ = { pele: '#c98b62', peleEsc: '#a86e4a', cabelo: '#cfcac2', bigode: '#bdb6ac', camisa: '#86b3cf', avental: '#f4efe4', farinha: '#ffffff', calca: '#4a5163', sapato: '#3a2a20', gorro: '#fbfaf6', olho: '#1a1310', boca: '#4a1a1c' };
function texAvental() {
  return tex(512, 512, (x, w, h) => {
    x.fillStyle = CZ.avental; x.fillRect(0, 0, w, h);
    for (let i = 0; i < 60; i++) { x.fillStyle = `rgba(225,215,195,${0.25 + rnd() * 0.3})`; x.beginPath(); x.ellipse(rnd() * w, rnd() * h, 6 + rnd() * 26, 4 + rnd() * 14, rnd() * 3, 0, 7); x.fill(); }
    x.fillStyle = 'rgba(200,170,120,0.35)'; x.beginPath(); x.ellipse(w * 0.4, h * 0.7, 40, 22, 0.3, 0, 7); x.fill(); /* mancha de gordura */
    x.strokeStyle = '#d9cdb6'; x.lineWidth = 6; x.strokeRect(w * 0.3, h * 0.55, w * 0.4, h * 0.2); /* bolso */
  });
}
/* braço por dois ossos: ombro → cotovelo (IK simples) → mão no alvo */
function doisOssos(a, alvo, L1, L2, dica) {
  const d = alvo.clone().sub(a); let L = d.length(); L = Math.min(L, L1 + L2 - 1e-4); const dir = d.normalize();
  const cosA = clamp((L1 * L1 + L * L - L2 * L2) / (2 * L1 * L), -1, 1), sinA = Math.sqrt(1 - cosA * cosA);
  const perp = dica.clone().addScaledVector(dir, -dica.dot(dir)).normalize();
  return a.clone().addScaledVector(dir, L1 * cosA).addScaledVector(perp, L1 * sinA);
}
/* pose(p, t): { maoE, maoD: Vector3 locais, cab:[yaw,pitch,roll], boca, olhos (0 aberto..1 fechado), sobr (-1 bravo..1 surpreso), olhar:[x,y], inclina } */
export function seuZe() {
  const raiz = new THREE.Group(); raiz.name = 'seuZe';
  const mAv = M('#ffffff', { map: texAvental() });
  /* pernas e sapatos */
  for (const s of [-1, 1]) { cap(0.075, 0.62, CZ.calca, { parent: raiz, pos: [s * 0.11, 0.42, 0] }); caixa(0.13, 0.08, 0.27, CZ.sapato, { parent: raiz, pos: [s * 0.11, 0.04, 0.05], r: 0.035 }); }
  const tron = grp(raiz, [0, 0.82, 0]);
  /* barriga redonda (camisa) e avental por cima */
  torno([[0.001, 0], [0.2, 0.02], [0.27, 0.16], [0.285, 0.3], [0.26, 0.45], [0.24, 0.56], [0.2, 0.64], [0.12, 0.69], [0.001, 0.7]], CZ.camisa, { parent: tron, scl: [1, 1, 0.92] });
  const av = new THREE.Mesh(new THREE.LatheGeometry([[0.205, -0.05], [0.278, 0.12], [0.296, 0.3], [0.272, 0.46], [0.25, 0.55]].map(p => new THREE.Vector2(...p)), 40, -Math.PI * 0.42, Math.PI * 0.84), mAv);
  av.scale.set(1, 1, 0.92); av.castShadow = true; tron.add(av);
  for (const s of [-1, 1]) cap(0.012, 0.22, CZ.avental, { parent: tron, pos: [s * 0.12, 0.6, 0.12], rot: [-0.3, 0, s * 0.35] }); /* alças */
  /* ombros */
  for (const s of [-1, 1]) esf(0.085, CZ.camisa, { parent: tron, pos: [s * 0.24, 0.58, 0] });
  /* cabeça */
  const pesc = grp(tron, [0, 0.7, 0]); cil(0.075, 0.085, 0.08, CZ.pele, { parent: pesc, pos: [0, 0.02, 0] });
  const cab = grp(pesc, [0, 0.15, 0.01]);
  esf(0.135, CZ.pele, { parent: cab, scl: [1, 1.05, 1] });
  esf(0.11, CZ.pele, { parent: cab, pos: [0, -0.07, 0.035], scl: [1.15, 0.8, 1] }); /* bochechas e papada */
  for (const s of [-1, 1]) { esf(0.032, CZ.pele, { parent: cab, pos: [s * 0.135, 0, 0], scl: [0.5, 1, 0.8] }); esf(0.06, CZ.cabelo, { parent: cab, pos: [s * 0.11, 0.03, -0.05], scl: [0.6, 0.9, 1.2] }); }
  esf(0.1, CZ.cabelo, { parent: cab, pos: [0, 0.02, -0.08], scl: [1.2, 0.9, 0.7] });
  /* gorro de padeiro */
  torno([[0.001, 0.16], [0.12, 0.155], [0.135, 0.12], [0.138, 0.09], [0.001, 0.09]], CZ.gorro, { parent: cab, pos: [0, 0.0, -0.01], rot: [-0.12, 0, 0] });
  const nariz = esf(0.04, CZ.peleEsc, { parent: cab, pos: [0, -0.02, 0.135], scl: [1, 0.95, 0.9] });
  /* bigodão */
  const big = grp(cab, [0, -0.06, 0.13]);
  for (const s of [-1, 1]) { cap(0.03, 0.08, CZ.bigode, { parent: big, pos: [s * 0.05, -0.004, 0], rot: [0, 0, s * 1.25] }); esf(0.025, CZ.bigode, { parent: big, pos: [s * 0.095, -0.02, -0.01] }); }
  const boca = esf(0.04, CZ.boca, { parent: cab, pos: [0, -0.105, 0.105], scl: [1, 0.25, 0.5] });
  esf(0.03, '#d26f6f', { parent: boca, pos: [0, -0.3, 0.1], scl: [0.8, 0.6, 0.8] });
  const olhos = [-1, 1].map(s => { const g = grp(cab, [s * 0.05, 0.035, 0.115]); esf(0.024, '#fbf7f0', { parent: g, scl: [1, 1.1, 0.6] }); const p = esf(0.012, CZ.olho, { parent: g, pos: [0, 0, 0.012] }); const pal = esf(0.026, CZ.pele, { parent: g, theta: Math.PI / 2, scl: [1, 1.1, 0.7] }); const sob = cap(0.012, 0.05, CZ.cabelo, { parent: cab, pos: [s * 0.05, 0.075, 0.115], rot: [0, 0, Math.PI / 2] }); return { g, p, pal, sob, s }; });
  /* braços: manga (camisa) + antebraço (pele) + mão */
  const bracos = [-1, 1].map(s => {
    const manga = new Tubo(M(CZ.camisa), 10, 16), ante = new Tubo(M(CZ.pele), 10, 16); tron.add(manga.mesh, ante.mesh);
    const mao = grp(tron); esf(0.052, CZ.pele, { parent: mao, scl: [0.9, 1, 0.65] }); cap(0.018, 0.03, CZ.pele, { parent: mao, pos: [s * -0.04, 0.02, 0.02], rot: [0, 0, s * 0.8] });
    return { manga, ante, mao, s };
  });
  /* vassoura (fica na mão direita quando visível) */
  const vass = grp(null); cil(0.016, 0.016, 1.3, '#a57a45', { parent: vass, pos: [0, -0.2, 0] });
  caixa(0.34, 0.05, 0.07, '#d33b2b', { parent: vass, pos: [0, -0.86, 0], r: 0.015 }); caixa(0.32, 0.14, 0.05, '#e5c46a', { parent: vass, pos: [0, -0.95, 0], r: 0.01 });
  /* fatia de mortadela na mão esquerda */
  const fatia = fatiaMortadela(0.07); fatia.rotation.set(0.15, 0, 0.1);

  function pose(p = {}, t = 0) {
    const resp = Math.sin(t * 2 * Math.PI * 0.3);
    tron.scale.set(1 + resp * 0.006, 1 + resp * 0.004, 1 + resp * 0.012); tron.rotation.x = p.inclina || 0;
    const cb = p.cab || [0, 0, 0]; cab.rotation.set(cb[1], cb[0], cb[2]);
    const bo = clamp(p.boca ?? 0); boca.scale.set(1 + bo * 0.15, 0.25 + bo * 1.1, 0.5); boca.position.y = -0.105 - bo * 0.02; big.position.y = -0.06 + bo * 0.008;
    const sob = p.sobr ?? 0, ol = p.olhar || [0, 0], fe = p.olhos ?? 0;
    for (const o of olhos) { o.p.position.set(ol[0] * 0.008, ol[1] * 0.008, 0.012); o.pal.rotation.x = lerp(-1.3, 0.3, fe); o.sob.rotation.z = Math.PI / 2 + o.s * sob * 0.35; o.sob.position.y = 0.075 + Math.abs(sob) * 0.01 + Math.max(0, sob) * 0.01; }
    for (const b of bracos) {
      const om = V(b.s * 0.27, 0.56, 0.0), alvo = (b.s < 0 ? p.maoD : p.maoE) || V(b.s * 0.33, 0.05, 0.08);
      const co = doisOssos(om, alvo, 0.28, 0.27, V(b.s * 0.6, -0.4, -0.7));
      const meio = om.clone().lerp(co, 0.55);
      b.manga.atualizar([om, meio], u => lerp(0.068, 0.06, u)); b.ante.atualizar([meio, co, alvo], u => lerp(0.052, 0.042, u));
      b.mao.position.copy(alvo); b.mao.lookAt(b.mao.parent.localToWorld(alvo.clone().add(alvo.clone().sub(co))));
    }
    if (p.vassoura) { bracos[0].mao.add(vass); vass.rotation.set(p.vassoura[0], p.vassoura[1], p.vassoura[2]); } else if (vass.parent) vass.parent.remove(vass);
    if (p.fatia) { if (fatia.parent !== bracos[1].mao) bracos[1].mao.add(fatia); fatia.position.set(0, -0.02, 0.06); } else if (fatia.parent === bracos[1].mao) bracos[1].mao.remove(fatia);
  }
  pose({}, 0);
  raiz.userData = { pose, cab, tron, bracos };
  return raiz;
}

/* =================== CALÇADA DA PADARIA (Recife, 6 da manhã) =================== */
/* Fachada em z = -1,25, calçada de z -1,25 a 1,6, meio-fio, rua. Porta de aço no centro x = 0,55. */
export function padaria(cena) {
  const R = {};
  /* calçada de cimento em placas, com rachaduras e manchas */
  const tCal = tex(1024, 1024, (x, w, h) => {
    x.fillStyle = '#bdb4a6'; x.fillRect(0, 0, w, h);
    for (let i = 0; i < 4000; i++) { x.fillStyle = `rgba(${rnd() > 0.5 ? '90,80,70' : '230,225,215'},${0.06 + rnd() * 0.08})`; x.fillRect(rnd() * w, rnd() * h, 2 + rnd() * 5, 2 + rnd() * 5); }
    for (let i = 0; i < 10; i++) { x.fillStyle = 'rgba(80,70,60,0.12)'; x.beginPath(); x.ellipse(rnd() * w, rnd() * h, 30 + rnd() * 90, 20 + rnd() * 50, rnd() * 3, 0, 7); x.fill(); }
    x.strokeStyle = '#8f8678'; x.lineWidth = 5; for (let k = 0; k <= 4; k++) { x.beginPath(); x.moveTo(k * w / 4, 0); x.lineTo(k * w / 4, h); x.stroke(); x.beginPath(); x.moveTo(0, k * h / 4); x.lineTo(w, k * h / 4); x.stroke(); }
    x.strokeStyle = 'rgba(70,62,54,0.6)'; x.lineWidth = 2; for (let k = 0; k < 6; k++) { let px = rnd() * w, py = rnd() * h; x.beginPath(); x.moveTo(px, py); for (let s = 0; s < 8; s++) { px += (rnd() - 0.5) * 60; py += (rnd() - 0.3) * 40; x.lineTo(px, py); } x.stroke(); }
  }, [3, 2]);
  plano(12, 2.85, M('#ffffff', { map: tCal }), { parent: cena, rot: [-Math.PI / 2, 0, 0], pos: [0.5, 0, 0.175] });
  caixa(12, 0.15, 0.18, '#d8d2c6', { parent: cena, pos: [0.5, -0.06, 1.68] }); /* meio-fio */
  plano(14, 10, M('#55565c'), { parent: cena, rot: [-Math.PI / 2, 0, 0], pos: [0.5, -0.14, 6.7] }); /* rua */
  /* fachada: parede amarela gasta com barra de baixo */
  const tPar = tex(1024, 1024, (x, w, h) => {
    x.fillStyle = '#e6be4d'; x.fillRect(0, 0, w, h);
    for (let i = 0; i < 50; i++) { x.fillStyle = `rgba(${rnd() > 0.5 ? '170,130,40' : '250,225,140'},${0.15 + rnd() * 0.2})`; x.beginPath(); x.ellipse(rnd() * w, rnd() * h, 20 + rnd() * 80, 10 + rnd() * 50, rnd() * 3, 0, 7); x.fill(); }
    for (let i = 0; i < 9; i++) { const px = rnd() * w, py = rnd() * h * 0.8; x.fillStyle = '#cfc6b4'; x.beginPath(); x.moveTo(px, py); for (let s = 0; s < 9; s++) x.lineTo(px + (rnd() - 0.5) * 70, py + (rnd() - 0.5) * 50); x.fill(); } /* reboco à mostra */
    x.fillStyle = '#9b5a3a'; x.fillRect(0, h * 0.86, w, h * 0.14); x.fillStyle = 'rgba(60,40,20,0.35)'; for (let i = 0; i < 30; i++) x.fillRect(rnd() * w, h * 0.84 + rnd() * 20, 3, 30 + rnd() * 50); /* barra e escorrido */
  }, [1, 1]);
  const mPar = M('#ffffff', { map: tPar });
  caixa(1.3, 3.6, 0.2, mPar, { parent: cena, pos: [-1.35, 1.8, -1.35] }); caixa(1.2, 3.6, 0.2, mPar, { parent: cena, pos: [2.5, 1.8, -1.35] });
  caixa(2.9, 0.9, 0.2, mPar, { parent: cena, pos: [0.55, 3.15, -1.35] });
  /* letreiro */
  const tLet = tex(1024, 256, (x, w, h) => { x.fillStyle = '#b8282c'; x.fillRect(0, 0, w, h); x.strokeStyle = '#f5e6c8'; x.lineWidth = 12; x.strokeRect(14, 14, w - 28, h - 28); x.fillStyle = '#f9efd9'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = '800 120px Poppins'; x.fillText('PADARIA SÃO JOSÉ', w / 2, h / 2 + 8); });
  caixa(2.5, 0.6, 0.06, '#7a1a1c', { parent: cena, pos: [0.55, 3.05, -1.22] }); plano(2.44, 0.55, M('#ffffff', { map: tLet }), { parent: cena, pos: [0.55, 3.05, -1.185] });
  /* porta de aço: lâminas onduladas, sobe para dentro da caixa de cima */
  const tAco = tex(256, 1024, (x, w, h) => { for (let i = 0; i < 64; i++) { const g = x.createLinearGradient(0, i * 16, 0, i * 16 + 16); g.addColorStop(0, '#c9ccd0'); g.addColorStop(0.5, '#9a9fa6'); g.addColorStop(1, '#6e737b'); x.fillStyle = g; x.fillRect(0, i * 16, w, 16); } for (let i = 0; i < 40; i++) { x.fillStyle = `rgba(120,70,40,${0.1 + rnd() * 0.2})`; x.fillRect(rnd() * w, rnd() * h, 6 + rnd() * 30, 2 + rnd() * 6); } });
  R.porta = caixa(2.42, 2.65, 0.04, M('#ffffff', { map: tAco }), { parent: cena, pos: [0.55, 1.33, -1.28] });
  caixa(2.6, 0.32, 0.36, '#80868f', { parent: cena, pos: [0.55, 2.83, -1.2], r: 0.03 }); /* caixa do rolo */
  for (const s of [-1, 1]) caixa(0.07, 2.7, 0.08, '#6c727a', { parent: cena, pos: [0.55 + s * 1.24, 1.35, -1.25] }); /* trilhos */
  /* dentro da padaria: escuro quente, balcão de vidro e prateleira de pão */
  plano(2.4, 2.7, M('#4a3426'), { parent: cena, pos: [0.55, 1.35, -2.6] });
  caixa(2.2, 0.95, 0.5, '#d8cfc0', { parent: cena, pos: [0.55, 0.48, -2.1], r: 0.02 }); caixa(2.2, 0.35, 0.5, '#bfe0e8', { parent: cena, pos: [0.55, 1.12, -2.1] });
  for (let k = 0; k < 3; k++) { caixa(2.2, 0.04, 0.35, '#8a5a32', { parent: cena, pos: [0.55, 1.4 + k * 0.38, -2.5] }); for (let i = 0; i < 9; i++) cap(0.055, 0.12, ['#d6923f', '#c47b2b', '#e1a75a'][i % 3], { parent: cena, pos: [-0.35 + i * 0.22, 1.47 + k * 0.38, -2.5], rot: [0, 0, Math.PI / 2 + (rnd() - 0.5) * 0.3] }); }
  for (const s of [-1, 1]) caixa(0.2, 2.7, 1.3, '#3d2a1f', { parent: cena, pos: [0.55 + s * 1.3, 1.35, -1.95] }); /* paredes laterais de dentro */
  R.luzDentro = new THREE.PointLight('#ffc170', 0, 4, 1.5); R.luzDentro.position.set(0.55, 2.2, -2.0); cena.add(R.luzDentro);
  /* muro de chapisco à esquerda, com mato no pé */
  const tMuro = tex(512, 512, (x, w, h) => { x.fillStyle = '#a9a59c'; x.fillRect(0, 0, w, h); for (let i = 0; i < 9000; i++) { x.fillStyle = rnd() > 0.5 ? 'rgba(70,68,62,0.25)' : 'rgba(220,216,206,0.25)'; x.fillRect(rnd() * w, rnd() * h, 2 + rnd() * 3, 2 + rnd() * 3); } for (let i = 0; i < 6; i++) { x.fillStyle = 'rgba(60,80,50,0.18)'; x.beginPath(); x.ellipse(rnd() * w, h - rnd() * 80, 40 + rnd() * 60, 30 + rnd() * 40, 0, 0, 7); x.fill(); } x.fillStyle = '#4f86c6'; x.beginPath(); x.ellipse(w * 0.3, h * 0.45, 70, 40, 0.2, 0, 7); x.fill(); x.fillStyle = '#e2533c'; x.beginPath(); x.ellipse(w * 0.42, h * 0.5, 50, 30, -0.3, 0, 7); x.fill(); });
  caixa(0.25, 1.9, 3.2, M('#ffffff', { map: tMuro }), { parent: cena, pos: [-2.1, 0.95, 0.3] });
  caixa(0.3, 0.06, 3.25, '#8d8a82', { parent: cena, pos: [-2.1, 1.92, 0.3] });
  for (let i = 0; i < 14; i++) cone(0.02, 0.14 + rnd() * 0.12, i % 2 ? '#5e8a3a' : '#79a344', { parent: cena, pos: [-1.95 + rnd() * 0.06, 0.06, -1.0 + rnd() * 2.4], rot: [(rnd() - 0.5) * 0.6, 0, (rnd() - 0.5) * 0.6] });
  /* lixeira de metal com tampa torta e saco preto do lado */
  const lix = grp(cena, [1.95, 0, -0.95]);
  torno([[0.001, 0], [0.22, 0], [0.25, 0.7], [0.001, 0.7]], '#3f6b4a', { parent: lix });
  for (let k = 0; k < 3; k++) toro(0.24 - k * 0.002, 0.008, '#2f533a', { parent: lix, pos: [0, 0.15 + k * 0.22, 0], rot: [Math.PI / 2, 0, 0] });
  cil(0.27, 0.27, 0.04, '#4a7a55', { parent: lix, pos: [0.03, 0.74, 0.02], rot: [0.12, 0, -0.18] });
  esf(0.2, '#1e1f24', { parent: cena, pos: [1.55, 0.16, -0.9], scl: [1, 0.85, 0.9] }); cone(0.05, 0.12, '#1e1f24', { parent: cena, pos: [1.55, 0.36, -0.9] });
  /* caixote de feira virado (lugar do Praga) e caixa de papelão amassada */
  caixa(0.5, 0.06, 0.04, '#b98f55', { parent: cena, pos: [-0.85, 0.03, -1.05] });
  /* poste de concreto e fios */
  caixa(0.2, 7, 0.2, '#b2ada3', { parent: cena, pos: [-1.6, 3.5, 1.45] });
  for (let k = 0; k < 3; k++) cil(0.008, 0.008, 12, '#2a2a2a', { parent: cena, pos: [0.5, 6.2 - k * 0.25, 1.45 + k * 0.2], rot: [0, 0, Math.PI / 2], seg: 6 });
  /* fundo: casas coloridas do outro lado da rua não aparecem (a câmera olha para a fachada); céu de manhã */
  R.ceu = tex(16, 512, (x, w, h) => { const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#6fa9d8'); g.addColorStop(0.55, '#b9d6e6'); g.addColorStop(0.8, '#f6d6a8'); g.addColorStop(1, '#f3b27a'); x.fillStyle = g; x.fillRect(0, 0, w, h); });
  const ceu = new THREE.Mesh(new THREE.SphereGeometry(60, 32, 16), new THREE.MeshBasicMaterial({ map: R.ceu, side: THREE.BackSide, fog: false })); cena.add(ceu);
  /* casas vizinhas em cima e dos lados (aparecem no plano aberto) */
  const cores = ['#e07a5f', '#81b29a', '#f2cc8f', '#6d9dc5', '#e8a0b4'];
  for (let i = 0; i < 6; i++) { const x0 = -6 + i * 2.6; if (x0 > -2.5 && x0 < 3.3) continue; caixa(2.4, 3.2 + rnd() * 1.5, 1, cores[i % 5], { parent: cena, pos: [x0, 1.8, -1.9] }); }
  caixa(3.0, 1.6, 1.0, '#e9e4d8', { parent: cena, pos: [0.55, 4.4, -1.7] }); /* segundo andar */
  for (const s of [-1, 1]) caixa(0.6, 0.7, 0.05, '#4d7fa8', { parent: cena, pos: [0.55 + s * 0.75, 4.45, -1.18] });
  return R;
}

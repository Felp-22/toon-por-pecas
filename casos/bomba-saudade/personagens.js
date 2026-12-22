/* Caio e Bia, versão 3 (modo macio): bonecos de brinquedo com cabelo em mechas esculpidas, roupa com trama,
   membros inteiriços (sem emenda aberta), rosto que muda de forma e braços e pernas por alvo (a mão vai aonde a cena pede).
   Altura 1,45 m, pés em y = 0, olhando para +z. s = +1 é a esquerda do personagem (+x). */
import { THREE, T, Tube, sph, cyl, torus, capsule, lathe, box, grp, ctex, rnd, setSeed, clamp, lerp, ease } from '../../nucleo/core.js';
import { varredura } from '../../nucleo/macio.js';
import { PALETA as C } from './estilo.js';
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const RC = 0.28; /* raio da cabeça */

/* ---------- tramas (relevo em textura) ---------- */
const relevos = new Map();
export function relevo(tipo) {
  if (relevos.has(tipo)) return relevos.get(tipo);
  const t = ctex(256, 256, (x, w, h) => {
    x.fillStyle = '#808080'; x.fillRect(0, 0, w, h);
    if (tipo === 'malha') for (let i = 0; i < 16; i++) for (let j = 0; j < 16; j++) for (const s of [-1, 1]) { x.save(); x.translate(i * 16 + 8 + s * 3.6, j * 16 + 8); x.rotate(s * 0.55); const g = x.createRadialGradient(0, 0, 0, 0, 0, 8); g.addColorStop(0, '#f4f4f4'); g.addColorStop(0.7, '#a0a0a0'); g.addColorStop(1, 'rgba(60,60,60,0)'); x.fillStyle = g; x.beginPath(); x.ellipse(0, 0, 4, 8.5, 0, 0, 7); x.fill(); x.restore(); }
    if (tipo === 'moletom') for (let i = 0; i < 9000; i++) { x.strokeStyle = i % 2 ? 'rgba(255,255,255,0.16)' : 'rgba(0,0,0,0.16)'; x.lineWidth = 1.2; const px = rnd() * w, py = rnd() * h, an = rnd() * 6.28; x.beginPath(); x.moveTo(px, py); x.lineTo(px + Math.cos(an) * 5, py + Math.sin(an) * 5); x.stroke(); }
    if (tipo === 'brim') { for (let i = -h; i < w; i += 5) { x.strokeStyle = 'rgba(255,255,255,0.4)'; x.lineWidth = 2; x.beginPath(); x.moveTo(i, h); x.lineTo(i + h, 0); x.stroke(); } for (let i = 0; i < 2500; i++) { x.fillStyle = 'rgba(0,0,0,0.12)'; x.fillRect(rnd() * w, rnd() * h, 2, 5); } }
    if (tipo === 'canelado') for (let i = 0; i < w; i += 16) { const g = x.createLinearGradient(i, 0, i + 16, 0); g.addColorStop(0, '#303030'); g.addColorStop(0.5, '#f0f0f0'); g.addColorStop(1, '#303030'); x.fillStyle = g; x.fillRect(i, 0, 16, h); }
  });
  t.colorSpace = THREE.NoColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; relevos.set(tipo, t); return t;
}
export function pano(cor, tipo, rep, forca = 1.2, extra = {}) { const b = relevo(tipo).clone(); b.repeat.set(...rep); b.needsUpdate = true; return new THREE.MeshPhysicalMaterial({ color: cor, roughness: 0.88, bumpMap: b, bumpScale: forca, sheen: 0.5, sheenRoughness: 0.6, sheenColor: new THREE.Color(cor).lerp(new THREE.Color('#ffffff'), 0.45), ...extra }); }
const peleMat = (cor) => new THREE.MeshPhysicalMaterial({ color: cor, roughness: 0.52, sheen: 0.35, sheenRoughness: 0.5, sheenColor: new THREE.Color('#ff9a70'), specularIntensity: 0.55 });

/* ponto na superfície da cabeça a partir de (x, y) visto de frente */
export function naCabeca(x, y, off = 0) { const z = Math.sqrt(Math.max(1e-4, RC * RC - x * x - y * y)); const p = V(x, y, z); return p.multiplyScalar((RC + off) / RC); }
const dirEsf = (th, ph) => V(Math.sin(th) * Math.sin(ph), Math.cos(th), Math.sin(th) * Math.cos(ph));
const G = Math.PI / 180;

const mirar = (g, d) => g.quaternion.setFromRotationMatrix(new THREE.Matrix4().lookAt(d, V(0, 0, 0), V(0, 1, 0))); /* +z local vira para d, no espaço do pai */

/* geometria com topologia fixa, refeita a cada pose */
class Tira { /* malha de colunas x linhas entre duas curvas, colada na cabeça */
  constructor(mat, col, lin) { this.c = col; this.l = lin; const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array((col + 1) * (lin + 1) * 3), 3)); g.setAttribute('normal', new THREE.BufferAttribute(new Float32Array((col + 1) * (lin + 1) * 3), 3)); const idx = []; for (let i = 0; i < col; i++) for (let j = 0; j < lin; j++) { const a = i * (lin + 1) + j, b = a + lin + 1; idx.push(a, a + 1, b, b, a + 1, b + 1); } g.setIndex(idx); this.g = g; this.mesh = new THREE.Mesh(g, mat); this.mesh.frustumCulled = false; }
  update(cima, baixo, off) { const P = this.g.attributes.position, N = this.g.attributes.normal; for (let i = 0; i <= this.c; i++) for (let j = 0; j <= this.l; j++) { const v = j / this.l; const p = naCabeca(lerp(cima[i][0], baixo[i][0], v), lerp(cima[i][1], baixo[i][1], v), off); const k = i * (this.l + 1) + j; P.setXYZ(k, p.x, p.y, p.z); p.normalize(); N.setXYZ(k, p.x, p.y, p.z); } P.needsUpdate = N.needsUpdate = true; }
}
class Cordao { /* tubo fechado sobre pontos dados (lábio) */
  constructor(mat, n, lados = 8) { this.n = n; this.m = lados; const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * (lados + 1) * 3), 3)); g.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(n * (lados + 1) * 3), 3)); const idx = []; for (let i = 0; i < n; i++) for (let j = 0; j < lados; j++) { const a = i * (lados + 1) + j, b = ((i + 1) % n) * (lados + 1) + j; idx.push(a, b, a + 1, b, b + 1, a + 1); } g.setIndex(idx); this.g = g; this.mesh = new THREE.Mesh(g, mat); this.mesh.frustumCulled = false; }
  update(pts, raio) { const P = this.g.attributes.position, N = this.g.attributes.normal, n = this.n, t = V(0, 0, 0), b = V(0, 0, 0), u = V(0, 0, 0); for (let i = 0; i < n; i++) { const p = pts[i]; t.copy(pts[(i + 1) % n]).sub(pts[(i + n - 1) % n]); if (t.lengthSq() < 1e-10) t.set(0, 1, 0); t.normalize(); u.copy(p).normalize(); b.crossVectors(t, u).normalize(); const r = raio(i / n); for (let j = 0; j <= this.m; j++) { const a = j / this.m * 6.28318, c = Math.cos(a), s = Math.sin(a), k = i * (this.m + 1) + j; const nx = b.x * c + u.x * s, ny = b.y * c + u.y * s, nz = b.z * c + u.z * s; P.setXYZ(k, p.x + nx * r, p.y + ny * r, p.z + nz * r); N.setXYZ(k, nx, ny, nz); } } P.needsUpdate = N.needsUpdate = true; }
}
/* disco colado na pele (blush) */
function mancha(cab, x, y, r, cor, op) { const g = new THREE.PlaneGeometry(2 * r, 2 * r, 12, 12); const P = g.attributes.position; for (let i = 0; i < P.count; i++) { const p = naCabeca(x + P.getX(i), y + P.getY(i) * 0.75, 0.0015); P.setXYZ(i, p.x, p.y, p.z); } g.computeVertexNormals(); const t = ctex(64, 64, (c) => { const q = c.createRadialGradient(32, 32, 0, 32, 32, 32); q.addColorStop(0, 'rgba(255,255,255,1)'); q.addColorStop(0.5, 'rgba(255,255,255,.55)'); q.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = q; c.fillRect(0, 0, 64, 64); }); const m = new THREE.Mesh(g, new THREE.MeshPhysicalMaterial({ color: cor, map: t, transparent: true, opacity: op, roughness: 0.6, depthWrite: false })); cab.add(m); }

/* ---------- cabelo ---------- */
const balancoU = () => ({ value: new THREE.Vector2() });
function matCabelo(cor, uBal) {
  const m = new THREE.MeshPhysicalMaterial({ color: '#ffffff', vertexColors: true, roughness: 0.42, clearcoat: 0.35, clearcoatRoughness: 0.35, sheen: 0.3, sheenColor: new THREE.Color(cor), side: THREE.DoubleSide });
  m.onBeforeCompile = (s) => { s.uniforms.uBal = uBal; s.vertexShader = 'uniform vec2 uBal;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n transformed.xz += uBal * pow(max(0.0, -position.y - 0.02), 1.4) * 1.6;'); };
  return m;
}
function juntar(lista) { const [t0, ...res] = lista; const g = juntar1(res); g.userData.touca = juntar1([t0]); return g; }
function juntar1(lista) { /* junta geometrias com cor por vértice */
  let nv = 0, ni = 0; for (const [g] of lista) { nv += g.attributes.position.count; ni += g.index.count; }
  const P = new Float32Array(nv * 3), N = new Float32Array(nv * 3), K = new Float32Array(nv * 3), I = new Uint32Array(ni); let v = 0, i = 0;
  for (const [g, cor, corP] of lista) { const n = g.attributes.position.count; P.set(g.attributes.position.array, v * 3); N.set(g.attributes.normal.array, v * 3); for (let k = 0; k < n; k++) { const u = g.attributes.uv ? g.attributes.uv.getY(k) : 0; const s = g.attributes.uv ? Math.sin(g.attributes.uv.getX(k) * 6.28) : 0; const c = cor.clone().lerp(corP || cor, u).multiplyScalar(0.82 + 0.18 * s); K.set([c.r, c.g, c.b], (v + k) * 3); } for (let k = 0; k < g.index.count; k++) I[i + k] = g.index.array[k] + v; v += n; i += g.index.count; }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.BufferAttribute(N, 3)); g.setAttribute('color', new THREE.BufferAttribute(K, 3)); g.setIndex(new THREE.BufferAttribute(I, 1)); return g;
}
const tab = (pares) => (a) => { a = Math.abs(a); for (let i = 0; i < pares.length - 1; i++) if (a <= pares[i + 1][0]) return lerp(pares[i][1], pares[i + 1][1], ease((a - pares[i][0]) / (pares[i + 1][0] - pares[i][0]))); return pares[pares.length - 1][1]; };
function touca(linha, r, cor) { /* couro cabeludo: calota que acaba na linha do cabelo */
  const nu = 64, nv = 14, pos = [], nor = [], uv = [], idx = []; for (let i = 0; i <= nu; i++) for (let j = 0; j <= nv; j++) { const ph = (i / nu * 2 - 1) * Math.PI, d = dirEsf(j / nv * linha(ph / G) * G, ph); pos.push(d.x * r, d.y * r, d.z * r); nor.push(d.x, d.y, d.z); uv.push(0.75, 0); } for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) { const a = i * (nv + 1) + j, b = a + nv + 1; idx.push(a, a + 1, b, b, a + 1, b + 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); return [g, new THREE.Color(cor).multiplyScalar(1.5)];
}
const slerp = (a, b, u) => { const w = Math.acos(clamp(a.dot(b), -1, 1)); if (w < 1e-4) return a.clone(); return a.clone().multiplyScalar(Math.sin((1 - u) * w) / Math.sin(w)).addScaledVector(b, Math.sin(u * w) / Math.sin(w)); };
function cabeloCurto(cor, luz) {
  setSeed(19); const c0 = new THREE.Color(cor), c1 = new THREE.Color(luz); const linha = tab([[0, 53], [42, 57], [62, 72], [78, 96], [100, 94], [125, 112], [180, 122]]); const L = [touca(linha, 0.287, cor)];
  const redemoinho = dirEsf(0.42, 2.75);
  const mecha = (ph, fim, alto, lg, giro, ponta) => { const e = dirEsf(linha(ph / G) * G * fim, ph + giro), pts = [], ns = []; const n = 12; for (let i = 0; i < n; i++) { const u = i / (n - 1); const d = slerp(redemoinho, e, 0.03 + u * 0.97); d.applyAxisAngle(V(0, 1, 0), Math.sin(u * Math.PI) * giro * 0.7); const r = 0.288 + alto * Math.pow(Math.sin(Math.min(1, u * 1.12) * Math.PI * 0.86 + 0.12), 0.8) + ponta * u * u * u; pts.push(d.clone().multiplyScalar(r)); ns.push(d.clone()); } const t = rnd(); L.push([varredura(pts, ns, (u) => Math.max(0.0015, lg * Math.pow(Math.sin(Math.PI * (0.1 + 0.9 * u)), 0.6) * (u > 0.75 ? 1 - Math.pow((u - 0.75) / 0.25, 2) * 0.93 : 1)), (u) => Math.max(0.0015, lg * 0.42 * (u > 0.75 ? 1 - Math.pow((u - 0.75) / 0.25, 2) * 0.9 : 1)), 8), c0.clone().lerp(c1, t * 0.45), c0.clone().lerp(c1, 0.35 + t * 0.6)]); };
  for (let i = 0; i < 46; i++) mecha((i / 46 * 2 - 1) * Math.PI, 0.98 + rnd() * 0.1, 0.012 + rnd() * 0.008, 0.032 + rnd() * 0.008, 0.18 + rnd() * 0.14, 0.004 + rnd() * 0.012);
  for (let i = 0; i < 34; i++) mecha((i / 34 * 2 - 1) * Math.PI + 0.06, 0.62 + rnd() * 0.18, 0.024 + rnd() * 0.012, 0.03 + rnd() * 0.01, 0.25 + rnd() * 0.2, 0.008 + rnd() * 0.012);
  /* topete jogado de lado */
  for (let i = 0; i < 13; i++) mecha(-0.78 + i * 0.125, 0.98 + rnd() * 0.12, 0.045 + 0.022 * Math.sin(i / 12 * Math.PI), 0.04 + rnd() * 0.01, 0.5 + rnd() * 0.18, 0.012);
  /* costeleta do lado para onde o topete não cai */
  for (let i = 0; i < 18; i++) mecha((46 + i * 4.4) * G, 0.99 + rnd() * 0.06, 0.015 + rnd() * 0.008, 0.03 + rnd() * 0.006, 0.05 + rnd() * 0.1, 0.006);
  return juntar(L);
}
function cabeloLongo(cor, luz) {
  setSeed(5); const c0 = new THREE.Color(cor), c1 = new THREE.Color(luz); const linha = tab([[0, 47], [40, 58], [60, 92], [80, 120], [180, 142]]); const L = [touca(linha, 0.288, cor)];
  const inicio = (f) => dirEsf(lerp(0.80, -0.55, f), lerp(0.30, 0.05, f)); /* risca do cabelo, da testa à nuca */
  const mecha = (ph, comp, r0, lg, fase) => { const lado = Math.sign(Math.sin(ph)) || 1, atras = clamp((Math.abs(ph) / G - 50) / 130); const a = inicio(Math.pow(atras, 0.8) * 0.95 + rnd() * 0.05), e = dirEsf(97 * G, ph), pts = [], ns = [], t = rnd();
    for (let i = 0; i < 9; i++) { const u = i / 8, d = slerp(a, e, u); const alto = 0.02 * Math.sin(u * Math.PI); pts.push(d.clone().multiplyScalar(r0 + alto)); ns.push(d.clone()); }
    const b = pts[8].clone(), nb = V(b.x, 0, b.z).normalize(), tg = V(-nb.z, 0, nb.x);
    for (let i = 1; i <= 12; i++) { const u = i / 12, onda = Math.sin(u * 5.2 + fase) * 0.016 * u; const p = b.clone(); p.y -= comp * u; p.addScaledVector(nb, -0.035 * Math.sin(u * 2.2) + 0.03 * Math.pow(u, 3) + onda * 0.6); p.addScaledVector(tg, onda - lado * 0.0); pts.push(p); ns.push(nb.clone()); }
    L.push([varredura(pts, ns, (u) => Math.max(0.002, lg * (0.35 + 0.65 * Math.min(1, u * 5)) * (u > 0.82 ? 1 - Math.pow((u - 0.82) / 0.18, 1.6) * 0.92 : 1)), (u) => Math.max(0.002, lg * 0.5 * (u > 0.82 ? 1 - Math.pow((u - 0.82) / 0.18, 1.6) * 0.9 : 1)), 8), c0.clone().lerp(c1, t * 0.5), c0.clone().lerp(c1, 0.3 + t * 0.7)]); };
  const n1 = 40; for (let i = 0; i < n1; i++) { const ph = (62 + (i / (n1 - 1)) * 236) * G; mecha(ph > Math.PI ? ph - 2 * Math.PI : ph, 0.36 + rnd() * 0.07 + 0.06 * Math.sin((i / (n1 - 1)) * Math.PI), 0.297 + (i % 2) * 0.012, 0.026 + rnd() * 0.007, rnd() * 6); }
  /* cortina da frente, dos dois lados da risca */
  for (const s of [1, -1]) for (let i = 0; i < 6; i++) mecha(s * (56 + i * 6.5) * G, 0.3 + i * 0.025 + rnd() * 0.03, 0.312 - i * 0.001, 0.027 + rnd() * 0.004, 1 + i * 0.5);
  return juntar(L);
}

/* ---------- boneco ---------- */
const PERFIL_TR = [[0, 0.0], [0.150, 0.0], [0.166, 0.03], [0.170, 0.10], [0.168, 0.18], [0.160, 0.25], [0.140, 0.315], [0.100, 0.36], [0.055, 0.385], [0, 0.39]];
const raioTr = (y) => { for (let i = 1; i < PERFIL_TR.length - 1; i++) { const [r0, y0] = PERFIL_TR[i], [r1, y1] = PERFIL_TR[i + 1]; if (y >= y0 && y <= y1) return lerp(r0, r1, (y - y0) / Math.max(1e-5, y1 - y0)); } return 0.15; };
function perfilLiso(p, n = 40) { const c = new THREE.SplineCurve(p.map((a) => new THREE.Vector2(a[0], a[1]))); return c.getPoints(n).map((q) => [Math.max(0, q.x), q.y]); }
const ZT = 0.84; /* tronco achatado de frente para trás */
function remendo(pai, a0, a1, y0, y1, off, m, red = 0.12) { /* pedaço de pano que acompanha o tronco (bolso) */
  const nu = 18, nv = 10, pos = [], uv = [], idx = []; for (let i = 0; i <= nu; i++) for (let j = 0; j <= nv; j++) { const u = i / nu, v = j / nv; const y = lerp(y0, y1, v), a = lerp(a0, a1, u) * (1 - red * v); const borda = Math.min(1, Math.min(u, 1 - u, v, 1 - v) * 9); const r = raioTr(y) + off * Math.sqrt(borda) - 0.002; pos.push(Math.sin(a) * r, y, Math.cos(a) * r * ZT); uv.push(u, v); } for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) { const a = i * (nv + 1) + j, b = a + nv + 1; idx.push(a, b, a + 1, b, b + 1, a + 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals(); const q = new THREE.Mesh(g, m); q.castShadow = q.receiveShadow = true; pai.add(q); return q;
}
export const MAO_SOLTA = (s) => ({ p: [s * 0.25, 0.44, 0.05], dir: [s * 0.05, -1, 0.12], palma: [-s, 0, 0.1], polo: [s * 0.6, 0, -0.8], f: 0.35 });
export const POSE_EM_PE = { quadril: [0, 0.5, 0], tronco: [0, 0, 0], cab: [0, 0, 0], me: MAO_SOLTA(1), md: MAO_SOLTA(-1), pe: { p: [0.085, 0.075, 0], a: [0, 0.12] }, pd: { p: [-0.085, 0.075, 0], a: [0, -0.12] }, olhar: [0, 0], palp: 0.1, palpB: 0, sob: [0, 0], boca: [0.05, 0, 0.6], lagrima: 0 };
export const POSE_SENTADO = { ...POSE_EM_PE, quadril: [0, 0.425, 0], pe: { p: [0.095, 0.2, 0.235], a: [0.12, 0.14] }, pd: { p: [-0.095, 0.2, 0.235], a: [0.12, -0.14] }, me: { p: [0.155, 0.525, 0.17], dir: [-0.25, -0.35, 1], palma: [0, -1, -0.3], polo: [0.8, -0.2, -0.6], f: 0.22 }, md: { p: [-0.155, 0.525, 0.17], dir: [0.25, -0.35, 1], palma: [0, -1, -0.3], polo: [-0.8, -0.2, -0.6], f: 0.22 } };

export function boneco(o) {
  const raiz = grp(), Mp = peleMat(o.pele); const Mc = pano(o.camisa, o.trama, o.repTr || [9, 5], o.forcaTr ?? 1.4), Mm = pano(o.camisa, o.trama, o.repMg || [4, 5], o.forcaTr ?? 1.4), Mb = pano(o.camisaEsc, 'canelado', [6, 1], 2.2), Mj = pano(o.calca, 'brim', [5, 7], 0.8), Mj2 = pano(new THREE.Color(o.calca).multiplyScalar(0.8), 'brim', [3, 1], 0.8);
  const quadril = grp(raiz); sph(0.155, Mj, { seg: 56, seg2: 40, parent: quadril, scl: [1, 0.72, 0.86], pos: [0, -0.005, 0] });
  const tr = grp(quadril); const M = (g, m, pai = tr) => { const q = new THREE.Mesh(g, m); q.castShadow = q.receiveShadow = true; pai.add(q); return q; };
  const lat = (p, m, pai = tr) => { const q = M(new THREE.LatheGeometry(perfilLiso(p).map((a) => new THREE.Vector2(...a)), 56), m, pai); q.scale.z = ZT; return q; };
  lat(PERFIL_TR, Mc);
  const barra = M(new THREE.TorusGeometry(0.153, 0.02, 14, 60), Mb); barra.rotation.x = Math.PI / 2; barra.scale.set(1, ZT, 1.5); barra.position.y = 0.018;
  if (o.capuz) {
    const cz = M(new THREE.SphereGeometry(0.15, 40, 24), Mc); cz.scale.set(1.12, 0.52, 0.78); cz.position.set(0, 0.345, -0.085);
    const gola = M(new THREE.TorusGeometry(0.098, 0.034, 32, 96), Mc); gola.rotation.x = Math.PI / 2 + 0.2; gola.scale.set(1.12, 1, 1.05); gola.position.set(0, 0.357, 0.0);
    for (const s of [1, -1]) { const p = [V(s * 0.045, 0.345, 0.108), V(s * 0.052, 0.30, 0.143), V(s * 0.05, 0.25, 0.146), V(s * 0.047, 0.19, 0.149)]; const c = new THREE.CatmullRomCurve3(p); M(new THREE.TubeGeometry(c, 16, 0.0062, 8), T('#f3efe4', { roughness: 0.8 })); cyl(0.0085, 0.0085, 0.026, '#c9ced6', { parent: tr, pos: [s * 0.047, 0.178, 0.1495] }).material = T('#d5dae0', { metalness: 0.9, roughness: 0.25 }); }
    remendo(tr, -0.72, 0.72, 0.045, 0.155, 0.011, Mc, 0.25);
  }
  if (o.gola) { const g1 = M(new THREE.TorusGeometry(0.075, 0.02, 14, 44), Mb); g1.rotation.x = Math.PI / 2 + 0.12; g1.scale.set(1.1, 1, 1); g1.position.set(0, 0.368, 0.002); for (const s of [1, -1]) { const sh = new THREE.Shape(); sh.moveTo(0, 0); sh.lineTo(0.075, 0.018); sh.quadraticCurveTo(0.07, -0.05, 0.03, -0.062); sh.quadraticCurveTo(0.008, -0.04, 0, 0); const g = new THREE.ExtrudeGeometry(sh, { depth: 0.006, bevelEnabled: true, bevelSize: 0.004, bevelThickness: 0.003, bevelSegments: 3 }); const q = M(g, T(o.gola, { roughness: 0.75 })); q.scale.x = s; q.position.set(s * 0.004, 0.372, 0.083); q.rotation.set(-0.95, s * 0.35, 0); q.material = q.material.clone(); q.material.side = THREE.DoubleSide; } }
  cyl(0.052, 0.06, 0.09, Mp, { parent: tr, pos: [0, 0.4, 0] });
  /* membros */
  const membro = (m, r = 26) => { const t = new Tube(m, r + 8, 36); t.mesh.receiveShadow = true; raiz.add(t.mesh); return t; };
  const mao = (s) => { const g = grp(raiz); sph(0.034, Mp, { parent: g, pos: [0, 0.0, 0], scl: [1, 1.2, 0.85], seg: 44, seg2: 32 }); sph(0.047, Mp, { parent: g, pos: [0, 0.045, 0], scl: [0.94, 1.02, 0.56], seg: 56, seg2: 40 });
    const ded = []; [[-0.031, 0.021, 0.0118], [-0.0105, 0.026, 0.0126], [0.0105, 0.027, 0.0126], [0.031, 0.024, 0.0122]].forEach(([x, l, r]) => { const xx = -s * x; const a = grp(g, [xx, 0.078 - Math.abs(x) * 0.18, 0]); a.rotation.z = -xx * 3; capsule(r, l, Mp, { parent: a, pos: [0, l / 2, 0] }); const b = grp(a, [0, l + 0.002, 0]); capsule(r * 0.96, l * 0.75, Mp, { parent: b, pos: [0, l * 0.4, 0] }); ded.push([a, b]); });
    const pa = grp(g, [-s * 0.034, 0.024, 0.008]); capsule(0.0145, 0.024, Mp, { parent: pa, pos: [0, 0.014, 0] }); const pb = grp(pa, [0, 0.032, 0]); capsule(0.0132, 0.018, Mp, { parent: pb, pos: [0, 0.01, 0] }); return { g, ded, pa, pb }; };
  const perna = (s) => { const t = membro(Mj, 26), pe = grp(raiz); const tn = o.tenis, so = '#f7f5ee';
    const sh = new THREE.Shape(); sh.moveTo(-0.045, -0.07); sh.quadraticCurveTo(0, -0.095, 0.045, -0.07); sh.bezierCurveTo(0.05, -0.01, 0.062, 0.05, 0.052, 0.1); sh.quadraticCurveTo(0, 0.165, -0.052, 0.1); sh.bezierCurveTo(-0.062, 0.05, -0.05, -0.01, -0.045, -0.07); const sg = new THREE.ExtrudeGeometry(sh, { depth: 0.022, bevelEnabled: true, bevelSize: 0.007, bevelThickness: 0.006, bevelSegments: 4, curveSegments: 20 }); sg.rotateX(Math.PI / 2); const sola = M(sg, T(so, { roughness: 0.6 }), pe); sola.position.set(0, -0.041, 0.0);
    const MT = pano(tn, 'moletom', [2, 2], 0.5); sph(0.06, MT, { parent: pe, pos: [0, -0.02, 0.03], scl: [0.9, 0.72, 1.6], seg: 32 }); sph(0.058, MT, { parent: pe, pos: [0, 0.0, -0.022], scl: [0.86, 0.95, 0.95] }); sph(0.05, T(so, { roughness: 0.55 }), { parent: pe, pos: [0, -0.034, 0.093], scl: [1.04, 0.62, 0.82] });
    for (let k = 0; k < 4; k++) capsule(0.0062, 0.042, T('#ffffff', { roughness: 0.8 }), { parent: pe, pos: [0, 0.018 - k * 0.0068 + (k === 0 ? 0.004 : 0), 0.036 + k * 0.018], rot: [0, 0, Math.PI / 2] });
    const br = M(new THREE.TorusGeometry(0.057, 0.013, 12, 36), Mj2, pe); br.rotation.x = Math.PI / 2; br.position.y = 0.035; return { t, pe, br }; };
  const braco = (s) => { const t = membro(Mm, 28); const pu = M(new THREE.CylinderGeometry(0.041, 0.046, 0.045, 28, 1), Mb, raiz); return { t, pu, m: mao(s), s }; };
  const LA = braco(1), RA = braco(-1), LP = perna(1), RP = perna(-1);
  /* cabeça */
  const pesc = grp(tr, [0, 0.4, 0]), cab = grp(pesc, [0, 0.255, 0]);
  sph(RC, Mp, { parent: cab, seg: 64, seg2: 48 });
  for (const s of [1, -1]) { const or = grp(cab, [s * 0.276, -0.02, -0.005], [0, s * -0.25, 0]); sph(0.055, Mp, { parent: or, scl: [0.5, 1, 0.78] }); const c = M(new THREE.TorusGeometry(0.03, 0.009, 10, 24), Mp, or); c.scale.set(0.8, 1.05, 1); c.rotation.y = Math.PI / 2; c.position.x = s * 0.02; if (o.brinco) { const b = M(new THREE.SphereGeometry(0.0165, 20, 14), T(o.brinco, { metalness: 1, roughness: 0.2 }), or); b.position.set(s * 0.012, -0.058, 0.012); } }
  sph(0.037, Mp, { parent: cab, pos: [0, -0.032, RC + 0.012], scl: [1.12, 0.95, 0.85] });
  const olhos = []; const Mo = new THREE.MeshPhysicalMaterial({ color: '#ffffff', roughness: 0.12, clearcoat: 1, clearcoatRoughness: 0.04 }), Mi = new THREE.MeshPhysicalMaterial({ color: o.iris, roughness: 0.25, clearcoat: 1, clearcoatRoughness: 0.05 }), Mpp = new THREE.MeshPhysicalMaterial({ color: '#080505', roughness: 0.15, clearcoat: 1, clearcoatRoughness: 0.04 }), Mbr = new THREE.MeshBasicMaterial({ color: '#ffffff' }), Mcil = T('#1c120d', { roughness: 0.6 });
  for (const s of [1, -1]) { const c = naCabeca(s * 0.1, 0.022, -0.009); const g = grp(cab); g.position.copy(c); mirar(g, V(c.x * 0.75, c.y * 0.6, c.z)); const e = grp(g); e.scale.set(0.063, 0.078, 0.034);
    M(new THREE.SphereGeometry(1, 40, 28), Mo, e).castShadow = false; const gi = grp(e); const calota = (r, th, m, pai) => { const q = new THREE.Mesh(new THREE.SphereGeometry(r, 36, 14, 0, Math.PI * 2, 0, th), m); q.rotation.x = Math.PI / 2; pai.add(q); return q; };
    calota(1.012, 0.88, Mcil, gi); calota(1.02, 0.80, Mi, gi); calota(1.03, 0.56, Mpp, gi); const b1 = grp(e), b2 = grp(e); calota(1.05, 0.23, Mbr, b1); calota(1.05, 0.11, Mbr, b2);
    const palp = grp(e); const lid = new THREE.Mesh(new THREE.SphereGeometry(1.1, 40, 20, 0, Math.PI * 2, 0, Math.PI / 2), Mp); lid.receiveShadow = true; palp.add(lid); const ci = new THREE.Mesh(new THREE.TorusGeometry(1.1, 0.05, 8, 40, Math.PI * 0.86), Mcil); ci.rotation.x = Math.PI / 2; ci.rotation.z = Math.PI * 0.07; palp.add(ci);
    if (o.cilios) for (let k = 0; k < 3; k++) { const a = (s > 0 ? 0.42 + k * 0.26 : Math.PI - 0.42 - k * 0.26); const q = new THREE.Mesh(new THREE.ConeGeometry(0.055, 0.42, 8), Mcil); q.position.set(Math.cos(a) * 1.22, 0.1, Math.sin(a) * 1.16); q.rotation.set(0.5, 0, -s * (0.95 - k * 0.28)); palp.add(q); }
    const palpB = grp(e); const lb = new THREE.Mesh(new THREE.SphereGeometry(1.08, 40, 20, 0, Math.PI * 2, 0, Math.PI / 2), Mp); palpB.add(lb);
    const sob = grp(cab); const cs = naCabeca(s * 0.1, 0.142, 0.004); sob.position.copy(cs); mirar(sob, cs); const pts = [], ns = []; for (let i = 0; i < 10; i++) { const u = i / 9 * 2 - 1; const x = u * 0.05; pts.push(V(x, -0.014 * u * u + s * u * 0.002, -x * x * 1.7)); ns.push(V(0, 0, 1)); } M(varredura(pts, ns, (u) => 0.0125 * Math.pow(Math.sin(Math.PI * (0.08 + 0.84 * u)), 0.5), (u) => 0.009 * Math.pow(Math.sin(Math.PI * (0.08 + 0.84 * u)), 0.5), 10), T(o.sobrancelha, { roughness: 0.6 }), sob);
    olhos.push({ g, e, gi, b1, b2, palp, palpB, sob, cs, s }); }
  for (const s of [1, -1]) mancha(cab, s * 0.168, -0.075, 0.062, o.blush, o.blushOp ?? 0.5);
  const NB = 22, tBoca = new Tira(T('#4a0f14', { roughness: 0.7, side: THREE.DoubleSide }), NB, 4), tDente = new Tira(T('#fffdf6', { roughness: 0.3, side: THREE.DoubleSide }), NB, 2), tLing = new Tira(T('#e0626a', { roughness: 0.5, side: THREE.DoubleSide }), NB, 3), labio = new Cordao(T(o.labio, { roughness: 0.4 }), NB * 2, 8); cab.add(tBoca.mesh, tDente.mesh, tLing.mesh, labio.mesh);
  const lagr = [1, -1].map((s) => { const sh = [[0, -0.024], [0.012, -0.021], [0.018, -0.01], [0.015, 0.004], [0.006, 0.02], [0, 0.03]]; const m = M(new THREE.LatheGeometry(perfilLiso(sh, 20).map((a) => new THREE.Vector2(...a)), 20), new THREE.MeshPhysicalMaterial({ color: '#6fc1ff', roughness: 0.08, clearcoat: 1, emissive: '#1d6fb0', emissiveIntensity: 0.35 }), cab); m.visible = false; return { m, s }; });
  const uBal = balancoU(); const gc = o.cabelo === 'longo' ? cabeloLongo(o.corCabelo, o.luzCabelo) : cabeloCurto(o.corCabelo, o.luzCabelo); M(gc, matCabelo(o.corCabelo, uBal), cab); M(gc.userData.touca, new THREE.MeshPhysicalMaterial({ vertexColors: true, roughness: 1, specularIntensity: 0.15, side: THREE.DoubleSide }), cab);
  if (o.presilha) { const d = dirEsf(0.98, -0.95).multiplyScalar(0.335); const p = grp(cab); p.position.copy(d); mirar(p, d); for (let k = 0; k < 5; k++) { const a = k / 5 * 6.283; sph(0.015, T(o.presilha, { roughness: 0.4 }), { parent: p, pos: [Math.cos(a) * 0.02, Math.sin(a) * 0.02, 0], scl: [1, 1, 0.6] }); } sph(0.012, T('#fff3c0', { roughness: 0.4 }), { parent: p, pos: [0, 0, 0.006] }); }
  const P = { raiz, quadril, tr, pesc, cab, LA, RA, LP, RP, olhos, tBoca, tDente, tLing, labio, NB, lagr, uBal };
  raiz.userData.p = P; raiz.userData.pose = (p) => posar(P, p); posar(P, POSE_EM_PE); return raiz;
}
const L1 = 0.185, L2 = 0.18, C1 = 0.225, C2 = 0.215;
function junta(a, b, l1, l2, polo) { const d = b.clone().sub(a); let L = d.length(); const mx = (l1 + l2) * 0.998; if (L > mx) { d.multiplyScalar(mx / L); L = mx; } const fim = a.clone().add(d); d.normalize(); const x = (L * L + l1 * l1 - l2 * l2) / (2 * L), h = Math.sqrt(Math.max(0, l1 * l1 - x * x)); const q = polo.clone().addScaledVector(d, -polo.dot(d)); if (q.lengthSq() < 1e-6) q.set(0, 0, -1).addScaledVector(d, d.z); q.normalize(); return { meio: a.clone().addScaledVector(d, x).addScaledVector(q, h), fim }; }
const orientar = (g, dir, palma) => { const y = dir.clone().normalize(), z = palma.clone().addScaledVector(y, -palma.dot(y)).normalize(), x = new THREE.Vector3().crossVectors(y, z); g.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(x, y, z)); };
function posar(P, p0) {
  const p = { ...POSE_EM_PE, ...p0 }; P.quadril.position.set(...p.quadril); P.tr.rotation.set(p.tronco[0], p.tronco[1], p.tronco[2] || 0); P.pesc.rotation.set(p.cab[1], p.cab[0], p.cab[2], 'YXZ');
  P.raiz.updateMatrixWorld(true); const inv = P.raiz.matrixWorld.clone().invert(); const mTr = inv.clone().multiply(P.tr.matrixWorld), mCab = inv.clone().multiply(P.cab.matrixWorld);
  for (const [A, h] of [[P.LA, p.me], [P.RA, p.md]]) { const s = A.s; const M = h.cab ? mCab : null; const omb = V(s * 0.158, 0.302, 0).applyMatrix4(mTr); let alvo = V(...h.p), dir = V(...h.dir), palma = V(...h.palma); if (M) { alvo.applyMatrix4(M); dir.transformDirection(M); palma.transformDirection(M); }
    const { meio, fim } = junta(omb, alvo, L1, L2, V(...h.polo)); const dentro = V(s * 0.09, 0.30, 0).applyMatrix4(mTr);
    const pt = fim.clone().lerp(meio, 0.1); A.t.update([dentro, omb, omb.clone().lerp(meio, 0.55), meio, meio.clone().lerp(fim, 0.5), pt], (u) => (lerp(0.066, 0.05, u) + 0.006 * Math.exp(-Math.pow((u - 0.86) / 0.08, 2))) * (u > 0.94 ? 1 - 0.3 * Math.pow((u - 0.94) / 0.06, 2) : 1));
    const eixo = fim.clone().sub(meio).normalize(); A.pu.position.copy(pt).addScaledVector(eixo, 0.004); A.pu.quaternion.setFromUnitVectors(V(0, -1, 0), eixo); A.m.g.position.copy(fim).addScaledVector(eixo, 0.012); orientar(A.m.g, dir, palma);
    const f = h.f ?? 0.3; A.m.ded.forEach(([a, b], i) => { const k = Array.isArray(f) ? f[i] : f; a.rotation.x = k * 1.35; b.rotation.x = k * 1.5; }); const po = h.pol ?? 0.4; A.m.pa.rotation.set(0.35 + po * 0.7, 0, s * (0.95 - po * 0.6)); A.m.pb.rotation.set(po * 0.6, 0, -s * po * 0.4); }
  for (const [Q, k, s] of [[P.LP, p.pe, 1], [P.RP, p.pd, -1]]) { const q = V(s * 0.078, -0.02, 0).add(P.quadril.position), a = V(...k.p); const { meio, fim } = junta(q, a, C1, C2, V(s * 0.12, 0.25, 1)); const eixo = fim.clone().sub(meio).normalize(); Q.t.update([q.clone().add(V(-s * 0.02, 0.05, -0.01)), q, q.clone().lerp(meio, 0.55), meio, meio.clone().lerp(fim, 0.5), fim.clone().addScaledVector(eixo, -0.02)], (u) => lerp(0.083, 0.06, Math.min(1, u * 1.1))); Q.pe.position.copy(fim); Q.pe.rotation.set(k.a[0], k.a[1], 0, 'YXZ'); Q.br.quaternion.copy(Q.pe.quaternion).invert().multiply(new THREE.Quaternion().setFromUnitVectors(V(0, 0, 1), eixo)); Q.br.position.copy(eixo).multiplyScalar(-0.03).applyQuaternion(Q.pe.quaternion.clone().invert()); }
  /* rosto */
  for (const O of P.olhos) { const [gx, gy] = p.olhar; O.gi.rotation.set(-gy * 0.5, gx * 0.55, 0); O.b1.rotation.set(-0.42 - gy * 0.2, 0.32 + gx * 0.25, 0); O.b2.rotation.set(0.38 - gy * 0.2, -0.34 + gx * 0.25, 0); const pl = clamp(p.palp + (p.palpLado ? p.palpLado * O.s : 0)); O.palp.rotation.set(lerp(-1.32, 0.95, pl), 0, O.s * -(p.palpInc || 0), 'ZXY'); O.palpB.rotation.x = Math.PI - lerp(-1.45, 0.35, clamp(p.palpB)); const sb = p.sob; O.sob.position.copy(naCabeca(O.s * 0.1, 0.142 + sb[0] * 0.03 + (sb[2] || 0) * O.s * 0.02, 0.004)); mirar(O.sob, O.sob.position); O.sob.rotateZ(O.s * -sb[1] * 0.5); }
  const [bw, bh, bc] = p.boca, bx = p.boca[3] || 0, cima = [], baixo = [], dente = [], ling = []; const y0 = -0.128;
  for (let i = 0; i <= P.NB; i++) { const u = Math.sin((i / P.NB - 0.5) * Math.PI), arc = bc * 0.055 * (u * u - 0.4), H = bh * 0.085, x = bx + u * bw; const c = y0 + arc + H * 0.22 * (1 - u * u), b = y0 + arc - H * 0.8 * Math.pow(1 - u * u, 0.55); cima.push([x, c]); baixo.push([x, b]); dente.push([x * 0.94 + bx * 0.06, Math.max(b, c - H * 0.24)]); ling.push([x, Math.min(c, b + H * 0.42 * (1 - u * u))]); }
  const aberta = bh > 0.04; P.tBoca.mesh.visible = aberta; P.tDente.mesh.visible = bh > 0.3; P.tLing.mesh.visible = bh > 0.25; if (aberta) { P.tBoca.update(cima, baixo, 0.0016); P.tDente.update(cima, dente, 0.003); P.tLing.update(ling, baixo, 0.0032); }
  const pl = []; for (let i = 0; i < P.NB; i++) pl.push(naCabeca(...cima[i], 0.002)); for (let i = P.NB; i > 0; i--) pl.push(naCabeca(...baixo[i], 0.002)); P.labio.update(pl, () => 0.0092);
  const lg = p.lagrima; for (const { m, s } of P.lagr) { const u = lg - (s > 0 ? 0 : 0.18); m.visible = u > 0.02; if (m.visible) { const q = naCabeca(s * (0.104 + 0.012 * u), -0.055 - 0.12 * u, 0.006); m.position.copy(q); m.scale.setScalar(0.35 + 0.95 * Math.min(1, u * 3)); } }
}
export const caio = () => boneco({ pele: '#eeb58a', camisa: '#12847f', camisaEsc: '#0d6461', trama: 'moletom', repTr: [6, 4], repMg: [3, 4], forcaTr: 0.7, capuz: true, calca: '#33507e', tenis: '#f0701a', iris: '#4a2c18', sobrancelha: '#22150e', blush: '#ee7f5c', blushOp: 0.32, labio: '#7c2f28', cabelo: 'curto', corCabelo: '#24150e', luzCabelo: '#5b3a26' });
export const bia = () => boneco({ pele: '#f6c8a4', camisa: '#ee5348', camisaEsc: '#cf3f38', trama: 'malha', repTr: [5, 2], repMg: [2, 2], forcaTr: 2.2, gola: '#fff7ec', calca: '#4a72b4', tenis: '#f4f1ea', iris: '#5a3520', sobrancelha: '#4a2614', blush: '#f4685f', blushOp: 0.6, labio: '#c8243c', cilios: true, brinco: '#f0b93a', presilha: '#ffd23f', cabelo: 'longo', corCabelo: '#5e2c16', luzCabelo: '#a55a30' });

/* Peças do caso lidando-01: personagens e objetos, montados com as primitivas do núcleo, com material macio (sem contorno).
   Personagem: origem no chão, olhando para +z, altura ~6, cabeça de raio 1.
   userData.pose({ maos:[[x,y,z],[x,y,z]], pes:[...], tronco:[rx,ry,rz], cabeca:[rx,ry,rz] })   mãos e pés por cinemática inversa
   userData.exp({ olho:[sx,sy], olhar:[dx,dy], fecha:0..1, sobr:[angulo,altura], boca:'reta|sorriso|grito|choro|risoChoro|mordida|cheia', abre, lagrima, bochecha }) */
import { THREE, box, sph, cyl, capsule, cone, lathe, grp, plane, ctex, rnd, setSeed } from '../../nucleo/core.js';
import { COR } from './estilo.js';
/* anel liso: o do núcleo tem poucos lados para um close */
const torus = (r, t, c, o = {}) => { const m = new THREE.Mesh(new THREE.TorusGeometry(r, t, 28, 80, o.arc || Math.PI * 2), c); m.castShadow = o.cast !== false; m.receiveShadow = true; if (o.pos) m.position.set(...o.pos); if (o.rot) m.rotation.set(...o.rot); if (o.scl) m.scale.set(...o.scl); if (o.parent) o.parent.add(m); return m; };
const V = (x, y, z) => new THREE.Vector3(x, y, z), rad = Math.PI / 180;
const cache = new Map();
export function M(cor, o = {}) { const k = cor + JSON.stringify(o); if (!cache.has(k)) cache.set(k, new THREE.MeshPhysicalMaterial({ color: cor, roughness: 0.72, ...o })); return cache.get(k); }
const S = { out: false };
export const dir = (phi, th) => V(Math.sin(phi * rad) * Math.cos(th * rad), Math.sin(th * rad), Math.cos(phi * rad) * Math.cos(th * rad));

function interp(pts, u) { const n = pts.length - 1, f = Math.min(Math.max(u, 0), 1) * n, i = Math.min(Math.floor(f), n - 1), k = f - i; const p = j => pts[Math.min(Math.max(j, 0), n)];
  const cr = c => { const a = p(i - 1)[c], b = p(i)[c], d = p(i + 1)[c], e = p(i + 2)[c]; return 0.5 * (2 * b + (d - a) * k + (2 * a - 5 * b + 4 * d - e) * k * k + (3 * b - a - 3 * d + e) * k * k * k); }; return [cr(0), cr(1)]; }
/* casca de cabelo: sai da borda (curva em volta do rosto) e fecha no polo */
function casca({ borda, polo, esp, mat, ns = 120, nv = 44 }) {
  const P = [], I = []; const pl = V(...polo).normalize();
  for (let i = 0; i <= ns; i++) { const e = borda(i / ns), d0 = dir(e[0], e[1]), ang = d0.angleTo(pl);
    for (let j = 0; j <= nv; j++) { const v = Math.pow(j / nv, 1.7), s = Math.sin(ang); const d = d0.clone().multiplyScalar(Math.sin((1 - v) * ang) / s).add(pl.clone().multiplyScalar(Math.sin(v * ang) / s)).normalize();
      const lab = Math.sqrt(1 - Math.pow(1 - Math.min(v * ang / 0.16, 1), 2)); d.multiplyScalar(0.975 + (0.025 + esp(d)) * lab); P.push(d.x, d.y, d.z);
      if (i < ns && j < nv) { const a = i * (nv + 1) + j, b = a + nv + 1; I.push(a, b, a + 1, b, b + 1, a + 1); } } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setIndex(I); g.computeVertexNormals();
  const mt = mat.clone(); mt.side = THREE.DoubleSide; const m = new THREE.Mesh(g, mt); m.castShadow = m.receiveShadow = true; return m;
}
/* volume por seções elípticas: [y, rx, rz, zc] */
function loft(sec, mat, n = 48) { const P = [], I = [], m = 40; for (let j = 0; j <= m; j++) { const f = j / m * (sec.length - 1), i = Math.min(Math.floor(f), sec.length - 2), k = f - i, u = k * k * (3 - 2 * k); const q = sec[i].map((a, c) => a + (sec[i + 1][c] - a) * (c ? u : k));
    for (let a = 0; a <= n; a++) { const t = a / n * Math.PI * 2, c = Math.cos(t), s = Math.sin(t), e = 0.8; P.push(Math.sign(c) * Math.pow(Math.abs(c), e) * q[1], q[0], q[3] + Math.sign(s) * Math.pow(Math.abs(s), e) * q[2]); if (j < m && a < n) { const o = j * (n + 1) + a, b = o + n + 1; I.push(o, o + 1, b, o + 1, b + 1, b); } } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setIndex(I); g.computeVertexNormals(); const mt = mat.clone(); mt.side = THREE.DoubleSide; const o = new THREE.Mesh(g, mt); o.castShadow = o.receiveShadow = true; return o; }

const CABELO = {
  jules(h) { const m = M(COR.cabeloJules, { roughness: 0.36, clearcoat: 0.35, clearcoatRoughness: 0.4 });
    const L = [[-50, -52], [-59, -32], [-62, -10], [-59, 10], [-48, 27], [-28, 41], [-10, 49], [0, 54], [10, 49], [28, 41], [48, 27], [59, 10], [62, -10], [59, -32], [50, -52]];
    h.add(casca({ mat: m, polo: [0, -0.1, -1], borda: s => interp(L, s), esp: d => 0.16 - 0.075 * Math.exp(-Math.pow(d.x / 0.07, 2)) * (d.y > 0 ? 1 : 0) + 0.11 * Math.exp(-(Math.pow(Math.abs(d.x) - 0.8, 2) + Math.pow(d.y - 0.3, 2) + Math.pow(d.z - 0.35, 2)) / 0.14) }));
    h.add(loft([[0.75, 0.75, 0.3, -0.6], [0.3, 1.1, 0.55, -0.55], [-0.5, 1.2, 0.55, -0.55], [-1.3, 1.33, 0.5, -0.62], [-2.1, 1.42, 0.42, -0.66], [-2.7, 1.36, 0.34, -0.66], [-2.86, 1.1, 0.12, -0.66], [-2.87, 0, 0, -0.66]], m)); },
  mae(h) { const m = M(COR.cabeloMae, { roughness: 0.42, clearcoat: 0.25, clearcoatRoughness: 0.5 });
    const L = [[-180, -30], [-130, -24], [-95, 0], [-65, 24], [-30, 41], [0, 44], [30, 41], [65, 24], [95, 0], [130, -24], [180, -30]];
    h.add(casca({ mat: m, polo: [0, 1, -0.15], borda: s => interp(L, s), esp: () => 0.09 })); sph(0.42, m, { ...S, parent: h, pos: [0, 1.27, -0.1], scl: [1, 0.85, 1] }); torus(0.3, 0.06, M(COR.verde), { ...S, parent: h, pos: [0, 1.06, -0.1], rot: [Math.PI / 2, 0, 0] }); },
  irmao(h) { const m = M(COR.cabeloIrmao, { roughness: 0.5 });
    const L = [[-180, -34], [-130, -26], [-95, 4], [-62, 30], [-30, 41], [0, 42], [30, 41], [62, 30], [95, 4], [130, -26], [180, -34]];
    h.add(casca({ mat: m, polo: [0, 1, -0.1], borda: s => interp(L, s), esp: () => 0.1 }));
    for (let i = 0; i < 9; i++) for (let k = 0; k < 2; k++) { const d = dir((i - 4) * (k ? 24 : 15) * 1.0, 63 + (k ? 9 : 0)), c = cone(0.1, 0.34, m, { ...S, parent: h, seg: 14 }); c.position.copy(d.clone().multiplyScalar(1.17)); c.quaternion.setFromUnitVectors(V(0, 1, 0), d.clone().add(V((i % 2 ? 0.12 : -0.12), 0.8, 0.15)).normalize()); } },
  pai(h) { const m = M(COR.cabeloPai, { roughness: 0.6 });
    const L = [[-100, 24], [-96, 8], [-94, -12], [-110, -28], [-140, -36], [-180, -38], [-220, -36], [-250, -28], [-266, -12], [-264, 8], [-260, 24]];
    h.add(casca({ mat: m, polo: [0, 0.25, -1], borda: s => interp(L, s), esp: d => 0.07 }));
    const g = M('#1a1719', { roughness: 0.35 }); for (const s of [-1, 1]) { const o = naFace(h, s * 21, 3, 1.07); torus(0.27, 0.035, g, { ...S, parent: o }); capsule(0.026, 0.95, g, { ...S, parent: h, pos: [s * 0.92, 0.1, 0.42], rot: [Math.PI / 2, 0, s * 0.32] }); }
    const p = naFace(h, 0, 4, 1.13); capsule(0.028, 0.14, g, { ...S, parent: p, rot: [0, 0, Math.PI / 2] });
    const b = naFace(h, 0, -16, 1.02); capsule(0.062, 0.36, M('#6d645c'), { ...S, parent: b, rot: [0, 0, Math.PI / 2], scl: [1, 1, 0.8] }); },
  amiga(h) { const m = M(COR.cabeloAmiga, { roughness: 0.45, clearcoat: 0.2, clearcoatRoughness: 0.5 }); setSeed(41);
    const L = [[-180, -40], [-130, -36], [-85, -20], [-60, 18], [-32, 39], [0, 43], [32, 39], [60, 18], [85, -20], [130, -36], [180, -40]];
    h.add(casca({ mat: m, polo: [0, 1, -0.2], borda: s => interp(L, s), esp: () => 0.08 }));
    const n = 120; for (let i = 0; i < n; i++) { const y = 1 - 2 * (i + 0.5) / n, a = i * 2.39996, r = Math.sqrt(1 - y * y), d = V(Math.cos(a) * r, y, Math.sin(a) * r); const ph = Math.abs(Math.atan2(d.x, d.z) / rad), th = Math.asin(d.y) / rad;
      if (th < -42 || (th < 54 && ph < 48) || (th < 38 && ph < 67)) continue; sph(0.25 + rnd() * 0.09, m, { ...S, parent: h, seg: 26, pos: d.clone().multiplyScalar(1.1 + rnd() * 0.08).toArray() }); } },
};
function naFace(h, yaw, pitch, r = 1) { const d = dir(yaw, pitch), g = grp(h, d.clone().multiplyScalar(r).toArray()); g.quaternion.setFromUnitVectors(V(0, 0, 1), d); return g; }
const irar = (g, yaw, pitch, r) => { const d = dir(yaw, pitch); g.position.copy(d.clone().multiplyScalar(r)); g.quaternion.setFromUnitVectors(V(0, 0, 1), d); };

function membro(par, r1, r2, L, mat) { const g = grp(par); const P = []; for (let i = 0; i <= 8; i++) { const a = Math.PI / 2 * i / 8; P.push([Math.sin(a) * r1, r1 * -Math.cos(a)]); } for (let i = 0; i <= 8; i++) { const a = Math.PI / 2 * i / 8; P.push([Math.cos(a) * r2, L + r2 * Math.sin(a)]); } lathe(P, mat, { ...S, parent: g, seg: 24 }); return g; }
function dobrar(A, alvo, l1, l2, dica) { const d = alvo.clone().sub(A); let n = d.length(); const mx = (l1 + l2) * 0.998; if (n > mx) { d.multiplyScalar(mx / n); n = mx; } n = Math.max(n, Math.abs(l1 - l2) + 0.05); const u = d.clone().normalize(), a = (l1 * l1 - l2 * l2 + n * n) / (2 * n), hh = Math.sqrt(Math.max(l1 * l1 - a * a, 0)); const p = dica.clone().sub(u.clone().multiplyScalar(dica.dot(u))).normalize(); return [A.clone().add(u.clone().multiplyScalar(a)).add(p.multiplyScalar(hh)), A.clone().add(u.clone().multiplyScalar(n))]; }
const apontar = (g, a, b) => { g.position.copy(a); g.quaternion.setFromUnitVectors(V(0, 1, 0), b.clone().sub(a).normalize()); };

export function personagem(tipo, cor, corEsc, corCalca, corSapato = COR.branco) {
  const R = new THREE.Group(), U = R.userData; const mR = M(cor), mE = M(corEsc), mP = M(corCalca), pele = M(COR.pele, { roughness: 0.62 });
  const tr = grp(R, [0, 1.95, 0]); /* tronco gira no quadril */
  box(1.45, 0.62, 0.98, mP, { ...S, parent: tr, pos: [0, 0.12, 0], r: 0.26 });
  box(1.72, 1.62, 1.04, mR, { ...S, parent: tr, pos: [0, 0.98, 0], r: 0.33 }); box(1.6, 0.2, 1.0, mE, { ...S, parent: tr, pos: [0, 0.24, 0], r: 0.09 });
  torus(0.5, 0.2, mE, { ...S, parent: tr, pos: [0, 1.76, -0.07], rot: [Math.PI / 2 - 0.12, 0, 0], scl: [1.08, 0.92, 0.85] }); sph(0.5, mE, { ...S, parent: tr, pos: [0, 1.6, -0.5], scl: [1.1, 0.75, 0.6] });
  for (const s of [-1, 1]) { capsule(0.036, 0.5, M(COR.branco), { ...S, parent: tr, pos: [s * 0.21, 1.27, 0.54] }); }
  box(1.02, 0.42, 0.08, mR, { ...S, parent: tr, pos: [0, 0.55, 0.52], r: 0.04 });
  cyl(0.24, 0.26, 0.5, pele, { ...S, parent: tr, pos: [0, 1.88, 0] });
  const pesc = grp(tr, [0, 1.95, 0]), h = grp(pesc, [0, 0.98, 0]); U.cabeca = h; U.pescoco = pesc; U.tronco = tr;
  sph(1, pele, { ...S, parent: h, seg: 64, seg2: 48 }); CABELO[tipo](h);
  /* rosto */
  const pt = M(COR.preto, { roughness: 0.5 }), bc = M(COR.boca, { roughness: 0.6 }); const F = { olhos: [], sobr: [], lag: [], gotas: [], boch: [] };
  for (const s of [-1, 1]) { const o = naFace(h, s * 24, 3); sph(1, pt, { ...S, parent: o, cast: false }); F.olhos.push(o); const b = naFace(h, s * 25, 29, 1.0); const bm = box(0.36, 0.05, 0.05, pt, { ...S, parent: b, r: 0.022, cast: false }); F.sobr.push(b);
    const pos = [], idx = []; for (let i = 0; i <= 24; i++) for (const k of [-1, 1]) { const d = dir(s * 24 + k * 2.3, -7 - i * 1.75).multiplyScalar(1.012); pos.push(d.x, d.y, d.z); if (i < 24 && k < 0) { const a = i * 2; idx.push(a, a + 2, a + 1, a + 1, a + 2, a + 3); } }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); const l = new THREE.Mesh(g, new THREE.MeshPhysicalMaterial({ color: COR.lagrima, roughness: 0.15, side: THREE.DoubleSide })); h.add(l); F.lag.push(l);
    const gt = naFace(h, s * 24, -20, 1.02); sph(0.075, M('#b9e4fb', { roughness: 0.1 }), { ...S, parent: gt, scl: [0.8, 1.15, 0.5], cast: false }); F.gotas.push(gt);
    const c = naFace(h, s * 30, -26, 0.62); sph(0.46, pele, { ...S, parent: c }); F.boch.push(c); }
  const bocas = {}, bo = n => (bocas[n] = naFace(h, 0, -24, 1.0));
  box(0.25, 0.045, 0.05, bc, { ...S, parent: bo('reta'), r: 0.02, cast: false });
  torus(0.13, 0.026, bc, { ...S, parent: bo('sorriso'), arc: Math.PI, rot: [0, 0, Math.PI], pos: [0, 0.05, 0], cast: false });
  torus(0.2, 0.028, bc, { ...S, parent: bo('risoChoro'), arc: Math.PI, rot: [0, 0, Math.PI], pos: [0, 0.07, 0], scl: [1, 0.75, 1], cast: false });
  { const g = bo('grito'); sph(1, bc, { ...S, parent: g, scl: [0.27, 0.25, 0.045], cast: false }); sph(1, M(COR.lingua), { ...S, parent: g, scl: [0.15, 0.08, 0.03], pos: [0, -0.13, 0.03], cast: false }); }
  { const g = bo('choro'); sph(1, bc, { ...S, parent: g, scl: [0.23, 0.17, 0.045], cast: false }); sph(1, M(COR.lingua), { ...S, parent: g, scl: [0.12, 0.05, 0.03], pos: [0, -0.09, 0.03], cast: false }); }
  sph(1, bc, { ...S, parent: bo('mordida'), scl: [0.15, 0.13, 0.04], cast: false });
  torus(0.1, 0.026, bc, { ...S, parent: bo('cheia'), arc: Math.PI, rot: [0, 0, Math.PI], pos: [0, 0.03, 0.02], cast: false });
  U.exp = (e = {}) => { const { olho = [0.135, 0.205], olhar = [0, 0], fecha = 0, sobr = [0.1, 0], boca = 'reta', abre = 1, lagrima = 0, bochecha = 0, bt = 0 } = e;
    F.olhos.forEach((o, i) => { const s = i ? 1 : -1; irar(o, s * 24 + olhar[0], 3 + olhar[1] - fecha * 2, 1.0); o.children[0].scale.set(olho[0] * (1 + 0.12 * fecha), olho[1] * (1 - fecha) + 0.026 * fecha, 0.035); });
    F.sobr.forEach((o, i) => { const s = i ? 1 : -1; irar(o, s * 24 + olhar[0] * 0.3, 25 + sobr[1], 1.012); o.rotateZ(-s * sobr[0]); });
    for (const k in bocas) bocas[k].visible = k === boca; bocas[boca].scale.set(1, abre, 1); irar(bocas[boca], olhar[0] * 0.25, -24, 1.0);
    F.lag.forEach(l => { l.visible = lagrima > 0; l.geometry.setDrawRange(0, Math.max(0, Math.round(24 * Math.min(lagrima, 1))) * 6); });
    F.gotas.forEach((g, i) => { g.visible = lagrima > 0.9; const u = (bt * 0.9 + i * 0.45) % 1; irar(g, (i ? 1 : -1) * 24, -8 - u * 42, 1.02); });
    F.boch.forEach((c, i) => { c.visible = bochecha > 0; c.scale.setScalar(Math.max(0.01, 0.86 + 0.2 * bochecha)); }); };
  /* braços e pernas */
  const br = [0, 1].map(() => ({ a: membro(tr, 0.27, 0.23, 0.82, mR), b: membro(tr, 0.225, 0.2, 0.62, mR), p: grp(tr) }));
  br.forEach((b, i) => { torus(0.17, 0.06, mE, { ...S, parent: b.p, rot: [Math.PI / 2, 0, 0], pos: [0, -0.2, 0] }); sph(0.23, pele, { ...S, parent: b.p, pos: [0, 0.04, 0], scl: [1, 1.12, 0.92] }); const pol = capsule(0.075, 0.13, pele, { ...S, parent: b.p, pos: [(i ? -1 : 1) * 0.2, 0.08, 0.07], rot: [0, 0, (i ? 1 : -1) * 0.6] }); });
  const pn = [0, 1].map(() => ({ a: membro(R, 0.32, 0.27, 0.86, mP), b: membro(R, 0.27, 0.24, 0.8, mP), p: grp(R) }));
  pn.forEach(b => { box(0.5, 0.3, 0.85, M(corSapato), { ...S, parent: b.p, pos: [0, 0, 0.16], r: 0.13 }); box(0.52, 0.09, 0.88, M('#d8d3cb'), { ...S, parent: b.p, pos: [0, -0.12, 0.16], r: 0.04 }); });
  U.maos = br.map(b => b.p);
  U.pose = (p = {}) => { const { maos = [[-1.0, 2.05, 0.25], [1.0, 2.05, 0.25]], pes = [[-0.4, 0.17, 0], [0.4, 0.17, 0]], tronco = [0, 0, 0], cabeca = [0, 0, 0], peRot = [0, 0, 0] } = p;
    tr.rotation.set(...tronco); pesc.rotation.set(...cabeca, 'YXZ');
    br.forEach((b, i) => { const s = i ? 1 : -1, A = V(s * 0.74, 1.45, 0), alvo = V(maos[i][0], maos[i][1] - 1.95, maos[i][2]); const [c, w] = dobrar(A, alvo, 0.82, 0.78, V(s * 0.9, -0.7, -0.5)); apontar(b.a, A, c); apontar(b.b, c, w); b.p.position.copy(w); b.p.quaternion.copy(b.b.quaternion); });
    pn.forEach((b, i) => { const s = i ? 1 : -1, A = V(s * 0.38, 1.95, 0), alvo = V(...pes[i]).add(V(0, 0.12, 0)); const [c, w] = dobrar(A, alvo, 0.86, 0.86, V(s * 0.12, 0.5, 1)); apontar(b.a, A, c); apontar(b.b, c, w); b.p.position.set(w.x, w.y - 0.12, w.z); b.p.rotation.set(...peRot); }); };
  U.pose(); U.exp(); return R;
}
export const ELENCO = { jules: () => personagem('jules', COR.lilas, COR.lilasEsc, COR.jeans), mae: () => personagem('mae', COR.verde, COR.verdeEsc, COR.calcaEsc), irmao: () => personagem('irmao', COR.azul, COR.azulEsc, COR.calcaEsc), pai: () => personagem('pai', COR.vermelho, COR.vermelhoEsc, COR.calcaPai, '#5a3a28'), amiga: () => personagem('amiga', COR.laranja, COR.laranjaEsc, COR.jeans) };

/* ---------- objetos ---------- */
export function celular(tex) { const g = new THREE.Group(); box(1, 2, 0.1, M('#15131a', { roughness: 0.3 }), { ...S, parent: g, r: 0.05 }); const m = new THREE.MeshBasicMaterial({ map: tex }); plane(0.9, 1.88, m, { parent: g, pos: [0, 0, 0.052], recv: false }); box(0.98, 1.98, 0.05, M('#f2a9bd', { roughness: 0.5 }), { ...S, parent: g, pos: [0, 0, -0.045], r: 0.024 }); for (const y of [0.78, 0.52]) sph(0.1, M('#2a2630', { roughness: 0.2 }), { ...S, parent: g, pos: [0.3, -y, -0.07], scl: [1, 1, 0.3] }); return g; }
function cereais(par, n, R, y, esc, sem) { setSeed(sem); const pos = []; const cores = ['#f4b3c6', '#a9d8ee', '#b9dfa4'];
  for (let i = 0; i < n * 14 && pos.length < n; i++) { const r = R * Math.sqrt(rnd()), a = rnd() * 6.283, x = Math.cos(a) * r, z = Math.sin(a) * r; if (pos.some(p => Math.hypot(p[0] - x, p[1] - z) < esc * 1.75)) continue; pos.push([x, z]); const k = pos.length % 3, rot = [rnd() * 0.9 - 0.45, rnd() * 3, rnd() * 0.9 - 0.45], o = { ...S, parent: par, pos: [x, y + rnd() * esc * 0.35, z] };
    if (k === 0) box(esc * 1.5, esc * 0.5, esc * 1.5, M(rnd() > 0.4 ? '#e09a48' : '#c47f35'), { ...o, rot, r: esc * 0.16 }); else if (k === 1) torus(esc * 0.6, esc * 0.27, M(rnd() > 0.4 ? '#f0cf66' : '#e2bd72'), { ...o, rot: [Math.PI / 2 + rot[0], rot[2], 0], seg: 26 }); else sph(esc * 0.72, M(cores[Math.floor(rnd() * 3)]), { ...o, seg: 20 }); } }
export function colher() { const g = new THREE.Group(), m = M('#cfd2d6', { roughness: 0.25, metalness: 0.35 }); capsule(0.045, 0.95, m, { ...S, parent: g, scl: [1, 1, 0.5] }); sph(0.17, m, { ...S, parent: g, pos: [0, -0.62, 0], scl: [0.85, 1.2, 0.35] }); return g; }
export function tigela(n = 80, esc = 0.062) { const g = new THREE.Group(); lathe([[0, 0], [0.32, 0], [0.36, 0.05], [0.6, 0.22], [0.8, 0.48], [0.84, 0.58], [0.79, 0.58], [0.72, 0.46], [0.4, 0.2], [0, 0.14]], M('#f6f3ee', { roughness: 0.35, side: THREE.DoubleSide }), { ...S, parent: g, seg: 64 }); cyl(0.735, 0.6, 0.2, M('#fbf8f0', { roughness: 0.3 }), { ...S, parent: g, seg: 48, pos: [0, 0.36, 0] }); const k0 = g.children.length; cereais(g, n, 0.64, 0.47, esc, 11); g.userData.cereais = g.children.slice(k0).map(o => [o, o.position.y]); const c = colher(); c.position.set(0.5, 0.75, 0.12); c.rotation.set(0.5, 0, -1.0); g.add(c); g.userData.colher = c; return g; }
export function frango() { const g = new THREE.Group(), m = M('#cf8128', { roughness: 0.32, clearcoat: 0.6, clearcoatRoughness: 0.3 }), m2 = M('#b96a1c', { roughness: 0.34, clearcoat: 0.5, clearcoatRoughness: 0.3 }), os = M('#f7efdf');
  sph(0.5, m, { ...S, parent: g, scl: [1.15, 0.82, 0.8], seg: 40 }); sph(0.36, m, { ...S, parent: g, scl: [1.3, 0.8, 0.7], pos: [0, 0.2, 0.1], seg: 36 });
  for (const s of [-1, 1]) { const c = grp(g, [s * 0.34, -0.12, 0.26], [1.0, 0, s * -0.6]); sph(0.22, m2, { ...S, parent: c, scl: [0.95, 1.25, 0.95] }); cyl(0.07, 0.12, 0.3, m2, { ...S, parent: c, pos: [0, 0.3, 0] }); capsule(0.05, 0.14, os, { ...S, parent: c, pos: [0, 0.48, 0] }); sph(0.075, os, { ...S, parent: c, pos: [-0.04, 0.58, 0] }); sph(0.075, os, { ...S, parent: c, pos: [0.04, 0.58, 0] }); const w = sph(0.17, m2, { ...S, parent: g, pos: [s * 0.55, 0.1, 0.05], scl: [0.6, 1.2, 0.9], rot: [0.4, 0, s * -0.3] }); }
  const mo = grp(g, [0, 0.33, 0.3]); sph(0.2, M('#f3dcb4', { roughness: 0.8 }), { ...S, parent: mo, scl: [1.25, 0.75, 0.7] }); sph(0.13, M('#f8e8c9', { roughness: 0.8 }), { ...S, parent: mo, pos: [0.13, 0.05, 0.03] }); mo.visible = false; g.userData.mordida = mo; return g; }
const texto = (w, h, f) => ctex(w, h, f);
export function bolsaTermica() { const g = new THREE.Group(), m = M('#f49bb4', { roughness: 0.5 }); box(0.86, 1.0, 0.24, m, { ...S, parent: g, r: 0.115 }); for (let i = -2; i <= 2; i++) box(0.035, 0.7, 0.03, M('#e27f9c'), { ...S, parent: g, pos: [i * 0.14, -0.02, 0.115], r: 0.012 }); cyl(0.13, 0.17, 0.2, m, { ...S, parent: g, pos: [0, 0.57, 0] }); cyl(0.17, 0.17, 0.13, M('#f7f3ee'), { ...S, parent: g, pos: [0, 0.7, 0] }); return g; }
export function balas() { const g = new THREE.Group(); box(0.72, 0.98, 0.16, M('#63b84a', { roughness: 0.38 }), { ...S, parent: g, r: 0.075 }); for (const s of [-1, 1]) box(0.74, 0.1, 0.05, M('#4c9a36'), { ...S, parent: g, pos: [0, s * 0.47, 0], r: 0.02 });
  const t = texto(360, 480, (x, w, h) => { x.fillStyle = '#63b84a'; x.fillRect(0, 0, w, h); x.fillStyle = '#fff36b'; x.beginPath(); x.ellipse(w / 2, 120, 165, 78, -0.08, 0, 7); x.fill(); x.fillStyle = '#2c6a20'; x.font = '56px "Archivo Black"'; x.textAlign = 'center'; x.fillText('AZEDA', w / 2, 140); const c = ['#ff6d7e', '#ffd23f', '#ff9a3d', '#7fe0e8', '#ffffff']; for (let i = 0; i < 9; i++) { const px = 70 + (i % 3) * 110, py = 255 + Math.floor(i / 3) * 80; x.fillStyle = c[i % 5]; x.beginPath(); x.arc(px, py, 27, 0, 7); x.arc(px - 19, py - 24, 11, 0, 7); x.arc(px + 19, py - 24, 11, 0, 7); x.fill(); } });
  plane(0.6, 0.8, new THREE.MeshStandardMaterial({ map: t, roughness: 0.4 }), { parent: g, pos: [0, 0, 0.083] }); return g; }
export function caneca() { const g = new THREE.Group(), m = M('#f2c86b', { roughness: 0.4 }); cyl(0.23, 0.2, 0.46, m, { ...S, parent: g }); cyl(0.19, 0.19, 0.02, M('#5b3621'), { ...S, parent: g, pos: [0, 0.226, 0] }); torus(0.14, 0.04, m, { ...S, parent: g, pos: [0.27, 0, 0] }); return g; }
export { S, cereais };

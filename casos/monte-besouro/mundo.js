/* Mundo: estrada, faixa, acostamento, mato, árvores, céu, carro, gosma e estúdio azul. Tudo em código. */
import * as THREE from 'three';
import { mergeGeometries, mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js';
import { clamp, lerp, suave, cai, semente, fbm, ruido, calombo, Malha, cor } from './util.js';

const TELHA = 11.5; // unidades do mundo por repetição da textura
function texturaAsfalto() {
  const N = 2048, r = semente(11), mk = () => { const c = document.createElement('canvas'); c.width = c.height = N; return c; };
  const ca = mk(), cb = mk(), a = ca.getContext('2d'), b = cb.getContext('2d', { willReadFrequently: true });
  a.fillStyle = '#5c5b57'; a.fillRect(0, 0, N, N); b.fillStyle = '#4a4a4a'; b.fillRect(0, 0, N, N);
  for (let i = 0; i < 60000; i++) { const x = r() * N, y = r() * N, s = 1 + r() * 3.5, g = 74 + r() * 56 | 0; a.fillStyle = `rgba(${g},${g - 2},${g - 6},.55)`; a.fillRect(x, y, s, s); const h = r() * 120 | 0; b.fillStyle = `rgba(${h},${h},${h},.5)`; b.fillRect(x, y, s, s); }
  const tons = ['#938f86', '#a39d90', '#827e77', '#aea796', '#988d7f', '#a98a78', '#918f8a', '#7a7670', '#b3ac9b', '#8c877d'];
  const pedra = (x, y, R) => {
    const n = 9, rot = r() * 6.28, ex = .8 + r() * .2, pts = []; for (let k = 0; k < n; k++) { const an = k / n * 6.283, rr = R * (.84 + r() * .26); const px = Math.cos(an) * rr, py = Math.sin(an) * rr * ex; pts.push([px * Math.cos(rot) - py * Math.sin(rot), px * Math.sin(rot) + py * Math.cos(rot)]); }
    const cr = tons[r() * tons.length | 0], al = .30 + r() * .45;
    for (const ox of [0, x < 40 ? N : x > N - 40 ? -N : 0]) for (const oy of [0, y < 40 ? N : y > N - 40 ? -N : 0]) {
      const forma = (c, k) => { c.beginPath(); for (let i = 0; i <= n; i++) { const p = pts[i % n], q = pts[(i + 1) % n], mx = (p[0] + q[0]) / 2 * k, my = (p[1] + q[1]) / 2 * k; i ? c.quadraticCurveTo(x + ox + p[0] * k, y + oy + p[1] * k, x + ox + mx, y + oy + my) : c.moveTo(x + ox + mx, y + oy + my); } c.closePath(); };
      a.globalAlpha = .0; a.fillStyle = '#36332f'; forma(a, 1.16); a.fill(); a.globalAlpha = al; a.fillStyle = cr; forma(a, 1); a.fill(); a.globalAlpha = 1;
      const g = b.createRadialGradient(x + ox, y + oy, 0, x + ox, y + oy, R * 1.1); g.addColorStop(0, '#f0f0f0'); g.addColorStop(.6, '#cfcfcf'); g.addColorStop(1, '#6a6a6a'); b.fillStyle = g; forma(b, 1); b.fill();
      if (ox === 0 && oy === 0 && !(x < 40 || x > N - 40) && !(y < 40 || y > N - 40)) break;
    }
  };
  for (let i = 0; i < 11000; i++) pedra(r() * N, r() * N, 3 + r() * 5);
  for (let i = 0; i < 3600; i++) pedra(r() * N, r() * N, 8 + Math.pow(r(), 1.7) * 14);
  // relevo -> mapa de normais (altura borrada: pedrinha arredondada, sem risco na borda)
  const normais = (borrao, F) => {
    const ch = mk(), h = ch.getContext('2d', { willReadFrequently: true }); h.filter = `blur(${borrao}px)`; for (const x of [-N, 0, N]) for (const y of [-N, 0, N]) h.drawImage(cb, x, y);
    const px = h.getImageData(0, 0, N, N).data, src = new Float32Array(N * N); for (let k = 0; k < src.length; k++) src[k] = px[k * 4] / 255;
    const cn = mk(), n = cn.getContext('2d'), im = n.createImageData(N, N), d = im.data, M = N - 1;
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
      const g = (i, j) => src[((y + j) & M) * N + ((x + i) & M)], dx = (g(-2, 0) - g(2, 0)) * F, dy = (g(0, -2) - g(0, 2)) * F, l = 1 / Math.sqrt(dx * dx + dy * dy + 1), k = (y * N + x) * 4;
      d[k] = (dx * l * .5 + .5) * 255; d[k + 1] = (-dy * l * .5 + .5) * 255; d[k + 2] = (l * .5 + .5) * 255; d[k + 3] = 255; }
    n.putImageData(im, 0, 0); return { cn, d };
  };
  const nA = normais(2.4, 2.3), nT = normais(8, 7);
  // relevo também na cor (luz vindo de cima e da direita), para a pedrinha aparecer mesmo em plano rasante
  const relevo = (c2, d, f) => { const o = c2.getImageData(0, 0, N, N), q = o.data; for (let k = 0; k < q.length; k += 4) { const s = 1 + f * ((d[k] - 127.5) * .55 + (d[k + 1] - 127.5) * .85) / 127.5; q[k] *= s; q[k + 1] *= s; q[k + 2] *= s; } c2.putImageData(o, 0, 0); }; relevo(a, nA.d, .25);
  // tinta da faixa: mesma pedra, coberta de creme
  const ct = mk(), t = ct.getContext('2d'); t.fillStyle = '#dad5c6'; t.fillRect(0, 0, N, N); t.globalAlpha = .24; t.drawImage(ca, 0, 0); t.globalAlpha = 1;
  for (let i = 0; i < 260; i++) { const x = r() * N, y = r() * N, R = 8 + r() * 13; t.fillStyle = tons[r() * tons.length | 0]; t.globalAlpha = .55; t.beginPath(); t.ellipse(x, y, R, R * .75, r() * 3, 0, 7); t.fill(); }
  relevo(t, nT.d, .24);
  const cs = mk(), sx = cs.getContext('2d'); sx.fillStyle = '#a3967a'; sx.fillRect(0, 0, N, N); sx.globalAlpha = .42; sx.drawImage(ca, 0, 0); sx.globalAlpha = 1; for (let i = 0; i < 1500; i++) { const x = r() * N, y = r() * N, R = 5 + Math.pow(r(), 2) * 17; sx.fillStyle = ['#c2b79c', '#b9ab8c', '#b58f76', '#8f8671', '#cfc6ae'][r() * 5 | 0]; sx.globalAlpha = .35 + r() * .4; sx.beginPath(); sx.ellipse(x, y, R, R * (.6 + r() * .35), r() * 3, 0, 7); sx.fill(); } sx.globalAlpha = 1; relevo(sx, nT.d, .30);
  const T = (c, srgb) => { const x = new THREE.CanvasTexture(c); x.wrapS = x.wrapT = THREE.RepeatWrapping; x.anisotropy = 16; if (srgb) x.colorSpace = THREE.SRGBColorSpace; return x; };
  return { cor: T(ca, 1), normal: T(nA.cn), tinta: T(ct, 1), normalTinta: T(nT.cn), areia: T(cs, 1) };
}

function chaoPlano(w, d, x, z, y, map, normal, nx = 1, borda = 0) {
  const g = new THREE.PlaneGeometry(w, d, Math.max(1, nx), borda ? 6 : 1).rotateX(-Math.PI / 2), p = g.attributes.position, uv = g.attributes.uv;
  for (let i = 0; i < p.count; i++) { const wx = p.getX(i) + x; if (borda && Math.abs(Math.abs(p.getZ(i)) - d / 2) < .01) p.setZ(i, p.getZ(i) + (ruido(wx * 9, p.getZ(i)) - .5) * borda); uv.setXY(i, wx / TELHA, -(p.getZ(i) + z) / TELHA); }
  const m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ map, normalMap: normal, normalScale: new THREE.Vector2(1, 1), roughness: .93, envMapIntensity: .45 })); m.material.color.setRGB(1.02, 1.07, 1.10); m.position.set(x, y, z); m.receiveShadow = true; return m;
}

function ceu() {
  const c = document.createElement('canvas'); c.width = 2048; c.height = 1024; const x = c.getContext('2d'); const g = x.createLinearGradient(0, 0, 0, 1024);
  g.addColorStop(0, '#3a78c4'); g.addColorStop(.30, '#5593d6'); g.addColorStop(.47, '#8dbfee'); g.addColorStop(.52, '#d8ebf8'); g.addColorStop(1, '#d8ebf8'); x.fillStyle = g; x.fillRect(0, 0, 2048, 1024);
  const r = semente(5); for (let k = 0; k < 96; k++) { const cx = r() * 2048, cy = k < 46 ? 120 + r() * 380 : 330 + r() * 150, w = 40 + r() * 130, fio = r() < .45; for (let i = 0; i < 46; i++) { const px = cx + (r() - .5) * w * 2.2, py = cy + (r() - .5) * w * (fio ? .12 : .5) + (fio ? (px - cx) * .12 : 0), R = (fio ? 6 : 14) + r() * (fio ? 10 : 24); for (const vx of [px, px - 2048, px + 2048]) { if (vx < -R || vx > 2048 + R) continue; const q = x.createRadialGradient(vx, py, 0, vx, py, R); q.addColorStop(0, 'rgba(255,255,255,.28)'); q.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = q; x.fillRect(vx - R, py - R, 2 * R, 2 * R); } } }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; const m = new THREE.Mesh(new THREE.SphereGeometry(1100, 48, 32), new THREE.MeshBasicMaterial({ map: t, side: THREE.BackSide, depthWrite: false, fog: false })); m.renderOrder = -10; return m;
}

function tronco(r, h, base, seed) { // tronco com pé alargado e casca em sulcos verticais
  const nu = 72, nv = 16, g = new THREE.CylinderGeometry(1, 1, 1, nu, nv, true), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) { const y = p.getY(i) + .5, a = Math.atan2(p.getZ(i), p.getX(i)); const pe = Math.exp(-y * h / (r * 1.6)); const R = r * (1 - .30 * y) * (1 + pe * base * (1 + .35 * Math.sin(a * 5 + seed))) * (1 + .035 * Math.sin(a * 22 + Math.sin(y * 9 + seed) * .8) + .05 * (fbm(a * 3 + seed, y * 6) - .5)); p.setXYZ(i, Math.cos(a) * R, y * h, Math.sin(a) * R); }
  g.computeVertexNormals(); return g;
}
const pintar = (g, f) => { const p = g.attributes.position, c = new Float32Array(p.count * 3), k = cor('#000'); for (let i = 0; i < p.count; i++) { f(k, p.getX(i), p.getY(i), p.getZ(i)); c.set([k.r, k.g, k.b], i * 3); } g.setAttribute('color', new THREE.BufferAttribute(c, 3)); return g; };
const VC1 = cor('#477a33'), VC2 = cor('#224a1c'), VC3 = cor('#5f8f3f');
const disco = (x, y, z, R, h, det = 3) => { const g = new THREE.IcosahedronGeometry(1, det); g.deleteAttribute('uv'); { const p = g.attributes.position, n = g.attributes.normal; for (let i = 0; i < p.count; i++) { const X = p.getX(i), Y = p.getY(i), Z = p.getZ(i), l = Math.hypot(X / R, Y / h, Z / R); n.setXYZ(i, X / R / l, Y / h / l, Z / R / l); } } g.scale(R, h, R); g.translate(x, y, z); return pintar(g, (k, X, Y) => { const v = (Y - y) / h; k.lerpColors(VC2, VC1, suave(-.55, .55, v)); k.lerp(VC3, .55 * suave(.35, 1, v)); }); };
function copa(seed) { // copa lisa: discos arredondados empilhados
  const r = semente(Math.round(seed * 100) + 7), gs = [disco(0, 0, 0, .74, .30)]; for (let i = 0; i < 5; i++) { const a = i / 5 * 6.283 + r() * .8, d = .42 + r() * .18; gs.push(disco(Math.cos(a) * d, -.08 + r() * .30, Math.sin(a) * d, .40 + r() * .14, .20 + r() * .06)); } gs.push(disco(.06, .34, -.05, .50, .24)); return mergeGeometries(gs.map(g => g.index ? g.toNonIndexed() : g));
}
const troncoCor = (g, h) => pintar(g, (k, x, y, z) => { const a = Math.atan2(z, x); k.set(h).multiplyScalar(.62 + .55 * (.5 + .5 * Math.sin(a * 9 + Math.sin(y * .7) * .6)) * (.8 + .3 * ruido(a * 5, y * .8))); });
const solto = (g) => { const q = g.index ? g.toNonIndexed() : g; if (q.attributes.uv) q.deleteAttribute('uv'); return q; };
function arvore(seed, pinho) { // árvore inteira numa peça só (altura 1 = 14 unidades)
  const r = semente(seed * 31 + 5), gs = []; const tr = solto(tronco(pinho ? .30 : .42, pinho ? 5 : 9, .55, seed)); gs.push(troncoCor(tr, pinho ? '#4f3a2c' : '#6a6258'));
  if (pinho) for (let n = 0; n < 8; n++) { const y = 3.2 + n * 1.35, R = 2.5 * (1 - n / 8.6), q = Math.max(3, 8 - n); for (let i = 0; i < q; i++) { const a = i / q * 6.283 + n * .7; gs.push(solto(disco(Math.cos(a) * R * .62, y + r() * .2, Math.sin(a) * R * .62, R * .50 + .12, .62, 2))); } }
  else { for (let i = 0; i < 7; i++) { const a = i / 7 * 6.283 + r(), d = 1.2 + r() * 1.3; gs.push(solto(disco(Math.cos(a) * d, 6.4 + r() * 2.4, Math.sin(a) * d, 1.6 + r() * .9, .85 + r() * .40, 2))); } gs.push(solto(disco(0, 9.6, 0, 2.3, 1.2, 2))); }
  const g = mergeGeometries(gs); return g;
}
function folha(l, w, curva) { // lâmina curvada
  const n = 8, pos = [], idx = []; for (let i = 0; i <= n; i++) { const k = i / n, x = l * Math.sin(k * curva) / curva, y = l * (1 - Math.cos(k * curva)) / curva, ww = w * Math.sin(Math.PI * Math.pow(1 - k, .8) * .98 + .02) * .5 + .002; pos.push(y, x, -ww, y, x, ww); if (i < n) { const a = i * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); return g;
}

export const ESTRADA = { fundo: -24 };
export function criarMundo() {
  const g = new THREE.Group(), r = semente(23), tex = texturaAsfalto(), M4 = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler(), P = new THREE.Vector3(), S = new THREE.Vector3();
  const zf = ESTRADA.fundo;
  g.add(ceu());
  g.add(chaoPlano(2000, 74, 0, zf + 35, 0, tex.cor, tex.normal)); { const v = new THREE.Mesh(new THREE.PlaneGeometry(2400, 1200).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ color: '#b9c8c9', roughness: 1 })); v.position.y = -.35; g.add(v); }
  g.add(chaoPlano(2000, 1.75, 0, 2.75, .004, tex.tinta, tex.normalTinta, 6000, .10)); g.children.at(-1).material.normalScale.set(1, 1); // faixa da borda
  const am = new THREE.Mesh(new THREE.PlaneGeometry(2000, .26).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ color: '#e3c65a', roughness: .9 })); am.position.set(0, .006, zf + 2.4); g.add(am);
  // remendos escuros no asfalto
  for (let i = 0; i < 16; i++) { const m = new THREE.Mesh(new THREE.CircleGeometry(1, 40).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ color: '#2e2c2a', transparent: true, opacity: .09, roughness: 1, depthWrite: false })); m.position.set(-34 + i * 4.8 + r() * 3, .005 + i * .0002, -5 - r() * 16); m.scale.set(2 + r() * 4, 1, .4 + r() * .8); m.receiveShadow = true; g.add(m); }
  // acostamento e terra
  const areia = new THREE.Mesh(new THREE.PlaneGeometry(260, 80, 400, 30).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ color: '#7c7763', roughness: 1 })); { const p = areia.geometry.attributes.position; for (let i = 0; i < p.count; i++) p.setY(i, .10 + .25 * (fbm(p.getX(i) * .4, p.getZ(i) * .4) - .5) + (p.getZ(i) > 39 ? -.12 : 0)); areia.geometry.computeVertexNormals(); } areia.position.set(0, .02, zf - 39.75); areia.receiveShadow = true; g.add(areia);
  const terra = new THREE.Mesh(new THREE.PlaneGeometry(260, 90).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ color: '#51662f', roughness: 1 })); terra.position.set(0, .24, zf - 47.2); terra.receiveShadow = true; g.add(terra);
  const lado = areia.clone(); lado.position.set(0, -.12, 72); g.add(lado);
  // mato: tufos, samambaias e capim
  const mv = (h) => new THREE.MeshStandardMaterial({ color: h, roughness: .6, side: THREE.DoubleSide });
  const inst = (geo, mat, n, f, sombra = false) => { const m = new THREE.InstancedMesh(geo, mat, n); for (let i = 0; i < n; i++) { f(i); M4.compose(P, Q.setFromEuler(E), S); m.setMatrixAt(i, M4); if (f.cor) m.setColorAt(i, f.cor); } m.castShadow = sombra; m.receiveShadow = true; m.frustumCulled = false; g.add(m); return m; };
  const faixaX = () => -62 + r() * 170; const kk = cor('#fff');
  let f = () => { P.set(faixaX(), .05, zf - .55 - Math.pow(r(), 1.5) * 9); E.set((r() - .5) * .5, r() * 6.28, (r() - .5) * .5); const s = .45 + r() * .7; S.set(s, s, s); kk.setHSL(  .27 + r() * .05, .56, .055 + r() * .065); }; f.cor = kk; inst(folha(.8, .07, .8), mv('#ffffff'), 5200, f);
  let cx = 0, cz = 0, ce = 1; f = (i) => { if (i % 18 === 0) { cx = faixaX(); cz = zf - 1.0 - r() * 5.5; ce = .8 + r() * 1.0; } P.set(cx + (r() - .5) * .2, .05, cz); E.set(0, r() * 6.28, -.15 - r() * .75); const s = ce * (.8 + r() * .5); S.set(s, s, s); kk.setHSL(.27 + r() * .04, .60, .05 + r() * .065); }; f.cor = kk; inst(folha(1.9, .20, 1.45), mv('#ffffff'), 18 * 130, f);
  // troncos
  const casca = (h) => new THREE.MeshStandardMaterial({ color: h, roughness: .95 });
  const troncos = [[casca('#46352a'), 24], [casca('#523c2e'), 30], [casca('#6f665b'), 50]], copas = [];
  const mArv = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .8, envMapIntensity: .45 });
  const plantar = (pinho, n, lugar) => { for (let v = 0; v < 2; v++) { const q = Math.ceil(n / 2), m = new THREE.InstancedMesh(arvore(v + (pinho ? 3 : 9), pinho), mArv, q); for (let i = 0; i < q; i++) { const [x, z, k] = lugar(i * 2 + v); P.set(x, -.2, z); E.set(0, r() * 6.28, 0); S.set(k, k * (.9 + r() * .3), k); M4.compose(P, Q.setFromEuler(E), S); m.setMatrixAt(i, M4); const l = .8 + r() * .35; m.setColorAt(i, cor('#fff').setRGB(l, l, l)); } m.frustumCulled = false; g.add(m); } };
  /* mata dos dois lados: densa perto, em fila até o horizonte. O lado de lá fica num grupo próprio: some quando a câmera está dentro dele */
  const longe = new THREE.Group(); { const add0 = g.add.bind(g); g.add = (o) => longe.add(o); g.volta = () => { g.add = add0; g.add(longe); }; }
  plantar(false, 118, (i) => { const x = -78 + (i / 118) * 200 + (r() - .5) * 5, z = (i % 2 ? zf - 9 - r() * 34 : zf - 6 - r() * 10); return [x, Math.abs(x - 24) < 13 ? zf - 34 - r() * 30 : z, 1.0 + r() * .7]; }); plantar(true, 9, (i) => [8 + (i / 9) * 30 + (r() - .5) * 4, zf - 22 - r() * 16, 1.2 + r() * .6]);
  g.volta(); plantar(false, 150, (i) => [-90 + (i / 150) * 220 + (r() - .5) * 5, 27 + r() * 34, 1.05 + r() * .7]); plantar(true, 50, (i) => [-90 + (i / 50) * 220 + (r() - .5) * 6, 30 + r() * 24, 1.1 + r() * .7]);
  plantar(false, 260, (i) => { const s = i % 2 ? 1 : -1, d = 80 + Math.pow(i / 260, 1.3) * 520; return [(i % 4 < 2 ? 1 : -1) * d + (r() - .5) * 8, s > 0 ? 24 + r() * 26 : zf - 7 - r() * 26, 1.3 + r() * .9]; }); plantar(true, 80, (i) => { const s = i % 2 ? 1 : -1, d = 84 + (i / 80) * 260; return [(i % 4 < 2 ? 1 : -1) * d, s > 0 ? 26 + r() * 20 : zf - 9 - r() * 20, 1.3 + r() * .8]; });
  /* troncos grossos na beirada, que passam grandes no fundo */
  g.add = (o) => longe.add(o); for (let i = 0; i < 17; i++) { const x = -72 + i * 11.4 + (r() - .5) * 5, R = 1.0 + r() * 1.0, h = 25 + r() * 4; if (Math.abs(x - 23) < 7) continue; const m = new THREE.Mesh(tronco(R, h, .85, r() * 9), i % 4 === 1 ? troncos[1][0] : troncos[0][0]); m.position.set(x, -.1, zf - 4.6 - r() * 3.4); m.receiveShadow = true; g.add(m); for (let k = 0; k < 2; k++) copas.push([x + (r() - .5) * 6, 11 + k * 6 + r() * 2, zf - 6 - r() * 5, 5 + r() * 2, 4.4 + r() * 1.5]); copas.push([x, h, zf - 6.5, 5.5, 5]); } g.add = Object.getPrototypeOf(g).add.bind(g);
  const mc = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .75, envMapIntensity: .5 });
  /* beira de cá: areia com pedrinhas sempre; mato e árvores deste lado só quando a câmera olha para cá (senão tapariam a lente) */
  g.add(chaoPlano(2000, 40, 0, 27.0, .006, tex.areia, tex.normalTinta, 3000, .28)); g.add(chaoPlano(2000, 5, 0, zf - 2.2, .12, tex.areia, tex.normalTinta, 3000, .3)); const pds = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 2), new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: .85 }), 420); { const p = pds.geometry.attributes.position; for (let i = 0; i < p.count; i++) { const n = .82 + .4 * fbm(p.getX(i) * 1.7 + 5, p.getZ(i) * 1.7 + p.getY(i) + 9); p.setXYZ(i, p.getX(i) * n, p.getY(i) * n, p.getZ(i) * n); } pds.geometry.computeVertexNormals(); }
  for (let i = 0; i < 420; i++) { const s = .04 + Math.pow(r(), 3) * .20; P.set((r() - .5) * 60, .01 + s * .2, 8.5 + r() * 11); if (Math.abs(P.x) < 2.2) P.x += 3 * Math.sign(P.x || 1); E.set(r() * 3, r() * 6, 0); S.set(s, s * .6, s * .8); M4.compose(P, Q.setFromEuler(E), S); pds.setMatrixAt(i, M4); pds.setColorAt(i, cor(['#a99f87', '#8d8674', '#b59a83', '#77715f', '#c1b8a2'][r() * 5 | 0])); } pds.castShadow = pds.receiveShadow = true; g.add(pds);
  const perto = new THREE.Group();  const copas2 = []; { const add0 = g.add.bind(g); g.add = (o) => perto.add(o);
    f = () => { P.set(-60 + r() * 170, .0, 19.5 + Math.pow(r(), 1.4) * 14); E.set((r() - .5) * .5, r() * 6.28, (r() - .5) * .5); const s = .7 + r() * 1.0; S.set(s, s, s); kk.setHSL(.27 + r() * .05, .58, .07 + r() * .08); }; f.cor = kk; inst(folha(1.1, .09, .8), mv('#ffffff'), 6500, f);
    f = (i) => { if (i % 18 === 0) { cx = -60 + r() * 170; cz = 19.5 + r() * 9; ce = .8 + r() * 1.0; } P.set(cx + (r() - .5) * .2, .0, cz); E.set(0, r() * 6.28, -.15 - r() * .75); const s = ce * (.8 + r() * .5); S.set(s, s, s); kk.setHSL(.27 + r() * .04, .60, .06 + r() * .07); }; f.cor = kk; inst(folha(1.9, .20, 1.45), mv('#ffffff'), 18 * 60, f);
    for (let i = 0; i < 20; i++) { const x = -70 + i * 9.5 + (r() - .5) * 5, z = 25 + r() * 5, R = .9 + r() * 1.0; const m = new THREE.Mesh(tronco(R, 32, .8, r() * 9), troncos[i % 3][0]); m.position.set(x, -.1, z); perto.add(m); for (let k = 0; k < 3; k++) copas2.push([x + (r() - .5) * 6, 17 + k * 5 + r() * 3, z + 1 + r() * 4, 5 + r() * 2, 4.4 + r()]); copas2.push([x, 31.5, z, 5.5, 5]); }
    f = (i) => { const c = copas2[i]; P.set(c[0], c[1], c[2]); E.set(0, r() * 6.28, 0); S.set(c[3], c[4], c[3]); const l = .8 + r() * .4; kk.setRGB(l, l, l * .95); }; f.cor = kk; inst(copa(1.3), mc, copas2.length, f, false); g.add = add0; } g.add(perto);
  for (let v = 0; v < 4; v++) { const meus = copas.filter((_, i) => i % 4 === v); f = (i) => { const c = meus[i]; P.set(c[0], c[1], c[2]); E.set(0, r() * 6.28, (r() - .5) * .15); S.set(c[3], c[4], c[3]); const l = .75 + r() * .45; kk.setRGB(l, l, l * .95); }; f.cor = kk; inst(copa(v * 2.7), mc, meus.length, f, false); }
  // sombra da mata: uma massa só, com borda em forma de copa e furos de sol, atrás dos bichos; e outra do lado de cá, longe deles
  const sombraMata = (z0, z1, viva, op = .56) => { const W = 2048, H = 160, c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d'), im = x.createImageData(W, H); for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) { const wx = i / W * 220, k = j / (H - 1), wz = k * Math.abs(z1 - z0); const borda = 1.6 + 3.0 * fbm(wx * .16 + viva, 3) + 1.1 * Math.abs(Math.sin(wx * .9 + 2 * fbm(wx * .3, viva))), d = wz - borda, furo = suave(.55, .68, fbm(wx * .55 + 9, wz * .75 + viva)); const a = suave(-.25, .45, d) * (1 - .85 * furo) * suave(0, .04, Math.min(i, W - 1 - i) / W); im.data[(j * W + i) * 4 + 3] = 255 * a; } x.putImageData(im, 0, 0); const t = new THREE.CanvasTexture(c); t.anisotropy = 8; const ge = new THREE.PlaneGeometry(220, Math.abs(z1 - z0)).rotateX(-Math.PI / 2); if (z1 < z0) ge.rotateY(Math.PI); const m = new THREE.Mesh(ge, new THREE.MeshBasicMaterial({ color: '#0a0f18', map: t, transparent: true, opacity: op, depthWrite: false })); m.position.set(0, .014, (z0 + z1) / 2); m.renderOrder = 1; g.add(m); };
  sombraMata(-9, -24, 4, .30); sombraMata(7.4, 19, 21);
  // pinheiros pequenos ao longe
  return { g, tex, perto, longe, pedras: pds };
}

/* ---- arbustos redondos do alto, só na queda ---- */
export function criarMoitas() {
  const g = new THREE.Group(), r = semente(77), mat = new THREE.MeshStandardMaterial({ vertexColors: true, color: '#d9e8c4', roughness: .7, envMapIntensity: .6 }), geos = [copa(3.1), copa(5.7), copa(8.3)]; let gi = 0;
  const lugares = [[4.2, 19.4, -5.5, 3.0], [-.4, 18.0, -6.5, 2.7], [7.4, 17.6, -6, 3.2], [-4.6, 17.9, -7, 2.8], [2.6, 17.4, -5.2, 2.6], [-1.6, 15.7, -6.2, 2.4], [5.2, 15.2, -6.4, 2.8], [-6.5, 14.8, -8, 2.8]];
  for (const [x, y, z, s] of lugares) { const m = new THREE.Mesh(geos[gi++ % 3], mat); m.position.set(x, y, z); m.scale.set(s * 1.7, s * 1.9, s * 1.5); m.rotation.y = r() * 6; m.castShadow = m.receiveShadow = true; g.add(m); }
  g.position.y = 10.5; return g;
}

/* sombra de contato: mancha escura que some nas bordas */
let texSombra; export function sombraMole(op = .7) { if (!texSombra) { const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d'), g = x.createRadialGradient(64, 64, 0, 64, 64, 64); g.addColorStop(0, 'rgba(0,0,0,1)'); g.addColorStop(.35, 'rgba(0,0,0,.80)'); g.addColorStop(.7, 'rgba(0,0,0,.25)'); g.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g; x.fillRect(0, 0, 128, 128); texSombra = new THREE.CanvasTexture(c); } const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: '#0b0a08', map: texSombra, transparent: true, opacity: op, depthWrite: false })); m.renderOrder = 1; return m; }

/* ---- carvalho velho: tronco reto, sulcos verticais fundos, placas quebradas em degrau, líquen em faixas ----
   A frente (lado -z) é um quarto de círculo de raio RAIZ que sai do chão e vira parede: é por ali que o bicho sobe sem corte. */
export const ROBLE = { R: 7.2, RAIZ: 2.6 };
export function criarCarvalho(X, Z) { // X, Z = onde o quarto de círculo encosta no chão
  const nu = 1900, nv = 300, H = 26, m = new Malha([{ nu, nv, inv: true }]), g = new THREE.Group(), k = cor('#000'), S0 = cor('#120d06'), P1 = cor('#6c5d4c'), P2 = cor('#b3a38e'), LQ = cor('#b3c2ae'), MU = cor('#47562a'), h1 = (i) => { const s = Math.sin(i * 127.1 + 3.7) * 43758.5453; return s - Math.floor(s); }, zc = Z + ROBLE.RAIZ + ROBLE.R;
  for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) {
    const a = i / (nu - 1) * 6.2832, y = Math.pow(j / (nv - 1), 1.15) * H, ci = Math.cos(a), si = Math.sin(a), per = 46, borda = clamp(Math.min(i, nu - 1 - i) / 20); const s0 = a / 6.2832 * per, s = s0 + borda * 1.5 * (ruido(s0 * .45 + 7, y * .10) - .5) + (.16 * Math.sin(y * .55 + 2 * Math.sin(a * 3)) + .30 * (fbm(ci * 5 + 9, y * .5 + si * 4) - .5)) * borda;
    const c = Math.floor(s), fx = s - c, ch = ((c % per) + per) % per, yy = y / (1.6 + 2.2 * h1(ch)) + h1(ch + 40) * 7, cy = Math.floor(yy), fy = yy - cy, lx = Math.min(fx, 1 - fx), hh = h1(ch * 13 + cy * 7), fio0 = ruido(s * 7, y * .55 + ch * 5);
    const larg = .05 + .13 * h1(ch + 9) + .12 * (ruido(s * 3, y * 1.4) - .5), sulco = suave(Math.max(.01, larg * .5), Math.max(.03, larg * 1.2), lx), corte = suave(.0, .05, fy + .10 * (fio0 - .5) + .06 * fx) * (1 - .35 * suave(.80, 1, fy)), fio = .6 * fio0 + .4 * ruido(s * 19, y * 2.2 + ch), rel = sulco * (.45 + .55 * hh) * (.25 + .75 * corte) + .60 * (fio - .5) * sulco;
    const q = y < ROBLE.RAIZ ? ROBLE.RAIZ - Math.sqrt(Math.max(0, ROBLE.RAIZ ** 2 - (ROBLE.RAIZ - y) ** 2)) : 0, frente = suave(-.35, -.93, si), raiz = lerp(.35 + .45 * Math.max(0, Math.sin(a * 5 + 1)), 1, frente), R = ROBLE.R + q * raiz - .26 + .26 * rel;
    k.copy(S0).lerp(P1, suave(.10, .50, rel)).lerp(P2, suave(.45, .95, rel) * (.35 + .65 * fio)); const lq = suave(.60, .68, fbm(ch * .37 + 3, y * .16 + h1(ch) * 2)) * sulco; k.lerp(LQ, .72 * lq); k.lerp(MU, .7 * suave(.52, .66, fbm(si * 4 + 3, y * .5 + 7)) * Math.exp(-y / 1.2) * (1 - frente)); const faixa = .30 + .85 * suave(.40, .50, fbm(ci * 3.1 + 5, 1.3 + y * .02)); k.multiplyScalar(faixa * (.55 + .85 * fio));
    m.p(0, i, j, X + ci * R, y - .03, zc + si * R, k.r, k.g, k.b);
  }
  m.pronto(); const t = new THREE.Mesh(m.geo, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .92, envMapIntensity: .5, side: THREE.DoubleSide })); t.castShadow = false; t.receiveShadow = true; t.frustumCulled = false; g.add(t);
  const mc = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .75, envMapIntensity: .5 }), r = semente(5); for (let i = 0; i < 12; i++) { const c = new THREE.Mesh(copa(4 + i % 3), mc); c.position.set(X + (r() - .5) * 15, 24 + r() * 6, zc + (r() - .5) * 10); c.scale.set(6, 4.6, 6); g.add(c); }
  return g;
}

/* ---- ovo que cai e quebra: t = tempo desde a batida (negativo = caindo) ---- */
export function criarOvo() {
  const g = new THREE.Group(), casca = new THREE.MeshPhysicalMaterial({ color: '#dfeef0', roughness: .42, clearcoat: .35, side: THREE.DoubleSide }), dentro = new THREE.MeshStandardMaterial({ color: '#f7f3e6', roughness: .7, side: THREE.DoubleSide });
  const meia = (s) => { const nu = 72, nv = 22, mk = (k) => { const m = new Malha([{ nu, nv, inv: s < 0 }]); for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) { const a = i / (nu - 1) * 6.2832, zig = .085 * (Math.abs(((i * 11 / (nu - 1)) % 1) - .5) * 4 - 1) * (1 + .5 * Math.sin(i * 1.7)), v = lerp(zig, s * Math.PI / 2, j / (nv - 1)), rr = .50 * Math.cos(v) * k, y = Math.sin(v) * (s > 0 ? .70 : .56) * k; const pint = suave(.70, .78, fbm(a * 5 + 3 * s, v * 5 + 9)); m.p(0, i, j, Math.cos(a) * rr, y, Math.sin(a) * rr, 1 - .55 * pint, 1 - .65 * pint, 1 - .72 * pint); } m.pronto(); return m.geo; }; const h = new THREE.Group(); const c1 = casca.clone(); c1.vertexColors = true; const a = new THREE.Mesh(mk(1), c1), b = new THREE.Mesh(mk(.95), dentro); a.castShadow = a.receiveShadow = b.receiveShadow = true; h.add(a, b); g.add(h); return h; };
  const cima = meia(1), baixo = meia(-1), clara = new THREE.Mesh(new THREE.SphereGeometry(1, 48, 16), new THREE.MeshPhysicalMaterial({ color: '#f4f6ee', transparent: true, opacity: .72, roughness: .08, clearcoat: 1 })), gema = new THREE.Mesh(new THREE.SphereGeometry(1, 40, 28), new THREE.MeshPhysicalMaterial({ color: '#f2a50c', roughness: .16, clearcoat: 1 })); { const p = clara.geometry.attributes.position; for (let i = 0; i < p.count; i++) { const a = Math.atan2(p.getZ(i), p.getX(i)), n = 1 + .16 * Math.sin(a * 3 + 1) + .09 * Math.sin(a * 5 + 2) + .05 * Math.sin(a * 9); p.setX(i, p.getX(i) * n); p.setZ(i, p.getZ(i) * n); } clara.geometry.computeVertexNormals(); } gema.castShadow = clara.receiveShadow = true; g.add(clara, gema);
  const r = semente(3), cacos = Array.from({ length: 9 }, (_, i) => { const m = new THREE.Mesh(new THREE.SphereGeometry(.5, 6, 4, r() * 6, .25 + r() * .3, 1.2, .22 + r() * .25), casca); m.geometry.center(); m.castShadow = true; g.add(m); return { m, a: r() * 6.283, d: .7 + r() * 1.0, h: .3 + r() * .7, w: 4 + r() * 8 }; });
  return { g, pose(t, x, z) {
    g.position.set(x, 0, z); g.rotation.y = Math.PI / 2; const q = t < 0, alt = q ? -t * 15 - 0 * t * t : 0; const ab = suave(0, .10, t), fim = suave(.05, .42, t);
    cima.position.set(-.50 * fim, .56 + alt + .30 * Math.sin(Math.min(1, Math.max(0, t) / .42) * 3.14) - .20 * fim, .10 * fim); cima.rotation.set(0, .4, q ? t * .8 : 1.85 * fim); if (q) { baixo.position.copy(cima.position); baixo.rotation.copy(cima.rotation); } else { baixo.position.set(.24 * fim, .56 - .10 * fim, -.05 * fim); baixo.rotation.set(-.55 * fim, .4, -.40 * fim + .05 * Math.sin(t * 16) * Math.exp(-t * 5)); }
    clara.visible = gema.visible = !q; clara.scale.set(1.12 * suave(0, .34, t) + .01, .035, .95 * suave(0, .34, t) + .01); clara.position.set(.10, .02, .22); const tr = 1 + .16 * Math.sin(t * 34) * Math.exp(-t * 6); gema.scale.set(.30 / Math.sqrt(tr), .21 * tr * lerp(1.5, 1, ab), .30 / Math.sqrt(tr)); gema.position.set(.10, .03 + .20 * tr * lerp(1.6, .82, ab), .26 * ab);
    for (const c of cacos) { c.m.visible = !q; const k = Math.min(1, Math.max(0, t) / (.22 + c.h * .3)); c.m.position.set(Math.cos(c.a) * c.d * k, .04 + c.h * 4 * k * (1 - k), Math.sin(c.a) * c.d * k); c.m.rotation.set(c.w * k, c.a, c.w * .5 * k); } } };
}

/* ---- bolota do carvalho ---- */
export function criarBolota() {
  const g = new THREE.Group(), pts = [[0, -.34], [.04, -.31], [.13, -.24], [.20, -.10], [.215, .04], [.20, .16], [0, .17]].map(p => new THREE.Vector2(...p)), sp = new THREE.SplineCurve(pts).getPoints(30); const a = new THREE.Mesh(new THREE.LatheGeometry(sp, 36), new THREE.MeshPhysicalMaterial({ color: '#8a5a1c', roughness: .35, clearcoat: .8, side: THREE.DoubleSide }));
  const cg = new THREE.SphereGeometry(.255, 60, 24, 0, 6.2832, 0, 1.55), p = cg.attributes.position; for (let i = 0; i < p.count; i++) { const an = Math.atan2(p.getZ(i), p.getX(i)), h = Math.max(0, Math.sin(an * 13 + p.getY(i) * 40) * Math.sin(an * 13 - p.getY(i) * 40)); const n = 1 + .06 * h; p.setXYZ(i, p.getX(i) * n, p.getY(i) * .72 * n, p.getZ(i) * n); } cg.computeVertexNormals(); const b = new THREE.Mesh(cg, new THREE.MeshStandardMaterial({ color: '#5b4526', roughness: .85, side: THREE.DoubleSide })); b.position.y = .08; const t = new THREE.Mesh(new THREE.CylinderGeometry(.022, .032, .16, 10), b.material); t.position.y = .31; for (const m of [a, b, t]) { m.castShadow = m.receiveShadow = true; g.add(m); } g.scale.setScalar(1.15); return g;
}

/* ---- carro ---- */
export const RODA = 3.3, ESC_CARRO = 2.25; // o carro é grande perto do bicho: o pneu passa da largura da tela
export function criarCarro() {
  const g = new THREE.Group(), verm = new THREE.MeshPhysicalMaterial({ color: '#a80f0f', roughness: .35, clearcoat: 1, clearcoatRoughness: .08 }), preto = new THREE.MeshStandardMaterial({ color: '#15161a', roughness: .7 }), vidro = new THREE.MeshPhysicalMaterial({ color: '#10161c', roughness: .08, clearcoat: 1 });
  const M = (geo, mat, x, y, z) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; g.add(m); return m; };
  // perfil lateral extrudado (x = frente), eixo dianteiro em x = 0
  const s = new THREE.Shape(); s.moveTo(6.2, 2.5); s.quadraticCurveTo(6.9, 4.4, 5.9, 6.1); s.quadraticCurveTo(2, 7.4, -3, 7.7); s.lineTo(-8.9, 11.75); s.quadraticCurveTo(-9.8, 12.3, -11, 12.35); s.lineTo(-20, 12.1); s.quadraticCurveTo(-26, 11.2, -28.5, 8.2); s.lineTo(-32.5, 7.8); s.quadraticCurveTo(-33.6, 5, -32.6, 2.6);
  s.lineTo(-26 - 4.0, 2.4); s.absarc(-26, RODA, 4.0, Math.PI + .2, -.2, true); s.lineTo(-4.0, 2.4); s.absarc(0, RODA, 4.0, Math.PI + .2, -.2, true); s.closePath();
  const LARG = 15, corpo = new THREE.ExtrudeGeometry(s, { depth: LARG, bevelEnabled: true, bevelSize: .5, bevelThickness: .5, bevelSegments: 4, curveSegments: 24 }); M(corpo, verm, 0, 0, -LARG - .1);
  M(new THREE.BoxGeometry(38, .6, LARG - 2), preto, -13, 2.7, -LARG / 2);
  M(new THREE.BoxGeometry(17.4, 3.4, .5), preto, -13, 4.7, .48); M(new THREE.BoxGeometry(2.2, 3.6, .5), preto, 5.2, 3.9, .3);
  M(new THREE.BoxGeometry(1.4, 1.9, LARG + .6), preto, 6.4, 3.0, -LARG / 2); // para-choque
  M(new THREE.BoxGeometry(.3, 1.3, 7), preto, 6.75, 5.0, -LARG / 2); M(new THREE.BoxGeometry(.2, 1.2, 4.2), new THREE.MeshStandardMaterial({ color: '#e9e9e4', roughness: .5 }), 7.15, 3.1, -LARG / 2);
  for (const z of [-1.2, -LARG + 1.0]) { const f = M(new THREE.SphereGeometry(1, 24, 16), new THREE.MeshPhysicalMaterial({ color: '#fbf6e2', emissive: '#fff2c8', emissiveIntensity: .35, roughness: .1, clearcoat: 1 }), 6.25, 5.2, z); f.scale.set(.7, .75, 1.35); }
  M(new THREE.BoxGeometry(17, 3.2, LARG - 1.5), vidro, -16, 9.6, -LARG / 2 + .0); const vl = M(new THREE.BoxGeometry(16, 2.6, .2), vidro, -16, 9.8, .42); vl.castShadow = false;
  // frente: para-brisa, grade, emblema, retrovisores e quina da cabine
  const inc = (x0, y0, x1, y1, larg, mt, fora = .10) => { const l = Math.hypot(x1 - x0, y1 - y0), m = M(new THREE.BoxGeometry(l, .16, larg), mt, (x0 + x1) / 2, (y0 + y1) / 2, -LARG / 2 - .1); m.rotation.z = Math.atan2(y1 - y0, x1 - x0); m.position.x += fora; m.position.y += fora; return m; };
  inc(-3.35, 7.95, -8.6, 11.56, LARG - 1.8, vidro, .46); for (const z of [-3.6, 3.0]) { const p = inc(-3.7, 8.2, -5.6, 9.5, .09, preto, .56); p.position.z += z; p.rotation.y = .5; } inc(6.0, 6.15, -2.8, 7.75, .12, preto, .50); inc(5.9, 6.1, -2.8, 7.75, LARG - 5, verm, .40);
  M(new THREE.BoxGeometry(.35, 1.25, 8.6), preto, 6.72, 5.25, -LARG / 2 - .1); for (let i = 0; i < 4; i++) M(new THREE.BoxGeometry(.42, .07, 8.4), new THREE.MeshStandardMaterial({ color: '#8f9296', roughness: .3, metalness: .4 }), 6.76, 4.85 + i * .28, -LARG / 2 - .1); const emb = M(new THREE.TorusGeometry(.42, .09, 10, 32).rotateY(Math.PI / 2), new THREE.MeshStandardMaterial({ color: '#c9ccd0', roughness: .2, metalness: .6 }), 7.0, 5.25, -LARG / 2 - .1); emb.castShadow = false;
  for (const s of [1, -1]) { const r = M(new THREE.SphereGeometry(1, 24, 16), verm, -3.4, 8.7, -LARG / 2 - .1 + s * (LARG / 2 + .95)); r.scale.set(.55, .62, .95); }
  // rodas
  const pneu = () => {
    const w = new THREE.Group(), L = 2.5, pts = [[1.42, -L / 2], [2.7, -L / 2 - .02], [3.08, -L / 2 + .10], [3.26, -L / 2 + .42], [3.3, -L / 4], [3.3, L / 4], [3.26, L / 2 - .42], [3.08, L / 2 - .10], [2.7, L / 2 + .02], [1.42, L / 2]].map(p => new THREE.Vector2(p[0], p[1]));
    const cs = document.createElement('canvas'); cs.width = 2048; cs.height = 256; { const x = cs.getContext('2d'); x.fillStyle = '#ffffff'; x.fillRect(0, 0, 2048, 256); x.strokeStyle = '#2c2c2c'; x.lineWidth = 7; for (let k = 0; k < 110; k++) { const p = k / 110 * 2048; for (const [y0, y1, s] of [[14, 116, 1], [242, 140, 1]]) { x.beginPath(); x.moveTo(p, y0); x.quadraticCurveTo(p + 8 * s, (y0 + y1) / 2, p + 20 * s, y1); x.stroke(); } } x.fillStyle = '#3a3a3a'; for (const y of [112, 128, 144]) x.fillRect(0, y - 2, 2048, 4); }
    const ts = new THREE.CanvasTexture(cs); ts.colorSpace = THREE.SRGBColorSpace; ts.wrapS = THREE.RepeatWrapping; ts.anisotropy = 16;
    const bor = new THREE.MeshStandardMaterial({ color: '#1b2731', emissive: '#04080b', map: ts, bumpMap: ts, bumpScale: 3, roughness: .7, envMapIntensity: .8 }), t = new THREE.Mesh(new THREE.LatheGeometry(pts, 120).rotateX(Math.PI / 2), bor); t.castShadow = t.receiveShadow = true; w.add(t);

    const aro = new THREE.MeshStandardMaterial({ color: '#5f605a', roughness: .45, metalness: .15, envMapIntensity: .8 }); const raio = new THREE.MeshStandardMaterial({ color: '#33383b', roughness: .6 }); const disco = new THREE.Mesh(new THREE.CylinderGeometry(1.48, 1.48, 1.7, 48).rotateX(Math.PI / 2), new THREE.MeshStandardMaterial({ color: '#101114', roughness: .8 })); w.add(disco);
    const an = new THREE.Mesh(new THREE.TorusGeometry(1.44, .10, 14, 64), aro); an.position.z = L / 2 - .05; w.add(an); for (let i = 0; i < 5; i++) { const b = new THREE.Mesh(new THREE.BoxGeometry(.40, 1.30, .28), raio); const a = i / 5 * 6.283; b.position.set(-Math.sin(a) * .74, Math.cos(a) * .74, .95); b.rotation.z = a; b.castShadow = true; w.add(b); }
    for (let i = 0; i < 5; i++) { const a = (i + .5) / 5 * 6.283, pr = new THREE.Mesh(new THREE.CylinderGeometry(.07, .07, .16, 6).rotateX(Math.PI / 2), aro); pr.position.set(Math.cos(a) * .44, Math.sin(a) * .44, 1.12); w.add(pr); } const disc2 = new THREE.Mesh(new THREE.CylinderGeometry(.62, .66, .3, 32).rotateX(Math.PI / 2), raio); disc2.position.z = 1.0; w.add(disc2); const cub = new THREE.Mesh(new THREE.CylinderGeometry(.20, .26, .52, 24).rotateX(Math.PI / 2), aro); cub.position.z = 1.0; w.add(cub); return w;
  };
  const mancha = (x, z, w, d, op) => { const m = sombraMole(op); m.position.set(x, .035, z); m.scale.set(w, 1, d); g.add(m); return m; }; mancha(-13, -LARG / 2, 50, 21, .62); for (const [x, z] of [[0, 0], [-26, 0], [0, -LARG + 2.6], [-26, -LARG + 2.6]]) mancha(x, z, 6.2, 4.6, .85);
  const rodas = [[0, 0], [-26, 0], [0, -LARG + 2.6], [-26, -LARG + 2.6]].map(([x, z]) => { const p = pneu(); p.position.set(x, RODA, z); g.add(p); return p; });
  return { g, rodas, pneu, corpo: g, pose(x, sobe = 0, z = 0, longe = false) { const k = longe ? .95 : ESC_CARRO; g.scale.set(k, k, longe ? .95 : 1.08); g.position.set(x, sobe, z); x /= k; for (const p of rodas) p.rotation.z = -x / RODA; } };
}

/* ---- gosma do esmagamento: função do tempo desde o contato, então rebobina sozinha ---- */
export function criarGosma() {
  const g = new THREE.Group(), r = semente(8), mat = new THREE.MeshPhysicalMaterial({ color: '#c4ee1c', emissive: '#2a3a00', roughness: .34, clearcoat: .9, clearcoatRoughness: .15, envMapIntensity: .5 }), n = 58;
  const disco = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 28, 14), mat, n + 4), gotas = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 14, 10), mat, n); disco.receiveShadow = gotas.castShadow = true; disco.frustumCulled = gotas.frustumCulled = false; g.add(disco, gotas);
  const alvo = []; for (let i = 0; i < n; i++) { const a = r() * 6.283, d = 1.3 + Math.pow(r(), 1.1) * 5.2; alvo.push({ x: Math.cos(a) * d, z: Math.sin(a) * d * .9, t: .07 + d * .045 + r() * .10, h: .4 + r() * 1.5, s: i < 24 ? .26 + r() * .30 : (.05 + Math.pow(r(), 2.2) * .16) * (1 + d * .08), e: .65 + r() * .5 }); }
  const M = new THREE.Matrix4(), P = new THREE.Vector3(), Q = new THREE.Quaternion(), S = new THREE.Vector3();
  return { g, pose(t, x) {
    g.visible = t > 0; if (t <= 0) return; g.position.set(x, 0, 0);
    alvo.forEach((a, i) => { const k = t / a.t, voo = k < 1; const e = voo ? 0 : Math.min(1, (t - a.t) / .06);
      P.set(a.x, .008, a.z); S.set(a.s * (.2 + .8 * e), .016 * e + 1e-5, a.s * (.72 + .28 * a.e) * (.2 + .8 * e)); M.compose(P, Q, S); disco.setMatrixAt(i, M);
      const s = voo ? Math.max(.022, Math.min(.075, a.s * .24)) : 1e-5; P.set(-.9 * (1 - k) + a.x * (.10 + .90 * k), .10 + a.h * 4 * k * (1 - k) * .55, a.z * (.10 + .90 * k)); S.set(s, s * 1.5, s); M.compose(P, Q, S); gotas.setMatrixAt(i, M); });
    const k = suave(0, .12, t); P.set(-.14, .006, 0); S.set(1.28 * k + 1e-5, .012, .72 * k + 1e-5); M.compose(P, Q, S); disco.setMatrixAt(n, M); [[-.62, .10, .34, .5], [-.30, -.16, .26, -.7], [.28, .06, .18, 1.1]].forEach((q, i) => { P.set(q[0], .108, q[1]); S.set(q[2] * k + 1e-5, .02, .022); M.compose(P, new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), q[3]), S); disco.setMatrixAt(n + 1 + i, M); });
    disco.instanceMatrix.needsUpdate = gotas.instanceMatrix.needsUpdate = true; } };
}

/* ---- ambiente de reflexo: céu, mata e janelas de luz ---- */
export function ambiente(renderer, topo = false) {
  const s = new THREE.Scene(), g = new THREE.SphereGeometry(20, 32, 24), c = new Float32Array(g.attributes.position.count * 3), k = cor('#000'), cima = cor('#a8a48f'), meio = cor('#6e6a4a'), baixo = cor('#4e4636');
  for (let i = 0; i < g.attributes.position.count; i++) { const y = g.attributes.position.getY(i) / 20; k.copy(meio).lerp(cima, suave(.05, .6, y)).lerp(baixo, suave(.0, -.25, y)); c.set([k.r, k.g, k.b], i * 3); }
  g.setAttribute('color', new THREE.BufferAttribute(c, 3)); s.add(new THREE.Mesh(g, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.BackSide })));
  const luz = (x, y, z, w, h, f) => { const m = new THREE.Mesh(new THREE.CircleGeometry(.5, 24).scale(w, h, 1), new THREE.MeshBasicMaterial({ color: new THREE.Color(f, f, f * .96), side: THREE.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); s.add(m); };
  luz(-6, 13, 7, 4.8, 3.0, 24); luz(0, 9, -15, 18, 2.2, 1.6); luz(9, 10, 8, 3.0, 2.0, 7);
  if (topo) { luz(1.5, 16, -3.4, 1.7, 1.3, 34); luz(1.5, 16, 3.4, 1.7, 1.3, 34); }
  const p = new THREE.PMREMGenerator(renderer), t = p.fromScene(s, .01).texture; return t;
}

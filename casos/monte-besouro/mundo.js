/* Mundo: estrada, faixa, acostamento, mato, árvores, céu, carro, gosma e estúdio azul. Tudo em código. */
import * as THREE from 'three';
import { mergeGeometries, mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js';
import { clamp, lerp, suave, cai, semente, fbm, ruido, calombo, Malha, cor } from './util.js';

const TELHA = 9; // unidades do mundo por repetição da textura
function texturaAsfalto() {
  const N = 2048, r = semente(11), mk = () => { const c = document.createElement('canvas'); c.width = c.height = N; return c; };
  const ca = mk(), cb = mk(), a = ca.getContext('2d'), b = cb.getContext('2d', { willReadFrequently: true });
  a.fillStyle = '#5c5b57'; a.fillRect(0, 0, N, N); b.fillStyle = '#4a4a4a'; b.fillRect(0, 0, N, N);
  for (let i = 0; i < 60000; i++) { const x = r() * N, y = r() * N, s = 1 + r() * 3.5, g = 74 + r() * 56 | 0; a.fillStyle = `rgba(${g},${g - 2},${g - 6},.55)`; a.fillRect(x, y, s, s); const h = r() * 120 | 0; b.fillStyle = `rgba(${h},${h},${h},.5)`; b.fillRect(x, y, s, s); }
  const tons = ['#938f86', '#a39d90', '#827e77', '#aea796', '#988d7f', '#a98a78', '#918f8a', '#7a7670', '#b3ac9b', '#8c877d'];
  const pedra = (x, y, R) => {
    const n = 9, rot = r() * 6.28, ex = .7 + r() * .3, pts = []; for (let k = 0; k < n; k++) { const an = k / n * 6.283, rr = R * (.62 + r() * .55); const px = Math.cos(an) * rr, py = Math.sin(an) * rr * ex; pts.push([px * Math.cos(rot) - py * Math.sin(rot), px * Math.sin(rot) + py * Math.cos(rot)]); }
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
  const ct = mk(), t = ct.getContext('2d'); t.fillStyle = '#d6d4c8'; t.fillRect(0, 0, N, N); t.globalAlpha = .24; t.drawImage(ca, 0, 0); t.globalAlpha = 1;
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
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; const m = new THREE.Mesh(new THREE.SphereGeometry(220, 48, 32), new THREE.MeshBasicMaterial({ map: t, side: THREE.BackSide, depthWrite: false, fog: false })); m.renderOrder = -10; return m;
}

function tronco(r, h, base, seed) { // tronco com pé alargado e casca em sulcos verticais
  const nu = 72, nv = 16, g = new THREE.CylinderGeometry(1, 1, 1, nu, nv, true), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) { const y = p.getY(i) + .5, a = Math.atan2(p.getZ(i), p.getX(i)); const pe = Math.exp(-y * h / (r * 1.6)); const R = r * (1 - .30 * y) * (1 + pe * base * (1 + .35 * Math.sin(a * 5 + seed))) * (1 + .035 * Math.sin(a * 22 + Math.sin(y * 9 + seed) * .8) + .05 * (fbm(a * 3 + seed, y * 6) - .5)); p.setXYZ(i, Math.cos(a) * R, y * h, Math.sin(a) * R); }
  g.computeVertexNormals(); return g;
}
function copa(seed) { // copa de verdade: um cacho de tufos de folhas, cheio em cima e vazado embaixo
  const r = semente(Math.round(seed * 100) + 7), k1 = cor('#3f6d1a'), k2 = cor('#0c2008'), k3 = cor('#6b8f2c'), k = cor('#000'), tufos = [[0, .02, 0, .60]];
  for (let i = 0; i < 6; i++) { const a = i / 6 * 6.283 + r() * .7, d = .52 + r() * .16; tufos.push([Math.cos(a) * d, -.16 + r() * .22, Math.sin(a) * d, .33 + r() * .12]); }
  for (let i = 0; i < 4; i++) { const a = i / 4 * 6.283 + r() * .9, d = .26 + r() * .14; tufos.push([Math.cos(a) * d, .34 + r() * .16, Math.sin(a) * d, .33 + r() * .09]); } tufos.push([.05, .62, 0, .30]);
  const gs = tufos.map(([x0, y0, z0, R], q) => { const g = new THREE.IcosahedronGeometry(1, 7), p = g.attributes.position, c = new Float32Array(p.count * 3); g.deleteAttribute('uv');
    for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), a = Math.atan2(z, x), h = calombo(a * 2.4 * Math.sqrt(Math.max(.1, 1 - y * y)) + q * 9 + 40, y * 3.6 + q * 5 + 40), fn = calombo(a * 6 + q * 3 + 30, y * 8 + 60), n = R * (.86 + .24 * h + .07 * fn); const X = x0 + x * n, Y = (y0 + y * n * (y < 0 ? .72 : .92)), Z = z0 + z * n; p.setXYZ(i, X, Y, Z); k.lerpColors(k2, k1, clamp(.12 + .52 * (Y + .35) + .50 * h + .16 * fn)); k.lerp(k3, .40 * clamp(h * 1.2 - .3) * suave(.0, .8, y)); c.set([k.r, k.g, k.b], i * 3); }
    g.setAttribute('color', new THREE.BufferAttribute(c, 3)); return mergeVertices(g, 1e-4); });
  const g = mergeGeometries(gs); g.computeVertexNormals(); return g;
}
function folha(l, w, curva) { // lâmina curvada
  const n = 8, pos = [], idx = []; for (let i = 0; i <= n; i++) { const k = i / n, x = l * Math.sin(k * curva) / curva, y = l * (1 - Math.cos(k * curva)) / curva, ww = w * Math.sin(Math.PI * Math.pow(1 - k, .8) * .98 + .02) * .5 + .002; pos.push(y, x, -ww, y, x, ww); if (i < n) { const a = i * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); return g;
}

export const ESTRADA = { fundo: -15 };
export function criarMundo() {
  const g = new THREE.Group(), r = semente(23), tex = texturaAsfalto(), M4 = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler(), P = new THREE.Vector3(), S = new THREE.Vector3();
  const zf = ESTRADA.fundo;
  g.add(ceu());
  g.add(chaoPlano(260, 62, 0, zf + 29, 0, tex.cor, tex.normal));
  g.add(chaoPlano(120, 1.75, 0, 2.75, .004, tex.tinta, tex.normalTinta, 700, .07)); g.children.at(-1).material.normalScale.set(1, 1); // faixa da borda
  const am = new THREE.Mesh(new THREE.PlaneGeometry(260, .26).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ color: '#e3c65a', roughness: .9 })); am.position.set(0, .006, zf + 2.4); g.add(am);
  // remendos escuros no asfalto
  for (let i = 0; i < 16; i++) { const m = new THREE.Mesh(new THREE.CircleGeometry(1, 40).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ color: '#2e2c2a', transparent: true, opacity: .20, roughness: 1, depthWrite: false })); m.position.set(-34 + i * 4.8 + r() * 3, .005 + i * .0002, -4 - r() * 8.5); m.scale.set(2 + r() * 4, 1, .4 + r() * .8); m.receiveShadow = true; g.add(m); }
  // acostamento e terra
  const areia = new THREE.Mesh(new THREE.PlaneGeometry(260, 80, 400, 30).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ color: '#7c7763', roughness: 1 })); { const p = areia.geometry.attributes.position; for (let i = 0; i < p.count; i++) p.setY(i, .10 + .25 * (fbm(p.getX(i) * .4, p.getZ(i) * .4) - .5) + (p.getZ(i) > 39 ? -.12 : 0)); areia.geometry.computeVertexNormals(); } areia.position.set(0, .02, zf - 39.75); areia.receiveShadow = true; g.add(areia);
  const terra = new THREE.Mesh(new THREE.PlaneGeometry(260, 90).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ color: '#3c4a24', roughness: 1 })); terra.position.set(0, .24, zf - 47.2); terra.receiveShadow = true; g.add(terra);
  const lado = areia.clone(); lado.position.set(0, -.12, 72); g.add(lado);
  // mato: tufos, samambaias e capim
  const mv = (h) => new THREE.MeshStandardMaterial({ color: h, roughness: .6, side: THREE.DoubleSide });
  const inst = (geo, mat, n, f, sombra = false) => { const m = new THREE.InstancedMesh(geo, mat, n); for (let i = 0; i < n; i++) { f(i); M4.compose(P, Q.setFromEuler(E), S); m.setMatrixAt(i, M4); if (f.cor) m.setColorAt(i, f.cor); } m.castShadow = sombra; m.receiveShadow = true; m.frustumCulled = false; g.add(m); return m; };
  const faixaX = () => -46 + r() * 92; const kk = cor('#fff');
  let f = () => { P.set(faixaX(), .05, zf - .55 - Math.pow(r(), 1.5) * 9); E.set((r() - .5) * .5, r() * 6.28, (r() - .5) * .5); const s = .45 + r() * .7; S.set(s, s, s); kk.setHSL(  .27 + r() * .05, .56, .055 + r() * .065); }; f.cor = kk; inst(folha(.8, .07, .8), mv('#ffffff'), 3600, f);
  let cx = 0, cz = 0, ce = 1; f = (i) => { if (i % 18 === 0) { cx = faixaX(); cz = zf - 1.0 - r() * 5.5; ce = .8 + r() * 1.0; } P.set(cx + (r() - .5) * .2, .05, cz); E.set(0, r() * 6.28, -.15 - r() * .75); const s = ce * (.8 + r() * .5); S.set(s, s, s); kk.setHSL(.27 + r() * .04, .60, .05 + r() * .065); }; f.cor = kk; inst(folha(1.9, .20, 1.45), mv('#ffffff'), 18 * 84, f);
  // troncos
  const casca = (h) => new THREE.MeshStandardMaterial({ color: h, roughness: .95 });
  const troncos = [[casca('#3a2819'), 24], [casca('#50351f'), 30], [casca('#75695a'), 50]]; const copas = [];
  troncos.forEach(([mat, n], t) => { for (let i = 0; i < n; i++) {
    const z = zf - [9, 14, 20][t] - r() * [5, 14, 26][t], esp = [7.0, 4.4, 3.4][t], x = (i - n / 2) * esp + (r() - .5) * esp * .8, R = [.68, .36, .50][t] * (.75 + r() * .6), h = [34, 24, 30][t] * (.9 + r() * .3);
    if (t === 0 && r() < .25) continue;
    const m = new THREE.Mesh(tronco(R, h, t === 0 ? .75 : .35, r() * 9), mat); m.position.set(x, 0, z); m.rotation.set((r() - .5) * .04, r() * 6, (r() - .5) * .05); m.castShadow = t === 0; m.receiveShadow = true; g.add(m);
    if (t === 1) for (let k = 0; k < 5; k++) copas.push([x + (r() - .5) * 2, h * (.40 + k * .135), z + (r() - .5) * 2, (4.0 - k * .55) * (.8 + r() * .4), 1.9 + r() * .5]);
    else for (let k = 0; k < 4; k++) copas.push([x + (r() - .5) * 7, h * (.52 + k * .13) + r() * 2, z + (r() - .5) * 5, 3.6 + r() * 2.2, 2.5 + r() * 1.3]);
  } });
  for (let i = 0; i < 78; i++) { const x = (i - 39) * 2.1 + (r() - .5) * 2, z = zf - (i % 2 ? 13 + r() * 18 : 30 + r() * 24), h = 8 + r() * 9; const m = new THREE.Mesh(tronco(.22 + r() * .14, h, .3, r() * 9), troncos[2][0]); m.position.set(x, 0, z); g.add(m); for (let k = 0; k < 5; k++) copas.push([x + (r() - .5) * 1.2, h * (.42 + k * .14 + r() * .08), z + (r() - .5), (2.5 - k * .36) * (.6 + r() * .6), 1.15 + r() * .7]); }
  for (let i = 0; i < 120; i++) { const z = zf - 11 - (i % 3) * 8 - r() * 6; copas.push([(i / 120 - .5) * 104 + (r() - .5) * 5, 6.6 + (i % 3) * 2.2 + r() * 5.5, z, 2.7 + r() * 1.9, 1.9 + r() * 1.0]); }
  const mc = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .75, envMapIntensity: .5 });
  /* beira de cá: areia com pedrinhas sempre; mato e árvores deste lado só quando a câmera olha para cá (senão tapariam a lente) */
  g.add(chaoPlano(200, 40, 0, 25.1, .006, tex.areia, tex.normalTinta, 500, .28)); const pds = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 2), new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: .85 }), 420); { const p = pds.geometry.attributes.position; for (let i = 0; i < p.count; i++) { const n = .82 + .4 * fbm(p.getX(i) * 1.7 + 5, p.getZ(i) * 1.7 + p.getY(i) + 9); p.setXYZ(i, p.getX(i) * n, p.getY(i) * n, p.getZ(i) * n); } pds.geometry.computeVertexNormals(); }
  for (let i = 0; i < 420; i++) { const s = .04 + Math.pow(r(), 3) * .30; P.set((r() - .5) * 60, .01 + s * .2, 6.2 + r() * 13); if (Math.abs(P.x) < 2.2) P.x += 3 * Math.sign(P.x || 1); E.set(r() * 3, r() * 6, 0); S.set(s, s * .6, s * .8); M4.compose(P, Q.setFromEuler(E), S); pds.setMatrixAt(i, M4); pds.setColorAt(i, cor(['#a99f87', '#8d8674', '#b59a83', '#77715f', '#c1b8a2'][r() * 5 | 0])); } pds.castShadow = pds.receiveShadow = true; g.add(pds);
  const perto = new THREE.Group(); perto.visible = false; const copas2 = []; { const add0 = g.add.bind(g); g.add = (o) => perto.add(o);
    f = () => { P.set((r() - .5) * 130, .0, 19 + Math.pow(r(), 1.4) * 14); E.set((r() - .5) * .5, r() * 6.28, (r() - .5) * .5); const s = .7 + r() * 1.0; S.set(s, s, s); kk.setHSL(.27 + r() * .05, .58, .07 + r() * .08); }; f.cor = kk; inst(folha(1.1, .09, .8), mv('#ffffff'), 6500, f);
    f = (i) => { if (i % 18 === 0) { cx = (r() - .5) * 120; cz = 19 + r() * 9; ce = .8 + r() * 1.0; } P.set(cx + (r() - .5) * .2, .0, cz); E.set(0, r() * 6.28, -.15 - r() * .75); const s = ce * (.8 + r() * .5); S.set(s, s, s); kk.setHSL(.27 + r() * .04, .60, .06 + r() * .07); }; f.cor = kk; inst(folha(1.9, .20, 1.45), mv('#ffffff'), 18 * 60, f);
    const terra2 = terra.clone(); terra2.position.set(0, .012, 66); perto.add(terra2);
    for (let i = 0; i < 46; i++) { const t = i % 3, z = 27 + r() * 30, x = (i - 23) * 4.6 + (r() - .5) * 4, R = [.9, .5, .6][t] * (.8 + r() * .5), h = 22 + r() * 10; if (Math.abs(x) < 6 && z < 32) continue; const m = new THREE.Mesh(tronco(R, h, .5, r() * 9), troncos[t][0]); m.position.set(x, 0, z); m.receiveShadow = true; perto.add(m); for (let k = 0; k < 4; k++) copas2.push([x + (r() - .5) * 5, h * (.42 + k * .15) + r() * 2, z + (r() - .5) * 5, 3.6 + r() * 2.4, 2.4 + r() * 1.2]); }
    for (let i = 0; i < 90; i++) copas2.push([(i / 90 - .5) * 150, 4.5 + r() * 6, 44 + r() * 16, 3 + r() * 2.4, 2.4 + r() * 1.4]);
    f = (i) => { const c = copas2[i]; P.set(c[0], c[1], c[2]); E.set(0, r() * 6.28, 0); S.set(c[3], c[4], c[3]); const l = .8 + r() * .4; kk.setRGB(l, l, l * .95); }; f.cor = kk; inst(copa(1.3), mc, copas2.length, f, false); g.add = add0; } g.add(perto);
  /* fim da estrada: árvores dos dois lados até sumir no horizonte */
  for (let i = 0; i < 60; i++) { const s = i % 2 ? 1 : -1, x = s * (48 + (i / 60) * 78 + r() * 4), z = i % 4 < 2 ? zf - 5 - r() * 12 : 22 + r() * 12, h = 14 + r() * 9; const m = new THREE.Mesh(tronco(.5 + r() * .3, h, .4, r() * 9), troncos[i % 3][0]); m.position.set(x, 0, z); g.add(m); for (let k = 0; k < 4; k++) copas.push([x + (r() - .5) * 3, h * (.45 + k * .16), z + (r() - .5) * 3, 3.4 + r() * 1.8, 2.0 + r()]); }
  for (let v = 0; v < 4; v++) { const meus = copas.filter((_, i) => i % 4 === v); f = (i) => { const c = meus[i]; P.set(c[0], c[1], c[2]); E.set(0, r() * 6.28, (r() - .5) * .15); S.set(c[3], c[4], c[3]); const l = .75 + r() * .45; kk.setRGB(l, l, l * .95); }; f.cor = kk; inst(copa(v * 2.7), mc, meus.length, f, false); }
  // sombra da mata: uma massa só, com borda em forma de copa e furos de sol, atrás dos bichos; e outra do lado de cá, longe deles
  const sombraMata = (z0, z1, viva) => { const W = 2048, H = 160, c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d'), im = x.createImageData(W, H); for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) { const wx = i / W * 220, k = j / (H - 1), wz = k * Math.abs(z1 - z0); const borda = 1.6 + 3.0 * fbm(wx * .16 + viva, 3) + 1.1 * Math.abs(Math.sin(wx * .9 + 2 * fbm(wx * .3, viva))), d = wz - borda, furo = suave(.55, .68, fbm(wx * .55 + 9, wz * .75 + viva)); const a = suave(-.25, .45, d) * (1 - .85 * furo) * suave(0, .04, Math.min(i, W - 1 - i) / W); im.data[(j * W + i) * 4 + 3] = 255 * a; } x.putImageData(im, 0, 0); const t = new THREE.CanvasTexture(c); t.anisotropy = 8; const ge = new THREE.PlaneGeometry(220, Math.abs(z1 - z0)).rotateX(-Math.PI / 2); if (z1 < z0) ge.rotateY(Math.PI); const m = new THREE.Mesh(ge, new THREE.MeshBasicMaterial({ color: '#0a0f18', map: t, transparent: true, opacity: .56, depthWrite: false })); m.position.set(0, .014, (z0 + z1) / 2); m.renderOrder = 1; g.add(m); };
  sombraMata(-1.6, -15, 4); sombraMata(7.4, 19, 21);
  // pinheiros pequenos ao longe
  const roble = carvalho(); g.add(roble); return { g, tex, perto, roble };
}

/* ---- arbustos redondos do alto, só na queda ---- */
export function criarMoitas() {
  const g = new THREE.Group(), r = semente(77), mat = new THREE.MeshStandardMaterial({ vertexColors: true, color: '#d9e8c4', roughness: .7, envMapIntensity: .6 }), geos = [copa(3.1), copa(5.7), copa(8.3)]; let gi = 0;
  const lugares = [[4.2, 19.4, -5.5, 3.0], [-.4, 18.0, -6.5, 2.7], [7.4, 17.6, -6, 3.2], [-4.6, 17.9, -7, 2.8], [2.6, 17.4, -5.2, 2.6], [-1.6, 15.7, -6.2, 2.4], [5.2, 15.2, -6.4, 2.8], [-6.5, 14.8, -8, 2.8]];
  for (const [x, y, z, s] of lugares) { const m = new THREE.Mesh(geos[gi++ % 3], mat); m.position.set(x, y, z); m.scale.set(s * 1.45, s * 1.15, s * 1.25); m.rotation.y = r() * 6; m.castShadow = m.receiveShadow = true; g.add(m); }
  g.position.y = 10.5; return g;
}

/* sombra de contato: mancha escura que some nas bordas */
let texSombra; export function sombraMole(op = .7) { if (!texSombra) { const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d'), g = x.createRadialGradient(64, 64, 0, 64, 64, 64); g.addColorStop(0, 'rgba(0,0,0,1)'); g.addColorStop(.35, 'rgba(0,0,0,.80)'); g.addColorStop(.7, 'rgba(0,0,0,.25)'); g.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g; x.fillRect(0, 0, 128, 128); texSombra = new THREE.CanvasTexture(c); } const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: '#0b0a08', map: texSombra, transparent: true, opacity: op, depthWrite: false })); m.renderOrder = 1; return m; }

/* ---- carvalho velho: casca em placas compridas, sulcos fundos e manchas de líquen ---- */
export const ROBLE = { x: 0, z: 13.2, R: 3.5 };
function carvalho() {
  const nu = 460, nv = 420, H = 17, m = new Malha([{ nu, nv, inv: true }]), g = new THREE.Group(), k = cor('#000'), S0 = cor('#1a120c'), P1 = cor('#6a5d49'), P2 = cor('#9b8f78'), LQ = cor('#8f9584'), MU = cor('#47562a'), h1 = (i) => { const s = Math.sin(i * 127.1 + 3.7) * 43758.5453; return s - Math.floor(s); };
  for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) {
    const a = i / (nu - 1) * 6.2832, y = Math.pow(j / (nv - 1), 1.12) * H, ci = Math.cos(a), si = Math.sin(a), per = 26; let s = a / 6.2832 * per; const borda = Math.min(i, nu - 1 - i) / 14; s += .30 * Math.sin(y * .85 + 1.3 * Math.sin(a * 3)) + .22 * (fbm(ci * 4 + 9, y * .9 + si * 3) - .5) * clamp(borda);
    const c = Math.floor(s), fx = s - c, ch = ((c % per) + per) % per, yy = y / (1.5 + 1.2 * h1(ch)) + h1(ch + 40) * 5 + .10 * Math.sin(fx * 5 + ch), cy = Math.floor(yy), fy = yy - cy, lx = Math.min(fx, 1 - fx), ly = Math.min(fy, 1 - fy) * 2.0;
    const placa = suave(.03, .20, lx) * suave(.015, .09, ly), fio = fbm(ci * 26 + fx * 3, y * 1.3 + si * 9), fio2 = ruido(s * 9, y * 1.7 + ch * 5), rel = placa * (.70 + .30 * h1(ch * 13 + cy)) + .22 * (fio2 - .5) * placa;
    const pe = Math.exp(-y / 1.5), R = ROBLE.R * (1 + pe * (.55 + .22 * Math.sin(a * 6 + 1) + .10 * Math.sin(a * 11))) * (1 - .012 * y) - .30 + .30 * rel;
    k.copy(S0).lerp(P1, suave(.08, .60, rel)).lerp(P2, suave(.55, 1.0, rel) * (.35 + .65 * fio)); k.lerp(LQ, .62 * suave(.50, .62, fbm(ci * 3.2 + 12, y * .55 + si * 3)) * placa); k.lerp(MU, .75 * suave(.50, .66, fbm(si * 4 + 3, y * .5 + 7)) * pe * 1.6 * placa); k.multiplyScalar(.74 + .5 * fio2 * placa);
    m.p(0, i, j, ROBLE.x + ci * R, y - .05, ROBLE.z + si * R, k.r, k.g, k.b);
  }
  m.pronto(); const t = new THREE.Mesh(m.geo, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .92, envMapIntensity: .5, side: THREE.DoubleSide })); t.castShadow = t.receiveShadow = true; t.frustumCulled = false; g.add(t);
  const mc = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .75, envMapIntensity: .5 }), r = semente(5); for (let i = 0; i < 12; i++) { const c = new THREE.Mesh(copa(4 + i % 3), mc); c.position.set(ROBLE.x + (r() - .5) * 15, 17 + r() * 6, ROBLE.z + (r() - .5) * 10); c.scale.set(5, 3.6, 5); g.add(c); }
  g.visible = false; return g;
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
export const RODA = 3.3;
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
    const w = new THREE.Group(), L = 2.5, pts = [[1.9, -L / 2], [2.7, -L / 2 - .02], [3.08, -L / 2 + .10], [3.26, -L / 2 + .42], [3.3, -L / 4], [3.3, L / 4], [3.26, L / 2 - .42], [3.08, L / 2 - .10], [2.7, L / 2 + .02], [1.9, L / 2]].map(p => new THREE.Vector2(p[0], p[1]));
    const cs = document.createElement('canvas'); cs.width = 2048; cs.height = 256; { const x = cs.getContext('2d'); x.fillStyle = '#ffffff'; x.fillRect(0, 0, 2048, 256); x.strokeStyle = '#2c2c2c'; x.lineWidth = 7; for (let k = 0; k < 110; k++) { const p = k / 110 * 2048; for (const [y0, y1, s] of [[14, 116, 1], [242, 140, 1]]) { x.beginPath(); x.moveTo(p, y0); x.quadraticCurveTo(p + 8 * s, (y0 + y1) / 2, p + 20 * s, y1); x.stroke(); } } x.fillStyle = '#3a3a3a'; for (const y of [112, 128, 144]) x.fillRect(0, y - 2, 2048, 4); }
    const ts = new THREE.CanvasTexture(cs); ts.colorSpace = THREE.SRGBColorSpace; ts.wrapS = THREE.RepeatWrapping; ts.anisotropy = 16;
    const bor = new THREE.MeshStandardMaterial({ color: '#3a454b', emissive: '#070c0f', map: ts, bumpMap: ts, bumpScale: 3, roughness: .7, envMapIntensity: .8 }), t = new THREE.Mesh(new THREE.LatheGeometry(pts, 120).rotateX(Math.PI / 2), bor); t.castShadow = t.receiveShadow = true; w.add(t);

    const aro = new THREE.MeshStandardMaterial({ color: '#96978c', roughness: .35, metalness: .15, envMapIntensity: .8 }); const raio = new THREE.MeshStandardMaterial({ color: '#33383b', roughness: .6 }); const disco = new THREE.Mesh(new THREE.CylinderGeometry(1.95, 1.95, 1.7, 48).rotateX(Math.PI / 2), new THREE.MeshStandardMaterial({ color: '#101114', roughness: .8 })); w.add(disco);
    const an = new THREE.Mesh(new THREE.TorusGeometry(1.92, .13, 14, 64), aro); an.position.z = L / 2 - .05; w.add(an); for (let i = 0; i < 5; i++) { const b = new THREE.Mesh(new THREE.BoxGeometry(.5, 1.75, .28), raio); const a = i / 5 * 6.283; b.position.set(-Math.sin(a) * .98, Math.cos(a) * .98, .95); b.rotation.z = a; b.castShadow = true; w.add(b); }
    for (let i = 0; i < 5; i++) { const a = (i + .5) / 5 * 6.283, pr = new THREE.Mesh(new THREE.CylinderGeometry(.07, .07, .16, 6).rotateX(Math.PI / 2), aro); pr.position.set(Math.cos(a) * .44, Math.sin(a) * .44, 1.12); w.add(pr); } const disc2 = new THREE.Mesh(new THREE.CylinderGeometry(.62, .66, .3, 32).rotateX(Math.PI / 2), raio); disc2.position.z = 1.0; w.add(disc2); const cub = new THREE.Mesh(new THREE.CylinderGeometry(.20, .26, .52, 24).rotateX(Math.PI / 2), aro); cub.position.z = 1.0; w.add(cub); return w;
  };
  const mancha = (x, z, w, d, op) => { const m = sombraMole(op); m.position.set(x, .035, z); m.scale.set(w, 1, d); g.add(m); return m; }; mancha(-13, -LARG / 2, 50, 21, .62); for (const [x, z] of [[0, 0], [-26, 0], [0, -LARG + 2.6], [-26, -LARG + 2.6]]) mancha(x, z, 6.2, 4.6, .85);
  const rodas = [[0, 0], [-26, 0], [0, -LARG + 2.6], [-26, -LARG + 2.6]].map(([x, z]) => { const p = pneu(); p.position.set(x, RODA, z); g.add(p); return p; });
  return { g, rodas, pneu, corpo: g, pose(x, sobe = 0, z = 0) { g.position.set(x, sobe, z); for (const p of rodas) p.rotation.z = -x / RODA; } };
}

/* ---- gosma do esmagamento: função do tempo desde o contato, então rebobina sozinha ---- */
export function criarGosma() {
  const g = new THREE.Group(), r = semente(8), mat = new THREE.MeshPhysicalMaterial({ color: '#a9c61a', roughness: .3, clearcoat: .9, clearcoatRoughness: .15, envMapIntensity: .5 }), n = 58;
  const disco = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 28, 14), mat, n + 4), gotas = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 14, 10), mat, n); disco.receiveShadow = gotas.castShadow = true; disco.frustumCulled = gotas.frustumCulled = false; g.add(disco, gotas);
  const alvo = []; for (let i = 0; i < n; i++) { const a = r() * 6.283, d = 1.3 + Math.pow(r(), 1.1) * 5.2; alvo.push({ x: Math.cos(a) * d, z: Math.sin(a) * d * .9, t: .16 + d * .055 + r() * .16, h: .5 + r() * 1.7, s: i < 17 ? .19 + r() * .15 : (.05 + Math.pow(r(), 2.2) * .16) * (1 + d * .08), e: .65 + r() * .5 }); }
  const M = new THREE.Matrix4(), P = new THREE.Vector3(), Q = new THREE.Quaternion(), S = new THREE.Vector3();
  return { g, pose(t, x) {
    g.visible = t > 0; if (t <= 0) return; g.position.set(x, 0, 0);
    alvo.forEach((a, i) => { const k = t / a.t, voo = k < 1; const e = voo ? 0 : Math.min(1, (t - a.t) / .06);
      P.set(a.x, .008, a.z); S.set(a.s * (.2 + .8 * e), .016 * e + 1e-5, a.s * a.e * (.2 + .8 * e)); M.compose(P, Q, S); disco.setMatrixAt(i, M);
      const s = voo ? Math.max(.022, a.s * .34) : 1e-5; P.set(-.9 * (1 - k) + a.x * (.10 + .90 * k), .10 + a.h * 4 * k * (1 - k) * .55, a.z * (.10 + .90 * k)); S.set(s, s * 1.5, s); M.compose(P, Q, S); gotas.setMatrixAt(i, M); });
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

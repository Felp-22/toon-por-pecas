/* Mundo: estrada, faixa, acostamento, mato, árvores, céu, carro, gosma e estúdio azul. Tudo em código. */
import * as THREE from 'three';
import { clamp, lerp, suave, semente, fbm, ruido, cor } from './util.js';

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
  const T = (c, srgb) => { const x = new THREE.CanvasTexture(c); x.wrapS = x.wrapT = THREE.RepeatWrapping; x.anisotropy = 16; if (srgb) x.colorSpace = THREE.SRGBColorSpace; return x; };
  return { cor: T(ca, 1), normal: T(nA.cn), tinta: T(ct, 1), normalTinta: T(nT.cn) };
}

function chaoPlano(w, d, x, z, y, map, normal, nx = 1, borda = 0) {
  const g = new THREE.PlaneGeometry(w, d, Math.max(1, nx), borda ? 6 : 1).rotateX(-Math.PI / 2), p = g.attributes.position, uv = g.attributes.uv;
  for (let i = 0; i < p.count; i++) { const wx = p.getX(i) + x; if (borda && Math.abs(Math.abs(p.getZ(i)) - d / 2) < .01) p.setZ(i, p.getZ(i) + (ruido(wx * 9, p.getZ(i)) - .5) * borda); uv.setXY(i, wx / TELHA, -(p.getZ(i) + z) / TELHA); }
  const m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ map, normalMap: normal, normalScale: new THREE.Vector2(1, 1), roughness: .93, envMapIntensity: .45 })); m.material.color.setRGB(1.02, 1.07, 1.10); m.position.set(x, y, z); m.receiveShadow = true; return m;
}

function ceu() {
  const c = document.createElement('canvas'); c.width = 2048; c.height = 1024; const x = c.getContext('2d'); const g = x.createLinearGradient(0, 0, 0, 1024);
  g.addColorStop(0, '#3a78c4'); g.addColorStop(.30, '#5593d6'); g.addColorStop(.47, '#8dbfee'); g.addColorStop(.52, '#d8ebf8'); g.addColorStop(1, '#d8ebf8'); x.fillStyle = g; x.fillRect(0, 0, 2048, 1024);
  const r = semente(5); for (let k = 0; k < 46; k++) { const cx = r() * 2048, cy = 120 + r() * 380, w = 40 + r() * 130, fio = r() < .45; for (let i = 0; i < 46; i++) { const px = cx + (r() - .5) * w * 2.2, py = cy + (r() - .5) * w * (fio ? .12 : .5) + (fio ? (px - cx) * .12 : 0), R = (fio ? 6 : 14) + r() * (fio ? 10 : 24); const q = x.createRadialGradient(px, py, 0, px, py, R); q.addColorStop(0, 'rgba(255,255,255,.28)'); q.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = q; x.fillRect(px - R, py - R, 2 * R, 2 * R); } }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; const m = new THREE.Mesh(new THREE.SphereGeometry(220, 48, 32), new THREE.MeshBasicMaterial({ map: t, side: THREE.BackSide, depthWrite: false, fog: false })); m.renderOrder = -10; return m;
}

function tronco(r, h, base, seed) { // tronco com pé alargado e casca em sulcos verticais
  const nu = 72, nv = 16, g = new THREE.CylinderGeometry(1, 1, 1, nu, nv, true), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) { const y = p.getY(i) + .5, a = Math.atan2(p.getZ(i), p.getX(i)); const pe = Math.exp(-y * h / (r * 1.6)); const R = r * (1 - .30 * y) * (1 + pe * base * (1 + .35 * Math.sin(a * 5 + seed))) * (1 + .035 * Math.sin(a * 22 + Math.sin(y * 9 + seed) * .8) + .05 * (fbm(a * 3 + seed, y * 6) - .5)); p.setXYZ(i, Math.cos(a) * R, y * h, Math.sin(a) * R); }
  g.computeVertexNormals(); return g;
}
function copa(seed) { // disco de folhagem com gomos
  const g = new THREE.SphereGeometry(1, 64, 30), p = g.attributes.position, c = new Float32Array(p.count * 3), k1 = cor('#335c15'), k2 = cor('#0f260a'), k = cor('#000');
  for (let i = 0; i < p.count; i++) { let x = p.getX(i), y = p.getY(i), z = p.getZ(i); const a = Math.atan2(z, x), gomo = Math.abs(Math.sin(a * 4.5 + seed + y * 1.5)) * .5 + Math.abs(Math.sin(a * 7.5 + seed * 2 - y * 3)) * .3 + Math.abs(Math.sin(y * 5 + a * 2 + seed)) * .25, n = .80 + .34 * gomo; x *= n; z *= n; y *= (y > 0 ? 1 : .55) * (1 + .2 * (fbm(x * 4 + seed, z * 4) - .5)); p.setXYZ(i, x, y, z); k.lerpColors(k2, k1, clamp(y * .55 + .15 + .55 * gomo * .9 + (fbm(x * 5, z * 5 + seed) - .5) * .5)); c.set([k.r, k.g, k.b], i * 3); }
  g.setAttribute('color', new THREE.BufferAttribute(c, 3)); g.computeVertexNormals(); return g;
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
  const lado = areia.clone(); lado.position.set(0, .0, 60); g.add(lado);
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
    if (t === 1) for (let k = 0; k < 5; k++) copas.push([x + (r() - .5) * 2, h * (.40 + k * .135), z + (r() - .5) * 2, (4.4 - k * .55) * (.8 + r() * .4), 1.0 + r() * .35]);
    else for (let k = 0; k < 4; k++) copas.push([x + (r() - .5) * 7, h * (.52 + k * .13) + r() * 2, z + (r() - .5) * 5, 3.8 + r() * 2.6, 1.7 + r() * 1.3]);
  } });
  for (let i = 0; i < 78; i++) { const x = (i - 39) * 2.1 + (r() - .5) * 2, z = zf - (i % 2 ? 13 + r() * 18 : 30 + r() * 24), h = 8 + r() * 9; const m = new THREE.Mesh(tronco(.22 + r() * .14, h, .3, r() * 9), troncos[2][0]); m.position.set(x, 0, z); g.add(m); for (let k = 0; k < 5; k++) copas.push([x + (r() - .5) * 1.2, h * (.42 + k * .14 + r() * .08), z + (r() - .5), (2.6 - k * .38) * (.6 + r() * .7), .55 + r() * .75]); }
  for (let i = 0; i < 120; i++) { const z = zf - 11 - (i % 3) * 8 - r() * 6; copas.push([(i / 120 - .5) * 104 + (r() - .5) * 5, 6.6 + (i % 3) * 2.2 + r() * 5.5, z, 2.8 + r() * 2.2, .9 + r() * .8]); }
  const mc = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .75, envMapIntensity: .5 });
  for (let v = 0; v < 4; v++) { const meus = copas.filter((_, i) => i % 4 === v); f = (i) => { const c = meus[i]; P.set(c[0], c[1], c[2]); E.set(0, r() * 6.28, (r() - .5) * .15); S.set(c[3], c[4], c[3]); const l = .75 + r() * .45; kk.setRGB(l, l, l * .95); }; f.cor = kk; inst(copa(v * 2.7), mc, meus.length, f, false); }
  // sombra das copas no asfalto do fundo: manchas largas
  // pinheiros pequenos ao longe
  return { g, tex };
}

/* ---- arbustos redondos do alto, só na queda ---- */
export function criarMoitas() {
  const g = new THREE.Group(), r = semente(77), mat = new THREE.MeshStandardMaterial({ color: '#2b590f', roughness: .62, envMapIntensity: .6 });
  const geo = new THREE.SphereGeometry(1, 48, 32); { const p = geo.attributes.position; for (let i = 0; i < p.count; i++) { const n = 1 + .10 * (fbm(p.getX(i) * 2.2 + 4, p.getZ(i) * 2.2 + p.getY(i) * 1.5) - .5); p.setXYZ(i, p.getX(i) * n, p.getY(i) * n, p.getZ(i) * n); } geo.computeVertexNormals(); }
  const lugares = [[4.2, 19.4, -5.5, 3.0], [-.4, 18.0, -6.5, 2.7], [7.4, 17.6, -6, 3.2], [-4.6, 17.9, -7, 2.8], [2.6, 17.4, -5.2, 2.6], [-1.6, 15.7, -6.2, 2.4], [5.2, 15.2, -6.4, 2.8], [-6.5, 14.8, -8, 2.8]];
  for (const [x, y, z, s] of lugares) { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.scale.set(s * 1.25, s * .72, s); m.rotation.y = r() * 6; m.castShadow = m.receiveShadow = true; g.add(m); }
  g.position.y = 10.5; return g;
}

/* ---- carro ---- */
export const RODA = 3.3;
export function criarCarro() {
  const g = new THREE.Group(), verm = new THREE.MeshPhysicalMaterial({ color: '#a80f0f', roughness: .35, clearcoat: 1, clearcoatRoughness: .08 }), preto = new THREE.MeshStandardMaterial({ color: '#15161a', roughness: .7 }), vidro = new THREE.MeshPhysicalMaterial({ color: '#10161c', roughness: .08, clearcoat: 1 });
  const M = (geo, mat, x, y, z) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; g.add(m); return m; };
  // perfil lateral extrudado (x = frente), eixo dianteiro em x = 0
  const s = new THREE.Shape(); s.moveTo(6.2, 2.5); s.quadraticCurveTo(6.9, 4.4, 5.9, 6.1); s.quadraticCurveTo(2, 7.4, -3, 7.7); s.quadraticCurveTo(-7, 11.8, -10, 12.2); s.lineTo(-20, 12.0); s.quadraticCurveTo(-26, 11.2, -28.5, 8.2); s.lineTo(-32.5, 7.8); s.quadraticCurveTo(-33.6, 5, -32.6, 2.6);
  s.lineTo(-26 - 4.0, 2.4); s.absarc(-26, RODA, 4.0, Math.PI + .2, -.2, true); s.lineTo(-4.0, 2.4); s.absarc(0, RODA, 4.0, Math.PI + .2, -.2, true); s.closePath();
  const LARG = 15, corpo = new THREE.ExtrudeGeometry(s, { depth: LARG, bevelEnabled: true, bevelSize: .5, bevelThickness: .5, bevelSegments: 4, curveSegments: 24 }); M(corpo, verm, 0, 0, -LARG - .1);
  M(new THREE.BoxGeometry(38, .6, LARG - 2), preto, -13, 2.7, -LARG / 2);
  M(new THREE.BoxGeometry(17.4, 3.4, .5), preto, -13, 4.7, .48); M(new THREE.BoxGeometry(2.2, 3.6, .5), preto, 5.2, 3.9, .3);
  M(new THREE.BoxGeometry(1.4, 1.9, LARG + .6), preto, 6.4, 3.0, -LARG / 2); // para-choque
  M(new THREE.BoxGeometry(.3, 1.3, 7), preto, 6.75, 5.0, -LARG / 2); M(new THREE.BoxGeometry(.2, 1.2, 4.2), new THREE.MeshStandardMaterial({ color: '#e9e9e4', roughness: .5 }), 7.15, 3.1, -LARG / 2);
  for (const z of [-1.2, -LARG + 1.0]) { const f = M(new THREE.SphereGeometry(1, 24, 16), new THREE.MeshPhysicalMaterial({ color: '#fbf6e2', emissive: '#fff2c8', emissiveIntensity: .35, roughness: .1, clearcoat: 1 }), 6.25, 5.2, z); f.scale.set(.7, .75, 1.35); }
  M(new THREE.BoxGeometry(17, 3.2, LARG - 1.5), vidro, -16, 9.6, -LARG / 2 + .0); const vl = M(new THREE.BoxGeometry(16, 2.6, .2), vidro, -16, 9.8, .42); vl.castShadow = false;
  // rodas
  const pneu = () => {
    const w = new THREE.Group(), L = 2.5, pts = [[1.9, -L / 2], [2.7, -L / 2 - .02], [3.08, -L / 2 + .10], [3.26, -L / 2 + .42], [3.3, -L / 4], [3.3, L / 4], [3.26, L / 2 - .42], [3.08, L / 2 - .10], [2.7, L / 2 + .02], [1.9, L / 2]].map(p => new THREE.Vector2(p[0], p[1]));
    const cs = document.createElement('canvas'); cs.width = 2048; cs.height = 256; { const x = cs.getContext('2d'); x.fillStyle = '#ffffff'; x.fillRect(0, 0, 2048, 256); x.strokeStyle = '#2c2c2c'; x.lineWidth = 7; for (let k = 0; k < 110; k++) { const p = k / 110 * 2048; for (const [y0, y1, s] of [[14, 116, 1], [242, 140, 1]]) { x.beginPath(); x.moveTo(p, y0); x.quadraticCurveTo(p + 8 * s, (y0 + y1) / 2, p + 20 * s, y1); x.stroke(); } } x.fillStyle = '#3a3a3a'; for (const y of [112, 128, 144]) x.fillRect(0, y - 2, 2048, 4); }
    const ts = new THREE.CanvasTexture(cs); ts.colorSpace = THREE.SRGBColorSpace; ts.wrapS = THREE.RepeatWrapping; ts.anisotropy = 16;
    const bor = new THREE.MeshStandardMaterial({ color: '#2a3236', emissive: '#04080a', map: ts, bumpMap: ts, bumpScale: 3, roughness: .7, envMapIntensity: .8 }), t = new THREE.Mesh(new THREE.LatheGeometry(pts, 120).rotateX(Math.PI / 2), bor); t.castShadow = t.receiveShadow = true; w.add(t);

    const aro = new THREE.MeshStandardMaterial({ color: '#96978c', roughness: .35, metalness: .15, envMapIntensity: .8 }); const raio = new THREE.MeshStandardMaterial({ color: '#33383b', roughness: .6 }); const disco = new THREE.Mesh(new THREE.CylinderGeometry(1.95, 1.95, 1.7, 48).rotateX(Math.PI / 2), new THREE.MeshStandardMaterial({ color: '#101114', roughness: .8 })); w.add(disco);
    const an = new THREE.Mesh(new THREE.TorusGeometry(1.92, .13, 14, 64), aro); an.position.z = L / 2 - .05; w.add(an); for (let i = 0; i < 5; i++) { const b = new THREE.Mesh(new THREE.BoxGeometry(.5, 1.75, .28), raio); const a = i / 5 * 6.283; b.position.set(-Math.sin(a) * .98, Math.cos(a) * .98, .95); b.rotation.z = a; b.castShadow = true; w.add(b); }
    const cub = new THREE.Mesh(new THREE.CylinderGeometry(.42, .48, .4, 24).rotateX(Math.PI / 2), aro); cub.position.z = 1.0; w.add(cub); return w;
  };
  const rodas = [[0, 0], [-26, 0], [0, -LARG + 2.6], [-26, -LARG + 2.6]].map(([x, z]) => { const p = pneu(); p.position.set(x, RODA, z); g.add(p); return p; });
  return { g, pose(x) { g.position.x = x; for (const p of rodas) p.rotation.z = -x / RODA; } };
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

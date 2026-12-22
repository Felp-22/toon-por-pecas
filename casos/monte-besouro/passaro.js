/* Gaio-azul com penas de verdade: corpo contínuo coberto por fileiras de penas, asas de penas longas com barras.
   Olha para -x. Dois jeitos: pousado (bica) e voando. Tudo é função do estado recebido. */
import * as THREE from 'three';
import { Malha, clamp, lerp, suave, fbm, ruido, semente, cor } from './util.js';
const V = (x, y, z = 0) => new THREE.Vector3(x, y, z), up = V(0, 1, 0);
export const BICO = 1.08;
/* pena: raiz na origem, comprimento em +x, face de cima em +y. barras = listras pretas e ponta branca (asa e cauda) */
function pena(larg, barras = 0, nx = 9, nz = 7) {
  const pos = [], col = [], idx = [];
  for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) {
    const u = i / (nx - 1), v = j / (nz - 1) * 2 - 1, w = larg * Math.pow(Math.sin(Math.PI * clamp(.10 + .82 * Math.pow(u, .9))), .6) * (u > .96 ? .72 : 1);
    pos.push(u - .06 * v * v * (u > .8 ? 1 : .3), .06 * Math.sin(u * Math.PI) - .22 * larg * v * v, v * w);
    const raq = Math.exp(-v * v * 130) * .30, borda = suave(.55, 1, Math.abs(v)) * .16 + suave(.78, 1, u) * .16; let k = .66 + .34 * suave(0, .45, u) + borda - raq + .05 * Math.sin((u * 9 + Math.abs(v) * 5) * 6.28);
    let r = k, g = k, b = k; if (barras) { const q = suave(.32, .40, Math.abs(((u * barras) % 1) - .5)); const n = lerp(1, .13, q * suave(.25, .4, u)); const nb = lerp(1, n, .8); r *= nb * .82; g *= nb * .80; b *= nb * .74; const pt = suave(.90, .93, u); r = lerp(r, 5.5, pt); g = lerp(g, 2.3, pt); b = lerp(b, 1.15, pt); }
    col.push(r, g, b); if (i < nx - 1 && j < nz - 1) { const a = i * nz + j; idx.push(a, a + 1, a + nz, a + 1, a + nz + 1, a + nz); }
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setIndex(idx); g.computeVertexNormals(); return g;
}
export function criarPassaro() {
  const g = new THREE.Group(), NU = 130, NV = 64, m = new Malha([{ nu: NU, nv: NV, inv: true }]), r0 = semente(91);
  const plum = (o = {}) => new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .72, envMapIntensity: .55, side: THREE.DoubleSide, ...o }), corpo = new THREE.Mesh(m.geo, plum()); corpo.castShadow = corpo.receiveShadow = true; corpo.frustumCulled = false; g.add(corpo);
  const AZ = cor('#1f6bb8'), AE = cor('#123f78'), AC = cor('#3f86c6'), CI = cor('#bcc6c4'), BR = cor('#cdd3d1'), PR = cor('#15171d'), c = cor('#000'), d = cor('#000');
  /* cor da plumagem: costas azuis, peito cinza, colar preto fino, manchas azuis nos lados */
  const tinta = (out, u, an) => { const cy = Math.cos(an), af = Math.abs(an), bo = cy + .34 * (fbm(u * 9, af * 2.6) - .5) + lerp(.10, .30, suave(.60, .90, u)); let azul = suave(-.04, .10, bo); const mancha = suave(.51, .58, fbm(u * 13 + 4, af * 2.1 + 8)) * suave(2.9, 2.3, af) * (1 - suave(.62, .70, u)); azul = Math.max(azul, mancha);
    out.copy(CI).lerp(BR, suave(.55, .85, u)).lerp(d.copy(AZ).lerp(AE, .8 * ruido(u * 24, an * 4)).lerp(AC, .45 * suave(.55, .8, ruido(u * 17 + 9, an * 3))), azul); out.lerp(PR, .85 * suave(.022, .010, Math.abs(u - .745 - .035 * cy)) * suave(2.6, 1.9, af) * suave(.5, 1.1, af)); return azul; };
  // penas do corpo: fileiras alternadas da cauda para a cabeça
  const FILEIRAS = 40, lug = []; for (let i = 0; i < FILEIRAS; i++) { const u = .10 + .845 * i / (FILEIRAS - 1), n = Math.round(lerp(30, 24, suave(.55, .75, u)) * lerp(.6, 1, suave(.08, .28, u))); for (let k = 0; k < n; k++) lug.push({ u: u + (r0() - .5) * .012, an: ((k + (i % 2) * .5) / n) * 6.2832 - Math.PI + (r0() - .5) * .08, e: .88 + r0() * .28, t: r0(), l: .86 + r0() * .26 }); }
  const penas = new THREE.InstancedMesh(pena(.40), plum(), lug.length); penas.castShadow = penas.receiveShadow = true; penas.frustumCulled = false; g.add(penas); lug.forEach((q, i) => { tinta(c, q.u, q.an); c.multiplyScalar(q.l); penas.setColorAt(i, c); });
  const cab = new THREE.Group(); g.add(cab);
  const mat = (h, r = .5, cc = .4) => new THREE.MeshPhysicalMaterial({ color: h, roughness: r, clearcoat: cc, envMapIntensity: .6 });
  const A = (geo, mt, pai = cab) => { const x = new THREE.Mesh(geo, mt); x.castShadow = x.receiveShadow = true; pai.add(x); return x; };
  const meio = (s) => { const geo = new THREE.ConeGeometry(.155, BICO, 22, 10).rotateZ(-Math.PI / 2).translate(BICO / 2, 0, 0), p = geo.attributes.position; for (let i = 0; i < p.count; i++) { const k = p.getX(i) / BICO; p.setY(i, (s > 0 ? Math.max(p.getY(i), 0) * 1.20 : Math.min(p.getY(i), 0) * .8) + .05 * Math.sin(k * 3.14) * (s > 0 ? 1 : .4)); } geo.computeVertexNormals(); return geo; };
  const bc = A(meio(1), mat('#1b1c22', .35, .8)), bb = A(meio(-1), mat('#24252b', .4, .8)); bc.position.x = bb.position.x = .62;
  const olhos = [1, -1].map(s => { const e = new THREE.Group(); e.position.set(.20, .20, s * .570); cab.add(e); const aro = A(new THREE.SphereGeometry(.205, 28, 20), mat('#0f1b30', .8, 0), e); aro.scale.z = .55; A(new THREE.SphereGeometry(.175, 28, 20), mat('#f1f0ea', .25, 1), e).position.z = s * .03; const i = A(new THREE.SphereGeometry(.122, 24, 16), mat('#3a1c08', .3, 1), e); i.position.set(.045, 0, s * .105); const p = A(new THREE.SphereGeometry(.080, 20, 14), mat('#060505', .15, 1), e); p.position.set(.062, 0, s * .162); const b = new THREE.Mesh(new THREE.SphereGeometry(.020, 8, 8), new THREE.MeshBasicMaterial({ color: '#fff' })); b.position.set(.095, .045, s * .228); e.add(b); const l = A(new THREE.SphereGeometry(.208, 28, 16, 0, 6.2832, 0, 1.45), mat('#16467f', .7, .1), e); l.position.z = s * .03; return { l, s, e }; });
  // crista: leque de penas
  const crista = [0, 1, 2, 3, 4, 5].map(i => { const q = A(pena(.20), plum({ color: i % 2 ? '#2f74b8' : '#1c5698' })); q.position.set(.16 - .13 * i, .74 - .035 * i * i * .5, (i % 2 ? 1 : -1) * .07); q.scale.setScalar(.80 - i * .06); return q; });
  // penas longas: cauda e asas (dobradas ou abertas) numa malha só
  const nA = 2 * (10 + 9 + 11 + 11) + 9, longas = new THREE.InstancedMesh(pena(.105, 5, 26, 7), plum(), nA), cobre = new THREE.InstancedMesh(pena(.26, 0), plum(), 2 * 44); for (const x of [longas, cobre]) { x.castShadow = x.receiveShadow = true; x.frustumCulled = false; g.add(x); }
  // pernas
  const mp = mat('#202126', .5, .5), osso = (a, b) => A(new THREE.CylinderGeometry(b, a, 1, 16).translate(0, .5, 0), mp, g), no = (r) => A(new THREE.SphereGeometry(r, 16, 12), mp, g);
  const esticar = (o, a, b) => { const v = b.clone().sub(a), l = v.length(); o.position.copy(a); o.quaternion.setFromUnitVectors(up, v.normalize()); o.scale.set(1, l, 1); };
  const pernas = [1, -1].map(s => ({ s, coxa: A(new THREE.SphereGeometry(1, 24, 16), new THREE.MeshStandardMaterial({ color: '#8d978f', roughness: .9 }), g), a: osso(.13, .085), j: no(.115), b: osso(.085, .075), t: no(.10), dedos: [-.55, 0, .55, Math.PI].map(an => ({ an, p: osso(.082, .070), n: no(.074), q: osso(.072, .062), u: A(new THREE.ConeGeometry(.062, .26, 12).translate(0, .09, 0), mat('#17181c', .4, .6), g) })) }));
  const M4 = new THREE.Matrix4(), Q = new THREE.Quaternion(), S = V(), X = V(), Y = V(), Z = V(), T = V(), N = V(), P = V();
  const por = (mesh, i, p, dir, normal, l, w) => { X.copy(dir).normalize(); Z.crossVectors(X, normal).normalize(); Y.crossVectors(Z, X); M4.makeBasis(X.clone().multiplyScalar(l), Y.clone().multiplyScalar(l), Z.clone().multiplyScalar(w)); M4.setPosition(p); mesh.setMatrixAt(i, M4); };
  const corL = (mesh, i, h, k = 1) => { mesh.setColorAt(i, c.set(h).multiplyScalar(k)); };
  /* e: { x, y, hx, hy, ang, corpo (inclina para bicar), pisca, abre, arrepia, voo, bate, z, giro, rolo } */
  function pose(e) {
    const voo = e.voo || 0; g.position.set(e.x, e.y, e.z || 0); g.rotation.set(e.rolo || 0, e.giro || 0, 0, 'YXZ');
    const q = e.corpo || 0, a0 = .22 * q, ca = Math.cos(a0), sa = Math.sin(a0), HIP = [2.95, 2.55];
    const B = (x, y) => voo ? V(x, y) : V(HIP[0] + (x - HIP[0]) * ca - (y - HIP[1]) * sa - .42 * q, HIP[1] + (x - HIP[0]) * sa + (y - HIP[1]) * ca - .12 * q);
    const H = voo ? V(-.35, .62) : V(e.hx, e.hy), ang = voo ? Math.PI + .12 + (e.olha || 0) : e.ang;
    const pts = voo ? [V(5.0, .10), V(4.1, .06), V(3.1, .0), V(2.0, -.02), V(1.05, .14), V(.40, .40), H, H.clone().add(V(Math.cos(ang) * .70, Math.sin(ang) * .70))]
      : (() => { const pe = B(2.72, 3.52), pn = B(2.02, 3.92); return [B(6.5, 4.85), B(5.5, 4.35), B(4.45, 3.85), pe.clone().lerp(B(3.5, 3.6), .45), pe.clone().add(V(-.35, .12)).lerp(H, .04), pn.lerp(H, .42), H, H.clone().add(V(Math.cos(ang) * .70, Math.sin(ang) * .70))]; })();
    const cv = new THREE.CatmullRomCurve3(pts, false, 'centripetal'), R = voo ? [.10, .46, .92, 1.12, 1.02, .84, .80, .05] : [.12, .62, 1.22, 1.46, 1.34, .96, .80, .05], NS = R.length - 1, UC = (NS - 1) / NS;
    const raio = (u) => { const a = u * NS, k = Math.min(NS - 1, Math.floor(a)), f = a - k; if (u > UC) { const s = (u - UC) / (1 - UC); return .80 * Math.sqrt(Math.max(0, 1 - s * s)); } return lerp(R[k], R[k + 1], f * f * (3 - 2 * f)); };
    for (let i = 0; i < NU; i++) {
      const u = i / (NU - 1); cv.getPoint(u, P); cv.getTangent(u, T); N.set(T.y, -T.x, 0); const r = i === 0 ? 0 : raio(u);
      for (let j = 0; j < NV; j++) { const an = j / (NV - 1) * Math.PI * 2 - Math.PI, cy = Math.cos(an), sz = Math.sin(an); tinta(c, u, an); const k = u < .93 ? .55 : .95; m.p(0, i, j, P.x + N.x * cy * r, P.y + N.y * cy * r, sz * r * .93, c.r * k, c.g * k, c.b * k); }
    }
    m.pronto();
    const arr = e.arrepia || 0, nn = V(), dir = V(), pp = V();
    lug.forEach((f, i) => { cv.getPoint(f.u, P); cv.getTangent(f.u, T); N.set(T.y, -T.x, 0); const r = raio(f.u), cy = Math.cos(f.an), sz = Math.sin(f.an); nn.set(N.x * cy, N.y * cy, sz); pp.set(P.x + nn.x * r * .985, P.y + nn.y * r * .985, sz * r * .93 * .985); const dr = (raio(Math.max(0, f.u - .03)) - r) / .03 / cv.getLength() * .9; const lev = .10 + .06 * f.t + .28 * arr; dir.copy(T).multiplyScalar(-1).addScaledVector(nn, lev + clamp(dr, -.9, .9)); const cx = suave(.74, .90, f.u), l = f.e * lerp(.52, .27, cx) * lerp(.7, 1, suave(.08, .3, f.u)); por(penas, i, pp, dir, nn, l, l * lerp(1, .9, cx)); });
    penas.instanceMatrix.needsUpdate = true;
    cab.position.copy(H); cab.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(V(Math.cos(ang), Math.sin(ang)), V(Math.sin(ang), -Math.cos(ang)), V(0, 0, -1)));
    bb.rotation.z = -(e.abre || 0) * .34; bc.rotation.z = (e.abre || 0) * .12;
    for (const o of olhos) o.l.rotation.set(0, 0, lerp(.55, -.95, clamp(e.pisca || 0)));
    crista.forEach((p, i) => { p.rotation.set(0, 0, Math.PI - .30 - i * .10 - arr * .75 + (voo ? .22 : 0)); });
    /* asas */
    let n = 0, nc = 0; const bat = e.bate || 0;
    for (const s of [1, -1]) {
      if (!voo) { // dobrada: penas longas em leque estreito encostadas no lado do corpo
        const o = B(2.62, 4.15), eixo = B(6.6, 4.62).sub(B(2.62, 4.15)).normalize(), fora = V(.10, .22, s).normalize(), baixo = V().crossVectors(eixo, V(0, 0, 1)).normalize(); if (baixo.y > 0) baixo.negate();
        const lado = (k, h) => { const x = clamp(k), zz = 1.22 * Math.sqrt(Math.max(.08, 1 - Math.pow((x - .22) * 1.15, 2))); return o.clone().addScaledVector(eixo, x * 3.0).addScaledVector(baixo, h).add(V(0, 0, s * (zz + .10 * Math.sin(clamp(h / 1.3) * 3.1)))); };
        const L = (k, h, l, w, hx, kk, camada, ab = 0) => { const p = lado(k, h); p.z += s * camada; por(longas, n, p, eixo.clone().addScaledVector(baixo, ab).add(V(0, 0, -s * .13)), fora, l, w); corL(longas, n++, hx, kk); };
        for (let k = 0; k < 10; k++) L(.34 + k * .035, .30 + (9 - k) * .055, 2.7 + k * .06, 3.0, '#1c5a9c', .85 + .02 * k, .015 + k * .006, .05 - k * .010);
        for (let k = 0; k < 9; k++) L(.18 + k * .03, .98 - k * .035, 1.9, 3.1, '#2264a8', .95, .075 + k * .006, .10 - k * .012);
        for (let k = 0; k < 11; k++) L(.03 + k * .052, .86 + .10 * Math.sin(k / 10 * 3.1), 1.15, 2.4, k % 3 === 1 ? '#7f8c94' : '#1f62a6', 1, .135 + (k % 2) * .012, .18);
        for (let k = 0; k < 11; k++) L(.0 + k * .055, .48 + .06 * Math.sin(k / 10 * 3.1), 1.05, 2.4, '#1b5798', .95 + .1 * (k % 2), .185 + (k % 2) * .012, .14);
        for (let k = 0; k < 44; k++) { const f = Math.floor(k / 11), p = lado((k % 11) * .06 - .02 + (f % 2) * .03, .02 + f * .20 + .10 * Math.sin((k % 11) / 10 * 3.1)); p.z += s * (.235 - f * .012); por(cobre, nc, p, eixo.clone().addScaledVector(baixo, .20).add(V(0, 0, -s * .10)), fora, .60, .62); corL(cobre, nc++, ['#2469b0', '#1d5b9d', '#2a72ba', '#1b5594'][(k * 7 + f) % 4], .9 + .2 * ((k * 13) % 7) / 7); }
      } else { // aberta: braço e mão com leque de penas; bat = ângulo da batida
        const om = V(.9, .55, s * .72), a1 = bat, a2 = bat * 1.25 - .22 * (e.dob || 0), e1 = V(-.10, Math.sin(a1), s * Math.cos(a1)).normalize(), pu = om.clone().addScaledVector(e1, 2.3), e2 = V(.22, Math.sin(a2), s * Math.cos(a2)).normalize(), tras = V(1, -.10, 0), nor = V().crossVectors(e1, tras).multiplyScalar(-s).normalize(); if (nor.y < 0) nor.negate();
        for (let k = 0; k < 10; k++) { const f = k / 9, p = pu.clone().addScaledVector(e2, f * 1.15), ang2 = lerp(.25, 1.18, f); por(longas, n, p, tras.clone().multiplyScalar(Math.cos(ang2)).addScaledVector(e2, Math.sin(ang2)), nor, lerp(2.0, 2.9, Math.sin(f * 2.2)), 3.1); corL(longas, n++, '#1c5a9c', .9); }
        for (let k = 0; k < 9; k++) { const f = k / 8; por(longas, n, om.clone().addScaledVector(e1, .15 + f * 2.2), tras.clone().addScaledVector(e1, .10 + .18 * f), nor, 1.95, 3.4); corL(longas, n++, '#2264a8', 1); }
        for (let k = 0; k < 11; k++) { const f = k / 10; por(longas, n, (f < .6 ? om.clone().addScaledVector(e1, f / .6 * 2.3) : pu.clone().addScaledVector(e2, (f - .6) / .4 * 1.1)).addScaledVector(nor, .05), tras.clone().addScaledVector(f < .6 ? e1 : e2, .12 + .5 * f), nor, 1.25, 3.0); corL(longas, n++, '#2a72ba', 1); }
        for (let k = 0; k < 11; k++) { const f = k / 10; por(longas, n, (f < .6 ? om.clone().addScaledVector(e1, f / .6 * 2.3) : pu.clone().addScaledVector(e2, (f - .6) / .4 * 1.1)).addScaledVector(nor, -.05), tras.clone().addScaledVector(f < .6 ? e1 : e2, .12 + .5 * f), nor, 1.05, 3.0); corL(longas, n++, '#9aa6ab', 1); }
        for (let k = 0; k < 44; k++) { const f = (k % 22) / 21, b = Math.floor(k / 22); por(cobre, nc, (f < .62 ? om.clone().addScaledVector(e1, f / .62 * 2.3) : pu.clone().addScaledVector(e2, (f - .62) / .38 * 1.05)).add(V(-.10 + b * .24, 0, 0)).addScaledVector(nor, .10 - b * .02), tras.clone().addScaledVector(f < .62 ? e1 : e2, .15 + .4 * f), nor, .62, .66); corL(cobre, nc++, ['#2469b0', '#1d5b9d', '#2a72ba'][k % 3]); }
      }
    }
    const rc = voo ? V(4.4, .10) : B(6.1, 4.62), dc = voo ? V(1, .02, 0) : B(8.2, 5.35).sub(rc).normalize(); for (let k = 0; k < 9; k++) { const o = k - 4; por(longas, n, rc.clone().add(V(0, -Math.abs(o) * .025, o * .07)), dc.clone().add(V(0, 0, o * (voo ? .13 : .035))), V(-.15, 1, o * .05), 2.6 - Math.abs(o) * .10, 3.4); corL(longas, n++, '#1f62a6', .95); }
    for (const x of [longas, cobre]) { x.instanceMatrix.needsUpdate = true; x.instanceColor.needsUpdate = true; }
    for (const p of pernas) {
      const vis = !voo; for (const o of [p.coxa, p.a, p.j, p.b, p.t, ...p.dedos.flatMap(k => [k.p, k.n, k.q, k.u])]) o.visible = vis; if (!vis) continue;
      const h = B(3.0, 2.75), jo = V(2.86 - .10 * q, 1.32, p.s * .60), to = V(2.25, .11, p.s * .70), no2 = h.clone().setZ(p.s * .60).lerp(jo, .38);
      p.coxa.position.copy(h).setZ(p.s * .62).lerp(jo, .20); p.coxa.scale.set(.46, .80, .42); p.coxa.rotation.z = .2 + a0; esticar(p.a, no2, jo); p.j.position.copy(jo); esticar(p.b, jo, to); p.t.position.copy(to);
      for (const k of p.dedos) { const dir = V(-Math.cos(k.an), 0, Math.sin(k.an)), l = k.an > 2 ? .28 : .36, m1 = to.clone().addScaledVector(dir, l).setY(.12), m2 = to.clone().addScaledVector(dir, l * 1.85).setY(.075), m3 = m2.clone().addScaledVector(dir, .15).setY(.012); esticar(k.p, to, m1); k.n.position.copy(m1); esticar(k.q, m1, m2); k.u.position.copy(m2); k.u.quaternion.setFromUnitVectors(up, m3.sub(m2).normalize()); }
    }
  }
  return { g, pose };
}

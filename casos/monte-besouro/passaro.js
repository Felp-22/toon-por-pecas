/* Gaio-azul: corpo contínuo (cauda, corpo, pescoço, cabeça) refeito a cada instante, com penas em escama. Olha para -x. */
import * as THREE from 'three';
import { Malha, clamp, lerp, suave, fbm, ruido, cor } from './util.js';
const V = (x, y, z = 0) => new THREE.Vector3(x, y, z), up = V(0, 1, 0);
export const BICO = 1.12;
/* manchas azuis em forma de pena: [posição no corpo, ângulo, meio comprimento, meia largura] */
const PENAS = [[.40, 1.75, .045, .22], [.46, 1.95, .040, .20], [.52, 1.80, .042, .24], [.35, 1.98, .040, .20], [.57, 2.10, .034, .22], [.43, 2.30, .036, .16], [.49, 2.42, .030, .15], [.30, 1.78, .040, .22], [.715, 1.95, .036, .46], [.775, 2.30, .018, .55], [.850, 2.45, .016, .50]];
export function criarPassaro() {
  const g = new THREE.Group(), NU = 210, NV = 108, m = new Malha([{ nu: NU, nv: NV, inv: true }]);
  const pena = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .78, envMapIntensity: .6 }), corpo = new THREE.Mesh(m.geo, pena); corpo.castShadow = corpo.receiveShadow = true; corpo.frustumCulled = false; g.add(corpo);
  const AZ = cor('#19518c'), AE = cor('#103c70'), CI = cor('#757f73'), BR = cor('#69736a'), PR = cor('#14161c'), c = cor('#000'), d = cor('#000');
  const cab = new THREE.Group(); g.add(cab);
  const mat = (h, r = .5, cc = .4) => new THREE.MeshPhysicalMaterial({ color: h, roughness: r, clearcoat: cc, envMapIntensity: .6 });
  const A = (geo, mt, pai = cab) => { const x = new THREE.Mesh(geo, mt); x.castShadow = x.receiveShadow = true; pai.add(x); return x; };
  // bico em duas partes, ponta em +x local
  const meio = (s) => { const geo = new THREE.ConeGeometry(.17, BICO, 20, 8).rotateZ(-Math.PI / 2).translate(BICO / 2, 0, 0), p = geo.attributes.position; for (let i = 0; i < p.count; i++) { const k = p.getX(i) / BICO; p.setY(i, (s > 0 ? Math.max(p.getY(i), 0) * 1.15 : Math.min(p.getY(i), 0) * .8) - .10 * k * k * (s > 0 ? 1 : .8) + .10 * k * k); } geo.computeVertexNormals(); return geo; };
  const bc = A(meio(1), mat('#1b1c22', .35, .8)), bb = A(meio(-1), mat('#24252b', .4, .8)); bc.position.x = bb.position.x = .55;
  const olhos = [1, -1].map(s => { const e = new THREE.Group(); e.position.set(.24, .15, s * .58); cab.add(e); A(new THREE.SphereGeometry(.155, 28, 20), mat('#f1f0ea', .25, 1), e); const i = A(new THREE.SphereGeometry(.105, 24, 16), mat('#3a1c08', .3, 1), e); i.position.set(.045, 0, s * .075); const p = A(new THREE.SphereGeometry(.068, 20, 14), mat('#060505', .15, 1), e); p.position.set(.062, 0, s * .125); const b = new THREE.Mesh(new THREE.SphereGeometry(.018, 8, 8), new THREE.MeshBasicMaterial({ color: '#fff' })); b.position.set(.09, .04, s * .185); e.add(b); const l = A(new THREE.SphereGeometry(.178, 28, 16, 0, 6.2832, 0, 1.45), mat('#113f78', .7, .1), e); return { l, s }; });
  // crista
  const pn = new THREE.SphereGeometry(1, 14, 10); const crista = []; for (let i = 0; i < 2; i++) { const q = A(new THREE.SphereGeometry(1, 24, 16).translate(0, .8, 0), mat(i ? '#19518c' : '#2263a3', .75, 0)); q.position.set(.10 - .30 * i, .62 - .05 * i, i ? .05 : -.05); q.scale.set(.14, .47 - i * .06, .06); crista.push(q); }
  // asas dobradas: fileiras de penas
  const asas = [1, -1].map(s => { const w = new THREE.Group(); g.add(w); const cores = ['#1a5594', '#164a84', '#6f7780', '#103b6c', '#c3c9cd']; let n = 0; for (let f = 0; f < 5; f++) for (let k = 0; k < 9; k++) { const q = A(pn, mat(cores[(f === 2 && k % 2) ? 2 : f === 3 && k > 6 ? 4 : f % 2 ? 1 : (k % 4 === 3 ? 3 : 0)], .75, 0), w); const L = .46 + f * .12; q.scale.set(L, .24 - f * .012, .045); q.position.set(-.75 + k * .34 + f * .28, .62 - f * .24 - k * .05, s * (.02 - f * .012 + (n++ % 2) * .012 + .10 * Math.sin((k + 1) / 10 * Math.PI))); q.rotation.z = -.20 - f * .03; } return { w, s }; });
  const cauda = [0, 1, 2, 3, 4].map(i => { const q = A(pn, mat(i % 2 ? '#103b6c' : '#1a5594', .75, 0), g); q.scale.set(1.6, .05, .24); return q; });
  // pernas
  const mp = mat('#202126', .5, .5), osso = (a, b) => A(new THREE.CylinderGeometry(b, a, 1, 16).translate(0, .5, 0), mp, g), no = (r) => A(new THREE.SphereGeometry(r, 16, 12), mp, g);
  const esticar = (o, a, b) => { const v = b.clone().sub(a), l = v.length(); o.position.copy(a); o.quaternion.setFromUnitVectors(up, v.normalize()); o.scale.set(1, l, 1); };
  const pernas = [1, -1].map(s => ({ s, coxa: A(new THREE.SphereGeometry(1, 24, 16), new THREE.MeshStandardMaterial({ color: '#c6ccd0', roughness: .9 }), g), a: osso(.13, .085), j: no(.115), b: osso(.085, .075), t: no(.10), dedos: [-.55, 0, .55, Math.PI].map(an => ({ an, p: osso(.082, .070), n: no(.074), q: osso(.072, .062), u: A(new THREE.SphereGeometry(.072, 14, 10), mat('#17181c', .4, .6), g) })) }));
  /* e: { x, y (altura do salto), hx, hy, ang (direção do bico), pisca, abre } coordenadas relativas a x */
  function pose(e) {
    g.position.set(e.x, e.y, 0); const H = V(e.hx, e.hy);
    const recuo = e.corpo || 0;
    const cv = new THREE.CatmullRomCurve3([V(6.9, 5.1), V(5.6, 4.45 - recuo * .06), V(4.6, 3.85 - recuo * .08), V(3.50, 3.48 - recuo * .10), V(2.62, 3.72 - recuo * .10), V(2.02, 4.22 - recuo * .06), V(lerp(1.28, H.x + .80, .5), lerp(4.36, H.y + 1.08, .5)), H, H.clone().add(V(Math.cos(e.ang) * .64, Math.sin(e.ang) * .64))], false, 'centripetal');
    const R = [.10, .60, 1.22, 1.42, 1.02, .56, .42, .76, .05], NS = R.length - 1, UC = (NS - 1) / NS, T = new THREE.Vector3(), N = new THREE.Vector3(), P = new THREE.Vector3();
    for (let i = 0; i < NU; i++) {
      const u = i / (NU - 1), a = u * NS, k = Math.min(NS - 1, Math.floor(a)), f = a - k; cv.getPoint(u, P); cv.getTangent(u, T); N.set(T.y, -T.x, 0);
      let r = i === 0 ? 0 : lerp(R[k], R[k + 1], f * f * (3 - 2 * f)); if (k === NS - 2) { const d = (1 - f) * 1.35, es = .78 * Math.sqrt(Math.max(0, 1 - Math.pow(d / .84, 2))), tu = lerp(R[k], .44, suave(0, .45, f)), h = clamp(.5 + .5 * (es - tu) / .16); r = lerp(tu, es, h) + .16 * h * (1 - h); }
      if (u > UC) { const q = (u - UC) / (1 - UC); r = .78 * Math.sqrt(Math.max(0, 1 - q * q)); }
      for (let j = 0; j < NV; j++) {
        const an = j / (NV - 1) * Math.PI * 2 - Math.PI, cy = Math.cos(an), sz = Math.sin(an);
        const lin = u * 46, col = an / 6.2832 * 20 + (Math.floor(lin) % 2) * .5, fx = lin - Math.floor(lin), fy = (col - Math.floor(col) - .5) * 2, esc = u < .8 ? .016 * r * (1 - fx) * (1 - fy * fy) * (1 - suave(.7, .8, u)) : 0;
        const rr = r + esc, x = P.x + N.x * cy * rr, y = P.y + N.y * cy * rr, z = sz * rr * .93;
        const bo = cy + .10 * (fbm(u * 5, Math.abs(sz) * 2) - .5) + lerp(.02, .22, suave(.62, .86, u)), af = Math.abs(an); let mancha = 0; for (const q of PENAS) { const du = (u - q[0]) / q[2], da = (af - q[1]) / q[3], e = du * du + da * da * (1 + .5 * du) + .9 * (fbm(u * 46, an * 3.2) - .5); if (e < 1.2) mancha = Math.max(mancha, 1 - suave(.80, 1.05, e)); } const azul = Math.max(suave(-.05, .07, bo), mancha * .9); const nn = .97 + .10 * (fbm(u * 14, an * 2.4) - .5) - .07 * (u < .8 ? fx * (1 - fy * fy) : 0);
        c.copy(CI).lerp(BR, suave(.5, .75, u)).lerp(d.copy(AZ).lerp(AE, .35 * ruido(u * 20, an * 3)), azul); const colar = 0 * suave(.035, .015, Math.abs(u - .735 - .02 * cy)) * suave(.35, -.1, cy + .0); c.lerp(PR, colar * .55 * (1 - suave(-.2, -.75, cy))); c.multiplyScalar(nn);
        m.p(0, i, j, x, y, z, c.r, c.g, c.b);
      }
    }
    m.pronto();
    cab.position.copy(H); cab.rotation.set(0, 0, 0); cab.rotation.order = 'ZYX'; // bico aponta para e.ang; lado de cima da cabeça fica para fora
    cab.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(V(Math.cos(e.ang), Math.sin(e.ang)), V(Math.sin(e.ang), -Math.cos(e.ang)), V(0, 0, -1)));
    bb.rotation.z = -(e.abre || 0) * .30; bc.rotation.z = (e.abre || 0) * .12;
    for (const o of olhos) o.l.rotation.set(0, 0, lerp(.55, -.95, clamp(e.pisca || 0)) );
    crista.forEach((q, i) => { q.rotation.z = 1.50 + i * .06 - (e.arrepia || 0) * .35; });
    for (const a of asas) { a.w.position.set(3.05, 4.05 - recuo * .15, a.s * 1.34); a.w.rotation.set(a.s * .10, 0, .10 + (e.asa || 0) * .15); }
    cauda.forEach((q, i) => { q.position.set(7.0, 5.0 - i * .02, (i - 2) * .20); q.rotation.set(0, -(i - 2) * .10, .16); });
    for (const p of pernas) {
      const q = V(2.75, 2.60 - recuo * .12, p.s * .56), jo = V(2.72, 1.32, p.s * .60), to = V(2.18, .11, p.s * .70), no2 = V(2.74, 2.0, p.s * .58);
      p.coxa.position.lerpVectors(q, jo, .22); p.coxa.scale.set(.40, .72, .38); p.coxa.rotation.z = .2; esticar(p.a, no2, jo); p.j.position.copy(jo); esticar(p.b, jo, to); p.t.position.copy(to);
      for (const k of p.dedos) { const dir = V(-Math.cos(k.an), 0, Math.sin(k.an)), l = k.an > 2 ? .28 : .36, m1 = to.clone().addScaledVector(dir, l).setY(.12), m2 = to.clone().addScaledVector(dir, l * 1.85).setY(.075), m3 = m2.clone().addScaledVector(dir, .15).setY(.012); esticar(k.p, to, m1); k.n.position.copy(m1); esticar(k.q, m1, m2); k.u.position.copy(m2); k.u.quaternion.setFromUnitVectors(up, m3.sub(m2).normalize()); }
    }
  }
  return { g, pose };
}

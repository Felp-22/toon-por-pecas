/* Peças do caso ce-ta-chapado: blocos facetados, personagens com braços por IK e celular preso à mão. */
import { THREE } from '../../nucleo/core.js';
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const cache = new Map();
export const MATS = [];
export function M(c, o = {}) {
  const k = c + JSON.stringify(o); if (cache.has(k)) return cache.get(k);
  const m = o.luz ? new THREE.MeshBasicMaterial({ color: c }) : new THREE.MeshStandardMaterial({ color: c, roughness: o.r ?? .82, metalness: 0, flatShading: !o.liso, emissive: o.em || '#000', emissiveIntensity: o.ei ?? 1 });
  MATS.push(m); cache.set(k, m); return m;
}
function por(geo, c, o = {}) {
  const m = new THREE.Mesh(geo, c.isMaterial ? c : M(c, o.mat)); m.castShadow = o.sombra !== false; m.receiveShadow = true;
  if (o.p) m.position.set(...o.p); if (o.r) m.rotation.set(...o.r); if (o.s) m.scale.set(...o.s); if (o.em) o.em.add(m); return m;
}
export const cx = (w, h, d, c, o) => por(new THREE.BoxGeometry(w, h, d), c, o);
export const pedra = (r, c, o = {}) => por(new THREE.IcosahedronGeometry(r, o.det ?? 1), c, o);
export const cil = (a, b, h, c, o = {}) => por(new THREE.CylinderGeometry(a, b, h, o.n || 10), c, o);
export const grupo = (pai, p, r) => { const g = new THREE.Group(); if (p) g.position.set(...p); if (r) g.rotation.set(...r); if (pai) pai.add(g); return g; };
/* loft: anéis [y, rx, rz, zc, xc] de baixo para cima; quad = quão quadrado (2 = elipse) */
export function loftGeo(aneis, N = 12, quad = 2.4) {
  const P = [], I = []; const f = v => Math.sign(v) * Math.pow(Math.abs(v), 2 / quad);
  for (const [y, rx, rz, zc = 0, xc = 0] of aneis) for (let j = 0; j < N; j++) { const a = (j + .5) / N * Math.PI * 2; P.push(xc + f(Math.cos(a)) * rx, y, zc + f(Math.sin(a)) * rz); }
  for (let i = 0; i < aneis.length - 1; i++) for (let j = 0; j < N; j++) { const a = i * N + j, b = i * N + (j + 1) % N, c = a + N, d = b + N; I.push(a, c, b, b, c, d); }
  const tampa = (i, cima) => { const [y, , , zc = 0, xc = 0] = aneis[i], k = P.length / 3; P.push(xc, y, zc); for (let j = 0; j < N; j++) { const a = i * N + j, b = i * N + (j + 1) % N; cima ? I.push(a, k, b) : I.push(a, b, k); } };
  tampa(0, false); tampa(aneis.length - 1, true);
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setIndex(I); g.computeVertexNormals(); return g;
}
export const loft = (an, c, o = {}) => por(loftGeo(an, o.n || 12, o.q || 2.4), c, o);

/* brilho de lanterna (sprite) */
function texBrilho() {
  const c = document.createElement('canvas'); c.width = c.height = 256; const x = c.getContext('2d');
  let g = x.createRadialGradient(128, 128, 0, 128, 128, 128); g.addColorStop(0, 'rgba(255,250,210,1)'); g.addColorStop(.12, 'rgba(255,240,170,.75)'); g.addColorStop(.35, 'rgba(255,225,140,.2)'); g.addColorStop(1, 'rgba(255,220,130,0)');
  x.fillStyle = g; x.fillRect(0, 0, 256, 256); x.globalCompositeOperation = 'lighter';
  g = x.createLinearGradient(0, 0, 256, 0); g.addColorStop(0, 'rgba(255,240,190,0)'); g.addColorStop(.5, 'rgba(255,245,210,.8)'); g.addColorStop(1, 'rgba(255,240,190,0)'); x.fillStyle = g; x.fillRect(0, 126, 256, 4);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
const TB = texBrilho();
const matBrilho = new THREE.SpriteMaterial({ map: TB, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true });

/* olho com veias */
function texOlho() {
  const c = document.createElement('canvas'); c.width = 512; c.height = 256; const x = c.getContext('2d'); x.fillStyle = '#f7d3cb'; x.fillRect(0, 0, 512, 256);
  x.strokeStyle = '#dc6f6b'; let s = 5; const R = () => (s = s * 16807 % 2147483647) / 2147483647;
  for (const l of [-1, 1]) for (let i = 0; i < 7; i++) { let px = 128 + l * 100, py = 60 + i * 22; x.lineWidth = 2.6; x.beginPath(); x.moveTo(px, py); for (let k = 0; k < 4; k++) { px -= l * (10 + R() * 9); py += (128 - py) * .16 + (R() - .5) * 13; x.lineTo(px, py); x.lineWidth = 2; } x.stroke(); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
const matOlho = new THREE.MeshStandardMaterial({ map: texOlho(), roughness: .55, flatShading: true }); MATS.push(matOlho);

/* membro: malha de altura 1 esticada entre dois pontos */
const UP = V(0, 1, 0);
function membro(an, c, pai, o) { const m = loft(an, c, { n: 8, q: 2.3, em: pai, ...o }); m.userData.liga = (a, b) => { const d = b.clone().sub(a); m.position.copy(a); m.scale.set(1, d.length(), 1); m.quaternion.setFromUnitVectors(UP, d.normalize()); }; return m; }
export function ik(o, alvo, l1, l2, polo) { // cotovelo; devolve [cotovelo, punho]
  const d = alvo.clone().sub(o); const L = Math.min(d.length(), (l1 + l2) * .999); d.normalize(); const a = (l1 * l1 - l2 * l2 + L * L) / (2 * L), h = Math.sqrt(Math.max(0, l1 * l1 - a * a));
  const n = polo.clone().sub(d.clone().multiplyScalar(polo.dot(d))).normalize(); return [o.clone().addScaledVector(d, a).addScaledVector(n, h), o.clone().addScaledVector(d, L)];
}
/* mão aberta: punho na origem, dedos em +y, palma em +z */
function maoLivre(pele, pai) {
  const g = grupo(pai); loft([[-.03, .06, .05], [.05, .09, .055], [.15, .1, .05], [.19, .085, .045]], pele, { n: 8, em: g }); g.dedos = [];
  for (let i = 0; i < 4; i++) { const d = grupo(g, [-.069 + i * .046, .17, 0]); cx(.038, .1, .05, pele, { p: [0, .045, 0], em: d }); const e = grupo(d, [0, .09, 0]); cx(.034, .075, .044, pele, { p: [0, .034, 0], em: e }); g.dedos.push([d, e, (i - 1.5)]); }
  g.pol = grupo(g, [.085, .05, .02], [0, 0, -.7]); cx(.045, .13, .05, pele, { p: [0, .06, 0], em: g.pol });
  g.fecha = u => { for (const [d, e, k] of g.dedos) { d.rotation.set(u * 1.3, 0, -k * .1 * (1 - u)); e.rotation.x = u * 1.4; } g.pol.rotation.set(u * .8, 0, -.7 + u * .5); }; return g;
}
/* celular na mão: origem no centro do aparelho, traseira (câmeras e lanterna) em +z; a mão entra por -x */
function celular(pele, corC, pai, acesa) {
  const g = grupo(pai); const w = .27, h = .52;
  cx(w, h, .035, corC, { em: g, mat: { r: .45 } }); cx(w - .03, h - .03, .006, '#8fd3ff', { p: [0, 0, -.019], em: g, mat: { luz: 1 } });
  cx(.15, .17, .014, '#1c1f52', { p: [-.045, .155, .023], em: g });
  for (const y of [.195, .118]) { cil(.031, .031, .022, '#0c0d1c', { p: [-.078, y, .034], r: [Math.PI / 2, 0, 0], em: g }); pedra(.01, '#9fc0ff', { p: [-.085, y + .008, .047], em: g, mat: { luz: 1 } }); }
  const luz = cil(.03, .03, .016, acesa ? '#fffbd8' : '#aeb4cc', { p: [-.004, .19, .034], r: [Math.PI / 2, 0, 0], em: g, n: 12, mat: acesa ? { luz: 1 } : {} });
  pedra(.022, '#7d86ff', { p: [.06, -.06, .018], s: [1, 1, .4], em: g });
  // pegada: palma na borda, quatro dedos na traseira, polegar na tela
  loft([[-.2, .055, .05], [-.1, .06, .065], [.05, .055, .06], [.1, .04, .045]], pele, { n: 8, p: [-.165, -.07, -.012], em: g });
  for (let i = 0; i < 4; i++) { const y = .015 - i * .062; cx(.15, .052, .046, pele, { p: [-.105, y, .038], r: [0, 0, -.06], em: g }); pedra(.03, pele, { p: [-.03, y - .005, .036], s: [1, .85, .75], em: g }); }
  cx(.13, .05, .045, pele, { p: [-.1, .02, -.04], r: [0, 0, .5], em: g });
  g.punho = V(-.185, -.27, -.03);
  if (acesa) {
    g.brilho = new THREE.Sprite(matBrilho.clone()); g.brilho.position.set(-.004, .19, .1); g.brilho.scale.set(.6, .6, 1); g.add(g.brilho);
    g.ponto = new THREE.PointLight('#ffe9a8', .5, 2.6, 1.3); g.ponto.position.set(.02, .24, .42); g.add(g.ponto);
  }
  return g;
}

/* ---------------- personagem ----------------
   pose(p): x,z,y,ry,rx (deitado), lean, torce, sobe | cab:[pitch,yaw,roll] | olhar:[x,y] | palp (-.7 arregalado, 0 caído, .6 fechado) | olho (escala)
   sob:[altura, angulo] | boca 0..1 | largura | cel:{p,r} no espaço do tronco, ou ouvido 0..1 | mao:{p,r,f} mão esquerda, ou null (pendurada) */
export function personagem(E) {
  const g = new THREE.Group(), up = grupo(g, [0, .92, 0]); const pele = E.pele;
  // pernas
  for (const s of [-1, 1]) { loft([[0, .15, .16], [.05, .17, .18], [.5, .17, .18], [.86, .2, .21]], E.calca, { n: 8, p: [s * .19, .08, 0], em: g }); cx(.27, .16, .5, E.tenis, { p: [s * .2, .08, .08], em: g }); cx(.28, .05, .52, '#ffffff', { p: [s * .2, .025, .08], em: g }); }
  loft([[-.1, .36, .22], [.04, .4, .26], [.1, .39, .25]], E.calca, { em: up });
  // tronco
  loft([[-.03, .43, .29], [.03, .445, .3], [.09, .43, .29], [.34, .385, .255], [.6, .43, .27], [.76, .38, .24], [.86, .2, .17]], E.camisa, { n: 12, em: up });
  loft([[-.045, .45, .305], [.0, .455, .31]], E.camisa2, { n: 12, em: up }); loft([[.82, .2, .175], [.875, .165, .15]], E.camisa2, { n: 12, em: up });
  if (E.faixa) loft([[.43, .409, .27], [.55, .432, .282]], E.faixa, { n: 12, em: up });
  if (E.raio) { const r = grupo(up, [.2, .56, .275], [0, .25, .35]); cx(.13, .03, .02, '#fff', { em: r }); cx(.08, .03, .02, '#fff', { p: [.02, -.05, 0], em: r }); }
  loft([[.8, .13, .13], [1.0, .14, .14]], pele, { n: 8, em: up });
  // cabeça (origem na base do queixo/pescoço)
  const C = grupo(up, [0, .9, .02]); C.rotation.order = 'YXZ';
  loft([[-.01, .15, .15, .07], [.06, .27, .27, .04], [.2, .375, .355, .01], [.4, .43, .4], [.6, .445, .41], [.8, .41, .385], [.95, .28, .27], [1.0, .12, .12]], pele, { n: 12, q: 2.5, em: C });
  for (const s of [-1, 1]) { pedra(.1, E.pele2, { p: [s * .45, .42, -.02], s: [.55, 1.15, .85], em: C }); pedra(.055, E.pele3, { p: [s * .485, .42, .02], s: [.5, 1.1, .8], em: C }); }
  loft([[0, .06, .06, .06], [.045, .088, .085, .075], [.1, .066, .065, .05], [.25, .036, .035, 0]], E.pele2, { n: 6, q: 2.2, p: [0, .3, .375], em: C });
  // olhos
  const olhos = [], sob = [];
  for (const s of [-1, 1]) {
    const o = grupo(C, [s * .19, .53, .335]); por(new THREE.SphereGeometry(.15, 14, 10), matOlho, { em: o, s: [1.05, 1, .8] });
    const iris = grupo(o); pedra(.078, '#14101f', { p: [0, 0, .112], s: [1, 1.05, .42], em: iris, det: 2, mat: { r: .3 } }); pedra(.021, '#ffffff', { p: [.026, .034, .146], em: iris, mat: { luz: 1 } }); pedra(.01, '#ffffff', { p: [-.022, -.026, .146], em: iris, mat: { luz: 1 } });
    const pa = grupo(o); por(new THREE.SphereGeometry(.166, 14, 6, 0, Math.PI * 2, 0, Math.PI / 2), E.palp, { em: pa, s: [1.05, 1, .97] }); pa.children[0].material.side = THREE.DoubleSide;
    const pb = grupo(o); por(new THREE.SphereGeometry(.162, 14, 6, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), E.palp2, { em: pb, s: [1.05, 1, .85] }); pb.children[0].material.side = THREE.DoubleSide;
    olhos.push({ o, iris, pa, pb, s }); const b = grupo(C, [s * .2, .76, .425]); cx(.23, .055, .05, E.cabelo, { em: b }); cx(.08, .045, .045, E.cabelo, { p: [-s * .11, .005, 0], em: b }); sob.push([b, s]);
  }
  // boca
  const B = grupo(C, [0, .165, .36]); const fechada = cx(.2, .02, .05, '#5b2030', { p: [0, 0, .015], em: B }); const ab = grupo(B);
  pedra(.1, '#3a0d1d', { s: [1.15, 1, .42], em: ab, det: 2, p: [0, 0, .005] }); cx(.09, .028, .016, '#fff6ea', { p: [0, .038, .037], em: ab }); pedra(.055, '#d2566a', { p: [0, -.052, .03], s: [1.2, .55, .5], em: ab });
  E.cabeca(C, { cx, pedra, loft, grupo, E });
  // braços
  const OD = V(-.42, .7, 0), OE = V(.42, .7, 0), L1 = .37, L2 = .37; const br = [];
  for (const s of [-1, 1]) {
    const b = { man: membro([[-.12, .1, .1], [.05, .15, .15], [.75, .135, .135], [.8, .13, .13]], E.camisa, up), ante: null };
    b.barra = membro([[.7, .143, .143], [.84, .143, .143]], E.camisa2, up); b.br = membro([[.4, .08, .08], [1.02, .08, .08]], pele, up); b.cot = pedra(.085, pele, { em: up, det: 1 }); b.ante = membro([[0, .082, .082], [.35, .09, .09], [1, .06, .06]], pele, up); br.push(b);
  }
  const cel = celular(pele, E.cel, up, E.acesa), mao = maoLivre(pele, up);
  const ponta = (b, o, e, w) => { b.man.userData.liga(o, e); b.barra.userData.liga(o, e); b.br.userData.liga(o, e); b.ante.userData.liga(e, w); b.cot.position.copy(e); };
  const lerpV = (a, b, u) => a.map((v, i) => v + (b[i] - v) * u);
  g.pose = p => {
    g.position.set(p.x || 0, p.y || 0, p.z || 0); g.rotation.set(p.rx || 0, p.ry || 0, 0); up.rotation.set(p.lean || 0, p.torce || 0, p.cai || 0); up.position.y = .92 + (p.sobe || 0);
    const h = p.cab || [0, 0, 0]; C.rotation.set(h[0], h[1], h[2]); const es = p.estica || 0; C.scale.set(1 - es * .5, 1 + es, 1 - es * .5);
    const ol = p.olhar || [0, 0], oe = p.olho ?? 1, pl = p.palp ?? 0;
    for (const e of olhos) { e.o.scale.setScalar(oe); e.iris.rotation.set(-ol[1], ol[0] + (p.vesgo || 0) * -e.s, 0); e.iris.children[0].scale.set(p.pupila ?? 1, 1.05 * (p.pupila ?? 1), .42); e.iris.children[1].visible = e.iris.children[2].visible = pl < .4; e.pa.rotation.x = pl - .36; e.pb.rotation.x = p.palpB ?? (.5 - Math.max(0, pl) * .8); }
    const so = p.sob || [0, 0]; for (const [b, s] of sob) { b.position.y = .755 + so[0]; b.rotation.z = s * so[1]; }
    const bo = p.boca || 0; fechada.visible = bo < .08; ab.visible = !fechada.visible; ab.scale.set((p.largura ?? 1) * (1 - bo * .12), .25 + bo * .95, 1); fechada.scale.x = p.largura ?? 1; fechada.rotation.z = p.torta || 0;
    // celular: no espaço do tronco; no ouvido acompanha a cabeça
    C.updateMatrix(); const c0 = p.cel || { p: [-.12, .5, .5], r: [0, 0, .06] }, u = p.ouvido || 0;
    const q0 = new THREE.Quaternion().setFromEuler(new THREE.Euler(...c0.r)), P0 = V(...c0.p);
    if (u > 0) { const P1 = V(-.53, .4, .12).applyMatrix4(C.matrix), q1 = new THREE.Quaternion().setFromRotationMatrix(C.matrix.clone().extractRotation(C.matrix)).multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(.12, -.95, .1))); P0.lerp(P1, u); P0.z += Math.sin(u * Math.PI) * .15; q0.slerp(q1, u); }
    cel.position.copy(P0); cel.quaternion.copy(q0); const w = cel.punho.clone().applyQuaternion(q0).add(P0);
    const [e1, w1] = ik(OD, w, L1, L2, V(-.7, -.8, -.25)); cel.position.add(w1.clone().sub(w)); ponta(br[0], OD, e1, w1);
    // mão esquerda
    const m = p.mao || { p: [.56, .02, .06], r: null, f: .45 }; const [e2, w2] = ik(OE, V(...m.p), L1, L2, V(.55, m.polo ?? -.5, -.8)); ponta(br[1], OE, e2, w2); mao.position.copy(w2);
    if (m.r) mao.rotation.set(...m.r); else { mao.quaternion.setFromUnitVectors(UP, w2.clone().sub(e2).normalize()); mao.rotateY(-1.2); } mao.fecha(m.f ?? .4);
    if (cel.brilho) { const k = p.brilho ?? 1; cel.brilho.scale.set(.46 * k, .46 * k, 1); cel.ponto.intensity = (p.luz ?? 1) * .55; }
  };
  g.mao = mao; g.cab = C; g.cel = cel; g.up = up; return g;
}
const cachos = (C, { pedra, loft, E }) => {
  loft([[.5, .455, .3, -.15], [.7, .47, .36, -.09], [.88, .44, .39, -.04], [1.03, .3, .29, -.02], [1.08, .12, .12]], E.cabelo, { n: 12, em: C });
  let s = 11; const R = () => (s = s * 16807 % 2147483647) / 2147483647;
  const bola = (x, y, z, r) => pedra(r, R() > .5 ? E.cabelo : E.cabelo2, { p: [x, y, z], r: [R() * 3, R() * 3, R() * 3], em: C, det: 0 });
  for (let i = 0; i < 7; i++) { const a = -1.15 + i * .383; bola(Math.sin(a) * .42, .93 + Math.cos(a * 1.3) * .05 + R() * .03, Math.cos(a) * .36 + .02, .135 + R() * .03); }
  for (let i = 0; i < 8; i++) { const a = i / 8 * 6.283 + .2; bola(Math.sin(a) * .3, 1.02 + R() * .04, Math.cos(a) * .28, .145 + R() * .035); }
  for (let i = 0; i < 9; i++) { const a = 1.35 + i * .43; bola(Math.sin(a) * .45, .78 + R() * .06, Math.cos(a) * .39 - .02, .13 + R() * .03); }
  for (let i = 0; i < 7; i++) { const a = 1.85 + i * .24; bola(Math.sin(a) * .42, .57 + R() * .05, Math.cos(a) * .38 - .02, .11 + R() * .03); }
  bola(0, 1.1, .02, .16); bola(-.13, .9, .4, .1); bola(.1, .89, .41, .11);
};
const bone = (C, { cx, pedra, loft, cil: _c, grupo, E }) => {
  loft([[.42, .45, .28, -.17], [.62, .462, .36, -.1], [.8, .43, .39, -.03]], E.cabelo, { n: 12, em: C });
  const b = grupo(C, [0, .87, -.01], [-.07, 0, -.05]);
  loft([[0, .485, .46], [.1, .49, .465], [.24, .42, .4], [.34, .27, .26], [.37, .08, .08]], E.bone, { n: 12, em: b }); pedra(.045, E.bone2, { p: [0, .38, 0], em: b });
  const a = grupo(b, [0, .05, .3], [.14, 0, 0]); loft([[-.025, .43, .36, .13], [.025, .45, .38, .14]], E.bone2, { n: 12, q: 2.6, em: a });
  const e = grupo(b, [0, .2, .425], [-.38, 0, 0]); cx(.2, .17, .03, '#ffd9a0', { em: e }); cx(.05, .11, .02, E.bone2, { p: [-.03, 0, .02], r: [0, 0, -.35], em: e }); cx(.05, .11, .02, E.bone2, { p: [.03, 0, .02], r: [0, 0, -.35], em: e });
  loft([[-.05, .07, .06, .02], [.03, .13, .08, 0], [.07, .1, .05, -.02]], E.cabelo, { n: 8, p: [0, .02, .27], em: C });
  pedra(.028, '#ffd34d', { p: [.5, .31, .03], em: C, mat: { r: .3 } });
};
export const LEO = { pele: '#eda578', pele2: '#f0a27c', pele3: '#c9704f', palp: '#dd8b86', palp2: '#e39a92', cabelo: '#4a2a26', cabelo2: '#5d3730', camisa: '#ffb51f', camisa2: '#ee9413', faixa: '#fff1d6', calca: '#2c3f86', tenis: '#e9edf7', cel: '#3a43c4', acesa: true,
  cabeca: (C, k) => { cachos(C, k); for (const s of [-1, 1]) k.cx(.1, .03, .04, k.E.cabelo, { p: [s * .058, .272, .372], r: [0, s * .15, -s * .22], em: C }); } };
export const CADU = { pele: '#b26343', pele2: '#bd6b48', pele3: '#7c3b28', palp: '#c4736a', palp2: '#cd8278', cabelo: '#1a1626', cabelo2: '#241f33', camisa: '#1fc2b4', camisa2: '#14988f', raio: true, calca: '#33366f', tenis: '#f3d25a', cel: '#22263f', acesa: false, bone: '#f03a4c', bone2: '#c9273d', cabeca: bone };

/* ---------------- cenários ---------------- */
function varal(pai, x0, x1, y, z, n, ry = 0) {
  const g = grupo(pai, [0, 0, 0], [0, ry, 0]); const cores = ['#ff4f79', '#38e8cf', '#ffb02e', '#6f8bff']; const pts = [];
  for (let i = 0; i <= n * 4; i++) { const u = i / (n * 4), k = u * 4 % 1; pts.push(V(x0 + (x1 - x0) * u, y - Math.sin(k * Math.PI) * .2, z)); }
  const c = new THREE.CatmullRomCurve3(pts); por(new THREE.TubeGeometry(c, 90, .012, 5), '#0c1030', { em: g, sombra: false });
  for (let i = 0; i <= n; i++) { const p = c.getPointAt(i / n); pedra(.047, cores[i % 4], { p: [p.x, p.y - .05, p.z + .02], em: g, sombra: false, mat: { luz: 1 } }); const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: TB, color: cores[i % 4], blending: THREE.AdditiveBlending, depthWrite: false, opacity: .5, transparent: true })); s.position.set(p.x, p.y - .05, p.z + .06); s.scale.set(.42, .42, 1); g.add(s); }
  return g;
}
export function quarto(P) {
  const g = new THREE.Group(); const L = 4.4, F = -3, FR = 5;
  const chao = grupo(g); for (let i = 0; i < 16; i++) cx(.56, .1, 8.4, i % 2 ? P.chao : P.chao2, { p: [-4.4 + i * .59, -.05, 1], em: chao, sombra: false });
  cx(9, 5.4, .2, P.parede, { p: [0, 2.7, F - .1], em: g, sombra: false }); g.paredeF = cx(9, 5.4, .2, P.parede2, { p: [0, 2.7, FR + .1], em: g, sombra: false }); cx(.2, 5.4, 8.4, P.parede2, { p: [-L, 2.7, 1], em: g, sombra: false }); cx(.2, 5.4, 8.4, P.parede2, { p: [L, 2.7, 1], em: g, sombra: false }); cx(9, .2, 8.4, P.teto, { p: [0, 5.4, 1], em: g, sombra: false, mat: { em: P.teto, ei: .55 } });
  cx(9, .2, .08, P.rodape, { p: [0, .1, F + .04], em: g }); g.rodF = cx(9, .2, .08, P.rodape, { p: [0, .1, FR - .04], em: g });
  cx(8.6, .045, .05, P.led, { p: [0, 3.62, F + .04], em: g, sombra: false, mat: { luz: 1 } }); g.ledF = cx(8.6, .045, .05, P.led, { p: [0, 3.62, FR - .04], em: g, sombra: false, mat: { luz: 1 } });
  varal(g, -4.1, 4.1, 3.42, F + .1, 14); g.varalF = varal(g, -4.1, 4.1, 3.42, -FR + .1, 14, Math.PI);
  cil(1.75, 1.8, .05, P.tapete, { p: [0, .025, .5], n: 14, em: g }); cil(1.4, 1.4, .06, P.tapete2, { p: [0, .03, .5], n: 14, em: g });
  // janela com lua
  const j = grupo(g, [-1.75, 2.25, F + .03]); cx(1.75, 1.75, .08, P.moldura, { em: j }); cx(1.6, 1.6, .06, '#141550', { p: [0, 0, .02], em: j, mat: { em: '#12134a' } }); cil(.24, .24, .03, '#ffe27a', { p: [.28, .3, .06], r: [Math.PI / 2, 0, 0], n: 11, em: j, mat: { luz: 1 } });
  let s = 9; const R = () => (s = s * 16807 % 2147483647) / 2147483647; for (let i = 0; i < 16; i++) pedra(.012 + R() * .009, '#cfd8ff', { p: [-.72 + R() * 1.44, -.7 + R() * 1.4, .06], em: j, mat: { luz: 1 }, sombra: false });
  cx(.06, 1.6, .06, P.moldura, { p: [0, 0, .06], em: j }); cx(1.6, .06, .06, P.moldura, { p: [0, -.1, .06], em: j }); cx(1.95, .1, .22, P.moldura, { p: [0, -.9, .08], em: j });
  // cama
  const c = grupo(g, [-2.35, 0, -1.5]); g.cama = c; cx(2.9, .32, 2.3, '#5a3029', { p: [0, .32, 0], em: c }); for (const x of [-1.35, 1.35]) for (const z of [-1, 1]) cx(.16, .3, .16, '#43221e', { p: [x, .12, z], em: c });
  cx(2.85, .24, 2.25, '#f3e9ff', { p: [0, .58, 0], em: c }); loft([[0, 1.1, 1.17], [.16, 1.12, 1.19], [.27, 1.02, 1.1]], P.colcha, { p: [.36, .6, 0], n: 12, q: 8, em: c }); loft([[0, .3, .55], [.13, .36, .62], [.24, .25, .5]], '#ffffff', { p: [-1.05, .68, 0], n: 10, q: 4, em: c }); cx(.18, 1.35, 2.4, '#6b3a30', { p: [-1.5, .68, 0], em: c });
  // cômoda, abajur, livros
  const m = grupo(g, [2.2, 0, -2.35]); g.comoda = m; cx(2, 1.5, 1, P.madeira, { p: [0, .8, 0], em: m }); cx(2.12, .1, 1.1, P.madeira2, { p: [0, 1.58, .02], em: m });
  for (let i = 0; i < 3; i++) { cx(1.84, .4, .06, P.madeira3, { p: [0, .34 + i * .46, .51], em: m }); for (const x of [-.48, .48]) cx(.32, .06, .07, '#ffc23a', { p: [x, .36 + i * .46, .56], em: m }); }
  cil(.13, .16, .06, '#20234a', { p: [-.55, 1.66, .1], em: m }); cil(.03, .03, .4, '#20234a', { p: [-.55, 1.86, .1], em: m }); cil(.24, .33, .44, '#ffc766', { p: [-.55, 2.24, .1], n: 9, em: m, mat: { em: '#e8902c', ei: .75 } });
  const lv = ['#1fb7b1', '#ffb52b', '#ec3f73']; lv.forEach((k, i) => cx(.56 - i * .03, .11, .4, k, { p: [.5, 1.69 + i * .11, .1], r: [0, .12 * (i - 1), 0], em: m }));
  g.abajur = new THREE.PointLight('#ffb45e', 3.2, 5, 1.7); g.abajur.position.set(1.65, 2.3, -1.6); g.add(g.abajur);
  if (P.poster) { const q = grupo(g, [.55, 2.55, F + .03], [0, 0, -.04]); cx(.95, 1.25, .03, '#ffcf5c', { em: q }); cil(.3, .3, .03, '#e8446a', { p: [0, .12, .02], r: [Math.PI / 2, 0, 0], n: 9, em: q }); cx(.6, .09, .03, '#3a2460', { p: [0, -.38, .02], em: q }); cx(.4, .07, .03, '#3a2460', { p: [0, -.51, .02], em: q }); const a = grupo(g, [.35, 0, -2.5]); cx(.62, 1.05, .5, '#1d1a33', { p: [0, .53, 0], em: a }); cil(.2, .2, .04, '#5a5488', { p: [0, .36, .26], r: [Math.PI / 2, 0, 0], em: a, n: 12 }); cil(.11, .11, .04, '#5a5488', { p: [0, .8, .26], r: [Math.PI / 2, 0, 0], em: a, n: 10 }); }
  else { const q = grupo(g, [.45, 2.5, F + .03], [0, 0, .05]); cx(.72, .95, .03, '#ff6f61', { em: q }); loft([[0, .2, .012], [.32, .02, .012]], '#ffe9b8', { n: 4, p: [0, -.2, .02], em: q }); cil(.12, .12, .02, '#ffe27a', { p: [.12, .24, .025], r: [Math.PI / 2, 0, 0], n: 8, em: q }); }
  // roupa largada
  for (const [x, z, k, r] of [[-1.1, .15, '#ff6f61', .17], [1.55, -.6, '#38c7bd', .2], [2.5, .4, '#8c7bff', .19]]) loft([[0, r * 1.5, r * 1.2], [.06, r * 1.3, r], [.12, r * .5, r * .5, .02]], k, { n: 8, p: [x, 0, z], r: [0, x, 0], em: g });
  // parede da frente: porta, prateleira, quadro (o espelho entra à parte)
  const fr = g.frenteP = grupo(g); const pf = grupo(fr, [2.75, 0, FR - .02], [0, Math.PI, 0]); cx(1.35, 3, .1, P.moldura, { p: [0, 1.5, 0], em: pf }); cx(1.15, 2.85, .12, P.madeira, { p: [0, 1.43, .02], em: pf }); pedra(.07, '#ffc23a', { p: [.42, 1.4, .12], em: pf });
  const pr = grupo(fr, [-2.5, 2.3, FR - .2], [0, Math.PI, 0]); cx(1.7, .08, .4, P.madeira2, { em: pr }); ['#ec3f73', '#ffb52b', '#1fb7b1', '#8c7bff', '#ff6f61'].forEach((k, i) => cx(.13, .5 - (i % 3) * .06, .3, k, { p: [-.6 + i * .16, .28, 0], em: pr })); cil(.13, .1, .22, '#ff8a4c', { p: [.5, .15, 0], em: pr }); for (let i = 0; i < 6; i++) loft([[0, .02, .02], [.18, .06, .03], [.4, .01, .01]], '#3fc77a', { n: 5, p: [.5, .24, 0], r: [.5 * Math.cos(i), 0, .55 * Math.sin(i * 1.05)], em: pr });
  const ce = grupo(fr, [-2.4, 0, FR - .6]); cil(.42, .34, .75, '#e9c08d', { p: [0, .38, 0], em: ce }); loft([[0, .4, .38], [.16, .34, .3], [.24, .14, .1]], '#ff6f61', { p: [0, .72, 0], n: 9, em: ce });
  return g;
}
export const AZUL = { parede: '#25468f', parede2: '#223f82', teto: '#2a3870', chao: '#4a3a66', chao2: '#433460', rodape: '#1a2d63', led: '#5cc8ff', tapete: '#3b4bb0', tapete2: '#4b5dc8', moldura: '#18204f', colcha: '#1fa9b8', madeira: '#a65a3c', madeira2: '#8a4632', madeira3: '#b7694a' };
export const ROXO = { ...AZUL, parede: '#533a78', parede2: '#4b346e', teto: '#1c1630', chao: '#3e3357', chao2: '#382d50', rodape: '#33224f', led: '#ff5d7c', tapete: '#7a3b8f', tapete2: '#93509f', moldura: '#261b45', colcha: '#e0567c', madeira: '#8a4f6b', madeira2: '#6f3c58', madeira3: '#9c5d79', poster: true };

export function cozinha() {
  const g = new THREE.Group(); cx(9, 5.4, .2, '#2b6f86', { p: [0, 2.7, -3.1], em: g, sombra: false }); for (let i = 0; i < 9; i++) cx(9, .05, 1, i % 2 ? '#3c4a7a' : '#354270', { p: [0, -.03, -2.6 + i], em: g });
  for (let i = 0; i < 12; i++) for (let k = 0; k < 3; k++) cx(.7, .32, .04, (i + k) % 2 ? '#3f93a6' : '#4aa3b3', { p: [-4 + i * .74, 1.75 + k * .35, -2.98], em: g, sombra: false });
  cx(8, 1.3, 1, '#e0734d', { p: [0, .65, -2.5], em: g }); cx(8.1, .12, 1.1, '#fff0d8', { p: [0, 1.36, -2.45], em: g }); for (let i = 0; i < 6; i++) { cx(1.2, 1.05, .06, '#ee8560', { p: [-3.3 + i * 1.3, .66, -1.98], em: g }); cx(.3, .06, .07, '#ffe0a0', { p: [-3.3 + i * 1.3, 1.05, -1.93], em: g }); }
  for (let i = 0; i < 6; i++) { if (i == 3) continue; cx(1.22, 1.15, .6, '#ee8560', { p: [-3.3 + i * 1.3, 3.55, -2.7], em: g }); cx(.06, .3, .06, '#ffe0a0', { p: [-2.85 + i * 1.3, 3.25, -2.38], em: g }); }
  cil(.36, .36, .06, '#fff6e2', { p: [.6, 3.5, -2.94], r: [Math.PI / 2, 0, 0], n: 14, em: g }); cx(.04, .24, .03, '#30264d', { p: [.6, 3.6, -2.89], em: g }); cx(.17, .04, .03, '#30264d', { p: [.67, 3.5, -2.89], em: g });
  cil(.2, .16, .32, '#ffc23a', { p: [1.5, 1.58, -2.4], em: g }); cx(.6, .45, .4, '#d9e2f2', { p: [-1.9, 1.65, -2.4], em: g }); return g;
}
/* geladeira por dentro: z=0 é o plano da porta; a câmera fica no fundo (z>0) olhando para -z */
export function geladeira() {
  const g = new THREE.Group(); const b = '#eef4ff', b2 = '#cfe0f7'; cx(2.1, .6, .06, '#a8d4f5', { p: [0, .5, .1], em: g }); cx(.5, .06, .06, '#e8f4ff', { p: [0, .68, .15], em: g }); cx(2.1, .06, .5, '#ffffff', { p: [0, .83, .15], em: g });
  cx(.16, 4.4, 1.5, b2, { p: [-.98, 1.9, .5], em: g }); cx(.16, 4.4, 1.5, b2, { p: [.98, 1.9, .5], em: g }); cx(2.2, .2, 1.5, b, { p: [0, 3.02, .5], em: g }); cx(2.1, .07, .62, '#ffffff', { p: [0, 1.22, .2], em: g, mat: { em: '#9fb4d8', ei: .3 } }); cx(2.1, .1, .06, '#a9c3ea', { p: [0, 1.22, -.14], em: g });
  const gar = (x, z, c, t) => { loft([[0, .12, .12], [.03, .13, .13], [.42, .13, .13], [.55, .06, .06], [.66, .055, .055]], c, { n: 8, p: [x, 1.26, z], em: g, mat: { r: .35 } }); cil(.065, .065, .08, t, { p: [x, 1.95, z], n: 8, em: g }); cx(.2, .16, .02, '#fff3d6', { p: [x, 1.47, z + .13], em: g }); };
  gar(-.5, .2, '#ff4a56', '#fff'); gar(.52, .22, '#1fb39f', '#ffd34d'); gar(-.75, .0, '#ffb52b', '#e0567c');
  loft([[0, .15, .13], [.1, .17, .15]], '#8c7bff', { n: 10, q: 5, p: [.24, 1.26, .3], em: g }); return g;
}
/* vão da cama: estrado em cima, travessa da frente, coisas perdidas no chão */
export function vaoCama() {
  const g = new THREE.Group(); cx(5, .9, .5, '#5e322b', { p: [0, 1.72, .0], em: g }); cx(5, .12, .12, '#7d453a', { p: [0, 1.28, .22], em: g });
  for (const x of [-1.25, 1.25]) cx(.2, 1.4, .2, '#5a3029', { p: [x, .6, -.1], em: g });
  for (const [x, z, r] of [[-.42, .1, .05], [.5, .2, .04], [.36, -.1, .055]]) pedra(r, '#8b84b0', { p: [x, r * .7, z], em: g, det: 0 });
  loft([[0, .16, .08], [.05, .17, .09], [.09, .1, .06, 0, -.04]], '#ff6f61', { n: 8, p: [.62, 0, -.1], r: [0, .5, 0], em: g }); return g;
}
export function fundoComoda() { const g = new THREE.Group(); cx(1.1, 3.4, .7, '#8a4632', { p: [0, 1.4, 0], em: g }); cx(.08, 3.4, .74, '#a65a3c', { p: [.55, 1.4, 0], em: g }); for (let i = 0; i < 4; i++) cx(1, .03, .02, '#6f3526', { p: [0, .5 + i * .7, .36], em: g }); return g; }
export function molduraEspelho() {
  const g = new THREE.Group(), w = 1.7, h = 2.95; for (const s of [-1, 1]) { cx(.12, h + .24, .12, '#ff9c4a', { p: [s * (w / 2 + .06), 0, 0], em: g, mat: { em: '#c9621c', ei: .55 } }); cx(w + .24, .12, .12, '#ff9c4a', { p: [0, s * (h / 2 + .06), 0], em: g, mat: { em: '#c9621c', ei: .55 } }); } cx(w + .02, h + .02, .02, '#5a2f24', { p: [0, 0, .03], em: g }); g.w = w; g.h = h; return g;
}

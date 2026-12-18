/* Peças do caso leopardo-das-neves: pelo em cascas, o bichano (gato que vira leopardo), o mundo nevado e as partículas.
   Tudo modelado do zero com primitivas do three.js. */
import { THREE, clamp, lerp, rnd, setSeed } from '../../nucleo/core.js';
import { PALETA as P } from './estilo.js';

const cor = (h) => new THREE.Color(h);

/* ---------------- pelo em cascas (shell fur) ----------------
   Cada parte do corpo vira um InstancedMesh com N cascas; a casca i fica deslocada pela normal (i/N)*comprimento.
   Fios: células 3D com um fio por célula, afinando até a ponta. Cor, manchas e gelo são uniformes animados. */
export const PELO = {
  uCresce: { value: 1 }, uCinza: { value: 0 }, uManchas: { value: 0 }, uRosetas: { value: 0 },
  uGeloY: { value: -1 }, uBrilhoGelo: { value: 0 }, uVento: { value: new THREE.Vector3(0.35, 0, 0) }, uTempo: { value: 0 },
  uLuzDir: { value: new THREE.Vector3(-0.45, 0.75, 0.5).normalize() }, uCorLuz: { value: cor('#fff4e6') },
  uCeu: { value: cor('#e4edf7') }, uChao: { value: cor('#b7c4d4') }, uNevoa: { value: cor(P.nevoa) }, uNevoaDens: { value: 0.018 },
  uCorA: { value: cor(P.peloPreto) }, uCorB: { value: cor(P.peloCinza) }, uCorBarriga: { value: cor(P.peloBarriga) }, uCorMancha: { value: cor(P.mancha) }, uCorGelo: { value: cor(P.gelo) },
  uNoite: { value: 0 },
};
const VERT = /* glsl */`
attribute float aH;
uniform float uLen, uCresce, uDroop, uK; uniform vec3 uVento; uniform float uGeloY;
varying vec3 vN; varying vec3 vW; varying vec3 vLocal; varying float vH;
void main(){
  vH = aH;
  mat3 nm = transpose(inverse(mat3(modelMatrix)));
  vec3 wn = normalize(nm * normal);
  vec4 wp = modelMatrix * vec4(position, 1.0);
  float gelo = clamp((uGeloY - wp.y) / 0.08, 0.0, 1.0);
  float len = uLen * (1.0 + (uCresce - 1.0) * uK);
  vec3 caida = (vec3(0.0, -uDroop, 0.0) + uVento * 0.5) * aH * aH * (1.0 - 0.8 * gelo);
  wp.xyz += (wn + caida) * aH * len;
  vN = wn; vW = wp.xyz; vLocal = position;
  gl_Position = projectionMatrix * viewMatrix * wp;
}`;
const FRAG = /* glsl */`
uniform float uDens, uCinza, uManchas, uRosetas, uGeloY, uBrilhoGelo, uTempo, uNevoaDens, uEscMancha, uRecebeMancha, uBarrigaOn, uEscuro, uNoite;
uniform vec3 uLuzDir, uCorLuz, uCeu, uChao, uNevoa, uCorA, uCorB, uCorBarriga, uCorMancha, uCorGelo, uMancheOff;
varying vec3 vN; varying vec3 vW; varying vec3 vLocal; varying float vH;
float h13(vec3 p){ p = fract(p * vec3(0.1031, 0.1030, 0.0973)); p += dot(p, p.yxz + 33.33); return fract((p.x + p.y) * p.z); }
vec3 h33(vec3 p){ p = fract(p * vec3(0.1031, 0.1030, 0.0973)); p += dot(p, p.yxz + 33.33); return fract((p.xxy + p.yxx) * p.zyx); }
float fio(vec3 c, out float id){ vec3 i = floor(c); vec3 f = fract(c); float best = 9.0; id = 0.0;
  for (int x = 0; x <= 1; x++) for (int y = 0; y <= 1; y++) for (int z = 0; z <= 1; z++) { vec3 g = vec3(x, y, z); vec3 o = g + h33(i + g) * 0.8 + 0.1 - f; float d = dot(o, o); if (d < best) { best = d; id = h13(i + g); } }
  return sqrt(best); }
float worley(vec3 p, out float idm){ vec3 i = floor(p); vec3 f = fract(p); float b = 9.0; idm = 0.0;
  for (int x = -1; x <= 1; x++) for (int y = -1; y <= 1; y++) for (int z = -1; z <= 1; z++) { vec3 g = vec3(x, y, z); vec3 o = g + h33(i + g + 17.0) - f; float d = dot(o, o); if (d < b) { b = d; idm = h13(i + g + 5.0); } }
  return sqrt(b); }
void main(){
  float id; float d = fio(vLocal * uDens, id);
  float comp = 0.55 + 0.45 * id;
  if (vH > 0.001) { if (vH > comp) discard; float rad = 0.5 * (1.0 - vH / comp) + 0.04; if (d > rad) discard; }
  vec3 n = normalize(vN);
  vec3 col = mix(uCorA, uCorB, uCinza);
  float barriga = smoothstep(-0.05, -0.65, n.y) * uCinza * uBarrigaOn;
  col = mix(col, uCorBarriga, barriga * 0.75);
  if (uRecebeMancha > 0.0 && uManchas > 0.0) {
    float idm; float F = worley(vLocal * uEscMancha + uMancheOff, idm);
    float raio = 0.34 * uManchas * (0.7 + 0.5 * idm) * (1.0 - barriga);
    float sp = 1.0 - smoothstep(raio - 0.06, raio, F);
    float miolo = 1.0 - smoothstep(raio * 0.45 - 0.05, raio * 0.45, F);
    sp *= 1.0 - miolo * uRosetas * 0.85;
    col = mix(col, uCorMancha, sp * uRecebeMancha);
  }
  col *= uEscuro;
  col *= 0.82 + 0.36 * id;
  float ao = mix(0.32, 1.0, pow(vH, 0.7));
  float gelo = clamp((uGeloY - vW.y) / 0.08, 0.0, 1.0);
  col = mix(col, uCorGelo * (0.9 + 0.2 * id), gelo);
  ao = mix(ao, 0.8 + 0.2 * vH, gelo);
  float ndl = dot(n, normalize(uLuzDir)); float wrap = clamp((ndl + 0.45) / 1.45, 0.0, 1.0);
  vec3 hemi = mix(uChao, uCeu, n.y * 0.5 + 0.5);
  vec3 luz = hemi * 0.78 + uCorLuz * wrap * 0.62;
  vec3 lit = col * luz * ao;
  vec3 V = normalize(cameraPosition - vW);
  float aro = pow(1.0 - clamp(dot(n, V), 0.0, 1.0), 3.0);
  lit += uCeu * aro * 0.18 * vH;
  lit += uCorLuz * pow(vH, 3.0) * 0.06 * wrap;
  float brilho = step(0.985, h13(floor(vLocal * 260.0) + floor(uTempo * 6.0))) * gelo * uBrilhoGelo;
  lit += vec3(brilho);
  lit = mix(lit, lit * vec3(0.55, 0.65, 0.95), uNoite);
  float dist = length(vW - cameraPosition); float nev = 1.0 - exp(-pow(uNevoaDens * dist, 2.0));
  gl_FragColor = vec4(mix(lit, uNevoa, nev), 1.0);
  #include <colorspace_fragment>
}`;
export function materialPelo({ len = 0.03, dens = 90, k = 1, escMancha = 5, recebeMancha = 1, barriga = 1, droop = 0.35, escuro = 1, off = [0, 0, 0] } = {}) {
  return new THREE.ShaderMaterial({
    uniforms: { ...PELO, uLen: { value: len }, uDens: { value: dens * 2.3 }, uK: { value: k }, uEscMancha: { value: escMancha }, uRecebeMancha: { value: recebeMancha },
      uBarrigaOn: { value: barriga }, uDroop: { value: droop }, uEscuro: { value: escuro }, uMancheOff: { value: new THREE.Vector3(...off) } },
    vertexShader: VERT, fragmentShader: FRAG,
  });
}
export function pelo(geo, o = {}) {
  const N = Math.round((o.cascas || 26) * 1.15); const g = geo.clone();
  const h = new Float32Array(N); for (let i = 0; i < N; i++) h[i] = i / (N - 1);
  g.setAttribute('aH', new THREE.InstancedBufferAttribute(h, 1));
  const m = new THREE.InstancedMesh(g, materialPelo(o), N);
  const I = new THREE.Matrix4(); for (let i = 0; i < N; i++) m.setMatrixAt(i, I);
  m.castShadow = o.sombra !== false; m.receiveShadow = false; m.frustumCulled = false;
  if (o.pos) m.position.set(...o.pos); if (o.rot) m.rotation.set(...o.rot);
  if (o.parent) o.parent.add(m); return m;
}
const elipsoide = (rx, ry, rz, s = 40) => { const g = new THREE.SphereGeometry(1, s, Math.round(s * 0.7)); g.scale(rx, ry, rz); return g; };
const capsula = (r, len) => { const g = new THREE.CapsuleGeometry(r, len, 10, 20); g.translate(0, -len / 2, 0); return g; };

/* ---------------- materiais sólidos ---------------- */
const MS = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.55, metalness: 0, ...o });
export const MAT = {
  olho: new THREE.MeshPhysicalMaterial({ color: P.olhoBranco, roughness: 0.15, clearcoat: 1, clearcoatRoughness: 0.05 }),
  iris: new THREE.MeshPhysicalMaterial({ color: P.iris, roughness: 0.25, clearcoat: 1, emissive: '#3a2a00', emissiveIntensity: 0.4 }),
  pupila: MS(P.pupila, { roughness: 0.2 }), brilho: new THREE.MeshBasicMaterial({ color: '#ffffff' }),
  nariz: MS(P.nariz, { roughness: 0.35 }), boca: MS('#1a1012', { roughness: 0.6 }), dente: MS('#fbf7ee', { roughness: 0.3 }),
  orelha: MS(P.orelhaDentro, { roughness: 0.8, side: THREE.DoubleSide }), garra: MS(P.garra, { roughness: 0.5 }),
  bigode: new THREE.MeshBasicMaterial({ color: '#f4f4f4', transparent: true, opacity: 0.85 }),
  sobrancelha: MS('#121114', { roughness: 0.8 }), lingua: MS('#c85a63'),
};

/* ---------------- o bichano ---------------- */
export function criarBichano() {
  setSeed(11);
  const G = {}; const raiz = new THREE.Group(); G.raiz = raiz;
  const corpo = new THREE.Group(); corpo.position.set(0, 0.5, 0); raiz.add(corpo); G.corpo = corpo;
  G.tronco = pelo(elipsoide(0.2, 0.19, 0.36), { parent: corpo, len: 0.03, dens: 95, escMancha: 6.5, cascas: 28 });
  G.peito = pelo(elipsoide(0.17, 0.18, 0.16), { parent: corpo, pos: [0, 0.02, 0.24], len: 0.032, dens: 95, escMancha: 6.5, off: [3, 1, 2], cascas: 28 });
  G.quadril = pelo(elipsoide(0.18, 0.18, 0.17), { parent: corpo, pos: [0, 0.0, -0.24], len: 0.03, dens: 95, escMancha: 6.5, off: [7, 2, 1], cascas: 28 });
  /* pescoço e cabeça */
  const pesc = new THREE.Group(); pesc.position.set(0, 0.12, 0.3); corpo.add(pesc); G.pescoco = pesc;
  pelo(capsula(0.11, 0.14), { parent: pesc, rot: [-2.3, 0, 0], len: 0.03, dens: 95, escMancha: 6.5, off: [2, 5, 3], cascas: 24 });
  const cab = new THREE.Group(); cab.position.set(0, 0.14, 0.1); pesc.add(cab); G.cabeca = cab;
  G.cranio = pelo(elipsoide(0.235, 0.215, 0.215), { parent: cab, k: 0.35, len: 0.024, dens: 110, escMancha: 9, off: [4, 4, 4], barriga: 0, cascas: 28 });
  for (const s of [-1, 1]) pelo(elipsoide(0.11, 0.09, 0.1), { parent: cab, pos: [s * 0.12, -0.1, 0.09], k: 0.6, len: 0.028, dens: 110, escMancha: 9, barriga: 1, cascas: 24 });
  G.focinho = pelo(elipsoide(0.085, 0.06, 0.06), { parent: cab, pos: [0, -0.07, 0.185], len: 0.012, dens: 140, recebeMancha: 0, barriga: 1, droop: 0.1, cascas: 16 });
  /* orelhas: cone com pelo curto por fora e pele rosada por dentro */
  G.orelhas = [];
  for (const s of [-1, 1]) {
    const o = new THREE.Group(); o.position.set(s * 0.14, 0.15, -0.01); o.rotation.set(-0.15, 0, -s * 0.42); cab.add(o);
    const cg = new THREE.ConeGeometry(0.075, 0.15, 4, 1); cg.rotateY(Math.PI / 4); cg.scale(1, 1, 0.45); cg.translate(0, 0.07, 0);
    pelo(cg, { parent: o, len: 0.008, dens: 140, recebeMancha: 0, droop: 0.05, cascas: 12 });
    const ig = new THREE.ConeGeometry(0.052, 0.11, 3, 1); ig.scale(1, 1, 0.2); ig.translate(0, 0.06, 0.022);
    const im = new THREE.Mesh(ig, MAT.orelha); o.add(im); G.orelhas.push(o);
  }
  /* olhos grandes: globo, íris, pupila, brilho, pálpebra de cima */
  G.olhos = [];
  for (const s of [-1, 1]) {
    const e = new THREE.Group(); e.position.set(s * 0.1, 0.02, 0.17); cab.add(e);
    const glob = new THREE.Mesh(new THREE.SphereGeometry(0.082, 32, 24), MAT.olho); glob.scale.set(1, 1, 0.8); e.add(glob);
    const mira = new THREE.Group(); e.add(mira);
    const ir = new THREE.Mesh(new THREE.SphereGeometry(0.052, 32, 20), MAT.iris); ir.scale.set(1, 1, 0.35); ir.position.z = 0.058; mira.add(ir);
    const pu = new THREE.Mesh(new THREE.SphereGeometry(0.025, 24, 16), MAT.pupila); pu.scale.set(1, 1, 0.35); pu.position.z = 0.072; mira.add(pu);
    const br = new THREE.Mesh(new THREE.SphereGeometry(0.011, 12, 8), MAT.brilho); br.position.set(-0.014, 0.018, 0.077); mira.add(br);
    const br2 = new THREE.Mesh(new THREE.SphereGeometry(0.005, 10, 6), MAT.brilho); br2.position.set(0.016, -0.016, 0.074); mira.add(br2);
    const lidMat = materialPelo({ len: 0.006, dens: 160, recebeMancha: 0, barriga: 0, droop: 0 });
    const lidG = new THREE.SphereGeometry(0.088, 32, 12, 0, Math.PI * 2, 0, Math.PI / 2); lidG.scale(1, 1, 0.85);
    const h = new Float32Array([0]); lidG.setAttribute('aH', new THREE.InstancedBufferAttribute(h, 1));
    const lid = new THREE.InstancedMesh(lidG, lidMat, 1); lid.setMatrixAt(0, new THREE.Matrix4()); lid.frustumCulled = false; e.add(lid);
    const lidB = new THREE.InstancedMesh(lidG, lidMat, 1); lidB.setMatrixAt(0, new THREE.Matrix4()); lidB.frustumCulled = false; lidB.rotation.x = Math.PI; e.add(lidB);
    /* sobrancelha grossa: tubo curvo acima do olho */
    const sb = new THREE.Group(); sb.position.set(0, 0.1, 0.035); e.add(sb);
    const curva = new THREE.QuadraticBezierCurve3(new THREE.Vector3(-0.055, -0.005, 0), new THREE.Vector3(0, 0.02, 0.012), new THREE.Vector3(0.055, -0.01, 0));
    const sm = new THREE.Mesh(new THREE.TubeGeometry(curva, 16, 0.0095, 8, false), MAT.sobrancelha); sm.scale.x = s; sb.add(sm);
    G.olhos.push({ e, mira, lid, lidB, sb, s, pu });
  }
  /* nariz, boca, presas, bigodes */
  const nz = new THREE.Mesh(new THREE.SphereGeometry(0.03, 24, 16), MAT.nariz); nz.scale.set(1.25, 0.75, 0.8); nz.position.set(0, -0.045, 0.24); cab.add(nz); G.nariz = nz;
  const boca = new THREE.Group(); boca.position.set(0, -0.115, 0.215); cab.add(boca); G.boca = boca;
  const bc = new THREE.QuadraticBezierCurve3(new THREE.Vector3(-0.06, 0.012, -0.01), new THREE.Vector3(0, -0.01, 0.012), new THREE.Vector3(0.06, 0.012, -0.01));
  G.labio = new THREE.Mesh(new THREE.TubeGeometry(bc, 16, 0.0055, 6, false), MAT.boca); boca.add(G.labio);
  const fil = new THREE.Mesh(new THREE.CylinderGeometry(0.004, 0.004, 0.05, 6), MAT.boca); fil.position.set(0, 0.03, 0.005); boca.add(fil);
  G.presas = [];
  for (const s of [-1, 1]) { const d = new THREE.Mesh(new THREE.ConeGeometry(0.008, 0.026, 10), MAT.dente); d.rotation.x = Math.PI; d.position.set(s * 0.028, -0.008, 0.005); boca.add(d); G.presas.push(d); }
  for (const s of [-1, 1]) for (let i = 0; i < 4; i++) {
    const w = new THREE.Group(); w.position.set(s * 0.06, -0.07 - i * 0.012, 0.21); w.rotation.set(0, s * (0.25 + i * 0.05), s * (-0.08 + i * 0.1)); cab.add(w);
    const c = new THREE.Mesh(new THREE.CylinderGeometry(0.0012, 0.0022, 0.26, 4), MAT.bigode); c.rotation.z = Math.PI / 2; c.position.x = s * 0.13; w.add(c);
  }
  /* pernas: quadril -> coxa -> joelho -> canela -> pata com garras escuras */
  G.pernas = [];
  const pernas = [['FE', -1, 0.24, 0], ['FD', 1, 0.24, 0.5], ['TE', -1, -0.24, 0.5], ['TD', 1, -0.24, 0]];
  for (const [nome, s, z, fase] of pernas) {
    const q = new THREE.Group(); q.position.set(s * 0.12, -0.06, z); corpo.add(q);
    pelo(capsula(0.06, 0.17), { parent: q, k: 0.6, len: 0.022, dens: 100, escMancha: 7, off: [s, z * 9, 1], cascas: 22 });
    const j = new THREE.Group(); j.position.y = -0.2; q.add(j);
    pelo(capsula(0.044, 0.17), { parent: j, k: 0.45, len: 0.017, dens: 110, escMancha: 7, off: [s * 2, z * 7, 3], cascas: 20 });
    const pa = new THREE.Group(); pa.position.y = -0.2; j.add(pa);
    const pg = elipsoide(0.06, 0.04, 0.075); pg.translate(0, 0.01, 0.02);
    const patak = pelo(pg, { parent: pa, k: 0.3, len: 0.014, dens: 120, recebeMancha: 0, barriga: 0, cascas: 18 });
    const gar = []; for (let k = 0; k < 4; k++) { const c = new THREE.Mesh(new THREE.SphereGeometry(0.011, 10, 8), MAT.garra); c.scale.set(1, 0.7, 1.6); c.position.set((k - 1.5) * 0.024, -0.018, 0.088); pa.add(c); gar.push(c); }
    G.pernas.push({ nome, q, j, pa, s, z, fase, patak, gar });
  }
  /* rabo: corrente de 10 gomos curvos */
  G.rabo = []; let pai = new THREE.Group(); pai.position.set(0, 0.06, -0.36); corpo.add(pai); G.raboBase = pai;
  for (let i = 0; i < 10; i++) {
    const r = lerp(0.05, 0.04, i / 9); const L = 0.07;
    const gm = new THREE.Group(); if (i) gm.position.y = L; pai.add(gm);
    const m = pelo(capsula(r, L * 0.9), { parent: gm, rot: [Math.PI, 0, 0], len: 0.028 + i * 0.001, dens: 100, escMancha: 7, off: [i, 2, 5], cascas: 20 });
    m.position.y = L * 0.95;
    G.rabo.push({ g: gm, m, L }); pai = gm;
  }
  return G;
}

/* Pose do bichano. p: {x,y,z, giro, incl, rolo, cabYaw, cabPitch, cabRolo, fecha (0 aberto..1 fechado), olhar [x,y], pupila,
   sobr (-1 brava .. 1 preocupada), boca (0..1 sorriso), passo (fase), amp, agacha, tremor, raboCurva, raboOnda, raboK, orelhas} */
export function posar(G, p, t) {
  const tremor = (p.tremor || 0) * Math.sin(t * 55) * 0.012;
  G.raiz.position.set((p.x || 0) + tremor, p.y || 0, p.z || 0); G.raiz.rotation.set(0, p.giro || 0, 0);
  const fase = (p.passo || 0) * Math.PI * 2; const amp = p.amp || 0; const ag = p.agacha || 0;
  const bob = amp * 0.03 * Math.abs(Math.sin(fase));
  G.corpo.position.y = 0.5 - ag * 0.12 + bob; G.corpo.rotation.set((p.incl || 0), 0, (p.rolo || 0) + tremor * 2);
  G.pescoco.rotation.set(-(p.cabPitch || 0) * 0.4 - ag * 0.15, 0, 0);
  G.cabeca.rotation.set(-(p.cabPitch || 0) * 0.6, p.cabYaw || 0, p.cabRolo || 0);
  const esc = p.cabEsc || 1; G.cabeca.scale.setScalar(esc);
  for (const o of G.olhos) {
    const fe = clamp(p.fecha ?? 0, 0, 1);
    o.lid.rotation.x = lerp(-1.75, 0.42, fe) + (p.sobr || 0) * 0.0;
    o.lidB.rotation.x = Math.PI + lerp(1.6, -0.25, clamp((p.fechaBaixo ?? 0), 0, 1));
    const [ox, oy] = p.olhar || [0, 0]; o.mira.rotation.set(-oy * 0.5, ox * 0.5, 0);
    o.pu.scale.set(p.pupila || 1, p.pupila || 1, 0.35);
    const sv = p.sobr || 0; o.sb.rotation.z = o.s * (-sv * 0.35); o.sb.position.y = 0.1 + Math.abs(sv) * 0.008 - fe * 0.02;
    o.e.scale.setScalar(p.olhoEsc || 1);
  }
  const sor = p.boca || 0; G.labio.scale.set(1, 1 - sor * 2.2, 1);
  for (const pr of G.presas) pr.visible = true;
  for (const o of G.orelhas) o.rotation.x = -0.15 - (p.orelhas || 0) * 0.6;
  for (const L of G.pernas) {
    const ph = fase + L.fase * Math.PI * 2; const sw = Math.sin(ph) * 0.45 * amp; const lev = Math.max(0, Math.cos(ph)) * amp;
    const tras = L.z < 0;
    L.q.rotation.set(sw + ag * (tras ? 0.55 : -0.25) + (p.pernaQ?.[L.nome] || 0), 0, 0);
    L.j.rotation.set(-lev * 0.6 * (tras ? -1 : 1) + ag * (tras ? -1.0 : 0.6) + (p.pernaJ?.[L.nome] || 0), 0, 0);
    L.pa.rotation.set(-(L.q.rotation.x + L.j.rotation.x), 0, 0);
    const pk = p.pataK || 1; L.pa.scale.set(pk, 1, pk);
  }
  const rc = p.raboCurva ?? 0.25, ro = p.raboOnda || 0, rk = p.raboK || 1;
  G.raboBase.rotation.set(-0.5 + (p.raboErgue || 0), 0, 0);
  G.rabo.forEach((s, i) => { s.g.rotation.set(-rc * (i > 4 ? 1.4 : 0.6), 0, Math.sin(t * 3 - i * 0.6) * ro * 0.18); if (i) s.g.position.y = s.L * rk; s.m.scale.y = rk; });
}

/* ---------------- mundo nevado ---------------- */
function ruido2(x, z) { return Math.sin(x * 0.21 + Math.sin(z * 0.13) * 1.7) * Math.cos(z * 0.17 + x * 0.05) + 0.5 * Math.sin(x * 0.53 + z * 0.41) * Math.cos(z * 0.47 - x * 0.2); }
export function alturaChao(x, z) { const longe = clamp((Math.hypot(x, z) - 4) / 10); return ruido2(x, z) * 0.6 * longe + 0.03 * Math.sin(x * 2.3 + z * 1.7) * Math.cos(z * 2.9); }
export function criarMundo(scene) {
  setSeed(3); const M = {};
  /* céu: esfera com degradê */
  const ceu = new THREE.Mesh(new THREE.SphereGeometry(600, 32, 16), new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, fog: false,
    uniforms: { cT: { value: cor(P.ceuTopo) }, cH: { value: cor(P.ceuHorizonte) }, uNoite: PELO.uNoite },
    vertexShader: 'varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.0); }',
    fragmentShader: 'uniform vec3 cT, cH; uniform float uNoite; varying vec3 vP; void main(){ vec3 c = mix(cH, cT, smoothstep(0.0, 0.45, vP.y)); c = mix(c, c*vec3(0.18,0.24,0.45), uNoite); gl_FragColor = vec4(c,1.0);\n#include <colorspace_fragment>\n}' }));
  scene.add(ceu); M.ceu = ceu;
  scene.fog = new THREE.FogExp2(P.nevoa, 0.018); M.fog = scene.fog;
  /* chão com dunas */
  const g = new THREE.PlaneGeometry(400, 400, 320, 320); g.rotateX(-Math.PI / 2);
  const pa = g.attributes.position; for (let i = 0; i < pa.count; i++) pa.setY(i, alturaChao(pa.getX(i), pa.getZ(i)));
  g.computeVertexNormals();
  const neveTex = (() => { const c = document.createElement('canvas'); c.width = c.height = 512; const x = c.getContext('2d'); x.fillStyle = '#808080'; x.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 9000; i++) { const v = 110 + rnd() * 50; x.fillStyle = `rgb(${v},${v},${v})`; x.fillRect(rnd() * 512, rnd() * 512, 1 + rnd() * 2, 1 + rnd() * 2); }
    const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(120, 120); return t; })();
  const chao = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ color: P.neve, roughness: 0.92, bumpMap: neveTex, bumpScale: 0.6 }));
  chao.receiveShadow = true; scene.add(chao); M.chao = chao;
  /* cordilheira ao fundo */
  const montMat = new THREE.MeshLambertMaterial({ color: '#eef3f9', emissive: '#93a9c4', emissiveIntensity: 0.55, flatShading: true, fog: false });
  const serra = new THREE.Group(); scene.add(serra); M.serra = serra;
  for (let i = 0; i < 34; i++) {
    const ang = -Math.PI * 0.95 + rnd() * Math.PI * 1.9; const R = 260 + rnd() * 200;
    const h = 14 + rnd() * 30, r = 18 + rnd() * 30;
    const cg = new THREE.ConeGeometry(r, h, 6 + Math.floor(rnd() * 4), 4); const cp = cg.attributes.position;
    for (let k = 0; k < cp.count; k++) { const y = cp.getY(k); if (y < h / 2 - 0.1) { cp.setX(k, cp.getX(k) * (0.8 + rnd() * 0.45)); cp.setZ(k, cp.getZ(k) * (0.8 + rnd() * 0.45)); cp.setY(k, y + (rnd() - 0.5) * h * 0.08); } }
    cg.computeVertexNormals();
    const m = new THREE.Mesh(cg, montMat); m.position.set(Math.sin(ang) * R, h / 2 - 6, -Math.cos(ang) * R); m.rotation.y = rnd() * 6; serra.add(m);
  }
  /* pedras com tampa de neve e tufos de capim */
  const pedraMat = new THREE.MeshStandardMaterial({ color: '#868b93', roughness: 0.95, flatShading: true });
  const tampaMat = new THREE.MeshStandardMaterial({ color: P.neve, roughness: 0.9, flatShading: true });
  M.pedras = [];
  const pedra = (x, z, s, rot = 0) => {
    const gr = new THREE.Group(); gr.position.set(x, alturaChao(x, z), z); gr.rotation.y = rot; scene.add(gr);
    const ig = new THREE.IcosahedronGeometry(1, 1); const ip = ig.attributes.position;
    for (let k = 0; k < ip.count; k++) { const f = 0.75 + rnd() * 0.5; ip.setXYZ(k, ip.getX(k) * f, ip.getY(k) * f * 0.7, ip.getZ(k) * f); }
    ig.computeVertexNormals(); const m = new THREE.Mesh(ig, pedraMat); m.scale.setScalar(s); m.position.y = s * 0.25; m.castShadow = m.receiveShadow = true; gr.add(m);
    const tg = new THREE.SphereGeometry(1, 10, 6, 0, Math.PI * 2, 0, Math.PI / 2.6); const tm = new THREE.Mesh(tg, tampaMat); tm.scale.set(s * 0.85, s * 0.35, s * 0.8); tm.position.y = s * 0.55; tm.castShadow = true; gr.add(tm);
    M.pedras.push(gr); return gr;
  };
  [[-3.2, -3.5, 0.55], [3.6, -5.5, 0.8], [-7, -12, 1.1], [5.5, 1.2, 0.4], [-2.6, 2.4, 0.25], [1.8, -8, 0.5], [-10, -5, 0.9], [9, -13, 1.3], [2.8, 3.5, 0.22]].forEach(([x, z, s], i) => pedra(x, z, s, i));
  const capimMat = new THREE.MeshStandardMaterial({ color: P.capim, roughness: 1 });
  for (let i = 0; i < 26; i++) {
    const x = (rnd() - 0.5) * 16, z = -rnd() * 14 + 3; if (Math.hypot(x, z) < 1.4) continue;
    const tufo = new THREE.Group(); tufo.position.set(x, alturaChao(x, z), z); scene.add(tufo);
    for (let k = 0; k < 9; k++) { const c = new THREE.Mesh(new THREE.ConeGeometry(0.008, 0.18 + rnd() * 0.15, 3), capimMat); c.position.set((rnd() - 0.5) * 0.08, 0.09, (rnd() - 0.5) * 0.08); c.rotation.set((rnd() - 0.5) * 0.7, 0, (rnd() - 0.5) * 0.7 + 0.2); tufo.add(c); }
  }
  /* luz: céu nublado + sol fraco com sombra macia */
  M.hemi = new THREE.HemisphereLight('#e9f0f8', '#a9b7c8', 1.35); scene.add(M.hemi);
  const sol = new THREE.DirectionalLight('#fff3e2', 1.7); sol.castShadow = true; sol.shadow.mapSize.set(2048, 2048);
  sol.shadow.camera.left = sol.shadow.camera.bottom = -3; sol.shadow.camera.right = sol.shadow.camera.top = 3; sol.shadow.camera.near = 0.5; sol.shadow.camera.far = 30; sol.shadow.radius = 6; sol.shadow.bias = -0.0008; sol.shadow.normalBias = 0.02;
  scene.add(sol); scene.add(sol.target); M.sol = sol;
  M.seguirSol = (alvo) => { const d = PELO.uLuzDir.value; sol.position.set(alvo.x + d.x * 10, alvo.y + d.y * 10, alvo.z + d.z * 10); sol.target.position.copy(alvo); };
  return M;
}

/* ---------------- nevasca: riscos finos que sopram da esquerda para a direita ---------------- */
export function criarNevasca(scene, n = 1400) {
  const tex = (() => { const c = document.createElement('canvas'); c.width = 128; c.height = 8; const x = c.getContext('2d'); const gr = x.createLinearGradient(0, 0, 128, 0); gr.addColorStop(0, 'rgba(255,255,255,0)'); gr.addColorStop(0.7, 'rgba(255,255,255,0.9)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = gr; x.fillRect(0, 2, 128, 4); const t = new THREE.CanvasTexture(c); return t; })();
  const mat = new THREE.MeshBasicMaterial({ map: tex, transparent: true, opacity: 0.55, depthWrite: false, fog: false, side: THREE.DoubleSide });
  const m = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1), mat, n); m.frustumCulled = false; scene.add(m);
  setSeed(5); const base = []; for (let i = 0; i < n; i++) base.push([rnd(), rnd(), rnd(), 0.6 + rnd() * 0.8, rnd()]);
  const D = new THREE.Object3D(); const vento = new THREE.Vector3(1, -0.22, 0.12).normalize();
  const st = { forca: 1, n };
  st.atualizar = (t, cam) => {
    const tam = 7, alt = 5, prof = 9; const c = cam.position; const fw = new THREE.Vector3(); cam.getWorldDirection(fw);
    const cx = c.x + fw.x * 3, cy = c.y, cz = c.z + fw.z * 3;
    const ativos = Math.floor(n * clamp(st.forca, 0, 1.5) / 1.5);
    for (let i = 0; i < n; i++) {
      const [a, b, cc, sp, k] = base[i];
      const vel = 7 * sp; const L = 0.25 + k * 0.45;
      let x = ((a * tam + vento.x * vel * t) % tam + tam) % tam - tam / 2 + cx;
      let y = ((b * alt + vento.y * vel * t) % alt + alt) % alt - alt / 2 + cy;
      let z = ((cc * prof + vento.z * vel * t) % prof + prof) % prof - prof / 2 + cz;
      D.position.set(x, y, z); D.lookAt(c); D.rotation.z = Math.atan2(vento.y, vento.x) * 0.6;
      D.scale.set(i < ativos ? L : 0, 0.008 + k * 0.006, 1); D.updateMatrix(); m.setMatrixAt(i, D.matrix);
    }
    m.instanceMatrix.needsUpdate = true;
  };
  st.mesh = m; return st;
}

/* ---------------- partículas: neve que espirra e cacos de gelo ---------------- */
export function criarParticulas(scene) {
  const tex = (() => { const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'); const gr = x.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.5, 'rgba(255,255,255,0.6)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = gr; x.fillRect(0, 0, 64, 64); return new THREE.CanvasTexture(c); })();
  const N = 900; const geo = new THREE.BufferGeometry(); const pos = new Float32Array(N * 3); const tam = new Float32Array(N); const alf = new Float32Array(N);
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); geo.setAttribute('tam', new THREE.BufferAttribute(tam, 1)); geo.setAttribute('alf', new THREE.BufferAttribute(alf, 1));
  const mat = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { map: { value: tex }, escala: { value: 900 } },
    vertexShader: 'attribute float tam; attribute float alf; varying float vA; uniform float escala; void main(){ vA = alf; vec4 mv = modelViewMatrix*vec4(position,1.0); gl_PointSize = tam*escala/-mv.z; gl_Position = projectionMatrix*mv; }',
    fragmentShader: 'uniform sampler2D map; varying float vA; void main(){ vec4 c = texture2D(map, gl_PointCoord); gl_FragColor = vec4(vec3(0.96,0.97,1.0), c.a*vA); }' });
  const pts = new THREE.Points(geo, mat); pts.frustumCulled = false; scene.add(pts);
  const jatos = []; /* {t0, origem, n, raio, sobe, dur, tam} */
  const cacoMat = new THREE.MeshPhysicalMaterial({ color: '#d8ecff', roughness: 0.05, transmission: 0.3, transparent: true, opacity: 0.85, clearcoat: 1 });
  const NC = 140; const cacos = new THREE.InstancedMesh(new THREE.TetrahedronGeometry(0.03, 0), cacoMat, NC); cacos.frustumCulled = false; cacos.castShadow = true; scene.add(cacos);
  const estouros = []; const D = new THREE.Object3D();
  const S = {
    jato(t0, origem, o = {}) { jatos.push({ t0, origem, n: o.n || 120, raio: o.raio || 0.4, sobe: o.sobe || 0.8, dur: o.dur || 1.2, tam: o.tam || 0.06, seed: jatos.length * 7 + 1 }); },
    estouro(t0, pontos) { estouros.push({ t0, pontos }); },
    atualizar(t) {
      let k = 0;
      for (const j of jatos) { const u = (t - j.t0) / j.dur; if (u < 0 || u > 1) continue; setSeed(j.seed);
        for (let i = 0; i < j.n && k < N; i++, k++) { const a = rnd() * 6.283, r = j.raio * (0.3 + rnd()), v = j.sobe * (0.4 + rnd()); const e = 1 - Math.pow(1 - u, 2);
          pos[k * 3] = j.origem[0] + Math.cos(a) * r * e + u * 0.3; pos[k * 3 + 1] = j.origem[1] + v * e * (1 - u) * 1.2; pos[k * 3 + 2] = j.origem[2] + Math.sin(a) * r * e; tam[k] = j.tam * (0.5 + rnd()); alf[k] = (1 - u) * 0.9; } }
      for (; k < N; k++) { alf[k] = 0; tam[k] = 0; }
      geo.attributes.position.needsUpdate = geo.attributes.tam.needsUpdate = geo.attributes.alf.needsUpdate = true;
      let c = 0;
      for (const e of estouros) { const dt = t - e.t0; if (dt < 0 || dt > 1.6) continue; setSeed(91);
        for (let i = 0; i < NC; i++, c++) { const p = e.pontos[i % e.pontos.length]; const dir = new THREE.Vector3(rnd() - 0.5, rnd() * 0.8 + 0.2, rnd() - 0.5).normalize(); const sp = 1.2 + rnd() * 1.8;
          let y = p[1] + dir.y * sp * dt - 4.9 * dt * dt; y = Math.max(y, 0.015);
          D.position.set(p[0] + dir.x * sp * dt, y, p[2] + dir.z * sp * dt); D.rotation.set(rnd() * 6 + dt * 9, rnd() * 6 + dt * 7, 0); D.scale.setScalar((0.5 + rnd() * 1.4) * (dt > 1.2 ? (1.6 - dt) / 0.4 : 1)); D.updateMatrix(); cacos.setMatrixAt(i, D.matrix); } }
      for (let i = c; i < NC; i++) { D.scale.setScalar(0); D.updateMatrix(); cacos.setMatrixAt(i, D.matrix); }
      cacos.instanceMatrix.needsUpdate = true;
    },
  };
  return S;
}

/* Monte de neve em volta do corpo atolado: bolotas achatadas que aparecem quando o bichano afunda. */
export function criarMonte(scene) {
  setSeed(21); const g = new THREE.Group(); scene.add(g); const mat = new THREE.MeshStandardMaterial({ color: P.neve, roughness: 0.95 });
  const bolas = []; for (let i = 0; i < 40; i++) { const a = i / 40 * 6.283 + rnd() * 0.3; const m = new THREE.Mesh(new THREE.IcosahedronGeometry(1, 2), mat); m.castShadow = m.receiveShadow = true; g.add(m); bolas.push({ m, a, r: 0.24 + rnd() * 0.1, s: 0.03 + rnd() * 0.04, rz: 0.4 + rnd() * 0.1 }); }
  return { g, ajustar(u, x, z) { for (const b of bolas) { const s = b.s * clamp(u); b.m.scale.set(s * 1.4, s * 0.8, s * 1.3); b.m.position.set(x + Math.cos(b.a) * b.r, alturaChao(x, z) + s * 0.2, z + Math.sin(b.a) * b.rz); } } };
}

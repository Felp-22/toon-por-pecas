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
  uNoite: { value: 0 }, uGeloCara: { value: 0 },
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
uniform float uDens, uCinza, uManchas, uRosetas, uGeloY, uBrilhoGelo, uTempo, uNevoaDens, uEscMancha, uRecebeMancha, uBarrigaOn, uEscuro, uNoite, uGeloCara, uCara, uAnel;
uniform vec3 uLuzDir, uCorLuz, uCeu, uChao, uNevoa, uCorA, uCorB, uCorBarriga, uCorMancha, uCorGelo, uMancheOff;
varying vec3 vN; varying vec3 vW; varying vec3 vLocal; varying float vH;
float h13(vec3 p){ p = fract(p * vec3(0.1031, 0.1030, 0.0973)); p += dot(p, p.yxz + 33.33); return fract((p.x + p.y) * p.z); }
vec3 h33(vec3 p){ p = fract(p * vec3(0.1031, 0.1030, 0.0973)); p += dot(p, p.yxz + 33.33); return fract((p.xxy + p.yxx) * p.zyx); }
float fio(vec3 c, out float id){ vec3 i = floor(c); vec3 f = fract(c); float best = 9.0; id = 0.0;
  for (int x = 0; x <= 1; x++) for (int y = 0; y <= 1; y++) for (int z = 0; z <= 1; z++) { vec3 g = vec3(x, y, z); vec3 o = g + h33(i + g) * 0.8 + 0.1 - f; float d = dot(o, o); if (d < best) { best = d; id = h13(i + g); } }
  return sqrt(best); }
float worley(vec3 p, out float idm, out vec3 ov){ vec3 i = floor(p); vec3 f = fract(p); float b = 9.0; idm = 0.0; ov = vec3(0.0);
  for (int x = -1; x <= 1; x++) for (int y = -1; y <= 1; y++) for (int z = -1; z <= 1; z++) { vec3 g = vec3(x, y, z); vec3 o = g + h33(i + g + 17.0) - f; float d = dot(o, o); if (d < b) { b = d; idm = h13(i + g + 5.0); ov = o; } }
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
    /* rosetas de leopardo-das-neves: anel aberto e quebrado em 3 ou 4 pedaços, miolo um pouco mais escuro que o fundo.
       Onde a peça é pequena (cabeça, patas) o anel vira pinta cheia. */
    float idm; vec3 ov; float F = worley(vLocal * uEscMancha * mix(1.0, 1.45, uRosetas * uAnel) + uMancheOff, idm, ov);
    float raio = mix(0.34, 0.74, uRosetas * uAnel) * uManchas * (0.7 + 0.5 * idm) * (1.0 - barriga);
    float sp = 1.0 - smoothstep(raio - 0.05, raio, F);
    float ang = atan(ov.y, ov.x + ov.z * 0.7);
    float arco = fract(ang / 6.2832 + idm * 3.7);
    float aberto = smoothstep(0.0, 0.04, arco) * (1.0 - smoothstep(0.74, 0.8, arco));
    float pedacos = smoothstep(-0.8, -0.45, sin(ang * (3.0 + floor(idm * 2.0)) + idm * 11.0));
    float miolo = 1.0 - smoothstep(raio * 0.66 - 0.03, raio * 0.66, F);
    float anel = sp * (1.0 - miolo) * mix(1.0, aberto * pedacos, uRosetas * uAnel);
    float cheia = sp * (1.0 - uRosetas * uAnel);
    float m = max(anel, cheia);
    col = mix(col, col * vec3(0.74, 0.72, 0.7), miolo * sp * uRosetas * uAnel);
    col = mix(col, uCorMancha, m * uRecebeMancha);
  }
  col *= uEscuro;
  col *= 0.82 + 0.36 * id;
  float ao = mix(0.32, 1.0, pow(vH, 0.7));
  float gelo = clamp((uGeloY - vW.y) / 0.08, 0.0, 1.0);
  gelo = max(gelo, uCara * smoothstep(0.0, 0.12, uGeloCara * 1.25 - h13(floor(vLocal * 34.0) + 3.0) * 0.25 - (1.0 - vH) * 0.05));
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
export function materialPelo({ len = 0.03, dens = 90, k = 1, escMancha = 5, recebeMancha = 1, barriga = 1, droop = 0.35, escuro = 1, off = [0, 0, 0], cara = 0, anel = 1, proprio = null } = {}) {
  return new THREE.ShaderMaterial({
    uniforms: { ...PELO, uLen: { value: len }, uDens: { value: dens * 2.3 }, uK: { value: k }, uEscMancha: { value: escMancha }, uRecebeMancha: { value: recebeMancha },
      uBarrigaOn: { value: barriga }, uDroop: { value: droop }, uEscuro: { value: escuro }, uMancheOff: { value: new THREE.Vector3(...off) }, uCara: { value: cara }, uAnel: { value: anel }, ...(proprio || {}) },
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
  mola: new THREE.MeshStandardMaterial({ color: '#c3c9d2', roughness: 0.25, metalness: 0.85 }),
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
  G.cranio = pelo(elipsoide(0.235, 0.215, 0.215), { parent: cab, k: 0.35, len: 0.024, dens: 110, escMancha: 9, off: [4, 4, 4], barriga: 0, cascas: 28, cara: 1, anel: 0 });
  for (const s of [-1, 1]) pelo(elipsoide(0.11, 0.09, 0.1), { parent: cab, pos: [s * 0.12, -0.1, 0.09], k: 0.6, len: 0.028, dens: 110, escMancha: 9, barriga: 1, cascas: 24, cara: 1, anel: 0 });
  G.focinho = pelo(elipsoide(0.085, 0.06, 0.06), { parent: cab, pos: [0, -0.07, 0.185], len: 0.012, dens: 140, recebeMancha: 0, barriga: 1, droop: 0.1, cascas: 16, cara: 1 });
  /* orelhas: cone com pelo curto por fora e pele rosada por dentro */
  G.orelhas = [];
  for (const s of [-1, 1]) {
    const o = new THREE.Group(); o.position.set(s * 0.14, 0.15, -0.01); o.rotation.set(-0.15, 0, -s * 0.42); cab.add(o);
    const cg = new THREE.ConeGeometry(0.075, 0.15, 4, 1); cg.rotateY(Math.PI / 4); cg.scale(1, 1, 0.45); cg.translate(0, 0.07, 0);
    pelo(cg, { parent: o, len: 0.008, dens: 140, recebeMancha: 0, droop: 0.05, cascas: 12, cara: 1 });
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
    const lidMat = materialPelo({ len: 0.006, dens: 160, recebeMancha: 0, barriga: 0, droop: 0, cara: 1 });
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
  const nz = new THREE.Mesh(new THREE.SphereGeometry(0.03, 24, 16), MAT.nariz); nz.scale.set(1.25, 0.75, 0.8); nz.position.set(0, -0.045, 0.24); cab.add(nz); G.nariz = nz; G.narizBase = nz.position.clone();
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
    pelo(capsula(0.06, 0.17), { parent: q, k: 0.6, len: 0.022, dens: 100, escMancha: 7, off: [s, z * 9, 1], cascas: 22, anel: 0.7 });
    const j = new THREE.Group(); j.position.y = -0.2; q.add(j);
    const canela = pelo(capsula(0.044, 0.17), { parent: j, k: 0.45, len: 0.017, dens: 110, escMancha: 9, off: [s * 2, z * 7, 3], cascas: 20, anel: 0 });
    /* mola (só nas patas de trás): espiral de metal que aparece dentro da canela quando a fala diz "molas" */
    let mola = null;
    if (z < 0) { const pts = []; for (let k = 0; k <= 160; k++) { const u = k / 160; const a = u * Math.PI * 2 * 5.5; pts.push(new THREE.Vector3(Math.cos(a) * 0.05, -u * 0.2, Math.sin(a) * 0.05)); }
      mola = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 400, 0.011, 8, false), MAT.mola); mola.castShadow = true; mola.scale.setScalar(0.001); j.add(mola); }
    const pa = new THREE.Group(); pa.position.y = -0.2; j.add(pa);
    const pg = elipsoide(0.06, 0.04, 0.075); pg.translate(0, 0.01, 0.02);
    const patak = pelo(pg, { parent: pa, k: 0.3, len: 0.014, dens: 120, recebeMancha: 0, barriga: 0, cascas: 18 });
    const gar = []; for (let k = 0; k < 4; k++) { const c = new THREE.Mesh(new THREE.SphereGeometry(0.011, 10, 8), MAT.garra); c.scale.set(1, 0.7, 1.6); c.position.set((k - 1.5) * 0.024, -0.018, 0.088); pa.add(c); gar.push(c); }
    G.pernas.push({ nome, q, j, pa, s, z, fase, patak, gar, canela, mola });
  }
  /* rabo: corrente de 10 gomos curvos */
  /* rabo grosso e longo: 14 gomos de 4,5 cm (63 cm com raboK = 1; 90 cm com raboK = 1,43) */
  G.rabo = []; let pai = new THREE.Group(); pai.position.set(0, 0.06, -0.36); corpo.add(pai); G.raboBase = pai;
  for (let i = 0; i < 14; i++) {
    const r = lerp(0.062, 0.056, i / 13); const L = 0.045;
    const gm = new THREE.Group(); if (i) gm.position.y = L; pai.add(gm);
    const m = pelo(capsula(r, L * 0.6), { parent: gm, rot: [Math.PI, 0, 0], len: 0.036 + i * 0.0012, dens: 95, escMancha: 6, off: [i * 0.37, 2, 5], cascas: 20, droop: 0.2 });
    m.position.y = L * 0.8;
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
  const rc = p.raboCurva ?? 0.25, ro = p.raboOnda || 0, rk = p.raboK || 1, rr = p.raboR || 1, en = p.raboEnrola || 0, bal = p.raboBalanco || 0;
  G.raboBase.rotation.set(-0.5 + (p.raboErgue || 0), p.raboLado || 0, 0, 'YXZ'); /* YXZ: o giro lateral age depois de deitar o rabo */
  const nR = G.rabo.length;
  G.rabo.forEach((s, i) => { s.g.rotation.set(-rc * (i > nR / 2 ? 1.4 : 0.6) * 10 / nR, 0, (Math.sin(t * 3 - i * 0.6) * ro * 0.18 + en * 0.26 + bal * (i < 3 ? 0.35 : 0.04)) * 10 / nR * (i ? 1 : 1));
    if (i) s.g.position.y = s.L * rk; s.m.scale.set(rr, rk, rr); });
  const nzE = p.narizEsc || 1; G.focinho.scale.set(lerp(1, nzE, 0.8), nzE, lerp(1, nzE, 1.1)); G.nariz.scale.set(1.25 * nzE, 0.75 * nzE, 0.8 * nzE);
  G.nariz.position.set(G.narizBase.x, G.narizBase.y + (nzE - 1) * 0.01, G.narizBase.z + (nzE - 1) * 0.07);
  for (const L of G.pernas) if (L.mola) { const mo = clamp(p.mola || 0); L.mola.scale.set(mo * 1.15, mo * (p.molaComp || 1), mo * 1.15); L.canela.scale.set(1 - mo * 0.75, 1, 1 - mo * 0.75); }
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
    fragmentShader: 'uniform vec3 cT, cH; uniform float uNoite; varying vec3 vP; float hs(vec3 p){ p = fract(p*vec3(0.1031,0.103,0.0973)); p += dot(p,p.yxz+33.33); return fract((p.x+p.y)*p.z); } void main(){ vec3 c = mix(cH, cT, smoothstep(0.0, 0.45, vP.y));' +
        ' float nu = sin(vP.x*7.0+sin(vP.z*5.0+vP.y*9.0)*1.8)*sin(vP.z*6.0+vP.x*2.5+sin(vP.x*11.0)*0.8)*0.6+sin(vP.x*19.0+vP.z*13.0)*0.25; float faixa = smoothstep(0.03,0.16,vP.y)*(1.0-smoothstep(0.32,0.62,vP.y));' +
        ' c = mix(c, vec3(1.0), smoothstep(0.15,0.75,nu)*faixa*0.55); c = mix(c, c*vec3(0.85,0.88,0.95), smoothstep(0.45,0.9,nu)*faixa*0.35);' +
        ' c = mix(c, c*vec3(0.12,0.17,0.36), uNoite); c += vec3(step(0.9975, hs(floor(vP*420.0)))*smoothstep(0.05,0.3,vP.y)*uNoite*0.9); gl_FragColor = vec4(c,1.0);\n#include <colorspace_fragment>\n}' }));
  scene.add(ceu); M.ceu = ceu;
  scene.fog = new THREE.FogExp2(P.nevoa, 0.018); M.fog = scene.fog;
  /* chão com dunas */
  const g = new THREE.PlaneGeometry(400, 400, 320, 320); g.rotateX(-Math.PI / 2);
  const pa = g.attributes.position; for (let i = 0; i < pa.count; i++) pa.setY(i, alturaChao(pa.getX(i), pa.getZ(i)));
  g.computeVertexNormals();
  /* textura da neve: ondulações de vento (sastrugi) no relevo + manchas azuladas suaves na cor, tudo desenhado aqui */
  const neveTex = (() => { const N = 1024; const c = document.createElement('canvas'); c.width = c.height = N; const x = c.getContext('2d'); x.fillStyle = '#808080'; x.fillRect(0, 0, N, N);
    for (let i = 0; i < 260; i++) { const y0 = rnd() * N, x0 = rnd() * N, L = 120 + rnd() * 380, A = 6 + rnd() * 14, f = 0.01 + rnd() * 0.02, w = 3 + rnd() * 7;
      for (const [dy, v] of [[-w * 0.5, 175], [w * 0.5, 85]]) { x.strokeStyle = `rgba(${v},${v},${v},0.55)`; x.lineWidth = w; x.lineCap = 'round'; x.beginPath();
        for (let k = 0; k <= 30; k++) { const xx = x0 + k / 30 * L, yy = y0 + dy + Math.sin(xx * f + i) * A; k ? x.lineTo(xx % N, yy) : x.moveTo(xx % N, yy); } x.stroke(); } }
    for (let i = 0; i < 26000; i++) { const v = 105 + rnd() * 60; x.fillStyle = `rgb(${v},${v},${v})`; x.fillRect(rnd() * N, rnd() * N, 1 + rnd() * 2, 1 + rnd() * 2); }
    const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(70, 70); t.anisotropy = 8; return t; })();
  const neveCor = (() => { const N = 512; const c = document.createElement('canvas'); c.width = c.height = N; const x = c.getContext('2d'); x.fillStyle = '#ffffff'; x.fillRect(0, 0, N, N);
    for (let i = 0; i < 90; i++) { const r = 30 + rnd() * 110; const gr = x.createRadialGradient(0, 0, 0, 0, 0, r); gr.addColorStop(0, 'rgba(196,212,232,0.45)'); gr.addColorStop(1, 'rgba(196,212,232,0)');
      for (const [ox, oy] of [[0, 0], [N, 0], [0, N], [N, N], [-N, 0], [0, -N]]) { x.save(); x.translate(rnd() * N + ox * 0, rnd() * N); x.scale(2.2, 1); x.fillStyle = gr; x.beginPath(); x.arc(0, 0, r, 0, 7); x.fill(); x.restore(); break; } }
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(14, 14); return t; })();
  const chao = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ color: P.neve, map: neveCor, roughness: 0.9, bumpMap: neveTex, bumpScale: 1.4 }));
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

/* ---------------- pegadas: covinhas azuladas no chão, cada uma aparece no instante em que a pata pisa ---------------- */
export function criarPegadas(scene, max = 400) {
  const tex = (() => { const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d');
    const gr = x.createRadialGradient(64, 64, 8, 64, 64, 62); gr.addColorStop(0, 'rgba(120,145,185,0.75)'); gr.addColorStop(0.6, 'rgba(150,172,205,0.5)'); gr.addColorStop(0.85, 'rgba(255,255,255,0.35)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
    x.fillStyle = gr; x.beginPath(); x.ellipse(64, 64, 62, 62, 0, 0, 7); x.fill();
    for (const [dx, dy] of [[-30, -46], [-10, -54], [10, -54], [30, -46]]) { x.fillStyle = 'rgba(110,135,178,0.55)'; x.beginPath(); x.arc(64 + dx * 0.9, 64 + dy * 0.85 + 10, 9, 0, 7); x.fill(); }
    return new THREE.CanvasTexture(c); })();
  const mat = new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, fog: true });
  const geo = new THREE.PlaneGeometry(1, 1); geo.rotateX(-Math.PI / 2);
  const m = new THREE.InstancedMesh(geo, mat, max); m.frustumCulled = false; m.renderOrder = 1; scene.add(m);
  const lista = []; const D = new THREE.Object3D();
  return {
    marcar(t0, x, z, giro, tam = 0.1, ate = 999) { if (lista.length < max) lista.push({ t0, x, z, giro, tam, ate }); },
    atualizar(t, noite = 0) {
      lista.forEach((p, i) => { const on = t >= p.t0 && t < p.ate; const s = on ? p.tam : 0; D.position.set(p.x, alturaChao(p.x, p.z) + 0.004, p.z); D.rotation.set(0, p.giro, 0); D.scale.set(s * 0.85, 1, s * 1.15); D.updateMatrix(); m.setMatrixAt(i, D.matrix); });
      for (let i = lista.length; i < max; i++) { D.scale.setScalar(0); D.updateMatrix(); m.setMatrixAt(i, D.matrix); }
      m.instanceMatrix.needsUpdate = true; mat.opacity = 1 - noite * 0.5;
    },
  };
}

/* ---------------- penhasco: coluna de pedra facetada com paredão quase vertical e tampa de neve ---------------- */
export function criarPenhasco(scene, x, z, h, r, semente = 7) {
  setSeed(semente); const gr = new THREE.Group(); gr.position.set(x, alturaChao(x, z) - 0.3, z); scene.add(gr);
  const g = new THREE.CylinderGeometry(r * 0.92, r * 1.12, h + 0.3, 11, 9); g.translate(0, (h + 0.3) / 2, 0);
  const pa = g.attributes.position; const jit = {};
  for (let i = 0; i < pa.count; i++) { const X = pa.getX(i), Y = pa.getY(i), Z = pa.getZ(i); const k = `${X.toFixed(3)},${Y.toFixed(3)},${Z.toFixed(3)}`;
    if (!jit[k]) jit[k] = [0.82 + rnd() * 0.32, (rnd() - 0.5) * 0.35]; const [f, dy] = jit[k]; const topo = Y > h + 0.2;
    pa.setXYZ(i, X * (topo ? 0.97 : f), topo ? Y : Y + dy * (Y > 0.1 ? 1 : 0), Z * (topo ? 0.97 : f)); }
  g.computeVertexNormals();
  const rocha = new THREE.MeshStandardMaterial({ color: '#7b828c', roughness: 0.95, flatShading: true });
  const m = new THREE.Mesh(g, rocha); m.castShadow = m.receiveShadow = true; gr.add(m);
  /* faixas de neve nas saliências e tampa grossa no topo */
  const neve = new THREE.MeshStandardMaterial({ color: '#f3f6fa', roughness: 0.9, flatShading: true });
  const tg = new THREE.CylinderGeometry(r * 0.99, r * 0.95, 0.35, 14, 1); const tp = tg.attributes.position;
  for (let i = 0; i < tp.count; i++) { if (tp.getY(i) > 0) tp.setY(i, tp.getY(i) + (rnd() - 0.3) * 0.12); else { tp.setX(i, tp.getX(i) * (0.96 + rnd() * 0.08)); tp.setZ(i, tp.getZ(i) * (0.96 + rnd() * 0.08)); tp.setY(i, tp.getY(i) - rnd() * 0.25); } }
  tg.computeVertexNormals(); const tampa = new THREE.Mesh(tg, neve); tampa.position.y = h + 0.3 + 0.02; tampa.castShadow = tampa.receiveShadow = true; gr.add(tampa);
  for (let i = 0; i < 7; i++) { const a = rnd() * 6.28, yy = 1 + rnd() * (h - 2); const b = new THREE.Mesh(new THREE.SphereGeometry(1, 8, 4, 0, 6.29, 0, 1.2), neve); b.scale.set(0.35 + rnd() * 0.4, 0.12, 0.25); b.position.set(Math.cos(a) * r * 0.98, yy, Math.sin(a) * r * 0.98); b.rotation.y = -a; gr.add(b); }
  return { grupo: gr, topo: gr.position.y + h + 0.3 + 0.17, x, z, r };
}

/* ---------------- carneiro-azul: pelo curto cinza-azulado, barriga clara, chifres curvos, patas finas escuras ---------------- */
export function criarCarneiro(scene) {
  const proprio = { uCorA: { value: cor('#8a93a1') }, uCorB: { value: cor('#8a93a1') }, uCinza: { value: 1 }, uCorBarriga: { value: cor('#ece8df') }, uManchas: { value: 0 }, uCresce: { value: 1 }, uGeloY: { value: -50 }, uGeloCara: { value: 0 } };
  const o = (x = {}) => ({ len: 0.014, dens: 120, recebeMancha: 0, droop: 0.15, cascas: 14, proprio, ...x });
  const raiz = new THREE.Group(); scene.add(raiz); const C = { raiz };
  const corpo = new THREE.Group(); corpo.position.y = 0.62; raiz.add(corpo); C.corpo = corpo;
  pelo(elipsoide(0.2, 0.2, 0.36), o({ parent: corpo }));
  const pesc = new THREE.Group(); pesc.position.set(0, 0.1, 0.3); pesc.rotation.x = -0.7; corpo.add(pesc); C.pescoco = pesc;
  pelo(capsula(0.09, 0.2), o({ parent: pesc, rot: [Math.PI, 0, 0] }));
  const cab = new THREE.Group(); cab.position.set(0, 0.25, 0.02); cab.rotation.x = 0.9; pesc.add(cab); C.cabeca = cab;
  pelo(elipsoide(0.09, 0.1, 0.16), o({ parent: cab, pos: [0, 0, 0.05] }));
  const focMat = new THREE.MeshStandardMaterial({ color: '#d9d3c6', roughness: 0.8 });
  const foc = new THREE.Mesh(elipsoide(0.065, 0.06, 0.07), focMat); foc.position.set(0, -0.03, 0.17); cab.add(foc);
  const nar = new THREE.Mesh(new THREE.SphereGeometry(0.014, 10, 8), MAT.nariz); for (const s of [-1, 1]) { const n = nar.clone(); n.position.set(s * 0.022, -0.01, 0.235); cab.add(n); }
  const olhoM = new THREE.MeshPhysicalMaterial({ color: '#d9b24a', roughness: 0.2, clearcoat: 1 });
  for (const s of [-1, 1]) { const e = new THREE.Mesh(new THREE.SphereGeometry(0.026, 16, 12), olhoM); e.position.set(s * 0.078, 0.03, 0.08); cab.add(e);
    const pu = new THREE.Mesh(new THREE.BoxGeometry(0.004, 0.012, 0.03), MAT.pupila); pu.rotation.z = Math.PI / 2; pu.position.set(s * 0.09, 0.03, 0.093); cab.add(pu); }
  /* chifres grossos curvos para trás e para baixo */
  const chifreM = new THREE.MeshStandardMaterial({ color: '#b5a688', roughness: 0.7, flatShading: false });
  for (const s of [-1, 1]) { const pts = []; for (let k = 0; k <= 24; k++) { const u = k / 24; const a = u * Math.PI * 1.35; pts.push(new THREE.Vector3(s * (0.06 + u * 0.1), 0.06 + Math.sin(a) * 0.12, -Math.cos(a) * 0.12 + 0.1 - u * 0.04)); }
    const curva = new THREE.CatmullRomCurve3(pts); const tg = new THREE.TubeGeometry(curva, 48, 1, 10, false); const tp = tg.attributes.position; const nrm = tg.attributes.normal;
    /* afina o tubo da base para a ponta */
    for (let i = 0; i < tp.count; i++) { const seg = Math.floor(i / 11) / 48; const rr = lerp(0.04, 0.012, seg); const c = curva.getPointAt(Math.min(seg, 1)); tp.setXYZ(i, c.x + nrm.getX(i) * rr, c.y + nrm.getY(i) * rr, c.z + nrm.getZ(i) * rr); }
    tg.computeVertexNormals(); const ch = new THREE.Mesh(tg, chifreM); ch.castShadow = true; cab.add(ch); }
  for (const s of [-1, 1]) { const or = new THREE.Mesh(elipsoide(0.025, 0.012, 0.05), focMat); or.position.set(s * 0.1, 0.02, -0.02); or.rotation.y = s * 0.8; cab.add(or); }
  /* patas finas */
  const pataM = new THREE.MeshStandardMaterial({ color: '#3d3e44', roughness: 0.8 }); C.pernas = [];
  for (const [sx, z] of [[-1, 0.24], [1, 0.24], [-1, -0.24], [1, -0.24]]) { const q = new THREE.Group(); q.position.set(sx * 0.11, -0.08, z); corpo.add(q);
    pelo(capsula(0.055, 0.12), o({ parent: q, rot: [Math.PI, 0, 0], pos: [0, -0.12, 0] }));
    const c = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.018, 0.42, 8), pataM); c.position.y = -0.3; c.castShadow = true; q.add(c);
    const casco = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.028, 0.04, 8), MAT.pupila); casco.position.y = -0.52; q.add(casco); C.pernas.push(q); }
  const rab = new THREE.Mesh(elipsoide(0.04, 0.03, 0.06), pataM); rab.position.set(0, 0.06, -0.37); corpo.add(rab);
  raiz.traverse(m => { if (m.isMesh) m.castShadow = true; });
  return C;
}

/* Peças do caso gato-de-rua: gato, Mainha, roda, caixa e a rua da casa de Mainha.
   Visual da referência: low-poly, faces planas (flatShading), cores sólidas e sem contorno. Unidade: metro. */
import { THREE, T, RAMP, Tube, lerp } from '../../nucleo/core.js';
import { PALETA as C } from './estilo.js';
export { C };

/* ---------- primitivas de face plana, sem contorno ---------- */
const F = (c, o = {}) => T(c, { flatShading: true, ...o });
function por(m, o) {
  m.castShadow = o.cast !== false; m.receiveShadow = o.recv !== false;
  if (o.pos) m.position.set(...o.pos); if (o.rot) m.rotation.set(...o.rot);
  if (o.scl != null) m.scale.set(...(Array.isArray(o.scl) ? o.scl : [o.scl, o.scl, o.scl]));
  if (o.parent) o.parent.add(m); return m;
}
const mat = (c, o) => (o && o.isMaterial) ? o : F(c, o || {});
export const caixa = (w, h, d, c, o = {}) => por(new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat(c, o.mat)), o);
export const cil = (rt, rb, h, c, o = {}) => por(new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, o.seg || 8, 1, !!o.open), mat(c, o.mat)), o);
export const ico = (r, c, o = {}) => por(new THREE.Mesh(new THREE.IcosahedronGeometry(r, o.det ?? 1), mat(c, o.mat)), o);
export const esf = (r, c, o = {}) => por(new THREE.Mesh(new THREE.SphereGeometry(r, o.seg || 12, o.seg2 || 8, 0, Math.PI * 2, 0, o.theta || Math.PI), mat(c, o.mat)), o);
export const cone = (r, h, c, o = {}) => por(new THREE.Mesh(new THREE.ConeGeometry(r, h, o.seg || 6), mat(c, o.mat)), o);
export const toro = (r, t, c, o = {}) => por(new THREE.Mesh(new THREE.TorusGeometry(r, t, o.rseg || 5, o.seg || 20, o.arc || Math.PI * 2), mat(c, o.mat)), o);
export const torno = (pts, c, o = {}) => por(new THREE.Mesh(new THREE.LatheGeometry(pts.map(p => new THREE.Vector2(p[0], p[1])), o.seg || 10), mat(c, o.mat)), o);
export const grp = (pai, pos, rot) => { const x = new THREE.Group(); if (pos) x.position.set(...pos); if (rot) x.rotation.set(...rot); if (pai) pai.add(x); return x; };
/* material próprio (não compartilhado), para cor ou brilho que mudam no tempo */
export const matVivo = (c, o = {}) => new THREE.MeshToonMaterial({ color: c, gradientMap: RAMP, flatShading: true, ...o });

const _v = new THREE.Vector3(), _q = new THREE.Quaternion(), _m = new THREE.Matrix4(), BAIXO = new THREE.Vector3(0, -1, 0);
/* aponta o eixo -y de um grupo para um ponto do mundo (braço esticado, perna, dedo) */
export function apontar(grupo, alvoMundo) {
  grupo.parent.updateWorldMatrix(true, false); /* inclui os pais: o boneco pode ter acabado de mudar de lugar */
  const p = new THREE.Vector3(); grupo.getWorldPosition(p);
  _v.copy(alvoMundo).sub(p).normalize();
  grupo.parent.getWorldQuaternion(_q); _v.applyQuaternion(_q.clone().invert());
  grupo.quaternion.setFromUnitVectors(BAIXO, _v);
}

/* =================== GATO =================== */
/* root = pés no chão, frente para +z. rolo = giro do corpo para deitar de lado.
   pose({ sent, deit, dobra, corre, fase, cab:[yaw,pitch,roll], olhos:[E,D], olhar:[x,y], boca, ericado, patinha }) */
export function gato() {
  const root = grp(), rolo = grp(root), U = {};
  const corpo = grp(rolo);
  ico(1, C.gato, { parent: corpo, scl: [0.095, 0.092, 0.165] });
  ico(1, C.gatoClaro, { parent: corpo, scl: [0.068, 0.066, 0.13], pos: [0, -0.034, 0.03] });
  for (const z of [-0.09, -0.04, 0.01, 0.06]) ico(1, C.gatoEsc, { parent: corpo, scl: [0.05, 0.02, 0.016], pos: [0, 0.084, z], det: 0 });
  /* coxas (aparecem quando sentado) */
  const coxas = [-1, 1].map(s => ico(1, C.gato, { parent: rolo, scl: [0.05, 0.068, 0.088], pos: [s * 0.072, 0.066, -0.04] }));
  /* patas: grupo no ombro/quadril, osso para baixo (-y) */
  const perna = (s, frente) => {
    const p = grp(rolo); const L = 0.14;
    cil(0.024, 0.02, L, frente ? C.gato : C.gato, { parent: p, pos: [0, -L / 2, 0], seg: 6 });
    ico(0.026, C.gatoClaro, { parent: p, pos: [0, -L, 0.012], scl: [1, 0.62, 1.25], det: 1 });
    p.userData = { s, frente, L }; return p;
  };
  const pernas = [perna(-1, true), perna(1, true), perna(-1, false), perna(1, false)];
  /* cabeça */
  const cab = grp(rolo);
  ico(0.118, C.gato, { parent: cab, scl: [1.06, 0.9, 0.95] });
  ico(1, C.gatoClaro, { parent: cab, scl: [0.062, 0.042, 0.04], pos: [0, -0.045, 0.086] });
  ico(1, C.gatoClaro, { parent: cab, scl: [0.035, 0.03, 0.02], pos: [-0.03, -0.035, 0.094], det: 0 });
  ico(1, C.gatoClaro, { parent: cab, scl: [0.035, 0.03, 0.02], pos: [0.03, -0.035, 0.094], det: 0 });
  cone(0.016, 0.014, C.focinho, { parent: cab, pos: [0, -0.02, 0.118], rot: [Math.PI, 0, 0], seg: 3 });
  for (const x of [-0.05, 0, 0.05]) ico(1, C.gatoEsc, { parent: cab, scl: [0.012, 0.01, 0.04], pos: [x * 0.6, 0.098, 0.02], det: 0, rot: [0.5, 0, x * 3] });
  /* orelhas (a esquerda tem a ponta torta, de briga de rua) */
  const orelhas = [-1, 1].map(s => {
    const o = grp(cab, [s * 0.066, 0.078, -0.005], [0, 0, -s * 0.38]);
    cone(0.044, 0.085, C.gato, { parent: o, pos: [0, 0.04, 0], seg: 4, rot: [0, Math.PI / 4, 0] });
    cone(0.028, 0.06, C.focinho, { parent: o, pos: [0, 0.034, 0.018], seg: 3 });
    if (s < 0) { const ponta = grp(o, [0, 0.07, 0], [0.9, 0, 0.3]); cone(0.02, 0.035, C.gato, { parent: ponta, pos: [0, 0.012, 0], seg: 4 }); o.children[0].scale.set(1, 0.78, 1); }
    return o;
  });
  /* olhos: abre (scale.y), íris que olha, linha de olho fechado */
  const olhos = [-1, 1].map(s => {
    const o = grp(cab, [s * 0.047, 0.012, 0.094], [0, s * 0.3, 0]);
    const abre = grp(o);
    esf(0.037, C.gatoClaro, { parent: abre, scl: [1, 1, 0.5], seg: 14, seg2: 10 });
    const iris = grp(abre, [0, 0, 0.011]);
    esf(0.029, C.olhoVerde, { parent: iris, scl: [1, 1, 0.45], seg: 14, seg2: 10 });
    const pup = esf(0.018, C.pupila, { parent: iris, pos: [0, 0, 0.007], scl: [0.5, 1, 0.45], seg: 12, seg2: 8 });
    esf(0.0068, '#ffffff', { parent: iris, pos: [s * -0.004 + 0.008, 0.011, 0.016], seg: 8, seg2: 6 });
    const linha = caixa(0.066, 0.007, 0.008, C.pupila, { parent: o, pos: [0, -0.004, 0.016] });
    /* pálpebra de cima: casca laranja que desce sobre o olho */
    const palp = grp(o); esf(0.04, C.gato, { parent: palp, theta: Math.PI / 2, scl: [1.02, 1, 0.6], seg: 14, seg2: 6 });
    return { o, abre, iris, pup, linha, palp };
  });
  const bigodes = [];
  for (const s of [-1, 1]) for (const k of [-1, 0, 1]) bigodes.push(caixa(0.1, 0.0035, 0.0035, C.bigode, { parent: cab, pos: [s * 0.095, -0.04 + k * 0.012, 0.075], rot: [0, s * 0.25, s * k * 0.18], cast: false }));
  const boca = grp(cab, [0, -0.064, 0.098]);
  const bocaAberta = ico(1, C.boca, { parent: boca, scl: [0.026, 0.02, 0.012] });
  const lingua = ico(1, C.focinho, { parent: boca, scl: [0.016, 0.008, 0.01], pos: [0, -0.008, 0.004] });
  /* cauda: tubo de face plana */
  const tubo = new Tube(F(C.gato), 12, 6); tubo.mesh.children[0].visible = false; rolo.add(tubo.mesh);
  const pontaCauda = ico(0.024, C.gatoEsc, { parent: rolo });

  const V = (a, b, u) => a.map((x, i) => lerp(x, b[i], u));
  const P3 = (a) => new THREE.Vector3(...a);
  U.pose = (p = {}) => {
    const s = p.sent ?? 1, d = p.deit ?? 0, run = p.corre ?? 0, ph = p.fase ?? 0, dob = p.dobra ?? 0, er = p.ericado ?? 0;
    /* corpo */
    const bob = run * Math.abs(Math.sin(ph)) * 0.018;
    corpo.position.set(0, lerp(0.15, 0.135, s) + bob, lerp(0, -0.02, s));
    corpo.rotation.set(lerp(0, -1.05, s) + run * Math.sin(ph) * 0.12, 0, 0);
    corpo.scale.setScalar(1 + er * 0.1);
    for (const c of coxas) { c.visible = s > 0.05; c.scale.set(0.05 * s + 0.001, 0.068 * s + 0.001, 0.088 * s + 0.001); }
    /* cabeça */
    const cy = lerp(0.235, 0.315, s), cz = lerp(0.18, 0.05, s);
    cab.position.set(0, cy + bob * 0.6, cz);
    const [ya, pi, ro] = p.cab || [0, 0, 0];
    cab.rotation.set(pi, ya, ro, 'YXZ'); cab.scale.setScalar(1 + er * 0.06);
    /* patas */
    for (const pe of pernas) {
      const { s: lado, frente } = pe.userData;
      const pEm = frente ? [lado * 0.045, 0.14, 0.11] : [lado * 0.048, 0.14, -0.11];
      const pSent = frente ? [lado * 0.04, 0.145, 0.075] : [lado * 0.078, 0.05, -0.02];
      pe.position.set(...V(pEm, pSent, s));
      let rx = frente ? 0 : lerp(0, -1.45, s);
      if (run) rx += run * Math.sin(ph + (frente ? 0 : Math.PI)) * 0.85;
      if (dob) rx += dob * (frente ? -1.2 : 1.1);
      if (frente && lado > 0 && p.patinha) rx -= p.patinha * 1.9; /* levanta a pata direita (fecho) */
      let rz = d * (p.duro ? lado * 0.25 : 0);
      pe.rotation.set(rx, 0, rz);
    }
    /* olhos */
    const [oe, od] = p.olhos || [1, 1]; const [lx, ly] = p.olhar || [0, 0];
    olhos.forEach((o, i) => {
      const a = i === 0 ? oe : od;
      o.abre.scale.set(1 + Math.max(0, a - 1) * 0.35, Math.max(0.02, Math.min(a, 1.4)), 1);
      o.abre.visible = a > 0.1; o.linha.visible = a <= 0.1;
      o.palp.visible = a > 0.1 && a < 0.98;
      o.palp.rotation.x = lerp(-Math.PI / 2 - 0.25, 0.12, Math.min(1, a)); /* fechado = casca cobre */
      o.iris.position.set(lx * 0.01, ly * 0.009, 0.011);
      o.pup.scale.set((a > 1.05 ? 0.9 : 0.5), 1, 0.45);
    });
    for (const o of orelhas) o.rotation.x = er * -0.35;
    const b = p.boca ?? 0; bocaAberta.scale.set(0.022 + b * 0.012, 0.004 + b * 0.024, 0.012); lingua.visible = b > 0.3;
    /* cauda */
    const ct = p.tempo || 0, bal = Math.sin(ct * 2.2) * 0.04 * (1 - d);
    const cSent = [[0, 0.06, -0.13], [0.07, 0.025, -0.17], [0.15, 0.02, -0.08], [0.14 + bal, 0.02, 0.04]];
    const cEm = [[0, 0.17, -0.15], [0, 0.22, -0.25], [0, 0.31 + run * -0.06, -0.28 - run * 0.06], [0.02 + bal, 0.37 + run * -0.1, -0.24 - run * 0.12]];
    const cDur = [[0, 0.15, -0.15], [0, 0.15, -0.25], [0, 0.15, -0.35], [0, 0.15, -0.44]];
    let pts = cEm.map((q, i) => V(q, cSent[i], s));
    if (p.duro) pts = pts.map((q, i) => V(q, cDur[i], d));
    if (dob) pts = pts.map((q, i) => V(q, [[0, 0.1, -0.14], [0.09, 0.08, -0.18], [0.16, 0.06, -0.06], [0.13, 0.05, 0.08]][i], dob));
    tubo.update(pts.map(P3), (u) => (0.024 - u * 0.008) * (1 + er * 0.5));
    pontaCauda.position.set(...pts[3]); pontaCauda.scale.setScalar(1 + er * 0.5);
    /* deitar de lado: gira no eixo da frente e sobe o meio corpo */
    rolo.rotation.z = d * (p.lado || 1) * Math.PI / 2; rolo.position.y = d * 0.095;
  };
  U.cab = cab; U.rolo = rolo; U.pernas = pernas; U.olhos = olhos;
  root.userData = U; U.pose({}); return root;
}

/* =================== MAINHA =================== */
/* root = pés no chão, frente +z. pose({ sentada, noite, cab:[yaw,pitch,roll], olhos, sobr:[E,D], boca, bracoE/bracoD: {alvo} ou [ox,oz,cot] }) */
export function mainha() {
  const root = grp(), U = {};
  const pernas = grp(root);
  const roupaMats = { dia: F(C.vestido), noite: F(C.camisola) };
  const vest = [];
  for (const s of [-1, 1]) {
    cil(0.05, 0.042, 0.44, C.pele, { parent: pernas, pos: [s * 0.085, -0.22, 0], seg: 7 });
    caixa(0.1, 0.03, 0.2, C.chinelo, { parent: pernas, pos: [s * 0.085, -0.425, 0.03] });
  }
  pernas.position.y = 0.44;
  /* saia com pivô na cintura */
  const saia = grp(root, [0, 0.98, 0]);
  vest.push(torno([[0.0, -0.6], [0.31, -0.6], [0.28, -0.36], [0.22, -0.1], [0.17, 0.03]], C.vestido, { parent: saia, seg: 9, mat: roupaMats.dia }));
  const bolinhas = grp(saia);
  for (let i = 0; i < 22; i++) {
    /* bolinha colada na face da saia: raio do perfil no ponto y, recuado para a face plana de 9 lados */
    const y = -0.54 + (i * 0.37 % 1) * 0.46, a = i * 2.39996, PF = [[-0.6, 0.31], [-0.36, 0.28], [-0.1, 0.22], [0.03, 0.17]];
    let k = 0; while (k < 2 && y > PF[k + 1][0]) k++;
    const rp = lerp(PF[k][1], PF[k + 1][1], (y - PF[k][0]) / (PF[k + 1][0] - PF[k][0]));
    const af = Math.round(a / (Math.PI * 2 / 9) - 0.5) * (Math.PI * 2 / 9) + Math.PI / 9, r = rp * Math.cos(Math.PI / 9) + 0.003;
    const b = ico(0.019, C.vestidoBolinha, { parent: bolinhas, pos: [Math.sin(af) * r, y, Math.cos(af) * r], det: 0, cast: false, scl: [1, 1, 0.25] });
    b.rotation.y = af; b.position.x += Math.cos(af) * 0.05 * ((i % 3) - 1); b.position.z -= Math.sin(af) * 0.05 * ((i % 3) - 1);
  }
  /* tronco */
  const tronco = grp(root, [0, 0.98, 0]);
  vest.push(torno([[0.17, 0.0], [0.19, 0.17], [0.205, 0.32], [0.16, 0.4], [0.06, 0.445]], C.vestido, { parent: tronco, seg: 9, mat: roupaMats.dia }));
  ico(1, C.pele, { parent: tronco, scl: [0.12, 0.06, 0.06], pos: [0, 0.4, 0.05], det: 1 });
  cil(0.052, 0.058, 0.12, C.pele, { parent: tronco, pos: [0, 0.48, 0], seg: 7 });
  /* braços */
  const bracos = [-1, 1].map(s => {
    const omb = grp(tronco, [s * 0.215, 0.35, 0]);
    const manga = cil(0.062, 0.058, 0.12, C.vestido, { parent: omb, pos: [0, -0.04, 0], seg: 7, mat: roupaMats.dia }); vest.push(manga);
    cil(0.045, 0.04, 0.28, C.pele, { parent: omb, pos: [0, -0.14, 0], seg: 7 });
    const cot = grp(omb, [0, -0.28, 0]);
    cil(0.04, 0.034, 0.25, C.pele, { parent: cot, pos: [0, -0.125, 0], seg: 7 });
    const mao = grp(cot, [0, -0.27, 0]);
    ico(0.046, C.pele, { parent: mao, scl: [0.9, 1.1, 0.6] });
    const dedo = cil(0.012, 0.011, 0.08, C.pele, { parent: mao, pos: [0, -0.07, 0.01], seg: 5 });
    return { omb, cot, mao, dedo };
  });
  /* cabeça */
  const cab = grp(tronco, [0, 0.52, 0]);
  ico(0.122, C.pele, { parent: cab, scl: [0.92, 1.08, 0.98], pos: [0, 0.1, 0] });
  const cabelo = grp(cab);
  ico(0.126, C.cabelo, { parent: cabelo, scl: [0.97, 1, 1], pos: [0, 0.13, -0.025] });
  ico(0.066, C.cabelo, { parent: cabelo, pos: [0, 0.215, -0.085] });
  const lenco = grp(cab);
  ico(0.137, C.lenco, { parent: lenco, scl: [1, 0.95, 1.02], pos: [0, 0.14, -0.03] });
  ico(0.042, C.lenco, { parent: lenco, pos: [0, 0.245, 0.06] }); ico(0.03, C.lenco, { parent: lenco, pos: [0.04, 0.24, 0.085] });
  const olhos = [-1, 1].map(s => {
    const o = grp(cab, [s * 0.043, 0.118, 0.104], [0, s * 0.2, 0]);
    const abre = grp(o); esf(0.025, C.olhoBranco, { parent: abre, scl: [1, 1, 0.5], seg: 12, seg2: 8 });
    const pup = esf(0.014, C.olhoEsc, { parent: abre, pos: [0, 0, 0.008], scl: [1, 1, 0.5], seg: 10, seg2: 6 });
    const palp = grp(o); esf(0.027, C.pele, { parent: palp, theta: Math.PI / 2, scl: [1.02, 1, 0.6], seg: 12, seg2: 5 });
    const linha = caixa(0.048, 0.006, 0.006, C.olhoEsc, { parent: o, pos: [0, -0.002, 0.012] });
    return { o, abre, pup, palp, linha };
  });
  const sobr = [-1, 1].map(s => { const g = grp(cab, [s * 0.045, 0.162, 0.112]); caixa(0.055, 0.013, 0.014, C.cabelo, { parent: g }); return g; });
  ico(1, C.peleEsc, { parent: cab, pos: [0, 0.088, 0.124], scl: [0.028, 0.022, 0.02] });
  const boca = grp(cab, [0, 0.038, 0.112]);
  const labio = ico(1, C.labio, { parent: boca, scl: [0.036, 0.011, 0.012] });
  const dentro = ico(1, '#3a1216', { parent: boca, scl: [0.03, 0.006, 0.01], pos: [0, 0, 0.004] });
  for (const s of [-1, 1]) toro(0.021, 0.0055, C.brinco, { parent: cab, pos: [s * 0.112, 0.03, 0.0], rot: [0, Math.PI / 2, 0], rseg: 4, seg: 10, cast: false });

  U.pose = (p = {}) => {
    const k = p.sentada ?? 0, D = 0.5;
    root.userData.descer = k * D;
    pernas.position.set(0, 0.44 + k * D, k * 0.36);
    for (const c of pernas.children) if (c.geometry.type === 'BoxGeometry') { c.position.z = 0.03; }
    saia.rotation.x = -1.25 * k; saia.scale.set(1, lerp(1, 0.7, k), 1);
    /* noite */
    const n = !!p.noite; vest.forEach(v => v.material = n ? roupaMats.noite : roupaMats.dia);
    bolinhas.visible = !n; cabelo.visible = !n; lenco.visible = n;
    /* tronco e cabeça */
    tronco.rotation.set(p.troncoX || 0, 0, p.troncoZ || 0);
    const [ya, pi, ro] = p.cab || [0, 0, 0]; cab.rotation.set(pi, ya, ro, 'YXZ');
    const [oe, od] = p.olhos || [1, 1]; const [lx, ly] = p.olhar || [0, 0];
    olhos.forEach((o, i) => { const a = i ? od : oe; o.abre.scale.set(1, Math.max(0.05, Math.min(a, 1.3)), 1); o.abre.visible = a > 0.1; o.linha.visible = a <= 0.1; o.palp.visible = a > 0.1 && a < 0.97; o.palp.rotation.x = lerp(-Math.PI / 2 - 0.25, 0.1, Math.min(1, a)); o.pup.position.set(lx * 0.007, ly * 0.006, 0.008); });
    const [se, sd] = p.sobr || [0, 0];
    sobr.forEach((g, i) => { const v = i ? sd : se; g.position.y = 0.162 + v * 0.018; g.rotation.z = (i ? -1 : 1) * v * -0.25; });
    const b = p.boca ?? 0; labio.scale.set(0.036 - b * 0.006, 0.011 + b * 0.05, 0.012); dentro.scale.set(0.028, 0.004 + b * 0.046, 0.01); dentro.visible = b > 0.08;
    /* braços: { alvo: Vector3 do mundo } aponta o braço esticado; ou [ombroX, ombroZ, cotovelo, ombroY] */
    bracos.forEach((br, i) => {
      const q = i ? p.bracoD : p.bracoE; const lado = i ? 1 : -1;
      br.dedo.visible = !!(q && q.alvo);
      if (q && q.alvo) { br.cot.rotation.set(0, 0, 0); apontar(br.omb, q.alvo); return; }
      const [ox, oz, ct, oy] = q || [0, 0.12, 0, 0];
      br.omb.quaternion.setFromEuler(new THREE.Euler(ox, oy || 0, lado * oz, 'XYZ'));
      br.cot.rotation.set(ct, 0, 0);
    });
  };
  U.bracos = bracos; U.cab = cab; U.tronco = tronco;
  root.userData = U; U.pose({}); return root;
}

/* =================== RODA DE EXERCÍCIO =================== */
export function roda(R = 0.25, prof = 0.17) {
  const root = grp(), U = {}; const Y = R + 0.045;
  caixa(0.34, 0.03, 0.24, C.suporte, { parent: root, pos: [0, 0.015, -0.03] });
  for (const s of [-1, 1]) { const perna = grp(root, [s * 0.13, 0.03, -prof / 2 - 0.035], [0, 0, s * 0.42]); cil(0.013, 0.013, Y / Math.cos(0.42), C.suporte, { parent: perna, pos: [0, Y / Math.cos(0.42) / 2, 0], seg: 6 }); }
  cil(0.02, 0.02, prof / 2 + 0.05, C.suporte, { parent: root, pos: [0, Y, -prof / 2 - 0.015], rot: [Math.PI / 2, 0, 0], seg: 8 });
  const giro = grp(root, [0, Y, 0]);
  for (const z of [-prof / 2, prof / 2]) toro(R, 0.016, C.roda, { parent: giro, pos: [0, 0, z], rseg: 4, seg: 24 });
  const N = 22; for (let i = 0; i < N; i++) { const a = i / N * Math.PI * 2; cil(0.007, 0.007, prof, C.rodaEsc, { parent: giro, pos: [Math.cos(a) * (R - 0.004), Math.sin(a) * (R - 0.004), 0], rot: [Math.PI / 2, 0, 0], seg: 4 }); }
  for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2; caixa(R * 2 - 0.02, 0.018, 0.01, C.roda, { parent: giro, pos: [0, 0, -prof / 2], rot: [0, 0, a] }); }
  cil(0.04, 0.04, 0.03, C.rodaEsc, { parent: giro, pos: [0, 0, -prof / 2], rot: [Math.PI / 2, 0, 0], seg: 8 });
  /* laço de presente, preso no aro de cima (gira junto) */
  const laco = grp(giro, [0, R + 0.02, 0]);
  for (const s of [-1, 1]) cone(0.04, 0.08, C.laco, { parent: laco, pos: [s * 0.045, 0.015, 0], rot: [0, 0, s * 1.75], seg: 4 });
  ico(0.022, C.laco, { parent: laco, pos: [0, 0.012, 0] });
  for (const s of [-1, 1]) caixa(0.02, 0.07, 0.006, C.laco, { parent: laco, pos: [s * 0.025, -0.035, 0.03], rot: [0, 0, s * 0.35] });
  caixa(0.03, 0.006, prof + 0.04, C.laco, { parent: laco, pos: [0, -0.012, 0] });
  U.giro = giro; U.laco = laco; U.R = R; U.Y = Y;
  root.userData = U; return root;
}

/* =================== CAIXA DE PAPELÃO (a casa do gato) =================== */
export function casinha() {
  const root = grp(); const w = 0.52, h = 0.32, d = 0.4;
  caixa(w, 0.014, d, C.caixa, { parent: root, pos: [0, 0.007, 0] });
  caixa(w, 0.014, d, C.caixa, { parent: root, pos: [0, h, 0] });
  for (const s of [-1, 1]) caixa(0.014, h, d, C.caixaEsc, { parent: root, pos: [s * w / 2, h / 2, 0] });
  caixa(w, h, 0.014, C.caixaEsc, { parent: root, pos: [0, h / 2, -d / 2] });
  const aba = grp(root, [0, h, d / 2], [0.35, 0, 0]); caixa(w, 0.012, 0.15, C.caixa, { parent: aba, pos: [0, 0, 0.075] });
  for (const s of [-1, 1]) { const a = grp(root, [s * w / 2, h / 2, d / 2], [0, s * 0.6, 0]); caixa(0.012, h - 0.02, 0.12, C.caixa, { parent: a, pos: [0, 0, 0.06] }); }
  caixa(0.24, 0.05, 0.005, C.laco, { parent: root, pos: [0.1, h * 0.55, -d / 2 + 0.009], cast: false });
  caixa(0.42, 0.03, 0.3, '#c94b3c', { parent: root, pos: [0, 0.03, -0.02] });
  return root;
}
export function tigela() {
  const root = grp();
  torno([[0.0, 0.0], [0.07, 0.0], [0.085, 0.045], [0.08, 0.05], [0.06, 0.012], [0.0, 0.012]], C.tigela, { parent: root, seg: 10 });
  for (let i = 0; i < 7; i++) ico(0.014, C.racao, { parent: root, pos: [Math.cos(i * 2.1) * 0.035 * (i % 3) / 2, 0.03, Math.sin(i * 2.1) * 0.035 * (i % 3) / 2], det: 0 });
  return root;
}

/* =================== RUA DA CASA DE MAINHA =================== */
export function rua(cena) {
  const R = {};
  /* calçada, meio-fio e rua */
  caixa(14, 0.1, 3.0, C.calcada, { parent: cena, pos: [0, -0.05, 0.25], cast: false });
  for (let x = -7; x <= 7; x += 0.9) caixa(0.025, 0.003, 3.0, C.calcadaJunta, { parent: cena, pos: [x, 0.001, 0.25], cast: false });
  for (const z of [-0.6, 0.45, 1.3]) caixa(14, 0.003, 0.025, C.calcadaJunta, { parent: cena, pos: [0, 0.001, z], cast: false });
  caixa(14, 0.14, 0.16, C.meioFio, { parent: cena, pos: [0, 0.0, 1.8] });
  caixa(30, 0.1, 9, C.asfalto, { parent: cena, pos: [0, -0.13, 6.3], cast: false });
  /* casas do outro lado da rua (aparecem nos contraplanos) */
  [[-4.6, '#e9b949', 3.2], [-0.6, '#e98aa0', 3.6], [3.4, '#7fb7e6', 3.0], [7.2, '#f3eee2', 3.3]].forEach(([x, c, h]) => {
    caixa(3.9, h, 0.3, c, { parent: cena, pos: [x, h / 2, 11.2] });
    caixa(4.1, 0.25, 1.0, C.vizinhaTelhado, { parent: cena, pos: [x, h + 0.1, 10.9] });
    caixa(0.9, 2.0, 0.05, '#5a4a7a', { parent: cena, pos: [x - 0.8, 1.0, 11.03] }); caixa(0.9, 0.8, 0.05, '#2f4f6a', { parent: cena, pos: [x + 0.9, 1.6, 11.03] });
  });
  /* alpendre */
  caixa(9, 0.1, 1.8, C.alpendre, { parent: cena, pos: [0, 0.05, -2.18] });
  for (let x = -4.5; x <= 4.5; x += 0.35) caixa(0.012, 0.003, 1.8, C.alpendreJunta, { parent: cena, pos: [x, 0.101, -2.18], cast: false });
  for (let z = -3.05; z <= -1.3; z += 0.35) caixa(9, 0.003, 0.012, C.alpendreJunta, { parent: cena, pos: [0, 0.101, z], cast: false });
  /* fachada */
  const fz = -3.1, PX = 1.25, PW = 0.92, PH = 2.1, JX = -0.9;
  const parede = matVivo(C.parede);
  /* parede montada em pedaços em volta da porta e da janela */
  const peca = (x0, x1, y0, y1) => caixa(x1 - x0, y1 - y0, 0.2, C.parede, { parent: cena, pos: [(x0 + x1) / 2, (y0 + y1) / 2, fz], mat: parede });
  peca(-4.5, JX - 0.5, 0, 3.0); peca(JX - 0.5, JX + 0.5, 0, 0.95); peca(JX - 0.5, JX + 0.5, 2.0, 3.0); peca(JX + 0.5, PX - PW / 2, 0, 3.0);
  peca(PX - PW / 2, PX + PW / 2, PH, 3.0); peca(PX + PW / 2, 4.5, 0, 3.0);
  caixa(9, 0.42, 0.22, C.paredeBarra, { parent: cena, pos: [0, 0.31, fz + 0.01] });
  /* casas vizinhas */
  caixa(4, 3.1, 0.2, C.vizinhaA, { parent: cena, pos: [-6.5, 1.55, fz - 0.3] }); caixa(4, 3.3, 0.2, C.vizinhaB, { parent: cena, pos: [6.5, 1.65, fz - 0.3] });
  caixa(4.2, 0.22, 1.2, C.vizinhaTelhado, { parent: cena, pos: [-6.5, 3.15, fz - 0.6] }); caixa(4.2, 0.22, 1.2, C.vizinhaTelhado, { parent: cena, pos: [6.5, 3.35, fz - 0.6] });
  /* telhado com beiral */
  const telh = grp(cena, [0, 3.05, fz + 0.55], [0.32, 0, 0]);
  caixa(9.4, 0.1, 1.5, C.telhado, { parent: telh });
  for (let x = -4.6; x <= 4.6; x += 0.26) caixa(0.1, 0.06, 1.5, C.telhadoEsc, { parent: telh, pos: [x, 0.07, 0] });
  /* porta (folha com dobradiça na esquerda) e interior que acende */
  const portaPiv = grp(cena, [PX - PW / 2 + 0.02, 0.1, fz + 0.06]);
  caixa(PW - 0.04, PH - 0.12, 0.05, C.porta, { parent: portaPiv, pos: [(PW - 0.04) / 2, (PH - 0.12) / 2, 0] });
  for (const y of [0.45, 1.25]) caixa(PW - 0.24, 0.55, 0.02, '#3b74bd', { parent: portaPiv, pos: [(PW - 0.04) / 2, y + 0.25, 0.03] });
  ico(0.025, C.brinco, { parent: portaPiv, pos: [PW - 0.14, 1.0, 0.05], det: 0 });
  caixa(PW + 0.16, 0.1, 0.08, C.portaMoldura, { parent: cena, pos: [PX, PH + 0.05, fz + 0.1] });
  for (const s of [-1, 1]) caixa(0.08, PH, 0.08, C.portaMoldura, { parent: cena, pos: [PX + s * (PW / 2 + 0.04), PH / 2, fz + 0.1] });
  const dentroMat = new THREE.MeshBasicMaterial({ color: '#3a2f2a' });
  caixa(PW, PH, 0.02, '#000', { parent: cena, pos: [PX, PH / 2 + 0.05, fz - 0.25], mat: dentroMat, cast: false });
  caixa(PW + 0.2, 0.02, 0.5, '#7a5a40', { parent: cena, pos: [PX, 0.06, fz - 0.05], cast: false });
  /* janela com venezianas e vidro que acende/apaga */
  const vidro = new THREE.MeshBasicMaterial({ color: C.vidroDia });
  caixa(1.0, 1.05, 0.02, '#000', { parent: cena, pos: [JX, 1.475, fz - 0.02], mat: vidro, cast: false });
  caixa(1.12, 0.08, 0.12, C.janelaMoldura, { parent: cena, pos: [JX, 2.02, fz + 0.08] }); caixa(1.16, 0.07, 0.18, C.janelaMoldura, { parent: cena, pos: [JX, 0.94, fz + 0.1] });
  for (const s of [-1, 1]) caixa(0.06, 1.1, 0.1, C.janelaMoldura, { parent: cena, pos: [JX + s * 0.53, 1.475, fz + 0.08] });
  caixa(0.04, 1.0, 0.05, C.janelaMoldura, { parent: cena, pos: [JX, 1.475, fz + 0.03] }); caixa(1.0, 0.04, 0.05, C.janelaMoldura, { parent: cena, pos: [JX, 1.475, fz + 0.03] });
  for (const s of [-1, 1]) { const v = grp(cena, [JX + s * 0.56, 1.475, fz + 0.14], [0, s * -0.5, 0]); caixa(0.5, 1.05, 0.03, C.veneziana, { parent: v, pos: [s * 0.25, 0, 0] }); for (let y = -0.45; y <= 0.45; y += 0.09) caixa(0.46, 0.012, 0.02, '#246e3a', { parent: v, pos: [s * 0.25, y, 0.02] }); }
  /* lâmpada do alpendre */
  cil(0.05, 0.07, 0.12, '#f3efe6', { parent: cena, pos: [PX + 0.75, 2.35, fz + 0.12] });
  const lampMat = new THREE.MeshBasicMaterial({ color: '#d9d3c2' });
  ico(0.06, '#fff', { parent: cena, pos: [PX + 0.75, 2.27, fz + 0.12], mat: lampMat, cast: false });
  /* relógio de parede */
  const CLK = [0.45, 2.15, fz + 0.12];
  const rel = grp(cena, CLK);
  cil(0.19, 0.19, 0.05, C.relogioAro, { parent: rel, rot: [Math.PI / 2, 0, 0], seg: 16 });
  cil(0.165, 0.165, 0.055, C.relogioFundo, { parent: rel, rot: [Math.PI / 2, 0, 0], seg: 16, pos: [0, 0, 0.003] });
  for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; caixa(0.012, i % 3 ? 0.02 : 0.035, 0.01, C.ponteiro, { parent: rel, pos: [Math.sin(a) * 0.14, Math.cos(a) * 0.14, 0.03], rot: [0, 0, -a], cast: false }); }
  const pH = grp(rel, [0, 0, 0.035]); caixa(0.018, 0.085, 0.008, C.ponteiro, { parent: pH, pos: [0, 0.035, 0], cast: false });
  const pM = grp(rel, [0, 0, 0.042]); caixa(0.012, 0.13, 0.008, C.ponteiro, { parent: pM, pos: [0, 0.055, 0], cast: false });
  ico(0.014, C.relogioAro, { parent: rel, pos: [0, 0, 0.048], det: 0, cast: false });
  /* cadeira de plástico */
  const cad = grp(cena, [0.45, 0.1, -2.42]);
  caixa(0.46, 0.04, 0.44, C.cadeira, { parent: cad, pos: [0, 0.43, 0] });
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) cil(0.022, 0.03, 0.43, C.cadeira, { parent: cad, pos: [sx * 0.2, 0.215, sz * 0.19], rot: [sz * 0.08, 0, -sx * 0.08], seg: 6 });
  const enc = grp(cad, [0, 0.45, -0.2], [-0.15, 0, 0]); caixa(0.46, 0.46, 0.035, C.cadeira, { parent: enc, pos: [0, 0.25, 0] });
  for (let i = -2; i <= 2; i++) caixa(0.05, 0.3, 0.04, '#d9d9d3', { parent: enc, pos: [i * 0.08, 0.26, 0.004], cast: false });
  for (const s of [-1, 1]) caixa(0.04, 0.03, 0.42, C.cadeira, { parent: cad, pos: [s * 0.23, 0.66, -0.02] });
  /* muro baixo com grade e portão (portão de x 0,82 a 1,68) */
  const MZ = -1.25, G0 = 0.82, G1 = 1.68;
  const muro = (x0, x1) => { caixa(x1 - x0, 0.55, 0.14, C.muro, { parent: cena, pos: [(x0 + x1) / 2, 0.275, MZ] }); caixa(x1 - x0, 0.04, 0.05, C.grade, { parent: cena, pos: [(x0 + x1) / 2, 1.12, MZ] }); for (let x = x0 + 0.06; x < x1; x += 0.13) cil(0.012, 0.012, 0.57, C.grade, { parent: cena, pos: [x, 0.84, MZ], seg: 4 }); };
  muro(-4.5, G0 - 0.06); muro(G1 + 0.06, 4.5);
  for (const x of [G0 - 0.03, G1 + 0.03]) caixa(0.12, 1.25, 0.16, C.muro, { parent: cena, pos: [x, 0.625, MZ] });
  const portao = grp(cena, [G0 + 0.02, 0.04, MZ]);
  caixa(G1 - G0 - 0.04, 0.04, 0.04, C.grade, { parent: portao, pos: [(G1 - G0) / 2 - 0.02, 0.05, 0] }); caixa(G1 - G0 - 0.04, 0.04, 0.04, C.grade, { parent: portao, pos: [(G1 - G0) / 2 - 0.02, 1.02, 0] });
  for (let x = 0.03; x < G1 - G0 - 0.03; x += 0.1) cil(0.011, 0.011, 1.0, C.grade, { parent: portao, pos: [x, 0.54, 0], seg: 4 });
  /* poste e lua */
  cil(0.07, 0.09, 4.2, C.poste, { parent: cena, pos: [-2.3, 2.1, 1.55], seg: 6 });
  caixa(0.7, 0.06, 0.06, C.poste, { parent: cena, pos: [-2.0, 4.1, 1.55] });
  const posteMat = new THREE.MeshBasicMaterial({ color: '#8a8a80' });
  caixa(0.22, 0.08, 0.14, '#000', { parent: cena, pos: [-1.7, 4.05, 1.55], mat: posteMat, cast: false });
  const lua = esf(1.1, '#000', { parent: cena, pos: [-9, 15, -38], mat: new THREE.MeshBasicMaterial({ color: C.lua }), cast: false, recv: false });
  R.vidro = vidro; R.lampMat = lampMat; R.posteMat = posteMat; R.dentroMat = dentroMat; R.parede = parede; R.lua = lua;
  R.portaPiv = portaPiv; R.portao = portao; R.pH = pH; R.pM = pM; R.cadeira = cad;
  R.PORTA = new THREE.Vector3(PX, 0.1, fz); R.RELOGIO = new THREE.Vector3(...CLK);
  return R;
}

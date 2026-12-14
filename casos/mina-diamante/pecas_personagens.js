/* Personagens novos do caso mina-diamante (takes 2 a 5): guarda, trabalhador de camisa marrom e trabalhador de
   capacete branco. A ESTRUTURA vem do worker2 (braços por pulsos, mão com pegada, pernas por tornozelos, tronco
   pelo quadril, boca reconstruível); a APARÊNCIA vem dos recortes da referência (referencia/recortes/).

   Interface de animação comum (coordenadas locais do personagem, antes da escala; +z = frente; +x = lado
   ESQUERDO dele, que aparece à direita do quadro quando ele olha para a câmera; chão em y = 0):
   - arms(pulsoEsq, pulsoDir, palmaEsq, palmaDir): pulsos [x,y,z] no espaço do tronco; cotovelo por IK.
     palma = direção para onde a palma vira (padrão: para dentro, para o corpo). A mão aponta pelo antebraço.
   - mao(lado, fecha): lado 'E' (+x) ou 'D' (-x); fecha 0 (aberta) .. 1 (punho). Pegada de objeto ~0,55.
   - segurar(lado, obj, pos, rot, pendura): prende obj na pega da mão (filho do grupo da mão) [I-07].
     pendura = true: o objeto fica sempre na vertical (pendurado pela pega), como a meia. soltar(lado).
   - legs(peEsq, peDir, rotPeEsq, rotPeDir): tornozelos [x,y,z]; joelho por IK; calçado acompanha o pé.
   - tronco(x, y, z): inclina/gira o tronco a partir do quadril [I-11]. paraTronco(p): personagem -> tronco.
   - cabeca(x, y, z); olhos(fechado 0..1); olhar(dx, dy); boca(abertura, sorriso, lado).
   - pose de descanso pronta ao criar; ombros em userData.ombros, quadril em userData.quadrilY.
   Ajudante de andar: passada(fase, o) (no fim do arquivo). */
import { THREE, T, box, cyl, sph, capsule, lathe, torus, grp, ctex, lerp, OUTLINE } from '../../nucleo/core.js';
import { C, joelhoIK, refazTubo, botaAlta, montarBoca, worker2 } from './pecas.js';
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
/* tubo de membro reconstruível (geometria refeita por refazTubo; o contorno acompanha) */
const tubo = (pts, r, cor, parent) => { const m = new THREE.Mesh(new THREE.BufferGeometry(), T(cor)); m.castShadow = true; const o = new THREE.Mesh(m.geometry, OUTLINE); o.name = 'outline'; m.add(o); parent.add(m); refazTubo(m, pts, r, 24); return m; };

/* textura do colete laranja (mesma leitura do colete do worker2: duas faixas cinza-claras na metade de baixo) */
const coleteTex = () => ctex(512, 256, (x, w, h) => { x.fillStyle = '#ff7d10'; x.fillRect(0, 0, w, h); x.fillStyle = '#e4e2dc'; x.fillRect(0, h * 0.46, w, h * 0.12); x.fillRect(0, h * 0.72, w, h * 0.12); x.fillStyle = '#b4520a'; x.fillRect(w * 0.245, 0, w * 0.012, h); x.fillStyle = 'rgba(0,0,0,0.12)'; x.fillRect(0, 0, w, h * 0.04); });

/* mão com dedos: origem no pulso, +y = para os dedos, +z = palma. s = lado (+1 esquerda). */
function maoDedos(parent, cor, s, k = 1, luva = false) {
  const h = grp(parent); const inner = grp(h);
  if (luva) cyl(0.052 * k, 0.056 * k, 0.05 * k, cor, { parent: inner, pos: [0, 0.005 * k, 0] });
  const palma = sph(0.056 * k, cor, { parent: inner, pos: [0, 0.058 * k, 0] }); palma.scale.set(1.05, 1.1, 0.6);
  const dedos = [];
  [-0.033, -0.011, 0.011, 0.032].forEach((x, i) => { const dg = grp(inner, [x * k * -s, 0.1 * k, 0.004 * k]); const L = [0.03, 0.036, 0.034, 0.026][s > 0 ? i : 3 - i] * k;
    capsule(0.0155 * k, L, cor, { parent: dg, pos: [0, L / 2 + 0.008 * k, 0] }); dedos.push(dg); });
  const pol = grp(inner, [0.048 * k * s, 0.05 * k, 0.018 * k], [0, 0, -s * 0.75]); capsule(0.017 * k, 0.03 * k, cor, { parent: pol, pos: [0, 0.024 * k, 0] });
  const pega = grp(inner, [0, 0.085 * k, 0.05 * k]);
  const fechar = (f) => { dedos.forEach((d, i) => d.rotation.set(f * (1.45 + i * 0.04), 0, 0)); pol.rotation.set(f * 0.5, -s * f * 0.5, -s * lerp(0.75, 0.2, f)); };
  fechar(0.15);
  return { g: h, pega, fechar };
}

/* capacete de obra (mesma forma do worker2: cúpula, aba larga, ressalto no topo) */
function capacete(head, cor, k = 1) {
  const hh = sph(0.235 * k, cor, { parent: head, pos: [0, 0.065 * k, -0.01 * k], theta: Math.PI / 2, seg: 40 }); hh.scale.set(1, 0.98, 1.03);
  cyl(0.315 * k, 0.315 * k, 0.03 * k, cor, { parent: head, pos: [0, 0.07 * k, 0.015 * k], seg: 48 }); sph(0.04 * k, cor, { parent: head, pos: [0, 0.3 * k, 0] }).scale.set(1, 1.35, 1.2);
}
/* quepe do guarda: cilindro azul-marinho de topo achatado, um pouco mais largo em cima, aba curta, botão dourado */
function quepe(head, r) {
  const q = grp(head, [0, r * 0.62, 0.0], [-0.08, 0, 0]);
  cyl(r * 0.98, r * 0.93, r * 0.62, '#1f2b57', { parent: q, pos: [0, r * 0.31, 0], seg: 40 });
  cyl(r * 0.94, r * 0.94, r * 0.12, '#141b38', { parent: q, pos: [0, r * 0.04, 0], seg: 40, out: false });
  const aba = cyl(r * 0.7, r * 0.7, r * 0.05, '#141b38', { parent: q, pos: [0, 0.0, r * 0.42], seg: 32 }); aba.scale.set(1, 1, 0.75); aba.rotation.x = 0.18;
  sph(r * 0.1, T('#e0b02a', { emissive: new THREE.Color('#5a4000') }), { parent: q, pos: [0, r * 0.3, r * 0.94] }).scale.set(1, 1, 0.5);
  return q;
}

/* ---------------- construtor genérico ---------------- */
function boneco(cfg) {
  cfg = { altura: 2.18, ...cfg };
  const g = new THREE.Group(); const root = grp(g); const k = 1;
  const E = cfg.pernaExtra || 0; const QY = cfg.quadril + E, OY = cfg.ombro, OX = cfg.ombroX, HX = cfg.quadrilX; cfg = { ...cfg, coxa: cfg.coxa + E / 2, canela: cfg.canela + E / 2 };
  /* pernas e calçados */
  const pernas = [], pes = [];
  for (const s of [-1, 1]) {
    const q = [s * HX, QY, 0], a = [s * (HX + 0.01), cfg.tornozelo, 0];
    pernas.push(tubo([q, joelhoIK(q, a, cfg.coxa, cfg.canela), a], cfg.pernaR, cfg.calca, root));
    const bg = grp(root, a); const canela = grp(bg);
    if (cfg.calcado === 'sapato') { const p = sph(0.105, cfg.sapatoCor || '#15151a', { parent: bg, pos: [0, -cfg.tornozelo + 0.06, 0.07] }); p.scale.set(1.05, 0.62, 1.6); cyl(cfg.pernaR * 0.95, cfg.pernaR * 0.98, 0.06, cfg.calca, { parent: canela, pos: [0, 0.01, 0] }); }
    else { const b = botaAlta(bg, { cor: cfg.botaCor || '#4a2c1b' }); bg.userData.bota = b; }
    pes.push({ bg, canela });
  }
  /* tronco */
  const up = grp(root, [0, QY - 0.03, 0]); const ui = grp(up, [0, -(QY - 0.03 - E), 0]);
  const tor = lathe(cfg.troncoPerfil, T(cfg.camisa), { parent: ui, seg: 40 }); tor.scale.z = cfg.troncoZ;
  if (cfg.colete) { const [y0, y1] = cfg.colete; const r = cfg.coleteR; const v = lathe([[r - 0.005, y0], [r, y0 + 0.08], [r, y1 - 0.06], [r - 0.005, y1]], T('#ffffff', { map: coleteTex(), side: THREE.DoubleSide }), { parent: ui, seg: 40 }); v.scale.z = cfg.troncoZ + 0.02; }
  if (cfg.cinto) { const c = torus(cfg.cintoR, 0.042, cfg.cinto, { parent: ui, pos: [0, cfg.cintoY, 0], rot: [Math.PI / 2, 0, 0], seg: 40 }); c.scale.set(1, cfg.troncoZ + 0.04, 1.25); }
  /* cabeça */
  const R = cfg.cabecaR; const head = grp(ui, [0, cfg.cabecaY, 0.01]);
  const pele = cfg.pele;
  const ht = ctex(512, 256, (x, w, h) => { x.fillStyle = pele; x.fillRect(0, 0, w, h); if (cfg.barba) { x.fillStyle = cfg.barba; x.beginPath(); x.ellipse(w * 0.25, h * 0.8, w * 0.16, h * 0.2, 0, 0, 7); x.fill(); } });
  const hm = sph(R, T('#ffffff', { map: ht }), { parent: head, seg: 40, seg2: 28 }); hm.scale.set(1, cfg.cabecaAlt || 1.1, 0.96);
  sph(R * 0.3, pele, { parent: head, pos: [0, -R * 0.17, R * 0.97] }).scale.set(1, 0.9, 0.95);
  for (const s of [-1, 1]) sph(R * 0.21, pele, { parent: head, pos: [s * R * 0.97, -R * 0.05, -R * 0.05] }).scale.set(0.5, 1, 0.8);
  /* olhos com pálpebra (rotação lerp(-PI/2, PI/2, fechado)) */
  const olhos = [], pals = [];
  const ER = R * (cfg.olhoR || 0.2);
  for (const s of [-1, 1]) { const e = grp(head, [s * R * 0.32, R * 0.2, R * 0.9], [0, s * 0.3, 0]); e.scale.set(1, 1.08, 0.62);
    sph(ER, '#ffffff', { parent: e }); const p = sph(ER * 0.5, '#111114', { parent: e, pos: [0, -ER * 0.05, ER * 0.7], out: false }); olhos.push(p);
    const pl = sph(ER * 1.15, pele, { parent: e, theta: Math.PI / 2, seg: 24 }); pl.rotation.x = -Math.PI / 2; pals.push(pl);
    if (cfg.sobrancelha) capsule(R * 0.035, R * 0.2, cfg.sobrancelha, { parent: head, pos: [s * R * 0.34, R * 0.47, R * 0.83], rot: [0, 0, Math.PI / 2 + s * 0.12] });
  }
  if (cfg.bigode) for (const s of [-1, 1]) { const b = sph(R * 0.17, cfg.bigode, { parent: head, pos: [s * R * 0.14, -R * 0.4, R * 0.9], rot: [0, 0, -s * 0.35] }); b.scale.set(1.2, 0.55, 0.6); }
  const ex = R, ey = R * (cfg.cabecaAlt || 1.1), ez = R * 0.96;
  const by = -R * 0.55; const surf = (x, y) => ez * Math.sqrt(Math.max(0.05, 1 - (x / ex) ** 2 - (y / ey) ** 2));
  const base = [[-0.33, by + R * 0.07], [-0.1, by - R * 0.03], [0.12, by - R * 0.03], [0.34, by + R * 0.06]].map(([x, y]) => [x * R, y, surf(x * R, y) + 0.008]);
  const linha = tubo(base, R * 0.045, cfg.labio || '#3a1b12', head); linha.children[0].visible = false;
  if (cfg.chapeu === 'capacete') capacete(head, cfg.chapeuCor);
  if (cfg.chapeu === 'quepe') quepe(head, R);
  /* braços */
  const bracos = [], maos = [];
  for (const s of [-1, 1]) { const m = tubo([[s * OX, OY, 0], [s * (OX + 0.05), OY - 0.3, -0.02], [s * (OX + 0.06), OY - 0.58, 0.03]], cfg.bracoR, cfg.manga, ui); bracos.push(m);
    sph(cfg.bracoR * 1.08, cfg.manga, { parent: ui, pos: [s * OX, OY, 0], out: false });
    const mh = maoDedos(ui, cfg.luva || pele, s, cfg.maoK || 1, !!cfg.luva); maos.push(mh);
    if (cfg.punho) cyl(cfg.bracoR * 1.05, cfg.bracoR * 1.05, 0.05, cfg.punho, { parent: mh.g, pos: [0, -0.015, 0] }); }
  const ombros = [[-OX, OY, 0], [OX, OY, 0]];
  const basis = (y, p) => { const Y = y.clone().normalize(); let Z = p.clone().sub(Y.clone().multiplyScalar(p.dot(Y))); if (Z.lengthSq() < 1e-6) Z = V(0, 0, 1).sub(Y.clone().multiplyScalar(Y.z)); Z.normalize(); const X = V().crossVectors(Y, Z); return new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(X, Y, Z)); };
  const pendurados = [];
  const ud = g.userData;
  ud.root = root; ud.head = head; ud.upper = up; ud.ombros = ombros; ud.quadrilY = QY; ud.maos = maos; ud.pes = pes;
  ud.arms = (wE, wD, palmaE, palmaD) => { [wD, wE].forEach((w, i) => { const s = i ? 1 : -1; const sh = ombros[i];
      const e = joelhoIK(sh, w, cfg.braco1, cfg.braco2, [s * 0.35, -0.25, -1]); refazTubo(bracos[i], [sh, e, w], cfg.bracoR, 24);
      const mh = maos[i].g; mh.position.set(...w); const pal = (i ? palmaE : palmaD) || [-s, 0, 0.25];
      mh.quaternion.copy(basis(V(w[0] - e[0], w[1] - e[1], w[2] - e[2]), V(...pal))); });
    if (pendurados.length) { g.updateMatrixWorld(true); const qg = new THREE.Quaternion(); root.getWorldQuaternion(qg); for (const o of pendurados) { const qp = new THREE.Quaternion(); o.parent.getWorldQuaternion(qp); o.quaternion.copy(qp.invert().multiply(qg)); } } };
  ud.mao = (lado, f) => maos[lado === 'E' ? 1 : 0].fechar(f);
  ud.segurar = (lado, obj, pos = [0, 0, 0], rot = [0, 0, 0], pendura = false) => { const m = maos[lado === 'E' ? 1 : 0]; m.pega.add(obj); obj.position.set(...pos); obj.rotation.set(...rot); if (pendura) pendurados.push(obj); };
  ud.soltar = (lado) => { const m = maos[lado === 'E' ? 1 : 0]; for (const o of [...m.pega.children]) { const i = pendurados.indexOf(o); if (i >= 0) pendurados.splice(i, 1); m.pega.remove(o); } };
  ud.legs = (pE, pD, rE, rD) => { [pD, pE].forEach((a, i) => { const s = i ? 1 : -1; const q = [s * HX, QY, 0]; const kn = joelhoIK(q, a, cfg.coxa, cfg.canela, [0, 0, 1]); refazTubo(pernas[i], [q, kn, a], cfg.pernaR, 24);
      const { bg, canela } = pes[i]; bg.position.set(...a); bg.rotation.set(...((i ? rE : rD) || [0, 0, 0])); bg.updateMatrix();
      const dir = V(kn[0] - a[0], kn[1] - a[1], kn[2] - a[2]).normalize().applyQuaternion(bg.quaternion.clone().invert()); const qc = new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), dir);
      canela.quaternion.copy(qc); if (bg.userData.bota) bg.userData.bota.cano.quaternion.copy(qc); }); };
  ud.tronco = (x = 0, y = 0, z = 0) => up.rotation.set(x, y, z);
  ud.paraTronco = (p) => { up.updateMatrix(); ui.updateMatrix(); const v = V(...p).applyMatrix4(new THREE.Matrix4().multiplyMatrices(up.matrix, ui.matrix).invert()); return [v.x, v.y, v.z]; };
  ud.cabeca = (x = 0, y = 0, z = 0) => head.rotation.set(x, y, z);
  ud.olhos = (f = 0) => { pals.forEach(p => p.rotation.x = lerp(-Math.PI / 2, Math.PI / 2 * 0.98, f)); olhos.forEach(p => p.visible = f < 0.6); };
  ud.olhar = (dx = 0, dy = 0) => olhos.forEach(p => p.position.set(dx * ER * 0.4, -ER * 0.05 + dy * ER * 0.35, ER * 0.7));
  ud.boca = montarBoca(head, linha, { ex, ey, ez, base, cy: by, raio: R * 0.045, escala: R / 0.21 });
  /* pose de descanso */
  const PX = cfg.peX ?? HX + 0.01; const rest = () => { ud.legs([PX, cfg.tornozelo, 0], [-PX, cfg.tornozelo, 0]); ud.arms([OX + 0.07, OY - (cfg.braco1 + cfg.braco2) * 0.97, 0.05], [-(OX + 0.07), OY - (cfg.braco1 + cfg.braco2) * 0.97, 0.05]); };
  rest(); ud.descanso = rest; if (E) { root.scale.setScalar(cfg.altura / (cfg.altura + E)); ud.escala = root.scale.x; }
  return g;
}

/* proporções do worker2 (mesma altura, tronco, cabeça e capacete), usadas pelos dois trabalhadores */
const PROP_TRAB = {
  quadril: 0.98, quadrilX: 0.12, tornozelo: 0.122, coxa: 0.44, canela: 0.43, pernaR: 0.108, ombro: 1.46, ombroX: 0.28, bracoR: 0.074, braco1: 0.34, braco2: 0.32,
  troncoPerfil: [[0, 0.9], [0.25, 0.9], [0.27, 0.96], [0.27, 1.38], [0.255, 1.5], [0.19, 1.57], [0.09, 1.6], [0, 1.61]], troncoZ: 0.8,
  colete: [0.92, 1.42], coleteR: 0.29, cabecaY: 1.84, pernaExtra: 0.4, peX: 0.165, cabecaR: 0.21, chapeu: 'capacete', calcado: 'bota', botaCor: '#4a2c1b', luva: '#e9b526', maoK: 1.05
};
/* trabalhador de camisa marrom, sem máscara (takes 2 e 3): pele clara, camisa marrom de manga comprida,
   colete laranja com faixas cinza, capacete amarelo, luvas amarelas, calça cinza-escura, botas marrons */
export function trabalhadorMarrom(o = {}) {
  return boneco({ ...PROP_TRAB, pele: '#f0c19c', barba: '#d9a582', camisa: '#7b4526', manga: '#7b4526', calca: '#3b3e48', chapeuCor: C.yellow, sobrancelha: '#7a5236', ...o });
}
/* trabalhador de capacete branco (take 3): pele escura, camisa azul de manga comprida, colete laranja,
   luvas amarelas, calça azul-escura, botas marrons, capacete branco */
export function trabalhadorBranco(o = {}) {
  return boneco({ ...PROP_TRAB, pele: '#7a4a2e', barba: '#6a3f27', camisa: '#3d62a5', manga: '#3d62a5', calca: '#2a3553', chapeuCor: '#f3f3ef', sobrancelha: '#2a1a12', labio: '#2a120a', ...o });
}
/* guarda (takes 3 e 4): uniforme azul-marinho, quepe de topo achatado com botão dourado, cinto preto grosso,
   sapatos pretos arredondados grandes, pele morena-clara, mãos sem luva, bigode; mais alto que o ladrão
   (cabeça maior, tronco longo cilíndrico, braços e pernas grossos). O ombro fica abaixo e dentro do arredondado do
   tronco, para a junta do braço não saltar por cima da linha do ombro (referência: ombro liso, guarda_rosto) */
export function guarda(o = {}) {
  return boneco({
    quadril: 1.06, quadrilX: 0.13, tornozelo: 0.1, coxa: 0.5, canela: 0.48, pernaR: 0.125, ombro: 1.55, ombroX: 0.255, bracoR: 0.085, braco1: 0.355, braco2: 0.335, /* ombro dentro da linha do tronco (sem calombo) */
    troncoPerfil: [[0, 0.98], [0.27, 0.98], [0.29, 1.06], [0.3, 1.42], [0.29, 1.6], [0.23, 1.71], [0.11, 1.76], [0, 1.77]], troncoZ: 0.84,
    cinto: '#16161b', cintoY: 1.07, pernaExtra: 0.45, altura: 2.42, peX: 0.15, cintoR: 0.3, cabecaY: 2.03, cabecaR: 0.235, cabecaAlt: 1.04, chapeu: 'quepe', calcado: 'sapato', sapatoCor: '#16161b',
    pele: '#e3a676', barba: '#cf9466', camisa: '#26397a', manga: '#26397a', calca: '#22346e', punho: '#1f2f66', sobrancelha: '#6b3a1e', bigode: '#6b3a1e', maoK: 1.12, olhoR: 0.15, ...o
  });
}

/* passada: ciclo de andar (fase 0..1). Pé de apoio anda para trás em linha reta (sem escorregar se o
   personagem andar para a frente a 4 x passo x cadência por segundo, em unidades locais). Devolve
   { pe, pd, dy, pulsoE, pulsoD }: tornozelos, sobe-desce do corpo e pulsos (para arms). */
export function passada(fase, o = {}) {
  const A = o.passo ?? 0.2, sobe = o.sobe ?? 0.08, hx = o.quadrilX ?? 0.13, ty = o.tornozelo ?? 0.122, ox = o.ombroX ?? 0.28, oy = o.ombro ?? 1.46, br = o.braco ?? 0.56;
  const pe = (f) => { f = ((f % 1) + 1) % 1; if (f < 0.5) return [ty, A - 4 * A * f]; const u = (f - 0.5) * 2; const e = u * u * (3 - 2 * u); return [ty + sobe * Math.sin(Math.PI * u), -A + 2 * A * e]; };
  const [yE, zE] = pe(fase), [yD, zD] = pe(fase + 0.5);
  const dy = -0.02 * Math.abs(Math.cos(fase * Math.PI * 2));
  const bk = o.balanco ?? 1.2; /* balanço de braço medido no andar da referência (~35 graus no passo de contato) */
  const bal = (z) => { const zz = -z * bk; return [0, oy - Math.sqrt(Math.max(0.01, br * br - zz * zz)), zz]; };
  const pE = bal(zE), pD = bal(zD);
  return { pe: [hx, yE, zE], pd: [-hx, yD, zD], dy, pulsoE: [ox + 0.08, pE[1], pE[2] + 0.03], pulsoD: [-(ox + 0.08), pD[1], pD[2] + 0.03] };
}

/* ladrão dos takes 2 a 5: o worker2 com a bota alta e as pernas longas da referência (botaAlta, pernaExtra 0,4), sem
   diamante, na pose de descanso (em pé, braços baixos). É o mesmo da folha de personagens; as galerias e os takes
   usam este, nunca o worker2 do take 1. o.descalco = sem botas (take 4); as outras opções vão para o worker2.
   userData.descanso() volta para esta pose. */
export function ladrao(o = {}) {
  const { descalco = false, ...op } = o; const m = worker2({ botaAlta: true, pernaExtra: 0.4, diamond: false, ...op }); const u = m.userData; const MAO = [0, 0, Math.PI];
  const rest = () => { u.calcado(descalco ? 'descalco' : 'bota'); if (descalco) u.legs([0.15, 0.122, 0], [-0.15, 0.122, 0]); else u.legs([0.17, 0.121, 0], [-0.17, 0.121, 0]);
    u.tronco(0, 0, 0); u.cabeca(0, 0, 0); u.arms([0.38, 0.84, 0.06], [-0.38, 0.84, 0.06], MAO, MAO); };
  rest(); u.descanso = rest; return m;
}

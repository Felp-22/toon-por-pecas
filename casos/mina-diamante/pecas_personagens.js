/* Personagens novos do caso mina-diamante (takes 2 a 5): guarda, trabalhador de camisa marrom e trabalhador de
   capacete branco. A ESTRUTURA vem do worker2 (braços por pulsos, mão com pegada, pernas por tornozelos, tronco
   pelo quadril, boca reconstruível); a APARÊNCIA vem dos recortes da referência (referencia/recortes/).

   Interface de animação comum (coordenadas locais do personagem, antes da escala; +z = frente; +x = lado
   ESQUERDO dele, que aparece à direita do quadro quando ele olha para a câmera; chão em y = 0):
   - arms(pulsoEsq, pulsoDir, palmaEsq, palmaDir, poloEsq, poloDir): pulsos [x,y,z] no espaço do tronco; cotovelo por IK
     (polo = para onde o cotovelo aponta; padrão: para trás, para baixo e para fora).
     palma = direção para onde a palma vira (padrão: para dentro, para o corpo). A mão aponta pelo antebraço.
   - mao(lado, fecha): lado 'E' (+x) ou 'D' (-x); fecha 0 (aberta) .. 1 (punho). Pegada de objeto ~0,55.
     apontar(lado, v): punho com o indicador esticado para a frente da mão (gesto de 'não'); v = false desfaz.
   - segurar(lado, obj, pos, rot, pendura): prende obj na pega da mão (filho do grupo da mão) [I-07].
     pendura = true: o objeto fica sempre na vertical (pendurado pela pega), como a meia. soltar(lado).
   - legs(peEsq, peDir, rotPeEsq, rotPeDir): tornozelos [x,y,z]; joelho por IK; calçado acompanha o pé.
   - tronco(x, y, z): inclina/gira o tronco a partir do quadril [I-11]. paraTronco(p): personagem -> tronco.
   - cabeca(x, y, z); olhos(fechado 0..1); olhar(dx, dy); boca(abertura, sorriso, lado).
   - pose de descanso pronta ao criar; ombros em userData.ombros, quadril em userData.quadrilY.
   Ajudante de andar: passada(fase, o) (no fim do arquivo). */
import { THREE, T, B, box, cyl, sph, capsule, cone, lathe, torus, grp, ctex, lerp, OUTLINE } from '../../nucleo/core.js';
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
  /* apontar(v): só o indicador (o dedo junto do polegar) esticado e mais comprido, os outros e o polegar fechados (gesto de 'não', t19) */
  const apontar = (v = true) => { if (!v) { dedos[0].scale.set(1, 1, 1); return fechar(0.15); } fechar(1); dedos[0].rotation.set(0, 0, 0); dedos[0].scale.set(1, 1.9, 1); pol.rotation.set(0.9, -s * 0.7, -s * 0.05); };
  return { g: h, pega, fechar, apontar };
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


/* ---------------- figurino dos takes 6 a 52 (peças que se vestem; servem ao construtor genérico e ao ladrão) ---------------- */
/* raio do perfil do tronco (lathe) na altura y */
const raioPerfil = (perfil, y) => { for (let i = 0; i < perfil.length - 1; i++) { const [r0, y0] = perfil[i], [r1, y1] = perfil[i + 1]; if (y >= y0 && y <= y1 && y1 > y0) return r0 + (r1 - r0) * (y - y0) / (y1 - y0); } return 0; };
/* polígono convexo [[x, y], ...] colado na frente do tronco (lathe com escala z = Z), afastado dz da superfície.
   Os triângulos são subdivididos para a peça acompanhar a curva do tronco sem entrar nele. */
function naFrente(parent, perfil, Z, poly, cor, dz = 0.004, contorno = false) {
  let area = 0; for (let i = 0; i < poly.length; i++) { const [x0, y0] = poly[i], [x1, y1] = poly[(i + 1) % poly.length]; area += x0 * y1 - x1 * y0; } if (area < 0) poly = [...poly].reverse(); /* sempre anti-horário visto de frente */
  let tris = []; for (let i = 1; i < poly.length - 1; i++) tris.push([poly[0], poly[i], poly[i + 1]]);
  for (let n = 0; n < 3; n++) { const nt = []; for (const [a, b, c] of tris) { const m = (p, q) => [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2]; const ab = m(a, b), bc = m(b, c), ca = m(c, a); nt.push([a, ab, ca], [ab, b, bc], [ca, bc, c], [ab, bc, ca]); } tris = nt; }
  const pos = []; const z = (x, y) => Z * Math.sqrt(Math.max(0, raioPerfil(perfil, y) ** 2 - x * x)) + dz;
  for (const t of tris) for (const [x, y] of t) pos.push(x, y, z(x, y));
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.computeVertexNormals();
  const m = new THREE.Mesh(geo, T(cor)); m.castShadow = true; if (contorno) { const o = new THREE.Mesh(geo, OUTLINE); o.name = 'outline'; m.add(o); } parent.add(m); return m;
}
/* camisa branca em V, lapelas e gravata na frente do paletó (referência: terno_frente, t46). k = escala do tronco */
function peitilho(ui, perfil, Z, o = {}) {
  const top = o.topo ?? 1.5, k = o.k ?? 1, w = 0.115 * k, fundo = top - 0.3 * k;
  const g = grp(ui);
  naFrente(g, perfil, Z, [[-w, top], [0, fundo], [w, top]], o.camisa || '#f2f0ea', 0.004, true);
  for (const s of [-1, 1]) naFrente(g, perfil, Z, [[s * w, top + 0.004], [s * (w + 0.055 * k), top - 0.02], [0.012 * s, fundo - 0.03 * k], [0, fundo]], o.lapela || '#2a2c33', 0.005);
  naFrente(g, perfil, Z, [[-0.028 * k, top - 0.005], [0.028 * k, top - 0.005], [0.02 * k, top - 0.05 * k], [-0.02 * k, top - 0.05 * k]], o.gravata || '#c8202a', 0.008);
  naFrente(g, perfil, Z, [[-0.022 * k, top - 0.05 * k], [0.022 * k, top - 0.05 * k], [0.04 * k, top - 0.34 * k], [0, top - 0.4 * k], [-0.04 * k, top - 0.34 * k]], o.gravata || '#c8202a', 0.008, true);
  return g;
}
/* distintivo dourado no peito, do lado +x (aparece à direita do quadro com o personagem de frente; referência: guarda_distintivo) */
function distintivo(ui, perfil, Z, o) { const y = o.y ?? 1.36, x = o.x ?? 0.15; const r = raioPerfil(perfil, y); const z = Z * Math.sqrt(Math.max(0, r * r - x * x));
  const d = cyl(0.036, 0.036, 0.016, T('#e8b322', { emissive: new THREE.Color('#4a3300') }), { parent: ui, pos: [x, y, z + 0.004], rot: [Math.PI / 2, 0, 0], seg: 28 });
  d.quaternion.setFromUnitVectors(V(0, 1, 0), V(x, 0, z / (Z * Z)).normalize()); return d; }
/* chapéu-coco: copa arredondada preta, fita marrom-escura, aba estreita um pouco virada (referência: coco_rosto, terno_frente) */
export function chapeuCoco(head, R, o = {}) { const k = R / 0.21; const g = grp(head, [0, R * (o.y ?? 0.42), o.z ?? 0], [o.incl ?? -0.06, 0, 0]);
  lathe([[0.222, 0], [0.226, 0.04], [0.22, 0.12], [0.2, 0.185], [0.15, 0.225], [0.07, 0.24], [0, 0.243]].map(([r, y]) => [r * k, y * k]), o.cor || '#1d1d22', { parent: g, seg: 40 });
  cyl(0.229 * k, 0.229 * k, 0.045 * k, o.fita || '#3b2418', { parent: g, pos: [0, 0.03 * k, 0], seg: 40, out: false });
  const aba = lathe([[0.215 * k, -0.006 * k], [0.3 * k, -0.004 * k], [0.335 * k, 0.022 * k], [0.325 * k, 0.03 * k], [0.29 * k, 0.012 * k], [0.215 * k, 0.012 * k]], o.cor || '#1d1d22', { parent: g, seg: 40 }); aba.scale.z = 0.92;
  return g; }
/* boné reto vermelho (amigo): copa cilíndrica de topo chato, um pouco mais larga em cima, faixa mais escura e pala curta */
function bone(head, R, cor = '#d8352b') { const g = grp(head, [0, R * 0.6, 0], [-0.05, 0, 0]);
  cyl(R * 0.97, R * 0.93, R * 0.58, cor, { parent: g, pos: [0, R * 0.29, 0], seg: 40 });
  cyl(R * 0.945, R * 0.945, R * 0.13, '#a3241d', { parent: g, pos: [0, R * 0.065, 0], seg: 40, out: false });
  const pala = cyl(R * 0.62, R * 0.62, R * 0.05, '#a3241d', { parent: g, pos: [0, R * 0.03, R * 0.62], seg: 32 }); pala.scale.set(1, 1, 0.7);
  return g; }
/* óculos: 'escuros' = lentes pretas redondas pequenas; 'redondos' = aro preto grosso em volta do olho (olho visível) */
function oculos(head, R, ER, tipo) { const g = grp(head);
  for (const s of [-1, 1]) { const e = grp(g, [s * R * 0.32, R * 0.2, R * 0.9], [0, s * 0.3, 0]);
    if (tipo === 'escuros') { const l = sph(ER * 1.12, '#121216', { parent: e, pos: [0, 0, ER * 0.62] }); l.scale.set(1, 0.92, 0.32); sph(ER * 0.3, B('#5a5f6e'), { parent: e, pos: [-ER * 0.35, ER * 0.35, ER * 0.98], out: false }).scale.set(1, 0.7, 0.3); }
    else { torus(ER * 1.18, ER * 0.3, '#141418', { parent: e, pos: [0, 0, ER * 0.5] }); } }
  capsule(R * 0.025, R * 0.16, tipo === 'escuros' ? '#121216' : '#141418', { parent: g, pos: [0, R * 0.24, R * 1.0], rot: [0, 0, Math.PI / 2] });
  return g; }
/* cabelo branco cacheado (comprador idoso): bolas grandes cobrindo topo, lados e nuca, sem tampar o rosto (referência: idoso_costas) */
function cabeloCacheado(head, R, cor = '#e7e4df') { const g = grp(head);
  const bolas = [[80, 0, 0.5], [68, 120, 0.5], [68, 240, 0.5], [40, 70, 0.44], [38, 130, 0.48], [36, 180, 0.48], [38, 230, 0.48], [40, 290, 0.44], [12, 110, 0.42], [14, 180, 0.46], [12, 250, 0.42], [-12, 150, 0.38], [-12, 210, 0.38], [55, 30, 0.38], [55, 330, 0.38]];
  for (const [el, az, r] of bolas) { const a = az * Math.PI / 180, e = el * Math.PI / 180; const p = [Math.sin(a) * Math.cos(e) * R * 0.98, Math.sin(e) * R * 1.08 + R * 0.05, Math.cos(a) * Math.cos(e) * R * 0.95]; sph(R * r, cor, { parent: g, pos: p, seg: 20, seg2: 14 }); }
  return g; }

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
    if (cfg.calcado === 'sapato') { const p = sph(0.105, cfg.sapatoCor || '#15151a', { parent: bg, pos: [0, -cfg.tornozelo + (cfg.sapatoY ?? 0.06), 0.07] }); p.scale.set(1.05, 0.62, 1.6);
      if (cfg.sola) { const so = sph(0.106, cfg.sola, { parent: bg, pos: [0, -cfg.tornozelo + 0.035, 0.07], theta: Math.PI / 2 }); so.rotation.x = Math.PI; so.scale.set(1.07, 0.32, 1.62); } cyl(cfg.pernaR * 0.95, cfg.pernaR * 0.98, 0.06, cfg.calca, { parent: canela, pos: [0, 0.01, 0] }); }
    else { const b = botaAlta(bg, { cor: cfg.botaCor || '#4a2c1b' }); bg.userData.bota = b; }
    pes.push({ bg, canela });
  }
  /* tronco */
  const up = grp(root, [0, QY - 0.03, 0]); const ui = grp(up, [0, -(QY - 0.03 - E), 0]);
  const tor = lathe(cfg.troncoPerfil, T(cfg.camisa), { parent: ui, seg: 40 }); tor.scale.z = cfg.troncoZ;
  let colete = null; if (cfg.colete) { const [y0, y1] = cfg.colete; const r = cfg.coleteR; const v = colete = lathe([[r - 0.005, y0], [r, y0 + 0.08], [r, y1 - 0.06], [r - 0.005, y1]], T('#ffffff', { map: coleteTex(), side: THREE.DoubleSide }), { parent: ui, seg: 40 }); v.scale.z = cfg.troncoZ + 0.02; }
  if (cfg.cinto) { const c = torus(cfg.cintoR, 0.042, cfg.cinto, { parent: ui, pos: [0, cfg.cintoY, 0], rot: [Math.PI / 2, 0, 0], seg: 40 }); c.scale.set(1, cfg.troncoZ + 0.04, 1.25); }
  /* cabeça */
  const R = cfg.cabecaR; const head = grp(ui, [0, cfg.cabecaY, 0.01]);
  const pele = cfg.pele;
  const ht = ctex(512, 256, (x, w, h) => { x.fillStyle = pele; x.fillRect(0, 0, w, h); if (cfg.barba) { x.fillStyle = cfg.barba; x.beginPath(); x.ellipse(w * 0.25, h * 0.8, w * 0.16, h * 0.2, 0, 0, 7); x.fill(); } });
  const hm = sph(R, T('#ffffff', { map: ht }), { parent: head, seg: 40, seg2: 28 }); hm.scale.set(1, cfg.cabecaAlt || 1.1, 0.96);
  { const nk = cfg.nariz || 1; sph(R * 0.3 * nk, pele, { parent: head, pos: [0, -R * 0.17 - R * 0.06 * (nk - 1), R * (0.97 + 0.12 * (nk - 1))] }).scale.set(1, 0.9, 0.95); }
  for (const s of [-1, 1]) sph(R * 0.21, pele, { parent: head, pos: [s * R * 0.97, -R * 0.05, -R * 0.05] }).scale.set(0.5, 1, 0.8);
  /* olhos com pálpebra (rotação lerp(-PI/2, PI/2, fechado)) */
  const olhos = [], pals = [];
  const ER = R * (cfg.olhoR || 0.2);
  for (const s of [-1, 1]) { const e = grp(head, [s * R * 0.32, R * 0.2, R * 0.9], [0, s * 0.3, 0]); e.scale.set(1, 1.08, 0.62);
    sph(ER, '#ffffff', { parent: e }); const p = sph(ER * 0.5, '#111114', { parent: e, pos: [0, -ER * 0.05, ER * 0.7], out: false }); olhos.push(p);
    const pl = sph(ER * 1.15, pele, { parent: e, theta: Math.PI / 2, seg: 24 }); pl.rotation.x = -Math.PI / 2; pals.push(pl);
    if (cfg.sobrancelha) capsule(R * 0.035, R * 0.2, cfg.sobrancelha, { parent: head, pos: [s * R * 0.34, R * 0.47, R * 0.83], rot: [0, 0, Math.PI / 2 + s * 0.12] });
  }
  if (cfg.bigode) for (const s of [-1, 1]) { /* bigodeY (fração de R, negativo = abaixo do centro): com nariz grande, o bigode vai abaixo da ponta do nariz e cobre a boca (referência: coco_rosto) */
    const yb = cfg.bigodeY != null ? cfg.bigodeY * R : -R * (0.4 + 0.16 * ((cfg.nariz || 1) - 1)); const xb = s * R * 0.14;
    const zb = cfg.bigodeY != null ? R * 0.96 * Math.sqrt(Math.max(0.05, 1 - (xb / R) ** 2 - (yb / (R * (cfg.cabecaAlt || 1.1))) ** 2)) + R * 0.03 : R * (0.9 + 0.04 * ((cfg.nariz || 1) - 1));
    const b = sph(R * 0.17, cfg.bigode, { parent: head, pos: [xb, yb, zb], rot: [0, 0, -s * (cfg.bigodeGiro ?? 0.35)] }); b.scale.set(...(cfg.bigodeEscala || [1.2, 0.55, 0.6])); }
  const ex = R, ey = R * (cfg.cabecaAlt || 1.1), ez = R * 0.96;
  const by = -R * 0.55; const surf = (x, y) => ez * Math.sqrt(Math.max(0.05, 1 - (x / ex) ** 2 - (y / ey) ** 2));
  const base = [[-0.33, by + R * 0.07], [-0.1, by - R * 0.03], [0.12, by - R * 0.03], [0.34, by + R * 0.06]].map(([x, y]) => [x * R, y, surf(x * R, y) + 0.008]);
  const linha = tubo(base, R * 0.045, cfg.labio || '#3a1b12', head); linha.children[0].visible = false;
  if (cfg.chapeu === 'capacete') capacete(head, cfg.chapeuCor);
  if (cfg.chapeu === 'quepe') quepe(head, R);
  if (cfg.chapeu === 'coco') chapeuCoco(head, R);
  if (cfg.chapeu === 'bone') bone(head, R, cfg.chapeuCor);
  if (cfg.oculos) oculos(head, R, ER, cfg.oculos);
  if (cfg.cabelo === 'cacheado') cabeloCacheado(head, R, cfg.cabeloCor);
  if (cfg.gravata) peitilho(ui, cfg.troncoPerfil, cfg.troncoZ, cfg.gravata);
  if (cfg.distintivo) distintivo(ui, cfg.troncoPerfil, cfg.troncoZ, cfg.distintivo);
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
  ud.root = root; ud.head = head; ud.upper = up; ud.ombros = ombros; ud.pecas = { tor, ui, colete }; ud.pernas = pernas; ud.quadrilY = QY; ud.maos = maos; ud.pes = pes;
  ud.medidas = { L1: cfg.coxa, L2: cfg.canela, QY, PR: cfg.pernaR, tornozelo: cfg.tornozelo, HX, OX, OY, braco: cfg.braco1 + cfg.braco2 };
  ud.arms = (wE, wD, palmaE, palmaD, poloE, poloD) => { [wD, wE].forEach((w, i) => { const s = i ? 1 : -1; const sh = ombros[i];
      const e = joelhoIK(sh, w, cfg.braco1, cfg.braco2, (i ? poloE : poloD) || [s * 0.35, -0.25, -1]); refazTubo(bracos[i], [sh, e, w], cfg.bracoR, 24);
      const mh = maos[i].g; mh.position.set(...w); const pal = (i ? palmaE : palmaD) || [-s, 0, 0.25];
      mh.quaternion.copy(basis(V(w[0] - e[0], w[1] - e[1], w[2] - e[2]), V(...pal))); });
    if (pendurados.length) { g.updateMatrixWorld(true); const qg = new THREE.Quaternion(); root.getWorldQuaternion(qg); for (const o of pendurados) { const qp = new THREE.Quaternion(); o.parent.getWorldQuaternion(qp); o.quaternion.copy(qp.invert().multiply(qg)); } } };
  ud.mao = (lado, f) => maos[lado === 'E' ? 1 : 0].fechar(f); ud.apontar = (lado, v = true) => maos[lado === 'E' ? 1 : 0].apontar(v);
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
  ud.boca = montarBoca(head, linha, { ex, ey, ez, base, cy: by + R * (cfg.bocaAbertaDy || 0), raio: R * 0.045, escala: R / 0.21 });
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
    bocaAbertaDy: -0.13, pele: '#e3a676', barba: '#cf9466', camisa: '#26397a', manga: '#26397a', calca: '#22346e', punho: '#1f2f66', sobrancelha: '#6b3a1e', bigode: '#6b3a1e', maoK: 1.12, olhoR: 0.15, ...o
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

/* ======================= takes 6 a 52 ======================= */
const PERFIL_W2 = [[0, 0.9], [0.25, 0.9], [0.27, 0.96], [0.27, 1.38], [0.255, 1.5], [0.19, 1.57], [0.09, 1.6], [0, 1.61]]; /* tronco do worker2 (lathe, escala z 0,8) */
/* vestir(ladrão, figurino): troca o figurino do worker2 sem mexer na geometria aprovada.
   'macacao' (takes 31 a 33): macacão azul-royal inteiriço (tronco, mangas, calça), capacete branco, mesma máscara,
     luvas pretas e botas marrons; sem colete nem camisa listrada (referência: macacao_lado, macacao_agachado).
   'terno' (takes 44 a 50, disfarce de comprador): paletó e calça cinza-escuros, camisa branca em V, gravata vermelha,
     chapéu-coco preto no lugar do capacete, sapatos pretos; mesma máscara e luvas (referência: terno_frente, terno_lupa).
     O terno usa a bota baixa (sapato) do worker2: criar com ladrao({ figurino: 'terno' }), que já passa botaAlta: false. */
export function vestir(m, figurino) {
  const u = m.userData, P = u.pecas; if (!figurino || figurino === 'listrado') return m;
  const pintar = (mesh, cor) => { mesh.material = T(cor); };
  const roupa = figurino === 'macacao' ? { tronco: '#2f5fcc', manga: '#2f5fcc', calca: '#2a56bd' } : { tronco: '#3a3c44', manga: '#3a3c44', calca: '#34363d' };
  pintar(P.tor, roupa.tronco); P.vest.visible = false; pintar(P.ar, roupa.manga); pintar(P.al, roupa.manga); P.ombros.forEach(o => pintar(o, roupa.manga));
  u.pernas.forEach(p => pintar(p, roupa.calca)); P.quadris.forEach(q => pintar(q, roupa.calca));
  if (figurino === 'macacao') { P.capacete.forEach(c => pintar(c, '#f3f3ef'));
    naFrente(P.ui, PERFIL_W2, 0.8, [[-0.008, 0.95], [0.008, 0.95], [0.008, 1.5], [-0.008, 1.5]], '#1d3f99', 0.003); /* zíper */
    naFrente(P.ui, PERFIL_W2, 0.8, [[-0.1, 1.52], [0, 1.43], [0.1, 1.52], [0.05, 1.56], [-0.05, 1.56]], '#2a56bd', 0.005, true); } /* gola */
  if (figurino === 'terno') { P.capacete.forEach(c => c.visible = false); u.chapeu = chapeuCoco(u.head, 0.21, { y: 0.4 });
    peitilho(P.ui, PERFIL_W2, 0.8, { topo: 1.5, lapela: '#2a2c33' }); P.botasBaixas.forEach(b => pintar(b, '#17171b')); }
  u.figurino = figurino; return m;
}
/* acessórios do ladrão (criados na primeira chamada; mostrar/esconder):
   gota(v): gota de suor azul-clara na têmpora -x (lado esquerdo do quadro), take 50 (referência: susto_gota).
   lupa(v): lupa de joalheiro (monóculo) no olho +x, takes 45 a 50 (referência: terno_lupa).
   indicador(lado, v): dedo indicador esticado na luva ('E' = mão +x, a que segura o diamante; 'D' = mão -x), take 41.
     Com a mão +x em rotação [0, 0, 0] o dedo aponta para cima (+y do tronco). */
function acessoriosLadrao(m) {
  const u = m.userData, h = u.head; let gota = null, lupa = null; const dedos = {};
  u.gota = (v = true) => { if (!gota) { gota = grp(h, [-0.205, 0.075, 0.1], [0, 0, 0.25]); sph(0.026, '#8fd5f6', { parent: gota }); cone(0.0245, 0.045, '#8fd5f6', { parent: gota, pos: [0, 0.03, 0], seg: 20 }); sph(0.008, B('#ffffff'), { parent: gota, pos: [-0.004, 0.006, 0.022], out: false }); } gota.visible = v; };
  u.lupa = (v = true) => { if (!lupa) { lupa = grp(h, [0.075, 0.04, 0.228]); torus(0.043, 0.012, '#9aa1aa', { parent: lupa, seg: 32 }); cyl(0.04, 0.04, 0.006, T('#d3ecf7', { transparent: true, opacity: 0.8 }), { parent: lupa, rot: [Math.PI / 2, 0, 0], seg: 28, out: false }); cyl(0.046, 0.05, 0.035, '#3a3d44', { parent: lupa, pos: [0, 0, -0.022], rot: [Math.PI / 2, 0, 0], seg: 28, open: true }); } lupa.visible = v; };
  u.indicador = (lado = 'E', v = true) => { if (!dedos[lado]) { const L = u.luvas[lado === 'E' ? 1 : 0]; dedos[lado] = lado === 'E' ? capsule(0.026, 0.085, '#18181c', { parent: L, pos: [0.0, 0.1, -0.05] }) : capsule(0.025, 0.08, '#18181c', { parent: L, pos: [0, 0.12, 0] }); } dedos[lado].visible = v; };
  return m;
}
/* ladrão dos takes 6 a 52: o mesmo ladrao() com figurino e acessórios. o.figurino: 'listrado' (padrão) | 'macacao' | 'terno'. */
export function ladraoFigurino(o = {}) { const { figurino = 'listrado', ...op } = o; const m = ladrao({ ...(figurino === 'terno' ? { botaAlta: false } : {}), ...op }); vestir(m, figurino); return acessoriosLadrao(m); }

/* ---------------- medidas (usadas pelas poses abaixo e pelo teste de capacidade; uma fonte só) ----------------
   malhasVisiveis(o): malhas visíveis de o, sem contorno.  pontosEm(o, ref): todos os vértices dessas malhas no espaço de ref.
   minYEm(o, ref): altura do ponto mais baixo de o no espaço de ref (ref = o próprio personagem: chão em y = 0).
   solidoTorneado(mesh): distância assinada (m, negativa = dentro) de um ponto do mundo até um sólido de LatheGeometry
     (tronco, colete), com a transformação atual da malha (escala não uniforme incluída); erro < 1 mm. */
export const malhasVisiveis = (o) => { const r = []; o.traverse(m => { if (!m.isMesh || m.name === 'outline' || !m.geometry.attributes.position) return; let p = m, v = true; while (p) { if (!p.visible) { v = false; break; } p = p.parent; } if (v) r.push(m); }); return r; };
export function pontosEm(o, ref) { o.updateWorldMatrix(true, true); const inv = ref ? ref.matrixWorld.clone().invert() : null; const out = [];
  for (const m of malhasVisiveis(o)) { const p = m.geometry.attributes.position; const M = inv ? inv.clone().multiply(m.matrixWorld) : m.matrixWorld; for (let i = 0; i < p.count; i++) out.push(V(p.getX(i), p.getY(i), p.getZ(i)).applyMatrix4(M)); } return out; }
export const minYEm = (o, ref) => { let y = Infinity; for (const p of pontosEm(o, ref)) y = Math.min(y, p.y); return y; };
export function solidoTorneado(mesh) {
  mesh.updateWorldMatrix(true, false); const MW = mesh.matrixWorld.clone(), inv = MW.clone().invert(); const P = mesh.geometry.parameters.points.map(v => [v.x, v.y]);
  const L = [0]; for (let i = 1; i < P.length; i++) L.push(L[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1])); const TOT = L[L.length - 1];
  const perfil = (s) => { s = Math.min(TOT, Math.max(0, s)); let i = 1; while (i < P.length - 1 && L[i] < s) i++; const k = L[i] > L[i - 1] ? (s - L[i - 1]) / (L[i] - L[i - 1]) : 0; return [P[i - 1][0] + (P[i][0] - P[i - 1][0]) * k, P[i - 1][1] + (P[i][1] - P[i - 1][1]) * k]; };
  const sup = (s, a) => { const [r, y] = perfil(s); return V(r * Math.sin(a), y, r * Math.cos(a)).applyMatrix4(MW); };
  const NS = Math.ceil(TOT / 0.01), NA = 160, amostras = [];
  for (let i = 0; i <= NS; i++) for (let j = 0; j < NA; j++) { const s = i / NS * TOT, a = j / NA * Math.PI * 2; amostras.push([sup(s, a), s, a]); }
  const ys = P.map(p => p[1]), y0 = Math.min(...ys), y1 = Math.max(...ys);
  const raio = (y) => { let r = 0; for (let i = 0; i < P.length - 1; i++) { const [ra, a] = P[i], [rb, b] = P[i + 1]; if (b !== a && y >= Math.min(a, b) && y <= Math.max(a, b)) r = Math.max(r, ra + (rb - ra) * (y - a) / (b - a)); } return r; };
  return (pw) => { const l = pw.clone().applyMatrix4(inv); const dentro = l.y > y0 && l.y < y1 && Math.hypot(l.x, l.z) < raio(l.y);
    let best = Infinity, bs = 0, ba = 0; for (const [q, s, a] of amostras) { const e = q.distanceToSquared(pw); if (e < best) { best = e; bs = s; ba = a; } }
    let ds = TOT / NS, da = Math.PI * 2 / NA; for (let it = 0; it < 4; it++) { let nb = best, ns = bs, na = ba; for (let i = -3; i <= 3; i++) for (let j = -3; j <= 3; j++) { const s = bs + i * ds / 3, a = ba + j * da / 3; const e = sup(s, a).distanceToSquared(pw); if (e < nb) { nb = e; ns = s; na = a; } } best = nb; bs = ns; ba = na; ds /= 3; da /= 3; }
    const d = Math.sqrt(best); return dentro ? -d : d; };
}
/* corpo(u): distância assinada até o tronco e, se visível, o colete (o menor dos dois) */
export function corpo(u) { const P = u.pecas; const ss = [solidoTorneado(P.tor)]; const ve = P.vest || P.colete; if (ve && ve.visible) ss.push(solidoTorneado(ve)); return (pw) => Math.min(...ss.map(f => f(pw))); }
/* folgaAoCorpo(u, obj): menor distância assinada dos vértices de obj (mão, luva) até o corpo */
export function folgaAoCorpo(u, obj) { const f = corpo(u); let d = Infinity; for (const p of pontosEm(obj)) d = Math.min(d, f(p)); return d; }

/* sentar(m, h, o): senta o personagem (ladrão ou construtor genérico) num assento de altura h (no espaço do personagem, chão
   em y = 0): coxas para a frente, pés no chão, e o quadril desce até a parte de baixo da coxa encostar no assento (folga
   o.folga, padrão 0,2 cm), medida nos vértices da calça entre o quadril e o.fundo à frente dele (padrão 0,2 = fundo do
   assento). Devolve os tornozelos usados, para a Atuação ajustar. levantar(m) volta o corpo para a altura de pé
   (a pose de pernas fica por conta de descanso()). */
export function sentar(m, h = 0.48, o = {}) { const u = m.userData, M = u.medidas, esc = u.escala || 1; const tz = M.tornozelo ?? 0.121, hx = (M.HX ?? 0.12) + (o.abre ?? 0.05);
  const az = o.frente ?? M.L1 * 0.95, fundo = o.fundo ?? 0.2, alvo = o.folga ?? 0.002; let ry = h - (M.QY - M.PR) * esc + 0.014;
  const pose = () => { u.root.position.y = ry; const ay = tz - ry / esc; const pe = [hx, ay, az], pd = [-hx, ay, az]; u.legs(pe, pd); return { pe, pd, rootY: ry }; };
  const coxa = () => { let y = Infinity; for (const p of u.pernas) for (const q of pontosEm(p, m)) if (q.z < fundo && q.z > -0.3) y = Math.min(y, q.y); return y; };
  for (let it = 0; it < 4; it++) { pose(); const c = coxa(); if (!isFinite(c)) break; ry += h + alvo - c; }
  return pose(); }
/* agachar(m, o): ladrão agachado na ponta dos pés (takes 32 e 33; referência: macacao_agachado), tronco inclinado para a
   frente (o.inclina, rad), mãos à frente e abaixo (o.pulsoE / o.pulsoD no espaço do tronco). Na ponta dos pés porque, com o
   calcanhar no chão, o cano da bota alta entraria no chão (ARMADILHAS). O corpo desce até o ponto mais baixo (a sola) ficar
   a o.folga do chão (padrão 0,2 cm). Mexe em root, pernas, tronco, cabeça e braços. */
export function agachar(m, o = {}) { const u = m.userData, esc = u.escala || 1, d = o.desce ?? 0.17;
  u.root.position.set(0, -d, 0); const ay = 0.236 + d / esc; u.legs([0.17, ay, 0.3], [-0.17, ay, -0.12], [0.35, 0, 0], [0.35, 0, 0]);
  u.tronco(o.inclina ?? 0.62, 0, 0); u.cabeca(o.cabeca ?? -0.3, 0, 0);
  u.arms(o.pulsoE ?? [0.38, 1.05, 0.62], o.pulsoD ?? [-0.38, 1.02, 0.6], [-1.3, 0, 0], [-1.3, 0, 0]);
  u.root.position.y -= minYEm(m, m) - (o.folga ?? 0.002); }
/* deitarDeCostas(m, o): ladrão deitado de costas no chão (take 32; referência: macacao_deitado). Gira o root (frente para
   cima, cabeça para -z do personagem); as costas encostam no chão (folga 0,2 cm); a cabeça inclina para a frente só o
   bastante para o capacete não entrar no chão; joelhos dobrados para cima com as solas no chão; braço -x ao longo do
   corpo com a luva no chão e luva +x apoiada no peito. o.joelho = altura dos tornozelos ao longo do corpo (menor = joelho
   mais dobrado). Para pôr no mundo, posicione/gire o próprio m (o root é da pose). */
export function deitarDeCostas(m, o = {}) { const u = m.userData, esc = u.escala || 1, r = u.root, P = u.pecas, F = o.folga ?? 0.002;
  r.rotation.set(-Math.PI / 2, 0, 0); u.tronco(0, 0, 0); let ry = 0.2;
  const costas = () => minYEm(P.tor, m);
  for (let it = 0; it < 3; it++) { r.position.set(0, ry, 0); ry += F - costas(); } r.position.set(0, ry, 0);
  let c = 0; for (; c <= 1.4; c += 0.05) { u.cabeca(c, 0, 0); if (minYEm(u.head, m) >= F - 1e-4) break; }
  const zc = -ry / esc, j = o.joelho ?? 0.6; /* chão no espaço do root (e do tronco: o tronco só desloca em y) */
  const pernas = (dz) => u.legs([0.2, j, zc + 0.121 + dz], [-0.2, j + 0.05, zc + 0.121 + dz], [Math.PI / 2, 0, 0], [Math.PI / 2, 0, 0]);
  let dz = 0; for (let it = 0; it < 3; it++) { pernas(dz); dz += F - Math.min(...u.botas.map(b => minYEm(b, m))); } pernas(dz);
  const [lg, H] = u.luvas; const MP = [0.1, 1.2], MC = [-0.37, 0.96]; const RP = [0, 0, -0.5], RC = [0, 0, Math.PI];
  const bracos = (zp, zcost) => u.arms([MP[0], MP[1], zp], [MC[0], MC[1], zcost], RP, RC);
  /* luva do braço ao longo do corpo: desce até encostar no chão */
  let z2 = zc + 0.1; for (let it = 0; it < 4; it++) { bracos(0.4, z2); z2 += F - minYEm(lg, m); }
  /* luva no peito: aproxima até encostar no tronco (busca binária na altura do pulso) */
  let a = 0.2, b = 0.7; for (let it = 0; it < 18; it++) { const z = (a + b) / 2; bracos(z, z2); if (folgaAoCorpo(u, H) > F) b = z; else a = z; } bracos(b, z2);
  return { rootY: ry, cabeca: c }; }
/* poses paradas da folha do ladrão (takes 6, 26, 41 e 44), as mesmas na galeria e no teste de capacidade:
   barriga(m): luva +x apoiada na barriga, por cima do colete (busca a profundidade até encostar: folga 0,2 cm), luva -x baixa;
   indicador(m): luva +x erguida acima do ombro com o indicador em pé; susto(m): as duas mãos para cima dos lados do rosto;
   maosNoPeito(m): as duas luvas juntas na frente do peito. */
export const poseLadrao = {
  barriga(m, F = 0.002) { const u = m.userData, H = u.luvas[1]; const p = (z) => u.arms([0.02, 1.12, z], [-0.38, 0.84, 0.06], [0, -0.2, Math.PI / 2], [0, 0, Math.PI]);
    let a = 0.2, b = 0.6; for (let it = 0; it < 18; it++) { const z = (a + b) / 2; p(z); if (folgaAoCorpo(u, H) > F) b = z; else a = z; } p(b); },
  indicador(m) { const u = m.userData; u.arms([0.5, 1.72, 0.18], [-0.38, 0.84, 0.06], [0, 0, -0.15], [0, 0, Math.PI]); u.indicador('E'); },
  susto(m) { const u = m.userData; u.arms([0.44, 1.74, 0.3], [-0.44, 1.74, 0.3], [0, 0, -0.25], [0, 0, 0.25]); },
  maosNoPeito(m) { const u = m.userData; u.arms([0.05, 1.27, 0.43], [-0.1, 1.24, 0.43], [0, -0.3, Math.PI / 2], [0, 0.3, -Math.PI / 2]); }
};
export function levantar(m) { const r = m.userData.root; r.position.set(0, 0, 0); r.rotation.set(0, 0, 0); }

/* amigo (takes 12 e 13): pele morena, boné vermelho reto, óculos escuros redondos, blusa verde de manga comprida, calça
   jeans azul, tênis brancos; mesma proporção do ladrão (pernas longas). Mãos sem luva (mao(lado, fecha) fecha o punho;
   a luva de beisebol é objeto: segurar('D', luva)). Referência: amigo_34, amigo_corpo. */
export function amigo(o = {}) {
  return boneco({ ...PROP_TRAB, colete: null, luva: null, maoK: 1.05, barba: null, pele: '#c38654', camisa: '#2f9a60', manga: '#2f9a60', calca: '#2f4e8a', chapeu: 'bone', chapeuCor: '#d8352b',
    oculos: 'escuros', sobrancelha: '#2a1a12', labio: '#5a2a14', calcado: 'sapato', sapatoCor: '#f4f4f0', sola: '#c4c8cf', sapatoY: 0.067, ...o });
}
/* comprador idoso (takes 42, 47 e 48): cabelo branco cacheado, camisa branca, calça cinza, pele clara; aparece de costas e
   sentado. Frente sem referência (só de costas). Referência: idoso_costas. */
export function compradorIdoso(o = {}) {
  return boneco({ ...PROP_TRAB, colete: null, luva: null, maoK: 1.0, barba: null, chapeu: null, cabelo: 'cacheado', cabeloCor: '#e7e4df', pele: '#f0c7a4', camisa: '#f1efe9', manga: '#f1efe9', calca: '#7f838c',
    sobrancelha: '#d9d5cd', calcado: 'sapato', sapatoCor: '#3a2a20', sapatoY: 0.067, ...o });
}
/* comprador de chapéu-coco (takes 42 e 43): chapéu-coco preto com fita, óculos redondos de aro preto grosso, nariz grande,
   bigode marrom-escuro, terno cinza, camisa branca e gravata vermelha. Referência: coco_rosto, coco_corpo. */
export function compradorCoco(o = {}) {
  return boneco({ ...PROP_TRAB, colete: null, luva: null, maoK: 1.0, barba: null, chapeu: 'coco', oculos: 'redondos', nariz: 1.45, bigode: '#4a2c1c', bigodeY: -0.66, bigodeEscala: [1.35, 0.72, 0.62], bigodeGiro: 0.28, pele: '#c98b5f', camisa: '#5b5e67', manga: '#5b5e67', calca: '#4c4f57',
    gravata: { topo: 1.5, lapela: '#484b54' }, sobrancelha: '#3a2416', calcado: 'sapato', sapatoCor: '#18181c', olhoR: 0.22, sapatoY: 0.067, ...o });
}

/* ---------------- pombo (takes 22 a 25) ----------------
   Pombo cinza-azulado do tamanho da cabeça do ladrão (≈ 0,45 de altura de pé): peito lilás, colar verde-água no pescoço,
   olho laranja com pupila preta, bico curto escuro com cera branca, pés rosados, asas cinza de ponta escura.
   Referência: pombo_mao, pombo_pe, pombo_asas, pombo_voando. Origem nos pés (chão em y = 0), +z = para onde o bico aponta.
   Interface (userData):
   - asas(abre, bate): abre 0 (dobradas junto ao corpo) .. 1 (abertas para os lados); bate = rotação para cima (rad,
     negativo = para baixo). Pouso (t22): abre 1, bate ~1,2 (asas para cima). Voo: bate oscilando entre -0,5 e 0,9.
   - cabeca(x, y, z): gira a cabeça (o colar fica no corpo).  corpo(x): inclina o corpo a partir dos pés.
   - pernas(recolhe): 0 = em pé; 1 = pernas para trás, encolhidas (voo).
   - pega: grupo na perna -x, acima do pé, para prender o fio do diamante (o fio e o diamante são objetos). */
export function pombo(o = {}) {
  const g = new THREE.Group(); const k = o.escala ?? 1; const root = grp(g); root.scale.setScalar(k);
  const CINZA = '#9097a8', ESC = '#5f6574', LIL = '#9a86b8', VERDE = '#4ea58c', ROSA = '#d77d8d';
  /* pernas finas rosadas com 3 dedos para a frente e 1 para trás */
  const pernas = []; let pega = null;
  for (const s of [-1, 1]) { const p = grp(root, [s * 0.042, 0.115, -0.005]); cyl(0.011, 0.011, 0.11, ROSA, { parent: p, pos: [0, -0.055, 0], seg: 12 });
    const pe = grp(p, [0, -0.1105, 0]); /* dedos (raio 0,0085, centro 0,006 acima) a 0,2 cm do chão */ for (const a of [-0.45, 0, 0.45]) capsule(0.0085, 0.04, ROSA, { parent: pe, pos: [Math.sin(a) * 0.026, 0.006, Math.cos(a) * 0.026], rot: [Math.PI / 2, 0, -a] }) ;
    capsule(0.0085, 0.025, ROSA, { parent: pe, pos: [0, 0.006, -0.02], rot: [Math.PI / 2, 0, 0] });
    if (s < 0) pega = grp(p, [0, -0.07, 0]); pernas.push(p); }
  /* corpo */
  const corpoG = grp(root, [0, 0.11, 0]);
  const b = sph(0.12, CINZA, { parent: corpoG, pos: [0, 0.1, -0.02], seg: 32, seg2: 22 }); b.scale.set(0.95, 0.92, 1.32); b.rotation.x = -0.75;
  const peito = sph(0.105, LIL, { parent: corpoG, pos: [0, 0.135, 0.06], seg: 28 }); peito.scale.set(0.92, 1.0, 0.95);
  const colar = sph(0.078, VERDE, { parent: corpoG, pos: [0, 0.215, 0.075], seg: 28 }); colar.scale.set(1, 0.62, 1);
  const rabo = box(0.15, 0.024, 0.17, ESC, { parent: corpoG, pos: [0, 0.0, -0.17], rot: [-0.85, 0, 0], r: 0.01 });
  /* cabeça */
  const cab = grp(corpoG, [0, 0.27, 0.085]);
  sph(0.078, CINZA, { parent: cab, pos: [0, 0.02, 0], seg: 28 });
  for (const s of [-1, 1]) { const e = grp(cab, [s * 0.052, 0.04, 0.035], [0, s * 0.95, 0]); const ir = sph(0.026, '#f0921e', { parent: e }); ir.scale.set(1, 1, 0.45); sph(0.013, '#111114', { parent: e, pos: [0, 0, 0.011], out: false }).scale.set(1, 1, 0.5); sph(0.004, B('#ffffff'), { parent: e, pos: [0.004, 0.005, 0.017], out: false }); }
  const cera = sph(0.02, '#f3f3f1', { parent: cab, pos: [0, 0.035, 0.07] }); cera.scale.set(0.9, 0.75, 1.1);
  cone(0.014, 0.05, '#4b4347', { parent: cab, pos: [0, 0.022, 0.1], rot: [Math.PI / 2 + 0.25, 0, 0], seg: 16 });
  /* asas: pá cinza com ponta escura; dobradas, correm ao longo do corpo para trás */
  const asas = [];
  for (const s of [-1, 1]) { const bat = grp(corpoG, [s * 0.1, 0.17, 0.02]); const ab = grp(bat); const a = grp(ab, [0, 0, 0], [-0.5, 0, 0]); /* ponta da asa para baixo e para trás, colada ao corpo */
    const pa = sph(0.1, CINZA, { parent: a, pos: [0, 0, -0.095], seg: 24 }); pa.scale.set(0.22, 0.5, 1.1);
    const ponta = sph(0.075, ESC, { parent: a, pos: [0, -0.005, -0.18], seg: 20 }); ponta.scale.set(0.2, 0.42, 0.85);
    asas.push({ bat, ab, s }); }
  const ud = g.userData; ud.root = root; ud.cab = cab; ud.pega = pega;
  ud.asas = (abre = 0, bate = 0) => asas.forEach(({ bat, ab, s }) => { ab.rotation.set(0, -s * abre * Math.PI / 2, 0); bat.rotation.set(0, 0, s * bate); });
  ud.cabeca = (x = 0, y = 0, z = 0) => cab.rotation.set(x, y, z);
  ud.corpo = (x = 0) => { corpoG.rotation.x = x; };
  ud.pernas = (r = 0) => pernas.forEach(p => { p.rotation.x = -r * 1.2; p.position.y = 0.115 + r * 0.03; });
  ud.asas(0, 0);
  return g;
}

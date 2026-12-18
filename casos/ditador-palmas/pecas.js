/* Peças do caso ditador-palmas: boneco articulado (cabeça grande, olhos grandes), figurinos, cápsula, retrato e texturas.
   Convenções do boneco: pés em y = 0, frente = +z, lado ESQUERDO dele = +x. Altura ~1,75.
   API de pose: b.pose({ bE:[x,y,z], bD, cE, cD (cotovelos, rad), pE, pD (quadril [x,z]), jE, jD (joelhos), tronco:[x,y,z], cabeca:[x,y,z] })
   b.olhar(dx, dy) move as íris; b.piscar(0..1); b.boca(abre 0..1, sorriso -1..1); b.mao(lado, fecha). */
import { THREE, T, B, box, cyl, sph, capsule, cone, lathe, torus, grp, plane, ctex, rnd, setSeed, lerp, clamp } from '../../nucleo/core.js';
import { PALETA as P } from './estilo.js';

/* ---------------- boneco ---------------- */
const perfilTronco = (k) => [[0, 0], [0.2, 0], [0.235, 0.08], [0.245, 0.3], [0.26, 0.47], [0.215, 0.56], [0.09, 0.6], [0, 0.6]].map(([r, y]) => [r * k, y]);
export function boneco(o = {}) {
  const roupa = o.roupa || '#5b6b4a', calca = o.calca || '#2a2b30', sapato = o.sapato || '#1c1a19', pele = o.pele || P.pele;
  const larg = o.larg || 1, cab = o.cabeca || 1;
  const g = new THREE.Group(); g.name = o.nome || 'boneco';
  const quadril = grp(g, [0, 0.62, 0]);
  /* pernas */
  const perna = (s) => { const h = grp(quadril, [s * 0.11 * larg, 0, 0]);
    capsule(0.085, 0.2, calca, { parent: h, pos: [0, -0.15, 0] });
    const j = grp(h, [0, -0.29, 0]); capsule(0.075, 0.2, calca, { parent: j, pos: [0, -0.13, 0] });
    const pe = grp(j, [0, -0.29, 0]); box(0.15, 0.1, 0.26, sapato, { parent: pe, pos: [0, -0.02, 0.05], r: 0.04 });
    if (o.botas) cyl(0.09, 0.085, 0.2, sapato, { parent: pe, pos: [0, 0.08, 0] });
    return { h, j }; };
  const PE = perna(1), PD = perna(-1);
  /* tronco */
  const tr = grp(quadril, [0, 0, 0]);
  const corpo = lathe(perfilTronco(larg), roupa, { parent: tr, pos: [0, -0.06, 0] }); corpo.scale.z = 0.78;
  if (o.cinto) { cyl(0.25 * larg, 0.25 * larg, 0.06, o.cinto, { parent: tr, pos: [0, 0.04, 0], seg: 28 }).scale.z = 0.8; box(0.07, 0.055, 0.02, o.fivela || '#b89b52', { parent: tr, pos: [0, 0.04, 0.205], r: 0.008 }); }
  if (o.golaAlta) { cyl(0.095, 0.115, 0.1, o.golaAlta, { parent: tr, pos: [0, 0.575, 0], seg: 24 }); box(0.012, 0.09, 0.01, '#5a5b52', { parent: tr, pos: [0, 0.575, 0.11], r: 0, out: false }); }
  if (o.placket) box(0.05, 0.48, 0.012, o.placket, { parent: tr, pos: [0, 0.3, 0.2], r: 0.006, out: false });
  if (o.botoes) for (let i = 0; i < 4; i++) sph(o.botaoR || 0.018, o.botoes, { parent: tr, pos: [0, 0.1 + i * 0.1, 0.208 * (i < 3 ? 1 : 0.92)], out: false });
  if (o.bolsos) for (const s of [-1, 1]) { box(o.bolsoG ? 0.12 : 0.1, o.bolsoG ? 0.11 : 0.07, 0.02, o.bolsos, { parent: tr, pos: [s * 0.115, o.bolsoG ? 0.34 : 0.36, 0.195], rot: [-0.15, s * 0.25, 0], r: 0.01 });
    if (o.bolsoG) { box(0.13, 0.035, 0.025, o.aba || o.bolsos, { parent: tr, pos: [s * 0.115, 0.4, 0.2], rot: [-0.15, s * 0.25, 0], r: 0.008 }); sph(0.013, o.botoes || '#b89b52', { parent: tr, pos: [s * 0.112, 0.39, 0.218], out: false }); } }
  if (o.colete) { const c = lathe(perfilTronco(larg * 1.04).map(([r, y]) => [r, Math.min(y, 0.52)]).filter(([, y], i, a) => i === 0 || y > a[i - 1][1]), o.colete, { parent: tr, pos: [0, 0.0, 0] }); c.scale.z = 0.8;
    box(0.07, 0.46, 0.04, o.camisa || P.branco, { parent: tr, pos: [0, 0.28, 0.205], r: 0.015 }); }
  if (o.listras) for (let i = 0; i < 5; i++) torus(0.25 * larg - i * 0.003, 0.012, o.listras, { parent: tr, pos: [0, 0.1 + i * 0.09, 0], rot: [Math.PI / 2, 0, 0], out: false }).scale.set(1, 0.8, 1);
  if (o.gola) torus(0.1, 0.035, o.gola, { parent: tr, pos: [0, 0.535, 0.01], rot: [Math.PI / 2 - 0.15, 0, 0] });
  if (o.estrela) { const e = estrelaMesh(0.035, o.estrela); e.position.set(0.12, 0.42, 0.2); e.rotation.y = 0.3; tr.add(e); }
  if (o.toga) { const t = lathe([[0, -0.5], [0.3, -0.5], [0.27, -0.1], [0.255, 0.3], [0.27, 0.47], [0.2, 0.56], [0, 0.58]], o.toga, { parent: tr, pos: [0, -0.06, 0] }); t.scale.z = 0.8; }
  if (o.saia) { const t = lathe([[0, -0.42], [0.3, -0.42], [0.25, 0.0], [0.24, 0.1], [0, 0.12]], o.saia, { parent: tr, pos: [0, -0.06, 0] }); t.scale.z = 0.85; }
  if (o.casacoLongo) { const t = lathe([[0, -0.38], [0.3, -0.38], [0.26, 0.0], [0.25, 0.1], [0, 0.12]], o.casacoLongo, { parent: tr, pos: [0, -0.06, 0] }); t.scale.z = 0.82; }
  if (o.lenco2) box(0.42, 0.08, 0.3, o.lenco2, { parent: tr, pos: [0, 0.5, 0], r: 0.03 });
  /* braços */
  const braco = (s) => { const om = grp(tr, [s * 0.27 * larg, 0.48, 0]);
    sph(0.085, roupa, { parent: om });
    capsule(0.07, 0.17, roupa, { parent: om, pos: [0, -0.13, 0] });
    const co = grp(om, [0, -0.27, 0]); capsule(0.062, 0.16, o.manga || roupa, { parent: co, pos: [0, -0.11, 0] });
    const m = grp(co, [0, -0.25, 0]);
    const palma = sph(0.065, pele, { parent: m, pos: [0, -0.02, 0] }); palma.scale.set(0.85, 1.05, 0.7);
    const dedos = grp(m, [0, -0.07, 0.0]); const d = capsule(0.04, 0.05, pele, { parent: dedos, pos: [0, -0.03, 0] }); d.scale.set(1.25, 1, 0.75);
    const pol = grp(m, [s * 0.05, -0.01, 0.02], [0, 0, s * 0.5]); capsule(0.022, 0.04, pele, { parent: pol, pos: [0, -0.03, 0] });
    const pega = grp(m, [0, -0.08, 0.03]);
    return { om, co, m, dedos, pol, pega }; };
  const BE = braco(1), BD = braco(-1);
  /* cabeça */
  const pesc = grp(tr, [0, 0.55, 0]); cyl(0.07, 0.08, 0.1, pele, { parent: pesc, pos: [0, 0.04, 0] });
  const hd = grp(pesc, [0, 0.08, 0]); const R = 0.3 * cab;
  const cranio = sph(R, pele, { parent: hd, pos: [0, R * 0.95, 0], seg: 40, seg2: 28 }); cranio.scale.set(1, 1.02, 0.94);
  const C0 = R * 0.95; // centro do crânio
  for (const s of [-1, 1]) sph(R * 0.2, pele, { parent: hd, pos: [s * R * 0.98, C0, -R * 0.05] }).scale.set(0.5, 1, 0.8);
  const nariz = sph(R * 0.17, o.nariz || P.peleRosto, { parent: hd, pos: [0, C0 - R * 0.2, R * 0.93] }); nariz.scale.set(1, 0.9, 0.9);
  /* olhos */
  const olhos = [], iris = [];
  for (const s of [-1, 1]) { const og = grp(hd, [s * R * 0.36, C0 + R * 0.08, R * 0.8]);
    const bra = sph(R * 0.25, '#fbfbf7', { parent: og, seg: 28 }); bra.scale.set(0.9, 1.08, 0.55);
    const ir = grp(og, [0, 0, R * 0.11]); sph(R * 0.14, o.olho || '#4a3322', { parent: ir, out: false }).scale.set(1, 1, 0.45);
    sph(R * 0.085, '#0c0a0a', { parent: ir, pos: [0, 0, R * 0.035], out: false }).scale.set(1, 1, 0.4);
    const brilho = new THREE.Mesh(new THREE.SphereGeometry(R * 0.035, 10, 8), B('#ffffff')); brilho.position.set(R * 0.04, R * 0.05, R * 0.07); ir.add(brilho);
    olhos.push(og); iris.push(ir);
    if (o.sobrancelha !== false) { const sb = box(R * 0.36, R * 0.07 * (o.sobrGrossa || 1), R * 0.08, o.cabelo || P.cabeloPreto, { parent: hd, pos: [s * R * 0.36, C0 + R * 0.4, R * 0.86], rot: [-0.25, 0, s * (o.sobrAng ?? -0.12)], r: R * 0.03 }); olhos[olhos.length - 1].sobr = sb; }
    if (o.oculos) { const a = torus(R * 0.22, R * 0.025, '#2a2522', { parent: og, pos: [0, 0, R * 0.13] }); }
  }
  /* boca: lábio fechado (curva) e boca aberta (oval escura) */
  const bocaG = grp(hd, [0, C0 - R * 0.47, R * 0.84]);
  const fechada = torus(R * 0.16, R * 0.022, P.boca, { parent: bocaG, arc: Math.PI * 0.8, rot: [0, 0, Math.PI * 1.1], out: false });
  const aberta = sph(R * 0.15, P.boca, { parent: bocaG, pos: [0, -R * 0.02, 0], out: false }); aberta.scale.set(1, 0.5, 0.35); aberta.visible = false;
  const dentes = box(R * 0.2, R * 0.045, R * 0.03, '#ffffff', { parent: bocaG, pos: [0, R * 0.04, R * 0.04], out: false }); dentes.visible = false;
  /* cabelos e chapéus */
  const cabelo = o.cabelo || P.cabeloPreto;
  const capa = (cor, esc = 1.06, corte = 0.42) => { const c = sph(R * esc, cor, { parent: hd, pos: [0, C0, -R * 0.03], theta: Math.PI * corte, seg: 40 }); c.scale.set(1, 1.02, 0.96); c.rotation.x = -0.6; return c; };
  if (o.penteado === 'curto') capa(cabelo, 1.06, 0.42);
  if (o.penteado === 'paraTras') { /* testa alta, volume em cima jogado para trás, mechas marcadas */
    const c = sph(R * 1.07, cabelo, { parent: hd, pos: [0, C0 + R * 0.02, -R * 0.06], theta: Math.PI * 0.4, seg: 40 }); c.rotation.x = -0.85; c.scale.set(1.02, 1.0, 1.06);
    const topo = sph(R * 0.7, cabelo, { parent: hd, pos: [0, C0 + R * 0.78, -R * 0.2] }); topo.scale.set(1.42, 0.85, 1.45); topo.rotation.x = 0.3;
    for (const x of [-0.36, 0, 0.36]) { const o2 = sph(R * 0.3, cabelo, { parent: hd, pos: [x * R, C0 + R * (1.02 - Math.abs(x) * 0.25), R * 0.3] }); o2.scale.set(1.25, 0.85, 1.1); }
    for (const s of [-1, 1]) sph(R * 0.34, cabelo, { parent: hd, pos: [s * R * 0.84, C0 + R * 0.3, -R * 0.32] }).scale.set(0.5, 1.0, 1.15);
  }
  if (o.penteado === 'lados') for (const s of [-1, 1]) sph(R * 0.36, cabelo, { parent: hd, pos: [s * R * 0.8, C0 + R * 0.05, -R * 0.32] }).scale.set(0.5, 0.8, 1);
  if (o.penteado === 'coque') { capa(cabelo, 1.05, 0.4); sph(R * 0.33, cabelo, { parent: hd, pos: [0, C0 + R * 0.55, -R * 0.72] }); }
  if (o.lenco) { const c = capa(o.lenco, 1.1, 0.5); c.rotation.x = -0.75; cone(R * 0.35, R * 0.6, o.lenco, { parent: hd, pos: [0, C0 - R * 0.55, -R * 0.85], rot: [Math.PI + 0.5, 0, 0] }); sph(R * 0.16, o.lenco, { parent: hd, pos: [0, C0 - R * 0.95, -R * 0.2] }); }
  if (o.gorro) { const c = capa(o.gorro, 1.12, 0.45); c.rotation.x = -0.42; torus(R * 1.04, R * 0.09, o.gorro, { parent: hd, pos: [0, C0 + R * 0.16, -R * 0.03], rot: [Math.PI / 2 - 0.42, 0, 0] }); }
  if (o.quepe) { const q = grp(hd, [0, C0 + R * 0.55, 0.0], [-0.12, 0, 0]);
    cyl(R * 1.05, R * 0.98, R * 0.45, o.quepe, { parent: q, pos: [0, R * 0.25, 0], seg: 40 });
    cyl(R * 1.0, R * 1.0, R * 0.16, o.faixaQuepe || P.vermelho, { parent: q, pos: [0, R * 0.05, 0], seg: 40, out: false });
    const aba = cyl(R * 0.75, R * 0.75, R * 0.05, '#111', { parent: q, pos: [0, -R * 0.02, R * 0.55], seg: 32 }); aba.scale.set(1, 1, 0.6); aba.rotation.x = 0.2;
    estrelaMesh(R * 0.12, P.vermelho, q).position.set(0, R * 0.3, R * 1.0); }
  if (o.bicorne) { const bc = box(R * 2.4, R * 0.8, R * 0.45, '#16161a', { parent: hd, pos: [0, C0 + R * 0.95, -R * 0.05], r: R * 0.2 }); bc.scale.set(1, 1, 1); }
  if (o.louros) for (let i = 0; i < 9; i++) { const a = -Math.PI * 0.9 + i * Math.PI * 0.225; sph(R * 0.09, '#d6b13a', { parent: hd, pos: [Math.cos(a) * R * 1.0, C0 + R * 0.45, Math.sin(a) * R * 0.95], out: false }).scale.set(1, 0.5, 1.8); }
  if (o.boneMilitar) { const q = grp(hd, [0, C0 + R * 0.7, 0], [-0.15, 0, 0]); cyl(R * 0.95, R * 1.0, R * 0.35, o.boneMilitar, { parent: q, pos: [0, R * 0.12, 0] }); const a = cyl(R * 0.6, R * 0.6, R * 0.05, o.boneMilitar, { parent: q, pos: [0, -R * 0.04, R * 0.6] }); a.scale.z = 0.6; }
  if (o.bone) { const q = grp(hd, [0, C0 + R * 0.62, 0], [-0.2, 0, 0]); sph(R * 1.04, o.bone, { parent: q, theta: Math.PI / 2 }).scale.set(1, 0.55, 1); const a = cyl(R * 0.7, R * 0.7, R * 0.05, o.bone, { parent: q, pos: [0, 0, R * 0.85] }); a.scale.z = 0.6; }
  if (o.bigode) { for (const s of [-1, 1]) { const b = capsule(R * 0.1, R * 0.3, o.bigode, { parent: hd, pos: [s * R * 0.2, C0 - R * 0.33, R * 0.9], rot: [0, 0, s * 1.25] }); b.scale.set(1, 1, 0.7); } }
  if (o.barba) { const b = sph(R * 0.75, o.barba, { parent: hd, pos: [0, C0 - R * 0.48, R * 0.28], theta: Math.PI }); b.scale.set(1.15, 0.75, 0.9); bocaG.position.z += R * 0.08; }
  if (o.cachecol) { const c = torus(R * 0.42, R * 0.11, o.cachecol, { parent: pesc, pos: [0, 0.05, 0], rot: [Math.PI / 2, 0, 0] }); }
  /* pose */
  const st = { b: { E: BE, D: BD }, p: { E: PE, D: PD } };
  const api = {
    g, quadril, tr, hd, R, BE, BD, PE, PD, olhos, iris,
    pose(p = {}) {
      const bE = p.bE || [0, 0, 0.12], bD = p.bD || [0, 0, -0.12];
      BE.om.rotation.set(bE[0], bE[1], bE[2]); BD.om.rotation.set(bD[0], bD[1], bD[2]);
      BE.co.rotation.set(-(p.cE ?? 0.15), 0, 0); BD.co.rotation.set(-(p.cD ?? 0.15), 0, 0);
      if (p.mE) BE.m.rotation.set(...p.mE); else BE.m.rotation.set(0, 0, 0);
      if (p.mD) BD.m.rotation.set(...p.mD); else BD.m.rotation.set(0, 0, 0);
      const pE = p.pE || [0, 0], pD = p.pD || [0, 0]; PE.h.rotation.set(pE[0], 0, pE[1] || 0); PD.h.rotation.set(pD[0], 0, pD[1] || 0);
      PE.j.rotation.set(p.jE ?? 0, 0, 0); PD.j.rotation.set(p.jD ?? 0, 0, 0);
      const t = p.tronco || [0, 0, 0]; tr.rotation.set(t[0], t[1], t[2]);
      const c = p.cabeca || [0, 0, 0]; hd.rotation.set(c[0], c[1], c[2]);
      quadril.position.y = 0.62 + (p.y || 0);
    },
    olhar(dx = 0, dy = 0) { iris.forEach(ir => ir.position.set(dx * R * 0.08, dy * R * 0.08, R * 0.11)); },
    piscar(f = 0) { olhos.forEach(og => og.scale.set(1, Math.max(0.08, 1 - f), 1)); },
    arregalar(f = 0) { olhos.forEach(og => { og.scale.setScalar(1 + f * 0.18); if (og.sobr) og.sobr.position.y = C0 + R * (0.4 + f * 0.12); }); },
    boca(abre = 0, sorriso = 0) { aberta.visible = abre > 0.05; fechada.visible = !aberta.visible; aberta.scale.set(1 + sorriso * 0.3, 0.2 + abre * 0.8, 0.35); dentes.visible = aberta.visible && sorriso > 0.3;
      fechada.rotation.z = sorriso >= 0 ? Math.PI * 1.1 : Math.PI * 0.1; fechada.position.y = sorriso >= 0 ? 0 : -R * 0.12; fechada.scale.set(1, 0.5 + Math.abs(sorriso) * 0.6, 1); },
    mao(l, f) { const b = l === 'E' ? BE : BD; b.dedos.rotation.x = f * 1.6; },
  };
  api.pose({}); api.olhar(0, 0); api.boca(0, 0.2);
  if (o.escala) g.scale.setScalar(o.escala);
  return api;
}

/* ---------------- figurinos (personagens deste caso) ---------------- */
export const FIGURINO = {
  voce: { nome: 'voce', roupa: '#55603c', manga: '#55603c', calca: '#2b2c33', penteado: 'curto', cabelo: '#2a211c', botoes: '#2b2a20', bolsos: '#4a5434', gola: '#4a5434' },
  vizinho: { nome: 'vizinho', roupa: '#efece2', manga: '#efece2', colete: '#6d4a2e', camisa: '#efece2', calca: '#3a3530', penteado: 'lados', cabelo: '#a7a49c', bigode: '#5c5650', larg: 1.08, botoes: '#3a2a1c' },
  vizinha: { nome: 'vizinha', roupa: '#3f5f8f', manga: '#3f5f8f', saia: '#3f5f8f', calca: '#e8c6a6', lenco: '#d9a531', cabelo: '#5a3a26', sapato: '#3a2a20' },
  idosa: { nome: 'idosa', roupa: '#6b6a70', manga: '#6b6a70', saia: '#3b3a42', calca: '#e8c6a6', penteado: 'coque', cabelo: '#e9e6df', lenco2: '#8b8a8f', larg: 1.05, sapato: '#2a2422' },
  stalin: { nome: 'stalin', roupa: '#9c9d90', manga: '#9c9d90', calca: '#34363a', penteado: 'paraTras', cabelo: '#948f87', bigode: '#3b3632', sobrGrossa: 1.6, sobrAng: 0.16, golaAlta: '#8c8d80', placket: '#86877a', bolsos: '#8f9083', bolsoG: true, aba: '#7c7d70', botoes: '#c9a447', botaoR: 0.024, cinto: '#3a2a1c', estrela: '#e3b02a', botas: true, larg: 1.08, olho: '#3a2a1e' },
};

/* ---------------- objetos ---------------- */
export function estrelaMesh(r, cor, parent) {
  const s = new THREE.Shape(); for (let i = 0; i < 10; i++) { const a = Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? r * 0.45 : r; const x = Math.cos(a) * rr, y = Math.sin(a) * rr; i ? s.lineTo(x, y) : s.moveTo(x, y); }
  const m = new THREE.Mesh(new THREE.ExtrudeGeometry(s, { depth: r * 0.25, bevelEnabled: false }), T(cor, { emissive: new THREE.Color(cor).multiplyScalar(0.25) })); if (parent) parent.add(m); return m;
}
/* cone de luz falso (aditivo) */
export function feixe(rTopo, rBase, h, cor = '#ffffff', op = 0.18) {
  const geo = new THREE.CylinderGeometry(rTopo, rBase, h, 32, 1, true);
  const mat = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide,
    uniforms: { c: { value: new THREE.Color(cor) }, op: { value: op } },
    vertexShader: 'varying float v; varying vec3 n; varying vec3 vd; void main(){ v = uv.y; vec4 mv = modelViewMatrix*vec4(position,1.); n = normalize(normalMatrix*normal); vd = normalize(-mv.xyz); gl_Position = projectionMatrix*mv; }',
    fragmentShader: 'uniform vec3 c; uniform float op; varying float v; varying vec3 n; varying vec3 vd; void main(){ float f = pow(abs(dot(n,vd)),1.5); gl_FragColor = vec4(c*op*v*f,1.); }' });
  return new THREE.Mesh(geo, mat);
}
/* brilho redondo (billboard) */
export function brilho(r, cor = '#fff6d8', op = 0.9) {
  const t = ctex(128, 128, (x, w, h) => { const gr = x.createRadialGradient(64, 64, 0, 64, 64, 64); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.25, 'rgba(255,255,255,.55)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = gr; x.fillRect(0, 0, w, h); });
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, color: cor, transparent: true, opacity: op, blending: THREE.AdditiveBlending, depthWrite: false })); s.scale.set(r, r, 1); return s;
}
/* placa iluminada com texto */
export function placaNome(texto, w = 1.0, h = 0.28) {
  const tex = ctex(1024, Math.round(1024 * h / w), (x, W, H) => {
    x.fillStyle = P.placa; x.fillRect(0, 0, W, H); x.strokeStyle = P.placaBorda; x.lineWidth = H * 0.08; x.strokeRect(H * 0.06, H * 0.06, W - H * 0.12, H - H * 0.12);
    x.font = `800 ${H * 0.46}px Poppins`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.shadowColor = 'rgba(255,255,255,.6)'; x.shadowBlur = H * 0.15; x.fillStyle = '#f3efe6'; x.fillText(texto, W / 2, H * 0.54); });
  const g = new THREE.Group(); box(w + 0.06, h + 0.06, 0.06, '#120405', { parent: g, pos: [0, 0, -0.035], r: 0.01 });
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: tex })); g.add(m); return g;
}
/* cápsula de vidro com tampa, base, luz e porta deslizante */
export function capsula(o = {}) {
  const g = new THREE.Group(); const R = 0.62, H = 2.3;
  cyl(R + 0.08, R + 0.12, 0.16, P.metal, { parent: g, pos: [0, 0.08, 0], seg: 40 });
  const anel = new THREE.Mesh(new THREE.TorusGeometry(R + 0.02, 0.02, 8, 48), B('#cfe8ff')); anel.rotation.x = Math.PI / 2; anel.position.y = 0.17; g.add(anel);
  cyl(R + 0.1, R + 0.08, 0.22, P.metal, { parent: g, pos: [0, H + 0.11, 0], seg: 40 });
  const lamp = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.03, 24), B('#ffffff')); lamp.position.y = H - 0.01; g.add(lamp);
  const fx = feixe(0.18, R * 0.95, H - 0.2, P.luzFria, 0.16); fx.position.y = H / 2 + 0.06; g.add(fx);
  /* vidro: casca traseira fixa (meia volta) e porta frontal que gira em volta do eixo */
  const vidroMat = (op) => new THREE.MeshPhongMaterial({ color: P.vidro, transparent: true, opacity: op, shininess: 120, specular: '#ffffff', depthWrite: false, side: THREE.DoubleSide });
  const tras = new THREE.Mesh(new THREE.CylinderGeometry(R, R, H - 0.06, 48, 1, true, Math.PI / 2, Math.PI), vidroMat(0.14)); tras.position.y = H / 2 + 0.08; g.add(tras);
  const porta = new THREE.Group(); g.add(porta);
  const frente = new THREE.Mesh(new THREE.CylinderGeometry(R + 0.012, R + 0.012, H - 0.06, 48, 1, true, -Math.PI / 2, Math.PI), vidroMat(0.2)); frente.position.y = H / 2 + 0.08; porta.add(frente);
  for (const a of [-1.2, -0.4, 0.5, 1.25]) { const l = new THREE.Mesh(new THREE.PlaneGeometry(0.03, H - 0.3), new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.25, depthWrite: false }));
    l.position.set(Math.sin(a) * (R + 0.02), H / 2 + 0.08, Math.cos(a) * (R + 0.02)); l.rotation.y = a; porta.add(l); }
  for (const a of [Math.PI / 2, -Math.PI / 2]) cyl(0.025, 0.025, H - 0.06, P.metalClaro, { parent: g, pos: [Math.sin(a) * R, H / 2 + 0.08, Math.cos(a) * R], seg: 10 });
  const placa = placaNome(o.nome || '', 1.15, 0.3); placa.position.set(0, H + 0.62, 0.1); g.add(placa);
  const numero = ctex(256, 64, (x, W, H2) => { x.fillStyle = '#d9e3ea'; x.fillRect(0, 0, W, H2); x.fillStyle = '#20262c'; x.font = '700 36px Poppins'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(o.cela || 'CELA 00', W / 2, H2 / 2 + 2); });
  const num = new THREE.Mesh(new THREE.PlaneGeometry(0.32, 0.08), new THREE.MeshBasicMaterial({ map: numero, transparent: true, opacity: 0.85 })); num.position.set(0, H - 0.25, -R + 0.05); g.add(num);
  g.userData = { porta, lamp, fx, anel, R, H };
  return g;
}
/* ---------------- texturas ---------------- */
export function texParedeSuja(base, mancha, n = 60, w = 512, h = 512) {
  return (x, W, H) => { x.fillStyle = base; x.fillRect(0, 0, W, H);
    for (let i = 0; i < n; i++) { const gx = rnd() * W, gy = rnd() * H, r = 20 + rnd() * 90; const gr = x.createRadialGradient(gx, gy, 0, gx, gy, r); gr.addColorStop(0, mancha + '55'); gr.addColorStop(1, mancha + '00'); x.fillStyle = gr; x.fillRect(gx - r, gy - r, r * 2, r * 2); }
    for (let i = 0; i < n * 4; i++) { x.fillStyle = `rgba(40,30,20,${0.05 + rnd() * 0.12})`; x.beginPath(); x.arc(rnd() * W, rnd() * H, 0.6 + rnd() * 2.2, 0, 7); x.fill(); } };
}
export function texTijolo() {
  return (x, W, H) => { x.fillStyle = '#3a2a22'; x.fillRect(0, 0, W, H); const bw = W / 8, bh = H / 16;
    for (let r = 0; r < 16; r++) for (let c = -1; c < 9; c++) { const ox = (r % 2) * bw / 2; const k = rnd(); x.fillStyle = k < 0.33 ? P.tijolo : k < 0.66 ? '#7a5240' : P.tijoloEsc; x.fillRect(c * bw + ox + 2, r * bh + 2, bw - 4, bh - 4); }
    for (let i = 0; i < 10; i++) { x.fillStyle = 'rgba(150,135,115,.75)'; const px = rnd() * W, py = rnd() * H; x.beginPath(); x.ellipse(px, py, 20 + rnd() * 60, 12 + rnd() * 30, rnd() * 3, 0, 7); x.fill(); }
    for (let i = 0; i < 400; i++) { x.fillStyle = `rgba(0,0,0,${rnd() * 0.15})`; x.fillRect(rnd() * W, rnd() * H, 2, 2); } };
}
export function texParalelepipedo() {
  return (x, W, H) => { x.fillStyle = '#1e2128'; x.fillRect(0, 0, W, H); const n = 10, s = W / n;
    for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) { const k = rnd(); x.fillStyle = k < 0.5 ? P.pedra : P.pedraClara; const cx = c * s + s / 2 + (r % 2) * s / 2, cy = r * s + s / 2;
      x.beginPath(); x.ellipse(cx, cy, s * 0.44, s * 0.4, rnd(), 0, 7); x.fill(); x.fillStyle = 'rgba(255,255,255,.07)'; x.beginPath(); x.ellipse(cx - s * 0.08, cy - s * 0.1, s * 0.22, s * 0.16, 0, 0, 7); x.fill();
      if (cx + s / 2 > W) { x.fillStyle = k < 0.5 ? P.pedra : P.pedraClara; x.beginPath(); x.ellipse(cx - W, cy, s * 0.44, s * 0.4, 0, 0, 7); x.fill(); } } };
}
export function texOctogono() {
  return (x, W, H) => { x.fillStyle = P.ladrilhoB; x.fillRect(0, 0, W, H); const n = 8, s = W / n, a = s * 0.29;
    x.fillStyle = '#5b3524';
    for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) { const cx = c * s + s / 2, cy = r * s + s / 2; x.fillStyle = (r + c) % 3 === 0 ? '#8e4a32' : P.ladrilhoA;
      x.beginPath(); for (let i = 0; i < 8; i++) { const ang = Math.PI / 8 + i * Math.PI / 4; const px = cx + Math.cos(ang) * s * 0.53, py = cy + Math.sin(ang) * s * 0.53; i ? x.lineTo(px, py) : x.moveTo(px, py); } x.closePath(); x.fill();
      x.strokeStyle = '#3b2418'; x.lineWidth = 3; x.stroke(); }
    for (let i = 0; i < 300; i++) { x.fillStyle = `rgba(30,20,10,${rnd() * 0.12})`; x.beginPath(); x.arc(rnd() * W, rnd() * H, 1 + rnd() * 4, 0, 7); x.fill(); } };
}
export function texXadrez() {
  return (x, W, H) => { x.fillStyle = P.xadrezB; x.fillRect(0, 0, W, H); const n = 12, s = W / n;
    x.fillStyle = 'rgba(179,36,42,.75)'; for (let i = 0; i < n; i += 2) { x.fillRect(i * s, 0, s, H); x.fillRect(0, i * s, W, s); }
    x.fillStyle = 'rgba(120,20,24,.6)'; for (let i = 0; i < n; i += 2) for (let j = 0; j < n; j += 2) x.fillRect(i * s, j * s, s, s); };
}
export function texTabua() {
  return (x, W, H) => { const n = 8, s = W / n; for (let i = 0; i < n; i++) { x.fillStyle = i % 2 ? P.tabua : '#4d3120'; x.fillRect(i * s, 0, s, H); x.fillStyle = 'rgba(0,0,0,.35)'; x.fillRect(i * s, 0, 3, H);
    for (let k = 0; k < 6; k++) { x.strokeStyle = 'rgba(30,15,5,.25)'; x.beginPath(); const px = i * s + rnd() * s; x.moveTo(px, 0); x.bezierCurveTo(px + 10, H * 0.3, px - 10, H * 0.6, px + 4, H); x.stroke(); } } };
}
export { setSeed };

/* ---------------- retrato do ditador (pintura feita com o próprio boneco, renderizada uma vez) ---------------- */
let RET = null;
export function texturaRetrato(renderer) {
  if (RET) return RET;
  const sc = new THREE.Scene(); sc.background = new THREE.Color(P.retratoFundo);
  sc.add(new THREE.HemisphereLight('#e8d2b0', '#1a0a06', 0.7)); const l = new THREE.DirectionalLight('#ffe6c0', 2.1); l.position.set(-3, 2.5, 2.5); sc.add(l);
  const fundo = new THREE.Mesh(new THREE.PlaneGeometry(4, 5), new THREE.MeshBasicMaterial({ map: ctex(256, 320, (x, W, H) => { const gr = x.createRadialGradient(W * 0.5, H * 0.38, 10, W * 0.5, H * 0.5, W * 0.75); gr.addColorStop(0, '#5e3420'); gr.addColorStop(1, '#0e0604'); x.fillStyle = gr; x.fillRect(0, 0, W, H); }) }));
  fundo.position.set(0, 1.4, -1.2); sc.add(fundo);
  const b = boneco(FIGURINO.stalin); b.olhar(0, 0); b.boca(0, -0.12); b.g.rotation.y = -0.18; b.hd.rotation.y = 0.12; sc.add(b.g);
  const cam = new THREE.PerspectiveCamera(24, 0.8, 0.1, 20); cam.position.set(0, 1.62, 3.0); cam.lookAt(0, 1.52, 0);
  const rt = new THREE.WebGLRenderTarget(512, 640, { samples: 4 });
  renderer.setRenderTarget(rt); renderer.render(sc, cam); renderer.setRenderTarget(null);
  RET = rt.texture; return RET;
}
/* quadro com moldura dourada. w x h em metros (área da pintura). */
export function quadroRetrato(renderer, w = 0.6, h = 0.75) {
  const g = new THREE.Group(); const f = 0.09;
  const mold = T(P.moldura, { emissive: new THREE.Color('#3a2600') });
  for (const [x, y, ww, hh] of [[0, h / 2 + f / 2, w + 2 * f, f], [0, -h / 2 - f / 2, w + 2 * f, f], [-w / 2 - f / 2, 0, f, h], [w / 2 + f / 2, 0, f, h]]) box(ww, hh, 0.06, mold, { parent: g, pos: [x, y, 0.03], r: 0.015 });
  box(w + 2 * f - 0.03, h + 2 * f - 0.03, 0.02, P.molduraEsc, { parent: g, pos: [0, 0, -0.005], r: 0, out: false });
  const tela = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: texturaRetrato(renderer), color: '#bfae98' })); tela.position.z = 0.012; g.add(tela);
  const verniz = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshPhongMaterial({ color: '#000', transparent: true, opacity: 0.0, specular: '#ffffff', shininess: 60 })); verniz.position.z = 0.014; g.add(verniz);
  g.userData.tela = tela; return g;
}
/* andar: fase em ciclos; devolve pose */
export function passo(fase, amp = 0.45) { const s = Math.sin(fase * Math.PI * 2), c = Math.cos(fase * Math.PI * 2);
  return { pE: [s * amp, 0], pD: [-s * amp, 0], jE: Math.max(0, -c) * 0.7, jD: Math.max(0, c) * 0.7, bE: [-s * amp * 0.8, 0, 0.1], bD: [s * amp * 0.8, 0, -0.1], cE: 0.3, cD: 0.3, y: -Math.abs(c) * 0.02 }; }

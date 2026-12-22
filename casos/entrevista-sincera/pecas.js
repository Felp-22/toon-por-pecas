/* Peças originais do caso entrevista-sincera: Seu Tobias (capivara), Pipo (sapinho), a sala e os objetos.
   Rosto em peças 3D: pálpebra, pupila, sobrancelha e boca que abre. Metros; cada personagem olha para +z. */
import { THREE, T, box, cyl, sph, capsule, grp, plane, ctex, rnd, setSeed, clamp, lerp } from '../../nucleo/core.js';
import { PALETA as P } from './estilo.js';
const Bas = c => new THREE.MeshBasicMaterial({ color: c });
const bola = (pai, r, cor, pos, scl, o = {}) => sph(r, cor, { parent: pai, pos, scl: scl || [1, 1, 1], ...o });
const arco = (pai, r, t, ang, pos, cor = P.linha) => { const m = new THREE.Mesh(new THREE.TorusGeometry(r, t, 8, 32, ang), Bas(cor)); m.position.set(...pos); m.rotation.z = Math.PI * 1.5 - ang / 2; pai.add(m); return m; };

/* olho: globo, pupila com brilho, pálpebra (meia casca que desce) e arco de olho feliz */
function olho(pai, pos, r, o) {
  const g = grp(pai, pos);
  if (o.globo) bola(g, r, P.branco, [0, 0, 0], [1, 1, 0.7]);
  const iris = grp(g, [0, 0, o.globo ? r * 0.66 : 0]);
  bola(iris, r * o.pupila, P.olho, [0, 0, 0], [1, 1.12, 0.45], { out: false });
  const br = new THREE.Mesh(new THREE.SphereGeometry(r * o.pupila * 0.3, 10, 8), Bas('#ffffff')); br.position.set(-r * o.pupila * 0.3, r * o.pupila * 0.4, r * o.pupila * 0.48); iris.add(br);
  const lid = grp(g); const casca = new THREE.Mesh(new THREE.SphereGeometry(r * 1.1, 28, 16, 0, Math.PI * 2, 0, Math.PI / 2), T(o.pele)); casca.scale.z = o.globo ? 0.85 : 0.75; lid.add(casca);
  const borda = new THREE.Mesh(new THREE.TorusGeometry(r * 1.1, r * 0.07, 6, 32, Math.PI), Bas(P.linha)); borda.rotation.x = Math.PI / 2; borda.scale.y = o.globo ? 0.85 : 0.75; lid.add(borda);
  const feliz = arco(g, r * 0.8, r * 0.17, 2.3, [0, -r * 0.35, r * (o.globo ? 0.82 : 0.5)]); feliz.rotation.z = Math.PI / 2 - 1.15; feliz.visible = false;
  return { g, iris, lid, feliz, globo: g.children[0], o };
}
/* boca: traço (sorriso ou triste) quando fechada; cavidade escura com língua quando fala */
function boca(pai, pos, largura) {
  const g = grp(pai, pos);
  const linha = arco(g, largura, 0.0065, 1.9, [0, largura * 0.85, 0]);
  const aberta = grp(g); const fundo = new THREE.Mesh(new THREE.SphereGeometry(1, 28, 18), Bas(P.boca)); aberta.add(fundo);
  const lingua = new THREE.Mesh(new THREE.SphereGeometry(1, 20, 12), Bas(P.lingua)); aberta.add(lingua);
  const aro = new THREE.Mesh(new THREE.TorusGeometry(1, 0.11, 8, 36), Bas(P.linha)); aberta.add(aro);
  return (v, triste) => {
    const ab = clamp(v); linha.visible = ab < 0.07; aberta.visible = ab >= 0.07;
    linha.rotation.z = Math.PI * (triste ? 0.5 : 1.5) - 0.95; linha.position.y = triste ? -largura * 1.1 : largura * 0.85;
    const w = largura * (0.55 + 0.3 * ab), h = largura * (0.14 + 0.55 * ab);
    fundo.scale.set(w, h, 0.012); aro.scale.set(w, h, 0.02); aro.position.z = 0.006; lingua.scale.set(w * 0.6, h * 0.38, 0.012); lingua.position.set(0, -h * 0.55, 0.004);
  };
}
function rostoDe(olhos, bocaF, sobr) {
  return (e) => {
    const modo = e.olhos || 'abertos'; const piscar = clamp(e.piscar || 0);
    const fecha = Math.max(piscar, modo === 'fechados' ? 1 : modo === 'semi' ? 0.45 : 0);
    for (const o of olhos) {
      const feliz = modo === 'felizes'; o.feliz.visible = feliz; o.iris.visible = !feliz && fecha < 0.85;
      o.lid.visible = feliz || fecha > 0.02;
      o.lid.rotation.x = feliz ? Math.PI / 2 : lerp(-0.55, Math.PI / 2 + 0.05, fecha); /* desce por cima do olho */
      const olhar = e.olhar || [0, 0]; o.iris.position.x = olhar[0] * o.o.r * 0.35; o.iris.position.y = olhar[1] * o.o.r * 0.35;
    }
    bocaF(e.boca || 0, e.tipoBoca === 'triste');
    const pr = e.preocupado || 0;
    sobr.forEach((s, k) => { const lado = k ? 1 : -1; s.m.rotation.z = Math.PI / 2 - lado * 0.45 * pr; s.m.position.y = s.y + 0.012 * pr; });
  };
}
function sobrancelhas(pai, x, y, z, comp) {
  return [-1, 1].map(s => { const m = new THREE.Mesh(new THREE.CapsuleGeometry(0.0085, comp, 4, 10), Bas(P.linha)); m.position.set(s * x, y, z); m.rotation.z = Math.PI / 2; pai.add(m); return { m, y }; });
}
function bracos(corpo, cor, mao, x, y, r, comp) {
  return [-1, 1].map(s => {
    const ombro = grp(corpo, [s * x, y, 0.03], [0, 0, s * 0.32]);
    const b = grp(ombro); capsule(r, comp, cor, { parent: b, pos: [0, -comp / 2 - 0.01, 0] });
    const m = bola(b, r * 1.25, mao, [0, -comp - 0.035, 0.01], [1, 0.9, 1]);
    return { ombro, mao: b, ponta: m, s };
  });
}

/* Seu Tobias: capivara recrutadora, cabeça quadrada, focinho grande, óculos e gravata verde */
export function capivara() {
  const raiz = grp(); const corpo = grp(raiz);
  const tronco = bola(corpo, 0.19, P.capi, [0, 0.14, 0], [1, 1.12, 0.92]);
  bola(corpo, 0.15, P.camisa, [0, 0.15, 0.062], [0.92, 1.1, 0.78]);
  for (const s of [-1, 1]) box(0.085, 0.045, 0.02, P.camisa, { parent: corpo, pos: [s * 0.048, 0.3, 0.16], rot: [0.2, 0, s * 0.5], r: 0.008 });
  box(0.042, 0.035, 0.025, P.gravata, { parent: corpo, pos: [0, 0.285, 0.178], r: 0.008 });
  box(0.052, 0.17, 0.016, P.gravata, { parent: corpo, pos: [0, 0.18, 0.182], rot: [-0.08, 0, 0], r: 0.007 });
  const pescoco = grp(corpo, [0, 0.345, 0]); const cabeca = grp(pescoco, [0, 0.135, 0.01]);
  /* capivara: crânio achatado, focinho comprido e quadrado, orelhas pequenas e baixas, olhos altos */
  box(0.27, 0.19, 0.27, P.capi, { parent: cabeca, pos: [0, 0.052, -0.03], r: 0.085 });
  box(0.23, 0.205, 0.3, P.capi, { parent: cabeca, pos: [0, -0.043, 0.125], r: 0.078 });
  bola(cabeca, 0.062, P.capiClaro, [0, -0.096, 0.243], [1.4, 0.74, 0.66], { out: false });
  bola(cabeca, 0.044, P.capiEsc, [0, 0.012, 0.252], [1.75, 0.66, 0.66], { out: false });
  for (const s of [-1, 1]) { bola(cabeca, 0.015, P.linha, [s * 0.045, 0.012, 0.28], [0.8, 1.1, 0.4], { out: false });
    const o = grp(cabeca, [s * 0.122, 0.147, -0.125], [0, 0, -s * 0.6]); bola(o, 0.033, P.capi, [0, 0, 0], [0.85, 1, 0.55]); bola(o, 0.017, P.capiEsc, [0, 0, 0.016], [0.85, 1, 0.3], { out: false }); }
  box(0.007, 0.05, 0.006, P.linha, { parent: cabeca, pos: [0, -0.043, 0.283], r: 0.002, out: false });
  const olhos = [-1, 1].map(s => olho(cabeca, [s * 0.082, 0.098, 0.1], 0.025, { r: 0.025, pupila: 0.8, pele: P.capi, globo: false }));
  for (const s of [-1, 1]) { const a = new THREE.Mesh(new THREE.TorusGeometry(0.047, 0.006, 8, 4), Bas(P.oculos)); a.position.set(s * 0.082, 0.098, 0.128); a.rotation.z = Math.PI / 4; a.scale.set(1.12, 0.92, 1); cabeca.add(a); }
  box(0.064, 0.008, 0.008, P.oculos, { parent: cabeca, pos: [0, 0.106, 0.128], out: false });
  const sobr = sobrancelhas(cabeca, 0.082, 0.148, 0.112, 0.04);
  const bocaF = boca(cabeca, [0, -0.09, 0.287], 0.046);
  const br = bracos(corpo, P.capi, P.capiEsc, 0.165, 0.24, 0.044, 0.1);
  const rosto = rostoDe(olhos, bocaF, sobr); rosto({});
  return { raiz, corpo, tronco, pescoco, cabeca, bracos: br, rosto };
}
/* Pipo: sapinho candidato, olhos saltados no alto da cabeça larga, gravata vermelha torta */
export function sapo() {
  const raiz = grp(); const corpo = grp(raiz);
  const tronco = bola(corpo, 0.15, P.sapo, [0, 0.11, 0], [1, 1.08, 0.9]);
  bola(corpo, 0.118, P.sapoClaro, [0, 0.1, 0.045], [0.95, 1.1, 0.82], { out: false });
  const grav = grp(corpo, [0.012, 0.2, 0.15], [-0.05, 0, 0.28]); box(0.034, 0.03, 0.02, P.gravataPipo, { parent: grav, r: 0.008 }); box(0.046, 0.12, 0.012, P.gravataPipo, { parent: grav, pos: [0, -0.072, 0], r: 0.006 });
  const pescoco = grp(corpo, [0, 0.23, 0]); const cabeca = grp(pescoco, [0, 0.085, 0.01]);
  bola(cabeca, 0.165, P.sapo, [0, 0, 0], [1.3, 0.84, 1]);
  const olhos = [-1, 1].map(s => { bola(cabeca, 0.082, P.sapo, [s * 0.102, 0.115, 0.01]); return olho(cabeca, [s * 0.102, 0.125, 0.064], 0.056, { r: 0.056, pupila: 0.55, pele: P.sapo, globo: true }); });
  for (const s of [-1, 1]) { bola(cabeca, 0.032, P.rubor, [s * 0.15, -0.02, 0.129], [1.1, 0.6, 0.3], { out: false }); bola(cabeca, 0.006, P.sapoEsc, [s * 0.022, 0.028, 0.163], [1, 1, 0.5], { out: false }); }
  const sobr = sobrancelhas(cabeca, 0.102, 0.208, 0.07, 0.05);
  const bocaF = boca(cabeca, [0, -0.043, 0.167], 0.07);
  const br = bracos(corpo, P.sapo, P.sapoEsc, 0.128, 0.19, 0.028, 0.11);
  for (const s of [-1, 1]) { bola(corpo, 0.07, P.sapo, [s * 0.13, 0.005, 0.04], [0.9, 0.75, 1.3]); bola(corpo, 0.042, P.sapoEsc, [s * 0.13, -0.2, 0.16], [1.3, 0.55, 1.5]); capsule(0.026, 0.19, P.sapo, { parent: corpo, pos: [s * 0.13, -0.09, 0.13] }); }
  const rosto = rostoDe(olhos, bocaF, sobr); rosto({});
  return { raiz, corpo, tronco, pescoco, cabeca, bracos: br, rosto };
}

/* o último candidato: um pintinho amarelo de crachá, do lado de fora da janela */
export function pintinho(pai, pos) {
  const g = grp(pai, pos); g.scale.set(1, 1, 0.45);
  bola(g, 0.1, '#ffd84d', [0, 0, 0]); for (const s of [-1, 1]) bola(g, 0.015, P.olho, [s * 0.035, 0.025, 0.098], [1, 1.2, 0.6], { out: false });
  const bico = new THREE.Mesh(new THREE.ConeGeometry(0.028, 0.05, 4), T('#f08a32')); bico.position.set(0, -0.01, 0.115); bico.rotation.x = Math.PI / 2; g.add(bico);
  for (const a of [-0.3, 0.3]) capsule(0.008, 0.035, '#ffd84d', { parent: g, pos: [a * 0.05, 0.11, 0], rot: [0, 0, -a] });
  const asa = grp(g, [-0.09, 0, 0.03]); bola(asa, 0.04, '#f7c531', [0, -0.05, 0], [0.6, 1.4, 0.6]);
  return { g, asa };
}

/* ---------------- móveis e objetos ---------------- */
export function mesa(pai) {
  const g = grp(pai);
  box(0.82, 0.045, 0.44, P.mesa, { parent: g, pos: [-0.2, 0.7175, 0.02], r: 0.014 });
  box(0.74, 0.34, 0.03, P.mesaEsc, { parent: g, pos: [-0.2, 0.52, 0.18], r: 0.008 });
  for (const x of [-0.58, 0.18]) box(0.045, 0.7, 0.38, P.mesaEsc, { parent: g, pos: [x, 0.35, 0.01], r: 0.01 });
  const placa = grp(g, [-0.27, 0.66, 0.2]); box(0.34, 0.09, 0.012, P.paredeBaixa, { parent: placa, r: 0.006 });
  plane(0.32, 0.075, new THREE.MeshBasicMaterial({ transparent: true, map: ctex(640, 150, x => { x.fillStyle = '#3a2a22'; x.font = '700 74px Poppins'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('SEU TOBIAS', 320, 80); }) }), { parent: placa, pos: [0, 0, 0.008] });
  g.userData.placa = placa; return g;
}
export function cadeira(pai, pos) {
  const g = grp(pai, pos);
  box(0.42, 0.06, 0.34, P.cadeira, { parent: g, pos: [0, 0.57, 0], r: 0.025 });
  box(0.42, 0.52, 0.07, P.cadeira, { parent: g, pos: [0, 0.9, -0.2], r: 0.035 });
  cyl(0.025, 0.025, 0.55, P.metal, { parent: g, pos: [0, 0.29, 0], seg: 12 }); box(0.36, 0.035, 0.36, P.metal, { parent: g, pos: [0, 0.03, 0], r: 0.012 });
  return g;
}
export function banquinho(pai, pos) {
  const g = grp(pai, pos);
  cyl(0.15, 0.15, 0.05, P.banco, { parent: g, pos: [0, 0.47, 0] });
  for (const [x, z] of [[-0.09, -0.09], [0.09, -0.09], [-0.09, 0.09], [0.09, 0.09]]) cyl(0.016, 0.02, 0.46, P.metal, { parent: g, pos: [x, 0.23, z], seg: 10 });
  return g;
}
export function caneca(pai, pos) {
  const g = grp(pai, pos); cyl(0.04, 0.036, 0.095, P.caneca, { parent: g, pos: [0, 0.048, 0] }); cyl(0.031, 0.031, 0.003, '#3b2a20', { parent: g, pos: [0, 0.096, 0], out: false });
  const asa = new THREE.Mesh(new THREE.TorusGeometry(0.026, 0.008, 8, 16, Math.PI), T(P.caneca)); asa.position.set(0.042, 0.048, 0); asa.rotation.z = -Math.PI / 2; g.add(asa); return g;
}
export function papel(pai, pos, rotY) {
  const m = plane(0.16, 0.22, new THREE.MeshToonMaterial({ side: THREE.DoubleSide, map: ctex(160, 220, (x, w, h) => { x.fillStyle = P.papel; x.fillRect(0, 0, w, h); x.fillStyle = '#7cc153'; x.beginPath(); x.arc(34, 38, 20, 0, 7); x.fill(); x.fillStyle = '#4a4f59'; x.fillRect(66, 26, 74, 10); x.fillStyle = '#a7adb8'; for (let y = 70; y < h - 16; y += 16) x.fillRect(16, y, y % 48 ? 128 : 80, 6); }) }), { parent: pai, pos, rot: [-Math.PI / 2, 0, rotY] });
  return m;
}
export function celular(pai, pos, rotY) { const g = grp(pai, pos, [0, rotY, 0]); box(0.065, 0.01, 0.13, '#2a2d35', { parent: g, pos: [0, 0.005, 0], r: 0.006 }); const t = plane(0.055, 0.112, Bas('#3b4a63'), { parent: g, pos: [0, 0.0105, 0], rot: [-Math.PI / 2, 0, 0] }); return { g, acender(on) { t.material.color.set(on ? '#d6f0ff' : '#3b4a63'); } }; }
export function carimbo(pai, pos) { const g = grp(pai, pos); box(0.075, 0.03, 0.055, P.carimbo, { parent: g, pos: [0, 0.015, 0], r: 0.008 }); cyl(0.014, 0.018, 0.055, P.mesaEsc, { parent: g, pos: [0, 0.057, 0] }); bola(g, 0.026, P.mesaEsc, [0, 0.095, 0]); return g; }
export function marca(pai) {
  const m = plane(0.15, 0.065, new THREE.MeshBasicMaterial({ transparent: true, map: ctex(320, 140, (x, w, h) => { x.strokeStyle = '#c4302b'; x.lineWidth = 10; x.strokeRect(8, 8, w - 16, h - 16); x.fillStyle = '#c4302b'; x.font = '700 40px Poppins'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('CONTRATADO', w / 2, h / 2 + 3); }) }), { parent: pai, rot: [-Math.PI / 2, 0, 0] });
  m.visible = false; return m;
}
export function nota(pai, pos) { const g = grp(pai, pos); plane(0.15, 0.075, new THREE.MeshBasicMaterial({ side: THREE.DoubleSide, map: ctex(300, 150, (x, w, h) => { x.fillStyle = '#8fd19a'; x.fillRect(0, 0, w, h); x.strokeStyle = '#2f7a48'; x.lineWidth = 10; x.strokeRect(10, 10, w - 20, h - 20); x.fillStyle = '#2f7a48'; x.font = '700 70px Poppins'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('R$', w / 2, h / 2 + 5); }) }), { parent: g }); return g; }

/* ---------------- sala ---------------- */
const quadroCanvas = (pai, pos, w, h, moldura, desenho) => { const g = grp(pai, pos); box(w + 0.05, h + 0.05, 0.03, moldura, { parent: g, r: 0.008 }); plane(w, h, new THREE.MeshToonMaterial({ map: ctex(Math.round(w * 800), Math.round(h * 800), desenho) }), { parent: g, pos: [0, 0, 0.017] }); return g; };
export function sala(cena) {
  const g = grp(cena);
  plane(8, 8, new THREE.MeshToonMaterial({ map: ctex(512, 512, (x, w, h) => { x.fillStyle = P.chao; x.fillRect(0, 0, w, h); x.fillStyle = P.chaoRisco; setSeed(3); for (let i = 0; i < 8; i++) { x.fillRect(i * 64, 0, 4, h); x.fillRect(i * 64, rnd() * h, 64, 4); } }, { rep: [3, 3] }) }), { parent: g, pos: [0, 0, 1.5], rot: [-Math.PI / 2, 0, 0] });
  plane(8, 3.6, T(P.parede), { parent: g, pos: [0, 1.8, -1.2] });
  box(8, 0.62, 0.03, P.paredeBaixa, { parent: g, pos: [0, 0.31, -1.19], r: 0 }); box(8, 0.05, 0.05, P.friso, { parent: g, pos: [0, 0.645, -1.18], r: 0.012 });
  /* quadro de metas despencando */
  quadroCanvas(g, [-0.36, 1.7, -1.17], 0.56, 0.4, P.metal, (x, w, h) => { x.fillStyle = '#fbfcfd'; x.fillRect(0, 0, w, h); x.fillStyle = '#2c3440'; x.font = '700 62px Poppins'; x.fillText('METAS', 30, 78); x.strokeStyle = '#d9453d'; x.lineWidth = 16; x.lineJoin = 'round'; x.beginPath(); x.moveTo(40, 130); x.lineTo(150, 165); x.lineTo(215, 135); x.lineTo(310, 250); x.lineTo(400, 290); x.stroke(); x.beginPath(); x.moveTo(404, 240); x.lineTo(402, 293); x.lineTo(350, 290); x.stroke(); });
  /* funcionário do mês: a caneca */
  quadroCanvas(g, [0.27, 1.6, -1.17], 0.32, 0.4, '#d9a93c', (x, w, h) => { x.fillStyle = '#fdf6df'; x.fillRect(0, 0, w, h); x.fillStyle = '#7a5520'; x.textAlign = 'center'; x.font = '700 30px Poppins'; x.fillText('FUNCIONÁRIO', w / 2, 46); x.fillText('DO MÊS', w / 2, 82); x.fillStyle = '#e9e2d2'; x.fillRect(70, 120, 100, 120); x.strokeStyle = '#3a2a22'; x.lineWidth = 7; x.strokeRect(70, 120, 100, 120); x.beginPath(); x.arc(172, 178, 30, -1.4, 1.4); x.stroke(); x.fillStyle = '#3a2a22'; x.beginPath(); x.arc(102, 165, 7, 0, 7); x.arc(138, 165, 7, 0, 7); x.fill(); x.beginPath(); x.arc(120, 188, 20, 0.3, 2.84); x.stroke(); });
  /* relógio marcando 17h59 */
  const rel = grp(g, [-0.92, 1.72, -1.17]); const aro = cyl(0.15, 0.15, 0.04, P.friso, { parent: rel, rot: [Math.PI / 2, 0, 0], seg: 36 });
  plane(0.25, 0.25, new THREE.MeshBasicMaterial({ transparent: true, map: ctex(256, 256, x => { x.fillStyle = '#fffdf6'; x.beginPath(); x.arc(128, 128, 126, 0, 7); x.fill(); x.strokeStyle = '#201a1c'; x.lineCap = 'round'; for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; x.lineWidth = 6; x.beginPath(); x.moveTo(128 + Math.sin(a) * 100, 128 - Math.cos(a) * 100); x.lineTo(128 + Math.sin(a) * 116, 128 - Math.cos(a) * 116); x.stroke(); } x.lineWidth = 11; x.beginPath(); x.moveTo(128, 128); x.lineTo(130 - 8, 195); x.stroke(); x.lineWidth = 7; x.beginPath(); x.moveTo(128, 128); x.lineTo(118, 32); x.stroke(); }) }), { parent: rel, pos: [0, 0, 0.022] });
  /* janela aberta no térreo: céu, arbusto e grama logo ali */
  const jan = grp(g, [0.98, 1.32, -1.17]);
  plane(0.66, 0.74, new THREE.MeshBasicMaterial({ map: ctex(528, 592, (x, w, h) => { x.fillStyle = '#bfe6f7'; x.fillRect(0, 0, w, h); x.fillStyle = '#fff'; for (const [a, b] of [[120, 110], [360, 70]]) { x.beginPath(); x.arc(a, b, 40, 0, 7); x.arc(a + 46, b + 8, 32, 0, 7); x.arc(a - 42, b + 12, 28, 0, 7); x.fill(); } x.fillStyle = '#7fb65a'; x.fillRect(0, 440, w, 152); x.fillStyle = '#5e8f4a'; for (let i = 0; i < 6; i++) { x.beginPath(); x.arc(40 + i * 96, 455, 62, 0, 7); x.fill(); } x.fillStyle = '#fff'; x.fillRect(150, 300, 230, 76); x.fillStyle = '#6f4a31'; x.fillRect(255, 376, 20, 90); x.fillStyle = '#c4302b'; x.font = '700 50px Poppins'; x.textAlign = 'center'; x.fillText('TÉRREO', 265, 356); }) }), { parent: jan });
  for (const [w, h, x, y] of [[0.74, 0.05, 0, 0.395], [0.78, 0.06, 0, -0.4], [0.05, 0.82, -0.355, 0], [0.05, 0.82, 0.355, 0]]) box(w, h, 0.07, P.paredeBaixa, { parent: jan, pos: [x, y, 0.02], r: 0.012 });
  const cortina = box(0.14, 0.82, 0.03, P.cadeira, { parent: jan, pos: [-0.36, -0.01, 0.07], r: 0.014 });
  /* bebedouro e planta cansada */
  const beb = grp(g, [-0.98, 0, -0.9]); box(0.28, 0.86, 0.26, P.caneca, { parent: beb, pos: [0, 0.43, 0], r: 0.03 }); cyl(0.11, 0.11, 0.28, P.galao, { parent: beb, pos: [0, 1.0, 0] }); bola(beb, 0.11, P.galao, [0, 1.14, 0], [1, 0.5, 1]);
  const pl = grp(g, [0.95, 0, -0.75]); cyl(0.12, 0.09, 0.22, P.vaso, { parent: pl, pos: [0, 0.11, 0] });
  for (let i = 0; i < 7; i++) { const a = i / 7 * Math.PI * 2; const h = grp(pl, [0, 0.22, 0], [Math.sin(a) * 0.9, 0, Math.cos(a) * 0.9]); capsule(0.012, 0.22, P.sapoEsc, { parent: h, pos: [0, 0.13, 0] }); bola(h, 0.07, P.planta, [0, 0.29, 0], [0.7, 1.2, 0.35]); }
  return { g, cortina };
}

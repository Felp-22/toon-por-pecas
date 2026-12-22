/* Planos das piadas: cenários próprios, montados na origem (a sala principal some enquanto eles aparecem).
   Cada um devolve { grupo, fundo, cam, animar(t) }. Alvo da câmera perto de (0, 1, 0); chão em y = 0,5. */
import { THREE, T, box, cyl, sph, capsule, grp, plane, ctex, clamp, lerp, ease, seg } from '../../nucleo/core.js';
import { PALETA as P } from './estilo.js';
import * as A from './pecas.js';
const Bas = c => new THREE.MeshBasicMaterial({ color: c });
const bola = (pai, r, cor, pos, scl, o = {}) => sph(r, cor, { parent: pai, pos, scl: scl || [1, 1, 1], ...o });
const chao = (g, cor) => box(5, 0.5, 2.4, cor, { parent: g, pos: [0, 0.25, 0], r: 0 });
const placa = (pai, w, h, pos, desenho) => plane(w, h, new THREE.MeshBasicMaterial({ transparent: true, map: ctex(Math.round(w * 900), Math.round(h * 900), desenho) }), { parent: pai, pos });
const posa = (b, x, z) => { b.ombro.rotation.set(x, 0, z); };

/* 1. geladeira vazia que faz eco */
export function geladeira() {
  const g = grp(); chao(g, '#7d92a6');
  const f = grp(g, [0.13, 0.5, -0.1]);
  box(0.46, 0.92, 0.03, '#d9f1fb', { parent: f, pos: [0, 0.48, -0.11], r: 0.008 });
  for (const s of [-1, 1]) box(0.045, 0.96, 0.25, P.caneca, { parent: f, pos: [s * 0.245, 0.48, 0], r: 0.016 });
  for (const y of [0.02, 0.945]) box(0.535, 0.05, 0.25, P.caneca, { parent: f, pos: [0, y, 0], r: 0.016 });
  for (const y of [0.3, 0.56, 0.76]) box(0.44, 0.014, 0.2, '#9fc8dc', { parent: f, pos: [0, y, -0.01], r: 0.004 });
  const porta = grp(f, [0.27, 0, 0.12], [0, 1.25, 0]); box(0.34, 0.94, 0.045, P.caneca, { parent: porta, pos: [0.17, 0.48, 0], r: 0.018 }); box(0.025, 0.2, 0.02, P.metal, { parent: porta, pos: [0.29, 0.55, 0.035], r: 0.008 });
  placa(f, 0.4, 0.16, [0, 0.16, -0.09], (x, w, h) => { x.strokeStyle = '#6f8fa3'; x.lineWidth = 3; for (let i = 0; i < 7; i++) { x.beginPath(); x.moveTo(0, 0); x.lineTo(w * 0.42 * Math.cos(i * 0.26), h * 0.95 * Math.sin(i * 0.26)); x.stroke(); } for (const r of [34, 62, 92]) { x.beginPath(); x.arc(0, 0, r, 0, 1.6); x.stroke(); } });
  const sapo = A.sapo(); sapo.raiz.position.set(-0.29, 0.74, 0.14); sapo.raiz.rotation.y = 1.0; g.add(sapo.raiz);
  return { grupo: g, fundo: '#53708c', cam: { pos: [-0.12, 1.14, 3.05], alvo: [0.02, 1.0, 0], fov: 33 },
    animar(t, b) { sapo.rosto({ boca: b, preocupado: 0.8 }); sapo.corpo.rotation.x = 0.16 + 0.05 * Math.sin(t * 3); posa(sapo.bracos[1], -1.3, 0.3); posa(sapo.bracos[0], -0.4, -0.35); } };
}
/* 2. a cadeira melhor, no sonho */
export function sonho() {
  const g = grp(); chao(g, '#e9d7f2');
  for (const [x, y, s] of [[-0.55, 1.45, 1], [0.5, 1.6, 0.8], [0.62, 1.05, 0.55], [-0.66, 0.9, 0.5]]) { const n = grp(g, [x, y, -0.7]); for (const [dx, dy, r] of [[0, 0, 0.13], [0.13, -0.02, 0.09], [-0.13, -0.025, 0.085]]) bola(n, r * s, '#ffffff', [dx * s, dy * s, 0], [1, 0.8, 0.4]); }
  const c = grp(g, [0, 0.5, -0.05]);
  box(0.62, 0.2, 0.4, '#d9503f', { parent: c, pos: [0, 0.12, 0], r: 0.07 });
  box(0.56, 0.68, 0.14, '#d9503f', { parent: c, pos: [0, 0.48, -0.2], rot: [-0.32, 0, 0], r: 0.07 });
  for (const s of [-1, 1]) box(0.12, 0.26, 0.42, '#c14233', { parent: c, pos: [s * 0.34, 0.24, 0.02], r: 0.055 });
  const sapo = A.sapo(); sapo.raiz.position.set(0, 0.79, 0.03); sapo.raiz.rotation.set(-0.42, 0, 0); g.add(sapo.raiz);
  for (const s of [-1, 1]) { const o = grp(sapo.cabeca, [s * 0.102, 0.127, 0.118]); box(0.108, 0.064, 0.012, '#20222b', { parent: o, r: 0.022 }); box(0.02, 0.012, 0.014, '#8fd3ff', { parent: o, pos: [-0.028, 0.013, 0.003], rot: [0, 0, 0.6], r: 0.004, out: false }); }
  box(0.1, 0.012, 0.012, '#20222b', { parent: sapo.cabeca, pos: [0, 0.135, 0.12], out: false });
  const copo = grp(c, [0.35, 0.375, 0.16]); cyl(0.038, 0.03, 0.11, '#ffb33e', { parent: copo, pos: [0, 0.055, 0] }); cyl(0.005, 0.005, 0.13, '#ffffff', { parent: copo, pos: [0.012, 0.12, 0], rot: [0, 0, -0.35] });
  return { grupo: g, fundo: '#f4b9cc', cam: { pos: [0.3, 1.25, 3.0], alvo: [0, 0.98, 0], fov: 33 },
    animar(t, b) { sapo.rosto({ olhos: 'felizes', boca: b }); sapo.cabeca.rotation.z = 0.07 * Math.sin(t * 1.6); posa(sapo.bracos[0], -0.5, -1.25); posa(sapo.bracos[1], -0.7, 1.15); } };
}
/* 3. o salário chega e vai embora no mesmo dia */
export function pagamento() {
  const g = grp(); chao(g, '#caa57c');
  const porta = grp(g, [0.34, 0.5, -0.28]); box(0.4, 0.78, 0.04, P.friso, { parent: porta, pos: [0, 0.39, 0], r: 0.012 }); plane(0.32, 0.72, Bas('#2b2230'), { parent: porta, pos: [0, 0.36, 0.025] });
  const folha = grp(porta, [0.16, 0, 0.04], [0, 1.9, 0]); box(0.3, 0.72, 0.028, P.mesaEsc, { parent: folha, pos: [-0.15, 0.36, 0], r: 0.008 });
  placa(g, 0.34, 0.34, [-0.3, 1.39, -0.3], (x, w, h) => { x.fillStyle = '#fffdf6'; x.fillRect(0, 0, w, h); x.fillStyle = '#d9453d'; x.fillRect(0, 0, w, h * 0.27); x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = '#fff'; x.font = '700 38px Poppins'; x.fillText('PAGAMENTO', w / 2, h * 0.14); x.fillStyle = '#201a1c'; x.font = '700 150px Poppins'; x.fillText('5', w / 2, h * 0.66); });
  /* a nota de dinheiro, com pernas, braço e malinha */
  const n = grp(g, [0, 0.5, 0.18]); const corpo = grp(n, [0, 0.27, 0]);
  box(0.31, 0.18, 0.035, '#8fd19a', { parent: corpo, r: 0.012 });
  placa(corpo, 0.29, 0.16, [0, 0, 0.019], (x, w, h) => { x.strokeStyle = '#2f7a48'; x.lineWidth = 7; x.strokeRect(8, 8, w - 16, h - 16); x.fillStyle = '#2f7a48'; x.font = '700 40px Poppins'; x.textAlign = 'center'; x.fillText('R$', 44, 52); x.fillStyle = '#201a1c'; for (const s of [-1, 1]) { x.beginPath(); x.arc(w / 2 + s * 32, h * 0.42, 10, 0, 7); x.fill(); } x.lineWidth = 8; x.strokeStyle = '#201a1c'; x.beginPath(); x.arc(w / 2, h * 0.55, 30, 0.35, 2.8); x.stroke(); });
  const pernas = [-1, 1].map(s => { const p = grp(n, [s * 0.065, 0.19, 0]); capsule(0.011, 0.13, P.linha, { parent: p, pos: [0, -0.085, 0], out: false }); box(0.06, 0.028, 0.05, P.linha, { parent: p, pos: [0.012, -0.172, 0.008], r: 0.012, out: false }); return p; });
  const braco = grp(corpo, [-0.155, 0.02, 0.01]); capsule(0.009, 0.1, P.linha, { parent: braco, pos: [0, 0.062, 0], out: false }); bola(braco, 0.022, '#fffdf6', [0, 0.13, 0]);
  const mala = grp(corpo, [0.18, -0.09, 0.02]); box(0.1, 0.075, 0.045, P.mesaEsc, { parent: mala, r: 0.012 }); box(0.04, 0.02, 0.012, P.linha, { parent: mala, pos: [0, 0.048, 0], r: 0.004 });
  const sapo = A.sapo(); sapo.raiz.position.set(-0.34, 0.73, -0.02); sapo.raiz.rotation.y = 0.55; g.add(sapo.raiz);
  return { grupo: g, fundo: '#8cc0b6', cam: { pos: [0, 1.16, 3.05], alvo: [0, 1.0, 0], fov: 33 },
    animar(t, b, ini, sai) {
      const chega = seg(t, ini, ini + 0.75), vai = seg(t, sai, sai + 1.25); const andando = (chega < 0.98) || (vai > 0.01 && vai < 0.98);
      n.position.set(lerp(lerp(-0.62, 0.0, chega), 0.34, vai), 0.5 + (andando ? Math.abs(Math.sin(t * 13)) * 0.025 : 0), lerp(0.2, -0.26, vai)); n.scale.setScalar(1 - 0.3 * vai); n.visible = vai < 0.97;
      pernas.forEach((p, k) => { p.rotation.z = andando ? Math.sin(t * 13 + k * Math.PI) * 0.55 : 0; });
      braco.rotation.z = andando ? 0.9 : 0.7 + Math.sin(t * 12) * 0.35;
      sapo.rosto({ boca: 0, preocupado: vai > 0.1 ? 1 : 0, tipoBoca: vai > 0.1 ? 'triste' : 'feliz', olhos: vai > 0.1 ? 'abertos' : 'felizes', olhar: [0.8, 0] });
      const estica = vai > 0.05 ? 1 : 0; posa(sapo.bracos[1], -1.5 * estica, 0.4); posa(sapo.bracos[0], -1.5 * estica, -0.4); sapo.corpo.rotation.x = 0.22 * vai;
    } };
}
/* 4. o último candidato pela janela, visto de fora */
export function fachada() {
  const g = grp(); chao(g, '#7fb65a');
  box(3, 1.8, 0.1, '#eecb9a', { parent: g, pos: [0, 1.4, -0.42], r: 0 });
  plane(0.54, 0.54, Bas('#2f3a4c'), { parent: g, pos: [0, 0.99, -0.365] });
  for (const [w, h, x, y] of [[0.66, 0.055, 0, 1.285], [0.72, 0.07, 0, 0.7], [0.055, 0.6, -0.3, 0.99], [0.055, 0.6, 0.3, 0.99]]) box(w, h, 0.1, P.paredeBaixa, { parent: g, pos: [x, y, -0.33], r: 0.016 });
  for (const s of [-1, 1]) box(0.14, 0.56, 0.03, P.cadeira, { parent: g, pos: [s * 0.21, 0.99, -0.33], r: 0.012 });
  for (const [x, z, r] of [[0.36, 0.05, 0.13], [0.5, -0.05, 0.11], [0.23, -0.08, 0.09], [-0.52, -0.15, 0.1]]) bola(g, r, P.planta, [x, 0.53, z], [1, 0.85, 0.8]);
  const poste = grp(g, [-0.34, 0.5, 0.14]); box(0.03, 0.24, 0.03, P.mesaEsc, { parent: poste, pos: [0, 0.12, 0], r: 0.006 }); box(0.27, 0.11, 0.025, P.caneca, { parent: poste, pos: [0, 0.29, 0], r: 0.008 });
  placa(poste, 0.26, 0.1, [0, 0.29, 0.015], (x, w, h) => { x.fillStyle = '#c4302b'; x.font = '700 54px Poppins'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('TÉRREO', w / 2, h / 2 + 3); });
  const { g: ave, asa } = A.pintinho(g, [0, 0.83, -0.3]); const asa2 = grp(ave, [0.09, 0, 0.03]); bola(asa2, 0.04, '#f7c531', [0, -0.05, 0], [0.6, 1.4, 0.6]);
  box(0.05, 0.06, 0.014, '#fffdf6', { parent: ave, pos: [0, -0.06, 0.1], r: 0.004 });
  return { grupo: g, fundo: '#bfe6f7', cam: { pos: [0.22, 1.2, 3.0], alvo: [0, 0.98, 0], fov: 33 },
    animar(t, pulo) { /* agacha no peitoril, pula em arco com giro, cai na grama e faz pose */
      const agacha = seg(t, pulo - 0.45, pulo - 0.05) * (1 - seg(t, pulo, pulo + 0.08)); const u = clamp((t - pulo) / 0.8);
      ave.position.set(lerp(0, 0.06, u), lerp(0.83, 0.6, u) + Math.sin(Math.PI * u) * 0.5 - 0.035 * agacha, lerp(-0.28, 0.26, u));
      ave.scale.set(1 + 0.15 * agacha, 1 - 0.22 * agacha, 0.7); ave.rotation.z = -Math.PI * 2 * ease(u);
      const pose = seg(t, pulo + 0.82, pulo + 1.0); const bate = u > 0 && u < 1 ? Math.sin(t * 30) * 0.7 : 0;
      asa.rotation.z = -0.4 - bate - 2.1 * pose; asa2.rotation.z = 0.4 + bate + 2.1 * pose;
    } };
}

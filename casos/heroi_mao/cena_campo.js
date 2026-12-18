/* O arrozal da vila, montado uma vez: canteiros alagados, diques de terra, morros ao fundo.
   Você fica sempre no mesmo dique. S18: um gafanhoto comendo o arroz, de perto. S19: o arrozal tomado.
   S27: o mesmo arrozal, comido e marrom, você sozinho. */
import * as THREE from 'three';
import * as T from './texturas.js';
import * as V from './texturas_vila.js';
import { plano, suave, clamp } from './luz.js';
import { ator, POSE } from './atores.js';
import { VOCE } from './elenco.js';
import { texGafanhoto, tela, textura } from './desenhos.js';
import { luzes, clima } from './mundo.js';

const VOCE_P = [0.6, 2.2], DIQUE_Y = 0.28;

function touceiraTex(comida) {
  const cv = tela(256, 384), c = cv.getContext('2d'), r = T.rng(comida ? 8 : 3);
  for (let i = 0; i < (comida ? 9 : 26); i++) { const x0 = 128 + (r() - 0.5) * 60, h = comida ? 90 + r() * 120 : 220 + r() * 150, curva = (r() - 0.5) * 140;
    c.strokeStyle = comida ? `rgb(${130 + r() * 40 | 0},${96 + r() * 30 | 0},${40 + r() * 20 | 0})` : `rgb(${60 + r() * 40 | 0},${140 + r() * 50 | 0},${40 + r() * 30 | 0})`; c.lineWidth = 7 + r() * 5; c.lineCap = 'round';
    c.beginPath(); c.moveTo(x0, 384); c.quadraticCurveTo(x0 + curva * 0.3, 384 - h * 0.6, x0 + curva, 384 - h); c.stroke(); }
  if (!comida) for (let i = 0; i < 5; i++) { const x = 90 + r() * 80, y = 30 + r() * 60; c.strokeStyle = '#c8b040'; c.lineWidth = 6; c.beginPath(); c.moveTo(x, y + 60); c.quadraticCurveTo(x + 20, y + 20, x + 40, y); c.stroke(); }
  return textura(cv);
}

let B = null;
function montar() {
  if (B) return B;
  const scene = new THREE.Scene(); scene.fog = new THREE.FogExp2('#d9dfe2', 0.012);
  const L = luzes(scene, { alvo: [0, 0, -2], area: 12 });
  const lama = new THREE.MeshStandardMaterial({ ...V.repetir(V.lama(14), 18, 18), roughness: 0.18, metalness: 0.15 });
  const terra = V.material(V.repetir(V.terra(4, '#8a6840'), 8, 8), { roughness: 1 });
  const agua = new THREE.Mesh(new THREE.PlaneGeometry(120, 120), lama); agua.rotation.x = -Math.PI / 2; agua.position.y = 0.02; agua.receiveShadow = true; scene.add(agua);
  /* diques: um na frente (onde você fica) e alguns cruzando o campo */
  const dique = (w, d, x, z) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, DIQUE_Y * 2, d), terra); m.position.set(x, 0, z); m.receiveShadow = m.castShadow = true; scene.add(m); };
  dique(40, 1.4, 0, 2.4); dique(40, 0.6, 0, -6); dique(0.6, 30, -4.2, -12); dique(0.6, 30, 5.5, -12);
  /* touceiras de arroz em fileiras (instanced, 3 planos cruzados) */
  const verde = touceiraTex(false), seco = touceiraTex(true);
  const geo = (() => { const gs = []; for (let k = 0; k < 3; k++) { const g = new THREE.PlaneGeometry(0.42, 0.63); g.translate(0, 0.315, 0); g.rotateY(k * Math.PI / 3); gs.push(g); }
    const m = new THREE.BufferGeometry(); const pos = [], uv = [], idx = []; let o = 0; for (const g of gs) { pos.push(...g.attributes.position.array); uv.push(...g.attributes.uv.array); idx.push(...Array.from(g.index.array, i => i + o)); o += g.attributes.position.count; }
    m.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); m.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); m.setIndex(idx); m.computeVertexNormals(); return m; })();
  const matArroz = new THREE.MeshStandardMaterial({ map: verde, alphaTest: 0.5, side: THREE.DoubleSide, roughness: 0.8 });
  const r = T.rng(5), pts = [];
  for (let z = 1.4; z > -40; z -= 0.42) for (let x = -14; x < 14; x += 0.42) { if (Math.abs(z + 6) < 0.5 || Math.abs(x + 4.2) < 0.4 || Math.abs(x - 5.5) < 0.4) continue; pts.push([x + (r() - 0.5) * 0.08, z + (r() - 0.5) * 0.08, 0.8 + r() * 0.4, r() * 6]); }
  const arroz = new THREE.InstancedMesh(geo, matArroz, pts.length); arroz.castShadow = false; arroz.receiveShadow = true;
  const mm = new THREE.Matrix4(), q = new THREE.Quaternion(), s = new THREE.Vector3(), pp = new THREE.Vector3();
  const altura = (k) => { pts.forEach(([x, z, e, a], i) => { q.setFromAxisAngle(new THREE.Vector3(0, 1, 0), a); s.set(e, e * k, e); pp.set(x, 0.02, z); mm.compose(pp, q, s); arroz.setMatrixAt(i, mm); }); arroz.instanceMatrix.needsUpdate = true; };
  altura(1); scene.add(arroz);
  /* um pé de arroz grande, em primeiro plano, para o gafanhoto (S18) */
  const pe = new THREE.Group(); pe.position.set(0.1, 0.02, -0.4); scene.add(pe);
  const matPe = new THREE.MeshStandardMaterial({ map: verde, alphaTest: 0.5, side: THREE.DoubleSide, roughness: 0.8 });
  for (let k = 0; k < 3; k++) { const m = new THREE.Mesh(new THREE.PlaneGeometry(0.6, 0.9), matPe); m.position.y = 0.45; m.rotation.y = k * Math.PI / 3; pe.add(m); }
  /* morros e linha de árvores */
  for (const [x, z, sc, cor] of [[-40, -80, 30, '#6f8a62'], [15, -95, 38, '#7f9a74'], [60, -70, 26, '#6a845e']]) { const m = new THREE.Mesh(new THREE.SphereGeometry(1, 24, 12), new THREE.MeshStandardMaterial({ color: cor, roughness: 1 })); m.scale.set(sc * 1.6, sc * 0.6, sc); m.position.set(x, -sc * 0.2, z); scene.add(m); }
  const folha = new THREE.MeshStandardMaterial({ color: '#4f7a32', roughness: 0.85, flatShading: true });
  for (let i = 0; i < 16; i++) { const c = new THREE.Mesh(new THREE.ConeGeometry(1.2, 4 + (i % 3), 8), folha); c.position.set(-28 + i * 3.7, 2, -42 - (i % 2) * 2); scene.add(c); }
  const casas = V.material(V.repetir(V.adobe(9, [160, 116, 76]), 2, 1));
  for (const [x, z] of [[-12, -38], [-7, -40], [9, -39]]) { const m = new THREE.Mesh(new THREE.BoxGeometry(5, 2.6, 3), casas); m.position.set(x, 1.3, z); scene.add(m); const t = new THREE.Mesh(new THREE.ConeGeometry(3.6, 1.4, 4), new THREE.MeshStandardMaterial({ color: '#4a4e52' })); t.rotation.y = Math.PI / 4; t.scale.set(1, 1, 0.6); t.position.set(x, 3.3, z); scene.add(t); }
  const voce = ator(scene, VOCE, VOCE_P, { altura: 1.7, res: 1.2, y: DIQUE_Y });
  /* gafanhotos: sprites */
  const G = texGafanhoto(), gaf = [];
  for (let i = 0; i < 140; i++) { const m = new THREE.SpriteMaterial({ map: G.pousado, alphaTest: 0.5, color: new THREE.Color(0.9, 0.9, 0.9) }); const sp = new THREE.Sprite(m); sp.scale.set(0.16, 0.08, 1); sp.visible = false; scene.add(sp); gaf.push(sp); }
  B = { scene, L, voce, gaf, G, pe, matArroz, matPe, verde, seco, altura, visual: { bloom: { forca: 0.55, raio: 0.5, limiar: 0.95 }, vinheta: 0.45 },
    atualizar(cam) { voce.atualizar(cam); } };
  return B;
}
function estado(b, comido) {
  clima(b.L, b.scene, comido ? 'nublado' : 'dia');
  b.matArroz.map = b.matPe.map = comido ? b.seco : b.verde; b.matArroz.needsUpdate = b.matPe.needsUpdate = true; b.altura(comido ? 0.55 : 1);
  b.gaf.forEach(g => g.visible = false); b.voce.pose(comido ? POSE.olharBaixo() : POSE.solto()); b.pe.visible = !comido;
}
/* nuvem de gafanhotos pulando e voando sobre o arrozal */
function praga(b, t, n, { x0 = -4.5, x1 = 4.5, z0 = -6, z1 = 4.8, alto = 2.0 } = {}) {
  const r = T.rng(9);
  for (let i = 0; i < n; i++) { const sp = b.gaf[i], bx = x0 + r() * (x1 - x0), bz = z0 + r() * (z1 - z0), ph = r(), vel = 0.8 + r() * 1.2, voa = r() < 0.55;
    const u = (t * vel + ph) % 1, x = bx + ((t * vel * 0.6 + ph * 5) % 3) - 1.5;
    const y = voa ? 0.5 + alto * (0.5 + 0.5 * Math.sin(ph * 9 + t * 1.3)) : 0.45 + 0.35 * Math.sin(u * Math.PI);
    sp.visible = true; sp.position.set(x, y, bz); sp.material.map = voa || u < 0.9 ? b.G.voo[Math.floor(t * 18 + i) % 2] : b.G.pousado; const s = 0.3 + 0.12 * r(); sp.scale.set(s, s / 2, 1); }
}
const pc = (nome, ini, fim, cam, animar, op) => plano(nome, ini, fim, montar, cam, animar, op);
export const campoPlanos = [
  /* S18 "Só que o pardal comia insetos": um gafanhoto comendo a folha do arroz, de perto */
  pc('S18', 33.3, 35.2, { pos: [0.32, 0.72, 0.55], alvo: [0.1, 0.62, -0.4], mm: 45, molde: 19, pivo: [505, 960] }, (b, t, tl) => { estado(b, false);
    const sp = b.gaf[0]; sp.visible = true; sp.position.set(0.13, 0.7 + 0.004 * Math.sin(tl * 30), -0.33); sp.material.map = b.G.pousado; sp.scale.set(0.2, 0.1, 1);
    for (let i = 1; i < 6; i++) { const g = b.gaf[i]; g.visible = true; const u = (tl * 0.6 + i * 0.21) % 1; g.position.set(-1.2 + u * 2.6, 0.9 + 0.3 * Math.sin(i * 2 + tl * 2), -1.6 - i * 0.5); g.material.map = b.G.voo[Math.floor(tl * 18 + i) % 2]; g.scale.set(0.16, 0.08, 1); } }),
  /* S19 "E os insetos comem a plantação": o arrozal tomado de gafanhotos, você na beira */
  pc('S19', 35.2, 37.4, { pos: [1.4, 1.35, 7.2], alvo: [0.2, 1.1, 0.0], mm: 28, molde: 20 }, (b, t) => { estado(b, false); b.voce.pose(POSE.olharBaixo()); praga(b, t, 140); }),
  /* S27 "Tarde demais": o mesmo arrozal, comido e marrom; você sozinho no dique */
  pc('S27', 50.1, 51.7, { pos: [1.4, 1.35, 7.2], alvo: [0.2, 1.1, 0.0], mm: 28, molde: 30, zoom: -6 }, (b) => estado(b, true)),
];

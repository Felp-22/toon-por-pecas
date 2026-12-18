/* A embaixada da Polônia em Pequim, montada uma vez: muro rebocado, portão de ferro com dois lampiões acesos,
   placa, bandeira branca e vermelha no mastro, prédio e árvore lá dentro (onde os pardais se escondem).
   Lá fora, sempre nos mesmos lugares: você, o vizinho, a vizinha e o rapaz. Lá dentro: o diplomata.
   Planos: S13–S16. */
import * as THREE from 'three';
import * as T from './texturas.js';
import * as V from './texturas_vila.js';
import { plano, suave, clamp } from './luz.js';
import { ator, POSE } from './atores.js';
import { VOCE, VIZINHO, VIZINHA, RAPAZ, DIPLOMATA } from './elenco.js';
import { placaEmbaixada, textura, tela } from './desenhos.js';
import { luzes, clima, bando } from './mundo.js';

const P = { voce: [-0.75, 0.9], vizinho: [0.55, 1.3], vizinha: [1.7, 0.85], rapaz: [-1.95, 1.45], diplomata: [0.15, -3.9] };
const MURO = -3.0, ARV = [-2.4, -6.2];

function caixa(scene, w, h, d, mat, x, y, z) { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat); m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; scene.add(m); return m; }
function janelasTex() {
  const cv = tela(512, 512), c = cv.getContext('2d');
  c.fillStyle = '#e8dcc0'; c.fillRect(0, 0, 512, 512);
  for (let j = 0; j < 2; j++) for (let i = 0; i < 3; i++) { const x = 40 + i * 160, y = 60 + j * 240;
    c.fillStyle = '#f6efe0'; c.fillRect(x - 12, y - 12, 116, 186); c.fillStyle = '#2a3a4a'; c.fillRect(x, y, 92, 160);
    c.fillStyle = 'rgba(200,220,240,0.35)'; c.fillRect(x + 6, y + 6, 36, 70); c.strokeStyle = '#f6efe0'; c.lineWidth = 8; c.beginPath(); c.moveTo(x + 46, y); c.lineTo(x + 46, y + 160); c.moveTo(x, y + 80); c.lineTo(x + 92, y + 80); c.stroke(); }
  c.fillStyle = '#c9b48e'; c.fillRect(0, 250, 512, 14);
  return textura(cv);
}

let B = null;
function montar() {
  if (B) return B;
  const scene = new THREE.Scene(); scene.fog = new THREE.FogExp2('#d9dfe2', 0.012);
  const L = luzes(scene, { alvo: [0, 0, -1.5], area: 10 });
  const reboco = T.material(T.repetir(T.rebocoClaro(7, '#c9bfa8'), 3, 0.8));
  const terra = V.material(V.repetir(V.terra(6, '#a07c50'), 30, 30), { roughness: 1 });
  const pedra = T.material(T.repetir(T.paralelepipedo(3), 3, 3), { roughness: 0.9 });
  const ferro = new THREE.MeshStandardMaterial({ color: '#1c1e22', roughness: 0.45, metalness: 0.8 });
  const ouro = new THREE.MeshStandardMaterial({ color: '#c9a23a', roughness: 0.35, metalness: 0.8 });
  const chao = new THREE.Mesh(new THREE.PlaneGeometry(120, 120), terra); chao.rotation.x = -Math.PI / 2; chao.receiveShadow = true; scene.add(chao);
  const patio = new THREE.Mesh(new THREE.PlaneGeometry(14, 10), pedra); patio.rotation.x = -Math.PI / 2; patio.position.set(0, 0.005, -8.1); patio.receiveShadow = true; scene.add(patio);
  /* muro com portão: dois trechos, pilares, telhadinho de telha */
  const telha = V.material(V.repetir(V.telha(8), 4, 0.15));
  for (const s of [-1, 1]) { caixa(scene, 8, 2.6, 0.35, reboco, s * 5.3, 1.3, MURO); const t = caixa(scene, 8.2, 0.12, 0.6, telha, s * 5.3, 2.66, MURO); }
  for (const s of [-1, 1]) { caixa(scene, 0.6, 3.0, 0.6, reboco, s * 1.6, 1.5, MURO); caixa(scene, 0.72, 0.16, 0.72, telha, s * 1.6, 3.06, MURO); }
  /* portão de ferro: barras com ponta dourada, travessas */
  const portao = new THREE.Group(); portao.position.set(0, 0, MURO); scene.add(portao);
  for (let x = -1.22; x <= 1.23; x += 0.122) { const b = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 2.3, 6), ferro); b.position.set(x, 1.15, 0); b.castShadow = true; portao.add(b);
    const p = new THREE.Mesh(new THREE.ConeGeometry(0.03, 0.1, 6), ouro); p.position.set(x, 2.35, 0); portao.add(p); }
  for (const y of [0.2, 1.1, 2.0]) { const t = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.05, 0.04), ferro); t.position.y = y; t.castShadow = true; portao.add(t); }
  /* lampiões nos pilares (luz forte, com halo) */
  const lamp = [];
  for (const s of [-1, 1]) { const g = new THREE.Group(); g.position.set(s * 1.6, 3.42, MURO); scene.add(g);
    const v = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.1, 0.36, 6), new THREE.MeshStandardMaterial({ color: '#fff3c8', emissive: new THREE.Color('#ffd27a'), emissiveIntensity: 3, roughness: 0.3 })); g.add(v);
    const tp = new THREE.Mesh(new THREE.ConeGeometry(0.2, 0.16, 6), ferro); tp.position.y = 0.26; g.add(tp);
    const pl = new THREE.PointLight('#ffcf7a', 4, 8, 1.6); pl.position.set(0, -0.05, 0.25); g.add(pl); lamp.push({ v, pl }); }
  /* placa no pilar direito */
  const placa = new THREE.Mesh(new THREE.PlaneGeometry(1.0, 0.25), new THREE.MeshStandardMaterial({ map: textura(placaEmbaixada()), roughness: 0.5 })); placa.position.set(1.6, 2.2, MURO + 0.305); scene.add(placa);
  const placa2 = placa.clone(); placa2.scale.setScalar(1.25); placa2.position.set(3.7, 1.8, MURO + 0.18); scene.add(placa2);
  /* prédio lá dentro */
  const jt = janelasTex(); jt.wrapS = jt.wrapT = THREE.RepeatWrapping; jt.repeat.set(2.5, 1);
  const fach = new THREE.MeshStandardMaterial({ map: jt, roughness: 0.8 });
  caixa(scene, 14, 7, 0.4, fach, 0, 3.5, -13);
  caixa(scene, 14.4, 0.4, 1.2, new THREE.MeshStandardMaterial({ color: '#9a8a70', roughness: 0.8 }), 0, 7.1, -12.8);
  /* mastro e bandeira branca e vermelha */
  const mastro = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.05, 7, 8), new THREE.MeshStandardMaterial({ color: '#d8d8d8', metalness: 0.7, roughness: 0.3 })); mastro.position.set(2.6, 3.5, -7.5); mastro.castShadow = true; scene.add(mastro);
  const cvB = tela(256, 160), cb = cvB.getContext('2d'); cb.fillStyle = '#ffffff'; cb.fillRect(0, 0, 256, 80); cb.fillStyle = '#dc143c'; cb.fillRect(0, 80, 256, 80);
  const geoB = new THREE.PlaneGeometry(1.6, 1.0, 16, 4); geoB.translate(0.8, 0, 0); const base = geoB.attributes.position.array.slice();
  const bandeira = new THREE.Mesh(geoB, new THREE.MeshStandardMaterial({ map: textura(cvB), side: THREE.DoubleSide, roughness: 0.8 })); bandeira.position.set(2.64, 6.4, -7.5); bandeira.castShadow = true; scene.add(bandeira);
  /* árvore lá dentro (os pardais se escondem nela) */
  const casca = T.material(T.repetir(T.madeira(29, [70, 50, 34]), 1, 3), { roughness: 0.95 });
  const tr = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.25, 3.4, 10), casca); tr.position.set(ARV[0], 1.7, ARV[1]); tr.castShadow = true; scene.add(tr);
  const folha = new THREE.MeshStandardMaterial({ color: '#4a7430', roughness: 0.85, flatShading: true }), r = T.rng(19);
  for (let i = 0; i < 12; i++) { const m = new THREE.Mesh(new THREE.IcosahedronGeometry(0.7 + r() * 0.5, 1), folha); m.position.set(ARV[0] + (r() - 0.5) * 2.4, 3.8 + r() * 1.4, ARV[1] + (r() - 0.5) * 1.6); m.castShadow = true; scene.add(m); }
  /* rua lá fora: muros e árvores do outro lado (atrás da câmera em S15) */
  for (const s of [-1, 1]) caixa(scene, 10, 2.4, 0.3, V.material(V.repetir(V.adobe(9, [160, 116, 76]), 4, 1)), s * 6, 1.2, 9);
  for (let i = 0; i < 6; i++) { const c = new THREE.Mesh(new THREE.ConeGeometry(1.1, 4, 8), folha); c.position.set(-9 + i * 3.6, 2, 11); scene.add(c); }
  const atores = {
    voce: ator(scene, VOCE, P.voce, { altura: 1.7, res: 1.2, rumo: Math.PI }),
    vizinho: ator(scene, VIZINHO, P.vizinho, { altura: 1.66, res: 1.1, rumo: Math.PI }),
    vizinha: ator(scene, VIZINHA, P.vizinha, { altura: 1.6, res: 1.1, rumo: Math.PI }),
    rapaz: ator(scene, RAPAZ, P.rapaz, { altura: 1.72, res: 1.1, rumo: Math.PI }),
    diplomata: ator(scene, DIPLOMATA, P.diplomata, { altura: 1.78, res: 1.3, rumo: 0 }),
  };
  const aves = bando(scene, 8);
  B = { scene, L, lamp, bandeira, base, atores, aves, visual: { bloom: { forca: 0.6, raio: 0.5, limiar: 0.95 }, vinheta: 0.45 },
    atualizar(cam, t) { for (const a of Object.values(atores)) a.atualizar(cam); aves.atualizar(cam);
      const p = bandeira.geometry.attributes.position; for (let i = 0; i < p.count; i++) { const x = base[i * 3]; p.setZ(i, Math.sin(x * 3 - t * 6) * 0.12 * x); p.setY(i, base[i * 3 + 1] - 0.05 * x * x); } p.needsUpdate = true; bandeira.geometry.computeVertexNormals(); } };
  return B;
}

function estado(b, modo = 'dia') {
  clima(b.L, b.scene, modo); b.aves.esconder();
  const k = modo === 'noite' ? 1.6 : 1; b.lamp.forEach(l => { l.v.material.emissiveIntensity = 3 * k; l.pl.intensity = 4 * k * k; });
  const A = b.atores; A.voce.pose(POSE.solto()); A.vizinho.pose(POSE.solto()); A.vizinha.pose(POSE.solto()); A.rapaz.pose(POSE.solto()); A.diplomata.pose(POSE.solto());
}
function mutirao(b, t) { const A = b.atores; A.voce.pose(POSE.panela((t * 2.4) % 1)); A.vizinho.pose(POSE.tambor((t * 2.0) % 1)); A.vizinha.pose(POSE.panela((t * 2.2 + 0.4) % 1)); A.rapaz.pose(POSE.panela((t * 2.6 + 0.7) % 1)); }

const pe = (nome, ini, fim, cam, animar, op) => plano(nome, ini, fim, montar, cam, animar, op);
export const embaixadaPlanos = [
  /* S13 "Uns pardais fogem para a embaixada da Polônia": o muro, o portão, a placa e a bandeira; pardais entram na árvore */
  pe('S13', 24.35, 26.65, { pos: [0.6, 2.0, 7.4], alvo: [0.1, 2.0, -4], mm: 28, molde: 13, zoom: 7 }, (b, t, tl) => { estado(b);
    for (let i = 0; i < 6; i++) { const u = clamp((tl - i * 0.18) / 1.5), x = -6 + (ARV[0] + 6) * u, y = 3.2 + 2.4 * Math.sin(u * Math.PI * 0.8) + i * 0.15, z = 1 + (ARV[1] - 1) * u;
      if (u < 1) b.aves.por(i, [x + (i % 3) * 0.4, y, z - (i % 2)], { fase: tl * 9 + i, dir: [1, 0, -1] }); } }),
  /* S14 "que não deixa ninguém entrar": o diplomata atrás do portão diz não, por cima do seu ombro */
  pe('S14', 26.65, 28.05, { pos: [-1.15, 1.6, 2.45], alvo: [0.15, 1.35, -3.9], mm: 40, molde: 14 }, (b, t) => { estado(b); b.atores.diplomata.pose(POSE.nao((t * 1.5) % 1)); }),
  /* S15 "Então vocês batem panela no portão": visto de dentro, as costas do diplomata e o mutirão lá fora */
  pe('S15', 28.05, 29.9, { pos: [0.75, 1.55, -6.6], alvo: [-0.2, 1.15, 1.0], mm: 30, molde: 15 }, (b, t) => { estado(b); mutirao(b, t); }),
  /* S16 "por dois dias": o diplomata tapa os ouvidos; o céu vira noite e dia duas vezes */
  pe('S16', 29.9, 31.15, { pos: [0.35, 1.5, -1.3], alvo: [0.15, 1.38, -3.9], mm: 35, molde: 16 }, (b, t, tl) => {
    const ciclo = Math.cos(clamp(tl / 1.2) * Math.PI * 4); estado(b, ciclo > 0 ? 'dia' : 'noite'); mutirao(b, t);
    b.L.sol.intensity *= clamp(ciclo * 2 + 0.2, 0.15, 1); b.scene.userData.exposicao = ciclo > 0 ? 1.0 : 1.35;
    b.atores.diplomata.pose(POSE.orelhas()); }),
];

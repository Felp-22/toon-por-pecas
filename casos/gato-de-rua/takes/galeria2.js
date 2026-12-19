/* Galeria das peças v2: t escolhe a vista. 0 frente close · 1 três quartos · 2 lado · 3 em pé · 4 Seu Zé · 5 cena aberta · 6 piscada · 7 boca aberta + mastigando */
import { THREE, aplicarEstilo } from '../../../nucleo/core.js';
import { criarPalco } from '../../../nucleo/palco.js';
import { carregarFonte } from '../../../nucleo/legenda.js';
import * as P from '../pecas2.js';
import { TOON2, FONTE } from '../estilo.js';
await carregarFonte(FONTE.nome, FONTE.url, FONTE.peso);
aplicarEstilo(TOON2);
const { camera, quadro, renderer } = criarPalco({ fov: 30 });
const scene = new THREE.Scene();
scene.add(new THREE.HemisphereLight('#fff4e6', '#8a7a66', 1.6));
const sol = new THREE.DirectionalLight('#ffe2b8', 2.4); sol.position.set(2.5, 3.5, 3); sol.castShadow = true; sol.shadow.mapSize.set(2048, 2048);
Object.assign(sol.shadow.camera, { left: -2, right: 2, top: 2, bottom: -2, near: 0.5, far: 20 }); sol.shadow.bias = -0.0003; sol.shadow.normalBias = 0.01; scene.add(sol);
const recorte = new THREE.DirectionalLight('#cfe0ff', 1.2); recorte.position.set(-2, 2, -3); scene.add(recorte);
P.padaria(scene);
const g = P.gato(); g.position.set(-0.3, 0, 0); scene.add(g);
const z = P.seuZe(); z.position.set(0.7, 0, -0.9); z.rotation.y = -0.4; scene.add(z);
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const vistas = [
  { c: [-0.27, 0.3, 0.62], l: [-0.3, 0.29, 0], f: 30, p: { malandro: 0.5 } },
  { c: [0.15, 0.3, 0.8], l: [-0.3, 0.2, 0], f: 30, p: { malandro: 0.3, cab: [0.3, 0, 0], olhar: [0.3, 0] } },
  { c: [0.6, 0.2, 0.05], l: [-0.3, 0.18, 0], f: 30, p: { cab: [0, 0, 0] } },
  { c: [0.5, 0.35, 0.9], l: [-0.3, 0.18, 0], f: 30, p: { sentar: 0, rabo: 1 } },
  { c: [0.2, 1.3, 1.6], l: [0.7, 1.2, -0.9], f: 34, p: {}, z: { boca: 0.8, sobr: -1, maoD: V(-0.2, 0.55, 0.4), vassoura: [1.2, 0, 0], maoE: V(0.35, 0.3, 0.25), fatia: true } },
  { c: [0.4, 1.2, 3.6], l: [0.4, 1.0, -1], f: 42, p: {} },
  { c: [-0.27, 0.3, 0.62], l: [-0.3, 0.29, 0], f: 30, p: { palp: [1, 1], malandro: 0.5 } },
  { c: [-0.22, 0.29, 0.55], l: [-0.3, 0.28, 0], f: 30, p: { boca: 0.9, malandro: 0.2, orelhas: [0.8, 0.2], pupila: 0.9 } },
];
window.DBG = { THREE, g, z, camera, scene };
window.frame = (t) => {
  const v = vistas[Math.round(t)] || vistas[0];
  g.userData.pose(v.p, 1.3); z.userData.pose(v.z || {}, 1.3);
  camera.position.set(...v.c); camera.lookAt(...v.l); camera.fov = v.f; camera.updateProjectionMatrix();
  return quadro(scene);
};
window.READY = true;

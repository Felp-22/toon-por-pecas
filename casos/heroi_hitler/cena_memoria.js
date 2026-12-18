/* P22: memorial. Sala escura de pedra com muitas velas acesas; a câmera avança devagar entre elas.
   Sem personagens, sem caricatura, sem texto além da legenda (branca). */
import * as THREE from 'three';
import * as T from './texturas.js';
import { plano } from './luz.js';
import { emissor } from './objetos.js';

let M = null;
function montar() {
  if (M) return M;
  const scene = new THREE.Scene(); scene.background = new THREE.Color('#030303'); scene.fog = new THREE.FogExp2('#050404', 0.09);
  const pedra = T.material(T.repetir(T.pedras(4, 14), 6, 2), { roughness: 0.85 });
  const chao = new THREE.Mesh(new THREE.PlaneGeometry(12, 20), T.material(T.repetir(T.pedras(5, 10), 6, 10), { roughness: 0.6 })); chao.rotation.x = -Math.PI / 2; chao.position.set(0, 0, -4); chao.receiveShadow = true; scene.add(chao);
  const parede = new THREE.Mesh(new THREE.PlaneGeometry(12, 6), pedra); parede.position.set(0, 3, -10); scene.add(parede);
  /* degraus de pedra em arquibancada, cobertos de velas */
  const r = T.rng(66), velas = [], cera = new THREE.MeshStandardMaterial({ color: '#efe6d2', roughness: 0.6 });
  for (let d = 0; d < 6; d++) {
    const deg = new THREE.Mesh(new THREE.BoxGeometry(10, 0.35, 1.0), new THREE.MeshStandardMaterial({ color: '#2a2622', roughness: 0.8 })); deg.position.set(0, 0.175 + d * 0.35, -4 - d * 1.0); deg.receiveShadow = true; scene.add(deg);
    for (let k = 0; k < 34; k++) { const x = -4.6 + k * 0.28 + (r() - 0.5) * 0.12, z = -3.7 - d * 1.0 + (r() - 0.5) * 0.4, h = 0.08 + r() * 0.12;
      velas.push({ x, y: 0.35 + d * 0.35, z, h, f: r() * 10 }); }
  }
  /* velas no chão, à frente, por onde a câmera passa */
  for (let k = 0; k < 60; k++) { const x = (r() < 0.5 ? -1 : 1) * (0.5 + r() * 2.6), z = 2 - r() * 5.2; velas.push({ x, y: 0, z, h: 0.08 + r() * 0.14, f: r() * 10 }); }
  const N = velas.length;
  const corpo = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.03, 0.03, 1, 12), cera, N);
  const chama = new THREE.InstancedMesh(new THREE.SphereGeometry(0.018, 8, 6), emissor('#ffb84a', 10), N);
  const m4 = new THREE.Matrix4();
  velas.forEach((v, i) => { m4.compose(new THREE.Vector3(v.x, v.y + v.h / 2, v.z), new THREE.Quaternion(), new THREE.Vector3(1, v.h, 1)); corpo.setMatrixAt(i, m4); });
  scene.add(corpo, chama);
  /* luzes: algumas pontuais quentes que tremem, representando os grupos de velas */
  const luzes = []; for (let i = 0; i < 8; i++) { const p = new THREE.PointLight('#ff9e40', 3, 5, 1.8); p.position.set(-4 + i * 1.15, 0.6 + (i % 3) * 0.6, -3.5 - (i % 3) * 1.6); scene.add(p); luzes.push(p); }
  const frente = []; for (let i = 0; i < 4; i++) { const p = new THREE.PointLight('#ff9e40', 2.5, 4, 1.8); p.position.set((i % 2 ? 1 : -1) * 1.6, 0.4, 1.4 - i * 1.3); scene.add(p); frente.push(p); }
  scene.add(new THREE.HemisphereLight('#2a2420', '#060404', 0.35));
  M = { scene, velas, chama, luzes: [...luzes, ...frente], visual: { exposicao: 1.1, bloom: { forca: 0.9, raio: 0.6, limiar: 0.85 }, vinheta: 0.55 } };
  return M;
}
const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), v3 = new THREE.Vector3(), s3 = new THREE.Vector3();
export const planos = [plano(22, montar, { pos: [0, 1.0, 4.2], alvo: [0, 0.9, -6], mm: 30 }, (M, t) => {
  M.velas.forEach((v, i) => { const k = 1 + 0.25 * Math.sin(t * 13 + v.f) + 0.1 * Math.sin(t * 29 + v.f * 3); v3.set(v.x + 0.004 * Math.sin(t * 7 + v.f), v.y + v.h + 0.02, v.z); s3.set(1, 1.6 * k, 1); m4.compose(v3, q, s3); M.chama.setMatrixAt(i, m4); });
  M.chama.instanceMatrix.needsUpdate = true;
  M.luzes.forEach((l, i) => l.intensity = 3 * (1 + 0.15 * Math.sin(t * 11 + i * 2)));
})];

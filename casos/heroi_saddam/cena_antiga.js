/* P26-P27 — Babilônia antiga (frase 22): campo de tijolos secando ao sol; um pedreiro risca o próprio nome ao lado do carimbo do rei.
   Um cenário só, montado uma vez: o tijolo do rei no chão, o pedreiro em pé atrás dele. P27 é o close da mão riscando. */
import * as THREE from 'three';
import * as T from './texturas.js';
import * as B from './tijolos.js';
import { recorte, desenharPessoa } from './recortes.js';
import { plano, suave, frase } from './luz.js';
import * as E from './elenco.js';

const TINTA = '#2a1b14';
const PEDREIRO = { seed: 611, pele: E.ANTIGO.pele, cabelo: 'cachos', corCabelo: '#1a1410', roupa: 'tunica', corRoupa: '#d9c8a2', barba: true, corBarba: '#1a1410', humor: 'neutra', iris: '#2a1a10' };

let A = null;
function montarAntiga() {
  if (A) return A;
  const scene = new THREE.Scene();
  scene.fog = new THREE.Fog('#e2c08a', 12, 90);
  const ceu = new THREE.Mesh(new THREE.SphereGeometry(200, 32, 16), new THREE.MeshBasicMaterial({ map: B.ceu('manha'), side: THREE.BackSide, fog: false, color: '#ffe0b0' })); scene.add(ceu);
  const hz = new THREE.Mesh(new THREE.PlaneGeometry(200, 50), new THREE.MeshBasicMaterial({ map: B.horizonte(), transparent: true, alphaTest: 0.05, color: '#b89a70' })); hz.position.set(0, 12, -80); scene.add(hz);
  const chao = new THREE.Mesh(new THREE.PlaneGeometry(120, 120), T.material(T.repetir(B.areia(433), 60, 60))); chao.rotation.x = -Math.PI / 2; chao.receiveShadow = true; scene.add(chao);
  /* fileiras de tijolos crus secando (tons de barro variados) */
  const r = T.rng(612), n = 420, geo = new THREE.BoxGeometry(0.33, 0.08, 0.33);
  const inst = new THREE.InstancedMesh(geo, T.material(T.repetir(B.tijolosAntigos(613), 0.25, 0.25)), n); inst.castShadow = inst.receiveShadow = true;
  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), cor = new THREE.Color(); let k = 0;
  for (let fil = 0; fil < 21 && k < n; fil++) for (let col = -10; col <= 9 && k < n; col++) {
    const x = col * 0.42 + (r() - 0.5) * 0.04, z = -0.55 - fil * 0.5 + (r() - 0.5) * 0.04;
    if (Math.abs(x) < 0.5 && z > -0.9) continue;
    q.setFromAxisAngle(new THREE.Vector3(0, 1, 0), (r() - 0.5) * 0.08); m4.compose(new THREE.Vector3(x, 0.04, z), q, new THREE.Vector3(1, 1, 1)); inst.setMatrixAt(k, m4);
    cor.setHSL(0.07 + r() * 0.02, 0.35 + r() * 0.15, 0.62 + r() * 0.18); inst.setColorAt(k, cor); k++;
  }
  inst.count = k; scene.add(inst);
  /* o tijolo do rei, com a face desenhada (o risco anda no P27) */
  const cv = document.createElement('canvas'); cv.width = 1024; cv.height = 512; const cx = cv.getContext('2d');
  B.desenharTijoloAntigo(cx, 1024, 512, 0, { fresco: true });
  const tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.SRGBColorSpace; tx.anisotropy = 8;
  const lado = new THREE.MeshStandardMaterial({ color: '#a87a4c', roughness: 0.95 });
  const tijolo = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.09, 0.25), [lado, lado, new THREE.MeshStandardMaterial({ map: tx, roughness: 0.9 }), lado, lado, lado]);
  tijolo.position.set(0, 0.045, 0); tijolo.castShadow = tijolo.receiveShadow = true; scene.add(tijolo);
  /* o pedreiro antigo, em pé atrás, com o graveto na mão */
  const ped = recorte({ desenho: (c, an = {}) => { desenharPessoa(c, PEDREIRO, an); c.save(); c.lineCap = 'round'; c.strokeStyle = TINTA; c.lineWidth = 12; c.beginPath(); c.moveTo(352, 470); c.lineTo(400, 640); c.stroke(); c.strokeStyle = '#c9a46a'; c.lineWidth = 6; c.stroke(); c.restore(); } }, { altura: 1.72, res: 1.1, largura: 600 });
  ped.redesenhar({ braco: E.pose(null, [345, 470]), frente: true, olhar: 0 }); ped.mesh.position.set(0.55, 0, -0.75); scene.add(ped.mesh);
  /* mão com graveto (close do P27): punho desenhado de frente para a câmera; a ponta do graveto toca a face */
  const cvm = document.createElement('canvas'); cvm.width = 512; cvm.height = 1024; const cm = cvm.getContext('2d');
  cm.lineCap = 'round'; cm.strokeStyle = TINTA; cm.lineWidth = 22; cm.beginPath(); cm.moveTo(256, 1010); cm.lineTo(256, 300); cm.stroke(); cm.strokeStyle = '#c9a46a'; cm.lineWidth = 12; cm.stroke();
  cm.fillStyle = E.ANTIGO.pele; cm.strokeStyle = TINTA; cm.lineWidth = 8;
  cm.beginPath(); cm.roundRect(110, 320, 290, 230, 70); cm.fill(); cm.stroke();
  for (let i = 0; i < 4; i++) { cm.beginPath(); cm.ellipse(150 + i * 68, 545, 38, 30, 0, 0, Math.PI * 2); cm.fill(); cm.stroke(); }
  cm.beginPath(); cm.ellipse(390, 430, 46, 70, 0.4, 0, Math.PI * 2); cm.fill(); cm.stroke();
  cm.fillStyle = '#d9c8a2'; cm.beginPath(); cm.rect(100, 0, 320, 330); cm.fill(); cm.strokeRect(100, -10, 320, 340);
  const tm = new THREE.CanvasTexture(cvm); tm.colorSpace = THREE.SRGBColorSpace;
  const mgeo = new THREE.PlaneGeometry(0.16, 0.32); mgeo.translate(0, 0.16, 0); /* ponta do graveto na origem */
  const mao = new THREE.Mesh(mgeo, new THREE.MeshStandardMaterial({ map: tm, alphaTest: 0.5, side: THREE.DoubleSide, roughness: 0.9 })); mao.castShadow = true; mao.visible = false; scene.add(mao);
  mao.customDepthMaterial = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map: tm, alphaTest: 0.5 });
  /* sol baixo e quente + céu */
  const sol = new THREE.DirectionalLight('#ffd49a', 3.0); sol.position.set(-6, 5, 5); sol.castShadow = true; sol.shadow.mapSize.set(2048, 2048);
  Object.assign(sol.shadow.camera, { left: -4, right: 4, top: 4, bottom: -4, near: 0.5, far: 30 }); sol.shadow.bias = -0.0004; sol.shadow.normalBias = 0.01; scene.add(sol);
  scene.add(new THREE.HemisphereLight('#f4d8b0', '#8a6038', 1.2));
  const rosto = new THREE.DirectionalLight('#ffe8d0', 0.7); rosto.position.set(1, 2, 6); scene.add(rosto);
  A = { scene, tijolo, cx, tx, mao, ped, risco: -1, visual: { bloom: { forca: 0.45, raio: 0.5, limiar: 1.0 }, vinheta: 0.5 } };
  return A;
}

/* o risco começa com a palavra "riscou" e termina antes do fim da frase 22 */
const R0 = 54.75, R1 = 56.5;
function riscar(A, t) {
  const v = Math.round(suave((t - R0) / (R1 - R0)) * 120) / 120;
  if (v !== A.risco) { A.risco = v; B.desenharTijoloAntigo(A.cx, 1024, 512, v, { fresco: true }); A.tx.needsUpdate = true; }
  return v;
}
const F22 = frase(22);
export const antigaPlanos = [
  /* P26: o campo de tijolos; o pedreiro em pé atrás do tijolo do rei */
  plano(52.85, 54.6, () => montarAntiga(), { pos: [1.1, 0.95, 1.9], alvo: [0.15, 0.55, -0.3], mm: 30, zoom: 7, pan: [-40, 0] }, (A, t) => { riscar(A, t); A.mao.visible = false; A.ped.mesh.visible = true; }),
  /* P27: close de cima, a mão risca o nome ao lado do carimbo */
  plano(54.6, F22.fim + 0.1, () => montarAntiga(), { pos: [0.06, 0.88, 0.62], alvo: [0.06, 0.05, 0.0], mm: 35, zoom: 6 }, (A, t, tl, cam) => {
    const v = riscar(A, t); A.ped.mesh.visible = false; A.mao.visible = true;
    const [u, w] = B.pontaRisco(Math.max(0.0001, v >= 1 ? 0.9999 : v));
    A.mao.position.set(-0.25 + u * 0.5, 0.091, -0.125 + w * 0.25);
    const p = new THREE.Vector3().copy(cam.position); p.y = A.mao.position.y; A.mao.lookAt(p); A.mao.rotateX(-0.35); A.mao.rotateZ(-0.25);
    if (v >= 1) A.mao.position.y += suave((t - R1) / 0.4) * 0.05; /* levanta o graveto no fim */
  }),
];

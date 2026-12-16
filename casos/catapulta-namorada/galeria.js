/* Galeria dos personagens do caso (papel Elementos): poses e ângulos para conferir antes dos takes. */
import { THREE, aplicarEstilo } from '../../nucleo/core.js';
import { criarPalco } from '../../nucleo/palco.js';
import * as A from './pecas.js';
import { TOON } from './estilo.js';
aplicarEstilo(TOON);
const { camera, quadro } = criarPalco({ fov: 30 });
const scene = new THREE.Scene(); scene.background = new THREE.Color('#9cc8ee');
scene.add(new THREE.HemisphereLight('#eaf4ff', '#6b7a45', 1.45)); const sol = new THREE.DirectionalLight('#fff3df', 2.3); sol.position.set(4, 8, 6); scene.add(sol);
const c = A.caio(), b = A.bia(); c.position.x = -0.45; b.position.x = 0.45; scene.add(c, b);
const POSES = [A.POSE_EM_PE, { ...A.POSE_EM_PE, la: [-0.15, 0.72, 1.9, 1.5], ra: [-0.15, 0.72, 1.9, 1.5], sob: -1 }, A.POSE_SENTADO, { ...A.POSE_EM_PE, ra: [0.25, 2.5, 0.6], boca: 'sorriso' }];
window.frame = (t) => { const i = Math.floor(t) % 4, ang = (Math.floor(t / 4)) * Math.PI / 2; c.userData.pose(POSES[i]); b.userData.pose(POSES[i]);
  camera.position.set(Math.sin(ang) * 4.2, 1.0, Math.cos(ang) * 4.2); camera.lookAt(0, 0.65, 0); return quadro(scene); };
window.READY = true;

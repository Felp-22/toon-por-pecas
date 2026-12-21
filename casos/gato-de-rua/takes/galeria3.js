/* Galeria v3: aprova parado antes de animar. t = número da ficha. */
import { criarPalco3 } from '../v3/luz.js'; import { THREE } from '../v3/escultor.js'; import { Gato, CARAS, SENTADO, EM_PE } from '../v3/gato3.js';
const P = criarPalco3(), scene = new THREE.Scene(), L = P.luzes(scene); scene.background = new THREE.Color('#1fa9a3');
const chao = new THREE.Mesh(new THREE.PlaneGeometry(20, 20), new THREE.MeshStandardMaterial({ color: '#7d6f9c', roughness: 1 })); chao.rotation.x = -Math.PI / 2; chao.receiveShadow = true; scene.add(chao);
const gato = new Gato(); scene.add(gato);
const AMB = { sol: { dir: [.9, 1.1, 1.1], cor: '#ffdfb0', int: 2.6, disco: .07 }, ceu: { alto: '#bfe0ff', baixo: '#ffe9d0', int: 1.9 }, chao: '#c9b6d6', amb: .75, recorte: { dir: [-1, .8, -1.2], cor: '#bfe8ff', int: 1.6 }, foco: [0, .3, 0], raio: .8, exp: 1 };
const nomes = Object.keys(CARAS);
window.frame = (t) => { const i = Math.floor(t); let cara = CARAS.serio, corpo = SENTADO, yaw = 0, cam = [[0, .5, 1.25], [0, .44, .08], 24];
  if (i < 8) cara = CARAS[nomes[i]]; else if (i === 8) cam = [[0, .5, 2.6], [0, .32, 0], 20]; else if (i === 9) { cam = [[0, .5, 2.6], [0, .32, 0], 20]; yaw = -.9; } else if (i === 10) { cam = [[0, .5, 2.6], [0, .32, 0], 20]; yaw = -2.6; } else if (i === 11) { corpo = EM_PE; yaw = -1.25; cam = [[0, .5, 2.8], [0, .3, 0], 21]; } else if (i === 12) { corpo = EM_PE; yaw = -.5; cam = [[0, .5, 2.8], [0, .3, 0], 21]; }
  gato.rotation.y = yaw; gato.pose({ corpo, rosto: cara.rosto, olhos: cara.olhos, giro: [0, 0, 0], t: 0 }); P.camera.position.set(...cam[0]); P.camera.lookAt(...cam[1]); P.camera.fov = cam[2]; P.camera.updateProjectionMatrix(); return P.quadro(scene, L, AMB); };
window.READY = true;

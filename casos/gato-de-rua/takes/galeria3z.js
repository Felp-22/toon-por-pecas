import { criarPalco3 } from '../v3/luz.js'; import { THREE } from '../v3/escultor.js'; import { Ze, CARAS_ZE, PARADO } from '../v3/ze3.js';
const P = criarPalco3(), scene = new THREE.Scene(), L = P.luzes(scene); scene.background = new THREE.Color('#f2b632');
const chao = new THREE.Mesh(new THREE.PlaneGeometry(20, 20), new THREE.MeshStandardMaterial({ color: '#7d6f9c', roughness: 1 })); chao.rotation.x = -Math.PI / 2; chao.receiveShadow = true; scene.add(chao);
const ze = new Ze(); scene.add(ze);
const AMB = { sol: { dir: [.9, 1.1, 1.1], cor: '#ffdfb0', int: 2.4, disco: .07 }, ceu: { alto: '#bfe0ff', baixo: '#ffe9d0', int: 1.8 }, chao: '#c9b6d6', amb: .75, recorte: { dir: [-1, .8, -1.2], cor: '#bfe8ff', int: 1.4 }, foco: [0, .8, 0], raio: 1.3, exp: 1 };
const nomes = Object.keys(CARAS_ZE);
window.frame = (t) => { const i = Math.floor(t); let c = CARAS_ZE.neutro, corpo = PARADO, yaw = 0, cam = [[0, 1.42, 1.6], [0, 1.42, .05], 20], vass = null, giro = [0, 0, 0];
  if (i < 6) c = CARAS_ZE[nomes[i]]; else if (i === 6) cam = [[0, .9, 4.4], [0, .84, 0], 25]; else if (i === 7) { cam = [[0, .9, 4.4], [0, .84, 0], 25]; yaw = -.8; }
  else if (i === 8) { c = CARAS_ZE.grito; cam = [[0, .5, 3.4], [0, 1.0, 0], 30]; vass = [1.3, 0, .3]; corpo = { ...PARADO, maoD: { pos: [-.42, 1.45, .2], rot: [-.3, 0, -.2], curl: 1 }, maoE: { pos: [.42, .82, .12], rot: [2.4, 0, .5], curl: 1 }, incl: .1, infla: .8 }; }
  else if (i === 9) { c = CARAS_ZE.sonso; cam = [[0, .9, 3.8], [0, .95, 0], 26]; corpo = { ...PARADO, maoD: { pos: [-.30, .88, .38], rot: [2.3, 0, -.1], curl: .1, pin: 1 } }; giro = [.4, -.1, .1]; }
  else if (i === 10) { cam = [[.12, 1.2, .9], [0, 1.2, .3], 16]; corpo = { ...PARADO, maoE: { pos: [.05, 1.13, .36], rot: [0, 0, 0], curl: 0 }, maoD: { pos: [-.07, 1.13, .36], rot: [0, 0, 0], curl: .2, pin: 1 } }; } else if (i === 11) { cam = [[0, .15, 1.2], [0, .2, 0], 24]; }
  ze.rotation.y = yaw; ze.pose({ corpo, rosto: c.rosto, olhos: c.olhos, giro, vassoura: vass }); P.camera.position.set(...cam[0]); P.camera.lookAt(...cam[1]); P.camera.fov = cam[2]; P.camera.updateProjectionMatrix(); return P.quadro(scene, L, AMB); };
window.READY = true;

/* Galeria de personagens (I-galeria): todos lado a lado, de frente e de 3/4, para conferir proporção e figurino. */
import { THREE, aplicarEstilo, box } from '../../nucleo/core.js';
import { criarPalco } from '../../nucleo/palco.js';
import { TOON } from './estilo.js';
import { boneco, FIGURINO } from './pecas.js';
aplicarEstilo(TOON);
const { camera, quadro, W, H } = criarPalco({ fov: 30 });
const scene = new THREE.Scene(); scene.background = new THREE.Color('#3a3f4a');
scene.add(new THREE.HemisphereLight('#ffffff', '#555', 1.6)); const sol = new THREE.DirectionalLight('#fff', 2.2); sol.position.set(3, 6, 6); scene.add(sol);
box(12, 0.1, 6, '#6a6f7a', { parent: scene, pos: [0, -0.05, 0], r: 0 });
const nomes = ['voce', 'vizinho', 'vizinha', 'idosa', 'stalin'];
const bs = nomes.map((n, i) => { const b = boneco(FIGURINO[n]); b.g.position.set(-1.6 + i * 0.8, 0, 0); scene.add(b.g); return b; });
const cl = boneco(FIGURINO.voce); cl.g.position.set(-0.4, 0, 1.6); scene.add(cl.g);
camera.position.set(0, 1.5, 9.5); camera.lookAt(0, 1.0, 0);
window.frame = (t) => {
  bs.forEach((b, i) => { b.g.rotation.y = t > 0.5 ? 0.6 : 0; });
  /* aplauso: mãos se encontram na frente do peito */
  const f = (Math.sin(t * 20) + 1) / 2;
  cl.pose({ bE: [-0.85, 0, -0.45 + f * 0.25], bD: [-0.85, 0, 0.45 - f * 0.25], cE: 1.2, cD: 1.2, mE: [0, 0, -0.6], mD: [0, 0, 0.6] });
  bs[1].boca(0.7, 0.8); bs[0].olhar(0.6, 0);
  return quadro(scene);
};
window.READY = true;

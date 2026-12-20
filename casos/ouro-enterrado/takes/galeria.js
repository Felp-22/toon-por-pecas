/* Galeria das peças do caso (quadros de conferência). t = número da vista. */
import { THREE } from '../../../nucleo/core.js';
import { criarPalco } from '../../../nucleo/palco.js';
import { estilo, montarMundo, luzes, pessoa, bode, toupeira, poteDeOuro, pa, buraco, POTE_LUGAR } from '../pecas.js';
estilo();
const P = criarPalco({ fov: 38 }); const scene = new THREE.Scene();
const L = luzes(scene); const M = montarMundo(scene);
const h = pessoa('homem'); scene.add(h.root); h.ferramenta = pa(h.maoD);
h.pose({ x: 0.6, z: 0.2, mD: [-0.3, 0.9, 0.25], paDir: [0, -1, 0.15], caboE: 0.5 });
const v = pessoa('vizinho'); scene.add(v.root); v.pose({ x: 7.2, z: -1.6, ry: -Math.PI / 2, mE: [0.3, 0.45, 0.4], mD: [-0.3, 0.45, 0.4] });
const b = bode(); scene.add(b.root); b.pose({ x: -1.2, z: -1.3, ry: 0.5 });
const tp = toupeira(); scene.add(tp.root); tp.root.position.set(3.05, -1.78, 1.25);
const pote = poteDeOuro(scene); pote.position.copy(POTE_LUGAR);
const bu = buraco(scene, -2.6, -0.4, 0.45); bu.tam(1);
M.aterro.scale.y = 1;
const vistas = [
  [[0.5, 1.5, 7.5], [0.5, 0.4, -1]], [[0.6, 1.6, 2.4], [0.6, 1.3, 0.2]], [[-0.6, 0.9, 0.4], [-1.2, 0.8, -1.3]],
  [[3.5, 1.5, -1.5], [7.0, 1.2, -1.6]], [[2.4, -1.2, 3.4], [2.4, -1.3, 1.2]], [[-2.0, 1.3, 2.5], [-3.6, 0.9, -1.8]],
];
window.frame = (t) => { const [p, a] = vistas[Math.round(t)]; P.camera.position.set(...p); P.camera.lookAt(...a); pote.cintilar(t * 3 + 1); return P.quadro(scene); };
window.READY = true;

/* Caminho de câmera por teclas [tempo, posição, alvo], com curva Catmull-Rom centrípeta.
   O primeiro trecho começa em velocidade, o último desacelera; o campo de visão vai de fov[0] a fov[1]. */
import { THREE, lerp } from './core.js';
export function caminhoDeCamera(teclas, { duracao, fov = [42, 42] } = {}) {
  const pc = new THREE.CatmullRomCurve3(teclas.map(k => new THREE.Vector3(...k[1])), false, 'centripetal');
  const tc = new THREE.CatmullRomCurve3(teclas.map(k => new THREE.Vector3(...k[2])), false, 'centripetal');
  const sm = (x) => x * x * (3 - 2 * x); const n = teclas.length;
  return (camera, t) => {
    let i = 0; while (i < n - 2 && t > teclas[i + 1][0]) i++;
    const a = teclas[i][0], b = teclas[i + 1][0]; const u = Math.min(1, Math.max(0, (t - a) / (b - a)));
    const v = (i + (i === 0 ? u : i === n - 2 ? 1 - Math.pow(1 - u, 2) : u)) / (n - 1);
    camera.position.copy(pc.getPoint(v)); camera.lookAt(tc.getPoint(v));
    camera.fov = lerp(fov[0], fov[1], sm(Math.min(1, t / duracao))); camera.updateProjectionMatrix();
  };
}

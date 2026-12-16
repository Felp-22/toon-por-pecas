/* Checagem automática na página do take [armadilhas: assunto fora do quadro, assunto pequeno, rótulos, cabo].
   O caso declara ASSUNTOS: [[t0, t1, nome, ref, { min }]] — quem a narração está nomeando naquele trecho.
   ref é um Object3D, uma função (mundo) -> Object3D, ou um ponto [x,y,z] (então só a posição é medida).
   min = altura mínima do assunto na tela, em fração da altura do quadro (padrão 0,15).
   A página chama ligarChecagem({ camera, mundo, assuntos }) e o nucleo/checar.mjs lê window.checar(T) depois de
   window.frame(T), então tudo é medido no quadro que foi de fato desenhado. */
import { THREE } from './core.js';
import { ultimasCaixas } from './rotulos.js';
import { ultimosCabos } from './cabo.js';

const B = new THREE.Box3(), V = new THREE.Vector3();
/* Caixa do objeto na tela, em frações (0..1): centro, largura, altura, e quanto da caixa está dentro do quadro. */
export function medirNaTela(camera, ref, mundo) {
  const o = typeof ref === 'function' ? ref(mundo) : ref; camera.updateMatrixWorld();
  if (Array.isArray(o)) { V.set(...o).project(camera); const x = (V.x + 1) / 2, y = (1 - V.y) / 2; return { cx: x, cy: y, w: 0, h: 0, dentro: V.z < 1 && x >= 0 && x <= 1 && y >= 0 && y <= 1 ? 1 : 0, ponto: true }; }
  if (!o || !o.visible) return null;
  o.updateMatrixWorld(true); B.setFromObject(o); if (B.isEmpty()) return null;
  let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9, atras = 0;
  for (let i = 0; i < 8; i++) { V.set(i & 1 ? B.max.x : B.min.x, i & 2 ? B.max.y : B.min.y, i & 4 ? B.max.z : B.min.z).project(camera);
    if (V.z > 1) atras++; const x = (V.x + 1) / 2, y = (1 - V.y) / 2; x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
  if (atras === 8) return { cx: -1, cy: -1, w: 0, h: 0, dentro: 0 };
  const ix = Math.max(0, Math.min(1, x1) - Math.max(0, x0)), iy = Math.max(0, Math.min(1, y1) - Math.max(0, y0));
  const area = Math.max(1e-6, (x1 - x0) * (y1 - y0));
  /* centro e altura da parte visível: num close o objeto passa do quadro e isso não é erro */
  const vx0 = Math.max(0, x0), vx1 = Math.min(1, x1), vy0 = Math.max(0, y0), vy1 = Math.min(1, y1);
  return { cx: (vx0 + vx1) / 2, cy: (vy0 + vy1) / 2, w: x1 - x0, h: y1 - y0, hv: Math.max(0, vy1 - vy0), dentro: (ix * iy) / area };
}

export function ligarChecagem({ camera, mundo, assuntos = [] }) {
  window.checar = (T) => {
    const ativos = assuntos.filter(a => T >= a[0] && T < a[1]).map(([, , nome, ref, o = {}]) => ({ nome, min: o.min ?? 0.15, ...(medirNaTela(camera, ref, mundo) || { cx: -1, cy: -1, w: 0, h: 0, dentro: 0, sumiu: true }) }));
    return { camera: [...camera.position.toArray(), ...new THREE.Vector3(0, 0, -1).applyQuaternion(camera.quaternion).toArray()], assuntos: ativos, rotulos: ultimasCaixas, cabos: ultimosCabos };
  };
}

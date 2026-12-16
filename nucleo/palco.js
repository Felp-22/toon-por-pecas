/* Palco: renderizador, tela de saída e relógio controlado. A página expõe window.frame(t) -> JPEG e window.READY.
   orto (opcional) = altura do mundo que cabe na tela: câmera ortográfica para vídeos 2D planos (corte lateral).
   Com orto, use enquadrar(camera, x, y, altura) para mover e aproximar, e paraTela(...) para pôr textos em cima de objetos. */
import { THREE } from './core.js';
export function criarPalco({ fov = 42, perto = 0.05, longe = 900, orto = 0, fundo = null } = {}) {
  const P = new URLSearchParams(location.search); const W = +(P.get('w') || 1080), H = +(P.get('h') || 1920);
  const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
  renderer.setPixelRatio(1); renderer.setSize(W, H); renderer.shadowMap.enabled = !orto; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.outputColorSpace = THREE.SRGBColorSpace; renderer.toneMapping = THREE.NoToneMapping;
  const out = document.createElement('canvas'); out.width = W; out.height = H; document.body.appendChild(out); const ctx = out.getContext('2d');
  const camera = orto ? new THREE.OrthographicCamera(-orto * W / H / 2, orto * W / H / 2, orto / 2, -orto / 2, -1000, 1000) : new THREE.PerspectiveCamera(fov, W / H, perto, longe);
  if (orto) { camera.userData.alturaBase = orto; camera.position.set(0, 0, 100); }
  const quadro = (scene, depois) => { renderer.render(scene, camera); ctx.drawImage(renderer.domElement, 0, 0); if (depois) depois(ctx, W, H); return out.toDataURL('image/jpeg', 0.92); };
  return { W, H, renderer, ctx, out, camera, quadro };
}
/* câmera ortográfica: centro (x, y) e altura do mundo visível */
export function enquadrar(camera, x, y, altura) { camera.position.set(x, y, 100); camera.zoom = camera.userData.alturaBase / altura; camera.updateProjectionMatrix(); }
/* ponto do mundo -> pixel da tela */
export function paraTela(camera, x, y, W, H) { const v = new THREE.Vector3(x, y, 0).project(camera); return [(v.x + 1) / 2 * W, (1 - v.y) / 2 * H]; }

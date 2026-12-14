/* Palco: renderizador, tela de saída e relógio controlado. A página expõe window.frame(t) -> JPEG e window.READY. */
import { THREE } from './core.js';
export function criarPalco({ fov = 42, perto = 0.05, longe = 900 } = {}) {
  const P = new URLSearchParams(location.search); const W = +(P.get('w') || 1080), H = +(P.get('h') || 1920);
  const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
  renderer.setPixelRatio(1); renderer.setSize(W, H); renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.outputColorSpace = THREE.SRGBColorSpace; renderer.toneMapping = THREE.NoToneMapping;
  const out = document.createElement('canvas'); out.width = W; out.height = H; document.body.appendChild(out); const ctx = out.getContext('2d');
  const camera = new THREE.PerspectiveCamera(fov, W / H, perto, longe);
  const quadro = (scene, depois) => { renderer.render(scene, camera); ctx.drawImage(renderer.domElement, 0, 0); if (depois) depois(ctx, W, H); return out.toDataURL('image/jpeg', 0.92); };
  return { W, H, renderer, ctx, out, camera, quadro };
}

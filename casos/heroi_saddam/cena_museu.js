/* P28 — frase 23 "Está num museu até hoje.": o tijolo do rei com o nome riscado, em pé numa vitrine iluminada.
   Paredes com textura (erro 2), luminárias acesas com halo (erro 3), spot forte na vitrine; nada escuro demais (erro 5). */
import * as THREE from 'three';
import * as T from './texturas.js';
import * as B from './tijolos.js';
import { plano } from './luz.js';

const tela = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
function etiqueta() {
  const cv = tela(1024, 300), c = cv.getContext('2d');
  c.fillStyle = '#cfc6b4'; c.fillRect(0, 0, 1024, 300); c.strokeStyle = '#3a3026'; c.lineWidth = 8; c.strokeRect(4, 4, 1016, 292);
  c.fillStyle = '#1e1a16'; c.textAlign = 'center'; c.textBaseline = 'middle';
  c.font = '800 64px Poppins'; c.fillText('TIJOLO DE NABUCODONOSOR II', 512, 95, 960);
  c.font = '600 48px Poppins'; c.fillText('com o nome de um pedreiro riscado', 512, 200, 960);
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}

let M = null;
function montarMuseu() {
  if (M) return M;
  const scene = new THREE.Scene(); scene.background = new THREE.Color('#1a1412');
  const caixa = (w, h, d, mat, x, y, z) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat); m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; scene.add(m); return m; };
  /* piso de taco, paredes de veludo cor de vinho com rodapé de madeira */
  const piso = new THREE.Mesh(new THREE.PlaneGeometry(14, 14), T.material(T.repetir(T.espinhaDePeixe(71, [0.9, 0.55, 0.3]), 5, 5), { roughness: 0.45 })); piso.rotation.x = -Math.PI / 2; piso.receiveShadow = true; scene.add(piso);
  const vel = T.material(T.repetir(T.veludo(73, [150, 26, 36], 30), 3, 1), { roughness: 0.85 });
  caixa(14, 5, 0.2, vel, 0, 2.5, -3.2); caixa(0.2, 5, 14, vel, -4.2, 2.5, 0); caixa(0.2, 5, 14, vel, 4.2, 2.5, 0);
  const mad = T.material(T.repetir(T.madeira(75, [70, 42, 24]), 6, 1));
  caixa(14, 0.3, 0.05, mad, 0, 0.15, -3.08);
  /* pedestal e vitrine de vidro */
  caixa(0.9, 1.0, 0.7, T.material(T.repetir(T.madeira(77, [40, 30, 26]), 1, 1), { roughness: 0.5 }), 0, 0.5, -1.4);
  const vidro = new THREE.MeshPhysicalMaterial({ color: '#ffffff', roughness: 0.0, transparent: true, opacity: 0.04, depthWrite: false, side: THREE.FrontSide });
  const vit = new THREE.Mesh(new THREE.BoxGeometry(0.86, 0.7, 0.66), vidro); vit.position.set(0, 1.35, -1.4); vit.renderOrder = 2; scene.add(vit);
  for (const [x, z] of [[-0.43, -1.07], [0.43, -1.07], [-0.43, -1.73], [0.43, -1.73]]) caixa(0.015, 0.7, 0.015, new THREE.MeshStandardMaterial({ color: '#b89a5a', metalness: 0.9, roughness: 0.3 }), x, 1.35, z);
  /* o tijolo em pé num suporte, face para a câmera, com o nome riscado */
  const cv = tela(1024, 512); B.desenharTijoloAntigo(cv.getContext('2d'), 1024, 512, 1);
  const tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.SRGBColorSpace; tx.anisotropy = 8;
  const lado = new THREE.MeshStandardMaterial({ color: '#7a5a3e', roughness: 0.95 });
  const tij = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.25, 0.09), [lado, lado, lado, lado, new THREE.MeshStandardMaterial({ map: tx, roughness: 0.9 }), lado]);
  tij.position.set(0, 1.24, -1.45); tij.rotation.x = -0.12; tij.castShadow = true; scene.add(tij);
  caixa(0.3, 0.04, 0.16, new THREE.MeshStandardMaterial({ color: '#202020', roughness: 0.4, metalness: 0.6 }), 0, 1.02, -1.4);
  /* etiqueta inclinada na frente do pedestal */
  const et = new THREE.Mesh(new THREE.PlaneGeometry(0.42, 0.123), new THREE.MeshStandardMaterial({ map: etiqueta(), roughness: 0.6 })); et.position.set(0, 1.06, -1.2); et.rotation.x = -0.75; scene.add(et);
  /* spot forte na vitrine + arandelas acesas com halo nas paredes */
  const sp = new THREE.SpotLight('#fff1dc', 22, 8, 0.3, 0.5, 1.4); sp.position.set(0.3, 3.6, -0.4); sp.target.position.set(0, 1.2, -1.42); sp.castShadow = true; sp.shadow.mapSize.set(1024, 1024); sp.shadow.bias = -0.0008; scene.add(sp, sp.target);
  const trilho = caixa(0.14, 0.14, 0.2, new THREE.MeshStandardMaterial({ color: '#111', roughness: 0.5 }), 0.3, 3.7, -0.4);
  for (const x of [-2.4, 2.4]) {
    const pl = new THREE.PointLight('#ffcf90', 6, 5, 1.6); pl.position.set(x, 2.4, -2.9); scene.add(pl);
    const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.18, 0.28, 20, 1, true), new THREE.MeshStandardMaterial({ color: '#f2dcb0', emissive: '#ffbf70', emissiveIntensity: 2.2, side: THREE.DoubleSide })); cup.position.set(x, 2.4, -2.98); scene.add(cup);
    const bulbo = new THREE.Mesh(new THREE.SphereGeometry(0.06, 12, 8), new THREE.MeshBasicMaterial({ color: new THREE.Color('#ffe2b0').multiplyScalar(6) })); bulbo.position.set(x, 2.42, -2.96); scene.add(bulbo);
    /* quadros pequenos ao lado (relevos em silhueta) */
    caixa(0.9, 1.1, 0.04, T.material(T.repetir(B.tijolosAntigos(79), 0.7, 0.8)), x, 1.55, -3.08);
  }
  scene.add(new THREE.HemisphereLight('#d8c8b8', '#3a2620', 0.9));
  const rosto = new THREE.DirectionalLight('#fff0e0', 0.6); rosto.position.set(0, 2, 5); scene.add(rosto);
  M = { scene, visual: { bloom: { forca: 0.5, raio: 0.5, limiar: 1.0 }, vinheta: 0.45 } };
  return M;
}

export const museuPlanos = [
  plano(57.13, 59.03, () => montarMuseu(), { pos: [0.2, 1.42, -0.15], alvo: [0, 1.0, -1.42], mm: 35, zoom: 8, pan: [20, 0] }),
];

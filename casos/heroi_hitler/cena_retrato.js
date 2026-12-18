/* P32: "Você sobreviveria?" O retrato (caricatura nossa, terno, sem símbolo) numa parede de papel escuro,
   iluminado de vermelho; a câmera avança até ele. */
import * as THREE from 'three';
import * as T from './texturas.js';
import { plano } from './luz.js';
import { caixaEm, emissor, retratoHitler } from './objetos.js';

let R = null;
function montar() {
  if (R) return R;
  const scene = new THREE.Scene(); scene.background = new THREE.Color('#050101');
  const caixa = caixaEm(scene);
  caixa(6, 5, 0.1, T.material(T.repetir(T.papelParede(131, '#4a1a16', '#3a1410', '#8a2a20', '#2a1a10'), 2, 1.6), { roughness: 0.85 }), 0, 2.5, -0.1);
  const chao = new THREE.Mesh(new THREE.PlaneGeometry(6, 6), T.material(T.repetir(T.espinhaDePeixe(19, [0.7, 0.3, 0.2]), 3, 3))); chao.rotation.x = -Math.PI / 2; chao.position.set(0, 0, 2.5); chao.receiveShadow = true; scene.add(chao);
  const mold = T.material(T.madeira(51, [120, 84, 30]), { metalness: 0.4, roughness: 0.35 });
  caixa(1.36, 1.76, 0.08, mold, 0, 1.75, 0.0);
  const ret = new THREE.Mesh(new THREE.PlaneGeometry(1.2, 1.6), new THREE.MeshStandardMaterial({ map: retratoHitler(), roughness: 0.5, emissive: '#ffffff', emissiveIntensity: 0.04 }));
  ret.material.emissiveMap = ret.material.map; ret.position.set(0, 1.75, 0.05); scene.add(ret);
  /* luz vermelha de baixo e uma luminária de quadro em cima (halo) */
  const verm = new THREE.SpotLight('#ff2a1a', 12, 8, 0.7, 0.5, 1.2); verm.position.set(0, 0.3, 2.0); verm.target.position.set(0, 1.8, 0); scene.add(verm, verm.target);
  const lum = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.06, 0.1), emissor('#ffd8a0', 6)); lum.position.set(0, 2.72, 0.2); scene.add(lum);
  const sp = new THREE.SpotLight('#ffd8a0', 4, 4, 0.9, 0.6, 1.3); sp.position.set(0, 2.7, 0.35); sp.target.position.set(0, 1.4, 0); scene.add(sp, sp.target);
  scene.add(new THREE.HemisphereLight('#5a2020', '#100404', 0.6));
  R = { scene, verm, visual: { exposicao: 1.0, bloom: { forca: 0.5, raio: 0.5, limiar: 1.0 }, vinheta: 0.6 } };
  return R;
}
export const planos = [plano(32, montar, { pos: [0, 1.6, 4.2], alvo: [0, 1.75, 0], mm: 32 }, (R, t) => { R.verm.intensity = 12 + 2 * Math.sin(t * 3); })];

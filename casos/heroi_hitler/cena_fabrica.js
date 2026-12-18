/* Fábrica do carro do povo. Um só galpão:
   P3 (1938): o carro vermelho no pedestal, holofotes, cartaz; o Hitler (terno, sem símbolo) ao lado aponta o carro, de braço baixo.
   P11 (guerra): o mesmo carro coberto por um pano, e a linha passa a montar jipes; operários nos jipes.
   P12: os jipes saem da linha em direção à câmera, faróis acesos. */
import * as THREE from 'three';
import * as T from './texturas.js';
import { recorte, bracoAte, figurante } from './recortes.js';
import { plano, suave } from './luz.js';
import * as E from './elenco.js';
import { caixaEm, emissor, piscar, lerp, holofote, carro3D, jipe3D, cartazCarro } from './objetos.js';

let F = null;
function montar() {
  if (F) return F;
  const scene = new THREE.Scene(); scene.background = new THREE.Color('#07070a'); scene.fog = new THREE.FogExp2('#14110e', 0.025);
  const caixa = caixaEm(scene);
  const chao = new THREE.Mesh(new THREE.PlaneGeometry(30, 40), T.material(T.repetir(T.rebocoClaro(71, '#6c665c'), 8, 10), { roughness: 0.7 }));
  chao.rotation.x = -Math.PI / 2; chao.position.set(0, 0, 0); chao.receiveShadow = true; scene.add(chao);
  /* faixa amarela da linha de montagem */
  for (const x of [1.6, 5.0]) { const f = new THREE.Mesh(new THREE.PlaneGeometry(0.12, 40), new THREE.MeshStandardMaterial({ color: '#c9a21a', roughness: 0.6 })); f.rotation.x = -Math.PI / 2; f.position.set(x, 0.005, 0); scene.add(f); }
  const tij = T.material(T.repetir(T.tijolo(103), 8, 3), { roughness: 0.9 });
  caixa(30, 9, 0.3, tij, 0, 4.5, -9); for (const s of [-1, 1]) caixa(0.3, 9, 40, tij, s * 9, 4.5, 0);
  /* janelões altos do fundo (luz fria) */
  for (const x of [-6, -2, 2, 6]) { const j = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 3), new THREE.MeshBasicMaterial({ color: new THREE.Color('#9fb6d8').multiplyScalar(1.4) })); j.position.set(x, 5.6, -8.84); scene.add(j);
    for (let k = -1; k <= 1; k++) caixa(0.08, 3, 0.05, new THREE.MeshStandardMaterial({ color: '#1a1a1e' }), x + k * 0.8, 5.6, -8.8); caixa(2.4, 0.08, 0.05, new THREE.MeshStandardMaterial({ color: '#1a1a1e' }), x, 5.6, -8.8); }
  /* treliças do teto */
  const aco = new THREE.MeshStandardMaterial({ color: '#2a2c30', metalness: 0.7, roughness: 0.45 });
  for (let z = -8; z <= 10; z += 3) caixa(18, 0.25, 0.2, aco, 0, 8.2, z);
  for (const x of [-4.5, 0, 4.5]) for (let z = -6; z <= 8; z += 6) caixa(0.35, 8.2, 0.35, aco, x === 0 ? -4.5 : x, 4.1, z);
  /* cartaz grande do carro no fundo, bem iluminado */
  const cart = new THREE.Mesh(new THREE.PlaneGeometry(3.4, 4.8), new THREE.MeshStandardMaterial({ map: cartazCarro(11), roughness: 0.6, emissive: '#ffffff', emissiveIntensity: 0.25 }));
  cart.material.emissiveMap = cart.material.map; cart.position.set(-1.6, 3.3, -8.8); scene.add(cart);
  /* pedestal com o carro */
  const ped = new THREE.Mesh(new THREE.CylinderGeometry(2.0, 2.1, 0.3, 48), new THREE.MeshStandardMaterial({ color: '#e8e2d4', roughness: 0.35 })); ped.position.set(-1.6, 0.15, -3.2); ped.receiveShadow = ped.castShadow = true; scene.add(ped);
  const borda = new THREE.Mesh(new THREE.TorusGeometry(2.05, 0.03, 8, 64), emissor('#fff0d0', 4)); borda.rotation.x = Math.PI / 2; borda.position.set(-1.6, 0.31, -3.2); scene.add(borda);
  const carro = carro3D('#c8242a'); carro.g.position.set(-1.6, 0.3, -3.2); carro.g.rotation.y = 0.45; scene.add(carro.g);
  /* pano que cobre o carro na guerra */
  const pano = new THREE.Mesh(new THREE.SphereGeometry(1, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2), T.material(T.repetir(T.rebocoClaro(77, '#8d8a80'), 2, 1), { roughness: 0.95 }));
  pano.scale.set(1.85, 1.15, 0.95); pano.position.set(-1.6, 0.3, -3.2); pano.rotation.y = 0.45; pano.castShadow = true; scene.add(pano);
  /* holofotes do lançamento */
  const hs = [holofote(scene, -4.2, 7.6, -0.5, [-1.6, 0.6, -3.2], { k: 45, angulo: 0.32, sombra: true }), holofote(scene, 1.2, 7.6, -0.5, [-1.6, 0.6, -3.2], { k: 35, angulo: 0.32 }), holofote(scene, -1.6, 7.6, -6.5, [-1.6, 3.3, -8.8], { k: 30, angulo: 0.4 })];
  /* lâmpadas industriais da linha (ficam acesas nas duas épocas) */
  const linha = []; for (let z = -6; z <= 9; z += 3) linha.push(holofote(scene, 3.3, 7.4, z, [3.3, 0, z], { k: 22, angulo: 0.75, cor: '#ffe2b8' }));
  const hemi = new THREE.HemisphereLight('#8a8070', '#231a12', 1.0); scene.add(hemi);
  const enche = new THREE.PointLight('#ffd8b0', 25, 18, 1.4); enche.position.set(0, 3, 6); scene.add(enche);
  /* jipes na linha (x 3.3), olhando para a câmera (+z) */
  const jipes = []; for (let i = 0; i < 5; i++) { const j = jipe3D(); j.g.rotation.y = -Math.PI / 2; j.g.position.set(3.3, 0, -7 + i * 3.4); scene.add(j.g); jipes.push(j); }
  const faroLuz = new THREE.SpotLight('#fff0cc', 0, 30, 0.5, 0.5, 1.2); scene.add(faroLuz, faroLuz.target);
  /* Hitler ao lado do carro, e fotógrafos de costas */
  const hit = recorte(E.HITLER, { altura: 1.72, res: 1.6 }); hit.mesh.position.set(0.7, 0.3, -2.7); scene.add(hit.mesh);
  const fotos = [0, 1, 2].map(i => { const o = { ...figurante(200 + i), costas: true, cabelo: 'bone' }; const r = recorte(o, { altura: 1.72, res: 1.0 }); r.mesh.position.set(-3.6 + i * 1.0, 0, -0.9 + (i % 2) * 0.3); scene.add(r.mesh); return r; });
  const flash = new THREE.PointLight('#ffffff', 0, 10, 1.5); flash.position.set(-1.8, 2.0, 1.2); scene.add(flash);
  /* operários nos jipes (guerra), sempre os mesmos 4 */
  const operarios = [0, 1, 2, 3].map(i => { const o = { ...figurante(300 + i), cabelo: i % 2 ? 'bone' : 'gorro', roupa: 'acolchoado' }; const r = recorte(o, { altura: 1.72, res: 1.0 }); r.mesh.position.set(i % 2 ? 2.2 : 4.4, 0, -5.4 + i * 3.4); r.mesh.rotation.y = i % 2 ? 0.5 : -0.5; scene.add(r.mesh); return { o, r }; });
  F = { scene, carro, pano, hs, linha, hemi, jipes, faroLuz, hit, fotos, flash, operarios, cart,
    visual: { exposicao: 0.9, bloom: { forca: 0.6, raio: 0.5, limiar: 1.0 }, vinheta: 0.5 } };
  return F;
}
function epoca(F, guerra) {
  F.pano.visible = guerra; F.hit.mesh.visible = !guerra; F.fotos.forEach(f => f.mesh.visible = !guerra);
  F.jipes.forEach(j => j.g.visible = guerra); F.operarios.forEach(p => p.r.mesh.visible = guerra);
  F.hs[0].sp.intensity = guerra ? 12 : 45; F.hs[1].sp.intensity = guerra ? 0 : 35; F.hs[1].disco.visible = !guerra; F.hs[2].sp.intensity = guerra ? 8 : 30;
  F.cart.material.emissiveIntensity = guerra ? 0.05 : 0.25; F.faroLuz.intensity = 0;
}
const p3 = plano(3, montar, { pos: [0.6, 1.55, 1.6], alvo: [-0.3, 1.1, -3.0], mm: 28 }, (F, t, tl) => {
  epoca(F, false);
  /* aponta o carro com a mão aberta, braço baixo (nada de braço erguido) */
  const u = suave((tl - 0.3) / 0.6), q = Math.floor(t * 15);
  if (F.hit._q !== q) { F.hit._q = q; F.hit.redesenhar({ braco: [...bracoAte(-1, lerp(150, 40, u), lerp(640, 520, u)), 0.12, 0.05], maoE: 'aberta', boca: 0.15 + 0.4 * Math.abs(Math.sin(t * 7)), piscar: piscar(t), olhar: -0.3 }); }
  F.flash.intensity = ((t * 3.1) % 1) < 0.06 ? 60 : 0;
});
const p11 = plano(11, montar, { pos: [0.6, 2.4, 5.5], alvo: [1.2, 1.0, -3.5], mm: 24 }, (F, t, tl) => {
  epoca(F, true);
  F.jipes.forEach((j, i) => j.g.position.set(3.3, 0, -7 + i * 3.4 + 0.15 * tl));
  F.operarios.forEach((p, i) => { const q = Math.floor(t * 8); if (p._q !== q) { p._q = q; p.r.redesenhar({ braco: [0.12, 0.05, ...bracoAte(1, 380 + 30 * Math.sin(t * 6 + i), 480 + 40 * Math.cos(t * 6 + i))], maoD: 'aberta' }); } });
});
const p12 = plano(12, montar, { pos: [3.1, 1.6, 9.5], alvo: [3.3, 0.9, -2.0], mm: 30 }, (F, t, tl) => {
  epoca(F, true);
  /* os jipes andam até a câmera; o da frente para perto da lente com os faróis estourando */
  F.jipes.forEach((j, i) => { j.g.position.set(3.3, 0.02 * Math.sin(t * 20 + i), -16.5 + i * 3.4 + 1.3 * tl); j.farois.forEach(f => f.material.color.setRGB(12, 11, 9)); });
  const lider = F.jipes[4].g.position; F.faroLuz.intensity = 35; F.faroLuz.position.set(3.3, 1.0, lider.z + 1.4); F.faroLuz.target.position.set(3.3, 0, lider.z + 10);
}, { visual: { bloom: { forca: 0.7, raio: 0.5, limiar: 1.0 } } });
export const planos = [p3, p11, p12];

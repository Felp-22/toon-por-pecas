/* Caixa da poupança do carro. Um só salão: balcão com grade, o caixa atrás, você no balcão e a fila atrás de você.
   P5: você entrega as moedas; P6: o selo cola no cartão; P7: a fila, cada um com o seu cartão; P8: o salão do alto, cartaz do carro. */
import * as THREE from 'three';
import * as T from './texturas.js';
import { recorte, bracoAte, figurante } from './recortes.js';
import { plano, suave } from './luz.js';
import * as E from './elenco.js';
import { caixaEm, emissor, piscar, lerp, pendente, cartazCarro, cartaoSelos, texSelo } from './objetos.js';

const TETO = 4.2;
let S = null;
function montar() {
  if (S) return S;
  const scene = new THREE.Scene(); scene.background = new THREE.Color('#060505');
  const caixa = caixaEm(scene);
  const piso = new THREE.Mesh(new THREE.PlaneGeometry(10, 14), T.material(T.repetir(T.xadrez(57), 5, 7), { roughness: 0.35 })); piso.rotation.x = -Math.PI / 2; piso.position.set(0, 0, 2); piso.receiveShadow = true; scene.add(piso);
  const papel = T.material(T.repetir(T.papelParede(111, '#3f6a5a', '#355a4c', '#d8b44a', '#7a9a6a'), 3, 1.6), { roughness: 0.85 });
  const lambri = T.material(T.repetir(T.madeira(37, [92, 52, 28]), 3, 1));
  caixa(10, TETO, 0.2, papel, 0, TETO / 2, -3.6); caixa(10, 1.1, 0.06, lambri, 0, 0.55, -3.48);
  for (const s of [-1, 1]) { caixa(0.2, TETO, 14, papel, s * 4.2, TETO / 2, 2); caixa(0.06, 1.1, 14, lambri, s * 4.08, 0.55, 2); }
  caixa(10, 0.2, 14, T.material(T.repetir(T.rebocoClaro(59, '#b6aa92'), 3, 4)), 0, TETO, 2);
  /* balcão de madeira com tampo de mármore e grade de latão */
  const mad = T.material(T.madeira(39, [110, 62, 30]));
  caixa(6.4, 1.05, 0.6, mad, 0, 0.525, -2.0);
  caixa(6.5, 0.06, 0.7, T.material(T.marmore(105, '#d9d2c4'), { roughness: 0.25 }), 0, 1.08, -2.0);
  const latao = new THREE.MeshStandardMaterial({ color: '#c9a23a', metalness: 0.85, roughness: 0.3 });
  for (let x = -3.1; x <= 3.1; x += 0.12) if (Math.abs(x) > 0.35) caixa(0.015, 0.75, 0.015, latao, x, 1.48, -2.15);
  caixa(6.4, 0.04, 0.04, latao, 0, 1.86, -2.15); caixa(0.7, 0.04, 0.04, latao, 0, 1.6, -2.15);
  /* placa "POUPANÇA DO CARRO" acima do guichê */
  const cvp = document.createElement('canvas'); cvp.width = 1024; cvp.height = 160; const cp = cvp.getContext('2d');
  cp.fillStyle = '#14233a'; cp.fillRect(0, 0, 1024, 160); cp.strokeStyle = '#d8b44a'; cp.lineWidth = 8; cp.strokeRect(6, 6, 1012, 148);
  cp.fillStyle = '#f4e6c0'; cp.font = '900 78px Poppins'; cp.textAlign = 'center'; cp.textBaseline = 'middle'; cp.fillText('POUPANÇA DO CARRO', 512, 84);
  const tp = new THREE.CanvasTexture(cvp); tp.colorSpace = THREE.SRGBColorSpace;
  const placa = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 0.375), new THREE.MeshStandardMaterial({ map: tp, emissive: '#ffffff', emissiveMap: tp, emissiveIntensity: 0.35 })); placa.position.set(0, 2.35, -2.12); scene.add(placa);
  /* cartazes saturados do carro nas paredes */
  const cartaz = (x, y, z, ry, s, seed) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(1.1 * s, 1.55 * s), new THREE.MeshStandardMaterial({ map: cartazCarro(seed), roughness: 0.55, emissive: '#ffffff', emissiveIntensity: 0.22 })); m.material.emissiveMap = m.material.map; m.position.set(x, y, z); m.rotation.y = ry; scene.add(m); return m; };
  cartaz(-2.2, 2.6, -3.48, 0, 1.1, 21); cartaz(2.2, 2.6, -3.48, 0, 1.1, 22); cartaz(-4.08, 2.3, 1.0, Math.PI / 2, 1.3, 23); cartaz(-4.08, 2.3, 4.0, Math.PI / 2, 1.3, 24);
  /* luzes: três pendentes fortes, arandelas */
  const l1 = pendente(scene, 0, 3.2, -1.0, TETO, { k: 8 }); pendente(scene, -0.3, 3.2, 1.5, TETO, { k: 10, sombra: false }); pendente(scene, 0.3, 3.2, 4.2, TETO, { k: 10, sombra: false });
  for (const z of [0, 3]) { const a = new THREE.Mesh(new THREE.SphereGeometry(0.07, 12, 8), emissor('#ffe2b0', 8)); a.position.set(4.06, 2.4, z); scene.add(a); const p = new THREE.PointLight('#ffcf98', 4, 5, 1.6); p.position.set(3.8, 2.4, z); scene.add(p); }
  scene.add(new THREE.HemisphereLight('#6a6458', '#1c160e', 0.9));
  const enche = new THREE.PointLight('#ffd8b0', 6, 10, 1.4); enche.position.set(0.5, 2.2, 3); scene.add(enche);
  /* o caixa atrás do balcão; você de costas no balcão; a fila atrás de você, todos com o cartão na mão */
  const caixaP = { o: E.CAIXA }; caixaP.r = recorte(E.CAIXA, { altura: 1.72, res: 1.4 }); caixaP.r.mesh.position.set(0, 0, -2.6); scene.add(caixaP.r.mesh);
  const voce = { o: { ...E.VOCE, costas: true } }; voce.r = recorte(voce.o, { altura: 1.75, res: 1.4 }); voce.r.mesh.position.set(0.05, 0, -1.35); scene.add(voce.r.mesh);
  const cartaoTex = cartaoSelos(20);
  const fila = []; for (let i = 0; i < 9; i++) {
    const o = figurante(400 + i); const r = recorte(o, { altura: 1.62 + (i % 3) * 0.06, res: 1.0 }); const x = 0.25 + 0.18 * Math.sin(i * 1.7), z = 0.5 + i * 0.7;
    r.mesh.position.set(x, 0, z); scene.add(r.mesh);
    const h = 1.62 + (i % 3) * 0.06; const c = new THREE.Mesh(new THREE.PlaneGeometry(0.2, 0.13), new THREE.MeshStandardMaterial({ map: cartaoTex, roughness: 0.7, emissive: '#ffffff', emissiveMap: cartaoTex, emissiveIntensity: 0.15 }));
    c.position.set(x + h * 0.09, h * 0.5, z + 0.04); c.rotation.z = 0.15; scene.add(c);
    fila.push({ o, r, c, h, x, z, f: i * 0.37 });
  }
  /* moedas e cartão no balcão; selo que cai */
  const moedas = []; for (let i = 0; i < 5; i++) { const m = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.005, 20), latao); scene.add(m); moedas.push(m); }
  const cartaoA = cartaoSelos(12), cartaoB = cartaoSelos(13);
  const cartao = new THREE.Mesh(new THREE.PlaneGeometry(0.32, 0.205), new THREE.MeshStandardMaterial({ map: cartaoA, roughness: 0.7 })); cartao.rotation.x = -Math.PI / 2; cartao.position.set(0.0, 1.115, -1.95); scene.add(cartao);
  const selo = new THREE.Mesh(new THREE.PlaneGeometry(0.026, 0.032), new THREE.MeshStandardMaterial({ map: texSelo(), roughness: 0.6 })); selo.rotation.x = -Math.PI / 2; scene.add(selo);
  const dedo = new THREE.Mesh(new THREE.CapsuleGeometry(0.009, 0.05, 6, 12), new THREE.MeshStandardMaterial({ color: E.CAIXA.pele, roughness: 0.7 })); dedo.rotation.x = Math.PI / 2.4; scene.add(dedo);
  S = { scene, caixaP, voce, fila, moedas, cartao, cartaoA, cartaoB, selo, dedo, l1, visual: { exposicao: 1.0, bloom: { forca: 0.6, raio: 0.5, limiar: 1.0 }, vinheta: 0.5 } };
  return S;
}
function rede(p, a, t) { const q = Math.floor(t * 15); if (p._q === q) return; p._q = q; p.r.redesenhar({ piscar: piscar(t, p.f || 0), ...a }); }
/* estado comum: a fila balança, cada um segura o cartão na altura do peito */
function base(S, t) {
  S.fila.forEach((p, i) => { p.r.mesh.position.x = p.x + 0.01 * Math.sin(t * 1.3 + i); rede(p, { braco: [0.12, 0.05, ...bracoAte(1, 330, 470)], olhar: -0.2 }, t); });
  S.selo.visible = false; S.dedo.visible = false; S.cartao.material.map = S.cartaoA;
  S.moedas.forEach((m, i) => m.position.set(-0.12 + (i % 3) * 0.05, 1.113 + Math.floor(i / 3) * 0.006, -1.78));
}
/* P5: você empurra as moedas; o caixa puxa para si e pega o cartão */
const p5 = plano(5, montar, { pos: [0.85, 1.6, -0.15], alvo: [0.0, 1.3, -2.3], mm: 28 }, (S, t, tl) => {
  base(S, t); const u = suave((tl - 0.2) / 0.9);
  S.moedas.forEach((m, i) => m.position.set(-0.12 + (i % 3) * 0.05, 1.113 + Math.floor(i / 3) * 0.006, lerp(-1.75, -2.05, u)));
  rede(S.voce, { braco: [0.12, 0.05, ...bracoAte(1, 300, lerp(560, 470, 1 - u))] }, t);
  rede(S.caixaP, { braco: [...bracoAte(-1, 200, lerp(470, 560, u)), ...bracoAte(1, 300, 520)], olhar: -0.2, boca: 0.2 * Math.abs(Math.sin(t * 5)) }, t);
});
/* P6: close no cartão: o dedo do caixa traz o selo, aperta, e o cartão ganha mais um selo */
const p6 = plano(6, montar, { pos: [0.0, 1.5, -1.5], alvo: [-0.04, 1.11, -1.96], mm: 32 }, (S, t, tl) => {
  base(S, t); S.moedas.forEach(m => m.position.y = -5);
  const desce = suave((tl - 0.2) / 0.55), sai = suave((tl - 1.05) / 0.4), colou = tl > 0.75;
  /* posição do 13º espaço no cartão (10 x 4) */
  const sx = -0.069, sz = -1.957; /* casa 13 (linha 2, coluna 3) do desenho de 1000 x 640 em 0,32 x 0,205 m */
  S.selo.visible = !colou; S.selo.position.set(lerp(sx + 0.05, sx, desce), lerp(1.2, 1.117, desce), lerp(sz - 0.08, sz, desce));
  S.cartao.material.map = colou ? S.cartaoB : S.cartaoA;
  S.dedo.visible = true; S.dedo.position.set(lerp(sx + 0.05, sx, desce) + 0.0, lerp(1.23, 1.15, desce) + 0.12 * sai, lerp(sz - 0.12, sz - 0.04, desce) - 0.1 * sai);
});
/* P7: travelling pela fila, de lado */
const p7 = plano(7, montar, { pos: [2.6, 1.5, 0.6], alvo: [0.2, 1.25, 1.2], mm: 30 }, (S, t) => base(S, t), {
  mover(c, tl, t, M) { const u = suave(tl / (M.fim - M.ini)); c.fov = 2 * Math.atan(18 / 30) * 180 / Math.PI; c.position.set(2.6, 1.5, lerp(0.2, 4.2, u)); c.lookAt(0.2, 1.25, lerp(0.8, 4.8, u)); } });
/* P8: o salão do alto, com a fila e os cartazes */
const p8 = plano(8, montar, { pos: [3.4, 3.7, 6.2], alvo: [-0.4, 1.0, -0.8], mm: 22 }, (S, t) => { base(S, t); rede(S.caixaP, { braco: [...bracoAte(-1, 200, 520), ...bracoAte(1, 300, 520)] }, t); rede(S.voce, {}, t); });
export const planos = [p5, p6, p7, p8];

/* Dentro da sua casa, montada uma vez: parede de barro, vigas, mesa de madeira, a tigela vazia, o lampião a óleo
   pendurado (luz forte, com halo) e o retrato do Mao na parede. Você e seus filhos sentados atrás da mesa, sempre nos
   mesmos lugares. Sem sangue, sem corpos: a fome aparece só na tigela vazia e no silêncio.
   S28: a tigela. S29: a família calada. S31: o retrato iluminado de vermelho ("Você sobreviveria?"). */
import * as THREE from 'three';
import * as T from './texturas.js';
import * as V from './texturas_vila.js';
import { plano, suave, clamp } from './luz.js';
import { ator, POSE } from './atores.js';
import { VOCE, FILHA, FILHO } from './elenco.js';
import { retratoMao, textura } from './desenhos.js';
import { chamas } from './mundo.js';

const MESA_Y = 0.74, PAREDE = -2.2;
function caixa(scene, w, h, d, mat, x, y, z) { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat); m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; scene.add(m); return m; }

let B = null;
function montar() {
  if (B) return B;
  const scene = new THREE.Scene(); scene.background = new THREE.Color('#120a06'); scene.fog = new THREE.FogExp2('#1a0f08', 0.03);
  const barro = T.material(T.repetir(T.rebocoClaro(13, '#a8865c'), 2, 1));
  const lado = V.material(V.repetir(V.adobe(21, [140, 98, 62]), 1.5, 1.2));
  const madeira = T.material(T.repetir(T.madeira(23, [96, 58, 30]), 2, 1), { roughness: 0.7 });
  const terra = V.material(V.repetir(V.terra(8, '#7a5a38'), 4, 4), { roughness: 1 });
  const chao = new THREE.Mesh(new THREE.PlaneGeometry(8, 8), terra); chao.rotation.x = -Math.PI / 2; chao.receiveShadow = true; scene.add(chao);
  caixa(scene, 7, 3.2, 0.2, barro, 0, 1.6, PAREDE - 0.1);
  for (const s of [-1, 1]) caixa(scene, 0.2, 3.2, 6, lado, s * 3.0, 1.6, 0.6);
  caixa(scene, 7, 0.2, 6, madeira, 0, 3.0, 0.6);
  for (let z = -1.8; z < 3; z += 0.9) caixa(scene, 6, 0.16, 0.16, madeira, 0, 2.82, z);
  /* esteira de palha pendurada e potes vazios na prateleira (parede de trás) */
  const palha = V.material(V.repetir(V.palha(12), 2, 3));
  caixa(scene, 0.9, 1.4, 0.03, palha, -2.1, 1.5, PAREDE + 0.02);
  caixa(scene, 1.4, 0.05, 0.3, madeira, 1.9, 1.55, PAREDE + 0.15);
  const ceramica = new THREE.MeshStandardMaterial({ color: '#7a4a2a', roughness: 0.6 });
  for (const [x, rr, h] of [[1.5, 0.12, 0.28], [1.85, 0.1, 0.22], [2.2, 0.14, 0.32]]) { const m = new THREE.Mesh(new THREE.CylinderGeometry(rr * 0.7, rr, h, 16), ceramica); m.position.set(x, 1.575 + h / 2, PAREDE + 0.15); m.castShadow = true; scene.add(m); }
  /* retrato do Mao na parede */
  const ret = new THREE.Mesh(new THREE.PlaneGeometry(0.62, 0.83), new THREE.MeshStandardMaterial({ map: textura(retratoMao()), roughness: 0.5, emissive: new THREE.Color('#ffffff'), emissiveMap: null, emissiveIntensity: 0 }));
  ret.position.set(0.05, 1.82, PAREDE + 0.012); scene.add(ret); ret.material.emissiveMap = ret.material.map;
  /* mesa, bancos e a tigela vazia (porcelana com faixa azul) */
  caixa(scene, 1.5, 0.06, 0.8, madeira, 0, MESA_Y - 0.03, 0);
  for (const [x, z] of [[-0.68, -0.34], [0.68, -0.34], [-0.68, 0.34], [0.68, 0.34]]) caixa(scene, 0.07, MESA_Y - 0.06, 0.07, madeira, x, (MESA_Y - 0.06) / 2, z);
  caixa(scene, 1.6, 0.05, 0.3, madeira, 0, 0.45, -0.75);
  const perfil = [[0.02, 0], [0.05, 0.002], [0.055, 0.01], [0.09, 0.03], [0.115, 0.06], [0.125, 0.075], [0.12, 0.078], [0.108, 0.064], [0.08, 0.035], [0.0, 0.02]].map(([x, y]) => new THREE.Vector2(x, y));
  const cvT = document.createElement('canvas'); cvT.width = 64; cvT.height = 64; const ct = cvT.getContext('2d'); ct.fillStyle = '#f2ede2'; ct.fillRect(0, 0, 64, 64); ct.fillStyle = '#2f55a0'; ct.fillRect(0, 14, 64, 6); ct.fillRect(0, 26, 64, 2);
  const tigela = new THREE.Mesh(new THREE.LatheGeometry(perfil, 40), new THREE.MeshStandardMaterial({ map: textura(cvT), roughness: 0.25, side: THREE.DoubleSide })); tigela.position.set(0.12, MESA_Y, 0.12); tigela.castShadow = tigela.receiveShadow = true; scene.add(tigela);
  const pauzinhos = new THREE.Group(); pauzinhos.position.set(0.36, MESA_Y + 0.008, 0.16); pauzinhos.rotation.y = 0.3; scene.add(pauzinhos);
  for (const dz of [-0.012, 0.012]) { const p = new THREE.Mesh(new THREE.CylinderGeometry(0.004, 0.006, 0.24, 6), madeira); p.rotation.z = Math.PI / 2; p.position.z = dz; pauzinhos.add(p); }
  /* lampião a óleo pendurado sobre a mesa */
  const lamp = new THREE.Group(); lamp.position.set(-0.15, 1.95, 0.05); scene.add(lamp);
  const vidro = new THREE.Mesh(new THREE.SphereGeometry(0.08, 16, 12), new THREE.MeshStandardMaterial({ color: '#fff0c0', emissive: new THREE.Color('#ffb04a'), emissiveIntensity: 2.6, roughness: 0.2, transparent: true, opacity: 0.9 })); vidro.scale.y = 1.4; lamp.add(vidro);
  const latao = new THREE.MeshStandardMaterial({ color: '#8a6a2a', metalness: 0.8, roughness: 0.35 });
  const basel = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.09, 0.07, 16), latao); basel.position.y = -0.13; lamp.add(basel);
  const fio = new THREE.Mesh(new THREE.CylinderGeometry(0.005, 0.005, 0.95, 4), latao); fio.position.y = 0.55; lamp.add(fio);
  const fg = new THREE.Group(); fg.position.y = -0.06; lamp.add(fg); const ch = chamas(fg, 2, { raio: 0.004, alto: 0.09, cor: 2.4 });
  const luz = new THREE.PointLight('#ffb25a', 5, 9, 1.4); luz.castShadow = true; luz.shadow.mapSize.set(1024, 1024); luz.shadow.bias = -0.002; luz.position.y = -0.02; lamp.add(luz);
  const hemi = new THREE.HemisphereLight('#7a6050', '#2a1a10', 0.7); scene.add(hemi);
  /* luz vermelha do fim, só no retrato */
  const verm = new THREE.SpotLight('#ff2a1a', 0, 6, 0.32, 0.6, 1.2); verm.position.set(0.05, 2.6, 0.8); verm.target = ret; scene.add(verm);
  const atores = {
    voce: ator(scene, { ...VOCE, sentado: true }, [-0.5, -0.72], { altura: 1.7, res: 1.2, y: -0.16 }),
    filha: ator(scene, { ...FILHA, sentado: true }, [0.08, -0.76], { altura: 1.3, res: 1.2, y: -0.06 }),
    filho: ator(scene, { ...FILHO, sentado: true }, [0.62, -0.72], { altura: 1.38, res: 1.2, y: -0.08 }),
  };
  B = { scene, ret, luz, vidro, ch, hemi, verm, atores, visual: { bloom: { forca: 0.7, raio: 0.55, limiar: 0.9 }, vinheta: 0.5 },
    atualizar(cam) { for (const a of Object.values(atores)) a.atualizar(cam); } };
  return B;
}
function estado(b, t) {
  b.scene.userData.exposicao = 1.25; b.ch.animar(t, 1); const fl = 1 + 0.06 * Math.sin(t * 11) + 0.04 * Math.sin(t * 23);
  b.luz.intensity = 5 * fl; b.vidro.material.emissiveIntensity = 2.6 * fl; b.hemi.intensity = 0.7; b.verm.intensity = 0; b.ret.material.emissiveIntensity = 0;
  for (const a of Object.values(b.atores)) a.pose(POSE.maosMesa());
}
const pk = (nome, ini, fim, cam, animar, op) => plano(nome, ini, fim, montar, cam, animar, op);
export const casaPlanos = [
  /* S28 "A fome de 59 a 61": a tigela vazia sob o lampião */
  pk('S28', 51.7, 55.0, { pos: [0.08, 1.14, 1.4], alvo: [0.05, 0.9, 0.05], mm: 33, molde: 35, pivo: [505, 1000] }, (b, t) => estado(b, t)),
  /* S29 "mata de 15 a 45 milhões de pessoas, segundo as estimativas": a família calada, câmera lenta */
  pk('S29', 55.0, 58.8, { pos: [0.1, 1.15, 2.9], alvo: [0.05, 1.05, -0.6], mm: 30, molde: 36, zoom: 6 }, (b, t) => estado(b, t)),
  /* S31 "Você sobreviveria?": o retrato na parede, iluminado de vermelho; o resto apaga */
  pk('S31', 61.95, 64.74, { pos: [0.05, 1.7, -0.2], alvo: [0.05, 1.78, PAREDE], mm: 35, molde: 37, pivo: [505, 900] }, (b, t, tl) => { estado(b, t);
    const v = suave(tl / 0.9); b.luz.intensity *= 1 - 0.85 * v; b.vidro.material.emissiveIntensity *= 1 - 0.7 * v; b.hemi.intensity = 0.7 * (1 - 0.7 * v);
    b.verm.intensity = 30 * v; b.ret.material.emissive.set('#ff3020'); b.ret.material.emissiveIntensity = 0.35 * v; }),
];

/* O quintal da vila, montado UMA vez: casa de adobe com telhado de telha, cartazes, lanterna vermelha, árvore com ninho,
   poste do alto-falante, cesto de grão e (a partir da noite do aço) a fornalha. Você, o vizinho, a filha e o filho
   ficam sempre nos mesmos lugares; só a câmera e a hora do dia mudam.
   Planos: S3–S12, S17, S20–S26, S30a, S30b. */
import * as THREE from 'three';
import * as T from './texturas.js';
import * as V from './texturas_vila.js';
import { plano, suave, clamp } from './luz.js';
import { ator, POSE } from './atores.js';
import { VOCE, VIZINHO, FILHA, FILHO } from './elenco.js';
import { cartazPragas, cartazAco, remendoPercevejo, tela, textura } from './desenhos.js';
import { luzes, clima, bando, chamas, faiscas, lanterna, cartaz, enq } from './mundo.js';

const P = { voce: [-0.9, 0.6], vizinho: [1.3, 0.3], filha: [0.3, -1.6], filho: [-2.6, -1.0] };
const FORNO = [-1.9, 0, 0.0], POSTE = [3.2, -1.0], ARV = [-3.2, -1.5], CESTO = [1.6, -2.6];
const NINHO = new THREE.Vector3(-2.75, 2.72, -1.25);
const GALHO = [new THREE.Vector3(-3.0, 3.0, -1.4), new THREE.Vector3(-1.9, 3.9, -1.0)];
const CARTAZ = { x: -1.8, y: 1.6, z: -3.965, w: 0.75, h: 1.0625 };
const CEL = (() => { const c = { x: 400, y: 682, w: 330, h: 380 }; return { x: CARTAZ.x + ((c.x + c.w / 2) / 768 - 0.5) * CARTAZ.w, y: CARTAZ.y + (0.5 - (c.y + c.h / 2) / 1088) * CARTAZ.h, w: c.w / 768 * CARTAZ.w, h: c.h / 1088 * CARTAZ.h }; })();

function caixa(scene, w, h, d, mat, x, y, z, ry = 0) { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat); m.position.set(x, y, z); m.rotation.y = ry; m.castShadow = m.receiveShadow = true; scene.add(m); return m; }
function cil(scene, r1, r2, h, mat, x, y, z, seg = 16) { const m = new THREE.Mesh(new THREE.CylinderGeometry(r1, r2, h, seg), mat); m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; scene.add(m); return m; }
function barra(scene, a, b, r, mat) { const d = new THREE.Vector3().subVectors(b, a), m = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.7, r, d.length(), 8), mat);
  m.position.copy(a).addScaledVector(d, 0.5); m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()); m.castShadow = m.receiveShadow = true; scene.add(m); return m; }

/* dísticos vermelhos da porta (五谷丰登 / 六畜兴旺 = colheita farta / criação forte) */
function disticoTex(texto, vertical = true) {
  const cv = vertical ? tela(128, 768) : tela(512, 128), c = cv.getContext('2d');
  c.fillStyle = '#d4201a'; c.fillRect(0, 0, cv.width, cv.height); c.strokeStyle = '#f2c230'; c.lineWidth = 6; c.strokeRect(6, 6, cv.width - 12, cv.height - 12);
  c.fillStyle = '#1a0c08'; c.font = '900 100px "Microsoft YaHei", SimHei, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
  [...texto].forEach((ch, i) => vertical ? c.fillText(ch, 64, 100 + i * 180) : c.fillText(ch, 70 + i * 124, 68));
  return textura(cv);
}
function janelaTex() {
  const cv = tela(256, 256), c = cv.getContext('2d'); c.fillStyle = '#f1e6c8'; c.fillRect(0, 0, 256, 256);
  c.strokeStyle = '#4a2c18'; c.lineWidth = 12; for (let i = 0; i <= 8; i++) { c.beginPath(); c.moveTo(i * 32, 0); c.lineTo(i * 32, 256); c.stroke(); c.beginPath(); c.moveTo(0, i * 32); c.lineTo(256, i * 32); c.stroke(); }
  c.lineWidth = 8; c.beginPath(); c.moveTo(0, 0); c.lineTo(256, 256); c.moveTo(256, 0); c.lineTo(0, 256); c.stroke(); c.strokeStyle = '#2a180c'; c.lineWidth = 22; c.strokeRect(0, 0, 256, 256);
  return textura(cv);
}
function graosTex() { const cv = tela(256, 256), c = cv.getContext('2d'), r = T.rng(77); c.fillStyle = '#c99a3a'; c.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 1600; i++) { const v = 0.8 + r() * 0.4; c.fillStyle = `rgb(${236 * v | 0},${196 * v | 0},${96 * v | 0})`; c.beginPath(); c.ellipse(r() * 256, r() * 256, 4, 2.4, r() * 3, 0, 7); c.fill(); }
  return textura(cv); }
function bolhasTex() { const cv = tela(512, 512), c = cv.getContext('2d'), r = T.rng(66); c.fillStyle = '#ffffff'; c.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 160; i++) { const x = r() * 512, y = r() * 512, s = 4 + r() * 22; c.fillStyle = '#101010'; c.beginPath(); c.arc(x, y, s, 0, 7); c.fill(); c.strokeStyle = '#8a8a8a'; c.lineWidth = 2; c.beginPath(); c.arc(x - 1, y - 1, s + 1.5, 3.5, 5.6); c.stroke(); }
  return textura(cv); }

/* casa simples (fundo da vila) */
function casaFundo(scene, x, z, ry, mats, s = 1) {
  const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; g.scale.setScalar(s); scene.add(g);
  const p = new THREE.Mesh(new THREE.BoxGeometry(7, 2.8, 4), mats.adobe); p.position.y = 1.4; p.castShadow = p.receiveShadow = true; g.add(p);
  for (const sgn of [-1, 1]) { const t = new THREE.Mesh(new THREE.BoxGeometry(7.6, 2.6, 0.1), mats.telha); t.position.set(0, 3.3, sgn * 1.15); t.rotation.x = sgn * -1.12; t.castShadow = true; g.add(t); }
  const porta = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 1.9), mats.madeira); porta.position.set(0.6, 0.95, 2.01); g.add(porta);
  return g;
}

let B = null;
export function montarVila() {
  if (B) return B;
  const scene = new THREE.Scene(); scene.fog = new THREE.FogExp2('#d9dfe2', 0.012);
  const L = luzes(scene, { alvo: [0, 0, -1], area: 9 });
  const mats = {
    terra: V.material(V.repetir(V.terra(3), 30, 30), { roughness: 1 }),
    adobe: V.material(V.repetir(V.adobe(5), 3.75, 1.25)),
    adobeFundo: V.material(V.repetir(V.adobe(9, [160, 116, 76]), 2.5, 1)),
    telha: V.material(V.repetir(V.telha(8), 3, 1), { roughness: 0.7 }),
    madeira: T.material(T.repetir(T.madeira(23, [92, 56, 30]), 1, 2), { roughness: 0.8 }),
    casca: T.material(T.repetir(T.madeira(29, [70, 50, 34]), 1, 3), { roughness: 0.95 }),
    pedra: T.material(T.repetir(T.pedras(4, 14), 6, 0.4), { roughness: 0.9 }),
    palha: V.material(V.repetir(V.palha(12), 3, 1)),
    tijolo: V.material(V.repetir(V.adobe(15, [150, 70, 42]), 0.6, 0.12)),
    metal: new THREE.MeshStandardMaterial({ color: '#8a9096', roughness: 0.35, metalness: 0.85 }),
    folha: new THREE.MeshStandardMaterial({ color: '#4f7a32', roughness: 0.85, flatShading: true }),
  };
  mats.adobeFundo.map && (mats.adobeFundo = mats.adobeFundo);
  /* chão */
  const chao = new THREE.Mesh(new THREE.PlaneGeometry(120, 120), mats.terra); chao.rotation.x = -Math.PI / 2; chao.receiveShadow = true; scene.add(chao);
  /* casa principal: fachada em z = -4 */
  caixa(scene, 9, 3, 4, mats.adobe, 0, 1.5, -6);
  caixa(scene, 9.06, 0.42, 4.06, mats.pedra, 0, 0.21, -6);
  caixa(scene, 9.2, 0.36, 0.1, mats.madeira, 0, 3.17, -3.97);
  for (const sgn of [-1, 1]) { const t = caixa(scene, 9.8, 3.0, 0.12, mats.telha, 0, 3.65, sgn > 0 ? -4.65 : -7.35); t.rotation.x = sgn * -(Math.PI / 2 - 0.449); }
  caixa(scene, 10, 0.2, 0.26, new THREE.MeshStandardMaterial({ color: '#3e4246', roughness: 0.6 }), 0, 4.36, -6);
  for (const sx of [-1, 1]) { const o = caixa(scene, 0.5, 0.14, 0.2, new THREE.MeshStandardMaterial({ color: '#3e4246' }), sx * 5.05, 4.48, -6); o.rotation.z = sx * 0.5; }
  const tri = new THREE.Shape([new THREE.Vector2(-2, 0), new THREE.Vector2(2, 0), new THREE.Vector2(0, 1.34)]);
  for (const sx of [-1, 1]) { const m = new THREE.Mesh(new THREE.ShapeGeometry(tri), mats.adobe); m.position.set(sx * 4.5, 3.0, -6); m.rotation.y = sx * Math.PI / 2; m.castShadow = true; scene.add(m); }
  for (let x = -4.6; x <= 4.6; x += 0.42) cil(scene, 0.05, 0.05, 0.5, mats.madeira, x, 3.0, -3.55, 8).rotation.x = Math.PI / 2 - 0.45;
  /* porta, dísticos, janela */
  caixa(scene, 1.1, 2.2, 0.1, mats.madeira, 0.8, 1.1, -3.97);
  const porta = new THREE.Mesh(new THREE.PlaneGeometry(0.92, 2.04), T.material(T.repetir(T.madeira(31, [110, 62, 30]), 1, 1), { roughness: 0.7 })); porta.position.set(0.8, 1.02, -3.915); porta.receiveShadow = true; scene.add(porta);
  for (const [dx, txt] of [[-0.68, '五谷丰登'], [0.68, '六畜兴旺']]) { const d = new THREE.Mesh(new THREE.PlaneGeometry(0.2, 1.2), new THREE.MeshStandardMaterial({ map: disticoTex(txt), roughness: 0.7 })); d.position.set(0.8 + dx, 1.25, -3.93); scene.add(d); }
  const top = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 0.22), new THREE.MeshStandardMaterial({ map: disticoTex('丰收年', false), roughness: 0.7 })); top.position.set(0.8, 2.36, -3.91); scene.add(top);
  const jan = new THREE.Mesh(new THREE.PlaneGeometry(0.95, 0.85), new THREE.MeshStandardMaterial({ map: janelaTex(), roughness: 0.8, emissive: new THREE.Color('#ffb060'), emissiveIntensity: 0 })); jan.position.set(-3.5, 1.65, -3.95); scene.add(jan);
  /* cartazes: quatro pragas (sempre), aço (desde a noite do aço), remendo do percevejo (1960) */
  const cp = cartazPragas(); cartaz(scene, cp.cv, { w: CARTAZ.w, h: CARTAZ.h, pos: [CARTAZ.x, CARTAZ.y, CARTAZ.z] });
  const aco = cartaz(scene, cartazAco(), { w: CARTAZ.w, h: CARTAZ.h, pos: [2.4, CARTAZ.y, CARTAZ.z] });
  const remendo = new THREE.Mesh(new THREE.PlaneGeometry(CEL.w * 1.08, CEL.h * 1.08), new THREE.MeshStandardMaterial({ map: textura(remendoPercevejo()), roughness: 0.7 })); scene.add(remendo);
  const lant = lanterna(scene, [-0.25, 2.62, -3.5]);
  /* casas do fundo, muros, palheiros, morros */
  casaFundo(scene, -10, -11, 0.5, { adobe: mats.adobeFundo, telha: mats.telha, madeira: mats.madeira });
  casaFundo(scene, 9.5, -12, -0.4, { adobe: mats.adobeFundo, telha: mats.telha, madeira: mats.madeira });
  casaFundo(scene, 1, -18, 0.1, { adobe: mats.adobeFundo, telha: mats.telha, madeira: mats.madeira }, 1.1);
  caixa(scene, 0.4, 1.3, 9, mats.adobeFundo, -6.2, 0.65, 0);
  for (let z = -3.5; z <= 4; z += 0.18) cil(scene, 0.03, 0.035, 1.5 + 0.1 * Math.sin(z * 7), mats.palha, 5.6, 0.75, z, 6);
  for (const [x, z] of [[4.6, -3.2], [-5.0, -2.4]]) { cil(scene, 0.75, 0.85, 1.0, mats.palha, x, 0.5, z, 20); const c = new THREE.Mesh(new THREE.ConeGeometry(0.85, 1.0, 20), mats.palha); c.position.set(x, 1.5, z); c.castShadow = true; scene.add(c); }
  for (const [x, z, s, cor] of [[-40, -80, 30, '#6f8a62'], [10, -95, 38, '#7f9a74'], [55, -75, 26, '#6a845e'], [-75, -60, 22, '#7a9270']]) { const m = new THREE.Mesh(new THREE.SphereGeometry(1, 24, 12), new THREE.MeshStandardMaterial({ color: cor, roughness: 1 })); m.scale.set(s * 1.6, s * 0.6, s); m.position.set(x, -s * 0.2, z); scene.add(m); }
  for (let i = 0; i < 18; i++) { const x = -30 + i * 3.6, z = -30 - (i % 3) * 3; const c = new THREE.Mesh(new THREE.ConeGeometry(1.3, 4 + (i % 4), 8), mats.folha); c.position.set(x, 2 + (i % 4) / 2, z); scene.add(c); }
  /* árvore com o ninho e um galho seco */
  cil(scene, 0.11, 0.19, 2.6, mats.casca, ARV[0], 1.3, ARV[1], 10);
  barra(scene, new THREE.Vector3(ARV[0], 2.1, ARV[1]), NINHO.clone().add(new THREE.Vector3(0.05, -0.06, 0)), 0.06, mats.casca);
  barra(scene, GALHO[0], GALHO[1], 0.045, mats.casca);
  barra(scene, GALHO[0].clone().lerp(GALHO[1], 0.6), GALHO[0].clone().lerp(GALHO[1], 0.6).add(new THREE.Vector3(0.1, 0.45, 0.1)), 0.02, mats.casca);
  barra(scene, new THREE.Vector3(ARV[0], 2.4, ARV[1]), new THREE.Vector3(ARV[0] - 0.6, 3.3, ARV[1] - 0.3), 0.07, mats.casca);
  barra(scene, new THREE.Vector3(ARV[0], 2.5, ARV[1]), GALHO[0], 0.07, mats.casca);
  const rr = T.rng(12);
  for (let i = 0; i < 9; i++) { const m = new THREE.Mesh(new THREE.IcosahedronGeometry(0.55 + rr() * 0.4, 1), mats.folha.clone()); m.material.color.offsetHSL((rr() - 0.5) * 0.04, 0, (rr() - 0.5) * 0.1);
    m.position.set(ARV[0] - 0.4 + (rr() - 0.5) * 1.4, 3.2 + rr() * 0.9, ARV[1] - 0.4 + (rr() - 0.5) * 1.0); m.castShadow = m.receiveShadow = true; scene.add(m); }
  const ninho = new THREE.Group(); ninho.position.copy(NINHO); scene.add(ninho);
  const palhaNinho = new THREE.MeshStandardMaterial({ color: '#8a6a3a', roughness: 1 });
  const tor = new THREE.Mesh(new THREE.TorusGeometry(0.13, 0.055, 8, 20), palhaNinho); tor.rotation.x = Math.PI / 2; tor.castShadow = true; ninho.add(tor);
  const fundoN = new THREE.Mesh(new THREE.SphereGeometry(0.14, 12, 8, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), palhaNinho); ninho.add(fundoN);
  for (let i = 0; i < 14; i++) { const g = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.006, 0.28, 3), palhaNinho); g.position.set((rr() - 0.5) * 0.2, (rr() - 0.5) * 0.06, (rr() - 0.5) * 0.2); g.rotation.set(rr() * 3, rr() * 3, Math.PI / 2); ninho.add(g); }
  /* vara de bambu do filho */
  const vara = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.024, 1, 8), new THREE.MeshStandardMaterial({ color: '#b8a24a', roughness: 0.6 })); vara.castShadow = true; scene.add(vara);
  /* poste e alto-falantes */
  cil(scene, 0.07, 0.1, 5.2, mats.madeira, POSTE[0], 2.6, POSTE[1], 10);
  caixa(scene, 0.9, 0.08, 0.08, mats.madeira, POSTE[0], 4.75, POSTE[1]);
  const cornetas = new THREE.Group(); cornetas.position.set(POSTE[0], 4.85, POSTE[1]); scene.add(cornetas);
  const geoC = new THREE.CylinderGeometry(0.3, 0.07, 0.7, 24, 1, true); geoC.translate(0, 0.35, 0);
  const matC = new THREE.MeshStandardMaterial({ color: '#c9ccd0', roughness: 0.4, metalness: 0.7, side: THREE.DoubleSide });
  const DIR1 = new THREE.Vector3(-0.42, -0.36, 0.83).normalize(), DIR2 = new THREE.Vector3(0.7, -0.3, 0.65).normalize();
  for (const d of [DIR1, DIR2]) { const m = new THREE.Mesh(geoC, matC); m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d); m.castShadow = true; cornetas.add(m);
    const tr = new THREE.Mesh(new THREE.SphereGeometry(0.1, 12, 8), matC); tr.position.copy(d).multiplyScalar(-0.04); cornetas.add(tr); }
  cil(scene, 0.12, 0.12, 0.06, mats.madeira, POSTE[0], 5.23, POSTE[1], 12);
  const BOCA = cornetas.position.clone().addScaledVector(DIR1, 0.72);
  const aneis = [0, 1, 2].map(() => { const m = new THREE.Mesh(new THREE.TorusGeometry(0.3, 0.014, 6, 40), new THREE.MeshBasicMaterial({ color: new THREE.Color(1.0, 0.82, 0.4), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false }));
    m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), DIR1); scene.add(m); return m; });
  /* cesto de grão na porta */
  const cesto = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.26, 0.38, 28, 1, true), new THREE.MeshStandardMaterial({ map: mats.palha.map, normalMap: mats.palha.normalMap, roughness: 0.9, side: THREE.DoubleSide })); cesto.position.set(CESTO[0], 0.19, CESTO[1]); cesto.castShadow = cesto.receiveShadow = true; scene.add(cesto);
  const graos = new THREE.Mesh(new THREE.CircleGeometry(0.33, 28), new THREE.MeshStandardMaterial({ map: graosTex(), roughness: 0.9 })); graos.rotation.x = -Math.PI / 2; graos.position.set(CESTO[0], 0.33, CESTO[1]); scene.add(graos);
  /* panela largada no chão (fim) */
  const panela = new THREE.Group(); panela.position.set(-0.4, 0, 1.0); scene.add(panela);
  const pm = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.14, 0.15, 24, 1, true), new THREE.MeshStandardMaterial({ color: '#5c6068', roughness: 0.4, metalness: 0.7, side: THREE.DoubleSide })); pm.rotation.z = 1.35; pm.position.y = 0.16; pm.castShadow = true; panela.add(pm);
  /* fornalha de quintal: 10 fiadas de tijolo, boca acesa, fogo em cima */
  const forno = new THREE.Group(); forno.position.set(...FORNO); scene.add(forno);
  const fiadas = []; for (let i = 0; i < 10; i++) { const r1 = 0.55 - 0.017 * (i + 1), r0 = 0.55 - 0.017 * i;
    const m = new THREE.Mesh(new THREE.CylinderGeometry(r1, r0, 0.16, 20, 1), mats.tijolo); m.position.y = 0.08 + i * 0.16; m.castShadow = m.receiveShadow = true; forno.add(m); fiadas.push(m); }
  const boca = new THREE.Mesh(new THREE.PlaneGeometry(0.3, 0.26), new THREE.MeshBasicMaterial({ color: new THREE.Color(3.2, 1.3, 0.35) })); boca.position.set(0, 0.2, 0.552); forno.add(boca);
  const topoFogo = new THREE.Mesh(new THREE.CircleGeometry(0.36, 20), new THREE.MeshBasicMaterial({ color: new THREE.Color(4, 1.7, 0.4) })); topoFogo.rotation.x = -Math.PI / 2; forno.add(topoFogo);
  const fogoG = new THREE.Group(); forno.add(fogoG); const fogo = chamas(fogoG, 7, { raio: 0.22, alto: 0.7, cor: 2.0 }); const fa = faiscas(fogoG, 60);
  const luzForno = new THREE.PointLight('#ff7a2a', 0, 9, 1.5); luzForno.castShadow = true; luzForno.shadow.mapSize.set(512, 512); luzForno.shadow.bias = -0.002; forno.add(luzForno);
  const pilha = new THREE.Group(); pilha.position.set(-2.75, 0, 0.75); scene.add(pilha);
  for (let i = 0; i < 9; i++) { const m = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.07, 0.12), mats.tijolo); m.position.set((i % 3 - 1) * 0.25, 0.035 + Math.floor(i / 3) * 0.072, (Math.floor(i / 3) % 2) * 0.03); m.castShadow = m.receiveShadow = true; pilha.add(m); }
  /* enxada 3D (voa para o fogo) */
  const enxada = new THREE.Group(); scene.add(enxada);
  const cabo = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.022, 1.1, 8), mats.madeira); cabo.position.y = 0.0; enxada.add(cabo);
  const lamina = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.16, 0.015), new THREE.MeshStandardMaterial({ color: '#6a6e76', roughness: 0.4, metalness: 0.8 })); lamina.position.set(0.09, 0.5, 0); enxada.add(lamina); enxada.traverse(m => m.castShadow = true);
  /* o ferro cheio de bolhas */
  const geoF = new THREE.IcosahedronGeometry(0.17, 5); const pf = geoF.attributes.position, rf = T.rng(44); const vv = new THREE.Vector3();
  for (let i = 0; i < pf.count; i++) { vv.fromBufferAttribute(pf, i); const n = 1 + 0.12 * Math.sin(vv.x * 31 + 1) * Math.cos(vv.z * 27) + 0.08 * Math.sin(vv.y * 45 + vv.x * 13); vv.multiplyScalar(n); vv.y *= 0.55; pf.setXYZ(i, vv.x, vv.y, vv.z); }
  geoF.computeVertexNormals();
  const tb = bolhasTex(); const ferroMat = new THREE.MeshStandardMaterial({ color: '#5a524c', roughness: 0.75, metalness: 0.5, map: tb, emissive: new THREE.Color('#ff5a10'), emissiveMap: tb, emissiveIntensity: 0, bumpMap: tb, bumpScale: 3 });
  const ferro = new THREE.Mesh(geoF, ferroMat); ferro.position.set(-1.38, 0.08, 0.62); ferro.castShadow = ferro.receiveShadow = true; scene.add(ferro);
  /* elenco */
  const atores = {
    voce: ator(scene, VOCE, P.voce, { altura: 1.7, res: 1.3 }),
    vizinho: ator(scene, VIZINHO, P.vizinho, { altura: 1.66, res: 1.2 }),
    filha: ator(scene, FILHA, P.filha, { altura: 1.3, res: 1.1 }),
    filho: ator(scene, FILHO, P.filho, { altura: 1.38, res: 1.1 }),
  };
  const aves = bando(scene, 10);
  B = { scene, L, mats, atores, aves, remendo, aco, lant, jan, ninho, vara, aneis, BOCA, forno, fiadas, boca, topoFogo, fogo, fa, fogoG, luzForno, pilha, enxada, ferro, ferroMat, panela, graos,
    visual: { bloom: { forca: 0.6, raio: 0.5, limiar: 0.95 }, vinheta: 0.45 },
    atualizar(cam) { for (const a of Object.values(atores)) a.atualizar(cam); aves.atualizar(cam); } };
  return B;
}

/* estado de cada fase da história (tudo que não é do plano volta ao normal a cada quadro) */
function fase(b, f, t) {
  const modo = f === 'noite' ? 'noite' : f === 'fim' ? 'nublado' : 'dia';
  clima(b.L, b.scene, modo);
  const comForno = ['noite', '1960', 'fim'].includes(f);
  b.forno.visible = comForno; b.pilha.visible = comForno; b.aco.visible = comForno; b.ferro.visible = ['1960', 'fim'].includes(f);
  b.fiadas.forEach(m => m.visible = true); b.topoFogo.visible = false; b.boca.visible = false; b.fogo.animar(t, 0); b.fa.animar(t, 0); b.luzForno.intensity = 0; b.luzForno.castShadow = false;
  b.ferroMat.emissiveIntensity = 0;
  b.remendo.visible = ['1960', 'fim'].includes(f); b.remendo.position.set(CEL.x, CEL.y, CARTAZ.z + 0.006); b.remendo.rotation.set(0, 0, 0.03); b.remendo.scale.setScalar(1);
  b.enxada.visible = false; b.vara.visible = false; b.panela.visible = f === 'fim'; b.graos.visible = true;
  b.aneis.forEach(m => m.visible = false); b.aves.esconder();
  b.ninho.position.copy(NINHO); b.ninho.rotation.set(0, 0, 0);
  if (!['antes'].includes(f)) { b.ninho.position.set(-2.95, 0.06, -0.85); b.ninho.rotation.set(0.4, 0, 2.4); }
  b.lant.papel.emissiveIntensity = modo === 'noite' ? 3.2 : modo === 'nublado' ? 1.2 : 2.4; b.lant.pl.intensity = modo === 'noite' ? 6 : 2;
  b.jan.material.emissiveIntensity = modo === 'noite' ? 0.9 : 0;
  if (f === 'noite') { b.luzForno.castShadow = true; b.L.sol.position.set(-6, 10, 6); } else b.L.sol.position.set(7, 11, 7);
  const A = b.atores; for (const a of Object.values(A)) { a.rumo = 0; a.pose(POSE.solto()); }
  if (f === 'fim') for (const a of Object.values(A)) a.pose(POSE.olharBaixo());
}
/* fogo da fornalha: k 0..1 */
function fogo(b, t, k) { b.topoFogo.visible = k > 0.01; b.boca.visible = k > 0.01; const topo = b.fiadas.filter(m => m.visible).length * 0.16;
  b.topoFogo.position.y = topo + 0.002; b.fogoG.position.y = topo; b.fogo.animar(t, k); b.fa.animar(t, k); b.luzForno.position.y = topo + 0.45; b.luzForno.intensity = k * (14 + 3 * Math.sin(t * 17) + 2 * Math.sin(t * 31)); }
/* bater panela e tambor (o barulho continua enquanto dura a caçada) */
function barulho(b, t) { b.atores.voce.pose(POSE.panela((t * 2.4) % 1)); b.atores.vizinho.pose(POSE.tambor((t * 2.0) % 1)); }
/* posição de um ponto no galho seco */
const noGalho = (u) => GALHO[0].clone().lerp(GALHO[1], u).add(new THREE.Vector3(0, 0.13, 0));

const VIL = () => montarVila();
const pv = (nome, ini, fim, cam, animar, op) => plano(nome, ini, fim, VIL, cam, animar, op);
const CAM_ALTO = { pos: [1.15, 3.85, 2.3], alvo: [3.05, 4.85, -1.0], mm: 40 };
const CAM_GERAL = { pos: [0.4, 1.85, 9.6], alvo: [0, 1.45, -2], mm: 28 };

export const vilaPlanos = [
  /* S3 "E ele declara guerra a um passarinho": alto-falante berra, o pardal pousado no poste se assusta */
  pv('S3', 4.05, 6.4, { ...CAM_ALTO, molde: 4, pivo: [505, 900] }, (b, t, tl) => { fase(b, 'antes', t);
    const voa = clamp((tl - 0.75) / 1.4), p0 = new THREE.Vector3(POSTE[0], 5.36, POSTE[1]);
    if (voa <= 0) b.aves.por(0, [p0.x, p0.y + 0.02 * Math.sin(tl * 20), p0.z], { estado: 'pousado', dir: [-1, 0, 0] });
    else b.aves.por(0, [p0.x - 2.2 * voa, p0.y + 0.9 * voa + 0.6 * voa * voa, p0.z + 0.4 * voa], { estado: 'voo', fase: tl * 9, dir: [-1, 0, 0] });
    b.aneis.forEach((m, i) => { const u = ((tl - 0.45 - i * 0.28) / 0.84); if (u < 0 || tl < 0.45) return; const v = u % 1; m.visible = true; m.position.copy(b.BOCA).addScaledVector(new THREE.Vector3(-0.42, -0.36, 0.83).normalize(), 0.15 + v * 0.7); m.scale.setScalar(1 + v * 1.3); m.material.opacity = 0.6 * (1 - v); });
  }),
  /* S4 "China, 1958": a vila de dia, todos no quintal, pardais no galho */
  pv('S4', 6.4, 8.95, { ...CAM_GERAL, molde: 3, zoom: -8 }, (b, t, tl) => { fase(b, 'antes', t);
    [0.35, 0.6, 0.82].forEach((u, i) => b.aves.por(i, noGalho(u).toArray(), { estado: 'pousado', dir: [i % 2 ? 1 : -1, 0, 0] }));
    for (let i = 3; i < 5; i++) b.aves.por(i, [-6 + (tl * 1.6 + i * 2.2) % 12, 4.6 + i * 0.3 + 0.2 * Math.sin(tl * 3 + i), -5], { fase: tl * 8 + i, dir: [1, 0, 0] });
    b.atores.filha.pose({ braco: [0.12, 0.05, 0.12, 0.05], olhar: 0.5 });
  }),
  /* S5 "Ratos, moscas, mosquitos e pardais": o cartaz das Quatro Pragas na parede */
  pv('S5', 8.95, 11.0, { pos: [-1.35, 1.55, -1.25], alvo: [-1.8, 1.48, -4], mm: 35, molde: 5, pivo: [505, 900] }, (b, t) => fase(b, 'antes', t)),
  /* S6 "o pardal come o grão do povo": fechado no pardal do cartaz */
  pv('S6', 11.0, 13.15, { pos: [CEL.x + 0.03, CEL.y + 0.02, CARTAZ.z + 0.95], alvo: [CEL.x, CEL.y - 0.07, CARTAZ.z], mm: 45, molde: 6, pivo: [505, 820] }, (b, t) => fase(b, 'antes', t)),
  /* S7 pardais bicando o cesto de grão na porta */
  pv('S7', 13.15, 15.65, { pos: [0.95, 1.0, -0.55], alvo: [1.72, 0.42, -2.75], mm: 35, molde: 7, pivo: [505, 1000] }, (b, t, tl) => { fase(b, 'antes', t);
    const pts = [[0.22, 0.02], [-0.2, 0.12], [0.05, -0.24], [-0.1, -0.2]];
    pts.forEach(([dx, dz], i) => { const bica = Math.max(0, Math.sin(tl * 7 + i * 1.7)); b.aves.por(i, [CESTO[0] + dx, 0.47 - 0.03 * bica, CESTO[1] + dz], { estado: 'pousado', dir: [i % 2 ? 1 : -1, 0, 0], tam: 0.2 }); });
    const ch = clamp(tl / 1.2); b.aves.por(4, [CESTO[0] + 1.6 - 1.45 * suave(ch), 0.5 + 1.1 * (1 - suave(ch)), CESTO[1] + 0.2], { estado: ch < 1 ? 'voo' : 'pousado', fase: tl * 9, dir: [-1, 0, 0], tam: 0.2 });
    for (let i = 5; i < 7; i++) b.aves.por(i, [CESTO[0] + (i - 5.5) * 0.5, 0.04, CESTO[1] + 0.35 + (i - 5) * 0.15], { estado: 'pousado', dir: [i % 2 ? 1 : -1, 0, 0], tam: 0.2 });
  }),
  /* S8 "Você bate panela" */
  pv('S8', 15.65, 16.95, { ...enq(P.voce, { yTopo: 470, mm: 35, ang: 0.18, dx: 0.25 }), molde: 8 }, (b, t) => { fase(b, 'antes', t); barulho(b, t); }),
  /* S9 "Seu vizinho, tambor" (você ainda batendo, à esquerda) */
  pv('S9', 16.95, 18.45, { ...enq(P.vizinho, { yTopo: 500, mm: 35, ang: -0.2, dx: -0.35 }), molde: 9 }, (b, t) => { fase(b, 'antes', t); barulho(b, t); }),
  /* S10 "Nenhum pardal pode pousar": o pardal tenta pousar na beira do telhado, a filha agita a bandeira, ele desvia */
  pv('S10', 18.45, 20.15, { pos: [-0.2, 0.95, 2.3], alvo: [0.0, 2.35, -4.5], mm: 28, molde: 10 }, (b, t, tl) => { fase(b, 'antes', t); barulho(b, t);
    b.atores.filha.pose(POSE.bandeira((t * 1.6) % 1));
    const u = clamp(tl / 1.6), ap = new THREE.Vector3(-0.3, 3.3, -3.4);
    const x = 3.5 - 3.8 * Math.min(u / 0.55, 1), y = 4.4 - 1.0 * suave(Math.min(u / 0.55, 1)) + (u > 0.55 ? 2.6 * (u - 0.55) * (u - 0.55) * 4 : 0);
    b.aves.por(0, [x - (u > 0.55 ? (u - 0.55) * 4 : 0), y, ap.z + (u > 0.55 ? (u - 0.55) * 2 : 0)], { fase: tl * (u > 0.45 ? 14 : 8), dir: [-1, u > 0.55 ? 1 : 0, 0], tam: 0.3 });
  }),
  /* S11 "Eles voam até cair de cansaço": bando cansado no céu; um desce em espiral para trás do telhado */
  pv('S11', 20.15, 22.5, { pos: [0.2, 1.5, 4.8], alvo: [0, 4.3, -6], mm: 28, molde: 11 }, (b, t, tl) => { fase(b, 'antes', t); barulho(b, t);
    for (let i = 0; i < 6; i++) b.aves.por(i, [-2.6 + i * 0.95 + tl * 0.4, 4.6 + 0.4 * Math.sin(i * 2.1) - 0.2 * tl, -2.6 - (i % 2) * 0.8], { estado: 'cansado', fase: tl * 2.5 + i * 0.3, dir: [1, 0, 0], tam: 0.3 });
    /* um deles desce cansado, em espiral, e pousa no chão na frente da família */
    const u = clamp((tl - 0.3) / 1.6), a = u * 7, s = suave(u);
    if (u < 1) b.aves.por(6, [0.3 + 0.5 * Math.cos(a) * (1 - s), 4.4 - 4.32 * s, -1.6 + 3.0 * s + 0.3 * Math.sin(a) * (1 - s)], { estado: 'cansado', fase: tl * 3, dir: [-Math.sin(a), 0, 0], tam: 0.32 });
    else b.aves.por(6, [0.3, 0.08, 1.4], { estado: 'pousado', dir: [1, 0, 0], tam: 0.32 });
  }),
  /* S12 "Seu filho derruba os ninhos": vara de bambu cutuca o ninho, que cai vazio */
  pv('S12', 22.5, 24.35, { pos: [-1.55, 0.95, 2.6], alvo: [-2.55, 1.75, -1.0], mm: 28, molde: 12 }, (b, t, tl) => { fase(b, 'antes', t); barulho(b, t);
    b.atores.filho.pose(POSE.vara(Math.sin(tl * 9) * 0.5 + 0.5));
    const mao = new THREE.Vector3(P.filho[0] + 0.05, 1.05, P.filho[1] + 0.02), cut = 0.1 * Math.max(0, Math.sin(tl * 9));
    const queda = clamp((tl - 0.85) / 0.55);
    const ponta = NINHO.clone().add(new THREE.Vector3(0.0, -0.08 + cut, 0));
    const d = new THREE.Vector3().subVectors(ponta, mao); b.vara.visible = true; b.vara.position.copy(mao).addScaledVector(d, 0.5); b.vara.scale.set(1, d.length(), 1); b.vara.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize());
    if (queda > 0) { b.ninho.position.set(NINHO.x - 0.2 * queda, NINHO.y - (NINHO.y - 0.06) * queda * queda, NINHO.z + 0.4 * queda); b.ninho.rotation.set(0.4 * queda, 0, 2.4 * queda); }
  }),
  /* S17 "Funciona. Quase não sobra pardal": o mesmo poste do começo, sem o pardal; um só, longe, indo embora */
  pv('S17', 31.15, 33.3, { ...CAM_ALTO, molde: 18, pivo: [505, 900] }, (b, t, tl) => { fase(b, 'depois', t);
    b.aves.por(0, [-2 - tl * 1.4, 7.2 + tl * 0.3, -9], { fase: tl * 7, dir: [-1, 0, 0], tam: 0.2 });
  }),
  /* S20 "Pela meta do aço": noite no quintal, cartaz do aço sob a lanterna */
  pv('S20', 37.4, 38.6, { pos: [1.85, 1.45, -1.55], alvo: [2.35, 1.5, -4], mm: 35, molde: 22, pivo: [505, 900] }, (b, t) => { fase(b, 'noite', t); b.fiadas.forEach((m, i) => m.visible = i < 3); fogo(b, t, 0.35); }),
  /* S21 "você ergue uma fornalha no quintal": você empilha tijolos, a fornalha cresce e acende */
  pv('S21', 38.6, 40.35, { pos: [-0.75, 1.05, 3.75], alvo: [-1.45, 0.95, 0.15], mm: 30, molde: 23 }, (b, t, tl) => { fase(b, 'noite', t);
    const u = clamp(tl / 1.6); b.fiadas.forEach((m, i) => m.visible = i < 4 + Math.floor(u * 6.99)); fogo(b, t, 0.4 + 0.6 * u);
    b.atores.voce.pose(POSE.tijolo((tl * 1.4) % 1));
  }),
  /* S22 "Lá dentro vai a sua enxada": você joga a enxada no fogo */
  pv('S22', 40.35, 42.1, { pos: [-0.35, 1.3, 3.9], alvo: [-1.35, 1.2, 0.25], mm: 30, molde: 24 }, (b, t, tl) => { fase(b, 'noite', t);
    const f = clamp(tl / 0.7); b.atores.voce.pose(POSE.jogar(f)); const voo = clamp((tl - 0.38) / 0.65);
    let k = 1; if (voo > 0 && voo < 1) { b.enxada.visible = true; const a = new THREE.Vector3(P.voce[0] + 0.12, 1.62, P.voce[1] + 0.05), z = new THREE.Vector3(FORNO[0], 1.75, FORNO[2]);
      b.enxada.position.lerpVectors(a, z, voo); b.enxada.position.y += 0.7 * Math.sin(voo * Math.PI); b.enxada.rotation.set(0.3, 0, 1.2 + voo * 6); }
    if (voo >= 1) k = 1 + 0.8 * Math.max(0, 1 - (tl - 1.03) / 0.5);
    fogo(b, t, k);
  }),
  /* S23 "Sai um ferro cheio de bolhas": o ferro saindo em brasa e esfriando, cheio de furos */
  pv('S23', 42.1, 43.85, { pos: [-1.12, 0.44, 1.25], alvo: [-1.42, 0.1, 0.6], mm: 45, molde: 25, pivo: [505, 960] }, (b, t, tl) => { fase(b, 'noite', t); fogo(b, t, 0.8);
    b.ferro.visible = true; b.ferroMat.emissiveIntensity = 2.6 * (1 - suave(tl / 1.75)) + 0.15; }),
  /* S24 "que não serve pra nada": você e o vizinho olham; o vizinho dá de ombros */
  pv('S24', 43.85, 45.4, { pos: [0.1, 0.95, 5.0], alvo: [0.1, 0.9, 0.3], mm: 28, molde: 27 }, (b, t, tl) => { fase(b, 'noite', t); fogo(b, t, 0.75);
    b.ferro.visible = true; b.ferroMat.emissiveIntensity = 0.15; b.atores.voce.pose(POSE.olharBaixo()); b.atores.vizinho.pose(tl > 0.5 ? POSE.ombros() : POSE.olharBaixo()); }),
  /* S25 "Em 1960, o pardal sai da lista. Entra o percevejo": o remendo é colado em cima do pardal */
  pv('S25', 45.4, 48.5, { pos: [-1.45, 1.42, -1.05], alvo: [-1.75, 1.42, -4], mm: 35, molde: 28, pivo: [505, 900] }, (b, t, tl) => { fase(b, '1960', t);
    const u = clamp((tl - 1.2) / 0.7), s = suave(u); b.remendo.visible = u > 0;
    b.remendo.position.set(CEL.x + 0.5 * (1 - s), CEL.y + 0.25 * (1 - s), CARTAZ.z + 0.006 + 0.3 * (1 - s)); b.remendo.rotation.set(0, -0.5 * (1 - s), 0.03 + 0.4 * (1 - s));
    b.remendo.scale.setScalar(1 + 0.04 * Math.sin(clamp((tl - 1.9) / 0.25) * Math.PI)); }),
  /* S26 fechado no percevejo */
  pv('S26', 48.5, 50.1, { pos: [CEL.x + 0.03, CEL.y + 0.02, CARTAZ.z + 0.95], alvo: [CEL.x, CEL.y - 0.07, CARTAZ.z], mm: 45, molde: 29, pivo: [505, 820] }, (b, t) => fase(b, '1960', t)),
  /* S30a "E na sua vila": a mesma vila, nublada, todos parados, panela no chão, nenhum pássaro */
  pv('S30a', 58.8, 60.35, { ...CAM_GERAL, molde: 31, zoom: 6 }, (b, t) => fase(b, 'fim', t)),
  /* S30b "ninguém ouve mais um passarinho": o galho seco vazio contra o céu */
  pv('S30b', 60.35, 61.95, { pos: [-1.1, 1.7, 2.1], alvo: [-2.35, 3.6, -1.15], mm: 40, molde: 32, pivo: [505, 900] }, (b, t) => fase(b, 'fim', t)),
];

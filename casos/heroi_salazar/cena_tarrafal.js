/* Campo do Tarrafal (Cabo Verde), sem pessoas: P24 portão com arame farpado e letreiro "TARRAFAL · CABO VERDE" sob sol forte;
   P25 a "frigideira" (cela de concreto no calor); P26 placa de pedra com flores (respeito, sem piada).
   Escala (erro 7): muro 3 m, portão 3,2 m de vão, frigideira 4 x 2,4 m, placa 1 x 0,76 m. */
import * as THREE from 'three';
import * as T from './texturas.js';
import { plano, suave } from './luz.js';
import { caixaEm, emissor, tela, texDe, papel, placaTarrafal } from './objetos.js';

let K = null;
function texto(c, s, x, y, f, cor, max) { c.font = f; c.fillStyle = cor; c.fillText(s, x, y, max); }
function arame(n = 24) {
  const W = 2048, H = 128, cv = tela(W, H), c = cv.getContext('2d'); c.strokeStyle = '#2a2622'; c.lineCap = 'round';
  for (const y of [28, 64, 100]) { c.lineWidth = 4; c.beginPath(); for (let x = 0; x <= W; x += 16) c.lineTo(x, y + Math.sin(x * 0.05 + y) * 3); c.stroke();
    c.lineWidth = 3; for (let x = 20; x < W; x += 64) { c.beginPath(); c.moveTo(x - 9, y - 9); c.lineTo(x + 9, y + 9); c.moveTo(x + 9, y - 9); c.lineTo(x - 9, y + 9); c.stroke(); } }
  const t = texDe(cv); t.wrapS = THREE.RepeatWrapping; t.repeat.set(n / 8, 1); return t;
}
function letreiro() {
  const W = 1024, H = 220, cv = tela(W, H), c = cv.getContext('2d');
  c.fillStyle = '#1c1a16'; c.fillRect(0, 0, W, H); c.strokeStyle = '#c9b88a'; c.lineWidth = 10; c.strokeRect(8, 8, W - 16, H - 16);
  c.textAlign = 'center'; c.textBaseline = 'middle';
  texto(c, 'TARRAFAL', W / 2, 92, '900 120px Poppins', '#f4ead0', 960); texto(c, 'CABO VERDE', W / 2, 178, '700 50px Poppins', '#e0c890', 960);
  return texDe(cv);
}
function ceuTex() {
  const cv = tela(64, 512), c = cv.getContext('2d'), g = c.createLinearGradient(0, 0, 0, 512);
  g.addColorStop(0, '#2a78d8'); g.addColorStop(0.55, '#8cc4f0'); g.addColorStop(1, '#f2e2c0'); c.fillStyle = g; c.fillRect(0, 0, 64, 512); return texDe(cv);
}
function serra() {
  const W = 2048, H = 512, cv = tela(W, H), c = cv.getContext('2d'), r = T.rng(81);
  for (const [cor, base, amp] of [['#b49a7a', 330, 220], ['#8a6e52', 400, 150]]) { c.fillStyle = cor; c.beginPath(); c.moveTo(0, H);
    for (let x = 0; x <= W; x += 32) c.lineTo(x, base - amp * (0.5 + 0.5 * Math.sin(x * 0.004 + base)) * (0.7 + 0.3 * r())); c.lineTo(W, H); c.fill(); }
  return texDe(cv);
}
function montar() {
  if (K) return K;
  const scene = new THREE.Scene();
  const caixa = caixaEm(scene);
  const ceu = new THREE.Mesh(new THREE.SphereGeometry(120, 32, 16), new THREE.MeshBasicMaterial({ map: ceuTex(), side: THREE.BackSide, color: new THREE.Color(1.15, 1.15, 1.15) })); scene.add(ceu);
  scene.fog = new THREE.Fog('#e8dcc0', 30, 110);
  const serraM = new THREE.Mesh(new THREE.PlaneGeometry(160, 40), new THREE.MeshBasicMaterial({ map: serra(), transparent: true })); serraM.position.set(0, 12, -70); scene.add(serraM);
  /* chão de terra seca e pedras */
  const chao = new THREE.Mesh(new THREE.PlaneGeometry(80, 80), T.material(T.repetir(T.rebocoClaro(83, '#b8935e'), 16, 16), { roughness: 1 }));
  chao.rotation.x = -Math.PI / 2; chao.receiveShadow = true; scene.add(chao);
  /* muro de pedra caiado com arame farpado em cima */
  const muro = T.material(T.repetir(T.rebocoClaro(85, '#d8cdb4'), 8, 1), { roughness: 0.95 });
  caixa(12, 3, 0.5, muro, -7.6, 1.5, -4); caixa(12, 3, 0.5, muro, 7.6, 1.5, -4);
  const arM = new THREE.MeshStandardMaterial({ map: arame(24), transparent: true, alphaTest: 0.3, side: THREE.DoubleSide, roughness: 0.6 });
  for (const x of [-7.6, 7.6]) { const a = new THREE.Mesh(new THREE.PlaneGeometry(12, 0.75), arM); a.position.set(x, 3.4, -4); a.castShadow = true; scene.add(a); }
  for (let x = -13; x <= 13; x += 2) if (Math.abs(x) > 1.4) caixa(0.06, 0.9, 0.06, new THREE.MeshStandardMaterial({ color: '#3a3026' }), x, 3.4, -4);
  /* portão: pilares, grade de ferro, letreiro no alto */
  const pilar = T.material(T.repetir(T.rebocoClaro(87, '#e8e0cc'), 1, 2));
  for (const x of [-1.85, 1.85]) caixa(0.6, 3.8, 0.7, pilar, x, 1.9, -4);
  caixa(4.3, 0.5, 0.5, pilar, 0, 4.05, -4);
  const placaL = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 0.69), papel(letreiro(), 0.12)); placaL.position.set(0, 4.05, -3.74); scene.add(placaL);
  const ferro = new THREE.MeshStandardMaterial({ color: '#2a2a24', metalness: 0.7, roughness: 0.45 });
  const portao = new THREE.Group(); portao.position.set(0, 0, -4); scene.add(portao); const pc = caixaEm(portao);
  for (let i = 0; i <= 14; i++) pc(0.04, 2.9, 0.04, ferro, -1.55 + i * 0.22, 1.5, 0);
  for (const y of [0.3, 1.5, 2.85]) pc(3.1, 0.07, 0.05, ferro, 0, y, 0);
  const arP = new THREE.Mesh(new THREE.PlaneGeometry(3.1, 0.6), new THREE.MeshStandardMaterial({ map: arame(4), transparent: true, alphaTest: 0.3, side: THREE.DoubleSide })); arP.position.set(0, 3.25, 0); portao.add(arP);
  /* lá dentro: barracões caiados de telhado vermelho e torre de vigia */
  const telha = new THREE.MeshStandardMaterial({ color: '#a8482a', roughness: 0.8 });
  for (const [x, z] of [[-4, -10], [3.5, -12], [-1, -16]]) { caixa(5, 2.6, 3, pilar, x, 1.3, z); caixa(5.3, 0.25, 3.4, telha, x, 2.7, z); }
  const torre = new THREE.Group(); torre.position.set(5.5, 0, -7); scene.add(torre); const tc = caixaEm(torre); const pau = T.material(T.madeira(89, [96, 70, 44]));
  for (const [a, b] of [[-0.6, -0.6], [0.6, -0.6], [-0.6, 0.6], [0.6, 0.6]]) tc(0.12, 5, 0.12, pau, a, 2.5, b);
  tc(1.7, 0.12, 1.7, pau, 0, 5, 0); tc(1.8, 0.9, 0.08, pau, 0, 5.5, 0.85); tc(2, 0.15, 2, telha, 0, 6.4, 0); for (const [a, b] of [[-0.85, -0.85], [0.85, -0.85], [-0.85, 0.85], [0.85, 0.85]]) tc(0.06, 1.3, 0.06, pau, a, 5.7, b);
  /* poste de cerca com arame no primeiro plano (camada desfocada do P24) */
  caixa(0.14, 2.4, 0.14, pau, -1.15, 1.2, 1.6);
  const arF = new THREE.Mesh(new THREE.PlaneGeometry(3, 0.7), arM); arF.position.set(-2.4, 1.9, 1.6); scene.add(arF);
  /* a "frigideira": bloco baixo de concreto, porta de ferro e frestas mínimas, no sol */
  const conc = T.material(T.repetir(T.rebocoClaro(91, '#b9a98a'), 2, 1), { roughness: 0.95 });
  caixa(4.2, 2.4, 2.6, conc, 9.5, 1.2, -1.6); caixa(4.5, 0.2, 2.9, conc, 9.5, 2.5, -1.6);
  caixa(0.9, 1.9, 0.06, new THREE.MeshStandardMaterial({ color: '#3a2a20', metalness: 0.6, roughness: 0.5 }), 9.5, 0.95, -0.28);
  for (const x of [8.3, 10.7]) caixa(0.4, 0.07, 0.04, new THREE.MeshBasicMaterial({ color: '#050505' }), x, 2.1, -0.28);
  const placaF = (() => { const cv = tela(512, 128), c = cv.getContext('2d'); c.fillStyle = '#e8dcc0'; c.fillRect(0, 0, 512, 128); c.textAlign = 'center'; c.textBaseline = 'middle'; texto(c, '"FRIGIDEIRA"', 256, 66, '900 64px Poppins', '#5a1a14', 480); return texDe(cv); })();
  const pF = new THREE.Mesh(new THREE.PlaneGeometry(1.2, 0.3), papel(placaF, 0.1)); pF.position.set(9.5, 2.75, -0.18); scene.add(pF);
  /* memorial: placa de pedra com flores (sem pessoas) */
  caixa(3, 2.4, 0.5, muro, -9, 1.2, -3.2);
  const placa = new THREE.Mesh(new THREE.PlaneGeometry(1.0, 0.76), papel(placaTarrafal(), 0.08)); placa.position.set(-9, 1.55, -2.94); scene.add(placa);
  caixa(1.6, 0.12, 0.4, muro, -9, 0.9, -2.8);
  const flores = (x, y, z, n, s = 1) => { const g = new THREE.Group(); g.position.set(x, y, z); scene.add(g); const r = T.rng(Math.round(x * 10 + z * 7));
    for (let i = 0; i < n; i++) { const a = r() * 6.28, d = r() * 0.12 * s, h = (0.25 + r() * 0.2) * s;
      const caule = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.006, h, 5), new THREE.MeshStandardMaterial({ color: '#3a6a2a' })); caule.position.set(Math.cos(a) * d, h / 2, Math.sin(a) * d); g.add(caule);
      const fl = new THREE.Mesh(new THREE.SphereGeometry(0.035 * s, 10, 8), new THREE.MeshStandardMaterial({ color: ['#d8202a', '#f2c230', '#f4f0e8', '#e86a2a'][i % 4], roughness: 0.6 })); fl.position.set(Math.cos(a) * d, h, Math.sin(a) * d); fl.castShadow = true; g.add(fl); } };
  flores(-9.35, 0.96, -2.8, 12); flores(-8.6, 0.96, -2.8, 10); flores(-8.2, 0, -2.0, 16, 1.3);
  /* sol forte de Cabo Verde (halo) */
  const sol = new THREE.DirectionalLight('#fff0d0', 3.6); sol.position.set(14, 22, 10); sol.target.position.set(0, 0, -3); sol.castShadow = true; sol.shadow.mapSize.set(2048, 2048);
  Object.assign(sol.shadow.camera, { left: -16, right: 16, top: 14, bottom: -10, far: 60 }); sol.shadow.bias = -0.0005; sol.shadow.normalBias = 0.04; scene.add(sol, sol.target);
  const disco = new THREE.Mesh(new THREE.SphereGeometry(2.2, 20, 12), emissor('#fff4d8', 10)); disco.position.set(40, 55, -60); scene.add(disco);
  scene.add(new THREE.HemisphereLight('#a8cff2', '#8a6a44', 1.1));
  K = { scene, portao, visual: { exposicao: 0.95, bloom: { forca: 0.5, raio: 0.6, limiar: 1.1 }, vinheta: 0.45 } };
  return K;
}
const P = (n, cam, anim, op) => plano(n, montar, cam, anim || (() => {}), op);
export const planos = [
  /* grua: começa alta no céu e desce até o portão (um movimento); poste com arame desfocado na frente; o portão bate em "Tarrafal" */
  P(24, { pos: [0.2, 2.2, 6.5], alvo: [0, 2.3, -4], mm: 24 }, (K, t, tl, c) => { K.portao.position.z = -4 + (t > 47.23 && t < 47.5 ? 0.03 * Math.sin((t - 47.23) * 60) : 0); },
    { mover(c, tl, t, M) { const u = suave(tl / (M.fim - M.ini)); c.fov = 2 * Math.atan(18 / 24) * 180 / Math.PI; c.position.set(0.2, 6.5 - 4.6 * u, 7.2 - 1.2 * u); c.lookAt(0, 4.2 - 1.9 * u, -4); } }),
  /* a frigideira no calor: avanço lento até a porta */
  P(25, { pos: [7.6, 1.35, 5.2], alvo: [9.5, 1.4, -0.3], mm: 28 }),
  /* placa e flores, câmera chega devagar */
  P(26, { pos: [-8.55, 1.35, 0.6], alvo: [-9, 1.35, -2.94], mm: 30 }),
];

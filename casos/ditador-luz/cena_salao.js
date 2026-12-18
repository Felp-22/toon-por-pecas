/* Salão da fábrica (P10 a P20). Um cenário só, montado uma vez, com um relógio único para
   levantar, aplaudir e sentar: todos levantam em ~22,5 s, o diretor senta em ~30,6 s, os outros logo depois (~31,4 s).
   Plateia: cada pessoa tem um recorte de costas e um de frente (cada um só aparece do seu lado). */
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import * as T from './texturas.js';
import { recorte, figurante } from './recortes.js';
import { lente, suave, plano, bocaNarracao } from './luz.js';
import * as E from './elenco.js';

const tela = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };

/* retrato a óleo feito por nós: busto de bigode, quepe e túnica, com pinceladas. tom = 'normal' | 'escuro' */
export function retrato() {
  const W = 600, H = 800, cv = tela(W, H), c = cv.getContext('2d'), r = T.rng(77);
  const g = c.createRadialGradient(W / 2, H * 0.38, 40, W / 2, H * 0.45, W * 0.8); g.addColorStop(0, '#a4502a'); g.addColorStop(0.5, '#5a2a16'); g.addColorStop(1, '#1e0f08');
  c.fillStyle = g; c.fillRect(0, 0, W, H);
  const pincel = (n, x0, y0, w, h, cores, tam = [6, 18]) => { for (let i = 0; i < n; i++) { c.fillStyle = cores[Math.floor(r() * cores.length)]; c.globalAlpha = 0.25 + r() * 0.35; c.save(); c.translate(x0 + r() * w, y0 + r() * h); c.rotate((r() - 0.5) * 1.2); c.fillRect(0, 0, tam[0] + r() * tam[1], 3 + r() * 4); c.restore(); } c.globalAlpha = 1; };
  pincel(900, 0, 0, W, H, ['#6a3018', '#8a4424', '#3a1a0c', '#b0623a']);
  c.fillStyle = '#7d7a62'; c.beginPath(); c.moveTo(70, H); c.bezierCurveTo(80, 600, 160, 545, 300, 540); c.bezierCurveTo(440, 545, 520, 600, 530, H); c.fill();
  pincel(700, 80, 560, 440, 240, ['#8e8b70', '#6a6852', '#a5a284', '#57553f']);
  c.fillStyle = '#5e5b46'; c.fillRect(285, 560, 30, 240);
  for (const s of [-1, 1]) { c.fillStyle = '#6c6a52'; c.fillRect(300 + s * 120 - 45, 640, 90, 60); c.strokeStyle = '#3e3c2c'; c.lineWidth = 4; c.strokeRect(300 + s * 120 - 45, 640, 90, 60); }
  c.fillStyle = '#c9a23a'; c.beginPath(); c.arc(220, 620, 9, 0, 7); c.fill();
  c.fillStyle = '#c99a72'; c.fillRect(250, 470, 100, 80); c.fillStyle = '#6c6a52'; c.fillRect(235, 530, 130, 32);
  const rg = c.createRadialGradient(285, 330, 20, 300, 360, 150); rg.addColorStop(0, '#e2b48a'); rg.addColorStop(0.7, '#b98058'); rg.addColorStop(1, '#6a3e26');
  c.fillStyle = rg; c.beginPath(); c.ellipse(300, 370, 112, 140, 0, 0, 7); c.fill();
  pincel(260, 200, 250, 200, 240, ['#d9a87c', '#a8704a', '#e8c098'], [4, 10]);
  /* cabelo grisalho penteado para trás (sem quepe) */
  c.fillStyle = '#6e6a62'; c.beginPath(); c.ellipse(300, 262, 126, 70, 0, Math.PI, 0); c.lineTo(426, 300); c.quadraticCurveTo(300, 236, 174, 300); c.fill();
  pincel(220, 180, 196, 240, 90, ['#8a867c', '#55524c', '#9e9a90'], [8, 16]);
  for (const s of [-1, 1]) { c.fillStyle = '#3a2216'; c.fillRect(300 + s * 46 - 28, 322, 56, 12); c.fillStyle = '#2a1a10'; c.beginPath(); c.ellipse(300 + s * 45, 352, 15, 9, 0, 0, 7); c.fill(); c.fillStyle = 'rgba(255,230,200,0.5)'; c.fillRect(300 + s * 45 - 3, 348, 4, 3); }
  c.fillStyle = 'rgba(110,60,36,0.6)'; c.beginPath(); c.moveTo(300, 360); c.lineTo(318, 410); c.lineTo(290, 414); c.fill();
  c.fillStyle = '#2c1c12'; c.beginPath(); c.moveTo(232, 448); c.bezierCurveTo(250, 418, 290, 420, 300, 428); c.bezierCurveTo(310, 420, 350, 418, 368, 448); c.bezierCurveTo(340, 452, 320, 446, 300, 444); c.bezierCurveTo(280, 446, 260, 452, 232, 448); c.fill();
  pincel(60, 240, 425, 120, 22, ['#3d2a1c', '#1c120c'], [4, 8]);
  const v = c.createRadialGradient(W / 2, H / 2, W * 0.3, W / 2, H / 2, W * 0.85); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(10,4,0,0.55)'); c.fillStyle = v; c.fillRect(0, 0, W, H);
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}

/* faixa vermelha com rabiscos amarelos (letreiro ilegível, de propósito) */
export function faixa(seed) {
  const W = 1024, H = 128, cv = tela(W, H), c = cv.getContext('2d'), r = T.rng(seed);
  c.fillStyle = '#8e1a14'; c.fillRect(0, 0, W, H);
  for (let i = 0; i < 60; i++) { c.fillStyle = `rgba(0,0,0,${0.05 + r() * 0.08})`; c.fillRect(r() * W, 0, 6 + r() * 30, H); }
  c.strokeStyle = '#e6c24a'; c.lineWidth = 5; c.lineCap = 'round';
  for (const linha of [36, 84]) { let x = 30; while (x < W - 40) { c.beginPath(); c.moveTo(x, linha + (r() - 0.5) * 16); for (let k = 0; k < 3; k++) c.lineTo(x + r() * 22, linha + (r() - 0.5) * 30); c.stroke(); x += 18 + r() * 22; if (r() < 0.15) x += 26; } }
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; return t;
}

export function cadeiraGeo() {
  const p = [];
  const b = (w, h, d, x, y, z) => { const g = new THREE.BoxGeometry(w, h, d); g.translate(x, y, z); p.push(g); };
  b(0.44, 0.04, 0.42, 0, 0.46, 0);
  for (const [x, z] of [[-0.19, -0.18], [0.19, -0.18], [-0.19, 0.18], [0.19, 0.18]]) b(0.035, 0.46, 0.035, x, 0.23, z);
  for (const x of [-0.19, 0.19]) b(0.035, 0.5, 0.035, x, 0.72, 0.19);
  b(0.42, 0.12, 0.025, 0, 0.88, 0.19); b(0.42, 0.05, 0.025, 0, 0.66, 0.19);
  return mergeGeometries(p);
}

export function estrelaGeo(R = 0.42, r = 0.17, prof = 0.08) {
  const est = new THREE.Shape(); for (let i = 0; i < 10; i++) { const a = Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? r : R; est[i ? 'lineTo' : 'moveTo'](Math.cos(a) * rr, Math.sin(a) * rr); }
  return new THREE.ExtrudeGeometry(est, { depth: prof, bevelEnabled: false });
}

/* mãos levantadas do "você" (P17): antebraços com a manga da jaqueta, palmas vermelhas de tanto bater */
function desenhoMaos(c, a) {
  const ab = a.abre || 0;
  for (const s of [-1, 1]) {
    c.save(); c.translate(250 + s * (78 + ab * 26), 1000); c.rotate(s * (0.16 + ab * 0.05));
    c.fillStyle = '#3a4c70'; c.beginPath(); c.roundRect(-70, -330, 140, 340, 30); c.fill(); c.lineWidth = 5; c.strokeStyle = '#1a1410'; c.stroke();
    c.fillStyle = 'rgba(0,0,0,0.25)'; c.fillRect(-70, -330, 140, 22);
    c.fillStyle = '#eebd96'; c.beginPath(); c.roundRect(-48, -560, 96, 250, 40); c.fill(); c.stroke();
    /* palma */
    c.save(); c.translate(0, -640);
    const g = c.createRadialGradient(0, 30, 10, 0, 20, 110); g.addColorStop(0, '#e2574a'); g.addColorStop(0.6, '#e98a72'); g.addColorStop(1, '#eebd96');
    c.fillStyle = g; c.beginPath(); c.ellipse(0, 20, 74, 92, 0, 0, 7); c.fill(); c.stroke();
    for (let i = 0; i < 4; i++) { const x = -48 + i * 32; c.fillStyle = '#eebd96'; c.beginPath(); c.roundRect(x - 14, -150 + Math.abs(i - 1.5) * 18, 28, 120, 14); c.fill(); c.stroke(); c.fillStyle = 'rgba(226,87,74,0.35)'; c.fillRect(x - 10, -60, 20, 30); }
    c.fillStyle = '#eebd96'; c.save(); c.translate(-s * 70, 20); c.rotate(-s * 0.6); c.beginPath(); c.roundRect(-14, -90, 28, 100, 14); c.fill(); c.stroke(); c.restore();
    c.strokeStyle = 'rgba(150,50,40,0.6)'; c.lineWidth = 3; c.beginPath(); c.moveTo(-40, 10); c.quadraticCurveTo(0, 30, 40, 0); c.moveTo(-30, 50); c.quadraticCurveTo(0, 60, 30, 40); c.stroke();
    c.restore(); c.restore();
  }
}

/* ---------- relógio do salão ---------- */
const LEVANTA = 22.45, DIRETOR_SENTA = 30.55, TODOS_SENTAM = 31.3;
function dePe(t, d, senta) { return suave((t - LEVANTA - d) / 0.4) * (1 - suave((t - senta - d) / 0.45)); }
const PALMAS_HZ = 2.7;

let S = null;
function montarSalao() {
  if (S) return S;
  const scene = new THREE.Scene(); scene.background = new THREE.Color('#0a0b0d');
  scene.fog = new THREE.FogExp2('#1b1e24', 0.026);
  const caixa = (w, h, d, mat, x, y, z, pai = scene) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat); m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; pai.add(m); return m; };
  const piso = new THREE.Mesh(new THREE.PlaneGeometry(16, 30), T.material(T.repetir(T.espinhaDePeixe(17, [0.95, 0.72, 0.46]), 11, 20)));
  piso.rotation.x = -Math.PI / 2; piso.position.z = 1; piso.receiveShadow = true; scene.add(piso);
  const parede = T.material(T.repetir(T.rebocoClaro(29, '#68727a'), 4, 2));
  caixa(16, 11, 0.2, parede, 0, 5.5, -13.1);
  for (const y of [7.6, 9.2]) caixa(16, 0.5, 0.3, new THREE.MeshStandardMaterial({ color: '#4d5650', roughness: 1 }), 0, y, -12.95);
  caixa(0.2, 11, 30, T.material(T.repetir(T.rebocoClaro(31, '#5e676e'), 6, 2)), -8, 5.5, 1);
  caixa(0.2, 11, 30, T.material(T.repetir(T.rebocoClaro(33, '#5e676e'), 6, 2)), 8, 5.5, 1);
  /* parede do fundo do salão (atrás da plateia) com janelas altas de noite: aparece quando a câmera olha do palco */
  const fundoSalao = T.material(T.repetir(T.rebocoClaro(35, '#8a7f66'), 5, 2));
  caixa(16, 11, 0.2, fundoSalao, 0, 5.5, 13.5);
  const vidroNoite = new THREE.MeshStandardMaterial({ color: '#0c1830', roughness: 0.1, metalness: 0.3, emissive: '#0d1c3a', emissiveIntensity: 0.9 });
  const caixilho = new THREE.MeshStandardMaterial({ color: '#d8d0bf', roughness: 0.7 });
  for (const x of [-5, -1.7, 1.7, 5]) { caixa(2.0, 3.4, 0.05, vidroNoite, x, 3.6, 13.38); caixa(0.08, 3.4, 0.1, caixilho, x, 3.6, 13.33); for (const y of [1.9, 3.0, 4.2, 5.3]) caixa(2.05, 0.08, 0.1, caixilho, x, y, 13.33); for (const s of [-1, 1]) caixa(0.1, 3.5, 0.1, caixilho, x + s, 3.6, 13.33); }
  const tetoMat = new THREE.MeshStandardMaterial({ color: '#3a3a34', roughness: 1 });
  caixa(16, 0.2, 30, tetoMat, 0, 11, 1);
  for (let z = -12; z < 14; z += 3) caixa(16, 0.35, 0.5, new THREE.MeshStandardMaterial({ color: '#4a4a42', roughness: 1 }), 0, 10.75, z);
  /* palco */
  const tablado = T.material(T.repetir(T.madeira(41, [92, 52, 30]), 6, 3));
  caixa(16, 0.9, 4.2, tablado, 0, 0.45, -11);
  caixa(9, 0.02, 3.4, T.material(T.repetir(T.veludo(43, [96, 22, 24], 30), 3, 1)), 0, 0.91, -11);
  for (let i = 0; i < 3; i++) caixa(2.2, 0.3, 0.35, tablado, 0, 0.15 + i * 0.3, -8.55 - i * 0.35);
  for (const s of [-1, 1]) { const f = new THREE.Mesh(new THREE.PlaneGeometry(6, 0.6), new THREE.MeshStandardMaterial({ map: faixa(50 + s), roughness: 0.9 })); f.position.set(s * 4.3, 0.5, -8.87); scene.add(f); }
  /* mesa da diretoria com veludo */
  const vel = T.material(T.repetir(T.veludo(19, [130, 16, 20], 22), 4, 1));
  caixa(6.6, 0.82, 1.0, vel, 0, 0.9 + 0.41, -10.6);
  const vidro = new THREE.MeshStandardMaterial({ color: '#d9e2e0', roughness: 0.1, metalness: 0.1, transparent: true, opacity: 0.7 });
  for (const x of [-2.2, -0.75, 2.2]) { const g = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.3, 12), vidro); g.position.set(x, 1.88, -10.5); scene.add(g); }
  /* a mesa: diretor no centro e os quatro oficiais (todos diferentes); recorte inteiro, sentado = afunda 0,45 m atrás da mesa */
  const mesa = [[E.OFICIAIS[0], -2.9], [E.OFICIAIS[1], -1.45], [E.DIRETOR, 0], [E.OFICIAIS[2], 1.45], [E.OFICIAIS[3], 2.9]].map(([o, x], i) => {
    const p = recorte(o, { altura: 1.78, res: 0.9 }); p.mesh.position.set(x, 0.45, -11.25); scene.add(p.mesh);
    return { p, x, d: [0.12, 0.3, 0.0, 0.22, 0.38][i], fase: i * 0.37, diretor: o === E.DIRETOR, ultimo: -1 };
  });
  /* retrato com moldura dourada e spot */
  const ret = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 3.2), new THREE.MeshStandardMaterial({ map: retrato(), roughness: 0.55 }));
  ret.position.set(0, 3.9, -12.9); scene.add(ret);
  const ouro = new THREE.MeshStandardMaterial({ color: '#9a7632', roughness: 0.55, metalness: 0.5 });
  caixa(2.7, 0.15, 0.12, ouro, 0, 5.57, -12.92); caixa(2.7, 0.15, 0.12, ouro, 0, 2.23, -12.92);
  caixa(0.15, 3.5, 0.12, ouro, -1.28, 3.9, -12.92); caixa(0.15, 3.5, 0.12, ouro, 1.28, 3.9, -12.92);
  const sRet = new THREE.SpotLight('#ffdcae', 35, 14, 0.26, 0.6, 1.5); sRet.position.set(0, 6.8, -6.5); sRet.target.position.set(0, 3.9, -12.9); sRet.castShadow = true; sRet.shadow.mapSize.set(1024, 1024); sRet.shadow.bias = -0.0008; scene.add(sRet, sRet.target);
  const estrela = new THREE.Mesh(estrelaGeo(), new THREE.MeshStandardMaterial({ color: '#c0231b', roughness: 0.5, emissive: '#5a0806', emissiveIntensity: 0.6 }));
  estrela.position.set(0, 6.15, -12.98); scene.add(estrela);
  for (const s of [-1, 1]) caixa(1.3, 4.4, 0.12, vel, s * 3.4, 3.4, -12.85);
  caixa(16, 0.7, 0.15, vel, 0, 6.95, -12.85);
  /* pendentes acesos */
  for (const [x, z] of [[-5.2, -9.8], [5.2, -9.8], [-3.5, -3], [3.5, -3], [-3.5, 4], [3.5, 4]]) {
    const lamp = new THREE.Mesh(new THREE.IcosahedronGeometry(0.34, 0), new THREE.MeshBasicMaterial({ color: new THREE.Color('#fff3dc').multiplyScalar(4) })); lamp.position.set(x, 4.9 + (z > -5 ? 1.2 : 0), z); scene.add(lamp);
    const fio = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 6, 4), new THREE.MeshBasicMaterial({ color: '#c89a50' })); fio.position.set(x, lamp.position.y + 3.1, z); scene.add(fio);
    const pl = new THREE.PointLight('#ffe2b8', z > -5 ? 6 : 9, 16, 1.6); pl.position.copy(lamp.position).add(new THREE.Vector3(0, -0.4, 0)); scene.add(pl);
  }
  /* tribuna à esquerda com orador */
  caixa(0.9, 1.15, 0.7, vel, -5.2, 0.9 + 0.58, -9.6);
  const orador = recorte(E.ORADOR, { altura: 1.75, res: 1.1 });
  orador.mesh.position.set(-5.2, 0.9, -10.0); scene.add(orador.mesh);
  /* plateia: cadeiras, pessoas de costas e de frente */
  const cad = new THREE.InstancedMesh(cadeiraGeo(), T.material(T.madeira(47, [58, 32, 18])), 200);
  cad.castShadow = cad.receiveShadow = true; let n = 0; const mtx = new THREE.Matrix4();
  const plateia = []; let fig = 0;
  for (let lin = 0; lin < 13; lin++) for (const s of [-1, 1]) for (let col = 0; col < 6; col++) {
    const x = s * (1.25 + col * 0.95), z = -7.6 + lin * 1.05;
    mtx.makeTranslation(x, 0, z); cad.setMatrixAt(n++, mtx);
    const ocupada = lin < 6 && !(lin === 5 && col > 3) && !(lin === 4 && (col === 0 || col === 5) && s > 0);
    if (!ocupada) continue;
    let o = figurante(300 + fig++);
    const voce = lin === 0 && s > 0 && col === 0, operario = lin === 1 && s > 0 && col === 1;
    if (voce) o = E.VOCE; if (operario) o = E.OPERARIO;
    const xx = x + Math.sin(fig * 7.1) * 0.05;
    const costas = recorte({ ...o, costas: true }, { altura: 1.72, res: voce ? 0.9 : 0.42 });
    costas.mesh.position.set(xx, -0.24, z - 0.02); costas.mesh.material.side = THREE.FrontSide; scene.add(costas.mesh);
    let frente = null;
    if (lin < 4 || voce) { frente = recorte(o, { altura: 1.72, res: voce || operario ? 1.3 : 0.55 }); frente.mesh.position.set(xx, -0.24, z - 0.035); frente.mesh.rotation.y = Math.PI; frente.mesh.material.side = THREE.FrontSide; frente.mesh.castShadow = false; scene.add(frente.mesh); }
    plateia.push({ costas, frente, lin, d: ((fig * 0.137) % 0.55) + lin * 0.03, fase: (fig * 0.291) % 1, voce, operario, ultimo: -1, dsenta: ((fig * 0.173) % 0.5) });
  }
  cad.count = n; scene.add(cad);
  /* luz geral: spot alto no centro com sombra; luz do palco para a plateia (rostos); rebote frio */
  const centro = new THREE.SpotLight('#ffe0b4', 90, 30, 0.75, 0.8, 1.3); centro.position.set(0, 7.6, -2); centro.target.position.set(0, 0, -6); centro.castShadow = true; centro.shadow.mapSize.set(2048, 2048); centro.shadow.radius = 5; centro.shadow.bias = -0.0006; centro.shadow.normalBias = 0.02; scene.add(centro, centro.target);
  const frente = new THREE.SpotLight('#ffd6a0', 40, 26, 0.7, 0.9, 1.3); frente.position.set(0, 7.4, 6); frente.target.position.set(0, 0, 3); scene.add(frente, frente.target);
  const doPalco = new THREE.SpotLight('#ffe4c0', 70, 30, 0.6, 0.9, 1.3); doPalco.position.set(1, 6.2, -12); doPalco.target.position.set(1, 1.2, -4); doPalco.castShadow = true; doPalco.shadow.mapSize.set(1024, 1024); doPalco.shadow.bias = -0.0008; scene.add(doPalco, doPalco.target);
  scene.add(new THREE.HemisphereLight('#56606e', '#2a1a10', 0.55));
  const lavar = new THREE.SpotLight('#c9d2c4', 220, 40, 0.5, 1, 1.2); lavar.position.set(0, 3, 8); lavar.target.position.set(0, 8.5, -13); scene.add(lavar, lavar.target);
  /* mãos (P17) numa cena por cima, nítida, com luz parecida com a do palco */
  const sobre = new THREE.Scene();
  const maos = recorte({ desenho: desenhoMaos }, { altura: 0.5, res: 0.9, sombra: false, largura: 560 });
  sobre.add(maos.mesh); sobre.add(new THREE.HemisphereLight('#7a7e88', '#2a1a10', 0.9));
  const lm = new THREE.DirectionalLight('#ffd9b0', 2.4); lm.position.set(0.5, 1.2, 1.4); sobre.add(lm, lm.target);
  S = { scene, sobre, maos, lm, mesa, orador, plateia, visual: { ao: 0.7, aoRaio: 0.6, bloom: { forca: 0.7, raio: 0.5, limiar: 1.1 }, vinheta: 0.55 } };
  return S;
}

/* estado do salão no instante t. frente = redesenhar a plateia de frente (só nos planos que a mostram) */
function estado(S, t, { frente = false, costasMexe = true } = {}) {
  const q = Math.floor(t * 15); /* desenho das palmas a 15 por segundo */
  for (const m of S.mesa) {
    const u = dePe(t, m.d * 0.6, m.diretor ? DIRETOR_SENTA : TODOS_SENTAM);
    m.p.mesh.position.y = 0.45 + 0.45 * u;
    if (m.ultimo !== q) { m.ultimo = q; m.p.redesenhar(u > 0.6 ? { ...E.aplaudindo(t * PALMAS_HZ + m.fase, 1), suor: m.diretor && t > 27 ? t : 0, piscar: (t + m.fase) % 3.3 > 3.18 ? 1 : 0 } : { piscar: (t + m.fase) % 3.3 > 3.18 ? 1 : 0 }); }
  }
  for (const p of S.plateia) {
    const u = dePe(t, p.d, TODOS_SENTAM + p.dsenta);
    const bate = u > 0.6 ? Math.max(0, Math.sin((t * PALMAS_HZ + p.fase) * Math.PI * 2)) : 0;
    const y = -0.24 + 0.24 * u + (costasMexe ? bate * 0.012 : 0);
    p.costas.mesh.position.y = y; if (p.frente) p.frente.mesh.position.y = y;
    if (frente && p.frente && p.ultimo !== q) { p.ultimo = q; p.frente.redesenhar(u > 0.6 ? { ...E.aplaudindo(t * PALMAS_HZ + p.fase), boca: p.voce ? 0 : (p.fase > 0.7 ? 0.3 : 0), piscar: (t + p.fase * 3) % 3.1 > 2.98 ? 1 : 0 } : { piscar: (t + p.fase * 3) % 3.1 > 2.98 ? 1 : 0 }); }
  }
  S.maos.mesh.visible = false;
}
function falarOrador(S, t) { const b = Math.sin(t * 2.5) * 0.08; S.orador.redesenhar({ braco: [0.1, 0.05, 1.45 + b, 0.15], boca: bocaNarracao(t, 20.9, 22.2) || ((Math.sin(t * 17) > 0.2) ? 0.5 : 0.1) * (t < 22.3 ? 1 : 0) }); }

const base = () => montarSalao();
const GERAL = { pos: [0, 4.0, 11], alvo: [0, 2.4, -13], mm: 35 };
const MESA = { pos: [0, 2.55, -4.3], alvo: [0, 3.3, -11.5], mm: 27 };

export const salaoPlanos = [
  /* P10: geral, câmera alta no corredor central */
  plano(10, base, GERAL, (S, t) => { estado(S, t); falarOrador(S, t); }),
  /* P11: orador na tribuna, plano médio de frente-direita */
  plano(11, base, { pos: [-3.85, 2.2, -6.6], alvo: [-5.2, 2.35, -10], mm: 40 }, (S, t) => { estado(S, t); falarOrador(S, t); }),
  /* P12: mesa e retrato com estrela; a mesa se levanta */
  plano(12, base, MESA, (S, t) => estado(S, t)),
  /* P13: a plateia de pé aplaudindo, vista do palco; janelas da parede do fundo */
  plano(13, base, { pos: [1.9, 2.0, -9.7], alvo: [2.2, 1.45, -6.55], mm: 30 }, (S, t) => estado(S, t, { frente: true })),
  /* P14: geral */
  plano(14, base, GERAL, (S, t) => estado(S, t)),
  /* P15: mesa e retrato */
  plano(15, base, MESA, (S, t) => estado(S, t)),
  /* P16: "você" aplaudindo, de frente, operário atrás (rosto bem menor que a tela) */
  plano(16, base, { pos: [1.4, 1.5, -9.45], alvo: [1.3, 1.25, -7.6], mm: 32 }, (S, t) => estado(S, t, { frente: true })),
  /* P17: mãos levantadas na frente da câmera, palco borrado ao fundo. Medida do original não vale (as mãos dominam):
     câmera quase parada com o avanço medido aplicado só ao fundo, anotado na tabela */
  plano(17, base, { pos: [1.15, 1.62, -6.4], alvo: [0.2, 3.6, -12.9], mm: 30, zoom: 4 }, (S, t, tl, c) => {
    estado(S, t);
    const m = S.maos; m.mesh.visible = true; const f = t * PALMAS_HZ;
    m.redesenhar({ abre: 0.5 + 0.5 * Math.cos(f * Math.PI * 2) });
    const dir = new THREE.Vector3(); c.getWorldDirection(dir);
    m.mesh.position.copy(c.position).addScaledVector(dir, 0.55); m.mesh.position.y -= 0.42; m.mesh.quaternion.copy(c.quaternion);
    m.mesh.position.y += Math.abs(Math.sin(f * Math.PI)) * 0.01;
  }, { visual: { foco: { distancia: 1.2, abertura: 0.02, max: 0.012 } }, sobre: (S) => S.sobre }),
  /* P18: o diretor no centro, sob o retrato grande, suando */
  plano(18, base, { pos: [0, 2.75, -6.2], alvo: [0, 3.0, -11.3], mm: 34 }, (S, t) => estado(S, t)),
  /* P19: mesa e retrato; o diretor se senta */
  plano(19, base, MESA, (S, t) => estado(S, t)),
  /* P20: geral, todos se sentam */
  plano(20, base, GERAL, (S, t) => estado(S, t)),
];

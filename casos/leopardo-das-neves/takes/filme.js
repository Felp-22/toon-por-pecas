/* Filme do caso leopardo-das-neves (uma página para todo o vídeo de 60 s; as tomadas seguem o PLANO.md).
   Lê só arquivos do repositório: núcleo, peças do caso e narracao/palavras.json. Nada da pasta referencia. */
import { THREE, K, clamp, lerp, ease, easeIn, easeOut, back, seg } from '../../../nucleo/core.js';
import { criarPalco } from '../../../nucleo/palco.js';
import { carregarFonte } from '../../../nucleo/legenda.js';
import { PELO, criarBichano, posar, criarMundo, criarNevasca, criarParticulas, criarMonte, alturaChao, criarPegadas, criarPenhasco, criarCarneiro } from '../pecas.js';
import { palavrasDe, desenharPalavra, desenharSelos, desenharRotulo, desenharInterrogacao, chicote, desenharRaioX } from '../tela.js';

await carregarFonte('Poppins', '/node_modules/@fontsource/poppins/files/poppins-latin-800-normal.woff2', 800);
await carregarFonte('Poppins', '/node_modules/@fontsource/poppins/files/poppins-latin-900-normal.woff2', 900);
const palavras = palavrasDe(await (await fetch('../narracao/palavras.json')).json());

const palco = criarPalco({ fov: 34, perto: 0.02, longe: 1500 }); const { W, H, camera } = palco;
const scene = new THREE.Scene();
const M = criarMundo(scene); M.fog.density = 0.006; PELO.uNevoaDens.value = 0.006;
const G = criarBichano(); scene.add(G.raiz);
const nev = criarNevasca(scene, 1400); const part = criarParticulas(scene); const monte = criarMonte(scene);
const pegadas = criarPegadas(scene, 420);

/* cenário da segunda metade: penhasco alto do carneiro, agulha de pedra do equilibrista, penhasco baixo da caçada */
const P1 = criarPenhasco(scene, 0, 8.4, 5.5, 2.0, 7);
const P3 = criarPenhasco(scene, 3.4, 13.8, 3.2, 0.34, 21);
const P2 = criarPenhasco(scene, -5.5, 4.6, 2.4, 1.1, 13);
scene.updateMatrixWorld(true);
const ray = new THREE.Raycaster();
function bate(orig, dir, alvo) { ray.set(new THREE.Vector3(...orig), new THREE.Vector3(...dir).normalize()); const h = ray.intersectObject(alvo.grupo, true)[0]; return h ? h.point : null; }
const faceZ = bate([0, 0.8, 0], [0, 0, 1], P1).z;              /* paredão do penhasco alto, do lado do gato */
const bordaZ = bate([0, P1.topo - 0.45, 0], [0, 0, 1], P1).z;  /* beirada de cima */
const faceX2 = bate([0, 0.8, P2.z], [-1, 0, 0], P2).x;          /* paredão do penhasco baixo */
const C1 = criarCarneiro(scene); C1.raiz.position.set(0.25, P1.topo, bordaZ + 0.75); C1.raiz.rotation.y = Math.PI;
const C2 = criarCarneiro(scene); const C2base = [P2.x + 0.35, P2.topo, P2.z]; C2.raiz.position.set(...C2base); C2.raiz.rotation.y = Math.PI / 2;
const montMat = M.serra.children[0].material; const montEm = montMat.emissiveIntensity;

const CM = 0.03 * 1.45 / 10; /* 10 cm do desenho = pelo do flanco com cresce 1,45 */
/* régua de medir o pelo (tomada T06): tira amarela com marcas de centímetro */
const regua = (() => {
  const c = document.createElement('canvas'); c.width = 1024; c.height = 128; const x = c.getContext('2d');
  x.fillStyle = '#f2c31b'; x.fillRect(0, 0, 1024, 128); x.fillStyle = '#1d1d21';
  for (let i = 0; i <= 140; i++) { const px = 1004 - i * (984 / 140); const h = i % 10 === 0 ? 56 : i % 5 === 0 ? 38 : 22; x.fillRect(px - 2, 0, 4, h); if (i % 10 === 0) { x.font = '800 40px Poppins'; x.textAlign = 'center'; x.fillText(String(i / 10), px, 104); } }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  const m = new THREE.Mesh(new THREE.BoxGeometry(14 * CM * 1024 / 984, 0.0075, 0.001), [0, 0, 0, 0, 1, 1].map(i => i ? new THREE.MeshStandardMaterial({ map: t, roughness: 0.6 }) : new THREE.MeshStandardMaterial({ color: '#c99d10' })));
  m.castShadow = true; scene.add(m); m.visible = false; return m;
})();

/* ---------- atuação do bichano (tempo em s) ---------- */
const trilhas = {
  queda: K([[0, 0.62], [0.42, 0]], easeIn),
  quique: t => (t > 0.42 && t < 0.75 ? Math.sin((t - 0.42) / 0.33 * Math.PI) * 0.06 : 0),
  afunda: K([[11.85, 0], [12.4, -0.16], [13.3, -0.32], [16.9, -0.32], [18.2, 0.03], [18.45, 0]]),
  fecha: K([[0, 0.1], [1.85, 0.1], [1.92, 1], [2.02, 0.1], [2.4, 0.0], [4.5, 0.0], [4.9, 0.12], [6.3, 0.12], [6.8, 0.55], [11.7, 0.55], [11.95, 0.0], [15.4, 0.0], [16.0, 0.0], [18.3, 0.2], [22.0, 0.2], [22.4, 0.35], [26.6, 0.35], [27.0, 0.0], [28.3, 0.0], [28.6, 0.45], [29.4, 0.3], [29.6, 0.0]]),
  pupila: K([[0, 0.85], [2.5, 0.85], [3.0, 0.7], [4.5, 0.7], [4.8, 1.0], [11.8, 1.0], [12.0, 0.62], [15.4, 0.7], [15.7, 1.0], [22, 1.0], [22.3, 0.7], [29.4, 0.7], [29.6, 1.1]]),
  sobr: K([[0, 0.5], [0.5, 0.9], [2.4, 0.9], [3.2, 1.0], [4.5, 1.0], [5.0, 0.2], [6.6, -0.35], [11.8, -0.35], [12.0, 1.0], [15.4, 1.0], [15.7, 0.3], [18.3, -0.3], [22.0, -0.3], [22.3, 1.0], [26.0, 1.0], [26.4, 0.4], [28.3, -0.3], [29.4, -0.3], [29.6, 0.6]]),
  boca: K([[0, 0], [6.6, 0], [7.2, 0.4], [11.8, 0.4], [12.0, 0], [16.2, 0], [16.6, 0.5], [21.9, 0.5], [22.2, 0], [28.3, 0], [28.6, 0.6], [29.4, 0.6], [29.6, 0]]),
  tremor: K([[0, 0], [0.6, 0], [0.9, 0.7], [2.4, 0.7], [2.7, 1.0], [3.2, 1.0], [3.3, 0], [13.2, 0], [13.4, 0.35], [15.2, 0.35], [15.4, 0], [22.0, 0], [22.2, 0.8], [26.5, 0.8], [27.8, 0]]),
  agacha: K([[0, 0], [0.42, 0.5], [0.7, 0.05], [2.4, 0.1], [2.9, 0.55], [4.5, 0.55], [4.7, 0.0], [22.0, 0.0], [22.3, 0.2], [26.0, 0.2], [26.5, 0]]),
  orelhas: K([[0, 0.2], [2.4, 0.4], [2.9, 0.9], [4.5, 0.9], [4.8, 0.0], [11.9, 0], [12.1, 0.6], [15.4, 0.6], [15.7, 0], [22.0, 0], [22.3, 0.8], [26.4, 0.8], [26.8, 0]]),
  cabYaw: K([[0.6, 0], [0.9, -0.45], [1.3, -0.45], [1.6, 0.4], [2.1, 0.4], [2.4, 0], [4.6, 0], [4.65, 0.25], [4.75, -0.25], [4.85, 0.2], [4.95, 0], [15.0, 0], [15.3, -0.35], [16.8, -0.35], [17.1, 0]]),
  cabPitch: K([[0, 0.1], [2.4, 0.1], [2.9, -0.15], [4.5, -0.15], [4.8, 0.05], [11.9, 0.05], [12.1, -0.25], [13.3, 0.1], [15.0, 0.1], [15.3, -0.35], [16.8, -0.35], [17.1, 0.05], [22.0, 0.05], [22.3, -0.1], [29.5, -0.1], [30.0, 0.6]]),
  olharX: K([[0.6, 0], [0.9, -0.5], [1.3, -0.5], [1.6, 0.5], [2.1, 0.5], [2.4, 0]]),
  rolo: t => (t > 4.5 && t < 5.1 ? Math.sin((t - 4.5) * 40) * 0.12 * (1 - (t - 4.5) / 0.6) : 0),
  andar: K([[0, 0], [1.25, 0], [1.35, 0.6], [2.3, 0.6], [2.4, 0], [8.15, 0], [8.3, 0.85], [11.8, 0.85], [11.95, 0], [19.2, 0], [19.4, 1.0], [21.85, 1.0], [22.0, 0], [31.15, 0], [31.25, 1.4], [31.75, 1.4], [31.8, 0]]),
  rabo: K([[0, 0.35], [2.4, 0.35], [2.9, 0.05], [4.5, 0.05], [4.8, 0.3]]),
  raboOnda: K([[0, 0.4], [2.4, 0.4], [2.6, 0], [4.5, 0], [4.8, 0.6]]),
  raboK: K([[0, 0.6], [5.6, 0.6], [6.9, 1.0], [41.0, 1.0], [41.9, 1.43]]),
  raboR: K([[0, 0.65], [5.6, 0.65], [6.9, 1.0], [41.0, 1.0], [41.9, 1.12]]),
  pataK: K([[15.5, 1], [16.7, 1.75], [40.2, 1.75], [40.21, 1.35]], back),
  pataFD: K([[14.95, 0], [15.35, -1.15], [16.9, -1.15], [17.4, -0.3], [18.2, 0]]),
  narizEsc: K([[25.75, 1], [26.5, 1.8]], back),
  giro: K([[0, 0.22], [18.9, 0.22], [19.3, 0]]),
  /* pelo */
  geloY: K([[2.45, -0.1], [3.25, 1.35], [4.46, 1.35], [4.47, -1]]),
  cresce: K([[5.55, 1], [6.9, 1.45], [7.5, 1.45], [7.8, 1.88]]),
  cinza: K([[5.7, 0], [6.8, 1]]),
  manchas: K([[6.2, 0], [6.9, 0.75]]),
  rosetas: K([[6.2, 0], [6.9, 1]]),
  noite: K([[44.4, 0], [45.2, 1], [52.0, 1], [52.01, 0]]),
  geloCara: K([[47.15, 0], [47.95, 1], [50.3, 1], [51.3, 0]]),
};
const VEL = 0.62; /* metros por segundo com andar=1 */
/* integração do passo e do avanço guardada em tabela (1/120 s) */
const TAB = (() => { const dt = 1 / 120, n = 61 * 120; const f = new Float32Array(n + 1), z = new Float32Array(n + 1); let fa = 0, zz = -0.35;
  for (let i = 0; i <= n; i++) { f[i] = fa; z[i] = zz; const s = i * dt; const a = trilhas.andar(s); fa += a * 1.5 * dt; if (s < 29.4) zz += a * VEL * dt; } return { f, z }; })();
function integra(t) { const i = clamp(Math.round(t * 120), 0, TAB.f.length - 1); return { fase: TAB.f[i], z: TAB.z[i] }; }
const zParada = integra(29.0).z; /* onde o gato para depois de andar na neve */
const zMonte = integra(12.0).z;

/* trechos da segunda metade */
const zParede = faceZ - 0.62, zRecua = faceZ - 1.05;
const pulo = { t0: 36.2, tPico: 37.55, tChao: 39.7, z0: zRecua, z1: 13.0, pico: P1.topo + 2.6 };
const caca = { x0: faceX2 + 2.3, z: P2.z, tSalto: 55.06, tBate: 55.5, xFim: P2.x - 2.4, xRola: P2.x - 3.2 };
const NOITE = { x: -2.2, z: 13.2, giro: 0.55 };

function poseNo(t) {
  const { fase, z: zi } = integra(t);
  const p = { x: 0, z: zi, giro: trilhas.giro(t), passo: fase, amp: trilhas.andar(t), agacha: trilhas.agacha(t), tremor: trilhas.tremor(t), rolo: trilhas.rolo(t), incl: 0,
    fecha: trilhas.fecha(t), pupila: trilhas.pupila(t), sobr: trilhas.sobr(t), boca: trilhas.boca(t), orelhas: trilhas.orelhas(t),
    cabYaw: trilhas.cabYaw(t), cabPitch: trilhas.cabPitch(t), olhar: [trilhas.olharX(t), 0], raboCurva: trilhas.rabo(t), raboOnda: trilhas.raboOnda(t),
    raboK: trilhas.raboK(t), raboR: trilhas.raboR(t), pataK: trilhas.pataK(t), narizEsc: trilhas.narizEsc(t), mola: 0, molaComp: 1, pernaQ: {}, pernaJ: {} };
  let solto = null; /* altura absoluta quando o gato não está no chão */
  if (t < 29.4) {
    const preso = t > 13.3 && t < 15.0 ? 1 : 0;
    p.pernaQ = { FE: -preso * Math.max(0, Math.sin((t - 13.3) * 7)) * 0.5, FD: -preso * Math.max(0, Math.sin((t - 13.3) * 7 + 3)) * 0.5 + trilhas.pataFD(t) };
    if (t > 16.9 && t < 18.4) p.incl = -0.25 * Math.sin(seg(t, 16.9, 18.4) * Math.PI);
    p.y = alturaChao(p.x, p.z) + trilhas.queda(t) + trilhas.quique(t) + trilhas.afunda(t);
  } else if (t < 33.4) {
    /* olha o carneiro lá em cima, corre até o paredão, tenta escalar e escorrega */
    p.z = K([[31.15, zParada], [31.8, zParede], [32.95, zParede], [33.3, zRecua]])(t);
    p.cabPitch = K([[29.4, -0.1], [30.0, 0.6], [31.0, 0.6], [31.2, 0.1], [31.8, 0.5], [32.9, 0.5], [33.2, 0.2]])(t);
    p.sobr = K([[29.4, 0.6], [31.0, 0.6], [31.2, -0.5], [32.2, -0.5], [32.4, 1.0]])(t);
    p.pupila = K([[29.4, 1.1], [31.0, 1.1], [31.2, 0.6], [32.3, 0.6], [32.4, 1.1]])(t);
    p.boca = K([[29.4, 0], [29.8, 0.5], [31.0, 0.5], [31.2, 0]])(t);
    const sobe = K([[31.75, 0], [32.25, 0.62], [32.3, 0.62], [32.95, 0]], ease)(t);
    p.incl = -1.05 * K([[31.7, 0], [31.85, 1], [32.95, 1], [33.2, 0]])(t);
    const garra = t > 31.8 && t < 32.3 ? Math.sin((t - 31.8) * 22) : 0;
    p.pernaQ = { FE: -1.6 * clamp((t - 31.75) / 0.15) * (t < 33.0 ? 1 : 0) + garra * 0.3, FD: -1.6 * clamp((t - 31.75) / 0.15) * (t < 33.0 ? 1 : 0) - garra * 0.3 };
    p.pernaJ = { FE: t > 31.8 && t < 33.0 ? 0.6 : 0, FD: t > 31.8 && t < 33.0 ? 0.6 : 0 };
    p.tremor = t > 32.3 && t < 32.95 ? 0.6 : 0;
    p.y = alturaChao(p.x, p.z) + sobe;
  } else if (t < 40.2) {
    /* patas de mola, salto de 9 m que passa do penhasco e cai do outro lado */
    p.z = zRecua; p.y = alturaChao(0, zRecua);
    p.mola = K([[34.0, 0], [35.0, 1]], back)(t); p.molaComp = K([[35.3, 1], [36.0, 0.45], [36.2, 1.35], [36.6, 1.0]])(t);
    p.agacha = K([[35.3, 0], [36.0, 0.55], [36.2, 0]])(t);
    p.cabPitch = K([[33.4, 0.2], [34.0, -0.25], [35.2, -0.25], [35.5, 0.45]])(t); p.sobr = K([[33.4, 1.0], [34.0, -0.4]])(t); p.boca = K([[34.2, 0], [34.6, 0.7], [36.2, 0.7], [36.4, 0.2]])(t); p.pupila = K([[33.4, 1.1], [34.0, 0.75]])(t);
    p.olhar = [0, K([[33.4, 0], [33.6, -0.8], [35.2, -0.8], [35.4, 0]])(t)];
    if (t >= pulo.t0) {
      const zz = lerp(pulo.z0, pulo.z1, easeOut(clamp((t - pulo.t0) / (pulo.tChao - pulo.t0)) * 1.0) * 0.55 + clamp((t - pulo.t0) / (pulo.tChao - pulo.t0)) * 0.45);
      const chao = alturaChao(0, zz);
      let y; if (t < pulo.tPico) { const u = (t - pulo.t0) / (pulo.tPico - pulo.t0); y = lerp(p.y, pulo.pico, 1 - (1 - u) * (1 - u)); } else { const u = clamp((t - pulo.tPico) / (pulo.tChao - pulo.tPico)); y = lerp(pulo.pico, chao, u * u); }
      p.z = zz; solto = y; p.y = y;
      p.incl = t < 38.0 ? -0.55 * seg(t, 36.2, 36.5) : -0.55 - Math.PI * 2 * easeIn(clamp((t - 38.0) / 1.65)) * 0.5 - Math.PI * 2 * clamp((t - 38.0) / 1.65) * 0.5;
      p.pernaQ = { FE: -0.9, FD: -0.9, TE: 0.9, TD: 0.9 };
      p.sobr = t < 37.4 ? -0.4 : 1.0; p.boca = t < 37.4 ? 0.7 : 0; p.pupila = t < 37.4 ? 0.75 : 0.45; p.orelhas = t < 37.4 ? 0 : 0.9;
      p.olhar = [0, t < 37.4 ? 0 : 0.6];
      if (t >= pulo.tChao) { p.incl = 0; p.rolo = 1.45; p.pernaQ = { FE: -0.6, FD: 0.4, TE: 0.5, TD: -0.3 }; p.fecha = 0.55; p.olhar = [Math.sin(t * 18) * 0.6, Math.cos(t * 18) * 0.4]; p.mola = 1; p.y = chao - 0.05; }
    }
  } else if (t < 42.2) {
    /* rabo cresce: em pé onde caiu, olha para trás */
    p.z = pulo.z1; p.y = alturaChao(0, p.z);
    p.raboErgue = K([[40.6, 0], [41.2, 0.75], [42.2, 0.75]])(t); p.raboCurva = K([[40.6, 0.25], [41.2, -0.15]])(t); p.raboOnda = 0.25;
    p.cabYaw = K([[40.3, 0], [40.8, 1.1]])(t); p.cabPitch = -0.1; p.sobr = K([[40.2, 1], [41.3, 1], [41.6, -0.3]])(t); p.boca = K([[41.4, 0], [41.8, 0.6]])(t); p.pupila = K([[40.2, 0.5], [41.0, 1.1]])(t);
    p.olhar = [0.7, 0];
  } else if (t < 44.4) {
    /* equilibrista em cima da agulha de pedra */
    const u = t - 42.2; const bal = Math.sin(u * 3.1) * 0.26 * (0.6 + 0.4 * Math.sin(u * 1.3));
    p.x = P3.x; p.z = P3.z; p.giro = Math.PI / 2; p.y = P3.topo - 0.02;
    p.rolo = bal; p.raboBalanco = -bal * 3.0; p.raboLado = -bal * 1.6; p.raboErgue = 0.55; p.raboCurva = 0.05; p.raboOnda = 0.2;
    p.agacha = 0.15; p.cabRolo = -bal * 0.6; p.sobr = 0.6; p.boca = K([[43.4, 0], [43.8, 0.55]])(t); p.olhar = [-bal * 1.5, 0.2];
    p.pernaQ = { FE: 0.15, FD: -0.15, TE: -0.15, TD: 0.15 };
  } else if (t < 52.0) {
    /* noite: sentado tremendo, cara congela; depois se enrola e usa o rabo de cachecol */
    p.x = NOITE.x; p.z = NOITE.z; p.giro = NOITE.giro; p.y = alturaChao(p.x, p.z);
    const enr = K([[48.3, 0], [49.7, 1]])(t);
    p.agacha = lerp(0.6, 0.95, enr); p.tremor = t < 50.3 ? lerp(0.7, 0.3, enr) : 0; p.sobr = K([[44.4, 0.6], [46.0, 1.0], [50.4, 1.0], [50.9, -0.2]])(t);
    p.fecha = K([[44.4, 0.15], [47.4, 0.15], [47.6, 0.5], [49.6, 0.5], [50.4, 0.85], [51.0, 0.7]])(t); p.orelhas = K([[44.4, 0.5], [45.8, 0.9], [50.6, 0.9], [51.0, 0.3]])(t);
    p.boca = K([[50.6, 0], [51.1, 0.55]])(t); p.pupila = 0.9;
    p.cabPitch = lerp(0.0, -0.15, enr); p.cabYaw = lerp(0, -0.1, enr); p.incl = enr * 0.12;
    p.raboEnrola = enr * 1.1; p.raboLado = enr * 1.6; p.raboErgue = -enr * 1.3; p.raboCurva = lerp(0.25, 0, enr); p.raboOnda = 0.1 * (1 - enr); p.raboK = lerp(1.43, 2.0, enr); /* volta por fora do flanco esquerdo e fecha na frente do peito (conta em trabalho/rabo_sim.py) */
    p.pernaQ = { FE: -enr * 0.2, FD: -enr * 0.2 };
  } else {
    /* caçada na nevasca, derrubada, cambalhota e pose final */
    p.giro = -Math.PI / 2; p.z = caca.z; p.x = caca.x0; p.y = alturaChao(p.x, p.z);
    p.agacha = K([[52.4, 0], [52.9, 0.75], [54.9, 0.75], [55.06, 0]])(t); p.sobr = -0.6; p.pupila = 0.6; p.boca = 0; p.orelhas = 0.5;
    p.cabPitch = K([[52.0, 0.35], [53.4, 0.35], [54.5, 0.25]])(t);
    p.rolo = t > 53.6 && t < 55.0 ? Math.sin(t * 16) * 0.08 : 0; p.raboOnda = 1.0; p.raboCurva = 0.1;
    if (t >= caca.tSalto && t < caca.tBate) { const u = (t - caca.tSalto) / (caca.tBate - caca.tSalto); p.x = lerp(caca.x0, C2base[0] + 0.25, u); p.y = lerp(p.y, P2.topo + 0.25, u) + Math.sin(u * Math.PI) * 0.9; solto = p.y;
      p.pernaQ = { FE: -1.3, FD: -1.3, TE: 1.0, TD: 1.0 }; p.boca = 0.2; p.sobr = -0.8; }
    if (t >= caca.tBate && t < 56.35) { const u = clamp((t - caca.tBate) / (56.35 - caca.tBate)); p.x = lerp(C2base[0] + 0.25, caca.xFim, u); const ch = alturaChao(p.x, p.z);
      p.y = lerp(P2.topo + 0.25, ch, u * u) + Math.sin(u * Math.PI) * 0.4; solto = p.y; p.incl = 0; p.rolo = u * Math.PI * 2; p.boca = 0.8; }
    if (t >= 56.35 && t < 57.4) { const u = clamp((t - 56.35) / 1.05); p.x = lerp(caca.xFim, caca.xRola, easeOut(u)); p.y = alturaChao(p.x, p.z) + Math.abs(Math.sin(u * Math.PI * 2)) * 0.15; p.rolo = Math.PI * 2 + easeOut(u) * Math.PI * 2; p.boca = 0.8; p.fecha = 0.6; }
    if (t >= 57.4) { p.x = caca.xRola; p.y = alturaChao(p.x, p.z); p.giro = K([[57.4, -0.6], [57.8, 0.05]])(t); p.agacha = K([[57.4, 0.2], [57.8, 0.5]])(t); p.incl = -0.12; p.rolo = 0;
      p.boca = K([[57.4, 0.6], [58.2, 1.0]])(t); p.fecha = K([[57.4, 0.3], [58.1, 0.25], [59.0, 0.25], [59.06, 1], [59.18, 0.25]])(t); p.sobr = -0.25; p.pupila = 1.0; p.orelhas = 0; p.cabPitch = 0.12; p.cabYaw = K([[57.6, 0.3], [58.4, -0.15]])(t);
      p.raboCurva = 0.45; p.raboOnda = 0.7; p.raboErgue = 0.3; }
  }
  p.solto = solto;
  return p;
}

/* pegadas: cada 16 cm de caminhada vira uma marca (esquerda/direita alternadas) */
(() => { let lado = 1, ac = 0, ult = null;
  for (let s = 1.3; s < 31.8; s += 1 / 60) { const p = poseNo(s); if (p.amp < 0.1) { ult = null; continue; }
    if (ult) ac += Math.hypot(p.x - ult[0], p.z - ult[1]); ult = [p.x, p.z];
    if (ac > 0.16) { ac = 0; lado = -lado; const g = p.giro; const ox = lado * 0.1; pegadas.marcar(s, p.x + Math.cos(g) * ox, p.z - Math.sin(g) * ox, g, s < 15 ? 0.085 : 0.14); } }
  /* marcas do tombo e da cambalhota */
  for (let i = 0; i < 6; i++) pegadas.marcar(56.35 + i * 0.17, lerp(caca.xFim, caca.xRola, i / 5), caca.z + (i % 2 ? 0.1 : -0.1), 0, 0.32);
})();

/* ---------- tomadas (PLANO.md §3): [início, fim, câmera(t, g, p) -> {pos, alvo, fov}] ---------- */
const rel = (g, v) => [g.x + v[0], g.y0 + v[1], g.z + v[2]];
/* deslocamento no referencial do gato (x lado, y altura, z frente) */
const relL = (p, v, y0 = p.y) => { const c = Math.cos(p.giro), s = Math.sin(p.giro); return [p.x + v[0] * c + v[2] * s, y0 + v[1], p.z - v[0] * s + v[2] * c]; };
const TOMADAS = [
  { nome: 'T01', a: 0, b: 2.4, cam: (t, g) => { const u = seg(t, 0, 2.4); return { pos: [lerp(1.55, 1.38, u), lerp(0.95, 0.9, u), lerp(2.8, 2.6, u)], alvo: [0, lerp(0.95, 0.52, seg(t, 0, 0.55)), -0.15], fov: 34 }; } },
  { nome: 'T02', a: 2.4, b: 3.25, cam: (t, g) => { const u = seg(t, 2.4, 3.25); return { pos: [lerp(1.38, 0.95, u), lerp(0.9, 0.82, u), lerp(2.6, 2.05, u)], alvo: [0, lerp(0.52, 0.58, u), -0.1], fov: 34 }; } },
  { nome: 'T03', a: 3.25, b: 4.5, cam: (t, g) => { const u = seg(t, 3.25, 4.5); return { pos: [lerp(0.55, 0.45, u), lerp(0.78, 0.76, u), lerp(2.0, 1.75, u)], alvo: [0, 0.6, 0.1], fov: 34 }; } },
  { nome: 'T04', a: 4.5, b: 5.0, cam: (t, g) => ({ pos: [0.85, 0.78, 2.5], alvo: [0, 0.48, -0.1], fov: 34 }) },
  { nome: 'T05', a: 5.0, b: 7.3, cam: (t, g) => { const ang = lerp(0.5, 0.05, seg(t, 5.0, 7.3)); return { pos: [Math.sin(ang) * 2.4, 0.8, 0.05 + Math.cos(ang) * 2.4], alvo: [0.05, 0.6, 0.12], fov: 34 }; } },
  { nome: 'T06', a: 7.3, b: 8.1, cam: (t, g) => { const u = seg(t, 7.3, 8.1); return { pos: [lerp(2.05, 1.9, u), 0.84, g.z + 0.6], alvo: [0, 0.66, g.z + 0.2], fov: 34 }; } },
  { nome: 'T07', a: 8.1, b: 11.1, cam: (t, g) => ({ pos: rel(g, [0.75, 0.85, 2.35]), alvo: rel(g, [0, 0.52, 0]), fov: 34 }) },
  { nome: 'T08', a: 11.1, b: 13.2, cam: (t, g) => { const u = seg(t, 11.1, 13.0); return { pos: rel(g, [lerp(0.8, 0.6, u), lerp(0.34, 0.26, u), lerp(2.5, 1.95, u)]), alvo: rel(g, [0, 0.22, 0.15]), fov: 34 }; } },
  { nome: 'T09', a: 13.2, b: 14.88, cam: (t, g) => { const u = seg(t, 13.2, 14.75); return { pos: rel(g, [0.05, lerp(0.9, 0.85, u), lerp(2.35, 2.2, u)]), alvo: rel(g, [0, 0.28, 0]), fov: 34 }; } },
  /* T10: 3/4 médio, a pata sai da neve e cresce; T10b: baixo de lado, o gato sobe para cima da neve com as patas largas */
  { nome: 'T10', a: 14.88, b: 16.9, cam: (t, g) => { const u = seg(t, 14.88, 16.9); return { pos: [lerp(1.45, 1.25, u), 0.62, zMonte + lerp(1.75, 1.5, u)], alvo: [0.08, 0.18, zMonte + 0.3], fov: 34 }; } },
  { nome: 'T10b', a: 16.9, b: 18.9, cam: (t, g) => { const u = seg(t, 16.9, 18.9); return { pos: [lerp(2.15, 1.95, u), 0.44, zMonte + lerp(1.2, 1.0, u)], alvo: [0, 0.3, zMonte + 0.12], fov: 34 }; } },
  /* T11: perfil acompanhando a caminhada, pegadas ficando para trás */
  { nome: 'T11', a: 18.9, b: 22.0, cam: (t, g) => ({ pos: [2.35, 0.62, g.z + 0.15], alvo: [0, 0.42, g.z + 0.05], fov: 36 }) },
  /* T12: 3/4 de frente, raio-X do pulmão */
  { nome: 'T12', a: 22.0, b: 25.1, cam: (t, g) => { const u = seg(t, 22, 25.1); return { pos: rel(g, [lerp(1.45, 1.3, u), 0.84, lerp(2.3, 2.05, u)]), alvo: rel(g, [-0.02, 0.56, 0.32]), fov: 36 }; } },
  /* T13: perfil da cabeça, o nariz cresce; T14: 3/4 com o raio-X do nariz */
  { nome: 'T13', a: 25.1, b: 27.3, cam: (t, g) => ({ pos: [-1.3, 0.84, g.z + lerp(1.5, 1.4, seg(t, 25.1, 27.3))], alvo: [0, 0.72, g.z + 0.62], fov: 34 }) },
  { nome: 'T14', a: 27.3, b: 29.4, cam: (t, g) => { const u = seg(t, 27.3, 29.4); return { pos: rel(g, [lerp(1.2, 1.05, u), 0.88, lerp(2.0, 1.8, u)]), alvo: rel(g, [-0.05, 0.68, 0.5]), fov: 34 }; } },
  /* T15: revela o penhasco com o carneiro lá em cima; T16: carneiro; T17: perfil no paredão */
  { nome: 'T15', a: 29.4, b: 30.95, cam: (t, g) => { const u = seg(t, 29.4, 30.95); return { pos: [lerp(1.0, 1.2, u), 1.0, zParada - lerp(3.8, 4.6, u)], alvo: [0, lerp(3.0, 3.6, u), 7.4], fov: 56 }; } },
  { nome: 'T16', a: 30.95, b: 31.75, cam: (t, g) => { const c = C1.raiz.position; const u = seg(t, 30.95, 31.75); return { pos: [c.x + lerp(1.05, 0.9, u), c.y + 0.95, c.z - lerp(1.8, 1.6, u)], alvo: [c.x, c.y + 0.72, c.z], fov: 34 }; } },
  { nome: 'T17', a: 31.75, b: 33.4, cam: (t, g) => ({ pos: [3.0, 1.0, faceZ - 1.1], alvo: [0, 0.65, faceZ - 0.7], fov: 40 }) },
  /* T18: close baixo de lado nas molas; T19: plano aberto subindo com o salto; T20: passa do penhasco e cai */
  { nome: 'T18', a: 33.4, b: 35.6, cam: (t, g, p) => ({ pos: [1.45, 0.42, zRecua - 0.55], alvo: [0, 0.32, zRecua - 0.15], fov: 36 }) },
  { nome: 'T19', a: 35.6, b: 37.3, cam: (t, g, p) => ({ pos: [7.2, 1.8, faceZ - 1.2], alvo: [0, Math.max(0.7, p.y + 0.3), lerp(faceZ - 0.6, p.z, 0.6)], fov: 50 }) },
  { nome: 'T20', a: 37.3, b: 40.2, cam: (t, g, p) => ({ pos: [7.2, P1.topo * 0.55, 10.9], alvo: [0, lerp(P1.topo, p.y + 0.3, 0.75), lerp(9.5, p.z, 0.8)], fov: 52 }) },
  /* T21: de trás em 3/4, o rabo cresce; T22: de baixo, equilibrista na agulha */
  { nome: 'T21', a: 40.2, b: 42.2, cam: (t, g, p) => { const u = seg(t, 40.2, 42.2); return { pos: [lerp(1.55, 1.75, u), 0.8, pulo.z1 - lerp(1.45, 1.75, u)], alvo: [0, 0.45, pulo.z1 - 0.35], fov: 38 }; } },
  { nome: 'T22', a: 42.2, b: 44.4, cam: (t, g, p) => { const u = seg(t, 42.2, 44.4); return { pos: [P3.x + 2.5, P3.topo - lerp(0.8, 0.6, u), P3.z - lerp(1.9, 1.6, u)], alvo: [P3.x, P3.topo + 0.45, P3.z], fov: 40 }; } },
  /* T23: noite, 3/4 aberto; T24: close da cara congelando; T25: de cima, enrolado com o cachecol */
  { nome: 'T23', a: 44.4, b: 46.3, cam: (t, g, p) => { const u = seg(t, 44.4, 46.3); return { pos: relL(p, [lerp(1.55, 1.35, u), 1.0, lerp(2.7, 2.3, u)]), alvo: relL(p, [0, 0.45, 0.2]), fov: 36 }; } },
  { nome: 'T24', a: 46.3, b: 48.2, cam: (t, g, p) => { const u = seg(t, 46.3, 48.2); return { pos: relL(p, [lerp(1.05, 0.85, u), 0.86, lerp(2.0, 1.7, u)]), alvo: relL(p, [0, 0.62, 0.36]), fov: 34 }; } },
  { nome: 'T25', a: 48.2, b: 52.05, cam: (t, g, p) => { const u = seg(t, 48.2, 52.0); return { pos: relL(p, [-lerp(0.95, 0.55, u), lerp(1.15, 0.98, u), lerp(2.6, 2.3, u)]), alvo: relL(p, [-0.1, 0.4, 0.15]), fov: 40 }; } },
  /* T26: por cima do ombro, carneiro no penhasco baixo; T27: agachado de perfil; T28: salto e derrubada; T29: cambalhota; T30: pose final */
  { nome: 'T26', a: 52.05, b: 53.6, cam: (t, g, p) => { const u = seg(t, 52.05, 53.6); return { pos: [caca.x0 + lerp(1.7, 1.45, u), 1.05, caca.z + 1.05], alvo: [P2.x + 0.3, P2.topo + 0.25, P2.z], fov: 42 }; } },
  { nome: 'T27', a: 53.6, b: 55.0, cam: (t, g, p) => { const u = seg(t, 53.6, 55.0); return { pos: [caca.x0 - lerp(0.45, 0.6, u), 0.5, caca.z + lerp(3.4, 3.0, u)], alvo: [caca.x0 - 0.4, 0.32, caca.z], fov: 40 }; } },
  { nome: 'T28', a: 55.0, b: 56.4, cam: (t, g, p) => { const ax = lerp(P2.x + 0.8, p.x, 0.8); return { pos: [ax + 0.8, 1.8, caca.z + 7.5], alvo: [ax, lerp(P2.topo * 0.6, p.y, 0.5), caca.z], fov: 46 }; } },
  { nome: 'T29', a: 56.4, b: 57.4, cam: (t, g, p) => ({ pos: [caca.xRola + 0.9, 0.95, caca.z + 3.0], alvo: [lerp(caca.xFim, caca.xRola, 0.6), 0.3, caca.z], fov: 38 }) },
  { nome: 'T30', a: 57.4, b: 61, cam: (t, g, p) => { const u = seg(t, 57.4, 60.1); return { pos: [caca.xRola + lerp(0.8, 0.3, u), lerp(0.95, 0.85, u), caca.z + lerp(2.9, 2.25, u)], alvo: [caca.xRola - 0.02, 0.5, caca.z], fov: 36 }; } },
];
/* chicotes (whip pan) entre tomadas: [tempo do meio, duração, direção] — o som de whoosh cai no começo */
const CHICOTES = [[7.3, 0.3, -1], [8.1, 0.24, 1], [30.95, 0.3, 1], [33.4, 0.3, -1], [52.05, 0.3, -1]];

function cameraNo(t, g, p) {
  const i = Math.max(0, TOMADAS.findIndex(s => t >= s.a && t < s.b)); const S = TOMADAS[i];
  let c = S.cam(t, g, p); let forca = 0, dir = 1;
  for (const [m, d, dr] of CHICOTES) {
    if (Math.abs(t - m) < d / 2) {
      const u = (t - (m - d / 2)) / d; const A = TOMADAS.find(s => m - d / 2 >= s.a && m - d / 2 < s.b), B = TOMADAS.find(s => m + d / 2 >= s.a && m + d / 2 < s.b);
      const ca = A.cam(m - d / 2, g, p), cb = B.cam(m + d / 2, g, p); const e = ease(u);
      c = { pos: ca.pos.map((v, k) => lerp(v, cb.pos[k], e)), alvo: ca.alvo.map((v, k) => lerp(v, cb.alvo[k], e)), fov: lerp(ca.fov, cb.fov, e) };
      forca = Math.sin(u * Math.PI); dir = dr;
    }
  }
  return { ...c, forca, dir, nome: S.nome };
}

const SELOS = [
  { a: 3.75, b: 4.25, tipo: 'gelo', txt: 'PICOLÉ' },
  { a: 7.5, b: 7.95, tipo: null, txt: '10 CM → 13 CM' },
  { a: 8.5, b: 9.25, tipo: 'certo', txt: 'SACO DE DORMIR' },
  { a: 10.25, b: 11.0, tipo: 'certo', txt: 'CORTA-VENTO' },
  { a: 13.75, b: 14.5, tipo: 'alerta', txt: 'ATOLADO' },
  { a: 18.25, b: 18.85, tipo: 'certo', txt: 'RAQUETE DE NEVE' },
  { a: 22.0, b: 22.45, tipo: 'gelo', txt: '-29 °C' },
  { a: 24.25, b: 24.6, tipo: 'gelo', txt: 'GELADO' },
  { a: 28.25, b: 28.85, tipo: 'certo', txt: 'AQUECEDOR' },
  { a: 36.5, b: 37.1, tipo: 'certo', txt: '9 METROS' },
  { a: 40.0, b: 40.35, tipo: 'erro', txt: null },
  { a: 41.25, b: 42.0, tipo: null, txt: '60 CM → 90 CM' },
  { a: 43.75, b: 44.3, tipo: 'certo', txt: 'EQUILIBRISTA' },
  { a: 45.75, b: 46.5, tipo: 'gelo', txt: '-40 °C' },
  { a: 51.25, b: 51.85, tipo: 'certo', txt: 'CACHECOL' },
  { a: 55.75, b: 56.15, tipo: 'certo', txt: 'PEGUEI' },
];

/* eventos de partículas (presos ao mundo) */
part.jato(0.42, [0, 0.02, -0.35], { n: 160, raio: 0.45, sobe: 0.35, dur: 1.1, tam: 0.07 });
const pontosCorpo = []; for (let i = 0; i < 30; i++) { const a = i / 30 * 6.283; pontosCorpo.push([Math.cos(a) * 0.22, 0.3 + (i % 5) * 0.12, -0.3 + Math.sin(a) * 0.35]); }
part.estouro(4.47, pontosCorpo);
part.jato(4.47, [0, 0.45, -0.3], { n: 140, raio: 0.6, sobe: 0.5, dur: 0.9, tam: 0.05 });
part.jato(11.9, [0, 0.03, integra(11.9).z + 0.2], { n: 120, raio: 0.35, sobe: 0.3, dur: 0.9, tam: 0.06 });
part.jato(12.5, [0, 0.03, integra(12.5).z], { n: 140, raio: 0.45, sobe: 0.35, dur: 1.0, tam: 0.07 });
part.jato(17.6, [0, 0.05, zMonte + 0.1], { n: 120, raio: 0.4, sobe: 0.3, dur: 0.9, tam: 0.06 });
for (const tb of [22.7, 23.55, 24.4]) part.jato(tb, [0, 0.74, zParada + 0.62], { n: 40, raio: 0.12, sobe: 0.12, dur: 0.8, tam: 0.05 }); /* bafo gelado */
part.jato(32.3, [0, 0.4, faceZ - 0.15], { n: 90, raio: 0.25, sobe: 0.2, dur: 0.9, tam: 0.05 });
part.jato(36.2, [0, 0.03, zRecua], { n: 160, raio: 0.5, sobe: 0.4, dur: 1.0, tam: 0.07 });
part.jato(39.7, [0, 0.03, pulo.z1], { n: 200, raio: 0.6, sobe: 0.6, dur: 1.2, tam: 0.08 });
part.jato(55.5, [C2base[0], P2.topo + 0.1, P2.z], { n: 180, raio: 0.6, sobe: 0.6, dur: 1.0, tam: 0.07 });
part.jato(56.35, [caca.xFim, 0.03, caca.z], { n: 220, raio: 0.7, sobe: 0.5, dur: 1.2, tam: 0.09 });

const v3 = new THREE.Vector3(); const wp = new THREE.Vector3();
function tela(pw) { v3.set(...pw).project(camera); return [(v3.x * 0.5 + 0.5) * W, (-v3.y * 0.5 + 0.5) * H, v3.z]; }
function telaDe(obj, off = [0, 0, 0]) { obj.localToWorld(wp.set(...off)); return tela([wp.x, wp.y, wp.z]); }
const SEGURO = { x0: 70, x1: 1080 - 55, y0: 250, y1: 1920 - 420 };
const prender = (x, y, r) => { const k = W / 1080; return [clamp(x, (SEGURO.x0 + 20) * k + r, (SEGURO.x1 - 20) * k - r), clamp(y, (SEGURO.y0 + 130) * k + r, (SEGURO.y1 - 260) * k - r)]; };

const cDia = { fog: new THREE.Color(M.fog.color), nevoa: PELO.uNevoa.value.clone(), hemiC: M.hemi.color.clone(), hemiG: M.hemi.groundColor.clone(), hemiI: M.hemi.intensity, solI: M.sol.intensity, solC: M.sol.color.clone(), ceu: PELO.uCeu.value.clone(), luz: PELO.uCorLuz.value.clone() };
const cNoite = { fog: new THREE.Color('#1e2a48'), hemiC: new THREE.Color('#7f95c8'), hemiG: new THREE.Color('#2a3352'), ceu: new THREE.Color('#3a4670'), luz: new THREE.Color('#8a98c4'), solC: new THREE.Color('#a9bfff') };
function luzes(n, nevasca) {
  M.fog.color.copy(cDia.fog).lerp(cNoite.fog, n); PELO.uNevoa.value.copy(cDia.nevoa).lerp(cNoite.fog, n);
  M.hemi.color.copy(cDia.hemiC).lerp(cNoite.hemiC, n); M.hemi.groundColor.copy(cDia.hemiG).lerp(cNoite.hemiG, n); M.hemi.intensity = lerp(cDia.hemiI, 0.55, n);
  M.sol.intensity = lerp(cDia.solI, 0.55, n); M.sol.color.copy(cDia.solC).lerp(cNoite.solC, n);
  PELO.uCeu.value.copy(cDia.ceu).lerp(cNoite.ceu, n); PELO.uCorLuz.value.copy(cDia.luz).lerp(cNoite.luz, n); PELO.uNoite.value = n * 0.6;
  montMat.emissiveIntensity = montEm * (1 - n * 0.8); montMat.color.setRGB(1 - n * 0.65, 1 - n * 0.6, 1 - n * 0.45);
  const d = 0.006 + nevasca * 0.03 + n * 0.012; M.fog.density = d; PELO.uNevoaDens.value = d;
}

window.frame = (t) => {
  PELO.uTempo.value = t; const ventoF = t > 52 && t < 56.4 ? 2.2 : 1; PELO.uVento.value.set((0.3 + 0.12 * Math.sin(t * 2.7)) * ventoF, 0, 0.05);
  PELO.uGeloY.value = trilhas.geloY(t); PELO.uBrilhoGelo.value = (t > 3.0 && t < 4.47) || (t > 47.2 && t < 50.3) ? 1 : 0;
  PELO.uCresce.value = trilhas.cresce(t); PELO.uCinza.value = trilhas.cinza(t); PELO.uManchas.value = trilhas.manchas(t); PELO.uRosetas.value = trilhas.rosetas(t);
  PELO.uGeloCara.value = trilhas.geloCara(t);
  const noite = trilhas.noite(t); const nevasca = t > 52.0 && t < 56.4 ? 1 : t >= 56.4 && t < 57.4 ? 1 - (t - 56.4) : 0; luzes(noite, nevasca);
  const p = poseNo(t); posar(G, p, t);
  if (p.incl) G.corpo.rotation.x = p.incl; /* incl também gira o corpo inteiro no salto */
  G.raiz.updateMatrixWorld(true);
  monte.ajustar(t < 29.4 ? seg(t, 11.9, 13.1) : 0, 0, zMonte);
  /* carneiros */
  C1.raiz.visible = t > 29.0 && t < 42.2; C2.raiz.visible = t > 51.5;
  C1.cabeca.rotation.x = 0.9 + (t > 31.0 && t < 31.4 ? Math.sin((t - 31.0) / 0.4 * Math.PI) * 0.35 : 0) - (t > 37.2 && t < 38.6 ? 0.6 * Math.sin(seg(t, 37.2, 38.6) * Math.PI) : 0);
  C2.cabeca.rotation.x = 0.9 + (t > 53.0 && t < 53.4 ? Math.sin((t - 53.0) / 0.4 * Math.PI) * 0.35 : 0);
  if (t >= caca.tBate) { const u = clamp((t - caca.tBate) / (56.35 - caca.tBate)); const x = lerp(C2base[0], caca.xFim - 0.5, u); const ch = alturaChao(x, caca.z - 0.5);
    const y = t < 56.35 ? lerp(P2.topo, ch, u * u) + Math.sin(u * Math.PI) * 0.5 : ch; C2.raiz.position.set(t < 56.35 ? x : lerp(caca.xFim - 0.5, caca.xRola - 2.4, easeOut(clamp((t - 56.35) / 1.0))), y, t < 56.35 ? caca.z - 0.45 : lerp(caca.z - 0.45, caca.z - 1.6, easeOut(clamp((t - 56.35) / 1.0))));
    C2.raiz.rotation.set(0, Math.PI / 2, t < 56.35 ? u * Math.PI * 2.5 : Math.PI / 2 + 0.25); }
  else { C2.raiz.position.set(...C2base); C2.raiz.rotation.set(0, Math.PI / 2, 0); }
  const g = { x: p.x, z: p.z, y0: t < 29.4 ? alturaChao(p.x, p.z) + trilhas.afunda(t) * 0.5 : alturaChao(p.x, p.z) };
  const c = cameraNo(t, g, p); camera.position.set(...c.pos); camera.lookAt(...c.alvo); if (camera.fov !== c.fov) { camera.fov = c.fov; camera.updateProjectionMatrix(); }
  /* régua só na tomada T06, encostada no flanco esquerdo, apontando pra fora */
  regua.visible = t > 7.15 && t < 8.15; regua.position.set(0.07, 0.69, p.z + 0.02); regua.rotation.set(0, -Math.PI / 2, -Math.PI / 2, 'YXZ'); regua.scale.setScalar(3.2); regua.position.y = 0.62 + 3.2 * 7 * CM * 1024 / 984;
  M.seguirSol(new THREE.Vector3(p.x, p.y + 0.4, p.z));
  nev.forca = 1 + nevasca * 0.5 + noite * 0.2; nev.atualizar(t, camera); part.atualizar(t); pegadas.atualizar(t, noite);
  scene.updateMatrixWorld(true);
  return palco.quadro(scene, (ctx) => {
    if (c.forca > 0) chicote(ctx, W, H, c.forca, c.dir);
    const k = W / 1080;
    /* ? sobre a cabeça */
    if (t > 0.95 && t < 2.15) { const [x, y] = tela([p.x + 0.05, p.y + 1.35, p.z]); const u = t < 2.0 ? (t - 1.0) / 0.18 : 1 - (t - 2.0) / 0.15; desenharInterrogacao(ctx, W, x, Math.max(y, 330 * k), clamp(u), t); }
    if (t > 37.0 && t < 38.1) { const [x, y] = telaDe(G.cabeca, [0, 0.45, 0]); const [cx, cy] = prender(x, y, 90 * k); const u = t < 37.9 ? (t - 37.0) / 0.18 : 1 - (t - 37.9) / 0.15; desenharInterrogacao(ctx, W, cx, cy, clamp(u), t); }
    /* rótulos com seta */
    if (t > 5.2 && t < 5.95) { const alvo = tela([p.x - 0.18, 0.55, p.z + 0.05]); const u = t < 5.8 ? (t - 5.25) / 0.2 : 1 - (t - 5.8) / 0.15; desenharRotulo(ctx, W, H, 'PELO GROSSO', W * 0.36, H * 0.3, alvo, clamp(u)); }
    if (t > 25.7 && t < 26.6) { const alvo = telaDe(G.nariz, [0, 0, 0.02]); const u = t < 26.45 ? (t - 25.75) / 0.2 : 1 - (t - 26.45) / 0.15; desenharRotulo(ctx, W, H, 'NARIZ', W * 0.62, H * 0.27, alvo, clamp(u)); }
    if (t > 34.2 && t < 35.35) { const L = G.pernas.find(l => l.nome === 'TD') || G.pernas[3]; const alvo = telaDe(L.j, [0, -0.1, 0]); const u = t < 35.2 ? (t - 34.25) / 0.2 : 1 - (t - 35.2) / 0.15; desenharRotulo(ctx, W, H, 'MOLAS', W * 0.5, H * 0.27, alvo, clamp(u)); }
    /* raio-X: pulmão (22,6–25,1) e nariz (27,4–29,35) */
    if (t > 22.55 && t < 25.15) { const [x, y] = telaDe(G.peito, [0, 0.02, 0.05]); const r = 205 * k; const [cx, cy] = prender(x, y, r); const u = t < 24.95 ? (t - 22.6) / 0.25 : 1 - (t - 24.95) / 0.18;
      desenharRaioX(ctx, W, 'pulmao', cx, cy, r, clamp(u), clamp((t - 23.9) / 0.8), t); }
    if (t > 27.35 && t < 29.4) { const [x, y] = telaDe(G.nariz, [0, 0, 0]); const r = 200 * k; const [cx, cy] = prender(x, y + 30 * k, r); const u = t < 29.2 ? (t - 27.4) / 0.25 : 1 - (t - 29.2) / 0.18;
      desenharRaioX(ctx, W, 'nariz', cx, cy, r, clamp(u), clamp((t - 27.55) / 1.1), t); }
    desenharSelos(ctx, W, H, SELOS, t);
    desenharPalavra(ctx, W, H, palavras, t);
  });
};
window.READY = true;

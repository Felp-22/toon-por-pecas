/* Filme do caso leopardo-das-neves (uma página para todo o vídeo; as tomadas seguem o PLANO.md).
   Lê só arquivos do repositório: núcleo, peças do caso e narracao/palavras.json. Nada da pasta referencia. */
import { THREE, K, clamp, lerp, ease, easeIn, easeOut, seg } from '../../../nucleo/core.js';
import { criarPalco } from '../../../nucleo/palco.js';
import { carregarFonte } from '../../../nucleo/legenda.js';
import { PELO, criarBichano, posar, criarMundo, criarNevasca, criarParticulas, criarMonte, alturaChao } from '../pecas.js';
import { palavrasDe, desenharPalavra, desenharSelos, desenharRotulo, desenharInterrogacao, chicote } from '../tela.js';

await carregarFonte('Poppins', '/node_modules/@fontsource/poppins/files/poppins-latin-800-normal.woff2', 800);
await carregarFonte('Poppins', '/node_modules/@fontsource/poppins/files/poppins-latin-900-normal.woff2', 900);
const palavras = palavrasDe(await (await fetch('../narracao/palavras.json')).json());

const palco = criarPalco({ fov: 34, perto: 0.02, longe: 1500 }); const { W, H, camera } = palco;
const scene = new THREE.Scene();
const M = criarMundo(scene); M.fog.density = 0.006; PELO.uNevoaDens.value = 0.006;
const G = criarBichano(); scene.add(G.raiz);
const nev = criarNevasca(scene, 1400); const part = criarParticulas(scene); const monte = criarMonte(scene);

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
  afunda: K([[11.85, 0], [12.4, -0.16], [13.3, -0.32]]),
  fecha: K([[0, 0.1], [1.85, 0.1], [1.92, 1], [2.02, 0.1], [2.4, 0.0], [4.5, 0.0], [4.9, 0.12], [6.3, 0.12], [6.8, 0.55], [11.7, 0.55], [11.95, 0.0], [15, 0.0]]),
  pupila: K([[0, 0.85], [2.5, 0.85], [3.0, 0.7], [4.5, 0.7], [4.8, 1.0], [11.8, 1.0], [12.0, 0.62], [15, 0.7]]),
  sobr: K([[0, 0.5], [0.5, 0.9], [2.4, 0.9], [3.2, 1.0], [4.5, 1.0], [5.0, 0.2], [6.6, -0.35], [11.8, -0.35], [12.0, 1.0], [15, 1.0]]),
  boca: K([[0, 0], [6.6, 0], [7.2, 0.4], [11.8, 0.4], [12.0, 0]]),
  tremor: K([[0, 0], [0.6, 0], [0.9, 0.7], [2.4, 0.7], [2.7, 1.0], [3.2, 1.0], [3.3, 0], [13.2, 0], [13.4, 0.35], [15, 0.35]]),
  agacha: K([[0, 0], [0.42, 0.5], [0.7, 0.05], [2.4, 0.1], [2.9, 0.55], [4.5, 0.55], [4.7, 0.0]]),
  orelhas: K([[0, 0.2], [2.4, 0.4], [2.9, 0.9], [4.5, 0.9], [4.8, 0.0], [11.9, 0], [12.1, 0.6]]),
  cabYaw: K([[0.6, 0], [0.9, -0.45], [1.3, -0.45], [1.6, 0.4], [2.1, 0.4], [2.4, 0], [4.6, 0], [4.65, 0.25], [4.75, -0.25], [4.85, 0.2], [4.95, 0]]),
  cabPitch: K([[0, 0.1], [2.4, 0.1], [2.9, -0.15], [4.5, -0.15], [4.8, 0.05], [11.9, 0.05], [12.1, -0.25], [13.3, 0.1]]),
  olharX: K([[0.6, 0], [0.9, -0.5], [1.3, -0.5], [1.6, 0.5], [2.1, 0.5], [2.4, 0]]),
  rolo: t => (t > 4.5 && t < 5.1 ? Math.sin((t - 4.5) * 40) * 0.12 * (1 - (t - 4.5) / 0.6) : 0),
  andar: K([[0, 0], [1.25, 0], [1.35, 0.6], [2.3, 0.6], [2.4, 0], [8.15, 0], [8.3, 0.85], [11.8, 0.85], [11.95, 0]]),
  rabo: K([[0, 0.35], [2.4, 0.35], [2.9, 0.05], [4.5, 0.05], [4.8, 0.3]]),
  raboOnda: K([[0, 0.4], [2.4, 0.4], [2.6, 0], [4.5, 0], [4.8, 0.6]]),
  /* pelo */
  geloY: K([[2.45, -0.1], [3.25, 1.35], [4.46, 1.35], [4.47, -1]]),
  cresce: K([[5.55, 1], [6.9, 1.45], [7.5, 1.45], [7.8, 1.88]]),
  cinza: K([[5.7, 0], [6.8, 1]]),
  manchas: K([[6.2, 0], [6.9, 0.75]]),
};
const VEL = 0.62; /* metros por segundo com andar=1 */
function integra(t) { let fase = 0, z = -0.35; const dt = 1 / 120; for (let s = 0; s < t; s += dt) { const a = trilhas.andar(s); fase += a * 1.5 * dt; z += a * VEL * dt; } return { fase, z }; }

function poseNo(t) {
  const { fase, z } = integra(t); const x = 0;
  const y = alturaChao(x, z) + trilhas.queda(t) + trilhas.quique(t) + trilhas.afunda(t);
  const preso = t > 13.3 ? Math.max(0, Math.sin((t - 13.3) * 7)) : 0;
  return { x, y, z, giro: 0.22, passo: fase, amp: trilhas.andar(t), agacha: trilhas.agacha(t), tremor: trilhas.tremor(t), rolo: trilhas.rolo(t),
    fecha: trilhas.fecha(t), pupila: trilhas.pupila(t), sobr: trilhas.sobr(t), boca: trilhas.boca(t), orelhas: trilhas.orelhas(t),
    cabYaw: trilhas.cabYaw(t), cabPitch: trilhas.cabPitch(t), olhar: [trilhas.olharX(t), 0], raboCurva: trilhas.rabo(t), raboOnda: trilhas.raboOnda(t),
    pernaQ: { FE: -preso * 0.5, FD: -Math.max(0, Math.sin((t - 13.3) * 7 + 3)) * 0.5 * (t > 13.3 ? 1 : 0) } };
}

/* ---------- tomadas (PLANO.md §3): [início, fim, câmera(t, gato) -> {pos, alvo, fov}] ---------- */
const rel = (g, v) => [g.x + v[0], g.y0 + v[1], g.z + v[2]];
const TOMADAS = [
  { nome: 'T01', a: 0, b: 2.4, cam: (t, g) => { const u = seg(t, 0, 2.4); return { pos: [lerp(1.55, 1.38, u), lerp(0.95, 0.9, u), lerp(2.8, 2.6, u)], alvo: [0, lerp(0.95, 0.52, seg(t, 0, 0.55)), -0.15], fov: 34 }; } },
  { nome: 'T02', a: 2.4, b: 3.25, cam: (t, g) => { const u = seg(t, 2.4, 3.25); return { pos: [lerp(1.38, 0.95, u), lerp(0.9, 0.82, u), lerp(2.6, 2.05, u)], alvo: [0, lerp(0.52, 0.58, u), -0.1], fov: 34 }; } },
  { nome: 'T03', a: 3.25, b: 4.5, cam: (t, g) => { const u = seg(t, 3.25, 4.5); return { pos: [lerp(0.55, 0.45, u), lerp(0.78, 0.76, u), lerp(2.0, 1.75, u)], alvo: [0, 0.6, 0.1], fov: 34 }; } },
  { nome: 'T04', a: 4.5, b: 5.0, cam: (t, g) => ({ pos: [0.85, 0.78, 2.5], alvo: [0, 0.48, -0.1], fov: 34 }) },
  { nome: 'T05', a: 5.0, b: 7.3, cam: (t, g) => { const u = seg(t, 5.0, 7.0); const ang = lerp(0.5, 0.05, seg(t, 5.0, 7.3)); return { pos: [Math.sin(ang) * 2.4, 0.8, 0.05 + Math.cos(ang) * 2.4], alvo: [0.05, 0.6, 0.12], fov: 34 }; } },
  { nome: 'T06', a: 7.3, b: 8.1, cam: (t, g) => { const u = seg(t, 7.3, 8.1); return { pos: [lerp(2.05, 1.9, u), 0.84, g.z + 0.6], alvo: [0, 0.66, g.z + 0.2], fov: 34 }; } },
  { nome: 'T07', a: 8.1, b: 11.1, cam: (t, g) => ({ pos: rel(g, [0.75, 0.85, 2.35]), alvo: rel(g, [0, 0.52, 0]), fov: 34 }) },
  { nome: 'T08', a: 11.1, b: 13.2, cam: (t, g) => { const u = seg(t, 11.1, 13.0); return { pos: rel(g, [lerp(0.8, 0.6, u), lerp(0.34, 0.26, u), lerp(2.5, 1.95, u)]), alvo: rel(g, [0, 0.22, 0.15]), fov: 34 }; } },
  { nome: 'T09', a: 13.2, b: 14.88, cam: (t, g) => { const u = seg(t, 13.2, 14.75); return { pos: rel(g, [0.05, lerp(0.9, 0.85, u), lerp(2.35, 2.2, u)]), alvo: rel(g, [0, 0.28, 0]), fov: 34 }; } },
  { nome: 'T10', a: 14.88, b: 18.9, cam: (t, g) => ({ pos: rel(g, [0.55, 0.22, 1.0]), alvo: rel(g, [0, 0.05, 0.2]), fov: 34 }) },
];
/* chicotes (whip pan) entre tomadas: [tempo do meio, duração, direção] — o som de whoosh cai no começo */
const CHICOTES = [[7.3, 0.3, -1], [8.1, 0.24, 1], [14.88, 0.26, 1]];

function cameraNo(t, g) {
  const i = Math.max(0, TOMADAS.findIndex(s => t >= s.a && t < s.b)); const S = TOMADAS[i];
  let c = S.cam(t, g); let forca = 0, dir = 1;
  for (const [m, d, dr] of CHICOTES) {
    if (Math.abs(t - m) < d / 2) {
      const u = (t - (m - d / 2)) / d; const A = TOMADAS.find(s => m - d / 2 >= s.a && m - d / 2 < s.b), B = TOMADAS.find(s => m + d / 2 >= s.a && m + d / 2 < s.b);
      const ca = A.cam(m - d / 2, g), cb = B.cam(m + d / 2, g); const e = ease(u);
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
];

/* eventos de partículas (presos ao mundo) */
part.jato(0.42, [0, 0.02, -0.35], { n: 160, raio: 0.45, sobe: 0.35, dur: 1.1, tam: 0.07 });
const pontosCorpo = []; for (let i = 0; i < 30; i++) { const a = i / 30 * 6.283; pontosCorpo.push([Math.cos(a) * 0.22, 0.3 + (i % 5) * 0.12, -0.3 + Math.sin(a) * 0.35]); }
part.estouro(4.47, pontosCorpo);
part.jato(4.47, [0, 0.45, -0.3], { n: 140, raio: 0.6, sobe: 0.5, dur: 0.9, tam: 0.05 });

const v3 = new THREE.Vector3();
function tela(pw) { v3.set(...pw).project(camera); return [(v3.x * 0.5 + 0.5) * W, (-v3.y * 0.5 + 0.5) * H, v3.z]; }
let jatoAfundaFeito = false;

window.frame = (t) => {
  PELO.uTempo.value = t; PELO.uVento.value.set(0.3 + 0.12 * Math.sin(t * 2.7), 0, 0.05);
  PELO.uGeloY.value = trilhas.geloY(t); PELO.uBrilhoGelo.value = t > 3.0 && t < 4.47 ? 1 : 0;
  PELO.uCresce.value = trilhas.cresce(t); PELO.uCinza.value = trilhas.cinza(t); PELO.uManchas.value = trilhas.manchas(t);
  const p = poseNo(t); posar(G, p, t);
  if (!jatoAfundaFeito) { part.jato(11.9, [0, 0.03, integra(11.9).z + 0.2], { n: 120, raio: 0.35, sobe: 0.3, dur: 0.9, tam: 0.06 }); part.jato(12.5, [0, 0.03, integra(12.5).z], { n: 140, raio: 0.45, sobe: 0.35, dur: 1.0, tam: 0.07 }); jatoAfundaFeito = true; }
  monte.ajustar(seg(t, 11.9, 13.1), p.x, p.z);
  const g = { x: p.x, z: p.z, y0: alturaChao(p.x, p.z) + trilhas.afunda(t) * 0.5 };
  const c = cameraNo(t, g); camera.position.set(...c.pos); camera.lookAt(...c.alvo); if (camera.fov !== c.fov) { camera.fov = c.fov; camera.updateProjectionMatrix(); }
  /* régua só na tomada T06, encostada no flanco esquerdo, apontando pra fora */
  regua.visible = t > 7.15 && t < 8.15; regua.position.set(0.07, 0.69, p.z + 0.02); regua.rotation.set(0, -Math.PI / 2, -Math.PI / 2, 'YXZ'); regua.scale.setScalar(3.2); regua.position.y = 0.62 + 3.2 * 7 * CM * 1024 / 984;
  M.seguirSol(new THREE.Vector3(p.x, 0.4, p.z));
  nev.forca = 1; nev.atualizar(t, camera); part.atualizar(t);
  return palco.quadro(scene, (ctx) => {
    if (c.forca > 0) chicote(ctx, W, H, c.forca, c.dir);
    /* ? sobre a cabeça */
    if (t > 0.95 && t < 2.15) { const [x, y] = tela([p.x + 0.05, p.y + 1.35, p.z]); const u = t < 2.0 ? (t - 1.0) / 0.18 : 1 - (t - 2.0) / 0.15; desenharInterrogacao(ctx, W, x, Math.max(y, 330 * W / 1080), clamp(u), t); }
    /* rótulo PELO GROSSO com seta para o flanco */
    if (t > 5.2 && t < 5.95) { const alvo = tela([p.x - 0.18, 0.55, p.z + 0.05]); const u = t < 5.8 ? (t - 5.25) / 0.2 : 1 - (t - 5.8) / 0.15; desenharRotulo(ctx, W, H, 'PELO GROSSO', W * 0.36, H * 0.3, alvo, clamp(u)); }
    desenharSelos(ctx, W, H, SELOS, t);
    desenharPalavra(ctx, W, H, palavras, t);
  });
};
window.READY = true;

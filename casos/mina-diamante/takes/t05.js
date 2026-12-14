/* Take 5 do caso mina-diamante: "O próximo engole a pedra." (2,617 s). Papel Atuação.
   Vestiário: o ladrão ergue o diamante da cintura até o peito (brilho em 0,3 a 0,5 s), olha de lado, leva o
   diamante à boca, que abre; a mão encosta no queixo e empurra o diamante para dentro (1,55 a 1,72 s); ele engole
   (cabeça desce e volta, boca apertada), baixa a mão vazia, que sai pela borda de baixo, e sorri de canto.
   Ações com objeto real [I-12]: o diamante é filho da mão H (pegada da biblioteca) até tocar os lábios; dali passa
   a ser filho da cabeça e entra pela boca aberta até ficar dentro da cabeça; a partir de 1,72 s não existe mais
   no mundo (o mundo mudou: mão vazia). Câmera: t05_camera.js (papel Câmera). */
import { THREE, lerp, clamp, aplicarEstilo } from '../../../nucleo/core.js';
import { criarPalco } from '../../../nucleo/palco.js';
import { caminhoDeCamera } from '../../../nucleo/camera.js';
import { blocosDeLegenda, desenharLegenda, carregarFonte } from '../../../nucleo/legenda.js';
import * as A from '../pecas.js';
import * as P from '../pecas_personagens.js';
import * as S from '../pecas_cenarios.js';
import { TOON, LEGENDA, FONTE } from '../estilo.js';
import { TECLAS, FOV, DURACAO } from './t05_camera.js';
aplicarEstilo(TOON);
const DUR = DURACAO ?? 2.617;
const { W, H, camera, quadro } = criarPalco({ fov: FOV ? FOV[0] : 62 });
const CAM = caminhoDeCamera(TECLAS, { duracao: DUR, fov: FOV });
const scene = new THREE.Scene();
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const sm = (x) => { x = clamp(x); return x * x * (3 - 2 * x); };
const seg = (t, a, b) => sm((t - a) / (b - a));
const L3 = (a, b, k) => [lerp(a[0], b[0], k), lerp(a[1], b[1], k), lerp(a[2], b[2], k)];

/* tempos das ações (ficha t05) */
const T_PEITO = 0.5, T_VAI = 1.4, T_LABIO = 1.55, T_SOLTA = 1.62, T_DENTRO = 1.7, T_ENGOLE = [1.72, 2.0], T_BAIXA = [2.0, 2.12];
/* pontos no espaço do ladrão antes da escala (+z = frente, +x = esquerda dele = direita do quadro).
   Boca: cabeça em y = 1,84 + 0,4 (pernaExtra); centro da boca em (0; -0,112; 0,2) da cabeça. */
const D_CINTURA = [0.27, 1.42, 0.36], D_PEITO = [0.2, 1.8, 0.42];
/* boca e lábios lidos da cabeça a cada quadro (a cabeça desce ao encontro da mão): centro da boca em (0; -0,112; 0,2)
   da cabeça; o diamante chega 0,07 à frente dos lábios e a mão empurra até 0,015 (encostando no queixo) */
const BOCA = V(0, -0.112, 0.2), FRENTE_LABIO = V(0, -0.035, 0.07), FRENTE_QUEIXO = V(0, -0.03, 0.015);
let D_LABIO = [0, 2.13, 0.27], D_QUEIXO = [0, 2.13, 0.215];
function lerBoca() { lad.updateMatrixWorld(true); const r = lad.userData.root;
  D_LABIO = r.worldToLocal(cab.localToWorld(BOCA.clone().add(FRENTE_LABIO))).toArray();
  D_QUEIXO = r.worldToLocal(cab.localToWorld(BOCA.clone().add(FRENTE_QUEIXO))).toArray(); }
const ROT_BAIXO = [-0.5, 0, 0], ROT_ALTO = [0, -0.35, 0.12];
const DENTRO_CABECA = V(0, -0.07, -0.03); /* onde o diamante termina, dentro da cabeça (escondido pela própria cabeça) */

let CHUNKS = [], lad, dia, brilho, cab, entrada = null;

function montar() {
  const M = S.ambienteVestiario(scene);
  lad = P.ladrao({ diamond: true }); lad.position.copy(M.marcas.ladrao.pos); scene.add(lad);
  dia = lad.userData.dia; cab = lad.userData.head;
  brilho = A.sparkle2(0.55); scene.add(brilho);
  /* entrada na boca: o diamante sai da mão no instante T_SOLTA; guarda a posição e o giro dele, no espaço da cabeça,
     nesse instante (pose calculada uma vez, para o quadro ser função só do tempo) */
  pose(T_SOLTA); lad.updateMatrixWorld(true); lad.userData.diamanteNaMao(); lad.updateMatrixWorld(true);
  const p = cab.worldToLocal(dia.getWorldPosition(V())); const qc = new THREE.Quaternion(), qd = new THREE.Quaternion(); cab.getWorldQuaternion(qc); dia.getWorldQuaternion(qd);
  entrada = { p, q: qc.invert().multiply(qd) };
  /* giro final: a ponta do diamante (-y dele) vai para dentro da cabeça (-z) */
  entrada.qFim = new THREE.Quaternion().setFromEuler(new THREE.Euler(-Math.PI / 2, 0, 0.3));
}

/* posição do diamante (ou da mão vazia, que segue o mesmo caminho) no tempo t */
function caminhoMao(t) {
  let p = D_CINTURA, r = ROT_BAIXO;
  if (t >= 0) { const k = seg(t, 0.0, T_PEITO); p = L3(D_CINTURA, D_PEITO, k); r = L3(ROT_BAIXO, ROT_ALTO, k); }
  if (t >= T_PEITO) { const w = seg(t, T_PEITO, T_PEITO + 0.3); p = [D_PEITO[0] + 0.015 * Math.sin((t - T_PEITO) * 4.5) * w, D_PEITO[1] + 0.012 * Math.sin((t - T_PEITO) * 6) * w, D_PEITO[2]]; r = [ROT_ALTO[0], ROT_ALTO[1] + 0.25 * Math.sin((t - T_PEITO) * 3.2) * w, ROT_ALTO[2]]; }
  if (t >= T_VAI) { const k = seg(t, T_VAI, T_LABIO); const arco = Math.sin(Math.PI * k) * 0.05; p = L3(p, D_LABIO, k); p[2] += arco; r = L3(r, ROT_ALTO, k); }
  if (t >= T_LABIO) p = L3(D_LABIO, D_QUEIXO, seg(t, T_LABIO, T_SOLTA)); /* a mão empurra até encostar no queixo */
  if (t >= T_BAIXA[0]) { const k = seg(t, T_BAIXA[0], T_BAIXA[1]); p = L3(D_QUEIXO, [0.3, 1.05, 0.3], k); r = L3(ROT_ALTO, ROT_BAIXO, k); }
  return { p, r };
}

function pose(t) {
  const u = lad.userData;
  const ergue = seg(t, 0, T_PEITO), leva = seg(t, T_VAI, T_LABIO), engole = Math.sin(Math.PI * clamp((t - T_ENGOLE[0]) / (T_ENGOLE[1] - T_ENGOLE[0])));
  const baixa = seg(t, T_BAIXA[0], T_BAIXA[1]), sorri = seg(t, 2.05, 2.3);
  u.calcado('bota'); u.legs([0.17, 0.121, 0], [-0.17, 0.121, 0]);
  /* tronco acompanha a mão: gira para o lado do diamante ao erguer, inclina para a frente ao levar à boca, encolhe ao engolir */
  u.tronco(0.02 + 0.05 * leva * (1 - baixa) + 0.03 * engole + 0.006 * Math.sin(t * 4.1), 0.1 * ergue * (1 - leva) - 0.03 * sorri, 0.01 * Math.sin(t * 2.3) + 0.02 * sorri);
  /* cabeça: olha o diamante ao erguer, volta para a frente, desce ao encontro da mão, engole (desce e volta), inclina no sorriso */
  u.cabeca(0.12 * ergue * (1 - seg(t, 0.55, 0.8)) + 0.07 * leva * (1 - seg(t, T_SOLTA, 1.8)) + 0.09 * engole - 0.03 * sorri,
    0.08 * ergue * (1 - seg(t, 0.55, 0.8)) - 0.06 * seg(t, 0.75, 0.95) * (1 - seg(t, 1.15, 1.35)) + 0.07 * sorri,
    0.05 * sorri + 0.01 * Math.sin(t * 1.9));
  /* olhos: no diamante, depois de lado (0,75 a 1,2 s), de volta para a câmera */
  const lado = seg(t, 0.72, 0.85) * (1 - seg(t, 1.15, 1.3)), aoDia = 0.6 * ergue * (1 - seg(t, 0.55, 0.72));
  u.olhar(-1 * lado + 0.35 * aoDia, -0.6 * aoDia - 0.3 * leva * (1 - seg(t, 1.5, 1.65)) + 0.15 * engole);
  /* boca: abre para receber o diamante, fecha apertada ao engolir, sorriso de canto (lado +x) */
  const abre = seg(t, 1.38, 1.5) * (1 - seg(t, 1.68, 1.76));
  if (abre > 0.04) u.boca(0.95 * abre, 0, 0);
  else if (t < 2.0) u.boca(0, -0.5 * seg(t, 1.7, 1.78) * (1 - seg(t, 1.95, 2.05)), 0);
  else u.boca(0, sorri, 1);
  /* braços: a mão H leva o diamante (ou fica no queixo, vazia); a outra fica ao lado do corpo, respirando */
  lerBoca(); const c = caminhoMao(t); lad.updateMatrixWorld(true);
  const wE = u.pulsoPara(c.p, c.r, 'diamante');
  u.arms(wE, [-0.38, 0.84 + 0.006 * Math.sin(t * 5), 0.06], c.r, [0, 0, Math.PI]);
}

/* close de conferência de contato: ?close=px,py,pz,ax,ay,az,fov troca a câmera do take (só para os recortes) */
const CLOSE = new URLSearchParams(location.search).get('close')?.split(',').map(Number);
const camClose = () => { if (!CLOSE) return; camera.position.set(CLOSE[0], CLOSE[1], CLOSE[2]); camera.lookAt(CLOSE[3], CLOSE[4], CLOSE[5]); camera.fov = CLOSE[6] || 30; camera.updateProjectionMatrix(); };

window.frame = (t) => {
  CAM(camera, t); camClose();
  pose(t);
  /* diamante: na mão até T_SOLTA; depois filho da cabeça, entrando pela boca até T_DENTRO; depois não existe mais */
  if (t < T_SOLTA) lad.userData.diamanteNaMao();
  else { if (dia.parent !== cab) cab.add(dia); const k = seg(t, T_SOLTA, T_DENTRO); dia.position.lerpVectors(entrada.p, DENTRO_CABECA, k); dia.quaternion.slerpQuaternions(entrada.q, entrada.qFim, sm(k * 1.6)); dia.visible = t < T_DENTRO; }
  lad.updateMatrixWorld(true);
  /* brilho em estrela no diamante, de 0,3 a 0,5 s (billboard) */
  const b = Math.max(0, 1 - Math.abs(t - 0.4) / 0.12); brilho.visible = b > 0.01 && dia.visible;
  if (brilho.visible) { brilho.position.copy(dia.getWorldPosition(V())).add(V(0.04, 0.05, 0.06)); brilho.quaternion.copy(camera.quaternion); brilho.rotateZ(t * 1.5); brilho.scale.setScalar(b); }
  return quadro(scene, (cx) => desenharLegenda(cx, W, H, CHUNKS, t, LEGENDA));
};
(async () => {
  await carregarFonte(FONTE.nome, FONTE.url, FONTE.peso); await document.fonts.ready;
  montar();
  CHUNKS = blocosDeLegenda(await (await fetch('../narracao/t05_palavras.txt')).text(), DUR, LEGENDA); window.READY = true;
})();

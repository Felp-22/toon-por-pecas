/* Take 4 do caso mina-diamante: "Até as meias." (1,283 s). Papel Atuação.
   Posto de segurança: o ladrão está descalço (as botas dele ficam na mesa de aço, ao fundo); o guarda põe a mão
   direita no braço do ladrão, perto do ombro, e com a esquerda ergue a meia do ladrão até o nariz, cheira, fecha os
   olhos e baixa a meia até o peito. O cheiro (linhas verdes) sai da meia a partir de 0,7 s.
   Ações com objeto real [I-12]: a mão do guarda encosta na manga do ladrão (ponto calculado na superfície do braço
   a cada quadro) e a meia é filha da mão esquerda (pegada da biblioteca, pendurada pela boca) [I-07].
   Câmera: t04_camera.js (papel Câmera). */
import { THREE, lerp, clamp, aplicarEstilo } from '../../../nucleo/core.js';
import { criarPalco } from '../../../nucleo/palco.js';
import { caminhoDeCamera } from '../../../nucleo/camera.js';
import { blocosDeLegenda, desenharLegenda, carregarFonte } from '../../../nucleo/legenda.js';
import * as P from '../pecas_personagens.js';
import * as S from '../pecas_cenarios.js';
import { TOON, LEGENDA, FONTE } from '../estilo.js';
import { TECLAS, FOV, DURACAO } from './t04_camera.js';
aplicarEstilo(TOON);
const DUR = DURACAO ?? 1.283;
const { W, H, camera, quadro } = criarPalco({ fov: FOV ? FOV[0] : 54 });
const CAM = caminhoDeCamera(TECLAS, { duracao: DUR, fov: FOV });
const scene = new THREE.Scene();
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const sm = (x) => { x = clamp(x); return x * x * (3 - 2 * x); };
const seg = (t, a, b) => sm((t - a) / (b - a));
const L3 = (a, b, k) => [lerp(a[0], b[0], k), lerp(a[1], b[1], k), lerp(a[2], b[2], k)];

let CHUNKS = [], ladrao, guarda, meia, cheiro, marrom, branco, M;
/* auxiliares de pose: grupo do tronco (espaço dos pulsos de arms) de cada personagem */
const tronco = (p) => p.userData.upper.children[0];
const mundoParaTronco = (p, v) => { const u = tronco(p); u.updateMatrixWorld(true); return u.worldToLocal(v.clone()); };
const dirParaTronco = (p, d) => { const q = new THREE.Quaternion(); tronco(p).getWorldQuaternion(q); return d.clone().applyQuaternion(q.invert()); };

/* cotovelo do worker2 (mesma fórmula da peça), para achar a superfície do braço do ladrão */
const cotovelo = (sh, w, side) => { const m = [(sh[0] + w[0]) / 2, (sh[1] + w[1]) / 2, (sh[2] + w[2]) / 2]; const d = Math.hypot(w[0] - sh[0], w[1] - sh[1], w[2] - sh[2]); const b = Math.max(0, 0.5 - d) * 0.6 + 0.03; return [m[0] + side * b, m[1] - b * 0.7, m[2] - b * 0.15]; };
const RB = 0.078; /* raio da manga do worker2 */

function montar() {
  M = S.ambientePostoSeguranca(scene, { botas: true });
  const mk = M.marcas;
  /* ladrão: descalço, de frente para +z */
  ladrao = P.ladrao({ descalco: true }); ladrao.position.copy(mk.ladrao.pos); scene.add(ladrao);
  /* guarda: na marca do ambiente, de perfil para a câmera e de frente para o ladrão. Giro -PI/2 - 0,3 (a marca sugere
     ~ -PI/2 - 0,6): com 0,6 a câmera do plano aberto via a nuca do guarda; na referência (1,2 s) o rosto aparece de
     perfil. Assim o ombro direito dele fica do lado do ladrão e a mão alcança a manga sem esticar o braço. */
  guarda = P.guarda(); guarda.position.copy(mk.guarda.pos); guarda.rotation.y = -Math.PI / 2 - 0.3; scene.add(guarda);
  /* a meia do ladrão: já na mão esquerda do guarda (ele tirou dos pés do ladrão antes deste take) */
  meia = S.meiaBranca(); guarda.userData.mao('E', 0.62); guarda.userData.segurar('E', meia, [0, -0.012, 0.074], [0, 0, 0], true);
  /* o resto da fila do take 3 continua no mundo, nos mesmos lugares (fora do quadro neste take) */
  marrom = P.trabalhadorMarrom(); marrom.position.copy(mk.camisaMarrom.pos); marrom.rotation.y = Math.PI; scene.add(marrom);
  branco = P.trabalhadorBranco(); branco.position.copy(mk.capaceteBranco.pos); branco.rotation.y = Math.PI; scene.add(branco);
  cheiro = S.linhasCheiro(); scene.add(cheiro);
}

/* ---------- ladrão: em pé, descalço, braços ao lado do corpo; reage à mão no ombro ---------- */
const MAO_BAIXO = [0, 0, Math.PI];
const PULSO_E = [0.38, 0.84, 0.06], PULSO_D = [-0.38, 0.84, 0.06], OMBRO_E = [0.28, 1.46, 0];
function atuarLadrao(t) {
  const u = ladrao.userData; const resp = Math.sin(t * 5.2) * 0.006;
  const preso = seg(t, 0.5, 0.62); /* a mão do guarda chega em 0,5 s: o ombro cede um pouco e ele fica seguro */
  u.calcado('descalco'); u.legs([0.15, 0.122, 0], [-0.15, 0.122, 0]);
  u.tronco(0.01 * Math.sin(t * 3.1), 0.03 * preso, -0.03 * preso + 0.006 * Math.sin(t * 2.3));
  const wE = [PULSO_E[0] - 0.01 * preso, PULSO_E[1] + resp - 0.02 * preso, PULSO_E[2]], wD = [PULSO_D[0], PULSO_D[1] + resp, PULSO_D[2] + 0.01 * Math.sin(t * 2.7)];
  u.arms(wE, wD, MAO_BAIXO, MAO_BAIXO);
  u.cabeca(-0.02 + 0.015 * Math.sin(t * 2.2), 0.14 * preso, 0.02 * Math.sin(t * 1.7)); u.olhar(0.7 * seg(t, 0.55, 0.7), -0.1 * preso); u.boca(0, -0.4 * preso, 0);
  /* ponto de contato: superfície da manga, 0,12 abaixo do ombro, na frente e do lado do guarda (+x dele) */
  const el = cotovelo(OMBRO_E, wE, 1); const d = V(el[0] - OMBRO_E[0], el[1] - OMBRO_E[1], el[2] - OMBRO_E[2]).normalize();
  const c = V(...OMBRO_E).addScaledVector(d, 0.12); const fora = V(d.y, -d.x, 0).normalize(); if (fora.x < 0) fora.negate();
  /* a mão pega pela frente e por fora da manga (na referência os dedos aparecem na frente do braço, virados para a câmera) */
  const n = fora.multiplyScalar(0.55).add(V(0, 0, 0.85)); n.addScaledVector(d, -n.dot(d)).normalize();
  ladrao.updateMatrixWorld(true); const ui = tronco(ladrao);
  const ponto = ui.localToWorld(c.clone().addScaledVector(n, RB)); const q = new THREE.Quaternion(); ui.getWorldQuaternion(q);
  return { ponto, normal: n.clone().applyQuaternion(q) };
}

/* ---------- guarda: mão direita no braço do ladrão, esquerda com a meia ---------- */
const MK = 1.12; /* maoK do guarda: palma em (0; 0,058k; 0), face da palma em +z (0,6 de achatamento) */
const PALMA_LOCAL = V(0, 0.062 * MK, 0.036 * MK);
/* resolve os dois pulsos para que a palma direita encoste em alvoD e a pega esquerda fique em alvoE (mundo) */
function resolver(wE, wD, alvoE, alvoD, palmaE, palmaD, n = 6) {
  const u = guarda.userData; let err = 0;
  for (let i = 0; i < n; i++) {
    u.arms(wE, wD, palmaE, palmaD); guarda.updateMatrixWorld(true);
    err = 0;
    if (alvoD) { const atual = u.maos[0].g.localToWorld(PALMA_LOCAL.clone()); const a = mundoParaTronco(guarda, alvoD), b = mundoParaTronco(guarda, atual); wD = [wD[0] + a.x - b.x, wD[1] + a.y - b.y, wD[2] + a.z - b.z]; err = Math.max(err, atual.distanceTo(alvoD)); }
    if (alvoE) { const atual = u.maos[1].pega.getWorldPosition(V()); const a = mundoParaTronco(guarda, alvoE), b = mundoParaTronco(guarda, atual); wE = [wE[0] + a.x - b.x, wE[1] + a.y - b.y, wE[2] + a.z - b.z]; err = Math.max(err, atual.distanceTo(alvoE)); }
  }
  return { wE, wD, err };
}
/* caminho da meia (ponto de pega, no espaço do guarda antes da escala; +z = frente dele, +x = esquerda dele) */
const MEIA_PEITO_ALTA = [0.2, 1.88, 0.46], MEIA_NARIZ = [0.06, 2.12, 0.4], MEIA_CHEIRA = [0.05, 2.17, 0.33], MEIA_PEITO = [0.12, 1.96, 0.42];
function caminhoMeia(t) {
  let p = MEIA_PEITO_ALTA;
  if (t >= 0.3) p = L3(MEIA_PEITO_ALTA, MEIA_NARIZ, seg(t, 0.3, 0.62));
  if (t >= 0.62) p = L3(MEIA_NARIZ, MEIA_CHEIRA, seg(t, 0.62, 0.74)); /* aproxima do nariz: cheira (boca da meia logo abaixo do nariz, que desce até ela) */
  if (t >= 0.78) p = L3(MEIA_CHEIRA, MEIA_PEITO, seg(t, 0.78, 1.0));
  const bal = 0.008 * Math.sin(t * 9);
  return [p[0], p[1] + bal, p[2]];
}
let ERRO = 0;
function atuarGuarda(t, contato) {
  const u = guarda.userData; u.descanso();
  const alc = seg(t, 0.2, 0.5); /* braço direito vai ao ombro do ladrão de 0,2 a 0,5 s */
  const cheira = seg(t, 0.55, 0.7) * (1 - seg(t, 0.76, 0.9)), nojo = seg(t, 0.74, 0.92);
  u.tronco(0.05 + 0.06 * alc - 0.04 * nojo, -0.06 * alc, 0.015 * Math.sin(t * 2.4));
  u.cabeca(0.08 + 0.4 * cheira - 0.24 * nojo, 0.22 * alc - 0.08 * cheira, 0.04 * nojo); /* +y: rosto de perfil um pouco para a câmera, como na referência */
  u.olhos(seg(t, 0.7, 0.84)); u.olhar(0.1, -0.5 * cheira); u.boca(0, -0.9 * nojo, 0);
  u.mao('D', lerp(0.15, 0.38, seg(t, 0.45, 0.56)));
  guarda.updateMatrixWorld(true);
  /* alvos no mundo */
  const alvoE = guarda.userData.root.localToWorld(V(...caminhoMeia(t)));
  const alvoD = contato.ponto.clone();
  const palmaD = dirParaTronco(guarda, contato.normal.clone().negate()).toArray();
  const palmaE = [-1, 0, 0.15];
  const r0 = u.ombros; const DESC_D = [r0[0][0] - 0.07, 0.88, 0.05];
  const s = resolver([0.28, 1.6, 0.35], [-0.2, 1.4, 0.4], alvoE, alvoD, palmaE, palmaD);
  /* antes do contato o pulso direito sai do lado do corpo e chega no braço com um pequeno arco */
  const arco = Math.sin(Math.PI * alc) * 0.06;
  const wD = alc >= 1 ? s.wD : [lerp(DESC_D[0], s.wD[0], alc), lerp(DESC_D[1], s.wD[1], alc) + arco, lerp(DESC_D[2], s.wD[2], alc)];
  u.arms(s.wE, wD, palmaE, palmaD); guarda.updateMatrixWorld(true);
  if (alc >= 1) ERRO = s.err;
  return { alvoE };
}

/* ---------- fila ao fundo: parada, com o corpo vivo ---------- */
function atuarFila(t) {
  for (const [p, f] of [[marrom, 0], [branco, 1.3]]) { const u = p.userData; u.descanso(); u.tronco(0.03 + 0.01 * Math.sin(t * 2 + f), 0.02 * Math.sin(t * 1.3 + f), 0); u.cabeca(0.05, 0.08 * Math.sin(t * 1.1 + f), 0); }
}

/* close de conferência de contato: ?close=px,py,pz,ax,ay,az,fov troca a câmera do take (só para os recortes) */
const CLOSE = new URLSearchParams(location.search).get('close')?.split(',').map(Number);
const camClose = () => { if (!CLOSE) return; camera.position.set(CLOSE[0], CLOSE[1], CLOSE[2]); camera.lookAt(CLOSE[3], CLOSE[4], CLOSE[5]); camera.fov = CLOSE[6] || 30; camera.updateProjectionMatrix(); };
window.frame = (t) => {
  CAM(camera, t); camClose();
  const contato = atuarLadrao(t);
  atuarGuarda(t, contato);
  atuarFila(t);
  /* cheiro: sai da boca da meia a partir de 0,7 s e sobe por cima da cabeça do guarda (billboard) */
  cheiro.position.copy(meia.getWorldPosition(V())).add(V(0, 0.05, 0)); cheiro.quaternion.copy(camera.quaternion); cheiro.userData.t(t - 0.7);
  window.ERRO = ERRO; window.PONTOS = { contato: contato.ponto.toArray(), meia: meia.getWorldPosition(V()).toArray() };
  return quadro(scene, (c) => desenharLegenda(c, W, H, CHUNKS, t, LEGENDA));
};
(async () => {
  await carregarFonte(FONTE.nome, FONTE.url, FONTE.peso); await document.fonts.ready;
  montar();
  CHUNKS = blocosDeLegenda(await (await fetch('../narracao/t04_palavras.txt')).text(), DUR, LEGENDA); window.READY = true;
})();

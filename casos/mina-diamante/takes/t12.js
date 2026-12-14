/* Take 12 do caso mina-diamante: "Aí atira por cima da cerca, pro amigo." (4,333 s). Papel Atuação.
   Deserto, lado de dentro da cerca (ambienteCercas, sem a segunda cerca).
   Ladrão (marca ladraoAtira), virado para o amigo (marca amigo, do lado de fora): a mão H (+x, esquerda dele) segura
   o estilingue (filho de H) esticada para a frente; a luva -x pega o diamante na altura do peito e o leva até a
   bolsa do estilingue (0 a 0,4 s), o diamante passa para a bolsa (filho dela), a luva puxa a bolsa até a bochecha
   (0,4 a 0,95 s; a tira se refaz pela bolsa), solta (0,95 s): a bolsa volta para a frente e o diamante sai em 1,0 s.
   Ele mira no rumo do amigo, 15° acima da horizontal (linha bochecha -> forquilha). O voo sai mais inclinado (32°,
   ditado pela gravidade e pelo tempo de voo da ficha); a diferença fica no tranco da bolsa, em 0,05 s.
   Sistema "voo do diamante" [I-12]: de 1,0 a 3,2 s o diamante só obedece à gravidade (9,8 m/s², para baixo), num
   arco único, girando; a velocidade de saída é a que leva da bolsa (em 1,0 s) até o bolso da luva do amigo (em
   3,2 s). Nada de animação própria: p(t) = p0 + v0 (t - 1) + g (t - 1)² / 2. window.voo devolve p0, v0 e T para o
   papel Câmera seguir o diamante.
   Amigo: espera com a luva de beisebol (filha da mão direita, 'D') na altura do quadril, acompanhando o diamante
   com a cabeça; de 2,7 a 3,2 s ergue a luva até o peito com o bolso para a frente; em 3,2 s o diamante entra no
   bolso (filho da luva) com um tranco de 3 cm e poeira pequena; some dentro da luva em 3,25 s. De 3,4 s ao fim
   comemora: fecha o punho esquerdo, ao lado da luva na altura do ombro, e o sacode duas vezes, sorrindo.
   Câmera: t12_camera.js (papel Câmera). */
import { THREE, V, iniciarTake, seg, clamp, lerp, sm, olharPara, respira, pulsoW2, eulerDeBase, giroNoTronco, paraTroncoMundo, troncoParaMundo } from './t06_t13_atuacao.js';
const PROVISORIA = { DURACAO: 4.333, FOV: [40, 44], TECLAS: [
  [0, [0.4, 1.3, 4.7], [-2.0, 1.4, 8.2]], [0.95, [0.3, 1.35, 4.9], [-2.0, 1.5, 8.0]], [1.6, [0.6, 2.4, 2.5], [-1.8, 4.5, -2.0]], [2.3, [0.2, 4.0, -5.0], [-1.4, 5.5, -14.0]],
  [3.0, [-0.6, 2.4, -19.5], [-1.0, 2.0, -29.0]], [4.333, [-0.3, 1.45, -26.8], [-1.0, 1.25, -30.0]]] };
const K = await iniciarTake('12', PROVISORIA);
const { camera, quadro, CAM } = K;
const A = await import('../pecas.js'); const N = await import('../pecas_t06_t20.js'); const P = await import('../pecas_personagens.js');

const scene = new THREE.Scene();
const M = N.ambienteCercas(scene, { segunda: false }); const mk = M.marcas;
/* ---------- personagens e objetos ---------- */
const lad = P.ladraoFigurino(); lad.position.copy(mk.ladraoAtira.pos); scene.add(lad); const u = lad.userData; const ESC = u.escala;
const am = P.amigo(); am.position.copy(mk.amigo.pos); scene.add(am); const ua = am.userData;
lad.rotation.y = Math.atan2(am.position.x - lad.position.x, am.position.z - lad.position.z);
am.rotation.y = Math.atan2(lad.position.x - am.position.x, lad.position.z - am.position.z);
const est = N.estilingue(); u.H.add(est); est.position.set(0, 0.02, 0);
const luva = N.luvaBeisebol(); ua.mao('D', 0.55); ua.segurar('D', luva, [0, -0.028, -0.052], [0, 0, 0]);
const dia = A.diamond(0.1); scene.add(dia);
const poeira = N.poeira({ raio: 0.14, n: 6, dura: 0.35, semente: 9 }); scene.add(poeira);
const LUVA_L = u.luvas[0]; /* luva -x do ladrão */
const UP = V(0, 1, 0), G = V(0, -9.8, 0);
const T_PEGA = 0.4, T_SOLTA = 0.95, T_SAI = 1.0, T_LUVA = 3.2, T_SOME = 3.25;
const OFF_PINCA = 0.1, OFF_DIA = 0.135; /* da luva -x: pinça (ponta dos dedos) e diamante, ao longo dos dedos */

/* ---------- ladrão ---------- */
let AIM = V(0, 0.5, 1).normalize(); /* direção do lançamento (mundo); acertada em montar() */
/* mira do corpo: o rumo horizontal do lançamento, 15° acima da horizontal (a referência mira quase na altura do rosto;
   com a forquilha a 32°, a saída real do voo, a mão do estilingue passaria acima do capacete) */
const ELEV_POSE = 15 * Math.PI / 180;
const mira = () => { const h = V(AIM.x, 0, AIM.z).normalize(); return h.multiplyScalar(Math.cos(ELEV_POSE)).add(V(0, Math.sin(ELEV_POSE), 0)).normalize(); };
const baseAim = () => { const Z = mira(); const Y = UP.clone().addScaledVector(Z, -UP.dot(Z)).normalize(); const X = V().crossVectors(Y, Z); return { X, Y, Z, q: new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(X, Y, Z)) }; };
function bochecha() { lad.updateMatrixWorld(true); return u.head.localToWorld(V(-0.15, -0.05, 0.16)); }
/* pose do corpo e da mão do estilingue; devolve pontos do mundo para a outra mão */
function poseLadrao(t) {
  const r = respira(t, 1.2); const puxa = seg(t, T_PEGA, T_SOLTA) * (1 - seg(t, 1.2, 1.8));
  u.calcado('bota'); u.legs([0.2, 0.121, 0.14], [-0.2, 0.121, -0.12]);
  u.tronco(-0.04 * puxa + r.x, -0.22 - 0.06 * puxa + r.y, r.z);
  /* cabeça: mira pela forquilha até soltar; depois segue o diamante */
  const b = baseAim(); const M = b.Z; lad.updateMatrixWorld(true);
  const olhaMira = u.head.getWorldPosition(V()).addScaledVector(M, 5);
  const alvo = t < T_SAI || !VOO ? olhaMira : olhaMira.clone().lerp(vooEm(Math.min(t, T_LUVA)), seg(t, T_SAI, 1.25));
  const ol = olharPara(lad, alvo, 1, [0.9, 0.6]); u.cabeca(ol[0], ol[1], 0.08 * puxa); u.olhar(0, 0.2);
  u.boca(0, t < T_SAI ? 0.2 : 0.6 * seg(t, 1.05, 1.3), 0);
  /* mão do estilingue: punho no prolongamento bochecha -> direção do lançamento, a um braço de distância */
  const C = bochecha();
  const grip = C.clone().addScaledVector(M, 0.6 * ESC).addScaledVector(b.Y, -0.19 * ESC);
  const centroH = grip.clone().addScaledVector(b.Y, -0.02 * ESC);
  const hT = paraTroncoMundo(lad, centroH).toArray(); const hrot = giroNoTronco(lad, b.q);
  return { C, b, hT, hrot };
}
/* ponto da bolsa (mundo) no tempo t */
function bolsaMundo(t, C, b) {
  const AIM = b.Z; lad.updateMatrixWorld(true); const rest = est.localToWorld(est.userData.repouso.clone());
  if (t < T_PEGA) return rest;
  if (t < T_SOLTA) return rest.lerp(C.clone().addScaledVector(AIM, 0.02 * ESC), sm((t - T_PEGA) / (T_SOLTA - T_PEGA)));
  if (t < T_SAI) { const k = (t - T_SOLTA) / (T_SAI - T_SOLTA); return C.clone().addScaledVector(AIM, 0.02 * ESC).lerp(rest, k * k); }
  const dt = t - T_SAI; return rest.addScaledVector(AIM, 0.05 * ESC * Math.sin(dt * 40) * Math.exp(-dt * 8));
}
function atuarLadrao(t) {
  const { C, b, hT, hrot } = poseLadrao(t); const AIM = b.Z;
  const wH = pulsoW2(hT, 1);
  /* luva -x: dedos ao longo da mira, face achatada para cima e para baixo (pinça) */
  const qL = new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(V().crossVectors(AIM, b.Y), AIM, b.Y));
  const lrot = giroNoTronco(lad, qL);
  u.arms(wH, [-0.38, 0.9, 0.1], hrot, lrot); lad.updateMatrixWorld(true);
  const pB = bolsaMundo(t, C, b);
  est.userData.puxar(t >= T_PEGA ? est.worldToLocal(pB.clone()) : null);
  /* pinça: antes da pega, do peito até a bolsa em repouso; puxando, na bolsa; solta, fica na bochecha e desce */
  let pinca;
  const peito = troncoParaMundo(lad, [-0.1, 1.3, 0.32]);
  if (t < T_PEGA) pinca = peito.lerp(pB, sm(t / T_PEGA));
  else if (t < T_SOLTA) pinca = pB;
  else pinca = C.clone().addScaledVector(AIM, 0.02 * ESC).add(V(0, -0.35 * ESC * seg(t, 1.1, 1.6), -0.0)).addScaledVector(AIM, -0.12 * ESC * seg(t, T_SOLTA, 1.15));
  const centroL = pinca.addScaledVector(AIM, -OFF_PINCA * ESC);
  const wL = pulsoW2(paraTroncoMundo(lad, centroL).toArray(), -1);
  u.arms(wH, wL, hrot, lrot); lad.updateMatrixWorld(true);
  return { pB };
}
/* ---------- amigo ---------- */
const BR_AMIGO = { maoK: 1.05, braco1: 0.34, braco2: 0.32 };
function poseAmigo(t) {
  const r = respira(t, 1.0); const ergue = seg(t, 2.7, 3.15); const tranco = Math.sin(Math.PI * clamp((t - T_LUVA) / 0.18)); const festa = seg(t, 3.4, 3.55);
  ua.legs([0.17, 0.122, 0.03], [-0.17, 0.122, -0.03]);
  ua.tronco(0.03 * ergue - 0.06 * tranco + r.x, 0.06 * festa + r.y, r.z);
  /* luva: do quadril até o peito, bolso para a frente e um pouco para cima */
  const baixa = [-0.33, 1.02, 0.2], alta = [-0.12, 1.3, 0.42];
  const wD = baixa.map((v, i) => v + (alta[i] - v) * ergue); wD[2] -= 0.03 * tranco / (ua.escala || 1);
  const palmaD = [0.1 * (1 - ergue), 0.35 * ergue, 1];
  /* mão esquerda: solta ao lado; na festa, punho fechado perto da luva, sacudindo duas vezes */
  const sac = festa * Math.max(0, Math.sin((t - 3.45) * Math.PI * 2 / 0.42)) * (t < 4.3 ? 1 : 0);
  const solta = [0.34, 0.9 + 0.005 * Math.sin(t * 3), 0.07], punho = [0.3, 1.32 + 0.08 * sac, 0.3];
  const wE = solta.map((v, i) => v + (punho[i] - v) * festa);
  ua.arms(wE, wD, festa > 0.5 ? [-1, 0, 0.2] : null, palmaD); ua.mao('E', 0.15 + 0.85 * festa);
  am.updateMatrixWorld(true);
  const ol = t < 1.0 || !VOO ? [0.0, 0] : olharPara(am, vooEm(Math.min(t, T_LUVA)), 1, [0.9, 0.6]);
  const ola = t < T_LUVA ? ol : [0.25 * (1 - festa) + 0.05 * sac, 0.0];
  ua.cabeca(ola[0], ola[1], 0.05 * festa); ua.boca(0, festa > 0.1 ? festa : 0, 0);
}
/* ---------- voo ---------- */
let VOO = null;
const vooEm = (t) => { const d = t - T_SAI; return VOO.p0.clone().addScaledVector(VOO.v0, d).addScaledVector(G, 0.5 * d * d); };
function montar() {
  /* fim do voo: o bolso da luva com o amigo posado em 3,2 s */
  poseAmigo(T_LUVA); am.updateMatrixWorld(true); const pFim = luva.localToWorld(luva.userData.bolso.clone());
  /* direção do lançamento: itera (pose em 1,0 s -> saída -> velocidade -> nova direção) */
  const T = T_LUVA - T_SAI;
  for (let i = 0; i < 5; i++) { atuarLadrao(T_SAI); const p0 = est.localToWorld(V(0, 0, 0.035).add(est.userData.bolsa.position));
    const v0 = pFim.clone().sub(p0).addScaledVector(G, -0.5 * T * T).divideScalar(T); AIM = v0.clone().normalize(); VOO = { p0, v0, T, pFim }; }
}
montar();
window.voo = () => ({ p0: VOO.p0.toArray(), v0: VOO.v0.toArray(), saida: T_SAI, chegada: T_LUVA, g: -9.8, pFim: VOO.pFim.toArray() });
window.diamante = (t) => (t >= T_SAI && t <= T_LUVA ? vooEm(t).toArray() : null);

/* diamante: na pinça (filho da luva -x), na bolsa (filho dela), no ar (só gravidade), no bolso da luva do amigo */
function atuarDiamante(t) {
  if (t < T_PEGA) { LUVA_L.add(dia); dia.position.set(0, OFF_DIA, 0); dia.rotation.set(0.3, 0, 0.2); dia.visible = true; }
  else if (t < T_SAI) { est.userData.bolsa.add(dia); dia.position.set(0, 0, 0.035); dia.rotation.set(0.3 + Math.PI / 2, 0, 0.2); dia.visible = true; }
  else if (t < T_LUVA) { scene.add(dia); dia.position.copy(vooEm(t)); dia.rotation.set(9 * (t - T_SAI), 4 * (t - T_SAI), 0.3); dia.visible = true; }
  else { luva.add(dia); dia.position.copy(luva.userData.bolso); dia.rotation.set(0.4, 0, 0); dia.visible = t < T_SOME; }
}
window.frame = (t) => {
  CAM(camera, t);
  atuarLadrao(t); poseAmigo(t); atuarDiamante(t);
  poeira.position.copy(VOO.pFim).setY(VOO.pFim.y - 0.1); poeira.userData.t(t - T_LUVA);
  return quadro(scene, (c) => K.legenda(c, t));
};
/* contatos: pinça x bolsa (antes de soltar), diamante x bolso (no fim do voo), ponto mais alto do voo */
window.medir = (ts) => ts.split(';').map(Number).map(t => { window.frame(t); scene.updateMatrixWorld(true);
  const pinca = LUVA_L.localToWorld(V(0, OFF_PINCA, 0)), bolsa = est.userData.bolsa.getWorldPosition(V());
  const vy = VOO.v0.y, tTopo = T_SAI + vy / 9.8; const topo = vooEm(tTopo);
  return { t, pincaBolsa_cm: +(pinca.distanceTo(bolsa) * 100).toFixed(1), diamante: dia.getWorldPosition(V()).toArray().map(v => +v.toFixed(2)), topoVoo_m: +topo.y.toFixed(2), velSaida_ms: +VOO.v0.length().toFixed(1) }; });
window.READY = true;

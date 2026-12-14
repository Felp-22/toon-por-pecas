/* Take 14 do caso mina-diamante: "Agora tudo cai na areia," (2,667 s). Papel Atuação.
   Deserto, lado de dentro da cerca: o ladrão segura o estilingue com a mão +x (esquerda dele, lado esquerdo do
   quadro), pinça a bolsa com o diamante na outra mão e puxa a tira (0 a 0,3 s); solta (0,30 s): a tira volta e o
   diamante sai voando. Sistema "voo do diamante" [I-12]: uma regra só (gravidade G, ajudante vooDiamante) leva o
   diamante num arco por cima da primeira cerca até a faixa rastelada (pouso em 1,6 s, poeira de 1,6 a 1,9 s);
   ele quica, corre na direção do arremesso freando e para perto da borda de trás da faixa (2,55 s), deitado.
   Ações com objeto real: o estilingue é filho da mão +x (pegada da biblioteca) [I-07]; a bolsa da tira acompanha a
   ponta dos dedos da outra luva enquanto ela puxa; o diamante é filho da bolsa até o disparo.
   Mundo: ambienteCercas (Elementos), ladrão na marca ladraoAtira, pouso na marca quedaT14.
   Câmera: t14_camera.js (papel Câmera); enquanto não existe, câmera provisória (só para os testes da Atuação). */
import { THREE, lerp, clamp, aplicarEstilo } from '../../../nucleo/core.js';
import { criarPalco } from '../../../nucleo/palco.js';
import { caminhoDeCamera } from '../../../nucleo/camera.js';
import { blocosDeLegenda, desenharLegenda, carregarFonte } from '../../../nucleo/legenda.js';
import { TOON, LEGENDA, FONTE } from '../estilo.js';
import { V, sm, seg, L3, carregarCamera, vistaFixa, tronco, paraTronco, pulsoW2, pousar, baseDe, vooDiamante, fimDoVooT14, D_T14, relatorio, distSeg } from './t14_t20_atuacao.js';
aplicarEstilo(TOON);
await carregarFonte(FONTE.nome, FONTE.url, FONTE.peso); /* antes das peças: placas desenham texto */
const A = await import('../pecas.js'); const N = await import('../pecas_t06_t20.js'); const P = await import('../pecas_personagens.js');

const PROVISORIA = { DURACAO: 2.667, FOV: [48, 50], TECLAS: [
  [0.0, [-3.6, 1.3, 10.2], [-0.8, 1.5, 4.5]], [0.4, [-3.0, 1.9, 9.6], [0.0, 3.6, 2.0]], [0.8, [-1.0, 4.6, 4.0], [0.6, 2.2, -3.0]],
  [1.5, [0.2, 3.0, 0.8], [1.6, 0.0, -5.6]], [2.0, [0.6, 2.6, 0.2], [1.9, 0.0, -6.8]], [2.667, [0.8, 2.5, -0.2], [2.0, 0.0, -7.3]]] };
const CAMD = await carregarCamera(new URL('./t14_camera.js', import.meta.url).href, PROVISORIA);
const DUR = CAMD.DURACAO;
const { W, H, camera, quadro } = criarPalco({ fov: CAMD.FOV[0] });
const CAM = vistaFixa() || caminhoDeCamera(CAMD.TECLAS, { duracao: DUR, fov: CAMD.FOV });
const scene = new THREE.Scene();
const amb = N.ambienteCercas(scene); const mk = amb.marcas, pc = amb.pecas;
const Y_FAIXA = 0.012; /* a faixa rastelada fica 1,2 cm acima do chão (faixaRastelada) */

/* tempos (ficha t14) */
const T_PUXA = 0.28, T_SOLTA = 0.30, T_SAI = 0.33, T_POUSO = 1.6, T_PARA = 2.55;

/* ---------- ladrão: na marca, virado para o ponto de queda ---------- */
const lad = P.ladraoFigurino(); const u = lad.userData; const ESC = u.escala;
const AIM = Math.atan2(mk.quedaT14.pos.x - mk.ladraoAtira.pos.x, mk.quedaT14.pos.z - mk.ladraoAtira.pos.z);
lad.position.copy(mk.ladraoAtira.pos); lad.rotation.y = AIM + 0.35; scene.add(lad); /* corpo de três-quartos: o braço do estilingue aponta o alvo */
const MAO_H = u.H, LUVA_L = u.luvas[0];

/* ---------- estilingue na mão +x; diamante na bolsa ---------- */
const est = N.estilingue(); MAO_H.add(est); est.position.set(0, -0.035, 0.0);
const dia = A.diamond(0.06); const bolsa = est.userData.bolsa; bolsa.add(dia); dia.position.set(0, 0.005, 0.035);
const poeira = N.poeira({ raio: 0.55, dura: 0.3 }); scene.add(poeira);

/* pose: pulsos em espaço do tronco */
const H_EST = [0.2, 1.58, 0.6], ROT_H = [-0.15, 0.25, 0.0];        /* braço do estilingue esticado para o alvo */
const L_MEIO = [0.1, 1.58, 0.36], L_PUXADO = [-0.08, 1.63, 0.12], L_DEPOIS = [-0.22, 1.28, 0.22];
const QW = new THREE.Quaternion(), QH = new THREE.Quaternion();
function pose(t) {
  const puxa = seg(t, 0, T_PUXA), solta = seg(t, T_SOLTA, T_SOLTA + 0.06), depois = seg(t, 0.4, 0.75);
  u.calcado('bota'); u.legs([0.21, 0.121, 0.2], [-0.21, 0.121, -0.16]);
  /* tronco: gira para o lado do estilingue ao puxar, recua no disparo, respira */
  u.tronco(-0.03 - 0.04 * solta * (1 - depois) + 0.004 * Math.sin(t * 5), -0.35 + 0.06 * puxa - 0.05 * solta, 0.02 * puxa);
  /* cabeça: mira por cima do estilingue, depois acompanha o voo (para cima) */
  u.cabeca(0.04 - 0.25 * depois, -0.25 + 0.06 * puxa, 0.0); u.olhar(0.2, 0.3 * depois); u.boca(0, 0.4 * depois, 1);
  const wH = pulsoW2(L3(H_EST, [0.22, 1.62, 0.58], depois), 'H');
  const wL = solta > 0 ? L3(L_PUXADO, L_DEPOIS, depois) : L3(L_MEIO, L_PUXADO, puxa);
  u.arms(wH, pulsoW2(wL, 'L'), ROT_H, [-0.6, 0.4, -1.2 + 0.5 * solta]);
  /* estilingue: forquilha para cima e tira puxada para o atirador (mesmo giro do corpo, no mundo) */
  lad.updateMatrixWorld(true); lad.getWorldQuaternion(QW); MAO_H.getWorldQuaternion(QH); est.quaternion.copy(QH.invert().multiply(QW));
  est.updateMatrixWorld(true);
  /* bolsa: na ponta dos dedos da luva -x enquanto ela puxa; no disparo a tira volta ao repouso */
  const centroL = LUVA_L.getWorldPosition(V()), forca = est.localToWorld(V(0, 0.2, 0));
  const pinca = est.worldToLocal(centroL.clone().addScaledVector(forca.clone().sub(centroL).normalize(), 0.075));
  const rep = est.userData.repouso; const k = clamp((t - T_SOLTA) / 0.045);
  est.userData.puxar(k <= 0 ? pinca : pinca.clone().lerp(rep, 1 - Math.pow(1 - k, 2)));
}

/* ---------- voo: P0 = diamante no instante em que sai da bolsa ---------- */
pose(T_SAI); lad.updateMatrixWorld(true);
const P0 = dia.getWorldPosition(V());
const FIM = fimDoVooT14(mk);
const L = mk.quedaT14.pos.clone(); L.y = Y_FAIXA + 0.045;
const VOO = vooDiamante({ P0, L, t0: T_SAI, t1: T_POUSO, D: D_T14, tPara: T_PARA, yChao: Y_FAIXA, dirChao: FIM.dir });
const ANG_FIM = VOO.em(T_PARA + 1).ang;
const qGiro = new THREE.Quaternion();
function diamante(t) {
  if (t < T_SAI) { if (dia.parent !== bolsa) { bolsa.add(dia); dia.position.set(0, 0.005, 0.035); dia.rotation.set(0, 0, 0); } return; }
  if (dia.parent !== scene) scene.add(dia);
  const e = VOO.em(Math.min(t, T_PARA + 1)); dia.position.copy(e.p);
  qGiro.setFromAxisAngle(VOO.eixo, e.ang - ANG_FIM); dia.quaternion.copy(qGiro).multiply(FIM.qDeitado);
  /* no chão: o ponto mais baixo encosta na faixa; no ar: nunca abaixo dela */
  if (e.noChao) pousar(dia, Y_FAIXA); else if (baseDe(dia) < Y_FAIXA) pousar(dia, Y_FAIXA);
}

/* ---------- contatos ---------- */
const R = relatorio();
R.medir('bolsa × ponta da luva -x (m, até 0,30 s)', (t) => t < T_SOLTA ? bolsa.getWorldPosition(V()).distanceTo(LUVA_L.getWorldPosition(V())) - 0.075 * ESC : null);
R.medir('diamante: base − faixa (m)', () => baseDe(dia) - Y_FAIXA);
R.medir('diamante: altura do centro sobre o poste da cerca 1 (m, no instante da passagem)', (t) => Math.abs(dia.position.z) < 0.25 && t > T_SAI && t < T_POUSO ? dia.position.y - pc.cerca1.userData.altura : null);
R.medir('diamante: distância à borda de trás da faixa (m)', () => dia.position.z - (-8.5 + 0.3));

let CHUNKS = [];
const frame = (t) => {
  CAM(camera, t); pose(t); diamante(t);
  poeira.position.set(L.x, 0, L.z); poeira.userData.t(t - T_POUSO);
  return quadro(scene, (c) => desenharLegenda(c, W, H, CHUNKS, t, LEGENDA));
};
window.frame = frame; window.contatos = R.rodar(frame);
CHUNKS = blocosDeLegenda(await (await fetch('../narracao/t14_palavras.txt')).text(), DUR, LEGENDA);
window.READY = true;

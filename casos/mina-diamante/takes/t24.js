/* Take 24 do caso mina-diamante: "amarra a pedra" (1,617 s). Papel Atuação. Câmera: t24_camera.js (papel Câmera).
   Cerca com fios (ambienteCerca), close lateral das mãos. O pombo fica em pé nas costas da luva H (+x do ladrão),
   antebraço na horizontal. A outra mão (lg) segura o diamante pequeno junto à perna do pombo e dá o nó (0 a 0,8 s):
   o fio, preso na perna (pega do pombo), vai ficando mais longo enquanto a mão puxa e torce. Em 0,8 s a mão solta:
   o diamante fica pendurado no fio e balança (amortecido); a mão volta para baixo do pombo, encostando por baixo da
   luva H, e o pombo olha para a direita no fim.
   Objetos reais [I-07, I-12]: o diamante é a peça diamantePendurado presa à pega do pombo (perna -x); enquanto a mão
   segura, a luva lg acompanha o diamante (centro da luva a 0,05 m dele); os pés do pombo ficam na superfície real da
   luva H (raio de cima para baixo). */
import { THREE, lerp } from '../../../nucleo/core.js';
import { abrirTake, V, seg, L3, ladraoEmPe, pulsoMao, paraRaiz, trajeto, pomboParado, superficieAbaixo, malhasDe, folga } from './t21_t36_atuacao.js';

const PROV = { FOV: [48, 46], TECLAS: [[0, [0.75, 1.35, 2.5], [0.1, 1.15, 1.55]], [1.617, [0.72, 1.28, 2.42], [0.1, 1.1, 1.55]]] };
const K = await abrirTake('24', 1.617, PROV);
const { S, A, P, scene, camera, CAM, quadro, legenda } = K;
const amb = S.ambienteCerca(scene); const mk = amb.marcas;
const lad = P.ladraoFigurino(); const u = lad.userData; lad.position.copy(mk.ladrao.pos); lad.rotation.y = 0; scene.add(lad);
const pb = P.pombo(); scene.add(pb); const pu = pb.userData;
const pend = S.diamantePendurado(0.07, 0.022); pu.pega.add(pend); pend.userData.comprimento(0.012);
const dia = pend.userData.diamante;
const [lg, H] = u.luvas; const malhasH = malhasDe(H), malhasLg = malhasDe(lg);
const T_SOLTA = 0.8;
/* mão H: antebraço na horizontal, à frente do peito, do lado +x (espaço do root) */
const PULSO_H = [0.22, 1.55, 0.5];

function atuar(t) {
  ladraoEmPe(u, t, { inclina: 0.06, torce: -0.1 });
  u.cabeca(0.25, 0.1, 0); u.olhar(0.2, -0.8); u.boca(0, 0.3 * seg(t, 1.0, 1.3), 1);
  /* pulso H parado (pombo em cima); lg: primeiro no descanso, até o compute do nó */
  u.arms(PULSO_H, [-0.3, 1.3, 0.4], [0, 0, 0], [0.6, 0, -0.6]);
  /* pombo nas costas da luva H */
  lad.updateMatrixWorld(true); const c = H.getWorldPosition(V()); const p = superficieAbaixo(malhasH, c.clone().add(V(0, 0, 0.0)), 0.4) || c;
  pb.position.copy(p); pb.rotation.set(0, 0.35 + 0.9 * seg(t, 1.2, 1.45), 0); pomboParado(pb, t, { mexe: 0.4, cy: 0 });
  pb.updateMatrixWorld(true);
  /* nó: fio cresce de 1,2 cm a 7 cm (a mão puxa o diamante para baixo); depois balança solto */
  const nos = seg(t, 0.05, 0.75); pend.userData.comprimento(lerp(0.012, 0.07, nos));
  const solto = t - T_SOLTA; pend.userData.balancar(solto > 0 ? 0.45 * Math.exp(-solto * 3.2) * Math.sin(solto * 13) : 0.15 * Math.sin(t * 20) * (1 - nos));
  pb.updateMatrixWorld(true);
  /* luva lg: segurando o diamante (centro da luva 5 cm abaixo e à frente dele) até T_SOLTA; depois vai para baixo da luva H */
  const dW = dia.getWorldPosition(V());
  const naPedra = paraRaiz(lad, dW.clone().add(V(-0.05, -0.04, 0.03))).toArray();
  const baixoH = paraRaiz(lad, H.getWorldPosition(V()).add(V(-0.02, -0.2, 0.02))).toArray();
  const chega = seg(t, 0, 0.12), vai = seg(t, T_SOLTA, T_SOLTA + 0.25);
  let alvo = L3(L3([-0.3, 1.3, 0.4], naPedra, chega), baixoH, vai);
  /* torce o nó: pequenas voltas da mão */
  const torce = (1 - vai) * chega; alvo = [alvo[0] + 0.012 * Math.sin(t * 26) * torce, alvo[1], alvo[2] + 0.012 * Math.cos(t * 26) * torce];
  u.arms(PULSO_H, pulsoMao(u, 'D', alvo), [0, 0, 0], [0.6 + 0.4 * torce * Math.sin(t * 26), 0, -0.6]);
}

window.contatos = (t) => { window.frame(t, true); scene.updateMatrixWorld(true); lad.updateMatrixWorld(true);
  return { pes_pombo_luvaH: folga(malhasH, pb.position.clone().add(V(0, 0.002, 0))), luva_lg_diamante: t < T_SOLTA ? folga(malhasLg, dia.getWorldPosition(V()), 0.022) : null,
    luva_lg_baixoH: t > 1.1 ? folga(malhasH, lg.getWorldPosition(V()), 0.07) : null }; };

window.frame = (t, semDesenho) => {
  CAM(camera, t); atuar(t);
  if (semDesenho) return null;
  return quadro(scene, (c) => legenda(c, t));
};
window.READY = true;

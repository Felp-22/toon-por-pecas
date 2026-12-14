/* Take 23 do caso mina-diamante: "Treina um pombo," (1,317 s). Papel Atuação. Câmera: t23_camera.js (papel Câmera).
   Cerca com fios (ambienteCerca), ladrão de perfil olhando para +x, balcão à frente e à direita. Ele ergue o cartão
   CASA do quadril até o peito (0 a 0,2 s) e aponta para a frente com o indicador da outra mão, mostrando o cartão
   (treina o pombo). O pombo passa por cima da cerca, dá uma volta e sai pela esquerda (0,6 a 1,0 s), volta na altura
   do horizonte e pousa nas costas da mão que aponta, na frente do cartão (1,3 s).
   Mãos [I-07]: o cartão é segurado pela borda de baixo na luva do lado da câmera (lg, lado -x do ladrão, que olhando
   para +x fica do lado +z = câmera; a ficha chama essa mão de "esquerda", mas o que vale é "a do lado da câmera");
   a mão que aponta é a H (+x dele), com o indicador da biblioteca (indicador('E')). De 1,0 a 1,25 s a mão que aponta
   recua para a frente do cartão, sem deixar de apontar, para receber o pombo (a ficha manda o pombo pousar "nas mãos,
   na frente do cartão").
   Pouso com objeto real [I-12]: os pés do pombo vão para a superfície real da luva (raio de cima para baixo). */
import { THREE, lerp } from '../../../nucleo/core.js';
import { abrirTake, V, seg, L3, ladraoEmPe, pulsoMao, maosNoMundo, trajeto, pomboVoando, pomboParado, superficieAbaixo, malhasDe, folga } from './t21_t36_atuacao.js';

const PROV = { FOV: [50, 48], TECLAS: [[0, [1.2, 2.0, 3.9], [0.7, 1.55, 1.2]], [1.317, [0.75, 1.95, 3.55], [0.45, 1.55, 1.2]]] };
const K = await abrirTake('23', 1.317, PROV);
const { S, P, scene, camera, CAM, quadro, legenda } = K;
const amb = S.ambienteCerca(scene); const pc = amb.pecas, mk = amb.marcas;
const lad = P.ladraoFigurino(); const u = lad.userData; lad.position.copy(mk.ladrao.pos); lad.rotation.y = Math.PI / 2; scene.add(lad);
u.indicador('E', true);
const cartao = S.cartaoCasa(); scene.add(cartao);
const pb = P.pombo(); scene.add(pb);
const [lg, H] = u.luvas; const malhasH = malhasDe(H);
const T_POUSO = 1.3;

/* pulsos no espaço do root (antes da escala): quadril -> peito (cartão); apontar -> frente do cartão (pouso) */
const CART_QUADRIL = [-0.32, 1.22, 0.22], CART_PEITO = [-0.1, 1.72, 0.44];
const APONTA = [0.12, 1.9, 0.78], RECEBE = [0.02, 1.74, 0.66];
const ROT_APONTA = [Math.PI / 2, 0, 0];

function atuar(t) {
  ladraoEmPe(u, t, { inclina: 0.04 * seg(t, 0, 0.2), torce: 0.12 * seg(t, 0, 0.25) });
  const ergue = seg(t, 0, 0.2), aponta = seg(t, 0, 0.22), recebe = seg(t, 1.0, 1.25);
  const alvoD = L3(CART_QUADRIL, CART_PEITO, ergue); alvoD[1] += 0.01 * Math.sin(t * 7);
  /* aponta com pequenas estocadas (ensinando o caminho), depois recua para receber o pombo */
  const est = 0.04 * Math.max(0, Math.sin((t - 0.25) * 11)) * (1 - recebe);
  const ap = L3(APONTA, RECEBE, recebe); ap[2] += est;
  const alvoE = L3([0.36, 1.25, 0.1], ap, aponta);
  u.arms(pulsoMao(u, 'E', alvoE), pulsoMao(u, 'D', alvoD), L3([0, 0, Math.PI], ROT_APONTA, aponta), [0.2, 0, -1.2]);
  /* cabeça olha para onde aponta; ao fim acompanha o pombo chegando */
  u.cabeca(0.05 + 0.1 * recebe, -0.1 * recebe, 0); u.olhar(0, 0.2 * recebe); u.boca(0, 0.5 * seg(t, 1.15, 1.3), 1);
  /* cartão pela borda de baixo, em cima da luva lg, de face para a frente e para a câmera */
  lad.updateMatrixWorld(true); const m = lg.getWorldPosition(V());
  cartao.position.copy(m).add(V(0.0, 0.18 + 0.045, 0)); cartao.rotation.set(0, 0.93, -0.05);
}
function pousoNaMao() { lad.updateMatrixWorld(true); const c = H.getWorldPosition(V()); return superficieAbaixo(malhasH, c, 0.4) || c; }

let tr = null;
function montarVoo() { atuar(T_POUSO); const p = pousoNaMao();
  tr = trajeto([[0.6, [2.2, 3.9, -0.8]], [0.75, [0.4, 3.5, 0.0]], [0.9, [-1.6, 3.0, 0.9]], [1.0, [-2.3, 2.5, 1.8]], [1.12, [-1.5, 2.15, 2.1]], [T_POUSO, [p.x, p.y, p.z]]]); }

window.contatos = (t) => { window.frame(t, true); scene.updateMatrixWorld(true); const m = maosNoMundo(lad);
  return { pes_pombo_luva: t >= T_POUSO ? folga(malhasH, pb.position.clone().add(V(0, 0.002, 0))) : null, cartao_luva: +(cartao.position.distanceTo(m.D) - 0.225).toFixed(4) }; };

window.frame = (t, semDesenho) => {
  CAM(camera, t); if (!tr) montarVoo(); atuar(t);
  pb.visible = t >= 0.58;
  if (t < T_POUSO) pomboVoando(pb, tr, t, { pernas: 1 - seg(t, 1.15, 1.28), corpo: lerp(0.35, -0.1, seg(t, 1.1, 1.3)) });
  else { const p = pousoNaMao(); pb.position.copy(p); pb.rotation.set(0, Math.PI / 2 + 0.5, 0); pomboParado(pb, t, { mexe: 0 }); const ab = 1 - seg(t, T_POUSO, 1.317); pb.userData.asas(ab, ab); }
  if (semDesenho) return null;
  return quadro(scene, (c) => legenda(c, t));
};
window.READY = true;

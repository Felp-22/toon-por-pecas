/* Take 25 do caso mina-diamante: "e solta." (1,017 s). Papel Atuação. Câmera: t25_camera.js (papel Câmera).
   Cerca com fios (ambienteCerca), ladrão de costas para a câmera, de frente para a cerca. Ele ergue o pombo com as
   duas mãos do peito até acima do capacete e o joga para o alto (0 a 0,3 s); o pombo sai das mãos em 0,27 s, bate
   as asas por cima da cerca e dos fios e se afasta, cada vez menor, com o diamante pendurado no fio (0,2 s ao fim);
   o ladrão fica com os braços erguidos, acenando (0,3 s ao fim).
   Objetos reais [I-07, I-12]: enquanto segura, as duas luvas encostam nos lados do corpo do pombo (centro das luvas a
   0,15 m do eixo do pombo); o diamante é a peça diamantePendurado presa à pega do pombo, como no take 24. */
import { THREE, lerp } from '../../../nucleo/core.js';
import { abrirTake, V, seg, L3, ladraoEmPe, pulsoMao, paraRaiz, trajeto, pomboVoando, malhasDe, folga } from './t21_t36_atuacao.js';

const PROV = { FOV: [50, 52], TECLAS: [[0, [0.2, 1.75, 3.6], [0, 2.4, 0]], [0.5, [0.25, 2.1, 3.7], [0, 3.6, 0]], [1.017, [0.3, 2.4, 3.8], [0, 5.5, -6]]] };
const K = await abrirTake('25', 1.017, PROV);
const { S, P, scene, camera, CAM, quadro, legenda } = K;
const amb = S.ambienteCerca(scene); const mk = amb.marcas;
const lad = P.ladraoFigurino(); const u = lad.userData; lad.position.copy(mk.ladrao.pos); lad.rotation.y = Math.PI; scene.add(lad);
const pb = P.pombo(); scene.add(pb); const pu = pb.userData;
const pend = S.diamantePendurado(0.07, 0.022); pu.pega.add(pend);
const T_SOLTA = 0.27;
/* pombo nas mãos: do peito (0 s) até acima do capacete (T_SOLTA); depois voa */
const P0 = lad.position.clone().add(V(0, 1.22, -0.42)), P1 = lad.position.clone().add(V(0, 2.42, -0.2));
const naMao = (t) => P0.clone().lerp(P1, seg(t, 0, T_SOLTA));
const tr = trajeto([[T_SOLTA, P1.toArray()], [0.45, [0.1, P1.y + 0.75, 0.6]], [0.7, [0.05, 4.4, -3.5]], [1.017, [0, 6.0, -11]]]);
const LADO = 0.21; /* meia largura entre as luvas (corpo do pombo ~0,12 de raio + luva) */

function atuar(t) {
  ladraoEmPe(u, t, { inclina: -0.05 * seg(t, 0, 0.3) });
  u.cabeca(-0.35 * seg(t, 0.05, 0.35) - 0.15 * seg(t, 0.4, 0.9), 0, 0);
  lad.updateMatrixWorld(true);
  let aE, aD;
  if (t < T_SOLTA + 0.03) {
    const c = naMao(Math.min(t, T_SOLTA)).add(V(0, 0.2, 0)); /* centro do corpo do pombo */
    /* olhando para -z, o lado +x dele (mão H) fica em -x do mundo */
    aE = paraRaiz(lad, c.clone().add(V(-LADO, 0, 0))).toArray(); aD = paraRaiz(lad, c.clone().add(V(LADO, 0, 0))).toArray();
  }
  /* braços erguidos acenando depois de soltar */
  const acena = seg(t, T_SOLTA, T_SOLTA + 0.2), w = Math.sin((t - T_SOLTA) * 16) * 0.09 * acena;
  const cimaE = [0.34 + w, 2.72, 0.12], cimaD = [-0.34 + w, 2.7, 0.12];
  if (!aE) { aE = cimaE; aD = cimaD; } else { const k = seg(t, T_SOLTA - 0.03, T_SOLTA + 0.03); aE = L3(aE, cimaE, k); aD = L3(aD, cimaD, k); }
  u.arms(pulsoMao(u, 'E', aE), pulsoMao(u, 'D', aD), [0, 0, -1.4], [0, 0, 1.4]);
}

const malhasPombo = malhasDe(pb);
window.contatos = (t) => { window.frame(t, true); scene.updateMatrixWorld(true); lad.updateMatrixWorld(true); const [lg, H] = u.luvas;
  return t < T_SOLTA ? { luvaH_pombo: folga(malhasPombo, H.getWorldPosition(V()), 0.07), luvaLg_pombo: folga(malhasPombo, lg.getWorldPosition(V()), 0.07) } : { pombo_y: +pb.position.y.toFixed(3) }; };

window.frame = (t, semDesenho) => {
  CAM(camera, t); atuar(t);
  if (t < T_SOLTA) { pb.position.copy(naMao(t)); pb.rotation.set(0, Math.PI, 0); const ab = seg(t, 0.15, T_SOLTA); pu.asas(ab, 0.8 * ab * Math.sin(t * 30)); pu.pernas(0.5 * ab); pu.corpo(-0.2 * ab); pu.cabeca(-0.2, 0, 0); }
  else pomboVoando(pb, tr, t, { bate: 32, corpo: 0.5 });
  const sw = 0.3 * Math.sin(t * 9) * seg(t, 0.15, 0.4); pend.userData.balancar(sw);
  if (semDesenho) return null;
  return quadro(scene, (c) => legenda(c, t));
};
window.READY = true;

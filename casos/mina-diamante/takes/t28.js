/* Take 28 do caso mina-diamante: "O diamante brilha," (2,017 s). Papel Atuação. Câmera: t28_camera.js.
   Sala da máquina (ambienteSalaMaquina), dentro da máquina de triagem. Sistema [I-12]: queda de pedras da calha de
   despejo (quedaDePedras em t21_t36_atuacao.js): as pedras saem da boca em fila e caem na vertical, todas a 0,25 m/s
   (câmera lenta, como na referência); o diamante cai no meio delas, na mesma regra. A fase da fila põe o diamante
   logo abaixo do centro do feixe (y = 1,88) em 0,8 s; em 2,0 s ele está na altura dos bocais (y ~ 1,58), de onde o
   take 29 continua. As pedras que chegam no monte da caçamba param e ficam.
   Ação da máquina: ao passar pelo feixe de raio X o diamante brilha (brilho em estrela de 0,7 s ao fim, pulsando);
   as pedras comuns não brilham. Rótulo de tela TRIAGEM POR RAIO X de 1,4 s ao fim (desenharRotulo). */
import { THREE } from '../../../nucleo/core.js';
import { abrirTake, V, lin, quedaDePedras, VEL_QUEDA } from './t21_t36_atuacao.js';

const ZL = 1.3;
const PROV = { FOV: [50, 50], TECLAS: [[0, [1.0, 2.5, ZL + 3.8], [-0.3, 2.4, ZL]], [0.8, [0.6, 2.15, ZL + 3.4], [0.0, 1.95, ZL]], [2.017, [0.5, 1.85, ZL + 3.1], [0.0, 1.62, ZL]]] };
const K = await abrirTake('28', 2.017, PROV);
const { A, S, SC, scene, camera, CAM, quadro, legenda, W, H } = K;
const amb = S.ambienteSalaMaquina(scene); const pc = amb.pecas;
const TX = (await import('../estilo.js')).t21_TEXTOS;
const BOCA = amb.marcas.linhaDeQueda.pos;
/* diamante a y = 1,88 em 0,8 s */
const T_DIA = 0.8 - (BOCA.y - 0.15 - 1.88) / VEL_QUEDA;
const cac = pc.cacamba; const monte = (x, z) => cac.position.y + cac.userData.monte(x - cac.position.x, z - cac.position.z);
const Q = quedaDePedras(A, scene, { boca: BOCA, tDiamante: T_DIA, superficie: monte });
const dia = A.diamond(0.06); scene.add(dia);
const brilho = A.sparkle2(0.35); scene.add(brilho);
const FEIXE_Y = pc.feixe.position.y;

window.contatos = (t) => { window.frame(t, true); scene.updateMatrixWorld(true); const p = Q.diamante(t); return { diamante_y: p ? +p.y.toFixed(3) : null, diamante_ate_feixe: p ? +(p.y - FEIXE_Y).toFixed(3) : null }; };
window.frame = (t, semDesenho) => {
  CAM(camera, t);
  Q.atualizar(t);
  const p = Q.diamante(t); dia.visible = !!p; if (p) { dia.position.copy(p); dia.rotation.set(0.3, t * 1.2, 0.2); }
  /* brilho: acende quando o diamante entra no feixe (0,7 s) e pulsa até o fim */
  const b = p && t >= 0.7 ? Math.min(1, (t - 0.7) / 0.08) * (0.75 + 0.25 * Math.sin(t * 19)) : 0;
  brilho.visible = b > 0.01; if (brilho.visible) { brilho.position.copy(p).add(V(0.03, 0.03, 0.06)); brilho.quaternion.copy(camera.quaternion); brilho.rotateZ(t * 1.5); brilho.scale.setScalar(b); }
  if (semDesenho) return null;
  return quadro(scene, (c) => { if (t >= 1.4) SC.desenharRotulo(c, W, H, TX.rotulo28, lin(t, 1.4, 1.65), { x: 0.5, y: 0.18 }); legenda(c, t); });
};
window.READY = true;

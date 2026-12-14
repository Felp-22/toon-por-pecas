/* Take 29 do caso mina-diamante: "um sopro joga na caixa." (2,133 s). Papel Atuação. Câmera: t29_camera.js.
   Sala da máquina (ambienteSalaMaquina). Sistemas [I-12]:
   - queda de pedras da calha (a mesma regra do take 28, quedaDePedras: fila, 0,25 m/s; as comuns param no monte da
     caçamba e o monte cresce); a fase põe o diamante na altura dos bocais (y = 1,55) em 0,1 s;
   - calha inclinada: tudo o que cai nela escorrega com a mesma aceleração (escorregar, 8 m/s², a mesma do take 34).
   Ações:
   - 0,1 a 0,3 s: os bocais soltam o sopro (nuvemAr) no diamante, que sai da fila e voa para +x até o alto da calha
     inclinada (chega em 0,25 s, a 5 m/s);
   - 0,25 a ~0,69 s: escorrega pela calha (só pela regra da calha) e cai na fenda da tampa da caixa azul (some dentro
     dela em 0,75 s: o mundo muda, o diamante está na caixa trancada);
   - 0,7 s ao fim: a caixa azul fica parada, fechada, com o diamante dentro.
   Brilho em estrela no diamante enquanto cai e voa (0 a 0,3 s). */
import { THREE, lerp } from '../../../nucleo/core.js';
import { abrirTake, V, seg, lin, quedaDePedras, VEL_QUEDA, escorregar, ESCORREGA } from './t21_t36_atuacao.js';

const ZL = 1.3;
const PROV = { FOV: [52, 50], TECLAS: [[0, [0.6, 1.9, ZL + 4.2], [0.6, 1.6, ZL]], [0.7, [3.0, 2.4, ZL + 3.4], [3.0, 0.8, ZL]], [2.133, [3.85, 1.6, ZL + 2.8], [3.85, 0.55, ZL]]] };
const K = await abrirTake('29', 2.133, PROV);
const { A, S, scene, camera, CAM, quadro, legenda } = K;
const amb = S.ambienteSalaMaquina(scene); const pc = amb.pecas;
const BOCA = amb.marcas.linhaDeQueda.pos;
const T_DIA = 0.1 - (BOCA.y - 0.15 - 1.55) / VEL_QUEDA;
const cac = pc.cacamba; const monte = (x, z) => cac.position.y + cac.userData.monte(x - cac.position.x, z - cac.position.z);
const Q = quedaDePedras(A, scene, { boca: BOCA, tDiamante: T_DIA, superficie: monte });
const dia = A.diamond(0.06); scene.add(dia);
const brilho = A.sparkle2(0.32); scene.add(brilho);
const ci = pc.calhaInclinada, caixa = pc.caixa;
const pontoCalha = (u) => ci.localToWorld(ci.userData.ponto(u).clone().add(V(0, 0.035, 0)));
ci.updateMatrixWorld(true); caixa.updateMatrixWorld(true);
const C0 = pontoCalha(0), C1 = pontoCalha(1), LC = C0.distanceTo(C1);
const FENDA = caixa.localToWorld(caixa.userData.fenda.clone());
const T_SOPRO = 0.1, T_CALHA = 0.25, V0 = 5.0;
/* fim da calha: resolve LC = escorregar(V0, dt) */
const DT_CALHA = (-V0 + Math.sqrt(V0 * V0 + 2 * ESCORREGA * LC)) / ESCORREGA, T_PONTA = T_CALHA + DT_CALHA, T_DENTRO = T_PONTA + 0.06;

function posDiamante(t) {
  if (t < T_SOPRO) return Q.diamante(t);
  const P0 = Q.diamante(T_SOPRO);
  if (t < T_CALHA) { const k = lin(t, T_SOPRO, T_CALHA); const p = P0.clone().lerp(C0, k); p.y += 0.12 * Math.sin(Math.PI * k); return p; }
  if (t < T_PONTA) return C0.clone().lerp(C1, Math.min(1, escorregar(V0, t - T_CALHA) / LC));
  const k = lin(t, T_PONTA, T_DENTRO); const p = C1.clone().lerp(FENDA, k); p.y -= 0.06 * k; return p;
}
window.contatos = (t) => { window.frame(t, true); scene.updateMatrixWorld(true); return { t_ponta: +T_PONTA.toFixed(3), diamante: dia.visible ? dia.position.toArray().map(v => +v.toFixed(3)) : 'na caixa' }; };
window.frame = (t, semDesenho) => {
  CAM(camera, t);
  Q.atualizar(t);
  pc.sopro.userData.t(t - T_SOPRO + 0.02);
  const p = posDiamante(t); dia.visible = t < T_DENTRO; dia.position.copy(p);
  if (t < T_CALHA) dia.rotation.set(0.3 + t * 9 * seg(t, T_SOPRO, T_CALHA), t * 1.2, 0.2); else dia.rotation.set(0, 0.4, -0.2); /* na calha, deitado ao longo dela */
  const b = Math.max(0, 1 - lin(t, 0.22, 0.32)) * (0.8 + 0.2 * Math.sin(t * 19));
  brilho.visible = b > 0.01 && dia.visible; if (brilho.visible) { brilho.position.copy(p).add(V(0.03, 0.03, 0.06)); brilho.quaternion.copy(camera.quaternion); brilho.rotateZ(t * 1.5); brilho.scale.setScalar(b); }
  if (semDesenho) return null;
  return quadro(scene, (c) => legenda(c, t));
};
window.READY = true;

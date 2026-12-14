/* Take 35 do caso mina-diamante: "soldada." (0,8 s). Papel Atuação. Câmera: t35_camera.js.
   Sala da máquina (ambienteSalaMaquina): a lata de aço no lugar do take 34 (lugarDaLata), tampa encaixada. O braço robô
   de solda passa a ponta preta em volta da borda da tampa, uma volta inteira de 0 a 0,6 s, começando do lado do braço;
   a costura cresce atrás da ponta (soldar); de 0,6 a 0,8 s a ponta fica parada onde fechou a volta. Faíscas saem da
   ponta o tempo todo (faiscasSolda, presa na ponta). Rótulo de tela LATA DE AÇO SOLDADA até 0,7 s (vem do take 34).
   Contato [I-07]: a ponta encosta POR CIMA da tampa, na borda (pontoSolda da peça); o alvo é calculado a cada quadro
   no espaço da lata e passado ao braço (alcancar), sem entrar na tampa.
   A ponta usa lata.userData.pontoSolda(u, inicio) (o mesmo ângulo da costura de soldar), e a costura tem o trecho
   quente (branco-amarelo) atrás da ponta, que esfria para laranja: toda laranja a partir de 0,6 s. */
import { THREE, lerp } from '../../../nucleo/core.js';
import { abrirTake, V, lin, lugarDaLata, malhasDe, folga } from './t21_t36_atuacao.js';

const ZL = 1.3;
const PROV = { FOV: [50, 50], TECLAS: [[0, [3.0, 1.6, ZL + 1.6], [3.9, 0.7, ZL + 0.1]], [0.8, [3.6, 1.6, ZL + 2.0], [3.95, 0.7, ZL + 0.1]]] };
const K = await abrirTake('35', 0.8, PROV);
const { S, SC, scene, camera, CAM, quadro, legenda, W, H } = K;
const amb = S.ambienteSalaMaquina(scene); const pc = amb.pecas;
const TX = (await import('../estilo.js')).t21_TEXTOS;
pc.caixa.visible = false; /* a caixa afundou no take 34 */
const lata = pc.lata, lu = lata.userData, br = pc.braco;
const LUGAR = lugarDaLata(pc); lata.position.copy(LUGAR.pos); lata.rotation.y = LUGAR.giro; lata.visible = true; lu.fecharTampa(1);
br.visible = true; lata.updateMatrixWorld(true); br.updateMatrixWorld(true);
/* ângulo de partida: o lado da lata virado para o braço (parâmetro da peça: ponto (cos a; -sin a) em x e z) */
const bl = lata.worldToLocal(br.position.clone()); const INICIO = Math.atan2(-bl.z, bl.x);
const volta = (t) => lin(t, 0, 0.6);
const pontaNaLata = (t) => lu.pontoSolda(volta(t), INICIO).add(V(0, 0.002, 0));

const malhasLata = malhasDe(lata);
window.contatos = (t) => { window.frame(t, true); scene.updateMatrixWorld(true); br.updateMatrixWorld(true); const p = br.userData.ponta.getWorldPosition(V());
  return { ponta_tampa: folga(malhasLata, p), ponta_alvo: +p.distanceTo(lata.localToWorld(pontaNaLata(t))).toFixed(4) }; };

window.frame = (t, semDesenho) => {
  CAM(camera, t);
  lata.updateMatrixWorld(true); br.updateMatrixWorld(true);
  br.userData.alcancar(br.worldToLocal(lata.localToWorld(pontaNaLata(t))));
  lu.soldar(volta(t), INICIO, lin(t, 0.3, 0.6));
  pc.faiscasSolda.userData.t(t);
  if (semDesenho) return null;
  return quadro(scene, (c) => { if (t < 0.7) SC.desenharRotulo(c, W, H, TX.rotulo34, 1, { x: 0.5, y: 0.18 }); legenda(c, t); });
};
window.READY = true;

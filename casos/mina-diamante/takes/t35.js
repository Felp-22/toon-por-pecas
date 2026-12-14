/* Take 35 do caso mina-diamante: "soldada." (0,8 s). Papel Atuação. Câmera: t35_camera.js.
   Sala da máquina (ambienteSalaMaquina): a lata de aço no lugar do take 34 (lugarDaLata), tampa encaixada. O braço robô
   de solda passa a ponta preta em volta da borda da tampa, uma volta inteira de 0 a 0,6 s, começando do lado do braço;
   a costura cresce atrás da ponta (soldar); de 0,6 a 0,8 s a ponta fica parada onde fechou a volta. Faíscas saem da
   ponta o tempo todo (faiscasSolda, presa na ponta). Rótulo de tela LATA DE AÇO SOLDADA até 0,7 s (vem do take 34).
   Contato [I-07]: a ponta encosta POR CIMA da tampa, na quina de fora (raio 0,43, 2 mm acima do tampo); o alvo é
   calculado a cada quadro no espaço da lata e passado ao braço (alcancar), sem entrar na tampa.
   Limites da peça (para o Elementos): (1) soldar() com esfriar < 1 desenha o trecho quente em outro lugar do anel
   (o anel frio vai no sentido +ângulo e o quente no -ângulo, separados); por isso a costura usa esfriar = 1 (toda
   laranja), sem o trecho branco-amarelo da ficha; (2) o anel da costura fica dentro da tampa (raio 0,452 < 0,46 da
   tampa, na altura do aro), então ainda não aparece no quadro (correção 2 da revisão da fase A). */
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
/* ângulo de partida: o lado da lata virado para o braço (no parâmetro do anel: ponto (R cos a; y; R sin a) da lata) */
const bl = lata.worldToLocal(br.position.clone()); const A0 = Math.atan2(bl.z, bl.x);
const INICIO = -A0, R_PONTA = 0.43, Y_PONTA = lu.altura + 0.05 + 0.002;
const volta = (t) => lin(t, 0, 0.6);
function pontaNaLata(t) { const a = A0 + volta(t) * Math.PI * 2; return V(R_PONTA * Math.cos(a), Y_PONTA, R_PONTA * Math.sin(a)); }

const malhasLata = malhasDe(lata);
window.contatos = (t) => { window.frame(t, true); br.updateMatrixWorld(true); const p = br.userData.ponta.getWorldPosition(V());
  return { ponta_tampa: folga(malhasLata, p), ponta_alvo: +p.distanceTo(lata.localToWorld(pontaNaLata(t))).toFixed(4) }; };

window.frame = (t, semDesenho) => {
  CAM(camera, t);
  lata.updateMatrixWorld(true); br.updateMatrixWorld(true);
  br.userData.alcancar(br.worldToLocal(lata.localToWorld(pontaNaLata(t))));
  lu.soldar(volta(t), INICIO, 1);
  pc.faiscasSolda.userData.t(t);
  if (semDesenho) return null;
  return quadro(scene, (c) => { if (t < 0.7) SC.desenharRotulo(c, W, H, TX.rotulo34, 1, { x: 0.5, y: 0.18 }); legenda(c, t); });
};
window.READY = true;

/* Take 30 do caso mina-diamante: "Agora nada sai, né?" (2,467 s). Papel Atuação. Câmera: t30_camera.js.
   Lateral do galpão lacrado (ambienteGalpao: porta fechada, persianas fechadas). O ladrão:
   - 0 a 1,4 s: agachado atrás do tambor azul, espiando a placa PRECISA-SE; as luvas seguram a borda de cima do tambor
     (contato real: centro da luva 8,5 cm acima do tampo, na borda de trás); cabeça virada para a placa;
   - 1,4 a 2,0 s: se levanta e dá um passo para o lado da placa, até o vão entre o tambor azul e o vermelho (pé +x
     primeiro, depois o -x; cada pé sai de onde estava no chão e pousa no lugar novo);
   - 2,0 s ao fim: pose marcada em pé ao lado da placa, braços ao lado do corpo, olhando para a câmera.
   Agachado, os pés ficam na ponta (bota de cano alto com a canela inclinada entra no chão com o calcanhar apoiado:
   ARMADILHAS). A altura dos tornozelos é acertada na montagem para a sola mais baixa da bota ficar no chão.
   Posição: x = 1,3 da marca, mas z = F + 0,32 (13 cm mais perto da parede que a marca) para os joelhos dobrados não
   entrarem no tambor azul; pés abertos (0,26) para os joelhos passarem pelos lados do tambor. */
import { THREE, lerp } from '../../../nucleo/core.js';
import { abrirTake, V, seg, L3, pulsoMao, paraRaiz, maosNoMundo, menorY, malhasDe, folga, MAO_BAIXO } from './t21_t36_atuacao.js';

const F = 6;
const PROV = { FOV: [46, 44], TECLAS: [[0, [-3.2, 1.0, F + 8.5], [2.0, 1.4, F]], [1.4, [-0.6, 1.0, F + 5.6], [2.3, 1.4, F]], [2.467, [1.2, 1.2, F + 3.4], [2.4, 1.5, F]]] };
const K = await abrirTake('30', 2.467, PROV);
const { S, P, scene, camera, CAM, quadro, legenda } = K;
const amb = S.ambienteGalpao(scene); const pc = amb.pecas;
pc.porta.userData.abrir(0); pc.janelas.forEach(j => j.userData.fechar(1));
const lad = P.ladraoFigurino(); const u = lad.userData; scene.add(lad); const ES = u.escala;
const tamborAzul = pc.tambores[1]; const malhasTambor = malhasDe(tamborAzul);
const X0 = 1.3, X1 = 2.0, Z0 = F + 0.32, Z1 = F + 0.42;
const DESCE = 0.62; /* quanto o quadril desce agachado (mundo) */
const ABRE = 0.26, PONTA = 0.55; /* meia abertura dos pés agachado; inclinação do pé (ponta para baixo) */
let SOBE_PE = 0.1; /* altura extra do tornozelo agachado (mundo), acertada na montagem */

function corpo(t) {
  const sobe = seg(t, 1.4, 1.85), passo = seg(t, 1.5, 1.95);
  return { x: lerp(X0, X1, passo), z: lerp(Z0, Z1, passo), desce: DESCE * (1 - sobe), sobe, passo };
}
function pes(t) {
  const c = corpo(t);
  /* agachado: pés abertos na ponta; em pé: pés normais; o passo leva cada pé do lugar antigo para o novo com arco */
  const agE = V(X0 + ABRE, 0.121 * ES + SOBE_PE, Z0 + 0.04), agD = V(X0 - ABRE, 0.121 * ES + SOBE_PE, Z0 + 0.04);
  const peE = V(X1 + 0.17 * ES, 0.121 * ES, Z1), peD = V(X1 - 0.17 * ES, 0.121 * ES, Z1);
  const kE = seg(t, 1.5, 1.72), kD = seg(t, 1.7, 1.95), baixa = 1 - c.sobe;
  /* antes de sair do lugar, o pé desce da ponta para a sola, conforme o corpo sobe */
  const solaE = seg(t, 1.4, 1.52), solaD = seg(t, 1.4, 1.72);
  const E = agE.clone().lerp(peE, kE); E.y = lerp(lerp(agE.y, 0.121 * ES, solaE), peE.y, kE) + 0.12 * Math.sin(Math.PI * kE);
  const D = agD.clone().lerp(peD, kD); D.y = lerp(lerp(agD.y, 0.121 * ES, solaD), peD.y, kD) + 0.12 * Math.sin(Math.PI * kD);
  return { E, D, rE: PONTA * (1 - solaE), rD: PONTA * (1 - solaD) };
}
function atuar(t) {
  const c = corpo(t); lad.position.set(c.x, 0, c.z); lad.rotation.y = 0;
  u.calcado('bota'); u.root.position.y = -c.desce;
  const p = pes(t); const a = paraRaiz(lad, p.E).toArray(), b = paraRaiz(lad, p.D).toArray();
  u.legs(a, b, [p.rE, 0, 0], [p.rD, 0, 0]);
  const ag = 1 - c.sobe;
  u.tronco(0.32 * ag + 0.012 * Math.sin(t * 4.2), 0.15 * ag, 0);
  /* cabeça: espia a placa (à esquerda dele, +x), espiadinhas; em pé olha para a câmera */
  const esp = 0.08 * Math.sin(t * 5.5) * ag;
  u.cabeca(-0.25 * ag, (0.55 + esp) * ag, 0.05 * ag); u.olhar(0.8 * ag, 0.2 * ag);
  u.boca(0, 0.6 * seg(t, 2.0, 2.2), 1);
  lad.updateMatrixWorld(true);
  /* luvas na borda de trás do tampo do tambor azul; ao subir vão para o lado do corpo */
  const tp = tamborAzul.position, topo = 0.9;
  const bE = paraRaiz(lad, V(tp.x + 0.14, topo + 0.085, tp.z - 0.24)).toArray(), bD = paraRaiz(lad, V(tp.x - 0.14, topo + 0.085, tp.z - 0.24)).toArray();
  const solta = seg(t, 1.4, 1.65);
  const eE = L3(bE, [0.38, 0.84, 0.06], solta), eD = L3(bD, [-0.38, 0.84, 0.06], solta);
  u.arms(pulsoMao(u, 'E', eE), pulsoMao(u, 'D', eD), L3([0.3, 0, 0], MAO_BAIXO, solta), L3([0.3, 0, 0], MAO_BAIXO, solta));
}
/* acerta SOBE_PE: a sola mais baixa da bota agachada no chão */
for (let i = 0; i < 3; i++) { atuar(0.5); const m = Math.min(menorY(u.botas[0]), menorY(u.botas[1])); SOBE_PE -= m - 0.003; }

window.contatos = (t) => { window.frame(t, true); scene.updateMatrixWorld(true); const m = maosNoMundo(lad);
  return { sola_min: +Math.min(menorY(u.botas[0]), menorY(u.botas[1])).toFixed(4), luvaH_tambor: t < 1.4 ? folga(malhasTambor, m.E, 0.07) : null, luvaLg_tambor: t < 1.4 ? folga(malhasTambor, m.D, 0.07) : null,
    joelho_tambor: (() => { const k = malhasDe(lad).filter(o => u.pernas.includes(o)); let f = Infinity; for (const pe of u.pernas) { const b = new THREE.Box3().setFromObject(pe); const c = b.getCenter(V()); f = Math.min(f, c.distanceTo(tamborAzul.position.clone().setY(c.y)) - 0.31); } return +f.toFixed(3); })() }; };

window.frame = (t, semDesenho) => {
  CAM(camera, t); atuar(t);
  if (semDesenho) return null;
  return quadro(scene, (c) => legenda(c, t));
};
window.READY = true;

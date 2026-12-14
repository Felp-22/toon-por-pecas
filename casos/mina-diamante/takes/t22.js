/* Take 22 do caso mina-diamante: "Ele se inspira." (1,717 s). Papel Atuação. Câmera: t22_camera.js (papel Câmera).
   Cerca com fios (ambienteCerca): o ladrão, de frente para a câmera, de boca aberta (espanto); o pombo entra voando
   pelo alto à esquerda (0,1 s), desce batendo as asas e pousa no capacete (0,8 s), asas para cima no pouso e depois
   dobradas; o ladrão revira os olhos para o pombo (0,8 a 1,0 s), sorri de canto e a lâmpada de ideia acende acima do
   pombo (1,0 a 1,1 s) e fica até o fim.
   Ação com objeto real [I-12]: os pés do pombo vão para a superfície real do topo do capacete (raio de cima para baixo
   contra as malhas da cabeça, a cada quadro); depois do pouso o pombo acompanha a cabeça. */
import { THREE, lerp } from '../../../nucleo/core.js';
import { abrirTake, V, seg, ladraoEmPe, trajeto, pomboVoando, pomboParado, superficieAbaixo, folga } from './t21_t36_atuacao.js';

const PROV = { FOV: [44, 42], TECLAS: [[0, [0.1, 1.75, 4.7], [0, 2.0, 1.6]], [1.717, [0.08, 1.78, 4.35], [0, 2.05, 1.6]]] };
const K = await abrirTake('22', 1.717, PROV);
const { S, P, scene, camera, CAM, quadro, legenda } = K;
const amb = S.ambienteCerca(scene); const pc = amb.pecas, mk = amb.marcas;
const lad = P.ladraoFigurino(); const u = lad.userData; lad.position.copy(mk.ladrao.pos); lad.rotation.y = 0; scene.add(lad);
const pb = P.pombo(); scene.add(pb);
const lamp = pc.lampada;
const cab = u.head; const malhasCab = []; cab.traverse(o => { if (o.isMesh && o.name !== 'outline') malhasCab.push(o); });
const T_POUSO = 0.8;
/* topo do capacete no mundo (pés do pombo), lido a cada quadro */
function topoCapacete() { lad.updateMatrixWorld(true); const c = cab.localToWorld(V(0, 0.2, -0.01)); return superficieAbaixo(malhasCab, c, 0.6) || c; }

function atuar(t) {
  ladraoEmPe(u, t);
  /* espanto até 0,8; olha para cima 0,8 a 1,0 (cabeça sobe um pouco); sorriso de canto a partir de 1,0 */
  const cima = seg(t, 0.8, 0.95) * (1 - seg(t, 1.15, 1.35)), sorri = seg(t, 1.0, 1.1);
  u.cabeca(-0.1 * cima + 0.02 * Math.sin(t * 3), 0.05 * sorri, 0.06 * sorri);
  u.olhar(0.15 * cima, 1.0 * cima);
  if (sorri < 0.05) u.boca(0.85 * (1 - seg(t, 0.85, 1.0)), 0, 0); else u.boca(0, sorri, 1);
}

/* voo: entra pelo alto à esquerda, desce batendo as asas e chega ao topo do capacete em T_POUSO */
let tr = null;
function montarVoo() { atuar(T_POUSO); const pouso = topoCapacete();
  tr = trajeto([[0.1, [pouso.x - 1.6, pouso.y + 1.5, pouso.z - 0.6]], [0.4, [pouso.x - 0.7, pouso.y + 0.7, pouso.z - 0.1]], [0.65, [pouso.x - 0.12, pouso.y + 0.2, pouso.z]], [T_POUSO, [pouso.x, pouso.y, pouso.z]]]); }

window.contatos = (t) => { window.frame(t, true); scene.updateMatrixWorld(true); const pe = pb.position.clone(); return { pes_pombo_capacete: t >= T_POUSO ? folga(malhasCab, pe.clone().add(V(0, 0.002, 0))) : null }; };

window.frame = (t, semDesenho) => {
  CAM(camera, t); atuar(t); if (!tr) montarVoo();
  if (t < T_POUSO) { pomboVoando(pb, tr, t, { bate: 30, pernas: 1 - seg(t, 0.55, 0.75), corpo: lerp(0.45, -0.2, seg(t, 0.5, 0.78)) }); pb.visible = t >= 0.08; }
  else { atuar(t); const p = topoCapacete(); pb.position.copy(p); pb.rotation.set(0, lad.rotation.y + 0.15, 0); pb.visible = true;
    pomboParado(pb, t, { mexe: seg(t, 1.0, 1.2) });
    /* no pouso as asas ficam para cima e se dobram até 1,0 s */
    const ab = 1 - seg(t, T_POUSO, 1.0); pb.userData.asas(ab, 1.2 * ab); }
  /* lâmpada de ideia acima do pombo (billboard) */
  const lu = seg(t, 1.0, 1.15); lamp.userData.acender(lu); lamp.position.copy(pb.position).add(V(0, 1.0, 0)); lamp.quaternion.copy(camera.quaternion);
  if (semDesenho) return null;
  return quadro(scene, (c) => legenda(c, t));
};
window.READY = true;

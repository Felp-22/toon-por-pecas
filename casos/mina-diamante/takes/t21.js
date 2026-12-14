/* Take 21 do caso mina-diamante: "nem quebrado." (1,183 s). Papel Atuação. Câmera: t21_camera.js (papel Câmera).
   Pátio (ambientePatioCaminhao): a roda dianteira do caminhão grande se solta e tomba deitada no chão (0,2 a 0,5 s);
   o motor solta fumaça pelo alto do capô (de 0,3 s); o ladrão, de três quartos de costas olhando o caminhão, vira de
   frente para a câmera (0,5 a 0,7 s) e coça a lateral do capacete com a mão do lado direito do quadro (0,8 s ao fim).
   Ações com objeto real [I-12]: a roda que cai é a própria roda do caminhão (soltarRoda), e o caminhão fica sem ela;
   a mão H (+x do ladrão, à direita do quadro quando ele está de frente) encosta na cúpula do capacete, num ponto lido
   da cabeça a cada quadro.
   Posição do ladrão: a marca do ambiente cai dentro da roda que tomba; a página põe o ladrão à direita (+x) da caixa
   da roda (no eixo e deitada) com 0,35 m de folga, na mesma profundidade da marca. */
import { THREE, lerp } from '../../../nucleo/core.js';
import { abrirTake, V, seg, lin, giro, ladraoEmPe, pulsoMao, localParaRaiz, maosNoMundo, malhasDe, folga, sobreposicao } from './t21_t36_atuacao.js';

const PROV = { FOV: [52, 50], TECLAS: [[0, [2.6, 1.25, 7.2], [0.2, 1.5, 0.5]], [1.183, [2.55, 1.25, 6.8], [0.2, 1.5, 0.5]]] };
const K = await abrirTake('21', 1.183, PROV);
const { S, P, scene, camera, CAM, quadro, legenda } = K;
const amb = S.ambientePatioCaminhao(scene); const pc = amb.pecas, mk = amb.marcas;
const cam = pc.caminhao, roda = cam.userData.roda;

/* lugar do ladrão: à direita da roda, no eixo e deitada */
const caixaRoda = new THREE.Box3(); for (const u of [0, 1]) { cam.userData.soltarRoda(u); cam.updateMatrixWorld(true); caixaRoda.union(new THREE.Box3().setFromObject(roda)); }
cam.userData.soltarRoda(0);
const lad = P.ladraoFigurino(); const u = lad.userData; scene.add(lad);
lad.position.set(Math.max(mk.ladrao.pos.x, caixaRoda.max.x + 0.35 + 0.3), 0, mk.ladrao.pos.z);
const TH0 = Math.atan2(-0.85, -0.5); /* de três quartos de costas, olhando o caminhão */
const cab = u.head;
/* ponto da coçada: cúpula do capacete do lado +x (cúpula: centro (0; 0,065; -0,01), raio 0,235 no espaço da cabeça) */
const CUPULA = V(0, 0.065, -0.01), RC = 0.235;

function atuar(t) {
  /* vira de frente para a câmera (gira sobre os pés), 0,5 a 0,7 s */
  const thCam = Math.atan2(camera.position.x - lad.position.x, camera.position.z - lad.position.z);
  lad.rotation.y = giro(TH0, thCam, seg(t, 0.48, 0.72));
  const coca = seg(t, 0.78, 0.9);
  ladraoEmPe(u, t, { inclina: 0.02 * seg(t, 0.2, 0.4) * (1 - seg(t, 0.5, 0.7)) });
  /* cabeça: acompanha a roda caindo, depois a câmera, e inclina para o lado da mão ao coçar */
  u.cabeca(0.12 * seg(t, 0.25, 0.45) * (1 - seg(t, 0.5, 0.7)), 0, -0.14 * coca);
  u.olhar(0.3 * coca, 0.4 * coca); u.boca(0.25 * seg(t, 0.2, 0.35) * (1 - coca), -0.4 * coca, 0);
  if (t > 0.7) {
    lad.updateMatrixWorld(true);
    /* ponto na cúpula, a 35 graus de elevação, no lado +x; esfrega 0,12 rad para a frente e para trás */
    const el = 0.6, az = 0.12 * Math.sin((t - 0.8) * 42) * coca;
    const n = V(Math.cos(el) * Math.cos(az), Math.sin(el), Math.cos(el) * Math.sin(az));
    const alvoCab = CUPULA.clone().addScaledVector(n, RC + 0.075); /* centro da mão encostado (meia espessura da luva) */
    const alvo = localParaRaiz(lad, cab, alvoCab).toArray();
    const descanso = [0.38, 0.84, 0.06];
    const w = pulsoMao(u, 'E', alvo); const k = seg(t, 0.7, 0.86);
    const pulso = [lerp(descanso[0], w[0], k), lerp(descanso[1], w[1], k), lerp(descanso[2], w[2], k)];
    u.arms(pulso, [-0.38, 0.84, 0.06], [0.3, 0, 1.4 * k + Math.PI * (1 - k)], [0, 0, Math.PI]);
  }
}

/* contatos para o relatório (sem desenhar) */
const corpoCab = []; cab.traverse(o => { if (o.isMesh && o.name !== 'outline' && o.parent === cab) corpoCab.push(o); });
window.contatos = (t) => { window.frame(t, true); const m = maosNoMundo(lad);
  return { mao_capacete: t > 0.9 ? folga(corpoCab, m.E, 0.075 * u.escala) : null, ladrao_x_roda: sobreposicao(lad, roda), roda_y_min: +new THREE.Box3().setFromObject(roda).min.y.toFixed(4) }; };

window.frame = (t, semDesenho) => {
  CAM(camera, t);
  cam.userData.soltarRoda(lin(t, 0.2, 0.5)); pc.fumaca.userData.t(t - 0.3);
  atuar(t);
  if (semDesenho) return null;
  return quadro(scene, (c) => legenda(c, t));
};
window.READY = true;

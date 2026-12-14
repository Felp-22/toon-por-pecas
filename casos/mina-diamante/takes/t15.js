/* Take 15 do caso mina-diamante: "e o guarda pega." (1,233 s). Papel Atuação.
   Faixa rastelada, de manhã: o diamante está no chão onde o take 14 o deixou (fimDoVooT14: mesma conta, mesma
   posição e mesmo giro). O guarda vem andando pela faixa, olhando para ele (0 a 0,62 s, passos sem escorregar:
   o corpo anda 4 x passo por ciclo), assenta o pé que estava no ar, se abaixa (joelhos dobram, tronco inclina) e
   leva as duas mãos ao diamante (0,62 a 0,85 s); a mão esquerda (+x dele, lado direito do quadro) fecha nele e o
   diamante passa a ser filho da pegada dessa mão (0,85 s) [I-07]; ele se levanta e ergue o diamante acima da cabeça,
   sorrindo (0,9 a 1,233 s). Brilho em estrela no diamante de 0,4 a 0,5 s.
   Mundo: ambienteCercas({ manha }) (Elementos). Câmera: t15_camera.js (papel Câmera); provisória enquanto não existe. */
import { THREE, lerp, clamp, aplicarEstilo } from '../../../nucleo/core.js';
import { criarPalco } from '../../../nucleo/palco.js';
import { caminhoDeCamera } from '../../../nucleo/camera.js';
import { blocosDeLegenda, desenharLegenda, carregarFonte } from '../../../nucleo/legenda.js';
import { TOON, LEGENDA, FONTE } from '../estilo.js';
import { V, sm, seg, L3, carregarCamera, vistaFixa, palmaNoPonto, olharPara, peNoRoot, pousar, baseDe, fimDoVooT14, relatorio } from './t14_t20_atuacao.js';
aplicarEstilo(TOON);
await carregarFonte(FONTE.nome, FONTE.url, FONTE.peso);
const A = await import('../pecas.js'); const N = await import('../pecas_t06_t20.js'); const P = await import('../pecas_personagens.js');

const scene = new THREE.Scene();
const amb = N.ambienteCercas(scene, { manha: true }); const mk = amb.marcas;
const Y_FAIXA = 0.012;

/* ---------- diamante onde o take 14 terminou ---------- */
const FIM = fimDoVooT14(mk);
const dia = A.diamond(0.06); scene.add(dia); dia.position.copy(FIM.pos); dia.quaternion.copy(FIM.qDeitado); pousar(dia, Y_FAIXA);
const DIA0 = dia.position.clone(), QDIA0 = dia.quaternion.clone();
const brilho = A.sparkle2(0.4); scene.add(brilho);

/* ---------- guarda: anda para -x pela faixa até parar com o diamante à frente e um pouco à esquerda dele ---------- */
const gd = P.guarda({ distintivo: true }); const ug = gd.userData; const ESG = ug.escala; scene.add(gd);
const CFG = { maoK: 1.12, braco1: 0.355, braco2: 0.335 };
const DIM = { passo: 0.42, balanco: 0.75, tornozelo: 0.1, quadrilX: 0.13, ombroX: 0.255, ombro: 1.55, braco: 0.66, sobe: 0.1 };
const RY = -Math.PI / 2; gd.rotation.y = RY;                          /* frente do guarda = -x do mundo; esquerda dele = +z */
const FRENTE = V(-1, 0, 0), ESQ = V(0, 0, 1);
const T_PARA = 0.62, FASES = 1.25;                                     /* um ciclo e um quarto: para com um pé no chão e o outro no ar */
const PASSO_MUNDO = 4 * DIM.passo * ESG;                               /* distância por ciclo sem escorregar */
const PARADA = DIA0.clone().addScaledVector(FRENTE, -0.5).addScaledVector(ESQ, -0.1); PARADA.y = 0; /* raiz do guarda parado */
const INICIO = PARADA.clone().addScaledVector(FRENTE, -PASSO_MUNDO * FASES);
const fase = (t) => FASES * (1 - Math.pow(1 - clamp(t / T_PARA), 2)); /* começa andando, freia até parar */
/* pés no mundo depois da parada (fixos), lidos da passada no fim */
let PE_FIXO = null;
function pesNaParada() {
  gd.position.copy(PARADA); gd.updateMatrixWorld(true); const p = P.passada(FASES, DIM);
  const w = (a) => gd.userData.root.localToWorld(V(...a));
  const e = w(p.pe), d = w(p.pd); e.y = d.y = DIM.tornozelo * ESG; /* o pé que estava no ar desce até o chão */
  PE_FIXO = { e, d };
}
pesNaParada();

/* ---------- atuação do guarda ---------- */
let pegou = false; const POS_NA_MAO = V(0, 0.01, 0.045);
function atuar(t) {
  ug.root.position.y = 0;
  if (t < T_PARA) {
    /* andar: corpo avança na fase; pés e braços da passada (no espaço do root) */
    const f = fase(t); gd.position.copy(INICIO).addScaledVector(FRENTE, PASSO_MUNDO * f); const p = P.passada(f, DIM);
    ug.root.position.y = p.dy * ESG; ug.legs([p.pe[0], p.pe[1] - p.dy, p.pe[2]], [p.pd[0], p.pd[1] - p.dy, p.pd[2]]); /* o corpo desce no passo, o pé de apoio não */ ug.tronco(0.06, 0, 0); ug.arms(p.pulsoE, p.pulsoD);
    const [px, py] = olharPara(gd, DIA0, 1); ug.cabeca(px * 0.7, py * 0.7, 0); ug.boca(0, 0.2, 0);
    return;
  }
  gd.position.copy(PARADA);
  /* abaixar (0,62 a 0,85) e levantar (0,88 a 1,1): quadril desce, tronco inclina para a frente */
  const desce = seg(t, T_PARA, 0.82) * (1 - seg(t, 0.9, 1.1));
  ug.root.position.y = -0.62 * desce; ug.tronco(0.06 + 0.72 * desce, 0.0, 0.0);
  const assenta = seg(t, T_PARA, 0.7); const p = P.passada(FASES, DIM); gd.updateMatrixWorld(true);
  const eAr = gd.userData.root.localToWorld(V(...p.pe)), dAr = gd.userData.root.localToWorld(V(...p.pd));
  const pe = peNoRoot(gd, eAr.lerp(PE_FIXO.e, assenta), 0), pd = peNoRoot(gd, dAr.lerp(PE_FIXO.d, assenta), 0);
  ug.legs(pe.a, pd.a, [0, 0, 0], [0, 0, 0]);
  /* mãos: as duas chegam ao diamante pelos lados (palma virada para ele); a esquerda fecha e leva */
  const c = dia.getWorldPosition(V());
  const ergue = seg(t, 0.92, 1.2);
  if (t < 0.85) {
    const vem = seg(t, 0.66, 0.84); gd.updateMatrixWorld(true);
    const repE = gd.userData.root.localToWorld(V(0.35, 1.0, 0.25)), repD = gd.userData.root.localToWorld(V(-0.35, 1.0, 0.25));
    const aE = repE.lerp(c.clone().addScaledVector(ESQ, 0.045), vem), aD = repD.lerp(c.clone().addScaledVector(ESQ, -0.045), vem);
    const mE = palmaNoPonto(gd, 'E', aE, ESQ.clone(), CFG, 0.0), mD = palmaNoPonto(gd, 'D', aD, ESQ.clone().negate(), CFG, 0.0);
    ug.arms(mE.pulso, mD.pulso, mE.palma, mD.palma); ug.mao('E', 0.15 + 0.2 * vem); ug.mao('D', 0.15 + 0.2 * vem);
  } else {
    /* diamante na mão esquerda; ergue acima da cabeça; a direita volta para o lado do corpo */
    const alto = [0.3, 2.62, 0.12]; /* acima do quepe (topo da cabeça em ~2,5 no root) */
    gd.updateMatrixWorld(true); const baixoE = DIA0.clone().addScaledVector(ESQ, 0.045); /* a mão sai de onde fechou no diamante */
    const alvo = baixoE.lerp(gd.userData.root.localToWorld(V(...alto)), ergue);
    const mE = palmaNoPonto(gd, 'E', alvo, V(0, 1, 0).lerp(ESQ, 1 - ergue).normalize(), CFG, 0.0);
    /* a direita fica no lado do diamante até a esquerda fechar, depois solta e vai para o lado do corpo */
    const larga = seg(t, 0.86, 1.05); const restD = gd.userData.root.localToWorld(V(-0.36, 0.95 + 0.4 * (1 - ergue), 0.12));
    const mD = palmaNoPonto(gd, 'D', DIA0.clone().addScaledVector(ESQ, -0.045).lerp(restD, larga), ESQ.clone().negate(), CFG, 0.0);
    ug.arms(mE.pulso, mD.pulso, mE.palma, mD.palma);
    ug.mao('E', 0.55); ug.mao('D', 0.2);
  }
  /* cabeça: olha o diamante; depois olha para ele erguido, sorrindo */
  const [px, py] = olharPara(gd, dia.getWorldPosition(V()), 1); ug.cabeca(px * (1 - 0.5 * ergue), py, 0.05 * ergue);
  ug.boca(0.15 * ergue, 0.3 + 0.7 * ergue, 0);
}
function diamante(t) {
  if (t < 0.85) { if (dia.parent !== scene) scene.add(dia); dia.position.copy(DIA0); dia.quaternion.copy(QDIA0); pegou = false; return; }
  const pega = ug.maos[1].pega;
  /* a pega acontece em 0,85 s: a mão fecha no diamante onde ele está (pose de 0,85 calculada, para o quadro depender só de t) */
  if (!pegou) { if (dia.parent !== scene) scene.add(dia); dia.position.copy(DIA0); dia.quaternion.copy(QDIA0); atuar(0.85); gd.updateMatrixWorld(true); pega.attach(dia); pegou = { p: dia.position.clone(), q: dia.quaternion.clone() }; atuar(t); gd.updateMatrixWorld(true); }
  const k = seg(t, 0.85, 0.95); dia.position.lerpVectors(pegou.p, POS_NA_MAO, k); dia.quaternion.slerpQuaternions(pegou.q, new THREE.Quaternion(), k);
}

/* ---------- câmera ---------- */
const PROVISORIA = { DURACAO: 1.233, FOV: [48, 48], TECLAS: [
  [0.0, [DIA0.x - 3.6, 0.8, DIA0.z + 1.3], [DIA0.x + 4, 0.9, DIA0.z - 0.2]], [0.5, [DIA0.x - 3.4, 0.8, DIA0.z + 1.6], [DIA0.x + 1, 1.0, DIA0.z]],
  [0.9, [DIA0.x - 3.3, 0.8, DIA0.z + 1.6], [DIA0.x + 0.5, 1.0, DIA0.z]], [1.233, [DIA0.x - 3.3, 0.7, DIA0.z + 1.6], [DIA0.x + 0.5, 1.2, DIA0.z]]] };
const CAMD = await carregarCamera(new URL('./t15_camera.js', import.meta.url).href, PROVISORIA);
const DUR = CAMD.DURACAO;
const { W, H, camera, quadro } = criarPalco({ fov: CAMD.FOV[0] });
const CAM = vistaFixa() || caminhoDeCamera(CAMD.TECLAS, { duracao: DUR, fov: CAMD.FOV });

/* ---------- contatos ---------- */
const R = relatorio(); const pal = (i) => ug.maos[i].g.children[0].children.find(o => o.isMesh && o.geometry.type === 'SphereGeometry');
R.medir('palma E × diamante (m, superfície a superfície aprox.)', (t) => t > 0.75 && t < 0.86 ? pal(1).getWorldPosition(V()).distanceTo(dia.getWorldPosition(V())) - 0.056 * 1.12 * 0.6 * ESG - 0.05 : null);
R.medir('palma D × diamante (m)', (t) => t > 0.75 && t < 0.86 ? pal(0).getWorldPosition(V()).distanceTo(dia.getWorldPosition(V())) - 0.056 * 1.12 * 0.6 * ESG - 0.05 : null);
R.medir('pé E: sola − chão (m)', () => { gd.updateMatrixWorld(true); return ug.pes[1].bg.getWorldPosition(V()).y - DIM.tornozelo * ESG; });
R.medir('pé D: sola − chão (m)', () => { gd.updateMatrixWorld(true); return ug.pes[0].bg.getWorldPosition(V()).y - DIM.tornozelo * ESG; });
R.medir('diamante: base − faixa (m, no chão)', (t) => t < 0.85 ? baseDe(dia) - Y_FAIXA : null);
R.medir('diamante × pega da mão E (m, depois da pega)', (t) => t >= 0.95 ? dia.getWorldPosition(V()).distanceTo(ug.maos[1].pega.getWorldPosition(V())) : null);

let CHUNKS = [];
const frame = (t) => {
  CAM(camera, t); atuar(t); gd.updateMatrixWorld(true); diamante(t); gd.updateMatrixWorld(true);
  const b = Math.max(0, 1 - Math.abs(t - 0.45) / 0.07); brilho.visible = b > 0.01;
  if (brilho.visible) { brilho.position.copy(dia.getWorldPosition(V())).add(V(0, 0.04, 0)); brilho.quaternion.copy(camera.quaternion); brilho.rotateZ(t * 2); brilho.scale.setScalar(b); }
  return quadro(scene, (c) => desenharLegenda(c, W, H, CHUNKS, t, LEGENDA));
};
window.frame = frame; window.contatos = R.rodar(frame);
CHUNKS = blocosDeLegenda(await (await fetch('../narracao/t15_palavras.txt')).text(), DUR, LEGENDA);
window.READY = true;

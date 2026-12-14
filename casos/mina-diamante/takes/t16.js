/* Take 16 do caso mina-diamante: "Mas ele é paciente." (2,05 s). Papel Atuação.
   Pátio, frente do caminhão gigante: o ladrão está sentado no tambor verde, esperando (pose marcada na ficha).
   O tambor tem 0,9 m (tamborVerde do Elementos), quase a altura do quadril dele em pé: ele senta na borda da tampa,
   com o fundo da calça apoiado na borda e as pernas descendo pela frente do tambor até as botas no chão (pés fixos).
   As luvas ficam apoiadas em cima dos joelhos (ponto do joelho calculado pela mesma conta das pernas).
   Corpo nunca parado [I-11]: respira, balança a ponta de um pé, tamborila os dedos da luva +x no joelho e olha
   em volta, entediado (verbo: espera; objeto: o tambor e os próprios joelhos).
   Mundo: ambientePatioCaminhao (Elementos), marca ladraoSentado. Câmera: t16_camera.js; provisória enquanto não existe. */
import { THREE, lerp, clamp, aplicarEstilo } from '../../../nucleo/core.js';
import { criarPalco } from '../../../nucleo/palco.js';
import { caminhoDeCamera } from '../../../nucleo/camera.js';
import { blocosDeLegenda, desenharLegenda, carregarFonte } from '../../../nucleo/legenda.js';
import { TOON, LEGENDA, FONTE } from '../estilo.js';
import { V, sm, seg, L3, carregarCamera, vistaFixa, pulsoW2, relatorio } from './t14_t20_atuacao.js';
aplicarEstilo(TOON);
await carregarFonte(FONTE.nome, FONTE.url, FONTE.peso);
const A = await import('../pecas.js'); const N = await import('../pecas_t06_t20.js'); const P = await import('../pecas_personagens.js');

const scene = new THREE.Scene();
const amb = N.ambientePatioCaminhao(scene, { caixote: false }); const mk = amb.marcas, pc = amb.pecas;
/* o caixote só entra no take 17 (o ladrão sobe nele); aqui não aparece na ficha */

const lad = P.ladraoFigurino(); const u = lad.userData; const ESC = u.escala, M = u.medidas; scene.add(lad);
const TAMBOR = pc.tambor.position.clone(), HT = pc.tambor.userData.topo, RT = 0.32;
/* sentado na borda da frente do tambor: o fundo do quadril (esfera da calça) encosta na quina da tampa */
const AVANCO = 0.36;                                     /* centro do quadril à frente do eixo do tambor (m) */
lad.position.set(TAMBOR.x, 0, TAMBOR.z + AVANCO); lad.rotation.y = 0;
const RQ = M.PR * ESC, DQ = AVANCO - RT;                  /* esfera do quadril (raio no mundo) e afastamento do centro dela além da borda */
const ROOT_Y = HT + Math.sqrt(Math.max(0, RQ * RQ - DQ * DQ)) - M.QY * ESC; /* esfera do quadril tangente à quina da tampa */
const PES = { e: [0.2, 0.121 - ROOT_Y / ESC, 0.3], d: [-0.2, 0.121 - ROOT_Y / ESC, 0.26] };
const joelho = (q, a) => A.joelhoIK(q, a, M.L1, M.L2, [0, 0, 1]);

function pose(t) {
  u.root.position.y = ROOT_Y;
  /* pé +x balança a ponta (calcanhar no chão), o outro parado */
  const bal = 0.12 * Math.max(0, Math.sin(t * 7.5)) * seg(t, 0.2, 0.5);
  u.calcado('bota'); u.legs(PES.e, PES.d, [-bal, 0.12, 0], [0, -0.1, 0]);
  const resp = 0.006 * Math.sin(t * 4.2);
  u.tronco(0.08 + resp, 0.05 * Math.sin(t * 1.3), 0.0);
  /* joelhos (mesma conta de legs) -> espaço do tronco, para as luvas apoiarem em cima */
  const kE = joelho([0.12, M.QY, 0], PES.e), kD = joelho([-0.12, M.QY, 0], PES.d);
  const tE = u.paraTronco(kE), tD = u.paraTronco(kD);
  const bate = 0.025 * Math.max(0, Math.sin(t * 16)) * seg(t, 0.9, 1.1) * (1 - seg(t, 1.6, 1.8)); /* tamborila no joelho */
  const sobre = M.PR + 0.07;
  const wH = pulsoW2([tE[0], tE[1] + sobre + bate, tE[2] + 0.02], 'H'), wL = pulsoW2([tD[0], tD[1] + sobre, tD[2] + 0.02], 'L');
  u.arms(wH, wL, [-1.35, 0, 0], [-1.35, 0, 0]);
  /* olha em volta: para o lado, de volta, suspira */
  const lado = seg(t, 0.3, 0.6) * (1 - seg(t, 1.0, 1.3));
  u.cabeca(0.05 - 0.04 * seg(t, 1.4, 1.7), 0.35 * lado - 0.1 * seg(t, 1.3, 1.6), 0.03 * Math.sin(t * 1.1));
  u.olhar(0.8 * lado - 0.3 * seg(t, 1.3, 1.6), 0.1); u.boca(0, -0.3, 0);
}

const PROVISORIA = { DURACAO: 2.05, FOV: [50, 46], TECLAS: [[0.0, [10.5, 1.0, 17.0], [1.0, 2.8, 2.0]], [1.0, [8.0, 1.1, 13.0], [2.0, 2.2, 3.5]], [2.05, [5.8, 1.15, 9.8], [3.0, 1.3, 5.4]]] };
const CAMD = await carregarCamera(new URL('./t16_camera.js', import.meta.url).href, PROVISORIA);
const DUR = CAMD.DURACAO;
const { W, H, camera, quadro } = criarPalco({ fov: CAMD.FOV[0] });
const CAM = vistaFixa() || caminhoDeCamera(CAMD.TECLAS, { duracao: DUR, fov: CAMD.FOV });

/* ---------- contatos ---------- */
const R = relatorio(); const W_ = (o) => { lad.updateMatrixWorld(true); return o.getWorldPosition(V()); };
/* esfera do quadril (centro e raio no mundo) contra a tampa e a parede do tambor */
const quadril = (i) => { const q = W_(u.pecas.quadris[i]); return q; };
R.medir('quadril: fundo − tampa do tambor (m)', () => Math.min(quadril(0).y, quadril(1).y) - M.PR * ESC - HT);
R.medir('quadril: distância horizontal ao eixo − raio do tambor (m, <0 = em cima da tampa)', () => Math.hypot(quadril(0).x - TAMBOR.x, quadril(0).z - TAMBOR.z) - RT);
R.medir('canela E: folga até a parede do tambor (m)', () => { lad.updateMatrixWorld(true); const a = u.root.localToWorld(V(...PES.e)), k = u.root.localToWorld(V(...joelho([0.12, M.QY, 0], PES.e))); let mn = 9; for (let i = 0; i <= 10; i++) { const p = k.clone().lerp(a, i / 10); if (p.y < HT) mn = Math.min(mn, Math.hypot(p.x - TAMBOR.x, p.z - TAMBOR.z) - RT - M.PR * ESC); } return mn; });
R.medir('bota E: tornozelo − altura de pé (m)', () => W_(u.botas[1]).y - 0.121 * ESC);
R.medir('luva +x sobre o joelho: centro − topo da calça (m)', () => { lad.updateMatrixWorld(true); const k = u.root.localToWorld(V(...joelho([0.12, M.QY, 0], PES.e))); return W_(u.H).y - k.y - M.PR * ESC; });

let CHUNKS = [];
const frame = (t) => { CAM(camera, t); pose(t); return quadro(scene, (c) => desenharLegenda(c, W, H, CHUNKS, t, LEGENDA)); };
window.frame = frame; window.contatos = R.rodar(frame);
CHUNKS = blocosDeLegenda(await (await fetch('../narracao/t16_palavras.txt')).text(), DUR, LEGENDA);
window.READY = true;

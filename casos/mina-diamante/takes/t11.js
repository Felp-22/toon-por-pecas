/* Take 11 do caso mina-diamante: "de levar a pedra." (1,834 s). Papel Atuação.
   Vestiário (ambienteVestiario). O ladrão, sem diamante, está sentado no banco de madeira de faixa vermelha
   (bancoDir), de frente para os armários, cabeça baixa, boca triste, olhando as mãos no colo; as luvas estão
   apoiadas nas coxas e os polegares se mexem (esfrega uma luva na outra devagar: o verbo visível do intervalo).
   De 1,2 s ao fim ele vira a cabeça para a câmera e ergue o olhar, triste: o alvo da cabeça e dos olhos é a posição
   da câmera do papel Câmera a cada quadro.
   Banco: tampo em 0,48, de z = 0,8 a 1,2. Quadril em z = 1,18 (perto da borda de trás): o joelho, a 0,52 m à frente,
   fica a ~4,5 cm da porta dos armários (z = 0,51); os pés vão 0,32 m à frente do quadril (bico da bota longe dos
   armários). Contatos: luvas na coxa (folga medida em window.medir). Câmera: t11_camera.js (papel Câmera). */
import { THREE, V, iniciarTake, seg, clamp, olharPara, respira, pulsoW2 } from './t06_t13_atuacao.js';
import { joelhoIK } from '../pecas.js';
const PROVISORIA = { DURACAO: 1.834, FOV: [42, 40], TECLAS: [[0, [2.75, 1.25, 2.15], [1.9, 1.05, 1.05]], [0.8, [2.65, 1.22, 1.9], [1.9, 1.08, 1.05]], [1.834, [2.45, 1.2, 1.45], [1.95, 1.14, 1.0]]] };
const K = await iniciarTake('11', PROVISORIA);
const { camera, quadro, CAM } = K;
const S = await import('../pecas_cenarios.js'); const P = await import('../pecas_personagens.js');

const scene = new THREE.Scene();
const M = S.ambienteVestiario(scene); const pc = M.pecas;
const bancoP = pc.bancoDir.position;
const lad = P.ladraoFigurino(); lad.position.set(bancoP.x, 0, 1.18); lad.rotation.y = Math.PI; scene.add(lad); const u = lad.userData;
const sentado = P.sentar(lad, 0.48 - 0.042, { frente: 0.38 }); /* sentar() deixava a coxa 4,2 cm acima do tampo (medido): assento pedido 4,2 cm abaixo */
const Md = u.medidas;
const coxa = (s, k) => { const j = joelhoIK([s * 0.12, Md.QY, 0], s > 0 ? sentado.pe : sentado.pd, Md.L1, Md.L2, [0, 0, 1]); return [s * 0.12 + (j[0] - s * 0.12) * k, Md.QY + (j[1] - Md.QY) * k + Md.PR, j[2] * k]; };
const COXA_E = coxa(1, 0.72), COXA_D = coxa(-1, 0.72);

function atuar(t) {
  const r = respira(t, 0.8);
  u.calcado('bota'); u.legs(sentado.pe, sentado.pd);
  /* corpo curvado, desanimado; no fim endireita um pouco ao virar para a câmera */
  const vira = seg(t, 1.2, 1.7);
  u.tronco(0.22 - 0.06 * vira + r.x, -0.22 * vira + r.y, r.z);
  /* cabeça: baixa para as mãos; depois para a câmera */
  const baixa = [0.42 + 0.02 * Math.sin(t * 2.1), 0.05, 0];
  const cam = camera.position.clone(); const ol = olharPara(lad, cam, 1, [1.4, 0.5]);
  u.cabeca(baixa[0] + (ol[0] - baixa[0]) * vira, baixa[1] + (ol[1] - baixa[1]) * vira, 0.04 * (1 - vira));
  u.olhar(0.3 * vira, -0.7 * (1 - vira) + 0.35 * vira);
  u.boca(0, -0.8, 0);
  /* mãos no colo: luvas nas coxas, perto dos joelhos; a H esfrega devagar para dentro e para fora */
  const esf = 0.025 * Math.sin(t * 3.0);
  const aH = u.paraTronco([COXA_E[0] - 0.03 + esf, COXA_E[1] + 0.105, COXA_E[2]]);
  const aL = u.paraTronco([COXA_D[0] + 0.02, COXA_D[1] + 0.083, COXA_D[2]]);
  u.arms(pulsoW2(aH, 1), pulsoW2(aL, -1), [2.34, 0.4, 0], [Math.PI / 2, 0, -0.2]);
}
window.frame = (t) => { CAM(camera, t); atuar(t); return quadro(scene, (c) => K.legenda(c, t)); };
window.medir = (ts) => ts.split(';').map(Number).map(t => { window.frame(t); lad.updateMatrixWorld(true);
  const hb = new THREE.Box3().setFromObject(u.H), lb = new THREE.Box3().setFromObject(u.luvas[0]);
  const cE = u.root.localToWorld(V(...COXA_E)).y, cD = u.root.localToWorld(V(...COXA_D)).y, ass = u.root.localToWorld(V(0.12, Md.QY - Md.PR, 0.1)).y;
  const joelho = u.root.localToWorld(V(...joelhoIK([0.12, Md.QY, 0], sentado.pe, Md.L1, Md.L2, [0, 0, 1])));
  return { t, luvaH_coxa_cm: +((hb.min.y - cE) * 100).toFixed(1), luvaL_coxa_cm: +((lb.min.y - cD) * 100).toFixed(1), assento_banco_cm: +((ass - 0.48) * 100).toFixed(1), joelhoArmario_cm: +((joelho.z - Md.PR * u.escala - 0.51) * 100).toFixed(1) }; });
window.READY = true;

/* Take 10 do caso mina-diamante: "Ele desiste" (1,466 s). Papel Atuação.
   Saída do posto (ambienteSaidaPosto). O ladrão está sentado num banco (S.banco, posto aqui pela Atuação, como na
   galeria) de costas para a câmera, olhando para o pórtico; a mão esquerda (H, +x dele, lado esquerdo do quadro
   porque ele está de costas) descansa no joelho segurando um diamante na concha da luva [I-07: o diamante é filho
   de H, na pegada da biblioteca]. Ele acompanha com a cabeça o trabalhador que passa e rola o diamante na palma
   (giro pequeno da mão: o verbo visível do intervalo, além da pose marcada pela ficha).
   O trabalhador de capacete branco anda para longe da câmera e atravessa o pórtico (x = 0,5): z = 5,1 - 1,07 t
   (entra no pórtico em 0,5 s, está dentro em 1,0 s e sai do outro lado em 1,4 s), passada sem escorregar.
   O guarda fica de pé atrás do balcão (marca guarda), olhando quem passa.
   Banco: comprimento 1,5, tampo em 0,48, centro 0,12 atrás do quadril do ladrão (a coxa apoia no tampo e passa da
   borda). Ladrão na marca ladraoSentadoT10, de frente para -z. Câmera: t10_camera.js. */
import { THREE, V, iniciarTake, seg, clamp, olharPara, respira, pulsoW2, eulerDeBase } from './t06_t13_atuacao.js';
import { joelhoIK } from '../pecas.js';
const PROVISORIA = { DURACAO: 1.466, FOV: [54, 54], TECLAS: [[0, [-1.3, 1.25, 11.3], [0.4, 1.3, 2.8]], [1.466, [-1.6, 1.22, 10.45], [0.4, 1.3, 2.8]]] };
const K = await iniciarTake('10', PROVISORIA);
const { camera, quadro, CAM } = K;
const S = await import('../pecas_cenarios.js'); const N = await import('../pecas_t06_t20.js'); const P = await import('../pecas_personagens.js');

const scene = new THREE.Scene();
const M = N.ambienteSaidaPosto(scene, { arranjo: 't10' }); /* balcão do guarda à direita do pórtico (arranjo do take 10) */ const mk = M.marcas, pc = M.pecas;
const LP = mk.ladraoSentadoT10.pos;
const banco = S.banco(1.5); banco.position.set(LP.x, 0, LP.z + 0.12); scene.add(banco);
const lad = P.ladraoFigurino({ diamond: true }); lad.position.copy(LP); lad.rotation.y = Math.PI; scene.add(lad); const u = lad.userData;
u.dia.scale.setScalar(0.6); /* diamante pequeno neste take (ficha e CASO.md: tamanho da referência de cada take) */
const sentado = P.sentar(lad, 0.467, { frente: 0.5 }); /* sentar(0,48) deixava a coxa 2,1 cm acima do tampo (medido); 0,467 encosta */
const gd = P.guarda(); gd.position.copy(mk.guarda.pos); scene.add(gd); const ug = gd.userData;
const br = P.trabalhadorBranco(); br.rotation.y = Math.PI; scene.add(br); const ub = br.userData;
const VEL = 1.07, CAD = VEL / (0.8 * (ub.escala || 0.845));
const PORT = mk.porticoCentro.pos;
const MAO_BAIXO = [0, 0, Math.PI];

/* joelho +x no espaço do root (mesma conta de legs do worker2: quadril em (0,12; QY; 0)) */
const Md = u.medidas; const JOELHO = joelhoIK([0.12, Md.QY, 0], sentado.pe, Md.L1, Md.L2, [0, 0, 1]);
const TOPO_JOELHO = [JOELHO[0], JOELHO[1] + Md.PR, JOELHO[2]];
const JOELHO_D = joelhoIK([-0.12, Md.QY, 0], sentado.pd, Md.L1, Md.L2, [0, 0, 1]);
const COXA_D = [-0.12 + (JOELHO_D[0] + 0.12) * 0.7, Md.QY + (JOELHO_D[1] - Md.QY) * 0.7 + Md.PR, JOELHO_D[2] * 0.7];

function atuarLadrao(t) {
  const r = respira(t, 0.9);
  u.calcado('bota'); u.legs(sentado.pe, sentado.pd);
  u.tronco(0.12 + r.x, r.y - 0.05, r.z);
  /* olha o trabalhador no pórtico */
  const ol = olharPara(lad, br.position.clone().setY(1.6), 1, [0.7, 0.4]); u.cabeca(ol[0] * 0.7, ol[1] * 0.8, 0.02 * Math.sin(t * 2)); u.olhar(0, -0.1);
  u.boca(0, -0.35, 0);
  /* mão H no joelho, segurando o diamante na concha e rolando-o (giro pequeno em torno do eixo vertical). A H é
     uma mão erguida (punho para -y); inclinada 1 rad para a frente, o punho aponta para o cotovelo, atrás e embaixo,
     e a concha fica para cima e para a frente, com o diamante à vista. Ponto mais baixo (punho) 0,115 abaixo do centro. */
  const giro = 0.22 * Math.sin(t * 3.2);
  const rot = [1.0, giro, 0.1];
  const alvoH = u.paraTronco([TOPO_JOELHO[0], TOPO_JOELHO[1] + 0.142, TOPO_JOELHO[2] - 0.04]);
  /* luva -x deitada na coxa do outro lado (eixo longo para a frente, face achatada para baixo: 0,055 de meia altura) */
  const alvoL = u.paraTronco([COXA_D[0], COXA_D[1] + 0.056, COXA_D[2]]);
  u.arms(pulsoW2(alvoH, 1), pulsoW2(alvoL, -1), rot, [Math.PI / 2, 0, 0.15]);
}
function atuarBranco(t) {
  br.position.set(PORT.x, 0, 5.1 - VEL * t);
  const f = P.passada(t * CAD + 0.3, { passo: 0.2 }); ub.legs(f.pe, f.pd); ub.arms(f.pulsoE, f.pulsoD); ub.tronco(0.04, 0, 0);
}
function atuarGuarda(t) {
  const r = respira(t + 1.1, 0.8); ug.legs([0.15, 0.1, 0], [-0.15, 0.1, 0]); ug.tronco(r.x, r.y, r.z);
  const ol = olharPara(gd, br.position.clone().setY(1.7), 1, [0.8, 0.4]); ug.cabeca(ol[0], ol[1], 0);
  ug.arms([0.33, 0.88, 0.06], [-0.33, 0.88 + 0.005 * Math.sin(t * 3), 0.06]);
}
window.frame = (t) => { CAM(camera, t); atuarBranco(t); atuarLadrao(t); atuarGuarda(t); return quadro(scene, (c) => K.legenda(c, t)); };
/* contatos: base da luva H x topo do joelho; assento x tampo do banco */
window.medir = (ts) => ts.split(';').map(Number).map(t => { window.frame(t); lad.updateMatrixWorld(true); scene.updateMatrixWorld(true);
  const hb = new THREE.Box3().setFromObject(u.H); const jw = u.root.localToWorld(V(...TOPO_JOELHO)); const bb = new THREE.Box3().setFromObject(banco);
  const assento = u.root.localToWorld(V(0.12, Md.QY - Md.PR, 0.1)).y;
  return { t, luvaSobreJoelho_cm: +((hb.min.y - jw.y) * 100).toFixed(1), assentoSobreBanco_cm: +((assento - bb.max.y) * 100).toFixed(1), diamanteVisivel: u.dia.visible }; });
window.READY = true;

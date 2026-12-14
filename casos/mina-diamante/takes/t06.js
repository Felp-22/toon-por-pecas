/* Take 6 do caso mina-diamante: "E sorri." (0,984 s). Papel Atuação.
   Saída do posto de segurança (ambienteSaidaPosto). O ladrão, de frente para o guarda, sorri com a mão esquerda
   (luva H, lado +x dele, que aparece à direita do quadro) apoiada na barriga, por cima do colete, e esfrega devagar
   (círculo pequeno sobre o colete: a mão nunca sai da superfície). O guarda, de costas para a câmera, respira e
   olha para o rosto do ladrão. Ninguém pega nada: a ficha marca pose nos dois; o verbo visível é "esfregar a
   barriga" (o diamante engolido no take 5) e o sorriso que abre em 0,28 s, com a palavra.
   Contato [I-07]: um raio de frente acha o ponto REAL do colete a cada quadro; a palma da luva (face +y de H, a
   concha) fica virada para dentro, encostada nesse ponto.
   Marcas do ambiente: ladraoT06 (0,35; 0; 11) olhando -z; guardaT06 (0,3; 0; 8,4) olhando +z.
   Câmera: t06_camera.js (papel Câmera). */
import { THREE, V, iniciarTake, seg, clamp, malhasDe, superficie, olharPara, eulerDeBase, respira } from './t06_t13_atuacao.js';
const PROVISORIA = { DURACAO: 0.984, FOV: [44, 44], TECLAS: [[0, [-0.45, 1.62, 7.2], [0.3, 1.72, 11.0]], [0.984, [-0.3, 1.66, 7.6], [0.3, 1.75, 11.0]]] };
const K = await iniciarTake('06', PROVISORIA);
const { camera, quadro, CAM, DUR } = K;
const S = await import('../pecas_cenarios.js'); const N = await import('../pecas_t06_t20.js'); const P = await import('../pecas_personagens.js');

const scene = new THREE.Scene();
const M = N.ambienteSaidaPosto(scene); const mk = M.marcas;
const lad = P.ladraoFigurino(); lad.position.copy(mk.ladraoT06.pos); lad.rotation.y = Math.PI; scene.add(lad);
const gd = P.guarda(); gd.position.copy(mk.guardaT06.pos); gd.rotation.y = 0; scene.add(gd);
const u = lad.userData, ug = gd.userData;
const colete = malhasDe(lad, (m) => m === u.pecas.vest || m === u.pecas.tor);
const MAO_BAIXO = [0, 0, Math.PI];

/* ponto da barriga (espaço do root, antes da escala): lado +x, abaixo do meio do colete; o círculo da mão */
const BARRIGA = [0.13, 1.47, 0], RAIO_ESFREGA = 0.025;
function maoNaBarriga(t) {
  const a = t * 5.0; const alvo = [BARRIGA[0] + RAIO_ESFREGA * Math.cos(a), BARRIGA[1] + RAIO_ESFREGA * 0.8 * Math.sin(a), 0];
  lad.updateMatrixWorld(true); const root = u.root;
  const o = root.localToWorld(V(alvo[0], alvo[1], 1.2)), d = V(0, 0, -1).transformDirection(root.matrixWorld);
  const h = superficie(colete, o, d); if (!h) return null;
  /* centro de H: a concha (+y de H) mede 0,11 até a face; fica 0,1 para fora (folga medida de 0 a 0,6 cm) (encosta sem entrar) */
  const nR = h.n.clone().transformDirection(new THREE.Matrix4().copy(root.matrixWorld).invert()).normalize();
  const pR = root.worldToLocal(h.p.clone()).addScaledVector(nR, 0.1);
  /* base da mão no espaço do tronco: +y de H para dentro (-n), dedos (-z de H) para o meio da barriga (-x) */
  const ui = u.upper.children[0]; const qui = ui.getWorldQuaternion(new THREE.Quaternion()).invert();
  const Y = h.n.clone().negate().applyQuaternion(qui).normalize(); let Z = V(1, -0.25, 0); Z.addScaledVector(Y, -Z.dot(Y)).normalize(); const X = V().crossVectors(Y, Z);
  return { p: pR.toArray(), r: eulerDeBase(X, Y, Z) };
}

function atuar(t) {
  const r = respira(t); const sorri = seg(t, 0.22, 0.42);
  /* ladrão: em pé, tronco um pouco para trás (satisfeito), cabeça inclinada para o guarda, sorriso que abre com a fala */
  u.calcado('bota'); u.legs([0.17, 0.121, 0.02], [-0.17, 0.121, -0.02]);
  u.tronco(-0.03 + r.x, 0.04 + r.y, 0.03 * sorri + r.z);
  const ol = olharPara(lad, gd.userData.head.getWorldPosition(V()), 1, [0.5, 0.4]);
  u.cabeca(ol[0] * 0.6, ol[1] * 0.6, 0.06 * sorri + 0.01 * Math.sin(t * 3));
  u.olhar(0, -0.15); u.boca(0, sorri, 0);
  /* braço -x solto ao lado do corpo; mão H na barriga */
  u.arms([0.36, 1.0, 0.3], [-0.37, 0.86 + 0.006 * Math.sin(t * 4), 0.06], [0, 0, 0], MAO_BAIXO);
  const m = maoNaBarriga(t);
  if (m) { const w = u.pulsoPara(m.p, m.r, 'mao'); u.arms(w, [-0.37, 0.86 + 0.006 * Math.sin(t * 4), 0.06], m.r, MAO_BAIXO); }
  /* guarda: de pé, respirando, olhando o ladrão */
  const rg = respira(t + 0.7, 0.8);
  ug.legs([0.15, 0.1, 0], [-0.15, 0.1, 0]); ug.tronco(rg.x, rg.y, rg.z);
  const og = olharPara(gd, u.head.getWorldPosition(V()), 1, [0.5, 0.4]); ug.cabeca(og[0] * 0.8, og[1] * 0.8, 0);
  ug.arms([0.33, 0.88 + 0.005 * Math.sin(t * 3.3), 0.05], [-0.33, 0.88, 0.05]);
}

window.frame = (t) => { CAM(camera, t); atuar(t); return quadro(scene, (c) => K.legenda(c, t)); };
/* folga (m) entre a luva H e o colete, para o relatório de contatos */
window.medir = (ts) => ts.split(';').map(Number).map(t => { window.frame(t); lad.updateMatrixWorld(true); const H = u.H; const box = new THREE.Box3().setFromObject(H);
  const c = box.getCenter(V()); const n = V(0, 0, 1).transformDirection(lad.matrixWorld); const h = superficie(colete, c.clone().addScaledVector(n, 0.5), n.clone().negate());
  let minD = 9; H.traverse(o => { if (!o.isMesh || o.name === 'outline') return; const p = o.geometry.attributes.position; const v = V(); for (let i = 0; i < p.count; i += 9) { v.fromBufferAttribute(p, i).applyMatrix4(o.matrixWorld); const hh = superficie(colete, v.clone().addScaledVector(n, 0.3), n.clone().negate()); if (hh) minD = Math.min(minD, v.clone().sub(hh.p).dot(hh.n)); } });
  return { t, folgaLuvaColete_cm: +(minD * 100).toFixed(2), achouColete: !!h }; });
window.READY = true;

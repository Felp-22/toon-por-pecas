/* Take 31 do caso mina-diamante: "Mas ele vira técnico" (1,767 s). Papel Atuação. Câmera: t31_camera.js.
   Sala da máquina (ambienteSalaMaquina). O ladrão de macacão azul e capacete branco (ladraoFigurino 'macacao'):
   - 0 a 0,2 s: pose marcada, de pé, segurando a caixa de ferramentas vermelha pela alça (mão H, a do lado de longe
     da câmera: olhando para +x, o lado +x dele fica em -z);
   - 0,2 s ao fim: anda para +x carregando a caixa, que balança ao lado da perna (acelera em 0,25 s até 1,8 m/s, passo
     largo e apressado), de x = 0 até passar pela placa SÓ AUTORIZADOS (x = 2,6) e chegar perto da caixa azul;
   o guarda passa andando entre a câmera e o ladrão (z = 5, como na marca), da esquerda para a direita (2,6 m/s), e sai
   pela direita.
   Andar: passada() de pecas_personagens.js, com a fase tirada da distância andada (o pé de apoio não escorrega).
   Caixa de ferramentas [I-07]: a alça (origem da peça) fica no centro da luva H a cada quadro, a caixa pendurada na
   vertical, com o lado comprido no sentido do andar e um balanço pequeno que segue a passada.
   Caminho do ladrão: x de 0 a ~2,6 em z = 3,2. A marca ladraoAndaT31 vai de -4,5 a 1,2 (5,7 m em 1,6 s, 3,6 m/s, é
   correr; a ficha manda andar). A câmera do papel Câmera segue a marca: precisa acompanhar este caminho. */
import { THREE, lerp } from '../../../nucleo/core.js';
import { abrirTake, V, seg, L3, paraRaiz, maosNoMundo, malhasDe, folga, sobreposicao } from './t21_t36_atuacao.js';

const PROV = { FOV: [58, 58], TECLAS: [[0, [-0.3, 1.25, 6.2], [-0.3, 1.2, 3.2]], [1.0, [1.0, 1.25, 6.2], [1.0, 1.2, 3.2]], [1.767, [2.5, 1.25, 6.2], [2.5, 1.2, 3.2]]] };
const K = await abrirTake('31', 1.767, PROV);
const { S, P, scene, camera, CAM, quadro, legenda } = K;
const amb = S.ambienteSalaMaquina(scene); const pc = amb.pecas;
const lad = P.ladraoFigurino({ figurino: 'macacao' }); const u = lad.userData; scene.add(lad); const ES = u.escala;
const gd = P.guarda(); const ug = gd.userData; scene.add(gd); const ESG = ug.escala;
const caixa = S.caixaFerramentas(); scene.add(caixa);
const [lg, H] = u.luvas;
const XA = 0.0, ZL = 3.2, VL = 1.8, T_ANDA = 0.2, TA = 0.25;
const dL = (t) => { const x = t - T_ANDA; if (x <= 0) return 0; if (x < TA) return VL * x * x / (2 * TA); return VL * TA / 2 + VL * (x - TA); };
const GX0 = -1.3, GZ = 5.0, VG = 2.6;
const PASSO_L = 0.36, PASSO_G = 0.38;

function atuarLadrao(t) {
  const d = dL(t); lad.position.set(XA + d, 0, ZL); lad.rotation.y = Math.PI / 2;
  const w = seg(t, T_ANDA - 0.05, T_ANDA + 0.2);
  const pa = P.passada(d / ES / (4 * PASSO_L), { passo: PASSO_L, sobe: 0.09, quadrilX: 0.15, tornozelo: 0.121, ombroX: 0.28, ombro: 1.46, braco: 0.62, balanco: 0.75 });
  u.calcado('bota'); u.root.position.y = pa.dy * ES * w;
  u.legs(L3([0.17, 0.121, 0], pa.pe, w), L3([-0.17, 0.121, 0], pa.pd, w));
  u.tronco(0.05 * w + 0.012 * Math.sin(t * 4), 0, -0.03 * w); u.cabeca(-0.03, 0.05, 0); u.boca(0, 0.2, 0);
  /* H (+x) com a caixa: braço quase parado, um pouco afastado da perna; a outra balança com a passada */
  const sw = Math.sin(d / ES / (4 * PASSO_L) * Math.PI * 2);
  u.arms([0.44, 0.88, 0.06 + 0.03 * sw * w], L3([-0.38, 0.84, 0.06], pa.pulsoD, w), [0, 0, Math.PI], [0, 0, Math.PI]);
  lad.updateMatrixWorld(true);
  const m = H.getWorldPosition(V()); caixa.position.copy(m); caixa.rotation.set(0, 0, 0.08 * sw * w);
}
function atuarGuarda(t) {
  const d = VG * t; gd.position.set(GX0 + d, 0, GZ); gd.rotation.y = Math.PI / 2;
  const pa = P.passada(d / ESG / (4 * PASSO_G) + 0.3, { passo: PASSO_G, sobe: 0.08, quadrilX: 0.13, tornozelo: 0.1, ombroX: 0.255, ombro: 1.55, braco: 0.69, balanco: 0.9 });
  ug.root.position.y = pa.dy * ESG; ug.legs(pa.pe, pa.pd); ug.tronco(0.06, 0, 0);
  ug.arms(pa.pulsoE, pa.pulsoD); ug.cabeca(0, 0.3, 0);
}

window.contatos = (t) => { window.frame(t, true); scene.updateMatrixWorld(true); return { caixa_x_ladrao_pernas: sobreposicao(caixa, u.pernas[1]), caixa_chao: +new THREE.Box3().setFromObject(caixa).min.y.toFixed(3), guarda_x_ladrao: sobreposicao(gd, lad) }; };
window.frame = (t, semDesenho) => {
  CAM(camera, t); atuarLadrao(t); atuarGuarda(t);
  if (semDesenho) return null;
  return quadro(scene, (c) => legenda(c, t));
};
window.READY = true;

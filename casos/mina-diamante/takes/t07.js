/* Take 7 do caso mina-diamante: "Então você põe raio-X no portão," (3,0 s). Papel Atuação.
   Saída do posto (ambienteSaidaPosto). O guarda, atrás do balcão, fica com a mão esquerda (+x dele) apoiada no topo
   da coluna do balcão; respira, vira a cabeça para o pórtico quando ele cai e depois volta para o monitor.
   Sistema "queda do pórtico" [I-12]: o pórtico desce do forro (y = 5,98 em 1,0 s, escondido acima do teto) até o
   chão em 1,45 s, acelerando (y = y0 (1 - u²), a mesma lei de queda dos postes do take 13); passa pelo forro em 1,2 s.
   No pouso, poeira no pé de cada coluna (1,45 a 1,9 s).
   Monitor: a tela acende em 2,5 s com o esqueleto de quem passa no pórtico, andando da direita para a esquerda com
   a mesma regra da fila do take 8 (fila.js não existe: a regra está em FILA, abaixo, igual à do t08.js).
   Trabalhador de capacete branco: entra pela borda direita do quadro em ~2,9 s, de três-quartos de costas, andando
   ao longo do balcão para a esquerda do quadro. Ele parte da parede do fundo, à direita (W0, fora do quadro até
   andar), e chega em 3,0 s a um ponto calculado da câmera do papel Câmera (0,65 m à frente, 0,2 m à direita). Desvio da ficha ("rumo ao pórtico"): com a câmera atravessando o pórtico, o pórtico fica atrás dela no
   fim do take; andar para ele seria andar de frente para a câmera, e a ficha pede três-quartos de costas.
   Contato [I-07]: a palma do guarda encosta no tampo da coluna (palmaNoPonto, normal +y).
   Desvio da marca: balcao.userData.pontoMao fica no tampo baixo (y = 1,0), fora do alcance do guarda em pé na marca
   (ombro a 1,69 m; braço com mão ~0,65 m). A mão vai para o tampo da coluna (y = 1,345), que a referência mostra
   no quadro de 2,4 s. Câmera: t07_camera.js (papel Câmera). */
import { THREE, V, iniciarTake, seg, clamp, lerp, sm, palmaNoPonto, folgaPalma, malhasDe, olharPara, eixosCamera, respira, entrada } from './t06_t13_atuacao.js';
const PROVISORIA = { DURACAO: 3.0, FOV: [52, 50], TECLAS: [[0, [2.8, 1.65, 9.6], [-3.2, 1.6, 0.5]], [1.0, [2.6, 1.65, 9.3], [-3.2, 1.6, 0.5]], [1.7, [1.2, 1.55, 6.0], [-2.8, 1.4, 0.8]], [2.3, [-1.6, 1.35, 3.6], [-2.6, 1.3, 0.9]], [3.0, [-2.3, 1.32, 2.6], [-2.6, 1.32, 1.0]]] };
const K = await iniciarTake('07', PROVISORIA);
const { camera, quadro, CAM, W, H } = K;
const S = await import('../pecas_cenarios.js'); const N = await import('../pecas_t06_t20.js'); const P = await import('../pecas_personagens.js');

const scene = new THREE.Scene();
const M = N.ambienteSaidaPosto(scene); const mk = M.marcas, pc = M.pecas;
/* pórtico: queda */
const T_QUEDA = [1.0, 1.45], Y0 = 5.98, PO = mk.porticoQueda.ate.clone();
const yPortico = (t) => { const u = clamp((t - T_QUEDA[0]) / (T_QUEDA[1] - T_QUEDA[0])); return Y0 * (1 - u * u); };
const poeiras = [-1, 1].map((s, i) => { const p = N.poeira({ raio: 0.5, semente: 4 + i, dura: 0.45 }); const lx = s * (pc.portico.userData.vao.largura / 2 + 0.19); p.position.set(PO.x + lx, 0, PO.z); scene.add(p); return p; });
/* guarda */
const gd = P.guarda(); gd.position.copy(mk.guarda.pos); scene.add(gd); const ug = gd.userData;
const BR_GUARDA = { maoK: 1.12, braco1: 0.355, braco2: 0.335 };
scene.updateMatrixWorld(true); const bal = pc.balcao;
const TOPO_COLUNA = bal.localToWorld(V(0.56, 1.345, -0.22)); /* tampo da coluna (hc 1,32 + tampo 0,05 / 2 ... topo em 1,345) */
const coluna = malhasDe(bal);
/* trabalhador de capacete branco: entra pela borda direita em 2,9 s */
const br = P.trabalhadorBranco(); scene.add(br); const ub = br.userData;
/* ponto de chegada em 3,0 s: 0,65 m à frente da câmera do papel Câmera e 0,2 m à direita (o corpo cobre o quarto
   direito do quadro; conferido por projeção); ponto de partida W0, perto da parede do fundo à direita, fora do quadro em todo o take até ele
   andar (conferido nos quadros de teste); anda em linha reta, 1,4 m/s, e chega em 3,0 s. */
const c3 = eixosCamera(K.camEm(3.0)); const ENTRA = c3.pos.clone().addScaledVector(c3.fh, 0.65).addScaledVector(c3.d, 0.2).setY(0);
const W0 = V(1.4, 0, 2.3); const DIR_BR = ENTRA.clone().sub(W0).normalize(); const DIST_BR = ENTRA.distanceTo(W0);
const VEL_BR = 1.4, T_ANDA = 3.0 - DIST_BR / VEL_BR, CAD_BR = VEL_BR / (0.8 * (ub.escala || 0.845));
/* monitor: fila do raio-X (mesma regra do take 8: x = 1,175 - 0,875 (t - t0), passo 0,74 da largura por ciclo) */
const FILA = { v: 0.875, x0: 1.175, passo: 0.74 };

function atuarGuarda(t) {
  const r = respira(t, 0.9);
  /* olha o monitor; vira para o pórtico quando ele cai (1,15 a 1,9 s) e volta */
  const vira = seg(t, 1.1, 1.3) * (1 - seg(t, 1.9, 2.3));
  ug.legs([0.15, 0.1, 0.02], [-0.15, 0.1, -0.02]);
  ug.tronco(0.06 + r.x, 0.05 * vira + r.y, r.z - 0.02);
  const alvoOlhar = V().lerpVectors(pc.monitor.localToWorld(pc.monitor.userData.centroTela.clone()), PO.clone().setY(1.6), vira);
  const ol = olharPara(gd, alvoOlhar, 1, [0.8, 0.5]); ug.cabeca(ol[0], ol[1], 0); ug.olhar(0, -0.1);
  /* susto pequeno no pouso */
  const susto = Math.max(0, 1 - Math.abs(t - 1.5) / 0.15); ug.boca(0.25 * susto, 0, 0);
  const pe = palmaNoPonto(gd, 'E', TOPO_COLUNA, V(0, 1, 0), BR_GUARDA, 0.027); /* folga: com 0 a palma entrava 2,5 cm no tampo (medido) */
  ug.arms(pe.pulso, [-0.33, 0.9 + 0.005 * Math.sin(t * 3), 0.08], pe.palma, null); ug.mao('E', 0.25);
}
function atuarBranco(t) {
  /* parado em W0 até T_ANDA (fora do quadro); daí anda até a borda direita, onde entra em ~2,9 s */
  const d = VEL_BR * Math.max(0, t - T_ANDA); br.position.copy(W0).addScaledVector(DIR_BR, d); br.rotation.y = Math.atan2(DIR_BR.x, DIR_BR.z);
  const f = P.passada(Math.max(0, t - T_ANDA) * CAD_BR, { passo: 0.2 }); ub.legs(f.pe, f.pd); ub.arms(f.pulsoE, f.pulsoD); ub.tronco(0.05, 0, 0);
  const r = respira(t); ub.cabeca(r.x, r.y, 0);
}
function atuar(t) {
  pc.portico.position.y = yPortico(t); pc.portico.visible = true;
  poeiras.forEach(p => p.userData.t(t - T_QUEDA[1]));
  atuarGuarda(t); atuarBranco(t);
  const pessoas = t >= 2.5 ? [{ x: FILA.x0 - 0.35 - FILA.v * (t - 2.5), fase: FILA.v * (t - 2.5) / FILA.passo, capacete: true }] : [];
  pc.monitor.userData.tela({ pessoas });
}
const R = N.ROTULOS_T06_T20.t07;
window.frame = (t) => { CAM(camera, t); atuar(t); return quadro(scene, (c) => { if (t >= R.de) N.desenharRotulo(c, W, H, R.texto, entrada(t, R.de), { x: R.x, y: R.y }); K.legenda(c, t); }); };
window.medir = (ts) => ts.split(';').map(Number).map(t => { window.frame(t); return { t, palmaGuardaColuna_cm: +(folgaPalma(gd, 'E', coluna) * 100).toFixed(2), porticoY: +pc.portico.position.y.toFixed(3) }; });
window.READY = true;

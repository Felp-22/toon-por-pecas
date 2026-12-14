/* Take 32 do caso mina-diamante: "da máquina" (1,517 s). Papel Atuação. Câmera: t32_camera.js.
   Sala da máquina (ambienteSalaMaquina), base da máquina de triagem vista de fora. O ladrão de macacão, deitado de
   costas no piso com a cabeça embaixo da máquina (vão de 0,48 m) e o joelho +x dobrado para cima:
   - 0 a 1,0 s: desparafusa a tampa de baixo: as luvas ficam embaixo da borda roxa, nos lados do peito (por cima do
     peito não cabem: o peito fica a 0,39 m e o fundo da máquina a 0,48 m); a luva H (+x) encosta por baixo da borda
     da tampa e gira (desparafusando); parafusos e faíscas saltam da mão H de 0,3 a 0,9 s (faiscasParafuso, posto na
     mão a cada quadro);
   - 1,0 a 1,2 s: a tampa, solta, cai no piso ao lado dele (pela direita), e fica lá: a máquina fica aberta por baixo;
   - 1,2 s ao fim: pose marcada, deitado, joelho dobrado.
   Deitado: o personagem gira -90 graus em x (cabeça para -z, frente para cima). A altura do corpo é acertada na
   montagem para as costas ficarem no piso, e o tornozelo da perna dobrada para a sola da bota ficar no piso.
   A caixa de ferramentas fica no piso, perto das botas. */
import { THREE, lerp } from '../../../nucleo/core.js';
import { abrirTake, V, seg, lin, L3, pulsoMao, paraRaiz, maosNoMundo, menorY, malhasDe, folga } from './t21_t36_atuacao.js';
import { easeIn } from '../../../nucleo/core.js';

const PROV = { FOV: [55, 55], TECLAS: [[0, [-6.4, 0.3, 5.9], [-7.6, 0.4, 1.4]], [1.517, [-6.9, 0.3, 5.9], [-8.0, 0.4, 1.4]]] };
const K = await abrirTake('32', 1.517, PROV);
const { S, P, scene, camera, CAM, quadro, legenda } = K;
const amb = S.ambienteSalaMaquina(scene); const pc = amb.pecas;
const lad = P.ladraoFigurino({ figurino: 'macacao' }); const u = lad.userData; scene.add(lad); const ES = u.escala;
const LX = -7.4, LZ = 3.3; let LY = 0.2, PZ = -0.1; /* altura do corpo e z (root) do tornozelo dobrado: acertados abaixo */
lad.rotation.set(-Math.PI / 2, 0, 0);
const tampa = pc.tampaMaquina, T0 = tampa.position.clone();
const caixa = S.caixaFerramentas(); caixa.position.set(-8.25, -caixa.userData.base, 3.55); caixa.rotation.y = 0.4; scene.add(caixa);
const malhasTampa = malhasDe(tampa), malhasMaq = malhasDe(pc.maquina);
const FUNDO = pc.maquina.userData.vao; /* y do fundo da máquina */
/* pontos de trabalho (mundo): H embaixo da borda da tampa (lado -x dela), lg embaixo da máquina do outro lado do peito */
const MAO_E = V(T0.x - 0.47, FUNDO - 0.1, T0.z + 0.15), MAO_D = V(LX - 0.5, FUNDO - 0.1, 1.85);

function atuar(t) {
  lad.position.set(LX, LY, LZ);
  u.calcado('bota'); u.root.position.y = 0;
  u.legs([0.17, 0.66, PZ], [-0.19, 0.121, 0.02], [Math.PI / 2, 0, 0], [0, 0, 0]);
  u.tronco(0, 0, 0); u.cabeca(-0.15, 0.25 * Math.sin(t * 1.3) * 0.3 + 0.2, 0); u.olhar(0.4, 0.6); u.boca(0, -0.3, 0);
  lad.updateMatrixWorld(true);
  /* desparafusa: a mão gira e faz pequenos círculos; depois de 1,0 s descansa no mesmo lugar */
  const gira = (1 - seg(t, 0.95, 1.05));
  const cE = MAO_E.clone().add(V(0.02 * Math.sin(t * 24) * gira, 0, 0.02 * Math.cos(t * 24) * gira));
  const cD = MAO_D.clone().add(V(0, 0.01 * Math.sin(t * 9), 0));
  u.arms(pulsoMao(u, 'E', paraRaiz(lad, cE).toArray()), pulsoMao(u, 'D', paraRaiz(lad, cD).toArray()), [0.4 + 1.2 * Math.sin(t * 24) * gira * 0.3, 0, 0.5], [0.4, 0, -0.5]);
}
/* acerta a altura das costas (tronco no piso) e o tornozelo dobrado (sola no piso) */
for (let i = 0; i < 4; i++) { atuar(0); LY -= menorY(u.pecas.tor) - 0.004; atuar(0); PZ -= (menorY(u.botas[1]) - 0.003) / ES; }

window.contatos = (t) => { window.frame(t, true); const m = maosNoMundo(lad);
  return { costas_min: +menorY(u.pecas.tor).toFixed(4), bota_dobrada_min: +menorY(u.botas[1]).toFixed(4), bota_reta_min: +menorY(u.botas[0]).toFixed(4), corpo_min: +menorY(lad).toFixed(4),
    luvaH_maquina: folga([...malhasMaq, ...malhasTampa], m.E, 0.065), luvaLg_maquina: folga(malhasMaq, m.D, 0.065), tampa_min: +new THREE.Box3().setFromObject(tampa).min.y.toFixed(4) }; };

window.frame = (t, semDesenho) => {
  CAM(camera, t); atuar(t);
  const m = maosNoMundo(lad);
  pc.faiscasParafuso.position.copy(m.E).add(V(0.04, 0.03, 0)); pc.faiscasParafuso.userData.t(t - 0.3);
  /* tampa: solta em 1,0 s, cai no piso (y do centro = meia espessura) pela direita, inclinando */
  const k = easeIn(lin(t, 1.0, 1.2)), q = lin(t, 1.2, 1.3);
  tampa.position.set(T0.x + 0.18 * k, lerp(T0.y, 0.021, k) + 0.015 * Math.sin(Math.PI * q), T0.z + 0.05 * k); tampa.rotation.set(0.25 * Math.sin(Math.PI * k), 0.15 * k, -0.3 * Math.sin(Math.PI * k));
  if (semDesenho) return null;
  return quadro(scene, (c) => legenda(c, t));
};
window.READY = true;

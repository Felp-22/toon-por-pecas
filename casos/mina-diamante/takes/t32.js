/* Take 32 do caso mina-diamante: "da máquina" (1,517 s). Papel Atuação. Câmera: t32_camera.js.
   Sala da máquina (ambienteSalaMaquina), base da máquina de triagem vista de fora. O ladrão de macacão, deitado de
   costas no piso ao longo da frente da máquina (como na referência: botas à esquerda do quadro, cabeça à direita),
   joelho do lado da câmera dobrado para cima, na faixa da marca ladraoDeitadoT32 (z = 2,7):
   - 0 a 1,0 s: desparafusa a tampa de baixo: as duas luvas entram embaixo da borda roxa (por cima do peito não cabem:
     o peito fica a 0,39 m e o fundo da máquina a 0,48 m); a luva lg (lado da máquina) encosta por baixo da borda da
     tampa e gira (desparafusando); parafusos e faíscas saltam dessa mão de 0,3 a 0,9 s (faiscasParafuso, posta na mão
     a cada quadro); a luva H segura a quina de baixo da frente da máquina, além da cabeça;
   - 1,0 a 1,2 s: a tampa, solta, cai no piso (pela direita, +x) e fica lá: a máquina fica aberta por baixo;
   - 1,2 s ao fim: pose marcada, deitado, joelho dobrado.
   Deitado: rotação YXZ (-90 graus em x: frente para cima; -90 graus em y: cabeça para +x). A altura do corpo é acertada
   na montagem para as costas ficarem no piso, e o tornozelo da perna dobrada para a sola da bota ficar no piso.
   A cabeça fica 0,2 m à direita (+x) da tampa, para a mão alcançá-la. A caixa de ferramentas fica no piso, perto das botas. */
import { THREE, lerp } from '../../../nucleo/core.js';
import { abrirTake, V, seg, lin, L3, pulsoMao, paraRaiz, maosNoMundo, menorY, malhasDe, folga } from './t21_t36_atuacao.js';
import { easeIn } from '../../../nucleo/core.js';

const PROV = { FOV: [60, 60], TECLAS: [[0, [-8.6, 0.3, 6.6], [-8.6, 0.5, 2.5]], [1.517, [-9.2, 0.3, 6.6], [-9.2, 0.5, 2.5]]] };
const K = await abrirTake('32', 1.517, PROV);
const { S, P, scene, camera, CAM, quadro, legenda } = K;
const amb = S.ambienteSalaMaquina(scene); const pc = amb.pecas;
const lad = P.ladraoFigurino({ figurino: 'macacao' }); const u = lad.userData; scene.add(lad); const ES = u.escala;
const tampa = pc.tampaMaquina, T0 = tampa.position.clone();
const LZ = 2.62, LX = T0.x + 0.2 - 1.95; let LY = 0.2, PZ = -0.1, PZ2 = 0.02, HP = 0; /* altura do corpo e z (root) do tornozelo dobrado: acertados abaixo */
lad.rotation.set(-Math.PI / 2, -Math.PI / 2, 0, 'YXZ');
const caixa = S.caixaFerramentas(); caixa.position.set(LX - 0.6, -caixa.userData.base, LZ + 0.55); caixa.rotation.y = 0.4; scene.add(caixa);
const malhasTampa = malhasDe(tampa), malhasMaq = malhasDe(pc.maquina);
const FUNDO = pc.maquina.userData.vao; /* y do fundo da máquina */
/* pontos de trabalho (mundo): lg (lado -z, da máquina) embaixo da borda +z da tampa; H (lado da câmera) segura a
   quina de baixo da frente da máquina, além da cabeça (por cima do corpo não cabe) */
const MAO_D = V(T0.x + 0.1, FUNDO - 0.092, T0.z + 0.33), MAO_E = V(T0.x + 0.5, FUNDO - 0.068, 2.47);

function atuar(t) {
  lad.position.set(LX, LY, LZ);
  u.calcado('bota'); u.root.position.y = 0;
  u.legs([0.17, 0.66, PZ], [-0.19, 0.121, PZ2], [Math.PI / 2, 0, 0], [0, 0, 0]);
  u.tronco(0, 0, 0); u.cabeca(HP, 0.2 + 0.07 * Math.sin(t * 1.3), 0); u.olhar(0.4, 0.6); u.boca(0, -0.3, 0);
  lad.updateMatrixWorld(true);
  /* desparafusa: a mão gira e faz pequenos círculos; depois de 1,0 s descansa no mesmo lugar */
  const gira = (1 - seg(t, 0.95, 1.05));
  const cD = MAO_D.clone().add(V(0.02 * Math.sin(t * 24) * gira, 0, 0.02 * Math.cos(t * 24) * gira));
  const cE = MAO_E.clone().add(V(0.01 * Math.sin(t * 9), 0, 0));
  u.arms(pulsoMao(u, 'E', paraRaiz(lad, cE).toArray()), pulsoMao(u, 'D', paraRaiz(lad, cD).toArray()), [0.4, 0, 0.5], [0.4 + 0.36 * Math.sin(t * 24) * gira, 0, -0.5]);
}
/* acerta a altura das costas (tronco no piso) e o tornozelo dobrado (sola no piso) */
for (let i = 0; i < 4; i++) { atuar(0); LY -= menorY(u.pecas.tor) - 0.004; atuar(0); PZ -= (menorY(u.botas[1]) - 0.003) / ES; PZ2 -= (menorY(u.botas[0]) - 0.003) / ES; }
/* cabeça deitada: o queixo vem para o peito até a parte de trás do capacete sair do piso */
for (let i = 0; i < 30 && (atuar(0), menorY(u.head) < 0.003); i++) HP += 0.04;

window.contatos = (t) => { window.frame(t, true); scene.updateMatrixWorld(true); const m = maosNoMundo(lad);
  return { costas_min: +menorY(u.pecas.tor).toFixed(4), cabeca_min: +menorY(u.head).toFixed(4), giro_cabeca: +HP.toFixed(2), bota_dobrada_min: +menorY(u.botas[1]).toFixed(4), bota_reta_min: +menorY(u.botas[0]).toFixed(4), corpo_min: +menorY(lad).toFixed(4),
    luvaH_maquina: folga(malhasMaq, m.E, 0.065), luvaLg_tampa: folga([...malhasMaq, ...malhasTampa], m.D, 0.065), tampa_min: +new THREE.Box3().setFromObject(tampa).min.y.toFixed(4) }; };

window.frame = (t, semDesenho) => {
  CAM(camera, t); atuar(t);
  const m = maosNoMundo(lad);
  pc.faiscasParafuso.position.copy(m.D).add(V(0.04, 0.03, 0.04)); pc.faiscasParafuso.userData.t(t - 0.3);
  /* tampa: solta em 1,0 s, cai no piso (y do centro = meia espessura) pela direita, inclinando */
  const k = easeIn(lin(t, 1.0, 1.2)), q = lin(t, 1.2, 1.3);
  tampa.position.set(T0.x + 0.18 * k, lerp(T0.y, 0.021, k) + 0.015 * Math.sin(Math.PI * q), T0.z + 0.05 * k); tampa.rotation.set(0.25 * Math.sin(Math.PI * k), 0.15 * k, -0.3 * Math.sin(Math.PI * k));
  if (semDesenho) return null;
  return quadro(scene, (c) => legenda(c, t));
};
window.READY = true;

/* Take 33 do caso mina-diamante: "e abre a caixa." (1,517 s). Papel Atuação. Câmera: t33_camera.js.
   Sala da máquina (ambienteSalaMaquina). O ladrão de macacão, ajoelhado ao lado da caixa azul (lado +x dela), olhando
   para a caixa (-x):
   - 0 a 0,2 s: a luva lg (a de baixo, lado -z) mexe no cadeado da lateral da caixa e o abre: o cadeado destrava e
     fica pendurado de lado (cadeado.abrir);
   - 0,1 a 0,4 s: as duas luvas na borda da frente da tampa (+z, a borda livre; a dobradiça é atrás) levantam a tampa,
     que fica em pé atrás; o diamante dentro aparece com brilho;
   - 0,4 a 0,9 s: mãos na borda de cima da parede +x da caixa, ele olha para dentro (brilho grande de 0,4 a 0,9 s);
   - 1,0 s ao fim: enfia a mão H dentro da caixa, por cima da parede, descendo na direção do diamante (a pega fica
     para o take seguinte).
   Contatos [I-07]: as luvas vão para pontos reais lidos da caixa a cada quadro (cadeado, borda da tampa girando com a
   dobradiça, borda da parede). Ajoelhado: joelhos no piso e pés na ponta; a altura do quadril e dos tornozelos é
   acertada na montagem (menor y das pernas e das botas no piso). */
import { THREE, lerp, ease, clamp } from '../../../nucleo/core.js';
import { abrirTake, V, seg, lin, L3, pulsoMao, paraRaiz, maosNoMundo, menorY, malhasDe, folga } from './t21_t36_atuacao.js';

const ZL = 1.3;
const PROV = { FOV: [50, 48], TECLAS: [[0, [5.6, 2.3, ZL + 2.5], [4.1, 0.6, ZL]], [1.517, [5.45, 2.45, ZL + 2.3], [4.05, 0.5, ZL]]] };
const K = await abrirTake('33', 1.517, PROV);
const { A, S, P, scene, camera, CAM, quadro, legenda } = K;
const amb = S.ambienteSalaMaquina(scene); const pc = amb.pecas;
const caixa = pc.caixa, cu = caixa.userData, { w, d, h } = cu.dims; const cad = cu.cadeado;
const lad = P.ladraoFigurino({ figurino: 'macacao' }); const u = lad.userData; scene.add(lad); const ES = u.escala;
lad.position.set(caixa.position.x + w / 2 + 0.42, 0, caixa.position.z + 0.45); lad.rotation.y = -Math.PI / 2;
const dia = A.diamond(0.06); dia.position.copy(caixa.localToWorld(cu.dentro.clone())).add(V(0, 0.03, 0)); dia.rotation.set(0.2, 0.5, 0); scene.add(dia);
const brilho = A.sparkle2(0.5); scene.add(brilho);
let QUEDA = 0.55, SOBE_PE = 0.26; /* quadril desce (root, antes da escala) e altura do tornozelo acima do piso: acertados abaixo */
const L2 = u.medidas.L2;

/* borda da frente da tampa no mundo, para a abertura u (dobradiça em (0; h; -d/2 - 0,02), giro -ease(u) x 1,75 em x) */
function bordaTampa(x, ua) { const a = -ease(clamp(ua)) * 1.75, L = d + 0.04, y0 = 0.065; const p = V(x, h + y0 * Math.cos(a) - L * Math.sin(a), -d / 2 - 0.02 + y0 * Math.sin(a) + L * Math.cos(a)); caixa.updateMatrixWorld(true); return caixa.localToWorld(p); }
const ABRE = (t) => lin(t, 0.12, 0.4);

function pernas() {
  /* joelho no piso, 0,15 à frente do quadril; canela até o tornozelo na ponta do pé, atrás */
  const f = QUEDA, kz = 0.15;
  const az = kz - Math.sqrt(Math.max(0.01, L2 * L2 - (SOBE_PE - 0.11) ** 2));
  u.root.position.y = -f * ES; u.legs([0.15, f + SOBE_PE, az], [-0.15, f + SOBE_PE, az], [1.25, 0, 0], [1.25, 0, 0]);
}
function atuar(t) {
  u.calcado('bota'); pernas();
  const dentro = seg(t, 0.95, 1.5);
  u.tronco(0.28 + 0.12 * seg(t, 0.35, 0.6) + 0.15 * dentro + 0.01 * Math.sin(t * 4), -0.05, 0);
  u.cabeca(0.25 + 0.2 * seg(t, 0.35, 0.6), 0, 0); u.olhar(0, -0.5); u.boca(0.2 * seg(t, 0.4, 0.5), 0.6 * seg(t, 0.45, 0.7), 1);
  lad.updateMatrixWorld(true);
  const ua = ABRE(t);
  /* lg: cadeado (0 a 0,2) -> borda da tampa (0,2 a 0,4) -> borda da parede +x (0,4 ao fim) */
  const cadW = cad.getWorldPosition(V()).add(V(0.08, -0.06, 0));
  const parede = (z) => caixa.localToWorld(V(w / 2 - 0.015, h + 0.07, z));
  const tampaD = bordaTampa(w * 0.18, ua).add(V(0, 0.02, 0.075)), tampaE = bordaTampa(w * 0.38, ua).add(V(0, 0.02, 0.075));
  const solta = seg(t, 0.36, 0.48);
  let pD = cadW.clone().lerp(tampaD, seg(t, 0.18, 0.26)).lerp(parede(-0.12), solta);
  let pE = bordaTampa(w * 0.38, 0).add(V(0, 0.02, 0.06)).lerp(tampaE, seg(t, 0.0, 0.12)).lerp(parede(0.16), solta);
  /* mão H entra na caixa: sobe por cima da parede e desce até perto do diamante */
  const acima = caixa.localToWorld(V(w * 0.28, h + 0.16, 0.05)), fundo = caixa.localToWorld(V(w * 0.08, 0.3, 0.02));
  pE = pE.lerp(acima, seg(t, 0.98, 1.2)).lerp(fundo, seg(t, 1.2, 1.5));
  u.arms(pulsoMao(u, 'E', paraRaiz(lad, pE).toArray()), pulsoMao(u, 'D', paraRaiz(lad, pD).toArray()), [0.9, 0, 0.3], [0.9, 0, -0.3]);
  cu.abrirTampa(ua); cad.userData.abrir(lin(t, 0.04, 0.2));
}
/* acerta joelhos e pontas dos pés no piso */
for (let i = 0; i < 4; i++) { atuar(0.6); QUEDA += (menorY(u.pernas[0]) - 0.003) / ES * 0.9; atuar(0.6); SOBE_PE -= (Math.min(menorY(u.botas[0]), menorY(u.botas[1])) - 0.003) / ES; }

const malhasCaixa = malhasDe(caixa);
window.contatos = (t) => { window.frame(t, true); scene.updateMatrixWorld(true); const m = maosNoMundo(lad);
  return { joelho_min: +Math.min(menorY(u.pernas[0]), menorY(u.pernas[1])).toFixed(4), bota_min: +Math.min(menorY(u.botas[0]), menorY(u.botas[1])).toFixed(4),
    luvaH_caixa: folga(malhasCaixa, m.E, 0.065), luvaLg_caixa: folga(malhasCaixa, m.D, 0.065) }; };

window.frame = (t, semDesenho) => {
  CAM(camera, t); atuar(t);
  const b = t >= 0.35 && t < 0.95 ? Math.min(1, (t - 0.35) / 0.08) * Math.min(1, (0.95 - t) / 0.08) * (0.85 + 0.15 * Math.sin(t * 17)) : 0;
  brilho.visible = b > 0.01; if (brilho.visible) { brilho.position.copy(dia.position).add(V(0, 0.08, 0.05)); brilho.quaternion.copy(camera.quaternion); brilho.rotateZ(t * 1.5); brilho.scale.setScalar(b); }
  if (semDesenho) return null;
  return quadro(scene, (c) => legenda(c, t));
};
window.READY = true;

/* Take 45 do caso mina-diamante: "Enquanto olha a pedra," (2,15 s). Papel Atuação. Câmera: t45_camera.js.
   Sala de compra (montarSalaLadrao): o ladrão disfarçado sentado do lado de lá, lupa de joalheiro no olho +x; o guarda
   de pé atrás dele, olhando para ele (pose marcada, respirando); suporte vazio no tampo à frente do ladrão.
   Ações com objeto real [I-12]:
   - 0 a 1,7 s: examina o diamante verdadeiro (diamanteOito de 0,05 m de raio, o tamanho que quase cobre o tampo do
     suporte e cabe na luva fechada no take 46) preso na luva -x (mão direita dele, lado esquerdo do quadro), na altura do peito, girando-o devagar
     (a luva gira em volta do próprio eixo); a cabeça e os olhos seguem o diamante; a mão H fica aberta no peito.
   - 1,7 a 2,15 s: baixa o diamante para perto do colo, acima da coxa e atrás da borda do tampo (preparando a troca).
   Contatos: ponta do diamante apoiada na ponta da luva (filho da luva [I-07]); mão H encostada no paletó; coxas no
   assento e pés no chão (sentar). */
import { lerp } from '../../../nucleo/core.js';
import { pagina, V, seg, mix3, closeEm } from './t37_t52_atuacao.js';
import { montarSalaLadrao, guardaOlhando, ladraoSentado, maosLadrao, qBase, olharPara } from './t37_t52_sala.js';

const DUR = 2.15, TAM = 0.05;
let S, dia;
const NA_LUVA = [0, 0.135, 0.02]; /* centro do diamante no espaço da luva -x (ponta apoiada na ponta da luva) */
const PEITO = [-0.04, 1.12, 0.36], COLO = [-0.06, 0.82, 0.3]; /* centro da luva, espaço do ladrão sentado */

function pose(t) {
  const { lad, guarda, assento, R } = S, u = lad.userData;
  ladraoSentado(lad, assento, t, 0.1 + 0.04 * seg(t, 1.7, 2.15));
  const baixa = seg(t, 1.7, 2.15), gira = 0.9 * Math.sin(t * 1.6) * (1 - 0.6 * baixa);
  const cL = R(V(...mix3(PEITO, COLO, baixa)).add(V(0.01 * Math.sin(t * 3.1), 0.008 * Math.sin(t * 4.3), 0)));
  const f = V(Math.sin(lad.rotation.y + gira), 0, Math.cos(lad.rotation.y + gira));
  const cH = R(V(0.13, 1.03, 0.25)), fr = V(Math.sin(lad.rotation.y), 0, Math.cos(lad.rotation.y));
  maosLadrao(lad, { c: cH, q: qBase(V(0, 1, 0), fr) }, { c: cL, q: qBase(V(0, 1, 0.15).applyAxisAngle(V(0, 1, 0), lad.rotation.y), f) });
  lad.updateMatrixWorld(true); const pd = dia.getWorldPosition(V());
  const [x, y] = olharPara(lad, pd, 0.85); u.cabeca(x, y, 0.04 * Math.sin(t * 1.3)); u.olhar(0.15 * Math.sin(t * 2), -0.5);
  u.boca(0, 0.35 + 0.25 * seg(t, 1.6, 2.0), 1);
  guardaOlhando(guarda, lad.userData.head.getWorldPosition(V()), t);
}

await pagina({ take: 45, duracao: DUR,
  provisoria: { FOV: [40, 40], TECLAS: [[0, [-0.15, 1.15, 2.85], [-0.15, 1.05, -1.2]], [1.0, [-0.12, 1.14, 1.6], [-0.12, 1.06, -1.2]], [DUR, [-0.1, 1.12, 0.6], [-0.1, 1.07, -1.2]]] },
  async montar(scene) {
    S = await montarSalaLadrao(scene);
    dia = S.E.diamanteOito(TAM / S.lad.userData.escala, 'verdadeiro'); S.lad.userData.luvas[0].add(dia); dia.position.set(...NA_LUVA);
  },
  closes: { diamante: () => closeEm(dia.getWorldPosition(V()), V(0.2, 0.25, 1), 0.6, 30) },
  contatos: () => { const esticado = window.ESTICADO; window.ESTICADO = 0; return { bracoMaisEsticado: esticado }; },
  quadro(t) { pose(t); },
});

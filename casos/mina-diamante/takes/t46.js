/* Take 46 do caso mina-diamante: "troca por vidro." (1,417 s). Papel Atuação. Câmera: t46_camera.js (alta, de cima).
   Sala de compra (montarSalaLadrao), o tampo na frente do ladrão disfarçado, com o suporte (ver t37_t52_sala.js).
   Diamante verdadeiro (branco) e cópia de vidro (azul-clara, sem brilho): diamanteOito do MESMO tamanho, 0,05 m (cabe na luva fechada).
   Ações com objeto real [I-12]:
   - 0 a 0,25 s: a luva -x (mão direita dele, lado esquerdo do quadro) traz o diamante verdadeiro do colo até em cima
     do suporte e o esconde: o diamante entra na luva fechada e só a ponta fica de fora em 0,25 s (filho da luva).
   - 0,25 a 0,6 s: a mão H (+x, pegada da biblioteca) sobe de trás da borda do tampo com a cópia presa na concha virada
     para baixo (a mão por cima, a cópia pendendo dela) e a mostra por cima do suporte.
   - 0,6 a 0,82 s: assenta a cópia no suporte: a mão leva a cópia em pé até a ponta tocar o fundo da taça do suporte
     (topo do suporte + 0,8 × tamanho); em 0,82 s a cópia sai da mão e passa a ser do mundo, parada no suporte.
     Até 1,0 s as duas mãos cobrem o suporte (H por cima da cópia, a luva ao lado).
   - 1,0 a 1,417 s: tira as mãos para os lados (a luva, com o verdadeiro escondido, sai pela borda esquerda do quadro;
     a H volta para o colo) e se recosta na cadeira. A cópia fica sozinha no suporte; o verdadeiro foi com ele. */
import { THREE, lerp } from '../../../nucleo/core.js';
import { pagina, V, seg, mix3, closeEm, maoParaObjeto, pulsoDoCentro, paraUi, giroNoTronco } from './t37_t52_atuacao.js';
import { montarSalaLadrao, guardaOlhando, ladraoSentado, maosLadrao, qBase, olharPara, alcance, menorY } from './t37_t52_sala.js';

const DUR = 1.417, TAM = 0.05, T_SOLTA = 0.82;
const NA_LUVA = [0, 0.135, 0.02], ESCONDIDO = [0, -0.005, 0.0]; /* dentro da luva: a cinta (0,059) passa só 4 mm da espessura dela */ /* centro do verdadeiro no espaço da luva: na ponta / dentro (ponta de fora) */
const DIA_P = [0, 0.075, 0.005]; /* onde a pegada H segura (pecas.js, worker2) */
/* a cópia fica presa na concha da mão virada para baixo (mão por cima, cópia pendendo dela, Rz(PI)), 1 cm mais longe da
   palma que a pega padrão: ao assentar, a mão fica por cima da cópia e a parte mais baixa dela fica 1 cm acima da ponta
   da cópia, sem entrar no suporte (a mão por baixo ou de lado entrava na taça do suporte) */
const PEGA_COPIA = [0, 0.085, 0.005];
const Q_NA_MAO = new THREE.Quaternion().setFromEuler(new THREE.Euler(0, 0, Math.PI)).multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(0, Math.PI / 8, 0)));
let S, real, copia, sup, topoSup, esc;

/* caminho do centro da cópia (mundo) e da luva (espaço do ladrão sentado, depois R) */
function pose(t) {
  const { lad, guarda, assento, R } = S, u = lad.userData; const ry = lad.rotation.y;
  const incl = lerp(0.1, 0.62, seg(t, 0.0, 0.25)) * (1 - seg(t, 1.0, 1.35)) - 0.1 * seg(t, 1.05, 1.4);
  ladraoSentado(lad, assento, t, incl);
  const acima = (dy, dx = 0, dz = 0) => sup.clone().add(V(dx, dy, dz).applyAxisAngle(V(0, 1, 0), ry));
  /* luva -x: colo -> em cima do suporte (lado -x dele) -> ao lado do suporte, cobrindo -> borda esquerda */
  const colo = R(V(-0.06, 0.82, 0.3)), sobre = acima(0.17, -0.03, -0.02), lado = acima(0.1, -0.135, 0.0), fora = R(V(-0.55, 0.95, 0.35));
  let cL = t < 0.25 ? colo.clone().lerp(sobre, seg(t, 0, 0.25)) : t < 0.6 ? sobre.clone().lerp(lado, seg(t, 0.3, 0.6)) : t < 1.0 ? lado.clone() : lado.clone().lerp(fora, seg(t, 1.0, 1.32));
  const fr = V(Math.sin(ry), 0, Math.cos(ry)), dxW = V(Math.cos(ry), 0, -Math.sin(ry)); /* +x do ladrão no mundo */
  const qL = qBase(V(0, 1, 0).addScaledVector(fr, 0.6), dxW.clone()); /* dedos para a frente e para cima, palma para o meio */
  /* verdadeiro: da ponta da luva para dentro dela (0,1 a 0,25 s) */
  real.position.set(...mix3(NA_LUVA, ESCONDIDO, seg(t, 0.1, 0.25)));
  /* H com a cópia: abaixo da borda (colo) -> por cima do suporte -> assentada; depois da solta, cobre e sai */
  const colo2 = R(V(0.12, 0.8, 0.28)), mostra = acima(0.17, 0.02, 0.03), assent = acima(topoSup + 0.8 * TAM, 0, 0), cobre = acima(topoSup + 0.8 * TAM + 0.005, 0, 0);
  const qCopia = new THREE.Quaternion().setFromEuler(new THREE.Euler(0, ry + Math.PI / 8, 0));
  if (t < T_SOLTA) {
    if (copia.parent !== u.H) { u.H.add(copia); copia.position.set(...PEGA_COPIA); copia.quaternion.copy(Q_NA_MAO); copia.scale.setScalar(1); }
    const p = t < 0.6 ? colo2.clone().lerp(mostra, seg(t, 0.15, 0.5)) : mostra.clone().lerp(assent, seg(t, 0.6, T_SOLTA));
    const Mc = new THREE.Matrix4().compose(p, qCopia, V(esc, esc, esc)); const mH = maoParaObjeto(lad, u.H, copia, Mc);
    const wH = pulsoDoCentro(mH.centro, 1); alcance(wH, 1);
    const wL = pulsoDoCentro(paraUi(lad, cL), -1); alcance(wL, -1);
    u.arms(wH, wL, mH.giro, giroNoTronco(lad, qL));
  } else {
    if (copia.parent === u.H) { S.scene.attach(copia); copia.position.copy(assent); copia.quaternion.copy(qCopia); } /* sai da mão: parada no suporte */
    /* H: fica por cima da cópia até 1,0 s (concha sobre ela), depois volta para o colo */
    const hCobre = maoParaObjeto(lad, u.H, fantasma, new THREE.Matrix4().compose(cobre, qCopia, V(esc, esc, esc)));
    /* sai para cima primeiro (7 cm, 1,0 a 1,12 s) e só depois vai para o colo: não passa por dentro do suporte */
    const k = seg(t, 1.08, 1.35), alto = hCobre.centro.clone().add(paraUi(lad, cobre.clone().add(V(0, 0.07, 0))).sub(paraUi(lad, cobre)));
    const cH = hCobre.centro.clone().lerp(alto, seg(t, 1.0, 1.12)).lerp(paraUi(lad, colo2), k);
    const wH = pulsoDoCentro(cH, 1), wL = pulsoDoCentro(paraUi(lad, cL), -1); alcance(wH, 1); alcance(wL, -1);
    u.arms(wH, wL, mix3(hCobre.giro, [0, 0, Math.PI], k), giroNoTronco(lad, qL));
  }
  lad.updateMatrixWorld(true);
  const [x, y] = olharPara(lad, sup, 0.8); u.cabeca(x * (1 - 0.6 * seg(t, 1.05, 1.4)), y, 0); u.olhar(0, -0.6); u.boca(0, 0.5, 1);
  guardaOlhando(guarda, u.head.getWorldPosition(V()), t);
}
let fantasma; /* objeto vazio na mesma pega da cópia: dá a pose da mão por cima da cópia depois da solta */

await pagina({ take: 46, duracao: DUR,
  provisoria: { FOV: [40, 40], TECLAS: [[0, [0.07, 1.75, 0.15], [0.07, 0.8, -0.62]], [DUR, [0.07, 1.75, 0.14], [0.07, 0.8, -0.63]]] },
  async montar(scene) {
    S = await montarSalaLadrao(scene); S.scene = scene; const u = S.lad.userData; esc = u.escala;
    sup = S.amb.pecas.suporteLadrao.position.clone(); topoSup = S.amb.pecas.suporteLadrao.userData.topo;
    real = S.E.diamanteOito(TAM / esc, 'verdadeiro'); u.luvas[0].add(real); real.position.set(...NA_LUVA);
    copia = S.E.diamanteOito(TAM / esc, 'copia');
    fantasma = new THREE.Group(); u.H.add(fantasma); fantasma.position.set(...PEGA_COPIA); fantasma.quaternion.copy(Q_NA_MAO);
  },
  closes: { troca: () => closeEm(sup.clone().add(V(0, 0.08, 0)), V(0.15, 0.75, 1), 0.75, 30), lado: () => closeEm(sup.clone().add(V(0, 0.06, 0)), V(1, 0.2, 0.15), 0.5, 30) },
  contatos: (t) => { const esticado = window.ESTICADO; window.ESTICADO = 0; const pc = copia.getWorldPosition(V());
    return { maoHAcimaDaBordaDoSuporte: copia.parent === S.lad.userData.H ? null : +(menorY(S.lad.userData.H) - (sup.y + 0.062 * 1)).toFixed(4), bracoMaisEsticado: esticado, pontaCopiaAcimaDoFundoDaTaca: +(pc.y - 0.8 * TAM - (sup.y + topoSup)).toFixed(4), copiaNaMao: copia.parent === S.lad.userData.H,
      verdadeiroDoCentroDaLuva: +real.getWorldPosition(V()).distanceTo(S.lad.userData.luvas[0].getWorldPosition(V())).toFixed(4) }; },
  quadro(t) { pose(t); },
});

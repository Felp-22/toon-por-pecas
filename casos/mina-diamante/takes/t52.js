/* Take 52 do caso mina-diamante: "E agora ninguém rouba sua mina." (3,6 s). Papel Atuação. Câmera: t52_camera.js.
   Cava por dentro e vista de cima, céu azul de novo (ambienteCava com ceu = PALETA.sky). Sem marca de Elementos para
   este take: o ladrão está sentado na beira do degrau 0 (a borda de cima, y = 0), do lado +z, de frente para o
   centro (-z), onde o papel Câmera o pôs: quadril no chão a 0,35 m da quina (0; 0; 37,06), pernas para baixo com as solas apoiadas na
   parede inclinada do degrau (a parede desce para dentro: raio quina - 0,73 × profundidade; as solas ficam nela a
   0,45 m de profundidade).
   Ações com objeto real [I-12]:
   - 0 a 0,9 s: balança a bandeira branca de um lado para o outro (dois balanços, até 0,35 rad para cada lado). O pé do
     pau fica apoiado no chão do degrau, entre as coxas, a 2 cm da quina, e o pau gira em volta desse ponto; o pau é
     filho da mão +x (pegada da biblioteca [I-07]) e a mão -x segura o pau 0,2 m abaixo; o pano acompanha atrasado.
   - 0,9 a 1,4 s: fica sentado com a bandeira em pé (pose marcada da ficha), respirando.
   - Sistema "caminhões da cava" (t37_t52_cava.js): todo caminhão anda no próprio degrau a 6 m/s, o take inteiro.
   - 2,0 a 3,6 s: a escavadeira cava no fundo, num ciclo de 1,6 s (desce a lança, fecha a caçamba, gira e sobe). */
import { THREE } from '../../../nucleo/core.js';
import { pagina, V, closeEm, menorYde, respira, seg, maoParaObjeto, pulsoDoCentro, uiDe, paraUi } from './t37_t52_atuacao.js';
import { caminhoesNaCava } from './t37_t52_cava.js';

const DUR = 3.6, QUADRIL = 0.35, BASE_PAU = 0.02, FUNDO_SOLA = 0.45, INCL = 0.08;
let lad, band, esc, quina, y1, cav, esc0, inclinacaoParede;
const PEGA_H = 0.6, PEGA_L = 0.4; /* altura (m, no mundo) das mãos no pau, a partir do pé do pau */

const balanco = (t) => 0.35 * Math.sin(2 * Math.PI * t / 0.45) * (1 - seg(t, 0.78, 0.92));
/* matriz de mundo do pau no instante t: pé no chão, girando em volta do pé (balanço de lado e leve inclinação para a frente) */
function matrizPau(t) {
  const q = new THREE.Quaternion().setFromEuler(new THREE.Euler(-INCL, 0, balanco(t), 'XYZ'));
  return new THREE.Matrix4().compose(V(0, y1, quina - BASE_PAU), q, V(esc, esc, esc));
}
function pose(t) {
  const u = lad.userData, M = u.medidas; u.calcado('bota');
  /* sentado: quadril no chão */
  const ry = -(M.QY - M.PR) * esc + 0.014; u.root.position.y = ry;
  /* solas na parede: tornozelo 0,1 para fora da parede e 0,08 acima da sola, na profundidade FUNDO_SOLA */
  const zParede = quina - inclinacaoParede * FUNDO_SOLA;
  const pe = paraRootLocal(V(0.16, y1 - FUNDO_SOLA + 0.08, zParede - 0.125)), pd = paraRootLocal(V(-0.16, y1 - FUNDO_SOLA + 0.08, zParede - 0.125));
  pe.x = 0.16; pd.x = -0.16; u.legs(pe.toArray(), pd.toArray(), [0.55, 0, 0], [0.55, 0, 0]);
  u.tronco(0.12 + respira(t), 0, 0.02 * Math.sin(t * 1.4));
  /* bandeira: o pau (filho da mão +x) tem a pose do mundo; a mão +x vai onde o pau manda */
  const Mp = matrizPau(t); const mH = maoParaObjeto(lad, u.H, band, Mp);
  const wH = pulsoDoCentro(mH.centro, 1);
  /* mão -x no pau, PEGA_L acima do pé */
  const cL = paraUi(lad, V(0, PEGA_L, 0).applyMatrix4(semEscala(Mp)));
  const dirUi = V(0, 1, 0).applyQuaternion(new THREE.Quaternion().setFromRotationMatrix(Mp)).applyQuaternion(uiDe(lad).getWorldQuaternion(new THREE.Quaternion()).invert());
  const qL = new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), dirUi.normalize()); const eL = new THREE.Euler().setFromQuaternion(qL);
  u.arms(wH, pulsoDoCentro(cL, -1), mH.giro, [eL.x, eL.y, eL.z]);
  /* a mão H ficou onde o pau manda; o pano balança atrasado */
  band.userData.pano.rotation.y = -1.2 * balanco(t - 0.08) + 0.15 * Math.sin(t * 6);
  u.cabeca(0.1 + respira(t, 0.4), 0.05 * Math.sin(t * 1.1), 0); u.olhar(0, -0.2); u.boca(0, -0.4, 0);
}
/* folga das botas contra a parede inclinada do degrau (m): menor (zParede(prof) - z) dos vértices abaixo do piso; < 0 = dentro */
function folgaParede(b) { b.updateMatrixWorld(true); let m = Infinity; const v = V(); b.traverseVisible(o => { if (!o.isMesh || o.name === 'outline') return; const p = o.geometry.attributes.position;
  for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i).applyMatrix4(o.matrixWorld); const d = y1 - v.y; if (d <= 0) continue; m = Math.min(m, quina - inclinacaoParede * d - v.z); } }); return +m.toFixed(4); }
const semEscala = (Mp) => { const p = V(), q = new THREE.Quaternion(), s = V(); Mp.decompose(p, q, s); return new THREE.Matrix4().compose(p, q, V(1, 1, 1)); };
const paraRootLocal = (p) => { lad.updateMatrixWorld(true); return lad.userData.root.worldToLocal(p.clone()); };

await pagina({ take: 52, duracao: DUR,
  provisoria: { FOV: [42, 42], TECLAS: [[0, [0.9, -1.6, 32.7], [-0.4, -2.2, 29]], [0.6, [3, 4, 38], [0, -3, 28]], [1.8, [4, 50, 30], [0, -10, 2]], [DUR, [0, 120, 12], [0, 0, 0]]] },
  async montar(scene) {
    const E = await import('../pecas_t37_t52.js'); const P = await import('../pecas_personagens.js'); const A = await import('../pecas.js');
    const amb = E.ambienteCava(scene, { ceu: A.C.sky }); const cu = amb.pecas.cava.userData, d0 = cu.degrau(0), fw = cu.largura;
    quina = d0.r - fw * 0.6 / 2; y1 = d0.y; inclinacaoParede = (fw - fw * 0.6) / 3.0; /* parede: do raio quina (no piso) até r(2) = quina - fw*(1-0,6), em 3 m */
    lad = P.ladraoFigurino(); lad.position.set(0, y1, quina + QUADRIL); lad.rotation.y = Math.PI; scene.add(lad); esc = lad.userData.escala;
    band = E.bandeiraBranca(); /* pau ao longo de +y da mão H, passando pelo meio da concha da mão */
    lad.userData.H.add(band); band.position.set(0, -PEGA_H / esc, 0.02); band.rotation.set(0, Math.PI, 0); /* pano para o lado +x do mundo (esquerda do quadro de trás) */
    cav = caminhoesNaCava(amb); esc0 = amb.pecas.escavadeira;
  },
  closes: { pau: () => closeEm(V(0, y1 + 0.1, quina - BASE_PAU), V(1, 0.45, 0.4), 0.9, 30), pes: () => closeEm(V(0, y1 - FUNDO_SOLA, quina - inclinacaoParede * FUNDO_SOLA), V(1, 0.1, -0.2), 1.3, 34) },
  contatos: () => ({ peDoPauAcimaDoChao: +(band.localToWorld(V(0, 0, 0)).y - y1).toFixed(4), botasNaParede: lad.userData.botas.map(b => folgaParede(b)), quadril: +(lad.userData.root.localToWorld(V(0.12, lad.userData.medidas.QY, 0)).y - lad.userData.medidas.PR * esc - y1).toFixed(4) }),
  quadro(t) {
    pose(t); cav.forEach(c => c.no(t));
    const k = Math.max(0, t - 2.0) / 1.6 * Math.PI * 2, w = seg(t, 2.0, 2.3);
    esc0.userData.pose({ giro: w * 0.45 * Math.sin(k * 0.5), lanca: w * 0.25 * Math.sin(k), braco: w * -0.35 * Math.sin(k + 0.6), cacamba: w * 0.6 * Math.max(0, Math.sin(k + 1.2)) });
  },
});

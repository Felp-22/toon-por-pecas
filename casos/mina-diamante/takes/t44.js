/* Take 44 do caso mina-diamante: "Vira comprador." (1,167 s). Papel Atuação. Câmera: t44_camera.js (papel Câmera).
   Corredor de entrada (ambienteCorredor): o ladrão disfarçado de comprador (ladraoFigurino terno: chapéu-coco, terno,
   gravata, luvas e sapatos pretos; sem a lupa, que entra no take 45).
   Ações com objeto real [I-12]:
   - 0 a 0,7 s: sai do vão da porta (marca ladraoNaPorta) e anda pelo piso de tábuas até perto da câmera (marca
     ladraoParado), freando; passada com o pé de apoio parado no piso (passo ligado à distância, sem escorregar). A
     porta fica aberta para o lado de cá até encostar na parede (abrir(1)), para a folha não ficar no caminho dele.
   - 0,7 a 1,167 s: para, junta as mãos na frente do peito (a mão H e a luva se encostam) e esfrega uma na outra,
     sorrindo de canto. */
import { lerp } from '../../../nucleo/core.js';
import { pagina, V, closeEm, solas, respira, seg, curvaMonotona, mix3, pulsoDoCentro, paraUi, giroNoTronco } from './t37_t52_atuacao.js';
import { maosLadrao, qBase } from './t37_t52_sala.js';

const DUR = 1.167, A_PASSO = 0.34;
let lad, P, ini, fim, D, rumo0, esc;
const MAO = [0, 0, Math.PI];

function pose(t) {
  const u = lad.userData; const S = curvaMonotona([[0, 0], [0.3, 0.6 * D], [0.6, 0.96 * D], [0.72, D], [DUR, D]]);
  const s = S(t); lad.position.copy(ini).lerp(fim, s / D); lad.rotation.y = lerp(rumo0, 0, seg(t, 0.45, 0.8));
  const anda = 1 - seg(t, 0.6, 0.78);
  const ps = P.passada(0.15 + s / esc / (4 * A_PASSO), { passo: A_PASSO, sobe: 0.09, quadrilX: 0.13, tornozelo: 0.121, balanco: 1.0 });
  const pe = mix3([0.15, 0.121, 0.0], ps.pe, anda), pd = mix3([-0.15, 0.121, 0.0], ps.pd, anda);
  u.root.position.y = ps.dy * esc * anda; u.legs(pe, pd);
  u.tronco(0.06 * anda + respira(t), 0.08 * Math.sin(s * 2.6) * anda, 0);
  const junta = seg(t, 0.68, 0.85);
  if (junta <= 0) u.arms(ps.pulsoE, ps.pulsoD, MAO, MAO);
  else {
    /* mãos juntas no peito, esfregando (H sobe enquanto a luva desce, 5 vezes por segundo) */
    lad.updateMatrixWorld(true); const R = (v) => v.clone().applyAxisAngle(V(0, 1, 0), lad.rotation.y).add(lad.position);
    const esf = 0.022 * Math.sin((t - 0.85) * 2 * Math.PI * 5) * seg(t, 0.82, 0.9);
    const cH = R(V(0.072, 1.3 + esf, 0.28)), cL = R(V(-0.072, 1.3 - esf, 0.28));
    const dx = V(1, 0, 0).applyAxisAngle(V(0, 1, 0), lad.rotation.y), up = V(0, 1, 0.35).applyAxisAngle(V(0, 1, 0), lad.rotation.y);
    const qH = qBase(up, dx.clone().negate()), qL = qBase(up, dx);
    if (junta >= 1) maosLadrao(lad, { c: cH, q: qH }, { c: cL, q: qL });
    else { /* emenda: do balanço dos braços para as mãos juntas */
      const wH = pulsoDoCentro(paraUi(lad, cH), 1), wL = pulsoDoCentro(paraUi(lad, cL), -1);
      u.arms(mix3(ps.pulsoE, wH, junta), mix3(ps.pulsoD, wL, junta), mix3(MAO, giroNoTronco(lad, qH), junta), mix3(MAO, giroNoTronco(lad, qL), junta)); }
  }
  const sorri = seg(t, 0.6, 0.85);
  u.cabeca(0.04 * Math.sin(t * 3) * anda - 0.04 * sorri, 0, 0.05 * sorri); u.olhar(0, 0); u.boca(0, 0.4 + 0.6 * sorri, sorri > 0.5 ? 1 : 0);
}

await pagina({ take: 44, duracao: DUR,
  provisoria: { FOV: [40, 40], TECLAS: [[0, [-0.1, 1.35, 4.2], [0.2, 1.25, -3]], [0.6, [-0.12, 1.35, 4.15], [0.0, 1.25, -3]], [DUR, [-0.12, 1.35, 4.1], [-0.1, 1.25, -3]]] },
  async montar(scene) {
    const E = await import('../pecas_t37_t52.js'); P = await import('../pecas_personagens.js');
    const amb = E.ambienteCorredor(scene); amb.pecas.porta.userData.abrir(1);
    ini = amb.marcas.ladraoNaPorta.pos.clone(); fim = amb.marcas.ladraoParado.pos.clone(); D = ini.distanceTo(fim); rumo0 = Math.atan2(fim.x - ini.x, fim.z - ini.z);
    lad = P.ladraoFigurino({ figurino: 'terno' }); scene.add(lad); esc = lad.userData.escala;
  },
  closes: { maos: () => { const [lg, H] = lad.userData.luvas; const c = lg.getWorldPosition(V()).lerp(H.getWorldPosition(V()), 0.5); return closeEm(c, V(0.3, 0.2, 1), 0.8, 30); } },
  contatos: () => { const [lg, H] = lad.userData.luvas; return { entreMaos: +lg.getWorldPosition(V()).distanceTo(H.getWorldPosition(V())).toFixed(4), solas: solas(lad) }; },
  quadro(t) { pose(t); },
});

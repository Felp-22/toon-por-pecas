/* Take 39 do caso mina-diamante: "fica triste." (1,267 s). Papel Atuação. Câmera: t39_camera.js (papel Câmera).
   Cava por dentro, céu laranja (ambienteCava). O ladrão está sentado no chão do degrau 1, no mesmo lugar e na mesma
   pose do começo do take 40 (marca ladraoDegrau40, virado para -x: rotation.y = -PI/2, como o papel Câmera assumiu), tronco pouco
   caído e cabeça baixa (o rosto fica para a câmera do close), boca triste, olhos para baixo mexendo pouco (pose marcada da ficha), respirando.
   Ação [I-12]: a nuvem de chuva desce de fora do quadro (0,1 a 0,3 s) e para 0,6 m acima do centro da cabeça dele (a 0,35 m do topo do capacete), de frente
   para o mesmo lado que ele.
   Sistema "chuva" (uma regra): cada gota (bastão de 4,5 cm) nasce na base da nuvem num instante próprio (60 gotas de 0,1 a
   1,267 s) e cai em linha reta a 2,2 m/s; some onde a linha dela encontra o ladrão (capacete, ombros, joelhos) ou o chão do degrau,
   calculado uma vez contra a malha dele: nenhuma gota atravessa nada. */
import { THREE, clamp, easeOut, setSeed, rnd } from '../../../nucleo/core.js';
import { pagina, V, closeEm, poseSentadoChao, respira } from './t37_t52_atuacao.js';

const DUR = 1.267, RY = -Math.PI / 2, VG = 2.2, NG = 60, ESC_NUVEM = 0.27, ACIMA = 0.6, GOTA = 0.045;
let lad, nuvem, gotas = [], piso, cab0;

function pose(t) { const u = lad.userData; poseSentadoChao(lad, t, { caido: 0.25 });
  u.cabeca(0.2 + respira(t, 0.5), 0.02 * Math.sin(t * 2), 0); u.olhar(0.12 * Math.sin(t * 2.4), -0.65); u.boca(0, -0.85, 0); }
/* nuvem: centro no instante t (desce até ACIMA da cabeça) */
const centroNuvem = (t) => cab0.clone().add(V(0, ACIMA + 1.2 * (1 - easeOut(clamp((t - 0.1) / 0.2))), 0));

await pagina({ take: 39, duracao: DUR,
  provisoria: { FOV: [40, 39], TECLAS: [[0, [-3.15, -1.95, 32.1], [-1.5, -2.15, 32.88]], [DUR, [-2.95, -1.98, 32.2], [-1.5, -2.2, 32.88]]] },
  async montar(scene) {
    const E = await import('../pecas_t37_t52.js'); const P = await import('../pecas_personagens.js');
    const amb = E.ambienteCava(scene); const m = amb.marcas.ladraoDegrau40; piso = m.pos.y;
    lad = P.ladraoFigurino(); lad.position.copy(m.pos); lad.rotation.y = RY; scene.add(lad);
    pose(0.6); lad.updateMatrixWorld(true); cab0 = lad.userData.head.getWorldPosition(V());
    nuvem = E.nuvemChuva(); nuvem.scale.setScalar(ESC_NUVEM); nuvem.rotation.y = RY; scene.add(nuvem);
    /* gotas: coluna (x, z no espaço da nuvem), instante de nascer e altura onde param */
    const malhas = []; lad.traverse(o => { if (o.isMesh && o.name !== 'outline' && o.visible) malhas.push(o); });
    const rc = new THREE.Raycaster(); setSeed(39); const base = nuvem.userData.baseY * ESC_NUVEM, larg = nuvem.userData.largura * ESC_NUVEM;
    for (let i = 0; i < NG; i++) {
      const lx = (rnd() - 0.5) * larg * 0.85, lz = (rnd() - 0.5) * 0.3, tb = 0.1 + (i + rnd() * 0.8) * (DUR - 0.1) / NG;
      const g = E.gotaChuva(GOTA); scene.add(g);
      const off = V(lx, 0, lz).applyAxisAngle(V(0, 1, 0), RY);
      const topo = centroNuvem(0.6).add(off).setY(cab0.y + ACIMA + base); rc.set(topo, V(0, -1, 0)); rc.far = 20;
      const h = rc.intersectObjects(malhas, false)[0]; const para = h ? h.point.y + 0.015 : piso;
      gotas.push({ g, off, tb, base, para });
    }
  },
  closes: { gotas: () => closeEm(cab0.clone().add(V(0, 0.25, 0)), V(-1, 0.15, 0.8), 1.4, 30) },
  quadro(t) {
    pose(t);
    const c = centroNuvem(t); nuvem.position.copy(c);
    for (const d of gotas) { const nasce = centroNuvem(d.tb).y + d.base; const y = nasce - VG * (t - d.tb) - GOTA; /* base da gota */
      d.g.visible = t >= d.tb && y > d.para; d.g.position.set(c.x + d.off.x, y, c.z + d.off.z); }
  },
});

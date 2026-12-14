/* Take 41 do caso mina-diamante: "tenta mais uma." (1,317 s). Papel Atuação. Câmera: t41_camera.js (papel Câmera).
   Cava por dentro, céu laranja (ambienteCava), degrau 1 (y = -3), lado +z, perto da beira de dentro, de frente para a
   cava e para as instalações do outro lado (-z). Sem marca de Elementos para este take: o lugar é o que o papel
   Câmera assumiu, de (0; -3; 32,3) a (0; -3; 31,7).
   Ações com objeto real [I-12]:
   - 0 a 0,3 s: dá os últimos passos no chão do degrau, se afastando da câmera (para -z, 0,6 m), freando até parar
     (passada com o pé de apoio parado no chão), a 0,47 m da quina do degrau.
   - 0,3 a 0,5 s: gira no lugar até ficar de frente para +z (para a câmera), com dois passinhos, e ergue a cabeça.
   - 0,5 a 1,317 s: a lâmpada de ideia (pecas_t21_t36) acende 0,95 m acima do centro da cabeça (uns 20 cm acima do topo do capacete) e cresce, sempre de frente
     para a câmera.
   - 0,55 a 1,317 s: ergue a mão +x (luva com o indicador em pé, userData.indicador) até a altura do ombro e sorri. */
import { lerp } from '../../../nucleo/core.js';
import { pagina, V, closeEm, solas, respira, seg, curvaMonotona, mix3 } from './t37_t52_atuacao.js';

const DUR = 1.317, A_PASSO = 0.14;
const Z0 = 32.3, Z1 = 31.7, S_ANDA = curvaMonotona([[0, 0], [0.3, Z0 - Z1], [DUR, Z0 - Z1]]); /* metros andados (freando) */
let lad, P, lamp, y1, esc;
const MAO = [0, 0, Math.PI];

function pose(t) {
  const u = lad.userData; u.root.position.y = 0;
  const s = S_ANDA(t); lad.position.set(0, y1, Z0 - s);
  if (t < 0.3) { lad.rotation.y = Math.PI; const ps = P.passada(0.5 + s / esc / (4 * A_PASSO), { passo: A_PASSO * (1 - seg(t, 0.1, 0.3)), sobe: 0.06, quadrilX: 0.16, tornozelo: 0.121, balanco: 0.6 });
    u.legs(ps.pe, ps.pd); u.root.position.y = ps.dy * esc; u.arms(ps.pulsoE, ps.pulsoD, MAO, MAO); }
  else { const k = seg(t, 0.3, 0.5); lad.rotation.y = lerp(Math.PI, 0, k);
    const ps = P.passada(2 * k, { passo: 0.04, sobe: 0.05, quadrilX: 0.16, tornozelo: 0.121 }); u.legs(k < 1 ? ps.pe : [0.16, 0.121, 0], k < 1 ? ps.pd : [-0.16, 0.121, 0]);
    /* mão +x sobe com o indicador em pé até a altura do ombro; a outra fica ao lado do corpo */
    const m = seg(t, 0.55, 0.8); u.indicador('E', t >= 0.55);
    u.arms(mix3([0.38, 0.86, 0.12], [0.45, 1.5, 0.26], m), [-0.38, 0.86 + respira(t) * 0.5, 0.1], mix3(MAO, [0.1, 0, 0.15], m), MAO); }
  const ergue = seg(t, 0.3, 0.5), sorri = seg(t, 0.55, 0.75);
  u.tronco(0.08 * (1 - ergue) + respira(t), 0, 0.03 * sorri);
  u.cabeca(lerp(0.28, -0.06, ergue) + respira(t, 0.4), 0, 0.06 * sorri); u.olhar(0.25 * sorri, lerp(-0.5, 0.15, ergue));
  if (sorri > 0.05) u.boca(0, sorri, 0); else u.boca(0, -0.6 * (1 - ergue), 0);
}

await pagina({ take: 41, duracao: DUR,
  provisoria: { FOV: [42, 41], TECLAS: [[0, [-32.9, -1.6, 4.6], [-32.9, -1.9, -8]], [0.5, [-32.9, -1.6, 4.4], [-32.9, -1.85, -8]], [DUR, [-32.9, -1.65, 3.6], [-32.9, -1.75, -8]]] },
  async montar(scene) {
    const E = await import('../pecas_t37_t52.js'); P = await import('../pecas_personagens.js'); const C21 = await import('../pecas_t21_t36.js');
    const amb = E.ambienteCava(scene); y1 = amb.pecas.cava.userData.degrau(1).y;
    lad = P.ladraoFigurino(); scene.add(lad); esc = lad.userData.escala;
    lamp = C21.lampadaIdeia(); lamp.userData.billboard = true; scene.add(lamp);
  },
  closes: { mao: () => closeEm(lad.userData.head.getWorldPosition(V()).add(V(0, 0.1, 0)), V(0.3, 0.1, 1), 1.6, 34) },
  contatos: () => ({ chao: y1, solas: solas(lad) }),
  quadro(t) {
    pose(t); lad.updateMatrixWorld(true);
    const h = lad.userData.head.getWorldPosition(V()); lamp.position.copy(h).add(V(0, 0.95, 0)); lamp.userData.acender(seg(t, 0.5, 1.15));
  },
});

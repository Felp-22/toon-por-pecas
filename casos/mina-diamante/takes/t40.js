/* Take 40 do caso mina-diamante: "Antes de desistir," (1,383 s). Papel Atuação. Câmera: t40_camera.js (papel Câmera).
   Cava por dentro, céu laranja (ambienteCava), degrau 1 (marca ladraoDegrau40); parede da cava à esquerda dele.
   Ações com objeto real [I-12]:
   - 0 a 0,3 s: levanta do chão do degrau. Começa sentado (mesma pose do take 39, virado para -x, de costas para a câmera); os pés
     ficam parados no chão enquanto o corpo sobe e passa por cima deles (o quadril avança 0,5 m e sobe até ficar de pé),
     tronco inclinado para a frente no meio do movimento, braços à frente para equilibrar.
   - 0,25 a 0,45 s: gira no lugar 1 rad para a direita dele (de costas para a câmera e depois para a direita do
     quadro), com dois passinhos curtos.
   - 0,45 a 1,383 s: anda devagar pela rampa do degrau, cabeça baixa e braços soltos, em linha reta nesse rumo (para -x
     e -z, aparecendo de perfil e indo para a direita do quadro, como na ficha), acelerando até 1,2 m/s: anda cerca de 1 m (o que o papel Câmera
     assumiu) e fica a 0,9 m da quina do degrau; as pernas usam a passada com o pé de apoio parado no chão (passo
     ligado à distância andada, sem escorregar). */
import { THREE, lerp } from '../../../nucleo/core.js';
import { pagina, V, closeEm, menorYde, solas, poseSentadoChao, joelhosParaCima, respira, seg, curvaMonotona, mix3 } from './t37_t52_atuacao.js';

const DUR = 1.383, RY0 = -Math.PI / 2, RY_ANDA = -Math.PI / 2 - 1.0, A_PASSO = 0.16, VEL = 1.2;
const S_ANDA = curvaMonotona([[0.45, 0], [0.7, 0.13], [DUR, 0.13 + (DUR - 0.7) * VEL]]);
let lad, P, base, fr, esc, J;
const MAO = [0, 0, Math.PI];

function pose(t) {
  const u = lad.userData;
  if (t < 0.3) {
    /* levantar: pés parados no mundo; o corpo avança sobre eles e sobe */
    const k = seg(t, 0, 0.3); const sent = poseSentadoChao(lad, t, { caido: 0.25 * (1 - k) });
    const ry = lerp(J.rootY, 0, k); u.root.position.y = ry; const d = J.pe[2] * esc * k; /* avanço do quadril */
    lad.position.copy(base).addScaledVector(fr, d); lad.rotation.y = RY0;
    const zl = J.pe[2] - d / esc, yl = 0.121 - ry / esc; const pe = [lerp(J.pe[0], 0.17, k), yl, zl], pd = [lerp(J.pd[0], -0.17, k), yl, zl]; /* pés parados no chão: y do tornozelo acompanha a subida do corpo */
    u.legs(pe, pd, [-0.05 * (1 - k), 0, 0], [-0.05 * (1 - k), 0, 0]);
    u.tronco(lerp(0.17, 0, k) + 0.45 * Math.sin(Math.PI * k), 0, 0);
    u.arms(mix3(u.paraTronco(sent.joelhos[0]).map((v, i) => v + [0, 0.12, 0.15][i]), [0.4, 0.95, 0.35], k), mix3(u.paraTronco(sent.joelhos[1]).map((v, i) => v + [0, 0.12, 0.15][i]), [-0.4, 0.95, 0.35], k), [0.6, 0, Math.PI], [0.6, 0, Math.PI]);
    u.cabeca(lerp(0.2, 0.15, k), 0, 0); u.olhar(0, -0.5); u.boca(0, -0.7, 0); return;
  }
  const pe0 = base.clone().addScaledVector(fr, J.pe[2] * esc); /* onde ficou de pé */
  if (t < 0.45) {
    const k = seg(t, 0.25, 0.45); lad.position.copy(pe0); lad.rotation.y = lerp(RY0, RY_ANDA, k); u.root.position.y = 0;
    const ps = P.passada(2 * seg(t, 0.3, 0.45), { passo: 0.04, sobe: 0.05, quadrilX: 0.17, tornozelo: 0.121 });
    u.legs(t < 0.3 ? [0.17, 0.121, 0] : ps.pe, t < 0.3 ? [-0.17, 0.121, 0] : ps.pd);
    u.tronco(0.08 + respira(t), 0, 0); u.arms([0.38, 0.86, 0.12], [-0.38, 0.86, 0.12], MAO, MAO);
  } else {
    /* andar em linha reta no rumo da rampa (RY_ANDA), sobre o chão do degrau */
    const s = S_ANDA(t); lad.position.copy(pe0).add(V(Math.sin(RY_ANDA), 0, Math.cos(RY_ANDA)).multiplyScalar(s)); lad.rotation.y = RY_ANDA; u.root.position.y = 0;
    const ps = P.passada(s / esc / (4 * A_PASSO), { passo: A_PASSO, sobe: 0.07, quadrilX: 0.15, tornozelo: 0.121, balanco: 0.7 });
    const kb = seg(t, 0.45, 0.6); /* emenda com os pés do fim do giro */
    u.root.position.y = ps.dy * esc * kb; u.legs(mix3([0.17, 0.121, 0.04], ps.pe, kb), mix3([-0.17, 0.121, -0.04], ps.pd, kb)); u.tronco(0.1 + respira(t, 0.5), 0.04 * Math.sin(s * 3), 0);
    u.arms(ps.pulsoE.map((v, i) => v + [0.06, 0.02, 0][i]), ps.pulsoD.map((v, i) => v + [-0.06, 0.02, 0][i]), MAO, MAO);
  }
  u.cabeca(0.3 + respira(t, 0.4), 0, 0); u.olhar(0, -0.55); u.boca(0, -0.7, 0);
}

await pagina({ take: 40, duracao: DUR,
  provisoria: { FOV: [46, 44], TECLAS: [[0, [2.5, -1.5, 33.5], [-14, -2.4, 29.4]], [0.3, [2.4, -1.5, 33.4], [-14, -2.4, 29.4]], [0.7, [1.2, -1.6, 33.6], [-14, -2.4, 28.6]], [DUR, [-1.4, -1.7, 33.8], [-14, -2.4, 27.5]]] },
  async montar(scene) {
    const E = await import('../pecas_t37_t52.js'); P = await import('../pecas_personagens.js');
    const amb = E.ambienteCava(scene); const m = amb.marcas.ladraoDegrau40;
    lad = P.ladraoFigurino(); scene.add(lad); esc = lad.userData.escala; J = joelhosParaCima(lad, 0.07);
    base = m.pos.clone(); fr = V(Math.sin(RY0), 0, Math.cos(RY0));
  },
  closes: { pes: () => closeEm(lad.position.clone().add(V(0, 0.35, 0)), V(0.4, 0.35, 1), 2.0, 32) },
  contatos: () => ({ chao: lad.position.y, menorY: +menorYde(lad).toFixed(4), solas: solas(lad) }),
  quadro(t) { pose(t); },
});

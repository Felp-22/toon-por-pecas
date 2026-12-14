/* Take 50 do caso mina-diamante: "E o guarda diz: quase." (2,3 s). Papel Atuação. Câmera: t50_camera.js (eixo do 45).
   Sala de compra (montarSalaLadrao): o ladrão disfarçado sentado, lupa no olho, suporte vazio à frente (a cópia foi
   para o scanner); o guarda de pé atrás dele, à esquerda do quadro.
   Ações com objeto real [I-12]:
   - 0 a 0,4 s: o ladrão troca o sorriso por susto (boca em O), recua um pouco a cabeça e aparece a gota de suor na
     têmpora (userData.gota); depois fica congelado de susto (pose marcada), só respirando curto.
   - o take inteiro: as duas mãos dele apoiadas no tampo (a parte de baixo da mão H e da luva encostada no tampo).
   - 0,4 a 0,9 s: o guarda estende a mão +x, palma para cima, ao lado do ombro do ladrão e por fora do encosto da
     cadeira (pede a pedra de volta), sem tocar nele; a mão fica estendida até o fim.
   - 1,6 a 2,3 s: o guarda fala: balão "Boa tentativa." (desenharBalao) entra em 1,7 s e encolhe a partir de 2,2 s. */
import { pagina, V, seg, mix3, respira } from './t37_t52_atuacao.js';
import { closeEm } from './t37_t52_atuacao.js';
import { montarSalaLadrao, ladraoSentado, maosLadrao, qBase, olharPara, menorY } from './t37_t52_sala.js';
import { paraTronco, direcaoParaTronco } from './t02_t03_atuacao.js';

const DUR = 2.3;
let S, tampoY, E;

function pose(t) {
  const { lad, guarda, assento, R, M } = S, u = lad.userData, ry = lad.rotation.y;
  const susto = seg(t, 0.1, 0.35);
  ladraoSentado(lad, assento, t * (1 + 2 * susto), 0.5 - 0.08 * susto); /* debruçado na mesa, recua um pouco no susto */
  /* mãos no tampo, na borda de lá, palmas para baixo, dedos para a frente */
  const fr = V(Math.sin(ry), 0, Math.cos(ry)), dx = V(Math.cos(ry), 0, -Math.sin(ry));
  const borda = M.noTampo(Math.atan2(lad.position.x, lad.position.z + M.raio) / 0.4, 1.0);
  const naBorda = (lat) => V(borda.x, 0, borda.z).addScaledVector(fr, -0.07).addScaledVector(dx, lat).setY(tampoY + 0.06); /* 3 cm dentro da borda de lá */
  maosLadrao(lad, { c: naBorda(0.17), q: qBase(fr, V(0, 1, 0)) }, { c: naBorda(-0.17), q: qBase(fr, V(0, -1, 0)) }, { H: tampoY + 0.002, L: tampoY + 0.002 });
  u.gota(t >= 0.15); u.cabeca(-0.08 * susto + 0.005 * Math.sin(t * 9), 0, 0); u.olhar(0, 0.2 * susto);
  if (susto > 0.3) u.boca(0.85 * susto, 0, 0); else u.boca(0, 0.9 * (1 - susto / 0.3), 1);
  /* guarda: mão +x estendida, palma para cima, ao lado do ombro do ladrão, por fora do encosto */
  const g = guarda.userData; g.descanso(); g.tronco(respira(t, 0.7), 0, 0);
  const estende = seg(t, 0.4, 0.9), sh = V(...g.ombros[1]);
  const c = paraTronco(guarda, R(V(-0.44, 1.3, -0.12))); /* centro da palma, no tronco do guarda */
  const w = c.clone().addScaledVector(c.clone().sub(sh).normalize(), -0.065 * 1.12).toArray(); /* pulso: 0,058 k antes do centro da palma */
  const OY = sh.y, OX = sh.x, desc = [OX + 0.07, OY - 0.69 * 0.97, 0.05];
  g.arms(mix3(desc, w, estende), [-desc[0], desc[1], desc[2]], mix3([-1, 0, 0.25], direcaoParaTronco(guarda, V(0, 1, 0)).toArray(), estende));
  window.GUARDA_BRACO = sh.distanceTo(V(...w)); /* comprimento pedido ao braço (máx. 0,69 no tronco do guarda) */
  const [x, y] = olharPara(guarda, u.head.getWorldPosition(V()), 0.9); g.cabeca(x, y, 0); g.olhar(0, -0.3);
  g.boca(t > 1.6 && t < 2.25 ? 0.3 + 0.3 * Math.abs(Math.sin((t - 1.6) * 14)) : 0, 0, 0);
}

await pagina({ take: 50, duracao: DUR,
  provisoria: { FOV: [40, 40], TECLAS: [[0, [-0.2, 1.15, 1.2], [-0.25, 1.1, -1.3]], [0.9, [-0.2, 1.15, 0.6], [-0.25, 1.12, -1.3]], [DUR, [-0.2, 1.16, 0.05], [-0.25, 1.15, -1.3]]] },
  async montar(scene) { S = await montarSalaLadrao(scene); E = S.E; tampoY = S.M.alturaTampo; },
  closes: { maos: () => { const [lg, H] = S.lad.userData.luvas; return closeEm(lg.getWorldPosition(V()).lerp(H.getWorldPosition(V()), 0.5), V(0.4, 0.35, 1), 0.9, 34); },
    guarda: () => closeEm(S.guarda.userData.maos[1].g.getWorldPosition(V()), V(0.3, 0.3, 1), 0.9, 32) },
  contatos: () => { const [lg, H] = S.lad.userData.luvas; const esticado = window.ESTICADO; window.ESTICADO = 0;
    return { maoHAcimaDoTampo: +(menorY(H) - tampoY).toFixed(4), luvaAcimaDoTampo: +(menorY(lg) - tampoY).toFixed(4), bracoLadrao: esticado, bracoGuarda: +(window.GUARDA_BRACO || 0).toFixed(3) }; },
  quadro(t) { pose(t); },
  depois(ctx, W, H, t) { const u = t < 1.7 ? 0 : t < 2.2 ? Math.min(1, (t - 1.7) / 0.2) : Math.max(0, 1 - (t - 2.2) / 0.1); if (u > 0) E.desenharBalao(ctx, W, H, E.TEXTOS.balao, u); },
});

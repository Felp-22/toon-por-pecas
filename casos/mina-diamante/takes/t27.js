/* Take 27 do caso mina-diamante: "Máquinas separam tudo." (2,2 s). Papel Atuação. Câmera: t27_camera.js.
   Fachada do galpão de processamento (ambienteGalpao, sem o carro-forte). Contramedidas da própria construção:
   - 0 a 0,5 s: pose marcada, janelas abertas e porta aberta;
   - 0,5 a 0,9 s: as persianas descem e cobrem as três janelas, uma depois da outra (a primeira fechada em 0,6 s);
   - 1,3 a 1,7 s: a porta de enrolar desce até o chão (o galpão fica lacrado);
   - 1,4 s ao fim: rótulo de tela PRÉDIO LACRADO cresce no topo (desenharRotulo, peça do Elementos).
   Nenhum personagem. O mundo muda: janelas cobertas e porta fechada até o fim do take. */
import { abrirTake, lin, seg } from './t21_t36_atuacao.js';

const PROV = { FOV: [56, 54], TECLAS: [[0, [-8.0, 1.0, 12.5], [-0.5, 3.8, 6]], [2.2, [-10.5, 2.0, 17.5], [-0.5, 3.6, 6]]] };
const K = await abrirTake('27', 2.2, PROV);
const { S, SC, scene, camera, CAM, quadro, legenda, W, H } = K;
const amb = S.ambienteGalpao(scene, { carroForte: false }); const pc = amb.pecas;
const TX = (await import('../estilo.js')).t21_TEXTOS;

window.contatos = () => ({});
window.frame = (t, semDesenho) => {
  CAM(camera, t);
  /* janela i fecha de 0,45 + 0,15 i a 0,6 + 0,15 i: a primeira pronta em 0,6 s, a última em 0,9 s */
  pc.janelas.forEach((j, i) => j.userData.fechar(lin(t, 0.45 + 0.15 * i, 0.6 + 0.15 * i)));
  pc.porta.userData.abrir(1 - lin(t, 1.3, 1.7));
  if (semDesenho) return null;
  return quadro(scene, (c) => { if (t >= 1.4) SC.desenharRotulo(c, W, H, TX.rotulo27, lin(t, 1.4, 1.65), { x: 0.5, y: 0.18 }); legenda(c, t); });
};
window.READY = true;

/* Take 43 do caso mina-diamante: "que confere." (1,2 s). Papel Atuação. Câmera: t43_camera.js (close do olho).
   Sala de compra, a mesma montagem do take 42 (montarSala): o comprador de chapéu-coco sentado do lado de lá, palmas
   no tampo, examinando o diamante do suporte. Ação da ficha: só o olhar; as pupilas andam devagar de cima-esquerda do
   quadro (direita dele) para o centro, sem piscar; a cabeça quase parada, respirando. */
import { lerp } from '../../../nucleo/core.js';
import { pagina, seg } from './t37_t52_atuacao.js';
import { montarSala, poseCompradores } from './t37_t52_sala.js';

const DUR = 1.2;
let coco;
await pagina({ take: 43, duracao: DUR,
  provisoria: { FOV: [36, 33], TECLAS: [[0, [2.97, 1.36, -1.1], [2.78, 1.42, -1.68]], [DUR, [2.94, 1.39, -1.25], [2.78, 1.43, -1.68]]] },
  async montar(scene) { const s = await montarSala(scene); coco = s.coco; },
  quadro(t) {
    poseCompradores(t);
    const k = seg(t, 0.0, 1.1); coco.userData.olhar(lerp(-0.85, 0, k), lerp(0.75, 0, k)); coco.userData.olhos(0);
  },
});

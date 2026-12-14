/* Take 42 do caso mina-diamante: "Pedra grande vai pra comprador" (2,233 s). Papel Atuação. Câmera: t42_camera.js.
   Sala de compra (ambienteSalaCompra). Poses marcadas da ficha, com o corpo respirando [I-11]:
   - comprador idoso: sentado de costas para a câmera, na cadeira de cá mais perto da marca compradorIdoso; a palma
     da mão +x (manga branca) apoiada no tampo, junto à borda de cá; a outra mão na coxa.
   - comprador de chapéu-coco: sentado do lado de lá, na cadeira da marca compradorChapeu, as duas palmas no tampo,
     junto à borda de lá, olhando o diamante do suporte.
   - brilho em estrela pisca no diamante do suporte de 0,4 a 0,8 s (cresce e some, sempre de frente para a câmera).
   Contatos: as palmas encostam no tampo (palmaNoPonto, normal para cima); a coxa no assento (sentar). */
import { pagina } from './t37_t52_atuacao.js';
import { montarSala, poseCompradores } from './t37_t52_sala.js';

const DUR = 2.233;
let brilho;
await pagina({ take: 42, duracao: DUR,
  provisoria: { FOV: [40, 40], TECLAS: [[0, [-1.3, 1.6, 1.25], [-0.1, 0.95, -0.85]], [1.0, [-2.0, 1.6, 1.2], [-0.8, 0.95, -0.85]], [DUR, [-2.8, 1.6, 1.1], [-1.6, 0.95, -0.9]]] },
  async montar(scene) { const s = await montarSala(scene); brilho = s.amb.pecas.brilho; },
  quadro(t) {
    poseCompradores(t);
    const b = Math.max(0, 1 - Math.abs(t - 0.6) / 0.2); brilho.visible = b > 0.01; brilho.scale.setScalar(Math.max(0.001, b));
  },
});

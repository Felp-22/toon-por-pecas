/* Take 38 do caso mina-diamante: "Depois de tudo," (1,717 s). Papel Atuação. Câmera: t38_camera.js (papel Câmera).
   Cava por dentro, céu laranja (ambienteCava). O ladrão está sentado no chão do degrau 5 (o mais fundo), na beira, de
   costas para a câmera, olhando o fundo da cava: ombros caídos, cabeça baixa, antebraços nos joelhos, respirando
   (pose marcada da ficha; o corpo nunca fica parado [I-11]). Quadril no chão a 0,65 m da quina do degrau, pés no
   chão à frente (a 0,15 m da quina): nada sobra no ar.
   Sistema "caminhões da cava" (uma regra): todo caminhão anda no próprio degrau, em círculo, a 6 m/s, no sentido em
   que está virado. O caminhão do degrau 3 entra pela borda esquerda do quadro em 1,4 s: o ângulo de partida é calculado
   contra a câmera do take (o ponto do anel que, em 1,4 s, fica logo fora da borda esquerda, do lado de lá).
   A escavadeira fica parada no fundo (ficha: movimento incerto). */
import { THREE } from '../../../nucleo/core.js';
import { pagina, V, poseSentadoChao, respira } from './t37_t52_atuacao.js';
import { caminhoesNaCava, entraPelaBorda } from './t37_t52_cava.js';

const DUR = 1.717;
let lad, cav;

await pagina({ take: 38, duracao: DUR,
  provisoria: { FOV: [42, 40], TECLAS: [[0, [0, -6, 23], [0, -16, -14]], [1.1, [0, -7.5, 19], [0, -15.5, -10]], [DUR, [0, -9.5, 15.5], [0, -15.4, -6]]] },
  async montar(scene, { camNo }) {
    const E = await import('../pecas_t37_t52.js'); const P = await import('../pecas_personagens.js');
    const amb = E.ambienteCava(scene); const cu = amb.pecas.cava.userData, d5 = cu.degrau(5);
    const quina = d5.r - cu.largura * 0.6 / 2; /* borda de dentro do degrau 5 (plano 0,6 do ambiente) */
    lad = P.ladraoFigurino(); lad.position.set(0, d5.y, quina + 0.65); lad.rotation.y = Math.PI; scene.add(lad);
    cav = caminhoesNaCava(amb);
    /* caminhão do degrau 3 (o do meio): entra pela esquerda em 1,4 s, andando para a direita */
    const k = cav.find(c => c.degrau === 3); k.sentido = 1; k.a0 = entraPelaBorda(k, camNo(1.4), 1.4, -1);
  },
  quadro(t) {
    const u = lad.userData; poseSentadoChao(lad, t, { caido: 1 });
    u.cabeca(0.42 + respira(t, 0.6), 0.04 * Math.sin(t * 1.3), 0); u.olhar(0, -0.7); u.boca(0, -0.6, 0);
    cav.forEach(c => c.no(t));
  },
});

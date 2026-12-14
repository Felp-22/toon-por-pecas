/* Take 49 do caso mina-diamante: "A cópia não tem." (1,65 s). Papel Atuação. Câmera: t49_camera.js (= fim do 47).
   Canto do scanner (ambienteScanner) sem o comprador (fora do quadro na ficha). A cópia de vidro (diamanteOito
   'copia', 0,07 m, o mesmo tamanho do diamante) está no pedestal no lugar do diamante, assentada pela ponta como ele
   (o diamante gravado não está mais no scanner). O monitor mostra o resultado reprovado o take inteiro: arame vermelho
   girando, SÉRIE, SEM SÉRIE e o X vermelho. O feixe vermelho fica desligado (a leitura terminou). */
import { pagina } from './t37_t52_atuacao.js';
import { montarScanner } from './t37_t52_scanner.js';

const DUR = 1.65;
let S;
await pagina({ take: 49, duracao: DUR,
  provisoria: { FOV: [40, 40], TECLAS: [[0, [0, 2.1, 3.4], [0, 1.6, 0.2]], [DUR, [0, 1.98, 2.95], [0, 1.55, 0.2]]] },
  async montar(scene) {
    const M = await montarScanner(scene, { idoso: false }); S = M.amb.pecas;
    const d = S.diamante, c = M.E.diamanteOito(0.07, 'copia'); c.position.copy(d.position); scene.add(c); d.removeFromParent(); /* troca: a cópia ocupa o lugar do diamante, que sai do mundo */
    S.scanner.userData.feixe.visible = false;
  },
  quadro(t) { S.monitor.userData.tela({ modo: 'reprovado', giro: t * 1.8 }); },
});

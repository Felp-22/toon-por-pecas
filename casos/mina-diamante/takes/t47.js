/* Take 47 do caso mina-diamante: "Mas agora toda pedra é escaneada" (3,717 s). Papel Atuação. Câmera: t47_camera.js.
   Canto do scanner (ambienteScanner), comprador idoso de pé atrás da cúpula olhando o diamante (pose marcada).
   Ações com objeto real [I-12]:
   - 0 a 2,6 s: o scanner varre o diamante: o feixe vermelho atravessa a cúpula e sobe e desce (de 10% a 90% da altura
     útil, um vaivém a cada 1,3 s, com o giro dele andando devagar); em 2,6 s o feixe desliga.
   - O monitor mostra a leitura: o diamante em arame gira o tempo todo; a barra e a porcentagem enchem (5% em 0 s,
     79% em 2,6 s, 85% em 2,8 s, 99% em 3,2 s, 100% em 3,3 s); de 3,3 s em diante: SÉRIE 2194731 e CONFERE ✓.
   - Rótulo de tela SCANNER 3D de 2,2 a 3,5 s (ROTULOS.t47). O número ainda não está gravado (o laser é o take 48). */
import { pagina, V, entraSai, curvaMonotona } from './t37_t52_atuacao.js';
import { montarScanner, idosoOlhando } from './t37_t52_scanner.js';

const DUR = 3.717;
const PROG = curvaMonotona([[0, 0.05], [2.6, 0.79], [2.8, 0.85], [3.2, 0.99], [3.3, 1.0], [DUR, 1.0]]);
let S, C, D;
await pagina({ take: 47, duracao: DUR,
  provisoria: { FOV: [40, 40], TECLAS: [[0, [0.02, 1.13, 1.32], [0, 0.95, 0.7]], [2.0, [0.12, 1.15, 1.3], [0, 0.95, 0.7]], [DUR, [0, 2.1, 3.4], [0, 1.6, 0.2]]] },
  async montar(scene) { const M = await montarScanner(scene); S = M.amb.pecas; C = await import('../pecas_cenarios.js'); D = M; S.diamante.userData.gravar(0); },
  quadro(t) {
    const sc = S.scanner.userData; sc.feixe.visible = t < 2.6;
    sc.varrer(0.5 - 0.4 * Math.cos(2 * Math.PI * t / 1.3), 0.3 + 0.25 * t, 0.12);
    S.monitor.userData.tela(t < 3.3 ? { modo: 'scan', progresso: PROG(t), giro: t * 1.8 } : { modo: 'confere', giro: t * 1.8 });
    idosoOlhando(D.idoso, S.diamante.position, t);
  },
  depois(ctx, W, H, t) { const r = D.E.ROTULOS.t47; const u = entraSai(t, r.entra, r.sai, 0.12); if (u > 0) C.desenharRotulo(ctx, W, H, r.texto, u, { x: r.x, y: r.y }); },
});

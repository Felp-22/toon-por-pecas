/* Take 37 do caso mina-diamante: "em outra cidade." (1,533 s). Papel Atuação. Câmera: t37_camera.js (papel Câmera).
   Mapa (ambienteMapa, sem lapidação e joalheria): o carro-forte sai da beira da cava e anda pela estrada em
   zigue-zague até entrar entre os prédios da cidade.
   Ações com objeto real [I-12]: o carro-forte anda SOBRE a estrada (rotaCarro), virando nas duas esquinas perto de
   0,3 s e de 0,7 s e sumindo entre os prédios em 1,2 a 1,3 s. Sistema "rota pintada" (uma regra): o trecho que o carro
   já percorreu fica amarelo a partir da traseira dele; rotaAmarela.ate(s_traseira), nada pintado à frente.
   Posição do carro na rota (s = metros da traseira desde o começo da rota): 0 (0 s), 14,5 (1ª esquina, 0,3 s),
   33,3 (2ª esquina, 0,7 s), 95 (1,25 s, no último trecho da rotaCarro, que atravessa a frente da cidade),
   108 (1,533 s, freando, perto do fim da rota, 110,5 m). Rótulo de tela SEDE de 0,1 a 1,45 s. */
import { pagina, curvaMonotona, rumo, entraSai, V } from './t37_t52_atuacao.js';

const DUR = 1.533;
const S_CARRO = curvaMonotona([[0, 0], [0.3, 14.5], [0.7, 33.3], [1.25, 95], [DUR, 108]]);
const ESC = 0.75, TRASEIRA = 2.1 * ESC; /* carro-forte: baú de 4,2 m centrado na origem; maquete em escala 0,75 */
let E, S, amb, carro, rota;

await pagina({ take: 37, duracao: DUR,
  provisoria: { FOV: [40, 40], TECLAS: [[0, [-26, 66, 56], [12, 0, -16]], [0.8, [10, 40, 10], [40, 4, -50]], [DUR, [40, 16, -48], [66, 8, -82]]] },
  async montar(scene) {
    E = await import('../pecas_t37_t52.js'); S = await import('../pecas_cenarios.js'); const C21 = await import('../pecas_t21_t36.js');
    amb = E.ambienteMapa(scene, { carroForte: () => C21.carroForte({ abertas: 0 }), lojas: false, escalaCarro: ESC });
    const p = amb.pecas; carro = p.carroForte; rota = p.rotaAmarela;
    p.rastro.userData.ate(0); p.marcador.visible = false; Object.values(p.sinais).forEach(s => s.visible = false); /* do take 51 */
  },
  closes: { carro: () => ({ pos: carro.position.clone().add(V(0, 22, 0.01)), alvo: carro.position.clone(), fov: 30 }) },
  quadro(t) {
    const s = S_CARRO(t);
    rota.userData.ate(s); /* sistema: pinta da traseira para trás */
    const c = s + TRASEIRA, q = rota.userData.ponto(c);
    carro.position.set(q.pos.x, 0, q.pos.z); carro.rotation.y = rumo(rota, c, 2.5);
  },
  depois(ctx, W, H, t) { const r = E.ROTULOS.t37; const u = entraSai(t, r.entra, r.sai, 0.15); if (u > 0) S.desenharRotulo(ctx, W, H, r.texto, u, { x: r.x, y: r.y }); },
});

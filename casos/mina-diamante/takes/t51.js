/* Take 51 do caso mina-diamante: "Hoje cada pedra é rastreada da mina à loja." (4,567 s). Papel Atuação.
   Câmera: t51_camera.js (papel Câmera; presa ao marcador). Mapa completo (ambienteMapa, com lapidação e joalheria).
   Ações com objeto real [I-12]: o marcador do diamante anda SOBRE a estrada (rotaMarcador): sai da beira da cava,
   passa na frente do prédio LAPIDAÇÃO (2,4 a 2,6 s) e para na porta da JOALHERIA (4,5 s).
   Posição do marcador na rota: velocidade constante de 26,8 m/s (120,4 m em 4,5 s, o fim da rota, na porta da
   joalheria; passa pela lapidação perto de 2,5 s), parado de 4,5 s ao fim.
   Sistema "rastro do marcador" (uma regra): o trecho que o marcador já percorreu fica azul-ciano (por cima da rota
   amarela, que ficou pintada inteira no take 37), a partir da traseira dele (s - raio); o anel pulsa sem parar,
   1,6 pulsos por segundo. Sinais de conferido: saída (aparece 0 a 0,25 s, fica para trás), lapidação (2,4 s, quando
   o marcador passa por ele) e joalheria (4,2 s, quando o marcador chega). */
import { back, clamp } from '../../../nucleo/core.js';
import { pagina } from './t37_t52_atuacao.js';

const DUR = 4.567;
const S_MARC = (t) => 120.4 * Math.min(t, 4.5) / 4.5; /* velocidade constante, a mesma que o papel Câmera seguiu */
const T_SINAL = { saida: 0.0, lapidacao: 2.4, joalheria: 4.2 };
let amb, marc, rastro;

await pagina({ take: 51, duracao: DUR,
  provisoria: { FOV: [40, 40], TECLAS: [[0, [-8, 30, 22], [12, 0, -13]], [1.6, [12, 30, -12], [28, 0, -38]], [3.2, [40, 26, -34], [56, 0, -60]], [DUR, [80, 16, -40], [90, 0, -66]]] },
  async montar(scene) {
    const E = await import('../pecas_t37_t52.js');
    amb = E.ambienteMapa(scene, {}); const p = amb.pecas; marc = p.marcador; rastro = p.rastro;
    p.rotaAmarela.userData.ate(1e9); /* pintada no take 37 */
    if (p.carroForte) p.carroForte.visible = false;
  },
  quadro(t) {
    const p = amb.pecas, s = S_MARC(t), q = rastro.userData.ponto(s);
    marc.position.set(q.pos.x, 0.05, q.pos.z); marc.userData.pulso(t * 1.6);
    rastro.userData.ate(Math.max(0, s - marc.userData.raio)); /* sistema: pinta da traseira para trás */
    for (const [k, t0] of Object.entries(T_SINAL)) { const u = clamp((t - t0) / 0.25); const sg = p.sinais[k]; sg.visible = u > 0; sg.scale.setScalar(Math.max(0.001, back(u))); }
  },
});

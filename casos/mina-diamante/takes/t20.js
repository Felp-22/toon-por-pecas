/* Take 20 do caso mina-diamante: "nunca sai," (1,217 s). Papel Atuação (sem personagem: sistemas e efeitos).
   Pátio dos caminhões aposentados: o pátio começa vazio; os caminhões caem do alto um de cada vez e estacionam nas
   vagas em fileiras, perto da câmera primeiro e depois cada vez mais longe; o contador "ANO N" corre de 1 a 30;
   os caminhões envelhecem e nasce mato embaixo das rodas. Rótulo "CAMINHÕES FICAM" de 0,05 s até 1,17 s.
   Sistemas [I-12], uma regra cada:
   - pátio: um caminhão a cada INTERVALO s; cada um cai de ALTURA até a vaga com aceleração constante (G_QUEDA,
     queda em ~0,25 s), sem girar, e levanta poeira no pouso; parado, nunca mais se move.
   - envelhecimento: a ferrugem de um caminhão parado é a do ano em que ele pousou mais um pouco por ano parado:
     ferrugem = clamp(ANO_POUSO / 30 x 1,1 + (ANO_AGORA - ANO_POUSO) / 30 x 0,25). O mato cresce embaixo das
     rodas de todos os parados a partir de 0,9 s.
   ATENÇÃO (decisão da Atuação, para o Medidor/Revisor): a ficha pede "os mais antigos ficam mais escuros", mas a
   própria ficha (câmera, 0,9 s: "os de trás estão marrom-ferrugem") e a referência mostram o primeiro caminhão,
   perto da câmera, ainda amarelo no fim, e os que caem depois (mais longe) já chegando enferrujados. Segui a
   referência: quem pousa mais tarde chega mais enferrujado; todos escurecem um pouco por ano parado. INTERVALO de
   0,07 s (ficha: "aprox. 0,1 s") para encher o pátio como na referência (~16 caminhões).
   Mundo: ambientePatioAposentados (Elementos). Câmera: t20_camera.js; provisória enquanto não existe. */
import { THREE, lerp, clamp, aplicarEstilo } from '../../../nucleo/core.js';
import { criarPalco } from '../../../nucleo/palco.js';
import { caminhoDeCamera } from '../../../nucleo/camera.js';
import { blocosDeLegenda, desenharLegenda, carregarFonte } from '../../../nucleo/legenda.js';
import { TOON, LEGENDA, FONTE } from '../estilo.js';
import { V, sm, seg, carregarCamera, vistaFixa, baseDe, relatorio } from './t14_t20_atuacao.js';
aplicarEstilo(TOON);
await carregarFonte(FONTE.nome, FONTE.url, FONTE.peso);
const N = await import('../pecas_t06_t20.js');

const scene = new THREE.Scene();
const amb = N.ambientePatioAposentados(scene, { n: 0, idade: 0 }); const mk = amb.marcas, pc = amb.pecas;

/* ---------- contador (ficha: um número novo a cada 0,1 s; 30 desde 1,1 s) ---------- */
const ANOS = [1, 2, 5, 8, 11, 13, 16, 19, 22, 24, 27, 30];
const anoEm = (t) => ANOS[Math.min(ANOS.length - 1, Math.max(0, Math.floor(t / 0.1)))];
const anoContinuo = (t) => { const i = clamp(t / 0.1, 0, ANOS.length - 1); const a = Math.floor(i), b = Math.min(ANOS.length - 1, a + 1); return lerp(ANOS[a], ANOS[b], i - a); };

/* ---------- pátio: ordem de pouso (perto primeiro), queda ---------- */
const INTERVALO = 0.07, PRIMEIRO_POUSO = 0.12, ALTURA = mk.queda.altura, T_QUEDA = 0.25, G_QUEDA = 2 * ALTURA / (T_QUEDA * T_QUEDA);
/* vagas ordenadas da mais perto da câmera (z maior) para a mais longe; na mesma fileira, alternando os lados */
const vagas = pc.caminhoes.map((c, i) => ({ c, i, v: c.userData.vaga.clone() }));
vagas.sort((a, b) => (b.v.z - a.v.z) || (Math.abs(a.v.x - 2 * 4.2) - Math.abs(b.v.x - 2 * 4.2)));
const N_CAM = Math.min(vagas.length, Math.floor((1.217 - PRIMEIRO_POUSO) / INTERVALO) + 1);
const ordem = vagas.slice(0, N_CAM).map((x, k) => ({ ...x, pouso: PRIMEIRO_POUSO + k * INTERVALO }));
for (const x of vagas) x.c.visible = false;
const poeiras = ordem.map((x, k) => { const p = N.poeira({ raio: 1.6, dura: 0.4, semente: k + 3 }); p.position.copy(x.v); scene.add(p); return p; });

function patio(t) {
  const anoAgora = anoContinuo(t);
  ordem.forEach((x, k) => {
    const c = x.c, inicio = x.pouso - T_QUEDA;
    if (t < inicio) { c.visible = false; poeiras[k].userData.t(-1); return; }
    c.visible = true; const u = Math.min(t, x.pouso) - inicio;
    c.position.set(x.v.x, ALTURA - 0.5 * G_QUEDA * u * u, x.v.z); if (t >= x.pouso) c.position.y = 0;
    const anoPouso = anoContinuo(x.pouso);
    const parado = t >= x.pouso ? Math.max(0, anoAgora - anoPouso) : 0;
    c.userData.envelhecer(clamp(anoPouso / 30 * 1.1 + parado / 30 * 0.25));
    c.userData.matoCrescer(t >= x.pouso ? seg(t, 0.9, 1.15) : 0);
    poeiras[k].userData.t(t - x.pouso);
  });
}

const PROVISORIA = { DURACAO: 1.217, FOV: [52, 52], TECLAS: [[0.0, [2.0, 1.0, 9.0], [2.0, 1.6, -30]], [0.2, [1.8, 1.8, 9.2], [2.6, 0.6, -12]], [0.5, [0.8, 4.6, 9.4], [4.0, 0.2, -10]], [1.217, [-2.0, 8.5, 9.5], [7.0, 0.0, -9.0]]] };
const CAMD = await carregarCamera(new URL('./t20_camera.js', import.meta.url).href, PROVISORIA);
const DUR = CAMD.DURACAO;
const { W, H, camera, quadro } = criarPalco({ fov: CAMD.FOV[0] });
const CAM = vistaFixa() || caminhoDeCamera(CAMD.TECLAS, { duracao: DUR, fov: CAMD.FOV });

/* ---------- contatos ---------- */
const R = relatorio();
R.medir('caminhões pousados: maior |base − chão| (m)', (t) => { let m = 0; for (const x of ordem) if (t >= x.pouso) m = Math.max(m, Math.abs(baseDe(x.c))); return m; });
R.medir('caminhões no pátio (pousados)', (t) => ordem.filter(x => t >= x.pouso).length);
R.medir('ano no contador', (t) => anoEm(t));

let CHUNKS = [];
const R_T20 = N.ROTULOS_T06_T20.t20;
const frame = (t) => {
  CAM(camera, t); patio(t);
  return quadro(scene, (c, w, h) => {
    N.desenharContadorAnos(c, w, h, anoEm(t));
    if (t >= R_T20.de && t < 1.17) N.desenharRotulo(c, w, h, R_T20.texto, clamp((t - R_T20.de) / 0.1), { x: R_T20.x, y: R_T20.y });
    desenharLegenda(c, w, h, CHUNKS, t, LEGENDA);
  });
};
window.frame = frame; window.contatos = R.rodar(frame);
CHUNKS = blocosDeLegenda(await (await fetch('../narracao/t20_palavras.txt')).text(), DUR, LEGENDA);
window.READY = true;

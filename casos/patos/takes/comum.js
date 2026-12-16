/* Página de um take do caso patos. O take N mostra o mundo no tempo do vídeo T = t0 + t (um relógio só para os 44 takes).
   A legenda vem das palavras do vídeo inteiro, então nenhum bloco se corta na troca de take. */
import { aplicarEstilo } from '../../../nucleo/core.js';
import { criarPalco } from '../../../nucleo/palco.js';
import { blocosDeLegenda, desenharLegenda, carregarFonte } from '../../../nucleo/legenda.js';
import { TOON, LEGENDA, FONTE } from '../estilo.js';
import { montarMundo } from './pecas.js';
import { atuar } from './atuacao.js';
import { desenharTelas } from './telas.js';
import { cameraEm, FOV_PADRAO } from './cameras.js';
import { ligarChecagem } from '../../../nucleo/checagem.js';
import { limparCabos } from '../../../nucleo/cabo.js';
import { ASSUNTOS } from './assuntos.js';

export async function paginaDoTake(n) {
  aplicarEstilo(TOON);
  await carregarFonte(FONTE.nome, FONTE.url, FONTE.peso);
  const tempos = await (await fetch('../narracao/tempos.json')).json();
  const take = tempos.takes.find(k => k.n === n);
  const txt = tempos.palavras.map(p => `${p.w.toLowerCase()}|${p.s}|${p.e}`).join(';');
  const blocos = blocosDeLegenda(txt, tempos.duracao + 1, LEGENDA);
  const { W, H, renderer, camera, quadro } = criarPalco({ fov: FOV_PADRAO, perto: 0.1, longe: 400 });
  const M = montarMundo(renderer);
  /* t local do take; T global. Com ?T= na URL o quadro usa o tempo global direto (quadros de teste). */
  const absoluto = new URLSearchParams(location.search).has('global');
  window.frame = (t) => {
    const T = absoluto ? t : take.t0 + t;
    limparCabos(); atuar(M, T); cameraEm(camera, T);
    return quadro(M.scene, (ctx) => { desenharTelas(ctx, W, H, T, camera, M); desenharLegenda(ctx, W, H, blocos, T, LEGENDA); });
  };
  ligarChecagem({ camera, mundo: M, assuntos: ASSUNTOS });
  window.TAKE = take; window.READY = true;
}

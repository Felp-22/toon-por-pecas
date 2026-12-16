/* Página do vídeo inteiro do caso cartucho: um relógio só (T = tempo do vídeo, 0 a 107,9 s), uma curva de câmera só.
   A legenda vem das palavras da narração reaproveitada (narracao/tempos.json). */
import { aplicarEstilo } from '../../../nucleo/core.js';
import { criarPalco } from '../../../nucleo/palco.js';
import { blocosDeLegenda, desenharLegenda, carregarFonte } from '../../../nucleo/legenda.js';
import { ligarChecagem } from '../../../nucleo/checagem.js';
import { limparCabos } from '../../../nucleo/cabo.js';
import { TOON, LEGENDA, FONTE } from '../estilo.js';
import { montarMundo } from './pecas.js';
import { atuar } from './atuacao.js';
import { desenharTelas } from './telas.js';
import { cameraEm, FOV_PADRAO } from './cameras.js';
import { ASSUNTOS } from './assuntos.js';

aplicarEstilo(TOON);
await carregarFonte(FONTE.nome, FONTE.url, FONTE.peso);
const tempos = await (await fetch('../narracao/tempos.json')).json();
const txt = tempos.palavras.map(p => `${p.w.toLowerCase()}|${p.s}|${p.e}`).join(';');
const blocos = blocosDeLegenda(txt, tempos.duracao + 1, LEGENDA);
const { W, H, renderer, camera, quadro } = criarPalco({ fov: FOV_PADRAO, perto: 0.1, longe: 600 });
const M = montarMundo(renderer);
window.frame = (T) => {
  limparCabos(); atuar(M, T); cameraEm(camera, T);
  /* a sombra acompanha a câmera (mundo comprido, mapa de sombra de 80 cm) */
  M.sol.target.position.set(camera.position.x, 0, 0); M.sol.position.set(camera.position.x - 20, 60, 50);
  return quadro(M.scene, (ctx) => { desenharTelas(ctx, W, H, T, camera); desenharLegenda(ctx, W, H, blocos, T, LEGENDA); });
};
ligarChecagem({ camera, mundo: M, assuntos: ASSUNTOS });
window.DURACAO = tempos.duracao; window.READY = true;

/* Página do vídeo inteiro do caso sifão: um relógio só (T = tempo do vídeo, 0 a 91 s), uma curva de câmera só.
   A legenda vem das palavras da narração (narracao/tempos.json), uma palavra por vez. */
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
/* unidade metro: perto 2 cm (o close do U fica a ~0,5 m), longe 80 m */
const { W, H, renderer, camera, quadro } = criarPalco({ fov: FOV_PADRAO, perto: 0.02, longe: 80 });
const M = montarMundo(renderer);
const sc = M.sol.shadow.camera;
window.frame = (T) => {
  limparCabos(); atuar(M, T); const c = cameraEm(camera, T);
  /* a sombra segue o alvo; o tamanho acompanha a distância e o centro anda em passos de um texel (sem tremer) */
  const meio = Math.max(0.35, c.d * 0.75), texel = (2 * meio) / 2048;
  const ax = Math.round(c.a[0] / texel) * texel, ay = Math.round(c.a[1] / texel) * texel;
  if (Math.abs(sc.right - meio) > 1e-4) { sc.left = -meio; sc.right = meio; sc.top = meio; sc.bottom = -meio; sc.updateProjectionMatrix(); }
  M.sol.target.position.set(ax, ay, 0); M.sol.position.set(ax - 2, ay + 5, 6);
  return quadro(M.scene, (ctx) => { desenharTelas(ctx, W, H, T, camera); desenharLegenda(ctx, W, H, blocos, T, LEGENDA); });
};
ligarChecagem({ camera, mundo: M, assuntos: ASSUNTOS });
window.DURACAO = tempos.duracao; window.READY = true;

/* Canto do scanner dos takes 47 a 49 (caso mina-diamante, papel Atuação): monta ambienteScanner, a fonte já carregada
   pela página, e o comprador idoso de pé na marca, olhando o diamante na cúpula (pose marcada da ficha, respirando). */
import { V, respira } from './t37_t52_atuacao.js';
import { olharPara } from './t02_t03_atuacao.js';
export async function montarScanner(scene, o = {}) {
  const E = await import('../pecas_t37_t52.js'); const P = await import('../pecas_personagens.js');
  const amb = E.ambienteScanner(scene); let idoso = null;
  if (o.idoso !== false) { idoso = P.compradorIdoso(); const m = amb.marcas.compradorIdoso; idoso.position.copy(m.pos); idoso.rotation.y = Math.atan2(amb.marcas.diamante.pos.x - m.pos.x, amb.marcas.diamante.pos.z - m.pos.z); scene.add(idoso); }
  return { amb, E, P, idoso };
}
export function idosoOlhando(idoso, alvo, t) { if (!idoso) return; const u = idoso.userData; u.descanso(); u.tronco(0.12 + respira(t, 0.7), 0, 0); const [x, y] = olharPara(idoso, alvo, 0.9); u.cabeca(x, y, 0); u.olhar(0, -0.3); }

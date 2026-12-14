/* Sala de compra dos takes 42 a 46 e 50 (caso mina-diamante, papel Atuação): quem senta onde e as mãos na mesa.
   Cada personagem senta numa cadeira real do ambiente (a mais perto da marca de Elementos), com a posição e o giro
   da própria cadeira; sentar() de pecas_personagens põe a coxa no assento (0,54) e os pés no chão.
   SUPORTE DO LADRÃO: no ambiente ele fica no meio do tampo (noTampo(0,17; 0,5)), a cerca de 1,2 m do ombro do ladrão
   sentado, fora do alcance do braço (0,56 m). Para a pega e a troca do take 46 o suporte fica no tampo à frente dele
   (mesmo ângulo da marca ladraoSentado), a 0,1 m da borda de lá (fl = 1,0), nos takes 45, 46 e 50 (decisão da
   Atuação, relatada).
   Mãos na mesa: o ladrão (worker2) apoia a mão H e a luva medindo o ponto mais baixo da malha de cada uma (encostam
   no tampo, sem afundar); os bonecos (compradores, guarda) usam palmaNoPonto (t02_t03_atuacao.js). */
import { THREE } from '../../../nucleo/core.js';
import { V, pulsoDoCentro, giroNoTronco, paraUi, uiDe } from './t37_t52_atuacao.js';
import { palmaNoPonto, olharPara } from './t02_t03_atuacao.js';
import { joelhoIK } from '../pecas.js';
import { respira } from './t37_t52_atuacao.js';
export { palmaNoPonto, olharPara };

/* medidas de braço dos bonecos (pecas_personagens: PROP_TRAB e guarda) para palmaNoPonto */
export const CFG_BONECO = { maoK: 1.0, braco1: 0.34, braco2: 0.32 }, CFG_GUARDA = { maoK: 1.12, braco1: 0.355, braco2: 0.335 };
export const SUPORTE_FL = 1.0; /* fração da largura do tampo: 1 = 0,1 m da borda de lá */

export function cadeiraPerto(amb, pos) { const cs = [...amb.pecas.cadeirasLa, ...amb.pecas.cadeirasCa]; let b = null, bd = 1e9; for (const c of cs) { const d = c.position.distanceTo(V(pos.x, 0, pos.z)); if (d < bd) { bd = d; b = c; } } return b; }
/* As costas encostam no encosto: o quadril fica a COSTAS m (meia espessura do tronco do worker2 e dos bonecos: raio 0,27 ×
   0,8 × escala 0,845) à frente da face do encosto (userData.encostoZ da cadeira). */
const COSTAS = 0.19;
export function sentarNaCadeira(P, ch, cadeira, mesa) { ch.rotation.y = cadeira.rotation.y; const ez = cadeira.userData.encostoZ;
  ch.position.copy(cadeira.position).add(V(0, 0, ez !== undefined ? ez + COSTAS : 0).applyAxisAngle(V(0, 1, 0), cadeira.rotation.y)); const s = P.sentar(ch, cadeira.userData.assento); if (mesa) afastarDaMesa(ch, cadeira, s, mesa); return s; }
/* JOELHO NA MESA: com a cadeira na marca de Elementos (0,55 do ponto do tampo), o joelho do personagem sentado (coxa a
   0,65 m de altura, raio ~0,1) fica dentro do tampo, que não tem vão para as pernas (por baixo dele, a frente de madeira
   vai até o chão). Personagem e cadeira recuam juntos, na direção do centro da curva da mesa, até a frente do joelho
   ficar 3 cm fora da borda do tampo (decisão da Atuação, relatada). Devolve quanto recuou (m). */
export function afastarDaMesa(ch, cadeira, s, mesa) {
  const u = ch.userData, Mm = u.medidas, M = mesa.userData, esc = u.escala || 1; const PR = (Mm.PR ?? 0.11) * esc, HX = Mm.HX ?? 0.12;
  const C = V(mesa.position.x, 0, mesa.position.z - M.raio); let recuo = 0;
  for (let i = 0; i < 3; i++) {
    let pior = 0; ch.updateMatrixWorld(true);
    for (const [a, sx] of [[s.pe, 1], [s.pd, -1]]) { const k = joelhoIK([sx * HX, Mm.QY, 0], a, Mm.L1, Mm.L2, [0, 0, 1]); const w = u.root.localToWorld(V(...k)); const r = Math.hypot(w.x - C.x, w.z - C.z);
      const dentro = Math.hypot(ch.position.x - C.x, ch.position.z - C.z) < M.raio; /* lado de lá = dentro da curva */
      const falta = dentro ? r + PR + 0.03 - (M.raio - M.largura / 2) : (M.raio + M.largura / 2) - (r - PR - 0.03); pior = Math.max(pior, falta); }
    if (pior <= 0) break;
    const d = V(ch.position.x - C.x, 0, ch.position.z - C.z).normalize(); const dentro = Math.hypot(ch.position.x - C.x, ch.position.z - C.z) < M.raio;
    const mv = d.multiplyScalar(dentro ? -pior : pior); ch.position.add(mv); cadeira.position.add(mv); recuo += pior;
  }
  return recuo;
}
export function moverSuporte(amb) { const M = amb.pecas.mesa.userData; const p = amb.marcas.ladraoSentado.pos; const q = M.noTampo(Math.atan2(p.x, p.z + M.raio) / 0.4, SUPORTE_FL); amb.pecas.suporteLadrao.position.set(q.x, q.y, q.z); return q; }

/* menor y (mundo) das malhas de um grupo, sem os contornos */
const _v = V();
export function menorY(obj) { obj.updateMatrixWorld(true); let m = Infinity; obj.traverse(o => { if (!o.isMesh || o.name === 'outline' || !o.visible) return; const p = o.geometry.attributes.position; for (let i = 0; i < p.count; i++) { _v.fromBufferAttribute(p, i).applyMatrix4(o.matrixWorld); if (_v.y < m) m = _v.y; } }); return m; }
/* quaternion de mundo de uma mão do worker2 pela base: eixo y (dedos) e eixo z dados no mundo */
export function qBase(y, z) { const Y = y.clone().normalize(), Zt = z.clone().sub(Y.clone().multiplyScalar(z.dot(Y))).normalize(), X = V().crossVectors(Y, Zt); return new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(X, Y, Zt)); }

/* Mãos do ladrão (worker2) no mundo: H = { c: centro (mundo), q: quaternion (mundo) } e L = o mesmo para a luva -x.
   apoio = { H: y, L: y } encosta a parte mais baixa da mão nessa altura (duas passadas de medida). */
/* braço do worker2 (tubo que estica): avisa no console se o pulso passar do comprimento do braço (0,64 no tronco) */
export const ALCANCE_W2 = 0.64; let avisos = 0;
export function alcance(w, lado) { const d = Math.hypot(w[0] - lado * 0.28, w[1] - 1.46, w[2]); if (d > ALCANCE_W2 && avisos++ < 5) console.warn(`braço ${lado > 0 ? '+x' : '-x'} esticado: ${d.toFixed(3)}`); window.ESTICADO = Math.max(window.ESTICADO || 0, d); return d; }
export function maosLadrao(ch, H, L, apoio = {}) {
  const u = ch.userData, [lg, Hm] = u.luvas; const c = { H: H.c.clone(), L: L.c.clone() };
  const aplica = () => { const cH = paraUi(ch, c.H), cL = paraUi(ch, c.L); const wH = pulsoDoCentro(cH, 1), wL = pulsoDoCentro(cL, -1); alcance(wH, 1); alcance(wL, -1); u.arms(wH, wL, giroNoTronco(ch, H.q), giroNoTronco(ch, L.q)); };
  aplica();
  for (let i = 0; i < 2 && (apoio.H !== undefined || apoio.L !== undefined); i++) {
    if (apoio.H !== undefined) c.H.y += apoio.H - menorY(Hm); if (apoio.L !== undefined) c.L.y += apoio.L - menorY(lg); aplica(); }
  return c;
}
export { uiDe };

let amb, M, idoso, coco, sIdoso, sCoco, faIdoso, faCoco;
const CIMA = V(0, 1, 0);
export const fa = (p) => Math.atan2(p.x, p.z + M.raio) / 0.4;

/* ponto do tampo perto da borda (fl), deslocado lateralmente dx metros a partir do ângulo fa */
export const noTampo = (fa, fl, dx = 0) => M.noTampo(fa + dx / (M.raio * 0.4), fl); /* 1 unidade de fa = 0,4 rad do arco (mesa de 0,9 rad) */
/* palma na coxa (boneco sentado): ponto no meio da coxa, em cima do tecido */
function pontoCoxa(ch, s, lado) { const u = ch.userData, Mm = u.medidas; const a = lado === 'E' ? s.pe : s.pd; const q = [(lado === 'E' ? 1 : -1) * Mm.HX, Mm.QY, 0]; const k = joelhoIK(q, a, Mm.L1, Mm.L2, [0, 0, 1]);
  ch.updateMatrixWorld(true); return u.root.localToWorld(V((q[0] + k[0]) / 2, (q[1] + k[1]) / 2 + Mm.PR * 0.95, (q[2] + k[2]) / 2 + 0.05)); }

/* Compradores do take 42 (também no 43): poses marcadas, respirando */
export function poseCompradores(t) {
  /* idoso: palma +x no tampo (borda de cá), palma -x na coxa */
  { const u = idoso.userData; u.tronco(0.1 + respira(t), 0.05, 0); u.cabeca(0.12, -0.1 + 0.03 * Math.sin(t * 1.5), 0);
    const pE = palmaNoPonto(idoso, 'E', noTampo(faIdoso, 0.06, -0.22), CIMA, CFG_BONECO), pD = palmaNoPonto(idoso, 'D', pontoCoxa(idoso, sIdoso, 'D'), CIMA, CFG_BONECO);
    u.arms(pE.pulso, pD.pulso, pE.palma, pD.palma); }
  /* chapéu-coco: as duas palmas no tampo, na borda de lá */
  { const u = coco.userData; u.tronco(0.14 + respira(t), 0, 0);
    const pE = palmaNoPonto(coco, 'E', noTampo(faCoco, 0.97, 0.2), CIMA, CFG_BONECO), pD = palmaNoPonto(coco, 'D', noTampo(faCoco, 0.97, -0.2), CIMA, CFG_BONECO);
    u.arms(pE.pulso, pD.pulso, pE.palma, pD.palma);
    const [x, y] = olharPara(coco, amb.pecas.diamante.position, 0.8); u.cabeca(x, y + 0.02 * Math.sin(t * 1.2), 0); }
}

/* monta a sala com os dois compradores sentados; devolve { amb, E, P, idoso, coco, M } */
export async function montarSala(scene) {
  const E = await import('../pecas_t37_t52.js'); const P = await import('../pecas_personagens.js');
  amb = E.ambienteSalaCompra(scene); M = amb.pecas.mesa.userData;
  idoso = P.compradorIdoso(); scene.add(idoso); const ci = cadeiraPerto(amb, amb.marcas.compradorIdoso.pos); sIdoso = sentarNaCadeira(P, idoso, ci, amb.pecas.mesa);
  coco = P.compradorCoco(); scene.add(coco); const cc = cadeiraPerto(amb, amb.marcas.compradorChapeu.pos); sCoco = sentarNaCadeira(P, coco, cc, amb.pecas.mesa);
  /* ângulo (fa) do tampo na frente de cada um */
  faIdoso = fa(idoso.position); faCoco = fa(coco.position);
  return { amb, E, P, idoso, coco, M };
}



/* Sala com o ladrão disfarçado sentado (cadeira da marca ladraoSentado, lupa no olho) e o guarda de pé atrás dele
   (marca guardaEmPe, girado 0,45 rad para o ladrão), suporte do ladrão movido para o alcance dele (SUPORTE_LADRAO);
   o brilho do take 42 fica apagado. Devolve { amb, E, P, lad, guarda, assento, M, R } — R(v) leva um ponto do espaço do
   ladrão sentado (metros, origem no chão sob a cadeira, +z para a frente dele) para o mundo. */
export async function montarSalaLadrao(scene) {
  const E = await import('../pecas_t37_t52.js'); const P = await import('../pecas_personagens.js');
  const a = E.ambienteSalaCompra(scene); const Mm = a.pecas.mesa.userData; moverSuporte(a); a.pecas.brilho.visible = false;
  const lad = P.ladraoFigurino({ figurino: 'terno' }); scene.add(lad); lad.userData.lupa(true);
  const cad = cadeiraPerto(a, a.marcas.ladraoSentado.pos), p0 = cad.position.clone();
  const assento = sentarNaCadeira(P, lad, cad, a.pecas.mesa);
  /* o guarda recua junto com a cadeira (mesma distância do ladrão que a marca dá) */
  const guarda = P.guarda(); scene.add(guarda); guarda.position.copy(a.marcas.guardaEmPe.pos).add(cad.position.clone().sub(p0)); guarda.rotation.y = 0.45;
  const R = (v) => v.clone().applyAxisAngle(V(0, 1, 0), lad.rotation.y).add(lad.position);
  return { amb: a, E, P, lad, guarda, assento, M: Mm, R };
}
/* guarda de pé: respira, braços ao lado do corpo, cabeça e olhos no alvo (mundo) */
export function guardaOlhando(g, alvo, t) { const u = g.userData; u.descanso(); u.tronco(respira(t, 0.7), 0, 0); const [x, y] = olharPara(g, alvo, 0.9); u.cabeca(x, y, 0); u.olhar(0, -0.2); }
/* ladrão sentado: pés no chão (sentar), tronco com a inclinação dada e respirando */
export function ladraoSentado(lad, assento, t, incl = 0.08) { const u = lad.userData; u.calcado('bota'); u.root.position.y = assento.rootY; u.legs(assento.pe, assento.pd); u.tronco(incl + respira(t), 0, 0); }

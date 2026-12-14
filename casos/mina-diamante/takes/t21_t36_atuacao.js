/* Ajudantes da Atuação dos takes 21 a 36 (caso mina-diamante). Nada aqui é núcleo: abertura da página do take,
   contas de contato (mão num ponto, pé numa superfície, objeto apoiado), trajetos de voo e queda, usadas pelas
   páginas t21.js a t36.js. Reaproveita os ajudantes dos takes 2 e 3 (t02_t03_atuacao.js) sem mudá-los.

   Conferência sem desenhar: cada página expõe window.contatos(t) -> { nome: folga em metros } (folga > 0 = afastado,
   < 0 = dentro), para o relatório de contatos; ?vista=px,py,pz,tx,ty,tz,fov fixa uma câmera de close. */
import { THREE, lerp, clamp, aplicarEstilo } from '../../../nucleo/core.js';
import { criarPalco } from '../../../nucleo/palco.js';
import { caminhoDeCamera } from '../../../nucleo/camera.js';
import { blocosDeLegenda, desenharLegenda, carregarFonte } from '../../../nucleo/legenda.js';
import { TOON, LEGENDA, FONTE } from '../estilo.js';
import { carregarCamera, vistaFixa, malhasDe, palmaNoPonto, peNoRoot } from './t02_t03_atuacao.js';
export { malhasDe, palmaNoPonto, peNoRoot };
export const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
export const sm = (x) => { x = clamp(x); return x * x * (3 - 2 * x); };
export const seg = (t, a, b) => sm((t - a) / (b - a));
export const lin = (t, a, b) => clamp((t - a) / (b - a));
export const L3 = (a, b, k) => [lerp(a[0], b[0], k), lerp(a[1], b[1], k), lerp(a[2], b[2], k)];
/* ângulo de a para b pelo caminho mais curto */
export const giro = (a, b, k) => { let d = ((b - a) % (Math.PI * 2) + Math.PI * 3) % (Math.PI * 2) - Math.PI; return a + d * k; };

/* Abre a página do take: estilo, fonte (antes das peças: placas desenham texto), peças, câmera do papel Câmera
   (tNN_camera.js; enquanto não existe, a provisória da página, só para os quadros de teste), palco e legenda. */
export async function abrirTake(nn, duracao, provisoria) {
  aplicarEstilo(TOON); await carregarFonte(FONTE.nome, FONTE.url, FONTE.peso); await document.fonts.ready;
  const A = await import('../pecas.js'); const S = await import('../pecas_t21_t36.js');
  const P = await import('../pecas_personagens.js'); const SC = await import('../pecas_cenarios.js');
  const CAMD = await carregarCamera(new URL(`./t${nn}_camera.js`, import.meta.url).href, { DURACAO: duracao, ...provisoria });
  const DUR = duracao;
  const palco = criarPalco({ fov: CAMD.FOV[0] });
  const CAM = vistaFixa() || caminhoDeCamera(CAMD.TECLAS, { duracao: CAMD.DURACAO ?? duracao, fov: CAMD.FOV });
  const txt = await (await fetch(new URL(`../narracao/t${nn}_palavras.txt`, import.meta.url))).text();
  const CHUNKS = blocosDeLegenda(txt, DUR, LEGENDA);
  const legenda = (c, t) => desenharLegenda(c, palco.W, palco.H, CHUNKS, t, LEGENDA);
  return { A, S, P, SC, scene: new THREE.Scene(), DUR, CAM, camProvisoria: CAMD.provisoria, ...palco, legenda };
}

/* ---------------- ladrão (worker2: mão H no lado +x, luva lg no lado -x) ---------------- */
/* ponto do mundo -> espaço do root do personagem (antes da escala), onde legs() e pulsoPara() recebem os pontos */
export function paraRaiz(ch, p) { ch.updateMatrixWorld(true); return ch.userData.root.worldToLocal(p.clone()); }
/* ponto local de um objeto (cabeça, mão...) -> espaço do root */
export function localParaRaiz(ch, obj, p) { ch.updateMatrixWorld(true); return ch.userData.root.worldToLocal(obj.localToWorld(p.clone())); }
/* cópia da regra de cotovelo do worker2 (pecas.js), para achar o pulso da luva -x que põe a luva num ponto */
const cotovelo = (sh, w, side) => { const m = [(sh[0] + w[0]) / 2, (sh[1] + w[1]) / 2, (sh[2] + w[2]) / 2]; const d = Math.hypot(w[0] - sh[0], w[1] - sh[1], w[2] - sh[2]); const b = Math.max(0, 0.5 - d) * 0.6 + 0.03; return [m[0] + side * b, m[1] - b * 0.7, m[2] - b * 0.15]; };
/* pulso que põe o centro da mão no alvo (alvo no espaço do root). lado 'E' = mão H (+x), 'D' = luva lg (-x). */
export function pulsoMao(u, lado, alvo) {
  if (lado === 'E') return u.pulsoPara(alvo, [0, 0, 0], 'mao');
  const a = V(...u.paraTronco(alvo)); const SH = [-0.28, 1.46, 0]; let dir = a.clone().sub(V(...SH)).normalize(); let w = a.clone();
  for (let i = 0; i < 6; i++) { w = a.clone().addScaledVector(dir, -0.08); const e = cotovelo(SH, w.toArray(), -1); dir = w.clone().sub(V(...e)).normalize(); }
  return w.toArray();
}
/* pose de descanso viva do ladrão (pés no chão, respira, braços ao lado do corpo) */
export const MAO_BAIXO = [0, 0, Math.PI];
export function ladraoEmPe(u, t, o = {}) {
  u.calcado('bota'); u.root.position.y = 0; u.legs([0.17, 0.121, 0], [-0.17, 0.121, 0]);
  u.tronco(0.015 * Math.sin(t * 4.2) + (o.inclina ?? 0), o.torce ?? 0, 0.008 * Math.sin(t * 2.3));
  u.arms([0.38, 0.84 + 0.006 * Math.sin(t * 5), 0.06], [-0.38, 0.84 + 0.006 * Math.sin(t * 5 + 1), 0.06], MAO_BAIXO, MAO_BAIXO);
}
/* centros das mãos no mundo: H (+x) e lg (-x) */
export function maosNoMundo(ch) { ch.updateMatrixWorld(true); const [lg, H] = ch.userData.luvas; return { E: H.getWorldPosition(V()), D: lg.getWorldPosition(V()) }; }

/* ---------------- superfícies reais ---------------- */
const RC = new THREE.Raycaster();
/* altura da superfície logo abaixo de p (raio de cima para baixo contra as malhas), ou null */
export function superficieAbaixo(malhas, p, acima = 0.6) {
  RC.set(V(p.x, p.y + acima, p.z), V(0, -1, 0)); RC.near = 0; RC.far = acima + 3;
  const h = RC.intersectObjects(malhas, false)[0]; return h ? h.point.clone() : null;
}
/* distância de p até a superfície mais próxima pelas 14 direções (positiva fora, aproximada): para o relatório */
const DIRS = [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1], [1, 1, 1], [1, 1, -1], [1, -1, 1], [1, -1, -1], [-1, 1, 1], [-1, 1, -1], [-1, -1, 1], [-1, -1, -1]].map(d => V(...d).normalize());
export function folga(malhas, p, r = 0) { let best = Infinity; for (const d of DIRS) { RC.set(p, d); RC.near = 0; RC.far = 3; const h = RC.intersectObjects(malhas, false)[0]; if (h) best = Math.min(best, h.distance); } return best === Infinity ? null : +(best - r).toFixed(4); }
/* menor y das malhas de um objeto (para apoiar no chão) */
export function menorY(obj) { obj.updateMatrixWorld(true); let m = Infinity; const v = V(); obj.traverse(o => { if (!o.isMesh || o.name === 'outline' || !o.visible) return; const p = o.geometry.attributes.position; for (let i = 0; i < p.count; i += 3) { v.fromBufferAttribute(p, i).applyMatrix4(o.matrixWorld); if (v.y < m) m = v.y; } }); return m; }
/* sobreposição de duas caixas (metros; > 0 = sobrepostas) */
export function sobreposicao(a, b) { const A = new THREE.Box3().setFromObject(a), B = new THREE.Box3().setFromObject(b); const I = A.clone().intersect(B); if (I.isEmpty()) return 0; const s = I.getSize(V()); return +Math.min(s.x, s.y, s.z).toFixed(4); }

/* ---------------- trajetos ---------------- */
/* trajeto por teclas [[t, [x,y,z]], ...] numa curva Catmull-Rom; devolve (t) -> Vector3 (fora das teclas, fica na ponta) */
export function trajeto(teclas) {
  const c = new THREE.CatmullRomCurve3(teclas.map(k => V(...k[1])), false, 'centripetal'); const n = teclas.length;
  return (t) => { if (t <= teclas[0][0]) return V(...teclas[0][1]); if (t >= teclas[n - 1][0]) return V(...teclas[n - 1][1]);
    let i = 0; while (t > teclas[i + 1][0]) i++; const u = (t - teclas[i][0]) / (teclas[i + 1][0] - teclas[i][0]); return c.getPoint((i + u) / (n - 1)); };
}
/* pombo voando por um trajeto: corpo apontado para onde vai, asas batendo, pernas recolhidas */
export function pomboVoando(pb, tr, t, o = {}) {
  const p = tr(t), q = tr(t + 0.03); const d = q.clone().sub(p); pb.position.copy(p);
  if (d.lengthSq() > 1e-8) pb.rotation.set(0, Math.atan2(d.x, d.z), 0);
  const u = pb.userData; u.asas(1, 0.2 + 0.7 * Math.sin(t * (o.bate ?? 34))); u.pernas(o.pernas ?? 1); u.corpo(o.corpo ?? 0.35); u.cabeca(-0.2, 0, 0);
}
/* pombo pousado: asas dobradas, pernas em pé */
export function pomboParado(pb, t, o = {}) { const u = pb.userData; u.asas(0, 0); u.pernas(0); u.corpo(o.corpo ?? 0); u.cabeca(o.cx ?? 0, (o.cy ?? 0) + 0.15 * Math.sin(t * 3.1) * (o.mexe ?? 1), 0); }

/* ---------------- sistemas da sala da máquina (takes 28, 29 e 34) [I-12] ---------------- */
/* Queda de pedras da calha de despejo: as pedras saem da boca uma a cada INTERVALO s e caem na vertical, TODAS a
   VEL_QUEDA m/s (queda em câmera lenta, como na referência, onde as pedras quase param no quadro); o diamante é só
   mais um item da fila, na mesma regra. Ao chegar no monte da caçamba a pedra para e fica (o monte cresce); a altura
   do monte vem da própria caçamba (userData.monte), passada em superficie(x, z) no mundo.
   A mesma regra vale nos takes 28 e 29: a fase da fila (tDiamante = instante em que o diamante saiu da boca) é de cada
   take, escolhida para o diamante estar logo abaixo do feixe no take 28 e na altura dos bocais no 29. */
export const VEL_QUEDA = 0.25, INTERVALO = 0.9;
export function quedaDePedras(A, scene, { boca, tDiamante, superficie = () => 0.97, n = 14 }) {
  let s = 91; const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
  const itens = [];
  for (let k = -n; k <= n; k++) { if (k === 0) continue; const rr = 0.075 + r() * 0.06; const m = A.rock(rr, A.C.rock, 400 + k + n); scene.add(m);
    itens.push({ m, t0: tDiamante + k * INTERVALO, dx: (r() - 0.5) * 0.36, dz: (r() - 0.5) * 0.4, rr, rot: [r() * 6, r() * 6, 0], espalha: (r() - 0.5) * 0.5 }); }
  for (const it of itens) it.pouso = superficie(boca.x + it.dx + it.espalha, boca.z + it.dz) + it.rr * 0.7;
  /* posição de um item da fila no instante t (null = ainda dentro da calha) */
  const pos = (it, t) => { const y = boca.y - 0.15 - VEL_QUEDA * (t - it.t0); if (y > boca.y - 0.1) return null;
    if (y <= it.pouso) return V(boca.x + it.dx + it.espalha, it.pouso, boca.z + it.dz); return V(boca.x + it.dx, y, boca.z + it.dz); };
  const atualizar = (t) => { for (const it of itens) { const p = pos(it, t); it.m.visible = !!p; if (p) { it.m.position.copy(p); it.m.rotation.set(it.rot[0] + 0.6 * (t - it.t0), it.rot[1], 0); } } };
  /* o diamante, na mesma regra (sem espalhar no monte) */
  const diamante = (t) => pos({ t0: tDiamante, dx: 0, dz: 0.12, pouso: superficie(boca.x, boca.z + 0.12) + 0.04, espalha: 0 }, t);
  return { itens, pos, atualizar, diamante };
}
/* Calha inclinada: tudo o que cai nela escorrega com a mesma aceleração ESCORREGA (m/s², ao longo da calha), a partir da
   velocidade com que entra. s(t) = distância percorrida desde a entrada. */
export const ESCORREGA = 8;
export const escorregar = (v0, dt) => v0 * dt + ESCORREGA * dt * dt / 2;
/* Lugar da lata de aço (takes 34 e 35): a lata é mais alta que a ponta da calha inclinada; para a calha entrar pela
   fenda da tampa, a lata fica afundada no piso (topo da tampa 2 cm abaixo da ponta da calha) e girada -45 graus, com o
   centro deslocado para a fenda (raio 0,2 m na tampa) ficar sob a ponta da calha. */
export function lugarDaLata(pc) {
  const ci = pc.calhaInclinada, lu = pc.lata.userData; ci.updateMatrixWorld(true);
  const ponta = ci.localToWorld(ci.userData.ponta.clone()), giro = -Math.PI / 4;
  const fl = lu.fenda.clone().applyAxisAngle(V(0, 1, 0), giro);
  return { pos: V(ponta.x - fl.x, ponta.y - 0.02 - 0.02 - 0.05 - lu.altura, ponta.z - fl.z), giro, ponta };
}

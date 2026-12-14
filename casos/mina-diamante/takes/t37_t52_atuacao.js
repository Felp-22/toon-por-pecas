/* Ajudantes da Atuação dos takes 37 a 52 (caso mina-diamante). Nada aqui é núcleo: são a montagem comum da página
   do take e as contas de contato do ladrão (worker2) e dos personagens de pecas_personagens usadas por t37.js a t52.js.

   Página do take (pagina): carrega a fonte ANTES das peças (placas, monitor, etiqueta e balão desenham texto),
   importa tNN_camera.js (papel Câmera) e, enquanto ele não existe, usa as teclas provisórias da própria página (só
   para os quadros de teste da Atuação; avisa no console). Desenha a legenda com narracao/tNN_palavras.txt, vira os
   planos marcados userData.billboard para a câmera a cada quadro [I-06] e expõe window.frame(t) e window.READY.
   ?vista=px,py,pz,ax,ay,az,fov troca a câmera por uma câmera fixa de conferência; #close:nome usa o close de contato
   definido pela página (o.closes), que segue o ponto de contato. */
import { THREE, lerp, clamp, aplicarEstilo } from '../../../nucleo/core.js';
import { criarPalco } from '../../../nucleo/palco.js';
import { caminhoDeCamera } from '../../../nucleo/camera.js';
import { blocosDeLegenda, desenharLegenda, carregarFonte } from '../../../nucleo/legenda.js';
import { TOON, LEGENDA, FONTE } from '../estilo.js';
import { joelhoIK } from '../pecas.js';

export const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
export const sm = (x) => { x = clamp(x); return x * x * (3 - 2 * x); };
export const seg = (t, a, b) => sm((t - a) / (b - a));
export const mix3 = (a, b, u) => [lerp(a[0], b[0], u), lerp(a[1], b[1], u), lerp(a[2], b[2], u)];
/* entra (0 a 1 de a até a + d) e sai (1 a 0 de b - d até b): para rótulos e balões */
export const entraSai = (t, a, b, d = 0.15) => t < a || t > b ? 0 : Math.min(clamp((t - a) / d), clamp((b - t) / d));

/* Curva monótona por pontos [[t, s], ...] (Fritsch-Carlson): s(t) sem voltar para trás, com velocidade contínua.
   Serve para levar um veículo ou marcador pelo caminho passando nas esquinas nos instantes medidos na ficha. */
export function curvaMonotona(P) {
  const n = P.length, d = [], m = new Array(n).fill(0);
  for (let i = 0; i < n - 1; i++) d.push((P[i + 1][1] - P[i][1]) / (P[i + 1][0] - P[i][0]));
  m[0] = d[0]; m[n - 1] = d[n - 2]; for (let i = 1; i < n - 1; i++) m[i] = d[i - 1] * d[i] <= 0 ? 0 : (d[i - 1] + d[i]) / 2;
  for (let i = 0; i < n - 1; i++) { if (d[i] === 0) { m[i] = m[i + 1] = 0; continue; } const a = m[i] / d[i], b = m[i + 1] / d[i], h = a * a + b * b; if (h > 9) { const k = 3 / Math.sqrt(h); m[i] = k * a * d[i]; m[i + 1] = k * b * d[i]; } }
  return (t) => { if (t <= P[0][0]) return P[0][1]; if (t >= P[n - 1][0]) return P[n - 1][1]; let i = 0; while (t > P[i + 1][0]) i++;
    const h = P[i + 1][0] - P[i][0], u = (t - P[i][0]) / h, u2 = u * u, u3 = u2 * u;
    return (2 * u3 - 3 * u2 + 1) * P[i][1] + (u3 - 2 * u2 + u) * h * m[i] + (-2 * u3 + 3 * u2) * P[i + 1][1] + (u3 - u2) * h * m[i + 1]; };
}
/* direção suavizada ao longo de uma faixa (faixaCaminho.userData.ponto): média da tangente em ±janela m, para o
   veículo virar a esquina sem pular de direção. Devolve o ângulo rotation.y de quem olha +z. */
export function rumo(faixa, s, janela = 3) { const a = faixa.userData.ponto(s - janela).pos, b = faixa.userData.ponto(s + janela).pos; return Math.atan2(b.x - a.x, b.z - a.z); }

async function carregarCamera(url, provisoria) {
  try { const m = await import(url); return { TECLAS: m.TECLAS, FOV: m.FOV, DURACAO: m.DURACAO, provisoria: false }; }
  catch (e) { console.warn(`câmera provisória (sem ${url.split('/').pop()})`); return { ...provisoria, provisoria: true }; }
}
function vistaFixa() {
  const v = new URLSearchParams(location.search).get('vista'); if (!v) return null; const n = v.split(',').map(Number);
  return (camera) => { camera.position.set(n[0], n[1], n[2]); camera.lookAt(n[3], n[4], n[5]); camera.fov = n[6] || 30; camera.updateProjectionMatrix(); };
}

/* pagina({ take, duracao, provisoria, montar, quadro, depois }):
   montar(scene) -> roda depois da fonte; quadro(t, camera) -> atua no instante t; depois(ctx, W, H, t) -> gráficos 2D
   (rótulos, balão) antes da legenda. A duração é a da ficha (DURACAO do arquivo de câmera, se existir). */
export async function pagina(o) {
  aplicarEstilo(TOON);
  await carregarFonte(FONTE.nome, FONTE.url, FONTE.peso); await document.fonts.ready;
  const nn = String(o.take).padStart(2, '0');
  const CAMD = await carregarCamera(new URL(`./t${nn}_camera.js`, import.meta.url).href, { DURACAO: o.duracao, ...o.provisoria });
  const DUR = CAMD.DURACAO ?? o.duracao;
  const { W, H, camera, quadro } = criarPalco({ fov: CAMD.FOV ? CAMD.FOV[0] : 40 });
  const CAM = vistaFixa() || caminhoDeCamera(CAMD.TECLAS, { duracao: DUR, fov: CAMD.FOV || [40, 40] });
  const scene = new THREE.Scene();
  /* camNo(t): cópia da câmera do take no instante t (para escolher, contra a câmera real, onde algo entra no quadro) */
  const camNo = (t) => { const c = camera.clone(); CAM(c, t); c.updateMatrixWorld(true); return c; };
  await o.montar(scene, { camNo, DUR });
  const blb = []; scene.traverse(x => { if (x.userData.billboard) blb.push(x); });
  const CHUNKS = blocosDeLegenda(await (await fetch(new URL(`../narracao/t${nn}_palavras.txt`, import.meta.url))).text(), DUR, LEGENDA);
  window.DURACAO = DUR; window.CAMERA_PROVISORIA = CAMD.provisoria;
  /* ?close=nome: câmera de conferência de contato definida pela página (o.closes[nome](t) -> { pos, alvo, fov }),
     posta DEPOIS da atuação (segue o ponto de contato); sem legenda. window.CONTATOS(t) mede os contatos do take. */
  const nomeClose = new URLSearchParams(location.search).get('close') || (location.hash.match(/close:([a-z_]+)/) || [])[1]; /* #close:nome serve com nucleo/quadro.mjs, que corta o '=' do argumento */ const close = nomeClose && o.closes && o.closes[nomeClose];
  if (o.contatos) window.CONTATOS = (t) => { o.quadro(t, camera); scene.updateMatrixWorld(true); return o.contatos(t); };
  window.frame = (t) => {
    CAM(camera, t); o.quadro(t, camera);
    if (close) { scene.updateMatrixWorld(true); const c = close(t); camera.position.copy(c.pos); camera.lookAt(c.alvo); camera.fov = c.fov || 25; camera.updateProjectionMatrix(); }
    scene.updateMatrixWorld(true);
    for (const b of blb) { const qp = b.parent ? b.parent.getWorldQuaternion(new THREE.Quaternion()).invert() : new THREE.Quaternion(); b.quaternion.copy(qp.multiply(camera.quaternion)); }
    return quadro(scene, (cx) => { if (close) return; if (o.depois) o.depois(cx, W, H, t); desenharLegenda(cx, W, H, CHUNKS, t, LEGENDA); });
  };
  window.READY = true;
  return { scene, camera, W, H, DUR };
}

/* ---------------- ladrão (worker2 de pecas.js, via ladrao/ladraoFigurino) ----------------
   Espaços: mundo; root (onde legs() recebe os tornozelos; chão do personagem em pé em y = 0; escala u.escala);
   tronco = userData.pecas.ui (onde arms() recebe os pulsos; ombro +x em [0,28; 1,46; 0], -x em [-0,28; 1,46; 0]).
   Mão +x = grupo H (pegada da biblioteca: palma em concha, objeto em DIA_P); mão -x = luva lg (luvas[0]). */
const SR = [0.28, 1.46, 0], SL = [-0.28, 1.46, 0];
const cotovelo = (sh, w, side) => { const m = [(sh[0] + w[0]) / 2, (sh[1] + w[1]) / 2, (sh[2] + w[2]) / 2]; const d = Math.hypot(w[0] - sh[0], w[1] - sh[1], w[2] - sh[2]); const bend = Math.max(0, 0.5 - d) * 0.6 + 0.03; return [m[0] + side * bend, m[1] - bend * 0.7, m[2] - bend * 0.15]; };
export const uiDe = (ch) => ch.userData.pecas.ui;
export const paraUi = (ch, pMundo) => { ch.updateMatrixWorld(true); return uiDe(ch).worldToLocal(pMundo.clone()); };
export const paraRoot = (ch, pMundo) => { ch.updateMatrixWorld(true); return ch.userData.root.worldToLocal(pMundo.clone()); };
export const doRoot = (ch, p) => { ch.updateMatrixWorld(true); return ch.userData.root.localToWorld(V(...p)); };
/* pulso que põe o centro da mão (H para +x, luva para -x) no ponto c (espaço do tronco): a mão fica a `off` do pulso
   ao longo do antebraço (0,1 para H, 0,08 para a luva), como em worker2.arms */
export function pulsoDoCentro(c, lado) {
  const sh = lado > 0 ? SR : SL, off = lado > 0 ? 0.1 : 0.08; let w = c.clone(), dir = V();
  for (let i = 0; i < 8; i++) { const e = cotovelo(sh, w.toArray(), lado); dir.set(w.x - e[0], w.y - e[1], w.z - e[2]).normalize(); w = c.clone().addScaledVector(dir, -off); }
  return w.toArray();
}
/* giro da mão (Euler no espaço do tronco) para ela ter o quaternion qMundo no mundo */
export function giroNoTronco(ch, qMundo) { ch.updateMatrixWorld(true); const qu = uiDe(ch).getWorldQuaternion(new THREE.Quaternion()).invert(); const q = qu.multiply(qMundo); const e = new THREE.Euler().setFromQuaternion(q); return [e.x, e.y, e.z]; }
/* Mão com o objeto preso numa pose do mundo: obj é filho da mão (segurado [I-07]); dada a matriz de mundo que o
   OBJETO deve ter, devolve { centro, giro } da mão no tronco (para pulsoDoCentro e arms). */
export function maoParaObjeto(ch, mao, obj, matrizObjeto) {
  ch.updateMatrixWorld(true); obj.updateMatrix();
  const Mm = matrizObjeto.clone().multiply(obj.matrix.clone().invert()); /* matriz de mundo da mão */
  const p = V(), q = new THREE.Quaternion(), s = V(); Mm.decompose(p, q, s);
  return { centro: uiDe(ch).worldToLocal(p), giro: giroNoTronco(ch, q) };
}
/* respiração: pequeno sobe-desce do tronco (corpo nunca parado) */
export const respira = (t, k = 1) => 0.012 * k * Math.sin(t * 5.2);

/* pernas do ladrão sentado no chão com os joelhos para cima (sentar com assento 0): devolve tornozelos no root */
export function joelhosParaCima(ch, abre = 0.06) { const M = ch.userData.medidas, esc = ch.userData.escala || 1; const ry = -(M.QY - M.PR) * esc + 0.014; const ay = 0.121 - ry / esc, az = M.L1 * 0.95; return { rootY: ry, pe: [0.12 + abre, ay, az], pd: [-(0.12 + abre), ay, az] }; }

/* Sentado no chão, joelhos para cima, antebraços apoiados nos joelhos (takes 38 a 40): aplica a pose no ladrão.
   o: caido (0..1, ombros caídos e cabeça baixa), t (respiração). O quadril fica no chão (sentar com assento 0) e os
   pés no chão à frente; devolve os joelhos (root) para conferir. */
/* pé do sentado girado para a sola ficar rente ao chão (sem giro, a ponta da bota afundava 1 cm; medido com CONTATOS) */
export const PE_SENTADO = [-0.05, 0, 0];
export function poseSentadoChao(ch, t, o = {}) {
  const u = ch.userData, M = u.medidas, J = joelhosParaCima(ch, 0.07); u.root.position.y = J.rootY; u.calcado('bota'); u.legs(J.pe, J.pd, PE_SENTADO, PE_SENTADO);
  const k = o.caido ?? 1; u.tronco(0.28 * k + 0.1 + respira(t), 0, 0.01 * Math.sin(t * 1.7));
  const joelho = (a, s) => joelhoIK([s * 0.12, M.QY, 0], a, M.L1, M.L2, [0, 0, 1]);
  const kE = joelho(J.pe, 1), kD = joelho(J.pd, -1);
  /* pulso um pouco à frente e acima do joelho (antebraço deitado sobre o joelho, mão pendendo para dentro) */
  const wE = u.paraTronco([kE[0] - 0.02, kE[1] + 0.13, kE[2] + 0.12]), wD = u.paraTronco([kD[0] + 0.02, kD[1] + 0.13, kD[2] + 0.12]);
  u.arms(wE, wD, [1.2, 0, Math.PI - 0.3], [1.2, 0, Math.PI + 0.3]);
  return { joelhos: [kE, kD], J };
}

/* menor y (mundo) das malhas de um grupo, sem contornos; e distância entre dois grupos pelo menor y/maior y */
const _w = new THREE.Vector3();
export function menorYde(obj) { obj.updateMatrixWorld(true); let m = Infinity; obj.traverseVisible(o => { if (!o.isMesh || o.name === 'outline') return; const p = o.geometry.attributes.position; for (let i = 0; i < p.count; i++) { _w.fromBufferAttribute(p, i).applyMatrix4(o.matrixWorld); if (_w.y < m) m = _w.y; } }); return m; }
/* sola das botas/sapatos do ladrão (worker2): menor y das duas botas, em metros */
export function solas(ch) { return ch.userData.botas.map(b => +menorYde(b).toFixed(4)); }
/* câmera de close: olhando o ponto p a d metros, vindo da direção dir (mundo) */
export const closeEm = (p, dir, d = 0.6, fov = 28) => ({ pos: p.clone().add(dir.clone().normalize().multiplyScalar(d)), alvo: p.clone(), fov });

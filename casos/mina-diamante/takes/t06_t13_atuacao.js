/* Ajudantes da Atuação dos takes 6 a 13 (caso mina-diamante). Nada aqui é núcleo: abertura da página do take
   (estilo, fonte, câmera do papel Câmera, palco, legenda) e contas de contato do ladrão (worker2) e dos bonecos
   de pecas_personagens. Reaproveita os ajudantes dos takes 2 e 3 (t02_t03_atuacao.js), sem mudá-los. */
import { THREE, lerp, clamp, aplicarEstilo } from '../../../nucleo/core.js';
import { criarPalco } from '../../../nucleo/palco.js';
import { caminhoDeCamera } from '../../../nucleo/camera.js';
import { blocosDeLegenda, desenharLegenda, carregarFonte } from '../../../nucleo/legenda.js';
import { TOON, LEGENDA, FONTE } from '../estilo.js';
import { V, carregarCamera, vistaFixa } from './t02_t03_atuacao.js';
export * from './t02_t03_atuacao.js';
export { THREE, lerp, clamp };

export const sm = (x) => { x = clamp(x); return x * x * (3 - 2 * x); };
export const seg = (t, a, b) => sm((t - a) / (b - a));
export const L3 = (a, b, k) => [lerp(a[0], b[0], k), lerp(a[1], b[1], k), lerp(a[2], b[2], k)];

/* Abre a página do take NN: estilo e fonte (antes das peças, porque placas desenham texto), teclas do papel Câmera
   (tNN_camera.js; enquanto não existe, a câmera provisória da página, com aviso no console), palco e legenda.
   camEm(t) devolve uma câmera posta no caminho do papel Câmera no instante t (para quem entra "pela borda do quadro"
   e para o que depende de para onde a câmera olha). ?vista=... troca a câmera do quadro por uma de conferência. */
export async function iniciarTake(nn, provisoria) {
  aplicarEstilo(TOON); await carregarFonte(FONTE.nome, FONTE.url, FONTE.peso); await document.fonts.ready;
  const CAMD = await carregarCamera(new URL(`./t${nn}_camera.js`, import.meta.url).href, provisoria);
  const DUR = CAMD.DURACAO ?? provisoria.DURACAO; const FOV = CAMD.FOV || provisoria.FOV;
  const palco = criarPalco({ fov: FOV[0] });
  const caminho = caminhoDeCamera(CAMD.TECLAS, { duracao: DUR, fov: FOV });
  const CAM = vistaFixa() || caminho;
  const camEm = (t) => { const c = new THREE.PerspectiveCamera(FOV[0], palco.W / palco.H, 0.05, 900); caminho(c, t); c.updateMatrixWorld(true); return c; };
  const texto = await (await fetch(`../narracao/t${nn}_palavras.txt`)).text();
  const CHUNKS = blocosDeLegenda(texto, DUR, LEGENDA);
  const legenda = (ctx, t) => desenharLegenda(ctx, palco.W, palco.H, CHUNKS, t, LEGENDA);
  return { ...palco, CAMD, DUR, CAM, camEm, legenda, extras: CAMD };
}
/* quadro de uma câmera: frente (horizontal, normalizada) e direita */
export function eixosCamera(c) { const f = V(); c.getWorldDirection(f); const fh = V(f.x, 0, f.z).normalize(); const d = V().crossVectors(fh, V(0, 1, 0)).normalize(); return { pos: c.position.clone(), f, fh, d }; }
/* ponto do mundo -> fração do quadro (x, y), para rótulos presos ao mundo */
export function naTela(p, camera) { const v = p.clone().project(camera); return { x: (v.x + 1) / 2, y: (1 - v.y) / 2, frente: v.z < 1 }; }

/* ---------------- ladrão (worker2 com pernaExtra) ---------------- */
/* cotovelo e mãos do worker2, com as mesmas fórmulas da peça (pecas.js), para pôr o CENTRO de uma mão num alvo.
   lado +1 = mão H (+x, esquerda dele, a da pegada); lado -1 = luva lg (-x). ext = distância pulso -> centro da mão
   (H: 0,1; lg: 0,08). alvo no espaço do TRONCO. */
export const OMBRO_W2 = { 1: [0.28, 1.46, 0], '-1': [-0.28, 1.46, 0] };
export function cotoveloW2(sh, w, s) { const m = [(sh[0] + w[0]) / 2, (sh[1] + w[1]) / 2, (sh[2] + w[2]) / 2]; const d = Math.hypot(w[0] - sh[0], w[1] - sh[1], w[2] - sh[2]); const b = Math.max(0, 0.5 - d) * 0.6 + 0.03; return [m[0] + s * b, m[1] - b * 0.7, m[2] - b * 0.15]; }
export function pulsoW2(alvo, s, ext = s > 0 ? 0.1 : 0.08) {
  const sh = OMBRO_W2[s]; const a = V(...alvo); let dir = a.clone().sub(V(...sh)).normalize(); let w = a.clone().sub(dir.clone().multiplyScalar(ext));
  for (let i = 0; i < 8; i++) { const e = cotoveloW2(sh, w.toArray(), s); dir = w.clone().sub(V(...e)).normalize(); w = a.clone().sub(dir.multiplyScalar(ext)); }
  return w.toArray();
}
/* Euler (XYZ) de uma base ortonormal X, Y, Z, no espaço do pai */
export function eulerDeBase(X, Y, Z) { return new THREE.Euler().setFromRotationMatrix(new THREE.Matrix4().makeBasis(X, Y, Z)).toArray().slice(0, 3); }
/* giro (Euler no espaço do tronco) que deixa um objeto com o quaternion qMundo */
export function giroNoTronco(ch, qMundo) { const ui = ch.userData.upper.children[0]; ch.updateMatrixWorld(true); const qi = ui.getWorldQuaternion(new THREE.Quaternion()).invert(); return new THREE.Euler().setFromQuaternion(qi.multiply(qMundo.clone())).toArray().slice(0, 3); }
export const paraTroncoMundo = (ch, p) => { const ui = ch.userData.upper.children[0]; ch.updateMatrixWorld(true); return ui.worldToLocal(p.clone()); };
export const dirTroncoMundo = (ch, d) => { const ui = ch.userData.upper.children[0]; ch.updateMatrixWorld(true); const q = ui.getWorldQuaternion(new THREE.Quaternion()).invert(); return d.clone().applyQuaternion(q); };
export const troncoParaMundo = (ch, p) => { const ui = ch.userData.upper.children[0]; ch.updateMatrixWorld(true); return ui.localToWorld(V(...p)); };

/* respiração e balanço leves (corpo nunca parado) */
export const respira = (t, f = 1) => ({ x: 0.012 * Math.sin(t * 2.3 * f), y: 0.015 * Math.sin(t * 1.3 * f + 1), z: 0.01 * Math.sin(t * 1.7 * f + 2) });

/* Rótulo vermelho (mesma caixa de REVISTA): entra crescendo em 0,1 s a partir de `de` */
export const entrada = (t, de, dura = 0.12) => clamp((t - de) / dura);

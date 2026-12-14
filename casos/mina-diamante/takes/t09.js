/* Take 9 do caso mina-diamante: "tranca." (0,8 s). Papel Atuação.
   Saída do posto (ambienteSaidaPosto), no pórtico. As portas de vidro (portasVidro, na boca do pórtico do lado da
   fila, z = 4,78) fecham deslizando das laterais de 0,03 a 0,12 s. O ladrão vem andando para o pórtico (para -z) e
   para logo atrás do vidro em 0,3 s: o caminho dele é cortado pelas portas (é o vidro que muda o mundo; ele não
   toca nada). Depois fica parado, assustado: boca em "o", recua um pouco o tronco no tranco e respira rápido.
   Andar: passada() com a fase tirada da distância andada (pé de apoio sem escorregar); ele chega em 0,3 s com a fase
   em 1,0 (os dois pés no chão) e de 0,3 a 0,5 s fecha os pés.
   Parada: 0,42 m antes do plano das portas (corpo e bico da bota sem encostar no vidro). Desvio da marca ladraoT09
   (z = 7,6): ali ele ficaria 2,8 m atrás das portas, e a ficha e a revisão da fase A (correção 11) pedem o ladrão
   logo atrás do vidro. Ele parte de 0,18 m antes da parada (andar normal, 1,2 m/s, freando).
   Sistema "alarme" [I-12]: o quadro inteiro fica vermelho a cada 0,1 s (vermelho em 0,1; 0,3; 0,5; 0,7 s), com a luz
   do topo do pórtico no mesmo ritmo. Câmera: t09_camera.js (papel Câmera). */
import { THREE, V, iniciarTake, seg, clamp, sm, respira } from './t06_t13_atuacao.js';
const PROVISORIA = { DURACAO: 0.8, FOV: [56, 56], TECLAS: [[0, [0.8, 1.2, 3.0], [0.45, 1.2, 8.0]], [0.8, [0.78, 1.2, 3.12], [0.45, 1.2, 8.0]]] };
const K = await iniciarTake('09', PROVISORIA);
const { camera, quadro, CAM, W, H } = K;
const N = await import('../pecas_t06_t20.js'); const P = await import('../pecas_personagens.js');

const scene = new THREE.Scene();
const M = N.ambienteSaidaPosto(scene, { portas: 0 }); const mk = M.marcas, pc = M.pecas;
pc.portas.visible = true;
const lad = P.ladraoFigurino(); scene.add(lad); const u = lad.userData; lad.rotation.y = Math.PI;
const ESC = u.escala, PASSO = 0.8 * ESC; /* m andados por ciclo de passada */
const Z_PARA = pc.portas.position.z + 0.42, F0 = 0.73, D = (1 - F0) * PASSO, T_PARA = 0.3;
const MAO_BAIXO = [0, 0, Math.PI];
/* distância andada até t (freando até parar em T_PARA) */
const andado = (t) => { const k = clamp(t / T_PARA); return D * (1 - (1 - k) * (1 - k)); };

function atuar(t) {
  const d = andado(t); lad.position.set(mk.ladraoT09.pos.x, 0, Z_PARA + D - d);
  const f = P.passada(F0 + d / PASSO, { quadrilX: 0.17, tornozelo: 0.121, passo: 0.2 });
  const fecha = seg(t, T_PARA, 0.5); const PE = [0.17, 0.121, 0], PD = [-0.17, 0.121, 0];
  const pe = f.pe.map((v, i) => v + (PE[i] - v) * fecha), pd = f.pd.map((v, i) => v + (PD[i] - v) * fecha);
  u.calcado('bota'); u.legs(pe, pd);
  /* tranco ao parar e respiração rápida de susto */
  const tranco = Math.sin(Math.PI * clamp((t - 0.22) / 0.3)); const r = respira(t, 2.2);
  u.tronco(0.05 * (1 - fecha) - 0.07 * tranco + r.x, r.y, r.z);
  /* braços balançam no andar e caem ao lado do corpo, um pouco abertos */
  const bE = [0.4, 0.86, 0.06], bD = [-0.4, 0.86, 0.06];
  const wE = f.pulsoE.map((v, i) => v + (bE[i] - v) * fecha), wD = f.pulsoD.map((v, i) => v + (bD[i] - v) * fecha);
  u.arms(wE, wD, MAO_BAIXO, MAO_BAIXO);
  const susto = seg(t, 0.2, 0.32);
  u.cabeca(-0.05 * susto + 0.01 * Math.sin(t * 9), 0, 0); u.olhar(0, 0.2 * susto);
  if (susto > 0.05) u.boca(0.75 * susto, 0, 0); else u.boca(0, 0, 0);
  pc.portas.userData.fechar(1 - Math.pow(1 - clamp((t - 0.03) / 0.09), 2));
}
const vermelho = (t) => (Math.floor(t / 0.1 + 1e-6) % 2 === 1 ? 1 : 0);
window.frame = (t) => {
  CAM(camera, t); atuar(t); const a = vermelho(t); pc.portico.userData.luz(a ? '#ff3a2c' : '#3ad35a');
  return quadro(scene, (c) => { N.desenharAlarme(c, W, H, a); K.legenda(c, t); });
};
/* folga (m) entre a frente do ladrão e o vidro */
window.medir = (ts) => ts.split(';').map(Number).map(t => { window.frame(t); lad.updateMatrixWorld(true); const b = new THREE.Box3().setFromObject(lad); return { t, folgaVidro_cm: +((b.min.z - (pc.portas.position.z + 0.03)) * 100).toFixed(1), z: +lad.position.z.toFixed(3) }; });
window.READY = true;

/* Ajudantes da Atuação dos takes 2 e 3 (caso mina-diamante). Nada aqui é núcleo: são contas de contato
   (palma numa superfície real, pé parado no mundo, olhar para a câmera) usadas pelas páginas t02.js e t03.js. */
import { THREE, lerp, clamp } from '../../../nucleo/core.js';
import { joelhoIK } from '../pecas.js';
export const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);

/* Teclas de câmera do papel Câmera (tNN_camera.js). Enquanto o arquivo não existe, usa as teclas provisórias da
   própria página (só para os quadros de teste da Atuação) e avisa no console. ?vista=px,py,pz,tx,ty,tz,fov fixa
   uma câmera de conferência (close de contato). */
export async function carregarCamera(url, provisoria) {
  try { const m = await import(url); return { TECLAS: m.TECLAS, FOV: m.FOV, DURACAO: m.DURACAO, provisoria: false }; }
  catch (e) { console.warn(`câmera provisória (sem ${url.split('/').pop()})`); return { ...provisoria, provisoria: true }; }
}
export function vistaFixa() {
  const v = new URLSearchParams(location.search).get('vista'); if (!v) return null; const n = v.split(',').map(Number);
  return (camera) => { camera.position.set(n[0], n[1], n[2]); camera.lookAt(n[3], n[4], n[5]); camera.fov = n[6] || 30; camera.updateProjectionMatrix(); };
}

/* espaço do tronco (onde arms() recebe os pulsos) e espaço do root (onde legs() recebe os tornozelos) */
export const tronco = (ch) => ch.userData.upper.children[0];
export function paraTronco(ch, p) { ch.updateMatrixWorld(true); return tronco(ch).worldToLocal(p.clone()); }
export function paraRoot(ch, p) { ch.updateMatrixWorld(true); return ch.userData.root.worldToLocal(p.clone()); }
export function direcaoParaTronco(ch, d) { ch.updateMatrixWorld(true); const q = tronco(ch).getWorldQuaternion(new THREE.Quaternion()).invert(); return d.clone().applyQuaternion(q); }

/* Superfície real de um personagem: raio de fora para dentro contra as malhas (sem os contornos). Devolve o ponto e
   a normal (mundo) da primeira face atingida, ou null. */
const RC = new THREE.Raycaster();
export function malhasDe(obj, filtro = () => true) { const out = []; obj.traverse(o => { if (o.isMesh && o.name !== 'outline' && o.visible && filtro(o)) out.push(o); }); return out; }
export function superficie(malhas, origem, dir) {
  RC.set(origem, dir.clone().normalize()); RC.near = 0; RC.far = 5;
  const h = RC.intersectObjects(malhas, false).find(x => x.face); if (!h) return null;
  const n = h.face.normal.clone().transformDirection(h.object.matrixWorld); if (n.dot(dir) > 0) n.negate();
  return { p: h.point.clone(), n, obj: h.object };
}

/* Palma encostada num ponto (boneco de pecas_personagens: guarda e trabalhadores). alvo e normal no MUNDO; devolve
   o pulso e a direção da palma no espaço do tronco, para arms(). A palma (esfera achatada, centro a 0,058 k do pulso
   ao longo do antebraço, meia espessura 0,034 k) fica com a face sobre o ponto. folga > 0 afasta (mão chegando). */
export function palmaNoPonto(ch, lado, alvo, normal, cfg, folga = 0) {
  const s = lado === 'E' ? 1 : -1; const sh = V(...ch.userData.ombros[lado === 'E' ? 1 : 0]);
  const esc = ch.userData.escala || 1; const a = paraTronco(ch, alvo), n = direcaoParaTronco(ch, normal).normalize();
  const k = cfg.maoK, centro = a.clone().addScaledVector(n, 0.056 * k * 0.6 + folga / esc);
  let Y = centro.clone().sub(sh).normalize(), w = centro.clone();
  for (let i = 0; i < 8; i++) { w = centro.clone().addScaledVector(Y, -0.058 * k); const e = V(...joelhoIK(sh.toArray(), w.toArray(), cfg.braco1, cfg.braco2, [s * 0.35, -0.25, -1])); Y = w.clone().sub(e).normalize(); }
  return { pulso: w.toArray(), palma: n.clone().negate().toArray() };
}
/* distância (mundo) entre a face da palma e a superfície: >0 = folga, <0 = dentro. Para o relatório de contatos. */
export function folgaPalma(ch, lado, malhas) {
  const m = ch.userData.maos[lado === 'E' ? 1 : 0]; ch.updateMatrixWorld(true);
  const palma = m.g.children[0].children.find(o => o.isMesh && o.geometry.type === 'SphereGeometry' && Math.abs(o.scale.z - 0.6) < 1e-3);
  const c = palma.getWorldPosition(V()); const z = V(0, 0, 1).applyQuaternion(palma.getWorldQuaternion(new THREE.Quaternion())).normalize();
  const r = palma.geometry.parameters.radius * palma.getWorldScale(V()).z;
  const h = superficie(malhas, c.clone().addScaledVector(z, -0.3), z); if (!h) return null;
  return h.p.distanceTo(c) - r;
}

/* cabeça e olhos virados para um ponto do mundo (limites para não quebrar o pescoço) */
export function olharPara(ch, alvo, peso = 1, lim = [0.9, 0.5]) {
  const head = ch.userData.head; ch.updateMatrixWorld(true);
  const l = head.parent.worldToLocal(alvo.clone()).sub(head.position);
  const yaw = clamp(Math.atan2(l.x, l.z), -lim[0], lim[0]), pitch = clamp(-Math.atan2(l.y, Math.hypot(l.x, l.z)), -lim[1], lim[1]);
  return [pitch * peso, yaw * peso];
}

/* tornozelo e giro do pé dados no MUNDO -> espaço do root (para legs) */
export function peNoRoot(ch, p, giroMundo = 0) { const l = paraRoot(ch, p); return { a: l.toArray(), r: [0, giroMundo - ch.rotation.y, 0] }; }
export const mix3 = (a, b, u) => [lerp(a[0], b[0], u), lerp(a[1], b[1], u), lerp(a[2], b[2], u)];

/* Sistema da cava dos takes 38 a 41 e 52 (caso mina-diamante, papel Atuação).
   "Caminhões da cava" (uma regra [I-12]): todo caminhão basculante de ambienteCava anda no próprio degrau, em
   círculo, no meio do piso do degrau, a 6 m/s, no sentido em que está virado; nenhum anda por animação própria.
   caminhoesNaCava(amb) -> [{ m, degrau, r, y, a0, sentido, no(t) }]: no(t) põe o caminhão no instante t.
   entraPelaBorda(c, cam, T, lado): ângulo de partida para o caminhão c estar, em T, logo fora da borda do quadro
   (lado -1 = esquerda, +1 = direita) da câmera cam e entrar no quadro andando no sentido dele. */
import { THREE } from '../../../nucleo/core.js';
export const VEL_CAMINHAO = 6;

export function caminhoesNaCava(amb) {
  const cu = amb.pecas.cava.userData; const n = 6;
  return amb.pecas.caminhoes.map((m, k) => {
    const r = Math.hypot(m.position.x, m.position.z), a = Math.atan2(m.position.z, m.position.x);
    let degrau = 0, best = 1e9; for (let i = 0; i < n; i++) { const d = Math.abs(cu.degrau(i).r - r); if (d < best) { best = d; degrau = i; } }
    const sentido = Math.abs(((m.rotation.y + a) % (2 * Math.PI) + 2 * Math.PI) % (2 * Math.PI)) < 0.1 ? 1 : -1;
    const c = { m, degrau, r, y: m.position.y, a0: a, sentido };
    c.angulo = (t) => c.a0 + c.sentido * VEL_CAMINHAO / c.r * t;
    c.no = (t) => { const ang = c.angulo(t); m.position.set(Math.cos(ang) * c.r, c.y, Math.sin(ang) * c.r); m.rotation.y = -ang + (c.sentido > 0 ? 0 : Math.PI); };
    return c;
  });
}
export function entraPelaBorda(c, cam, T, lado = -1, margem = 1.18) {
  const w = c.sentido * VEL_CAMINHAO / c.r; let melhor = null, bd = 1e9;
  for (let i = 0; i < 1440; i++) { const a = i / 1440 * Math.PI * 2; const p = new THREE.Vector3(Math.cos(a) * c.r, c.y + 1.2, Math.sin(a) * c.r).project(cam);
    if (p.z > 1 || p.z < -1 || Math.abs(p.y) > 0.95) continue;
    const q = new THREE.Vector3(Math.cos(a + w * 0.1) * c.r, c.y + 1.2, Math.sin(a + w * 0.1) * c.r).project(cam); if ((q.x - p.x) * lado > 0) continue; /* tem que andar para dentro do quadro */
    const d = Math.abs(p.x - lado * margem); if (d < bd) { bd = d; melhor = a; } }
  if (melhor === null) { console.warn('caminhão: nenhum ponto do anel na borda do quadro'); return c.a0; }
  return melhor - w * T;
}

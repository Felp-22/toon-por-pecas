/* Ajudantes da Atuação dos takes 14 a 20 (caso mina-diamante). Nada aqui é núcleo: contas de contato, mãos do
   ladrão (worker2) por alvo, objeto pousado no chão, regra de gravidade do voo do diamante (takes 14 e 15) e o
   relatório de contatos que as páginas expõem em window.contatos(t). Reaproveita os ajudantes dos takes 2 e 3. */
import { THREE, lerp, clamp } from '../../../nucleo/core.js';
export { carregarCamera, vistaFixa, tronco, paraTronco, paraRoot, direcaoParaTronco, malhasDe, superficie, palmaNoPonto, olharPara, peNoRoot, mix3 } from './t02_t03_atuacao.js';
export const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
export const sm = (x) => { x = clamp(x); return x * x * (3 - 2 * x); };
export const seg = (t, a, b) => sm((t - a) / (b - a));
export const L3 = (a, b, k) => [lerp(a[0], b[0], k), lerp(a[1], b[1], k), lerp(a[2], b[2], k)];

/* ---------- ladrão (worker2): pulso para que o centro de uma luva caia num alvo (espaço do tronco) ----------
   Mesma conta do braço da peça (cotovelo por `elbow`, luva = pulso + ext na direção do antebraço).
   lado 'H' = mão +x (a que segura objetos, ext 0,1); 'L' = mão -x (ext 0,08). off = deslocamento (tronco) do ponto
   que deve cair no alvo em relação ao centro da luva (ex.: o diamante na pegada). */
const cotoveloW2 = (sh, w, side) => { const m = [(sh[0] + w[0]) / 2, (sh[1] + w[1]) / 2, (sh[2] + w[2]) / 2]; const d = Math.hypot(w[0] - sh[0], w[1] - sh[1], w[2] - sh[2]); const b = Math.max(0, 0.5 - d) * 0.6 + 0.03; return [m[0] + side * b, m[1] - b * 0.7, m[2] - b * 0.15]; };
export const OMBRO_W2 = { H: [0.28, 1.46, 0], L: [-0.28, 1.46, 0] };
export function pulsoW2(alvo, lado = 'H', off = V()) {
  const SH = OMBRO_W2[lado], side = lado === 'H' ? 1 : -1, ext = lado === 'H' ? 0.1 : 0.08; const hc = V(...alvo).sub(off);
  let dir = V(hc.x - SH[0], hc.y - SH[1], hc.z - SH[2]).normalize(), w = hc.clone().addScaledVector(dir, -ext);
  for (let i = 0; i < 8; i++) { const e = cotoveloW2(SH, w.toArray(), side); dir = V(w.x - e[0], w.y - e[1], w.z - e[2]).normalize(); w = hc.clone().addScaledVector(dir, -ext); }
  return w.toArray();
}
/* comprimento natural do braço do worker2 (ombro ao centro da luva, braço esticado), em unidades do tronco */
export const BRACO_W2 = 0.62;

/* ---------- objeto pousado: sobe ou desce até o ponto mais baixo encostar em yChao (mundo) ---------- */
const BB = new THREE.Box3();
export function pousar(obj, yChao = 0) { obj.updateMatrixWorld(true); BB.setFromObject(obj, true); obj.position.y += yChao - BB.min.y; obj.updateMatrixWorld(true); }
export function baseDe(obj) { obj.updateMatrixWorld(true); return BB.setFromObject(obj, true).min.y; }

/* ---------- voo do diamante (takes 14 e 15): regra única de gravidade ----------
   Lançado em P0 no instante t0, cai no ponto L no instante t1 (arco único, gravidade G); quica com restituição E
   e corre no chão na mesma direção horizontal do voo, freando com desaceleração constante até parar em tPara,
   depois de andar D. Gira no ar (GIRO rad/s) e rola no chão (ângulo = distância / raio). */
export const G = 16, E = 0.35;
export function vooDiamante({ P0, L, t0, t1, D, tPara, yChao = 0.012, raio = 0.05, GIRO = 13, dirChao = null }) {
  const T = t1 - t0, h = V(L.x - P0.x, 0, L.z - P0.z), dist = h.length(), dirVoo = h.clone().normalize(), dir = (dirChao || dirVoo).clone().normalize();
  const vy0 = (L.y - P0.y) / T + G * T / 2; let vb = E * Math.abs(vy0 - G * T); /* velocidade de subida no 1º quique */
  const quiques = []; let tq = t1; while (vb > 0.35 && quiques.length < 4) { const d = 2 * vb / G; quiques.push({ a: tq, b: tq + d, v: vb }); tq += d; vb *= E; }
  const eixo = V(0, 1, 0).cross(dir).normalize(); /* eixo do giro/rolar */
  return {
    dir, eixo, fim: L.clone().addScaledVector(dir, D),
    /* posição do centro (antes de pousar) e ângulo de giro no instante t (t >= t0) */
    em(t) {
      if (t <= t1) { const u = t - t0; const p = P0.clone().addScaledVector(dirVoo, dist * u / T); p.y = P0.y + vy0 * u - G * u * u / 2; return { p, ang: GIRO * u, noChao: false }; }
      const k = clamp((t - t1) / (tPara - t1)), s = D * (1 - (1 - k) * (1 - k));
      const p = L.clone().addScaledVector(dir, s); let y = L.y, noChao = true;
      for (const q of quiques) if (t >= q.a && t < q.b) { const u = t - q.a; y = L.y + q.v * u - G * u * u / 2; noChao = false; }
      p.y = y; return { p, ang: GIRO * T + s / raio * 0.6, noChao, yChao };
    },
  };
}

/* ---------- relatório de contatos: cada página registra medidas por nome; window.contatos(t) devolve todas ---------- */
export function relatorio() {
  const medidas = [];
  return { medir: (nome, f) => medidas.push({ nome, f }), rodar: (frame) => (t) => { frame(t); return medidas.map(m => { const v = m.f(t); return { nome: m.nome, t, valor: v == null ? null : +(+v).toFixed(4) }; }); } };
}
/* distância de um ponto a um segmento (mundo) */
export function distSeg(p, a, b) { const ab = b.clone().sub(a), t = clamp(p.clone().sub(a).dot(ab) / ab.lengthSq()); return a.clone().addScaledVector(ab, t).distanceTo(p); }

/* Take 14 -> take 15: o diamante corre no chão na direção do arremesso (do ladrão até o ponto de queda) e para a
   D_T14 do ponto de queda, deitado (eixo da lapidação na horizontal, ao longo dessa direção). Os dois takes usam esta
   conta, para o diamante do take 15 estar onde o take 14 o deixou. */
export const D_T14 = 2.4;
export function fimDoVooT14(marcas) {
  const L = marcas.quedaT14.pos, A = marcas.ladraoAtira.pos; const dir = V(L.x - A.x, 0, L.z - A.z).normalize();
  return { dir, pos: V(L.x, 0, L.z).addScaledVector(dir, D_T14), qDeitado: new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), dir) };
}

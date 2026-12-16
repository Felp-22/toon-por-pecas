/* Papel Atuação: tudo o que se mexe, em função do TEMPO DO VÍDEO (T, em segundos). Um único relógio para os 44 takes,
   então nada pula na passagem de um take para o outro. Cada ação cai no som já mixado do v3 (tempos em tempos_v3.json):
   pá em 0,25/0,9/1,5; lona em 11,36; patos pousam nos 7 quacks/splashes; tilápias nos 5 splashes; etc. */
import { THREE, clamp, lerp, ease, back } from '../../../nucleo/core.js';
import { PALETA as P } from '../estilo.js';
import { pontosDeCabo, pontosDeJato } from '../../../nucleo/cabo.js';
import { pato } from './personagens.js';
import { R, D, yTigela, raioNivel, MESA, NINHO, TANQUE, BACIA, BOMBA, MONTE, SACO } from './pecas.js';

const seg = (T, a, b) => ease((T - a) / (b - a));
const lin = (T, a, b) => clamp((T - a) / (b - a));
const L3 = (a, b, u) => a.map((v, i) => lerp(v, b[i], u));
/* objeto que cai do alto e assenta em tq (pequeno quique); null = ainda não apareceu */
export function cai(T, tq, h = 2.5, dur = 0.42) { if (T < tq - dur) return null; if (T < tq) { const u = (T - (tq - dur)) / dur; return h * (1 - u * u); } const v = T - tq; return Math.abs(Math.sin(v * 14)) * 0.07 * Math.exp(-v * 9); }
function poe(obj, base, dy) { if (dy == null) { obj.visible = false; return; } obj.visible = true; obj.position.set(base[0], base[1] + dy, base[2]); }

export const noite = (T) => seg(T, 74.8, 75.6) * (1 - seg(T, 105.4, 106.1));
export const chuva = (T) => seg(T, 65.2, 65.6) * (1 - seg(T, 68.9, 69.4));
export function nivel(T) {
  if (T < 1.35) return -D;
  if (T < 4.6) return lerp(-D, -0.15, seg(T, 1.35, 3.9));
  if (T < 13.1) return lerp(-0.15, -D, seg(T, 4.6, 6.2));
  if (T < 59.6) return lerp(-D, -0.12, seg(T, 13.1, 14.0));
  if (T < 72.0) return lerp(-0.12, -0.3, seg(T, 59.6, 62.0));
  return lerp(-0.3, -0.12, seg(T, 72.0, 73.0));
}
const profund = (T) => lerp(0.45, 1, seg(T, 0, 1.3));

/* ---------- fazendeiro ---------- */
const FD = [3.0, -0.35], S = [3.6, -0.75], FC = [-4.75, -2.0];
const CAMINHO_ENTRA = [[2.6, -1.6], [3.6, -2.2], [4.55, -2.75]];
const CAMINHO_SAI = [[4.55, -2.75], [4.3, -1.7], [3.6, -0.85], [3.3, -0.55]];
function noCaminho(pts, d) { /* ponto a distância d ao longo da linha; devolve [x, z, direção] */
  let acc = 0; for (let i = 0; i < pts.length - 1; i++) { const [x0, z0] = pts[i], [x1, z1] = pts[i + 1]; const L = Math.hypot(x1 - x0, z1 - z0);
    if (d <= acc + L || i === pts.length - 2) { const u = clamp((d - acc) / L, i === 0 ? -9 : 0, i === pts.length - 2 ? 9 : 1); return [lerp(x0, x1, u), lerp(z0, z1, u), Math.atan2(x1 - x0, z1 - z0)]; } acc += L; }
}
const compr = (pts) => pts.slice(1).reduce((s, p, i) => s + Math.hypot(p[0] - pts[i][0], p[1] - pts[i][1]), 0);
const descanso = [[0.06, 0.12, 0.25], [0.06, 0.12, 0.25]];
function poseFazendeiro(T) {
  if (T < 1.6) { /* cavando: golpes em 0,25 / 0,9 / 1,55 */
    const c = ((T - 0.25 + 0.65 * 10) % 0.65) / 0.65; const g = Math.cos(c * Math.PI * 2);
    return { x: FD[0], z: FD[1], ry: -1.25, agacha: 0.25 + 0.1 * g, inclina: 0.3 + 0.18 * g, ferramenta: 'pa', bracos: [[0.9 + 0.35 * g, 0.25, 0.55], [0.75 + 0.35 * g, 0.05, 0.35]], cabeca: [0.25, 0, 0] };
  }
  if (T < 4.3) return { x: FD[0], z: FD[1], ry: -1.35, ferramenta: 'bico', bracos: [[0.1, 0.12, 0.3], [1.05, 0.08, 0.25]], cabeca: [0.3, 0, 0] };
  if (T < 9.3) { const coca = seg(T, 6.3, 6.6) * (1 - seg(T, 7.4, 7.7)); return { x: FD[0], z: FD[1], ry: -0.9, bracos: [[0.06, 0.12, 0.25], [lerp(0.06, 2.7, coca), lerp(0.12, 0.5, coca), lerp(0.25, 2.0, coca) + Math.sin(T * 20) * 0.15 * coca]], cabeca: [0.35, 0, lerp(0, 0.15, coca)] }; }
  if (T < 10.0) { const u = lin(T, 9.3, 10.0); return { x: lerp(FD[0], S[0], u), z: lerp(FD[1], S[1], u), ry: Math.atan2(S[0] - FD[0], S[1] - FD[1]), passo: u * 0.9 / 0.55 * Math.PI, bracos: descanso }; }
  let p = { x: S[0], z: S[1], ry: -0.35, bracos: descanso, cabeca: [0.12, -0.25, 0] };
  if (T >= 10 && T < 20) p.cabeca = [0.2, -0.5, 0];
  if (T >= 22.4 && T < 25.3) { const u = seg(T, 22.6, 22.9) * (1 - seg(T, 25.0, 25.3)); p.bracos = [[0.06, 0.12, 0.25], [lerp(0.06, 2.0, u), lerp(0.12, 0.25, u), lerp(0.25, 2.45, u)]]; p.cabeca = [lerp(0.12, -0.25, u), 0, 0]; p.inclina = -0.12 * u; p.olhos = lerp(1, 0.55, u); }
  if (T >= 37.6 && T < 44.3) { const u = seg(T, 37.6, 37.9); p.ferramenta = 'conta'; p.bracos = [[lerp(0.06, 1.1, u), 0.1, lerp(0.25, 1.2, u)], [lerp(0.06, 1.25, u), 0.02, lerp(0.25, 1.05, u)]];
    const choque = seg(T, 38.75, 38.9) * (1 - seg(T, 39.8, 40.2)); p.olhos = 1 + 0.3 * choque; p.boca = choque; p.cabeca = [0.35 - 0.45 * choque, 0, 0]; p.inclina = -0.08 * choque; }
  if (T >= 47.0 && T < 49.4) { const u = seg(T, 47.0, 47.3) * (1 - seg(T, 49.1, 49.4)); const w = Math.sin(T * 15);
    p.bracos = [[lerp(0.06, 1.7 + 0.8 * w, u), lerp(0.12, 0.6, u), lerp(0.25, 0.7, u)], [lerp(0.06, 1.7 - 0.8 * w, u), lerp(0.12, 0.6, u), lerp(0.25, 0.7, u)]]; p.cabeca = [0, Math.sin(T * 9) * 0.35 * u, 0]; p.olhos = lerp(1, 0.6, u); p.boca = 0.4 * u; }
  if (T >= 75.6 && T < 105.55) return null;
  if (T >= 105.55 && T < 108.9) { const L = compr(CAMINHO_ENTRA); const d = L * lin(T, 105.6, 107.9); const [x, z, dir] = noCaminho(CAMINHO_ENTRA, d);
    const anda = T < 107.9; return { x, z, y: z < -2.2 ? 0.08 : 0, ry: anda ? dir : lerp(dir, Math.PI * 0.85, seg(T, 107.9, 108.4)), passo: anda ? d / 0.55 * Math.PI : null, bracos: descanso, cabeca: [0.25, 0, 0] }; }
  if (T >= 108.9 && T < 117.6) { const L = compr(CAMINHO_SAI); const d = L * lin(T, 109.0, 112.8); const [x, z, dir] = noCaminho(CAMINHO_SAI, d); const anda = T < 112.8;
    return { x, z, y: z < -2.2 ? 0.08 : 0, ry: anda ? dir : lerp(dir, Math.PI + 0.25, seg(T, 113.0, 113.6)), passo: anda ? d / 0.55 * Math.PI : null, bracos: descanso, cabeca: anda ? [0.1, 0.5 * Math.sin(T * 1.5), 0] : [0.3, 0, 0] }; }
  if (T >= 117.6) { const rega = seg(T, 120.2, 120.45) * (1 - seg(T, 121.8, 122.1)); const fim = seg(T, 141.0, 141.6);
    return { x: FC[0], z: FC[1], ry: -1.15, ferramenta: rega > 0.01 ? 'bico' : null, bracos: [[lerp(0.06, 0.25, fim), lerp(0.12, 0.65, fim), lerp(0.25, 1.7, fim)], [lerp(lerp(0.06, 1.15, rega), 0.25, fim), lerp(0.12, 0.65, fim), lerp(lerp(0.25, 0.2, rega), 1.7, fim)]], cabeca: [0.15, 0, 0] }; }
  return p;
}

/* ---------- patos ---------- */
const POUSO = [15.774, 15.994, 16.214, 16.434, 16.654, 16.874, 17.094];
const W = 0.32;
function orbita(i, T, L) { const a = 0.55 + 0.19 * i, b = 0.28 + 0.085 * i, f = i * Math.PI * 2 * 3 / 7 + W * T;
  return [a * Math.cos(f), L, -1.15 + b * Math.sin(f)]; }
const RB = [1.82, null, -0.9], RT = [2.98, 0.16, -0.9];
const NA_TERRA = 0.16;
function posPato(i, T) {
  const L = nivel(T); const o = orbita(i, T, L);
  if (T < POUSO[i]) { const t0 = POUSO[i] - 1.5; if (T < t0) return null; const u = (T - t0) / 1.5; const Q = orbita(i, POUSO[i], -0.12); const Sx = [-7.5 - i * 0.4, 3.4 + (i % 3) * 0.35, -1.2 - (i % 2) * 0.4];
    const p = L3(Sx, Q, ease(u * 0.85 + 0.15 * u)); p[1] += Math.sin(Math.PI * u) * 0.5 * (1 - u); return { p, voo: u < 0.93 }; }
  if (i === 0 && T > 18.6 && T < 22.9) { const rb = [RB[0], L, RB[2]];
    if (T < 19.4) return { p: L3(o, rb, seg(T, 18.6, 19.4)) };
    if (T < 20.0) { const u = lin(T, 19.4, 20.0); return { p: [lerp(rb[0], RT[0], u), lerp(L, NA_TERRA, u), RB[2]], anda: true, pitch: -0.15 }; }
    if (T < 21.5) return { p: RT, ry: 1.2, parado: true };
    if (T < 22.2) { const u = lin(T, 21.5, 22.2); return { p: [lerp(RT[0], rb[0], u), lerp(NA_TERRA, L, u), RB[2]], anda: true, pitch: 0.12 }; }
    return { p: L3(rb, o, seg(T, 22.2, 22.9)) };
  }
  const POS_MONTE = { 1: [0.22, -2.88], 2: [0.98, -2.86], 3: [0.62, -2.6] };
  if (POS_MONTE[i] && T > 112.4 && T < 118.6) { const q = [POS_MONTE[i][0], NA_TERRA, POS_MONTE[i][1]]; const u = seg(T, 112.4 + i * 0.15, 113.5 + i * 0.15) * (1 - seg(T, 117.5, 118.6));
    return { p: L3(o, q, u), olharPara: u > 0.95 ? MONTE : null, bica: u > 0.95 && T > 113.7 && T < 116.2 ? Math.max(0, Math.sin(T * 9 + i * 2)) : 0, anda: u > 0.05 && u < 0.95 }; }
  if (i === 4 && T > 127.0 && T < 132.8) { const q = [BACIA[0] - 0.62, NA_TERRA, BACIA[1] + 0.05]; const u = seg(T, 127.0, 128.4) * (1 - seg(T, 131.4, 132.8));
    return { p: L3(o, q, u), olharPara: u > 0.95 ? BACIA : null, bica: u > 0.95 && T > 128.6 && T < 130.9 ? Math.max(0, Math.sin(T * 8)) : 0, anda: u > 0.05 && u < 0.95 }; }
  return { p: o };
}
function atuarPatos(M, T) {
  M.patos.forEach((g, i) => {
    const r = posPato(i, T); if (!r) { g.visible = false; return; } g.visible = true;
    const a = posPato(i, T - 0.05), b = posPato(i, T + 0.05); let ry = r.ry;
    if (r.olharPara) ry = Math.atan2(r.olharPara[0] - r.p[0], r.olharPara[1] - r.p[2]);
    else if (ry == null && a && b) { const dx = b.p[0] - a.p[0], dz = b.p[2] - a.p[2]; ry = Math.hypot(dx, dz) > 1e-4 ? Math.atan2(dx, dz) : 0; }
    const naAgua = !r.voo && r.p[1] < 0.05;
    g.userData.pose({ x: r.p[0], y: r.p[1], z: r.p[2], ry, nado: T * (r.anda ? 11 : 5) + i, voo: r.voo ? T * 22 + i : null, bica: r.bica || 0, pitch: r.pitch || 0, anda: r.anda || !naAgua, olha: naAgua ? Math.sin(T * 0.7 + i * 2) * 0.4 : 0 });
  });
}

/* ---------- peixes ---------- */
const QUEDA_PEIXE = [49.802, 49.952, 50.102, 50.252, 50.402], PX = [-1.0, -0.4, 0.25, 0.85, 1.4];
const PA = [0.5, 0.8, 1.05, 1.3, 0.65], PB = [0.22, 0.3, 0.35, 0.4, 0.25], PY = [-0.55, -0.45, -0.4, -0.33, -0.6];
function posPeixe(i, T) {
  const orb = (t) => { const f = -0.5 * t + i * 1.3; return [PA[i] * Math.cos(f), PY[i] + Math.sin(t * 1.3 + i) * 0.03, -0.9 + PB[i] * Math.sin(f)]; };
  const tq = QUEDA_PEIXE[i]; if (T < tq - 0.5) return null;
  if (T < tq) { const u = (T - (tq - 0.5)) / 0.5; return { p: [PX[i], lerp(2.2, -0.12, u * u), -0.9], rx: 1.3 }; }
  if (i === 0 && T > 57.0) { const salto = 57.386; const ent = orb(57.0);
    if (T < salto - 0.1) return { p: L3(ent, [1.6, -0.25, -0.75], seg(T, 57.0, salto - 0.1)) };
    if (T < 58.15) { const u = lin(T, salto - 0.1, 58.15); const p = L3([1.6, -0.2, -0.75], [3.0, 0.2, -0.3], u); p[1] += Math.sin(Math.PI * u) * 0.9; return { p, rx: lerp(-0.9, 1.0, u), ry: Math.atan2(1.4, 0.45) }; }
    return { p: [3.0, 0.17, -0.3], ry: 1.2, rx: 0, deitado: true };
  }
  const o = orb(T); const ent = [PX[i], -0.2, -0.9]; const u = seg(T, tq, tq + 0.9); return { p: L3(ent, o, u) };
}
function atuarPeixes(M, T) {
  M.peixes.forEach((g, i) => { const r = posPeixe(i, T); if (!r) { g.visible = false; return; } g.visible = true;
    let ry = r.ry; if (ry == null) { const a = posPeixe(i, T - 0.05), b = posPeixe(i, T + 0.05); ry = a && b ? Math.atan2(b.p[0] - a.p[0], b.p[2] - a.p[2]) : 0; }
    g.userData.pose({ x: r.p[0], y: r.p[1], z: r.p[2], ry, rx: r.rx || 0, nado: r.deitado ? 0 : T * 9 + i }); g.rotation.z = r.deitado ? Math.PI / 2 : 0; });
}

/* ---------- patinhos ---------- */
const OVO_CHOC = [[-0.16, -0.07], [-0.04, -0.07], [0.08, -0.07], [-0.16, 0.07], [-0.04, 0.07], [0.08, 0.07]];
function atuarOvosEPatinhos(M, T) {
  const yChoc = 0.85; const frio = seg(T, 75.4, 77.6) * (1 - seg(T, 79.4, 80.0));
  M.ovos.forEach((o, i) => { const a = i / 6 * 6.28; const ninho = [NINHO[0] + Math.cos(a) * 0.1, 0.17, NINHO[1] + Math.sin(a) * 0.1];
    const ch = [MESA[0] + OVO_CHOC[i][0], yChoc + 0.1, MESA[1] + OVO_CHOC[i][1]]; const tp = 79.496 + i * 0.18;
    o.visible = T > 73.0 && T < 107.9 + (i % 2) * 0.15;
    if (T < tp - 0.3) o.position.set(...ninho); else if (T < tp) { const u = (T - (tp - 0.3)) / 0.3; const p = L3(ninho, ch, u); p[1] += Math.sin(Math.PI * u) * 0.55; o.position.set(...p); } else o.position.set(...ch);
    o.scale.set(1, 1.3, 1); if (frio > 0) o.scale.multiplyScalar(1 - 0.04 * Math.sin(T * 30) * frio);
    o.rotation.z = T > 106.6 && T < 108.1 ? Math.sin(T * 40 + i) * 0.25 * seg(T, 106.6, 107.0) : 0;
    o.userData.frio = frio; });
  if (!M._ovoFrio) { M._ovoFrio = M.ovos[0].material.clone(); M._ovoNormal = M.ovos[0].material; }
  M._ovoFrio.color.set(P.ovo).lerp(new THREE.Color('#bcd6f2'), frio); M.ovos.forEach(o => { o.material = frio > 0.01 ? M._ovoFrio : M._ovoNormal; });
  M.cascas.forEach((c, i) => { const ch = [MESA[0] + OVO_CHOC[i][0], yChoc + 0.065, MESA[1] + OVO_CHOC[i][1]]; c.visible = T > 107.9 + (i % 2) * 0.15 && T < 113.5; c.position.set(...ch); });
  const L = compr(CAMINHO_SAI); const dF = L * lin(T, 109.0, 112.8);
  const pre = [[MESA[0] - 0.15, MESA[1] + 0.55], ...CAMINHO_SAI]; const Lpre = Math.hypot(CAMINHO_SAI[0][0] - pre[0][0], CAMINHO_SAI[0][1] - pre[0][1]);
  M.patinhos.forEach((g, i) => { const nasce = 108.05 + (i % 2) * 0.15; if (T < nasce) { g.visible = false; return; } g.visible = true;
    const ch = [MESA[0] + OVO_CHOC[i][0], yChoc + 0.04, MESA[1] + OVO_CHOC[i][1]]; const sc = back(lin(T, nasce, nasce + 0.25)); g.scale.setScalar(Math.max(0.01, sc));
    const ts = 108.85 + i * 0.09; const chao = [pre[0][0] - i * 0.05, 0.08, pre[0][1] - 0.1 + (i % 2) * 0.12];
    if (T < ts) { g.userData.pose({ x: ch[0], y: ch[1], z: ch[2], ry: 0.4 + Math.sin(T * 3 + i) * 0.3, passo: 0, amp: 0 }); return; }
    if (T < ts + 0.45) { const u = (T - ts) / 0.45; const p = L3(ch, chao, u); p[1] += Math.sin(Math.PI * u) * 0.25; g.userData.pose({ x: p[0], y: p[1], z: p[2], ry: 0.3 }); return; }
    const d = Lpre + dF - 0.38 * (i + 1); const [x, z, dir] = d <= 0 ? [chao[0], chao[2], 0.3] : noCaminho(pre, d);
    const anda = T < 113.0 && d > 0; g.userData.pose({ x: x + (i % 2 ? 0.07 : -0.07), y: z < -2.2 ? 0.08 : 0, z, ry: dir, passo: anda ? T * 16 + i : 0, amp: anda ? 1 : 0 });
  });
  M.ovosNovos.forEach((o, i) => { o.visible = T > 141.45 + i * 0.06; o.scale.set(1, 1.3, 1).multiplyScalar(back(lin(T, 141.45 + i * 0.06, 141.75 + i * 0.06))); });
}

/* ---------- raposa ---------- */
function atuarRaposa(M, T) {
  const g = M.raposa; if (T < 92.5 || T > 105.6) { g.visible = false; } else { g.visible = true;
    let x = -10.15, ry = Math.PI / 2, cava = false, passo = T * 9, amp = 1;
    if (T < 93.8) x = lerp(-13.5, -10.15, lin(T, 92.5, 93.8));
    else if (T < 103.05) { cava = true; passo = T * 7; }
    else if (T < 103.9) { x = -10.15 - 0.25 * seg(T, 103.05, 103.4); amp = 0.3; }
    else { x = lerp(-10.4, -14.5, lin(T, 103.9, 105.4)); ry = -Math.PI / 2; passo = T * 14; }
    g.userData.pose({ x, z: -0.3, ry, cava, passo, amp }); }
  const pT = 0.55 * seg(T, 94.6, 96.4) + 0.45 * seg(T, 101.6, 103.05);
  M.tunel.forEach((d, i) => { const k = i / (M.tunel.length - 1); d.visible = T > 92 && T < 146.5 && pT > 0.02 && pT >= k * 0.98; d.scale.setScalar(d.visible ? clamp((pT - k * 0.98) * 8 + 0.4, 0.4, 1) : 1); });
  M.buracoRaposa.visible = pT > 0.02; M.buracoRaposa.scale.setScalar(clamp(pT * 3, 0.3, 1));
  const cavando = (T > 94.3 && T < 96.5) || (T > 101.5 && T < 103.05);
  M.terraRaposa.forEach((t, i) => { const u = ((T * 1.6 + i / M.terraRaposa.length) % 1); t.visible = cavando; t.position.set(-9.85 - u * 0.7, 0.05 + Math.sin(Math.PI * u) * 0.35, -0.25 + (i % 3 - 1) * 0.08); });
}

/* ---------- cerca e saia ---------- */
function atuarCerca(M, T) {
  const n = M.postes.length; const sobe = (i) => { const tq = 96.75 + (i / (n - 1)) * 2.15; return back(lin(T, tq, tq + 0.3)); };
  M.postes.forEach((p, i) => { const u = sobe(i); p.visible = u > 0.001; p.position.y = 0.675 - 1.45 * (1 - u); });
  M.telas.forEach(t => { const u = sobe(t.userData.i); t.visible = u > 0.001; t.position.y = 0.62 - 1.4 * (1 - u); });
  M.saia.visible = T > 100.0; M.saiaV.scale.y = Math.max(0.01, seg(T, 100.0, 100.8)); M.saiaH.scale.x = Math.max(0.01, seg(T, 100.8, 101.5)); M.saiaH.visible = T > 100.8;
}

/* ---------- tudo ---------- */
const V = new THREE.Vector3(), V2 = new THREE.Vector3();
let mae = null;
export function atuar(M, T) {
  const N = noite(T), C = chuva(T);
  const fundo = new THREE.Color(P.ceu).lerp(new THREE.Color('#a9b6c2'), C * 0.8).lerp(new THREE.Color(P.noiteCeu), N); M.scene.background.copy(fundo);
  M.hemi.intensity = lerp(1.6, 0.75, N) * lerp(1, 0.85, C); M.hemi.color.set('#ffffff').lerp(new THREE.Color('#8da2e0'), N);
  M.luz.intensity = lerp(2.0, 0.55, N) * lerp(1, 0.55, C); M.luz.color.set('#fff6e6').lerp(new THREE.Color('#9fb4ff'), N);
  M.lampada.intensity = N * 4.5;
  M.sol.visible = N < 0.5 && C < 0.5; M.lua.visible = N > 0.5;
  M.nuvens.forEach(n => n.visible = N < 0.5);
  /* terra, buraco, água */
  const k = profund(T); M.profundidade(k); const L = nivel(T); M.nivel(L, k);
  M.corAgua(seg(T, 21.0, 22.6) * (1 - seg(T, 32.3, 33.8)));
  M.rachado.material.opacity = seg(T, 5.6, 6.4) * (1 - seg(T, 11.1, 11.36)); M.rachado.visible = M.rachado.material.opacity > 0.01;
  M.monteTerra.visible = T < 9.4; M.monteTerra.scale.set(1, 0.5, 0.8).multiplyScalar(lerp(0.45, 1, seg(T, 0.2, 1.7)));
  M.gotas.forEach((g, i) => { const u = (T - 7.4) * 0.5 + g.userData.fase; g.visible = T > 7.4 && T < 9.6; g.position.y = g.userData.y0 - (u % 1) * 1.6; });
  M.faixa.material.color.set(T >= 11.359 ? P.lona : P.buracoTerra);
  const dl = cai(T, 11.359, 3.5, 0.6); M.lona.visible = dl != null; if (dl != null) M.lona.position.y = dl;
  M.pedrasBorda.forEach((p, i) => poe(p, p.userData.base, cai(T, 11.7 + i * 0.055, 1.4, 0.3)));
  poe(M.rampa, [0, 0, 0], cai(T, 18.139, 2.2, 0.4));
  /* biofiltro */
  M.pedrasParede.forEach((p, i) => poe(p, p.userData.base, cai(T, 25.45 + i * 0.016, 1.2, 0.3)));
  M.pedrinhas.forEach((p, i) => poe(p, p.userData.base, cai(T, 27.1 + i * 0.0068, 1.0, 0.28)));
  M.plantas.forEach((pl, i) => { const u = back(lin(T, 28.7 + i * 0.09, 29.2 + i * 0.09)); pl.visible = u > 0.01; pl.scale.set(Math.max(0.01, u), Math.max(0.01, u), Math.max(0.01, u)); });
  poe(M.bica, [-2.62, 0.3, -0.4], cai(T, 26.9, 1.0, 0.3));
  M.cascata.mesh.visible = T > 32.0; M.cascata.tex.offset.y = -T * 2.2;
  M.bolhas.forEach(b => { const [x, y, z, f] = b.userData.p; const u = (T * 0.45 + f) % 1; b.visible = T > 32.0 && L > -0.5; b.position.set(x + Math.sin(T * 3 + f * 9) * 0.02, lerp(-0.55, L - 0.03, u), z); });
  poe(M.bomba, [BOMBA[0], M.bombaY, BOMBA[1]], cai(T, 29.877, 1.8, 0.45));
  M.cano.set(lin(T, 30.3, 31.6)); M.cabo.set(lin(T, 40.95, 41.35));
  /* casinha: painel, calha, chuva, tanque */
  poe(M.painel, [0, 0.07, -0.05], cai(T, 40.994, 2.6, 0.45));
  M.painelFace.material.color.set('#ffffff').lerp(new THREE.Color('#5b6270'), N);
  poe(M.calha, [0, 0, 0], cai(T, 63.738, 1.6, 0.35));
  M.aguaCalha.visible = T > 65.6 && T < 69.8;
  M.nuvemChuva.visible = C > 0.01; M.nuvemChuva.scale.setScalar(Math.max(0.01, C));
  M.chuva.visible = C > 0.01; if (C > 0.01) { const m = new THREE.Matrix4(); M.gotasChuva.forEach(([x, y, z, f], i) => { const yy = ((y - T * 7.5) % 4.6 + 4.6) % 4.6; m.makeTranslation(x, yy + 0.1, z); m.scale(V.set(1, i / 500 < C ? 1 : 0.0001, 1)); M.chuva.setMatrixAt(i, m); }); M.chuva.instanceMatrix.needsUpdate = true; }
  poe(M.tanque, [TANQUE[0], 0, TANQUE[1]], cai(T, 69.124, 2.6, 0.45));
  M.nivelTanque.scale.y = Math.max(0.02, 0.15 + 0.85 * seg(T, 69.55, 71.6) - 0.25 * seg(T, 72.0, 73.0));
  M.canoTanque.set(lin(T, 70.9, 71.8)); M.saidaTanque.mesh.visible = T > 71.95 && T < 73.3; M.saidaTanque.tex.offset.y = -T * 2.5;
  /* dentro da casinha */
  poe(M.chocadeira, [MESA[0], 0.85, MESA[1]], cai(T, 78.898, 1.4, 0.35));
  const pisca = T > 84.9 && T < 89.6; const aceso = !pisca || Math.sin(T * 22) > 0.2;
  M.visor.material.map = !pisca ? M.texVisor.on : (aceso ? M.texVisor.frio : M.texVisor.off); M.visor.material.needsUpdate = true;
  M.luzChoc.material.color.set(pisca ? (aceso ? '#a8744a' : '#6a4a32') : '#ffb347');
  poe(M.bateria, [MESA[0], 0.08, MESA[1]], cai(T, 89.103, 1.2, 0.35)); M.controlador.visible = T > 89.0;
  M.caboBat.set(lin(T, 89.4, 89.62)); M.barra.scale.x = Math.max(0.03, seg(T, 89.7, 91.6)); M.barra.position.x = -0.14 * (1 - M.barra.scale.x);
  if (!mae) { mae = pato(false); M.scene.add(mae); }
  const um = back(lin(T, 82.95, 83.25)) * (1 - seg(T, 84.55, 84.75)); mae.visible = um > 0.01; mae.scale.setScalar(Math.max(0.01, um));
  mae.userData.pose({ x: MESA[0] - 0.05, y: 0.85 + 0.36 + 0.1, z: MESA[1], ry: 0.35, nado: 0, abre: 0.15 * Math.max(0, Math.sin(T * 6)) });
  atuarOvosEPatinhos(M, T);
  /* ração, milho, bacia */
  M.monte.scale.setScalar(Math.max(0.02, 1 - seg(T, 114.3, 116.0))); M.graos.forEach((g, i) => { g.visible = T < 114.6 + i * 0.05; });
  M.sacoCorpo.scale.set(1 + 0.12 * seg(T, 115.4, 116.2), 1 - 0.5 * seg(T, 115.4, 116.2), 1); M.sacoCorpo.position.y = 0.375 * M.sacoCorpo.scale.y;
  poe(M.canteiro, [-6.3, 0, -2.9], cai(T, 117.711, 1.5, 0.35));
  M.milhos.forEach(pl => { const u = seg(T, 118.43 + pl.userData.tempo, 120.2 + pl.userData.tempo); pl.visible = T > 118.43; pl.scale.set(lerp(0.4, 1, u), Math.max(0.03, u), lerp(0.4, 1, u)); });
  poe(M.bacia, [BACIA[0], 0, BACIA[1]], cai(T, 122.262, 1.5, 0.35));
  const nLent = T < 123.5 ? 0 : Math.min(170, Math.floor(4 * Math.pow(2, (T - 123.5) / 0.62)));
  M.lentilhas.forEach((l, i) => { l.visible = i < nLent && !(T > 128.8 && i % 9 === 0 && T > 128.8 + (i % 7) * 0.25); });
  M.aguaBacia.material.color.set('#8a8a4a').lerp(new THREE.Color(P.agua), seg(T, 131.3, 133.6));
  /* mosquitos, larvas, algas */
  const cabeca = [S[0], 1.8, S[1]];
  M.mosquitos.forEach((m, i) => { const [a, b, c] = m.userData.f; m.visible = T > 46.9 && T < 49.5; m.position.set(cabeca[0] + Math.cos(a + T * b * 6) * 0.32, cabeca[1] + Math.sin(T * 5 + c) * 0.18, cabeca[2] + Math.sin(a + T * b * 6) * 0.3 + 0.1); m.children[1].rotation.x = m.children[2].rotation.x = Math.sin(T * 80 + i) * 0.8; });
  M.larvas.forEach((l, i) => { const [x, y, z, f] = l.userData.p; const comida = 51.0 + i * 0.13; l.visible = T > 45.4 && T < comida; l.position.set(x + Math.sin(T * 2 + f) * 0.03, y, z); l.rotation.set(0, 0, Math.sin(T * 14 + f) * 0.6); });
  M.algas.forEach(a => { const u = seg(T, 53.9 + a.userData.t * 1.3, 54.6 + a.userData.t * 1.3); a.visible = u > 0.01; a.scale.set(u, u * 0.55, u * 0.5); });
  /* personagens */
  atuarPatos(M, T); atuarPeixes(M, T); atuarRaposa(M, T); atuarCerca(M, T);
  const pf = poseFazendeiro(T); M.faz.visible = !!pf; if (pf) M.faz.userData.pose(pf);
  if (T > 42.95 && T < 44.4) { if (!M._contaZero) { M.faz.userData.conta('R$ 0', false); M._contaZero = true; } } else if (M._contaZero) { M.faz.userData.conta('R$ 480', true); M._contaZero = false; }
  M.faz.updateMatrixWorld(true);
  /* mangueira e jato */
  const mangueira = (T > 1.6 && T < 4.3) || (T > 120.2 && T < 122.1);
  M.mangueira.mesh.visible = mangueira; M.jato.mesh.visible = false;
  if (mangueira) { M.faz.userData.bico.getWorldPosition(V); M.faz.userData.bico.localToWorld(V2.set(0, 0, 0.16));
    /* trecho pendurado calculado das duas pontas (nucleo/cabo.js): barriga para baixo e deitado no chão; depois segue reto pelo chão */
    const pend = pontosDeCabo(V.toArray(), T < 10 ? [3.7, 0.03, -1.45] : [-4.2, 0.03, -1.6], { chao: 0.03, folga: 0.15, nome: 'mangueira' });
    const resto = T < 10 ? [[4.6, 0.03, -1.9], [5.6, 0.03, -2.15]] : [[-3.0, 0.03, -1.4], [-2.5, 0.06, -1.32], [-2.05, -0.16, -1.22]];
    const pts = [...pend, ...resto].map(p => new THREE.Vector3(...p));
    M.mangueira.curve.needsUpdate = true; M.mangueira.update(pts, () => 0.022);
    const jorra = T < 10 ? (T > 1.38 && T < 3.95) : (T > 120.45 && T < 121.85);
    if (jorra) { const longe = T < 10 ? new THREE.Vector3(1.4, L, -0.6) : new THREE.Vector3(-5.7, 0.5, -2.6); /* cai a até 0,9 m do bico, na direção do alvo */
      const dir = longe.clone().sub(V2).setY(0); const alvo = V2.clone().add(dir.setLength(Math.min(0.9, dir.length()))).setY(longe.y); const q = [];
      for (const p of pontosDeJato(V2.toArray(), alvo.toArray(), { subida: 0.05 })) q.push(new THREE.Vector3(...p)); /* queda livre do bico (nucleo/cabo.js) */
      M.jato.curve.needsUpdate = true; M.jato.update(q, (u) => 0.022 + 0.012 * u); M.jato.mesh.visible = true; M.jato.tex.offset.y = -T * 3; } }
  /* terra voando da pá */
  M.terraVoa.forEach((t, i) => { const tg = [0.25, 0.9, 1.55][i % 3] + 0.08 * Math.floor(i / 3); const u = (T - tg) / 0.5; t.visible = u > 0 && u < 1;
    if (t.visible) t.position.set(lerp(2.4, 3.95, u) + (i % 2) * 0.1, 0.1 + Math.sin(Math.PI * u) * 0.9 + 0.2 * (1 - u), lerp(-0.4, -1.5, u)); });
}

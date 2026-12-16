/* Papel Atuação do caso sifão: tudo em função do tempo do vídeo T (um relógio só).
   Níveis de água por chaves (K), gás em bolinhas que andam do esgoto para a casa e param na água (ou passam, se o sifão
   secou), golpe d'água, vácuo, ventilação que se desenha, ar que entra pelo telhado, calendário, pergaminho, jarra. */
import { THREE, K, clamp, ease, lerp, back } from '../../../nucleo/core.js';
import * as C from './caminhos.js';

const { PIA, VASO, RALO, S1775, CAIXA } = C;
const k3 = (v) => Math.round(v * 2000) / 2000; /* chave do polígono: refaz a geometria só quando o nível muda meio milímetro */
const passo = (t) => K(t.map(([a, b]) => [a, b]));

/* ---------------- níveis (y absoluto, em metros) ---------------- */
export const NIVEL_CUBA = K([[11.6, PIA.cheia], [13.8, 0.70]]);                           // pia cheia esvazia (abaixo de 0,757 não há cuba)
export const NIVEL_PIA = K([[54.6, PIA.soleira], [56.6, PIA.seco], [62.0, PIA.seco], [62.8, PIA.soleira],
  [70.3, PIA.soleira], [71.5, PIA.seco], [75.0, PIA.seco], [76.0, PIA.soleira]]);
export const NIVEL_RALO = K([[54.6, RALO.soleira], [56.6, RALO.seco], [61.2, RALO.seco], [62.2, RALO.soleira]]);
export const NIVEL_VASO = K([[64.6, VASO.soleira], [65.3, 0.30], [66.2, 0.30], [66.8, VASO.mergulho + 0.004], [67.4, VASO.mergulho + 0.004], [68.6, VASO.soleira]]);
const NIVEL_CAIXA_V = K([[64.4, 0.70], [65.6, 0.08], [67.2, 0.08], [70.0, 0.70]]);
export const PLUG = K([[11.5, 0], [11.9, 0.07]]);

/* ---------------- polígonos de água ---------------- */
const fx = (c, a, b, r) => C.faixa(c.slice(a, b), (i) => -(Array.isArray(r) ? r[a + i] : r), (i) => (Array.isArray(r) ? r[a + i] : r));
const BAND_CUBA = fx(PIA.c, 0, PIA.iBacia + 1, PIA.r);
const BAND_PIA = fx(PIA.c, PIA.iBacia, PIA.iAgua + 1, PIA.r);
const BAND_VASO = fx(VASO.c, 0, VASO.iCrista + 1, VASO.r);
const BAND_S = fx(S1775.c, 0, S1775.iCrista + 1, S1775.r);
function poliRalo(L) {
  const R = RALO; if (L <= R.lamBase) return [[R.x0, R.fundo], [R.x1, R.fundo], [R.x1, L], [R.x0, L]];
  return [[R.x0, R.fundo], [R.x1, R.fundo], [R.x1, L], [R.lam1, L], [R.lam1, R.lamBase], [R.lam0, R.lamBase], [R.lam0, L], [R.x0, L]];
}
function onda(x0, x1, y, amp, T, n = 24) { const p = []; for (let i = 0; i <= n; i++) { const x = x0 + (x1 - x0) * i / n; p.push([x, y + amp * Math.sin(x * 14 + T * 2.2)]); } return p; }

/* ---------------- caminhos do gás (do esgoto para dentro da casa) ---------------- */
const ry = C.RAMAL_Y;
const SUBIDA = [[C.X_QUEDA, -1.95], [C.X_QUEDA, ry(C.X_QUEDA - C.R_QUEDA) + 0.01]];
function caminhoGas(x, resto) { return C.reamostra([...SUBIDA, [x, ry(x) + 0.005], ...resto], 0.01); }
const piaVolta = PIA.c.slice(PIA.iBacia).reverse();
const valeVolta = VASO.c.slice().reverse();
export const GAS = [
  { nome: 'pia', c: caminhoGas(PIA.xDesce, [...piaVolta, [0, 1.05]]), nivel: NIVEL_PIA, mergulho: PIA.mergulho, crista: [PIA.xDesce - 0.05, 0.505] },
  { nome: 'vaso', c: caminhoGas(VASO.xSaida, [[VASO.xSaida, 0], ...valeVolta, [C.X_VASO - 0.04, 0.6]]), nivel: NIVEL_VASO, mergulho: VASO.mergulho, crista: [VASO.xSaida - 0.03, 0.22] },
  { nome: 'ralo', c: caminhoGas(RALO.xDesce, [[RALO.xDesce, RALO.saidaY], [RALO.x1, RALO.saidaY], [RALO.lam1 + 0.03, RALO.saidaY], [RALO.lam1 + 0.03, RALO.lamBase - 0.008],
    [RALO.lam0 - 0.03, RALO.lamBase - 0.008], [RALO.lam0 - 0.045, -0.03], [RALO.lam0 - 0.045, 0.25]]), nivel: NIVEL_RALO, mergulho: RALO.lamBase, crista: [RALO.lam1 + 0.03, RALO.saidaY] },
];
for (const g of GAS) {
  g.S = C.acumulado(g.c); g.tot = g.S.at(-1);
  let ib = 0, d = 1e9; g.c.forEach(([x, y], i) => { const e = Math.hypot(x - g.crista[0], y - g.crista[1]); if (e < d) { d = e; ib = i; } }); g.iCrista = ib;
}
/* onde a bolha para: primeiro ponto depois da crista em que a linha do meio encosta na água */
function barreira(g, L, raio) {
  if (L < g.mergulho - 0.002) return null;
  for (let i = g.iCrista; i < g.c.length; i++) if (g.c[i][1] <= L + raio) return g.S[i];
  return null;
}
const V_GAS = 0.55, INTERVALO = 0.55;
function gas(M, T) {
  M.gas.comeca();
  for (const [gi, g] of GAS.entries()) {
    const L = g.nivel(T), sb = barreira(g, L, 0.012), n = Math.ceil((g.tot + 0.4) / (V_GAS * INTERVALO)), ciclo = n * V_GAS * INTERVALO;
    for (let j = 0; j < n; j++) {
      const s = ((T + gi * 0.21) * V_GAS + j * V_GAS * INTERVALO) % ciclo;
      let ss = s, esc = 1;
      if (sb !== null && s > sb) { const u = (s - sb) / V_GAS; if (u > 0.55) continue; ss = sb - 0.035 * Math.sin(Math.min(1, u / 0.3) * Math.PI) * (1 - u); esc = 1 - ease(clamp((u - 0.25) / 0.3)); }
      else if (s > g.tot - 0.25) esc = clamp((g.tot - s) / 0.25);
      if (s > g.tot) continue;
      const [x, y] = C.pontoEm(g.c, g.S, ss), w = 0.004 * Math.sin(j * 1.7 + T * 6);
      M.gas.poe(x + w, y + w * 0.5, -0.02, esc * (0.85 + 0.15 * Math.sin(j * 2.3)));
    }
  }
  M.gas.fim();
}

/* ---------------- gotas (água correndo), vapor, ar ---------------- */
const ESCOA = C.reamostra([...PIA.c.slice(PIA.iBacia - 6)], 0.01), ESCOA_S = C.acumulado(ESCOA);
const SUCCAO = C.reamostra(PIA.c.slice(PIA.c.findIndex(([x, y]) => x > 0.09 && y > 0.44)), 0.01), SUCCAO_S = C.acumulado(SUCCAO);
const AR_C = C.reamostra([[C.X_QUEDA, 3.45], [C.X_QUEDA, C.QUEDA.yVent], ...C.VENT.c.slice().reverse()], 0.01), AR_S = C.acumulado(AR_C);
function fluxo(B, c, S, T, a, b, n, vel, z = -0.02, jit = 0.006) {
  if (T < a || T > b + S.at(-1) / vel) return; const tot = S.at(-1);
  for (let j = 0; j < n; j++) { const nasce = a + (b - a) * j / n; const s = (T - nasce) * vel; if (s < 0 || s > tot) continue;
    const [x, y] = C.pontoEm(c, S, s); B.poe(x + jit * Math.sin(j * 3.1), y + jit * Math.cos(j * 2.3), z, clamp((tot - s) / 0.05) * clamp(s / 0.03)); }
}
function vapor(M, T) {
  if (T < 54.4 || T > 57.2) return;
  for (const [x0, y0, larg, alto] of [[0, PIA.mergulho + 0.02, 0.016, 0.45], [RALO.lam0 - 0.045, RALO.lamBase, 0.03, 0.3]])
    for (let j = 0; j < 10; j++) { const nasce = 54.6 + j * 0.2, u = (T - nasce) / 1.1; if (u < 0 || u > 1) continue;
      M.vapor.poe(x0 + larg * Math.sin(j * 2.1 + u * 5), y0 + alto * u, -0.02, Math.sin(u * Math.PI)); }
}

/* golpe d'água: tampão de água que desce do vaso, corre pelo ramal e cai no tubo de queda */
const GOLPE = C.arredonda([[VASO.xSaida, 0.02], [VASO.xSaida, ry(VASO.xSaida)], [C.X_QUEDA - 0.02, ry(C.X_QUEDA - 0.02)], [C.X_QUEDA, -1.9]], [0.05, 0.05], 0.01);
const GOLPE_S = C.acumulado(GOLPE);
const S_GOLPE = K([[66.3, 0], [68.8, GOLPE_S.at(-1) + 0.5]], (u) => u);
/* vácuo: atrás do golpe, no ramal (do vaso para a esquerda) e no cano da pia */
const VAC_RAMAL = C.reamostra([[VASO.xSaida, ry(VASO.xSaida)], [PIA.xDesce, ry(PIA.xDesce)]], 0.02);
const VAC_PIA = C.reamostra([[PIA.xDesce, ry(PIA.xDesce)], [PIA.xDesce, PIA.yTe + 0.1]], 0.02);

/* ventilação: pedaços em ordem de 73,8 a 75,6 */
const VENT_U = K([[73.8, 0], [75.6, 1]], (u) => u);

export function atuar(M, T) {
  /* pia */
  const Lc = NIVEL_CUBA(T); M.aguaCuba ||= new M.Poligono(M.scene, M.matAgua);
  M.aguaCuba.set(Lc > 0.757 ? C.recorta(BAND_CUBA, Lc) : null, k3(Lc));
  const Lp = NIVEL_PIA(T); M.aguaPia.set(C.recorta(BAND_PIA, Lp), k3(Lp));
  M.pia.plug.position.y = 0.758 + PLUG(T);
  /* vaso e caixa acoplada */
  const Lv = NIVEL_VASO(T); M.aguaVaso.set(C.recorta(BAND_VASO, Lv), k3(Lv));
  const [a0, b0, a1, b1] = M.vaso.caixa, nv = NIVEL_CAIXA_V(T); M.aguaCaixa.set([[a0, b0], [a1, b0], [a1, b0 + (b1 - b0) * nv], [a0, b0 + (b1 - b0) * nv]], k3(nv));
  /* ralo */
  const Lr = NIVEL_RALO(T); M.aguaRalo.set(poliRalo(Lr), k3(Lr));
  /* 1775 */
  M.aguaS.set(C.recorta(BAND_S, S1775.soleira), 1);
  /* esgoto na caixa de inspeção (com ondinha) e na rede */
  const w = 0.08, top = onda(CAIXA.x1 - w, CAIXA.x0 + w, CAIXA.esgoto, 0.008, T);
  M.esgotoCaixa.set([[CAIXA.x0 + w, CAIXA.y0 + w], [CAIXA.x1 - w, CAIXA.y0 + w], ...top], Math.round(T * 15));
  M.esgotoRede.set(C.faixa(M.rede.redeC, -CAIXA.rSaida, -0.01), 1);

  /* gás */
  gas(M, T);
  /* gotas: pia esvazia; jarra; sucção do sifão */
  M.gotas.comeca();
  fluxo(M.gotas, ESCOA, ESCOA_S, T, 11.7, 14.2, 34, 0.9);
  fluxo(M.gotas, SUCCAO, SUCCAO_S, T, 70.3, 71.4, 14, 1.1);
  if (T > 60.5 && T < 62.6) {   /* jarra: sobe, inclina, despeja na grelha, volta */
    M.jarra.g.visible = true; const u = ease(clamp((T - 60.5) / 0.4)) * (1 - ease(clamp((T - 62.2) / 0.4)));
    M.jarra.g.position.set(2.24, lerp(0.75, 0.30, u), 0.02); M.jarra.corpo.rotation.z = -1.75 * ease(clamp((T - 60.8) / 0.3)) * (1 - ease(clamp((T - 62.0) / 0.3)));
    if (T > 61.0 && T < 62.1) { M.jarra.corpo.updateWorldMatrix(true, false); const bico = new THREE.Vector3(0.115, 0.235, 0).applyMatrix4(M.jarra.corpo.matrixWorld);
      for (let j = 0; j < 12; j++) { const u2 = ((T * 3 + j / 12) % 1); const x = lerp(bico.x, RALO.x0 + 0.04, u2), y = lerp(bico.y, -0.08, u2) - 0.12 * u2 * (1 - u2);
        M.gotas.poe(x, y, 0.02, 1.2); } }
  } else M.jarra.g.visible = false;
  M.gotas.fim();
  M.vapor.comeca(); vapor(M, T); M.vapor.fim();
  M.ar.comeca(); fluxo(M.ar, AR_C, AR_S, T, 76.6, 82.6, 26, 1.4); M.ar.fim();

  /* golpe d'água e vácuo */
  const sg = S_GOLPE(T);
  M.golfada.set(T > 66.25 && T < 68.9 ? C.faixa(C.corta(GOLPE, Math.max(0, sg - 0.45), Math.min(GOLPE_S.at(-1), sg)), -0.042, 0.042) : null, Math.round(sg * 100));
  if (T > 67.9 && T < 71.8) {
    const u1 = ease(clamp((T - 67.9) / 0.6)), u2 = ease(clamp((T - 68.5) / 0.6));
    const r1 = C.corta(VAC_RAMAL, 0, C.acumulado(VAC_RAMAL).at(-1) * u1), poly = [...C.faixa(r1, -0.045, 0.045)];
    M.vacuo.set(poly, 'r' + Math.round(u1 * 50));
    M.vacuoPia ||= new M.Poligono(M.scene, M.vacuo.mat, { zf: -0.02, prof: 0.004, contorno: false });
    M.vacuoPia.set(u2 > 0.01 ? C.faixa(C.corta(VAC_PIA, 0, C.acumulado(VAC_PIA).at(-1) * u2), -0.018, 0.018) : null, 'p' + Math.round(u2 * 50));
    M.vacuo.mat.opacity = 0.55 * (1 - ease(clamp((T - 71.2) / 0.6)));
  } else { M.vacuo.set(null, 'x'); if (M.vacuoPia) M.vacuoPia.set(null, 'x'); }

  /* ventilação: tampões somem e o cano cresce em pedaços */
  const uv = VENT_U(T), nP = M.vent.pedacos.length;
  M.vent.pedacos.forEach((p, i) => { p.visible = i < uv * nP; });
  M.pia.tampa.visible = M.rede.tampaQ.visible = T < 73.8;

  /* calendário: só existe na cena das semanas (entra e sai com escala; nunca fica cortado na borda de outros planos) */
  { const s = back(clamp((T - 52.7) / 0.35)) * (1 - ease(clamp((T - 55.3) / 0.3))); M.cal.g.visible = s > 0.01; M.cal.g.scale.setScalar(Math.max(0.01, s)); }
  /* calendário: três semanas arrancadas */
  M.cal.folhas.forEach((f, i) => { if (i > 2) return; const u = ease(clamp((T - (53.3 + i * 0.45)) / 0.4)); f.rotation.x = -2.9 * u; f.visible = u < 0.98; });
  /* pergaminho: desenrola de cima para baixo */
  const up = ease(clamp((T - 43.0) / 1.0)), v = M.vitrine;
  v.folha.scale.y = Math.max(0.001, up); v.folha.visible = up > 0.005; v.tex.repeat.y = Math.max(0.001, up); v.tex.offset.y = 1 - Math.max(0.001, up);
  v.rolo1.position.y = 0; v.rolo2.position.y = -0.78 * up;
}

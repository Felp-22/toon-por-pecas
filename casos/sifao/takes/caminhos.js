/* Caminhos dos canos do caso sifão, sem three.js (o Node lê também: cameras.js e assuntos.js usam as medidas).
   Unidade: metro. Tudo no plano do corte (z = 0), x para a direita, y para cima; piso do banheiro em y = 0.
   Um cano é a linha do meio (cantos arredondados) + raio interno por ponto. Daí saem:
   - as paredes cortadas (faixas entre r e r + parede, dos dois lados);
   - a água: a faixa interna recortada abaixo do nível (o nível sobe e desce: esvaziar, evaporar, sifonagem);
   - a soleira (altura em que a água transborda para a saída) e o mergulho (topo interno da curva). Fecho = soleira - mergulho. */
export const cl = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));

/* linha com cantos arredondados (curva de 2º grau em cada canto), depois amostrada a cada `passo` m */
export function arredonda(cantos, raios, passo = 0.006) {
  const out = [cantos[0]]; const rr = (i) => (Array.isArray(raios) ? raios[i - 1] : raios);
  for (let i = 1; i < cantos.length - 1; i++) {
    const [p0, p1, p2] = [cantos[i - 1], cantos[i], cantos[i + 1]];
    const l1 = Math.hypot(p1[0] - p0[0], p1[1] - p0[1]), l2 = Math.hypot(p2[0] - p1[0], p2[1] - p1[1]);
    const t = Math.min(rr(i), l1 / 2, l2 / 2);
    const A = [p1[0] + (p0[0] - p1[0]) * t / l1, p1[1] + (p0[1] - p1[1]) * t / l1], B = [p1[0] + (p2[0] - p1[0]) * t / l2, p1[1] + (p2[1] - p1[1]) * t / l2];
    out.push(A); for (let k = 1; k < 12; k++) { const u = k / 12; out.push([(1 - u) ** 2 * A[0] + 2 * u * (1 - u) * p1[0] + u * u * B[0], (1 - u) ** 2 * A[1] + 2 * u * (1 - u) * p1[1] + u * u * B[1]]); } out.push(B);
  }
  out.push(cantos[cantos.length - 1]);
  return reamostra(out, passo);
}
export function reamostra(c, passo) {
  const S = acumulado(c), tot = S[S.length - 1], n = Math.max(2, Math.ceil(tot / passo) + 1), out = [];
  for (let i = 0; i < n; i++) out.push(pontoEm(c, S, tot * i / (n - 1)));
  return out;
}
export function acumulado(c) { const S = [0]; for (let i = 1; i < c.length; i++) S.push(S[i - 1] + Math.hypot(c[i][0] - c[i - 1][0], c[i][1] - c[i - 1][1])); return S; }
export function pontoEm(c, S, s) {
  s = cl(s, 0, S[S.length - 1]); let i = 1; while (i < S.length - 1 && S[i] < s) i++;
  const u = (s - S[i - 1]) / Math.max(1e-9, S[i] - S[i - 1]); return [c[i - 1][0] + (c[i][0] - c[i - 1][0]) * u, c[i - 1][1] + (c[i][1] - c[i - 1][1]) * u];
}
/* normal à esquerda de quem anda pela linha (lado +1) */
export function normais(c) {
  return c.map((_, i) => { const a = c[Math.max(0, i - 1)], b = c[Math.min(c.length - 1, i + 1)]; const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1; return [-dy / l, dx / l]; });
}
/* d: número ou função (i) -> deslocamento */
export function desloca(c, d, N = normais(c)) { return c.map((p, i) => { const k = typeof d === 'function' ? d(i) : d; return [p[0] + N[i][0] * k, p[1] + N[i][1] * k]; }); }
export function faixa(c, d0, d1) { const N = normais(c); return [...desloca(c, d0, N), ...desloca(c, d1, N).reverse()]; }
/* pedaço da linha entre os comprimentos s0 e s1 */
export function corta(c, s0, s1) {
  const S = acumulado(c); const out = [pontoEm(c, S, s0)];
  for (let i = 0; i < c.length; i++) if (S[i] > s0 + 1e-6 && S[i] < s1 - 1e-6) out.push(c[i]);
  out.push(pontoEm(c, S, s1)); return out;
}
/* recorte do polígono pelo semiplano y <= L (Sutherland-Hodgman) */
export function recorta(poly, L) {
  const out = []; for (let i = 0; i < poly.length; i++) {
    const a = poly[i], b = poly[(i + 1) % poly.length], ia = a[1] <= L, ib = b[1] <= L;
    if (ia) out.push(a); if (ia !== ib) { const u = (L - a[1]) / (b[1] - a[1]); out.push([a[0] + (b[0] - a[0]) * u, L]); } }
  return out;
}
const rDe = (r, i) => (Array.isArray(r) ? r[i] : r);
const maisBaixo = (c, ate) => { let iMin = 0; for (let i = 0; i < ate; i++) if (c[i][1] < c[iMin][1]) iMin = i; return iMin; };
/* soleira: do ponto mais baixo da curva (procurado só até `ate`) em diante, a maior altura do "chão" do cano */
export function soleira(c, r, ate = c.length) {
  const N = normais(c), iMin = maisBaixo(c, ate);
  let s = -1e9; for (let i = iMin; i < c.length; i++) { const ri = rDe(r, i); s = Math.max(s, Math.min(c[i][1] + N[i][1] * ri, c[i][1] - N[i][1] * ri)); }
  return s;
}
/* mergulho: topo interno no ponto mais baixo da curva (o gás só passa com a água abaixo daqui) */
export function mergulho(c, r, ate = c.length) {
  const N = normais(c), iMin = maisBaixo(c, ate), ri = rDe(r, iMin);
  return Math.max(c[iMin][1] + N[iMin][1] * ri, c[iMin][1] - N[iMin][1] * ri);
}

/* ---------------- os canos da casa ---------------- */
/* ramal sob o piso (2% de caimento) até o tubo de queda */
export const RAMAL_Y = (x) => -0.40 - 0.06 * (x - 0.32) / 3.23;
export const R_RAMAL = 0.05, R_QUEDA = 0.05, X_QUEDA = 3.60;

/* pia: cuba (raio cresce para cima) + sifão em U + braço até o cano que desce ao ramal */
const PIA_C = arredonda([[0, 0.90], [0, 0.42], [0.11, 0.42], [0.11, 0.51], [0.40, 0.51], [0.40, RAMAL_Y(0.40) + R_RAMAL]], [0.05, 0.05, 0.035, 0.05]);
const PIA_R = PIA_C.map(([x, y]) => (x < 0.005 && y > 0.757 ? 0.02 + 0.21 * Math.pow(cl((y - 0.76) / 0.14), 0.55) : 0.02));
const iAguaPia = PIA_C.findIndex(([x, y]) => x > 0.17 && y > 0.45);
export const PIA = { c: PIA_C, r: PIA_R, iAgua: iAguaPia, soleira: soleira(PIA_C, PIA_R, iAguaPia), mergulho: mergulho(PIA_C, PIA_R, iAguaPia),
  iBacia: PIA_C.findIndex(([, y]) => y < 0.757), xDesce: 0.40, yTe: 0.36, cheia: 0.86, rBorda: 0.25 };
PIA.seco = PIA.mergulho - 0.016;   /* sobra um fio no fundo; o gás passa por cima */

/* vaso sanitário (origem no piso, x 1,45): bacia (raio cresce para cima) + sifão escondido na louça + saída no piso */
export const X_VASO = 1.45;
const V0 = X_VASO;
const VASO_C = arredonda([[V0 - 0.04, 0.42], [V0 - 0.03, 0.14], [V0 + 0.06, 0.09], [V0 + 0.12, 0.22], [V0 + 0.23, 0.22], [V0 + 0.23, 0.0]], [0.06, 0.04, 0.05, 0.05]);
const VS = acumulado(VASO_C); const sFundo = VS[VASO_C.findIndex(([, y]) => y < 0.15)];
const VASO_R = VASO_C.map(([x, y], i) => (VS[i] < sFundo ? 0.028 + 0.16 * Math.pow(cl((y - 0.14) / 0.28), 0.6) : x > V0 + 0.2 && y < 0.06 ? 0.028 + 0.017 * (1 - y / 0.06) : 0.028));
const iCrista = VASO_C.findIndex(([x]) => x > V0 + 0.18);
export const VASO = { c: VASO_C, r: VASO_R, soleira: soleira(VASO_C, VASO_R, iCrista), mergulho: mergulho(VASO_C, VASO_R, iCrista), xSaida: V0 + 0.23, iCrista };

/* ralo de chão sifonado: caixa com uma lâmina no meio; grelha só sobre a entrada; saída pelo lado direito */
export const RALO = { x0: 2.31, x1: 2.51, fundo: -0.20, topo: -0.012, lam0: 2.40, lam1: 2.415, lamBase: -0.175, saidaY: -0.10, rSaida: 0.02, xDesce: 2.66 };
RALO.soleira = RALO.saidaY - RALO.rSaida; RALO.seco = RALO.fundo + 0.006;
RALO.c = arredonda([[RALO.x1, RALO.saidaY], [RALO.xDesce, RALO.saidaY], [RALO.xDesce, RAMAL_Y(RALO.xDesce) + R_RAMAL]], 0.04);

export const RAMAL = { c: reamostra([[0.32, RAMAL_Y(0.32)], [X_QUEDA - R_QUEDA, RAMAL_Y(X_QUEDA - R_QUEDA)]], 0.02) };
export const QUEDA = { c: reamostra([[X_QUEDA, 3.30], [X_QUEDA, -2.0]], 0.02), topo: 3.30, base: -2.0, yVent: 2.55 };
export const VASO_DESCE = { c: reamostra([[VASO.xSaida, 0.0], [VASO.xSaida, RAMAL_Y(VASO.xSaida) + R_RAMAL]], 0.01), r: 0.045 };
/* ventilação: sai do cano da pia, sobe pela parede e entra no tubo de queda acima do teto do banheiro */
export const VENT = { c: arredonda([[PIA.xDesce + 0.02, PIA.yTe], [0.52, PIA.yTe], [0.52, QUEDA.yVent], [X_QUEDA - R_QUEDA, QUEDA.yVent]], [0.04, 0.06]), r: 0.02 };
/* caixa de inspeção no chão: o tubo de queda despeja aqui; o esgoto segue para a rede */
export const CAIXA = { x0: 3.40, x1: 4.40, y0: -2.62, y1: -1.75, esgoto: -2.38, saidaY: -2.40, rSaida: 0.08 };
/* estação 1775: cano em S de latão numa vitrine, do lado de fora da casa */
export const S1775 = { x: -1.50, y: 0.55, r: 0.025 };
S1775.c = arredonda([[S1775.x - 0.10, S1775.y + 0.30], [S1775.x - 0.10, S1775.y], [S1775.x, S1775.y], [S1775.x, S1775.y + 0.14], [S1775.x + 0.10, S1775.y + 0.14], [S1775.x + 0.10, S1775.y - 0.12]], [0.05, 0.05, 0.05, 0.05]);
S1775.iCrista = S1775.c.findIndex(([x, y]) => x > S1775.x + 0.06 && y > S1775.y + 0.1);
S1775.soleira = soleira(S1775.c, S1775.r, S1775.iCrista); S1775.mergulho = mergulho(S1775.c, S1775.r, S1775.iCrista);

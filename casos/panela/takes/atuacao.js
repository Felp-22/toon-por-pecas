/* Papel Atuação do caso panela: tudo em função do tempo do vídeo T (um relógio só).
   Pressão (fração da pressão de trabalho, 1 = 80 kPa) por chaves; o peso balança quando ela chega a 1 e o furo está livre;
   espuma entope o furo; o pino vermelho sobe; espuma entope o pino também; a borracha sai pela janela; tudo volta;
   a trava amarela segura a tampa; o fogo apaga, a pressão cai, a trava desce, a tampa gira e sobe. */
import { K, clamp, ease, back, lerp } from '../../../nucleo/core.js';
import * as G from './geo.js';

const k4 = (v) => Math.round(v * 4000) / 4000;
const tri = (T, a, b, f = 0.3) => clamp((T - a) / f) * clamp((b - T) / f);   /* 0 → 1 → 0, rampas de f s */
const h = (i, s = 1) => { const x = Math.sin(i * 127.1 + s * 311.7) * 43758.5453; return x - Math.floor(x); };   /* acaso fixo por índice */

/* ---------------- linha do tempo ---------------- */
export const CORTE = (T) => ease((T - 6.75) / 0.85);
export const PRESSAO = K([[0, 1], [6.4, 1], [7.6, 0.15], [9.2, 0.15], [14.3, 0.93], [31.6, 0.96], [32.4, 1.0], [39.8, 1.0], [41.0, 1.02], [45.0, 1.22], [50.1, 1.32],
  [51.2, 1.12], [55.2, 1.12], [56.2, 1.16], [61.4, 1.48], [62.8, 1.05], [64.8, 0.98], [66.0, 1.0], [75.3, 1.0], [77.0, 0.0]]);
/* o peso balança: abertura (0 a 6,3), "levanta e balança" (32,3 a 39,9) e de novo depois que tudo volta (65,8 a 76,7) */
const BALANCA = [[-1, 6.3], [32.3, 39.9], [65.8, 76.7]];
const balanca = (T) => Math.max(...BALANCA.map(([a, b]) => tri(T, a, b, 0.35)));
export const ENTOPE_FURO = (T) => tri(T, 40.3, 65.5, 0.45);
export const ESPUMA = (T) => ease((T - 41.2) / 1.1) * (1 - ease((T - 65.1) / 0.6));
export const ENTOPE_SEG = (T) => tri(T, 55.4, 65.5, 0.45);
export const PINO_SOBE = (T) => (T < 50.0 ? 0 : back(clamp((T - 50.0) / 0.25))) * (1 - ease((T - 65.4) / 0.35));
export const BORRACHA_SAI = (T) => ease((T - 61.35) / 0.45) * (1 - ease((T - 64.9) / 0.6));
export const NIVEL = K([[42.9, G.AGUA], [43.5, 0.128], [44.5, 0.128], [45.3, G.AGUA]]);
export const TRAVA_SOBE = (T) => ease((T - 11.8) / 0.45) * (1 - ease((T - 76.75) / 0.35)) + 0.12 * Math.sin(clamp((T - 66.6) / 0.3) * Math.PI);
export const GIRO = (T) => -0.045 * Math.sin(clamp((T - 70.95) / 0.7) * Math.PI) * (1 - 0.5 * Math.sin(clamp((T - 70.95) / 0.7) * Math.PI * 3) ** 2) - 0.38 * ease((T - 77.55) / 0.5);
export const SOBE_TAMPA = (T) => 0.075 * ease((T - 78.0) / 0.6);
export const FOGO = (T) => 1 - ease((T - 74.75) / 0.6);

/* ---------------- vapor e bolhas ---------------- */
function vaporDentro(M, T, L) {
  const B = M.vaporDentro; B.comeca(); if (CORTE(T) < 0.5) { B.fim(); return; }
  const p = clamp(PRESSAO(T) / 1.45), n = Math.round(B.lista.length * p), y0 = L + 0.008, y1 = 0.152;
  for (let i = 0; i < n; i++) {
    const vel = 0.6 + 2.4 * p, x = -0.1 + 0.2 * ((h(i) + 0.03 * Math.sin(T * vel + i)) % 1), y = y0 + (y1 - y0) * ((h(i, 2) + 0.02 * Math.cos(T * vel * 1.3 + i * 2)) % 1);
    B.poe(x, y, 0.003, 0.8 + 0.4 * h(i, 3));
  }
  /* abrindo: o resto do vapor sobe pela boca */
  if (T > 77.9) for (let j = 0; j < 14; j++) { const u = ((T - 77.9) * 0.55 + j / 14) % 1; if (T - 77.9 < u / 0.55) continue;
    B.poe(-0.08 + 0.16 * h(j, 5) + 0.01 * Math.sin(u * 6 + j), 0.13 + 0.17 * u, 0.003, 1.4 * Math.sin(u * Math.PI)); }
  B.fim();
}
function fervura(M, T, L) {
  const B = M.fervura; B.comeca(); const forca = clamp((T - 8.0) / 2) * clamp(1 - (T - 75.0) / 2.5) + (T < 8 ? 1 : 0);
  if (forca > 0.02 && CORTE(T) > 0.3) for (let i = 0; i < 40; i++) { const ciclo = 0.9 + 0.6 * h(i, 7), u = ((T + h(i, 8) * 5) / ciclo) % 1;
    if (h(i, 9) > forca) continue; const x = -0.1 + 0.2 * h(i, 10) + 0.004 * Math.sin(u * 12 + i);
    B.poe(x, G.FUNDO + 0.004 + (L - G.FUNDO - 0.006) * u, 0.002, 0.6 + 0.6 * u); }
  B.fim();
}
/* jatos de vapor: saem por baixo do peso (balançando), pela segurança e pela janela */
function jatos(M, T, base) {
  const B = M.jatos; B.comeca(); const [ox, oy] = base;
  const jato = (x0, y0, dx, dy, forca, n, alcance, fase) => { for (let j = 0; j < n; j++) { const u = ((T * 2.2 + j / n + fase) % 1);
    if (h(j, fase * 10 + 3) > forca) continue; B.poe(ox + x0 + dx * alcance * u + 0.003 * Math.sin(j * 3 + T * 9), oy + y0 + dy * alcance * u + alcance * 0.25 * u * u, 0.004, (0.5 + 1.6 * u) * Math.sin(Math.PI * Math.min(1, u * 1.15))); } };
  const bal = balanca(T) * (1 - ENTOPE_FURO(T)), lift = G.SOBE_PESO * bal;
  if (bal > 0.02) { jato(0.023, 0.188 + lift, 1, 0.35, bal, 10, 0.05, 0.1); jato(-0.023, 0.188 + lift, -1, 0.35, bal, 10, 0.05, 0.6); }
  const seg = tri(T, 50.1, 55.6, 0.3) * (PINO_SOBE(T) > 0.5 ? 1 : 0);
  if (seg > 0.02) { jato(G.XS + 0.009, 0.186 + G.SOBE_SEG, 1, 0.5, seg, 10, 0.045, 0.3); jato(G.XS - 0.009, 0.186 + G.SOBE_SEG, -1, 0.5, seg, 10, 0.045, 0.8); }
  const lado = tri(T, 62.4, 65.0, 0.35);
  if (lado > 0.02) jato(0.142, 0.1575, 1, 0.1, lado, 16, 0.09, 0.45);
  B.fim();
}
/* espuma: sobe da água em coluna até o furo do meio; depois se espalha até a segurança */
function espuma(M, T, L) {
  const B = M.espuma; B.comeca(); const e = ESPUMA(T), es = ENTOPE_SEG(T);
  if (e > 0.01) for (let i = 0; i < 70; i++) {
    const vaiSeg = i >= 44; const u = h(i, 11);
    const s = vaiSeg ? e * es : e; if (s < 0.02) continue;
    let x, y;
    if (!vaiSeg) { y = L + (0.160 - L) * Math.min(1, u * 1.05) * clamp(s * 1.4 - u * 0.4); x = (h(i, 12) - 0.5) * (0.06 - 0.03 * u); }
    else { const v = (i - 44) / 26; x = lerp(0.015, G.XS, v) + (h(i, 13) - 0.5) * 0.012; y = 0.152 + 0.006 * h(i, 14) - 0.01 * Math.sin(v * Math.PI) * 0; }
    B.poe(x + 0.0015 * Math.sin(T * 3 + i), y + 0.0015 * Math.cos(T * 2.6 + i), 0.004, s * (0.7 + 0.5 * h(i, 15)));
  }
  B.fim();
}

export function atuar(M, T) {
  const t = M.tampa, c = CORTE(T);
  /* corte: as metades da frente deslizam para a direita e somem */
  for (const f of M.FRENTE) { const [x, y, z] = f.userData.base; f.position.set(x + 0.5 * c, y, z + 0.1 * c); f.visible = c < 0.999; }
  /* tampa: gira (tentativa e abertura) e sobe; ganchos saem do plano do corte quando ela gira para abrir */
  t.g.rotation.y = GIRO(T); t.g.position.y = SOBE_TAMPA(T);
  const gs = 1 - ease((T - 77.5) / 0.15); for (const g of t.ganchos) { g.visible = gs > 0.01; g.scale.setScalar(Math.max(0.01, gs)); }
  /* peso */
  const bal = balanca(T) * (1 - ENTOPE_FURO(T));
  t.pesoPiv.position.y = 0.2002 + G.SOBE_PESO * bal * (0.55 + 0.45 * Math.abs(Math.sin(T * 9.5)));
  t.pesoPiv.rotation.z = 0.13 * bal * Math.sin(T * 13.5);
  /* entupimentos */
  const ef = ENTOPE_FURO(T); t.tampaoC.visible = ef > 0.01; t.tampaoC.scale.set(1, Math.max(0.01, ef), 1);
  const es = ENTOPE_SEG(T); t.tampaoS.visible = es > 0.01; t.tampaoS.scale.set(1, Math.max(0.01, es), 1);
  /* pinos */
  t.pinoS.position.y = G.SOBE_SEG * PINO_SOBE(T);
  t.pinoT.position.y = G.SOBE_TRAVA * Math.min(1.12, TRAVA_SOBE(T));
  /* borracha */
  const bu = BORRACHA_SAI(T); t.borDir.set(G.borrachaSaindo(bu), k4(bu));
  /* água, feijões */
  const L = NIVEL(T); M.agua.scale.y = L - G.FUNDO - 0.0002;
  const forca = clamp((T - 8) / 2) * clamp(1 - (T - 75) / 2.5) + (T < 8 ? 1 : 0);
  M.feijoes.forEach((f, i) => { const [x, y, r] = f.userData.base; f.position.set(x + 0.0015 * forca * Math.sin(T * 5 + i), y + 0.002 * forca * Math.abs(Math.sin(T * 4 + i * 1.7)), 0); f.rotation.z = r + 0.15 * forca * Math.sin(T * 3 + i); });
  /* fogo */
  const fg = FOGO(T); M.cozinha.chamas.forEach((ch, i) => { const s = fg * (0.85 + 0.15 * Math.sin(T * 17 + i * 2.3)); ch.visible = fg > 0.01; ch.scale.set(Math.max(0.01, fg), Math.max(0.01, s), Math.max(0.01, fg)); });
  vaporDentro(M, T, L); fervura(M, T, L); espuma(M, T, L); jatos(M, T, [0, SOBE_TAMPA(T)]);
}

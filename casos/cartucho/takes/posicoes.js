/* Posições das estações e conta do voo da bala, sem three.js: cameras.js é lido também pelo Node (nucleo/checar.mjs). */
export const B_POS = [6.5, 4, 0], C2_POS = [100, 4, 0], F_POS = [130, 13, 0], E_POS = [80, 4, 0], RAIADO_POS = [48, 4, 0], GIRO_POS = [64, 4, 0];
const suave = (x) => { x = Math.min(1, Math.max(0, x)); return x * x * (3 - 2 * x); };
export const X_BOCA = B_POS[0] + 3.6 + 12;
/* a bala sai da boca em 42,85 s e para de ser seguida em 49,1 s, em x = 40 */
export const xVoo = (T) => { const u = suave((T - 42.85) / (49.1 - 42.85)); return X_BOCA + (40 - X_BOCA) * (1 - (1 - u) ** 1.6); };

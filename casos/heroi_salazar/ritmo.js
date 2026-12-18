/* ESTILO_V6 (18/12): rótulo da tarja por plano, transição de entrada (chicote, flash ou zoom, 0,25 s, com "vupt" no som)
   a cada 2 ou 3 planos, tranco nos impactos e quadro inclinado nos momentos tensos. Tempos em s do roteiro (linha.json). */
export const ROTULOS = {
  3: 'EM PORTUGAL', 4: 'A LICENÇA', 5: 'NA RUA', 6: 'A MULTA', 7: 'O FISCAL', 8: 'FÓSFOROS NACIONAIS',
  9: 'SEU VIZINHO', 10: 'ESSE ESTÁ EM DIA', 11: 'O JORNAL', 12: 'LÁPIS AZUL', 13: 'O CENSOR', 14: 'VISADO',
  15: 'NO CAFÉ', 16: 'O HOMEM DO JORNAL', 17: 'A PIDE', 18: 'VOCÊ RECLAMA', 19: 'ELE ANOTA', 20: 'DE MADRUGADA',
  21: 'NA SUA PORTA', 22: 'NA PRISÃO', 23: 'SEM DORMIR', 24: 'TARRAFAL', 25: 'MORTE LENTA', 26: 'MAIS DE 30',
  27: 'SUA ESPOSA', 28: '36 ANOS', 29: 'A CADEIRA', 30: 'E O ISQUEIRO?', 31: 'ATÉ 1970', 32: 'VOCÊ SOBREVIVERIA?',
};
/* transição de entrada do plano n (o resto é corte seco) */
export const TRANSICAO = {
  3: 'chicote', 6: 'zoom', 9: 'chicote', 11: 'flash', 14: 'zoom', 15: 'chicote', 17: 'chicote', 20: 'flash',
  22: 'zoom', 24: 'chicote', 27: 'flash', 28: 'chicote', 30: 'chicote', 32: 'zoom',
};
export const DUR_TRANS = 0.25;
/* impactos: [tempo, força] -> tremida que cai em ~0,3 s */
export const IMPACTOS = [[11.64, 0.8], [14.7, 0.4], [27.26, 1], [39.7, 0.5], [41.25, 0.9], [41.6, 0.9], [41.9, 0.6], [43.3, 0.8], [47.23, 0.7], [58.38, 1], [64.78, 0.5]];
/* quadro inclinado (rad) nos planos tensos */
export const INCLINA = { 16: 0.04, 19: -0.05, 21: 0.06, 22: -0.05, 23: 0.04, 29: -0.06 };
/* palco único da área segura (AREA_SEGURA.md): s 0,91 em torno de x 505, y 362 -> 330 */
export const PALCO = { s: 0.91, cx: 505, yOrig: 362, yDest: 330 };
/* ajuste do palco por plano (mesma conta, s e destino do ponto (505, 362)): planos de corpo inteiro com os pés até y 1340 */
export const PALCO_PLANO = {
  3: { s: 0.78, y: 150 }, 6: { s: 0.61, y: 375 }, 7: { s: 0.61, y: 375 }, 10: { s: 0.91, y: 130 }, 11: { s: 0.85, y: 210 },
  17: { s: 0.58, y: 420, x: 600 }, 19: { s: 0.75, y: 300, x: 498 }, 30: { s: 0.5, y: 760 },
};

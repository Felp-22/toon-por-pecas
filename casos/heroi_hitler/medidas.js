/* v6: tempos reais do filme com o gancho novo (P1 0–4,40; P2 até 5,58; P3+ = v5 + 1,43 s; gerado por trabalho/heroi_hitler/medidas_v6.py).
   Cortes e câmera do filme do Hitler. Não há original para medir: os tempos saem da nossa narração (audio/linha.json)
   e a câmera segue o molde do Stálin (avanço leve e contínuo em cada plano, de 1,5% a 10%: a regra da área segura
   é "zoom máximo 1,1", então nenhum plano passa de 10%, nem o P1 nem o retrato final).
   [n, ini, fim, zoom %, perfil por terço] */
const CORTES = [
  [1, 0.00, 4.40, 10, [0.29, 2.7, 11.27]], [2, 4.40, 5.58, 1.5],
  [3, 5.58, 7.68, 9], [4, 7.68, 9.85, 8],
  [5, 9.85, 11.78, 8], [6, 11.78, 13.76, 10], [7, 13.76, 15.58, 6], [8, 15.58, 17.43, 7],
  [9, 17.43, 19.98, 8], [10, 19.98, 22.38, 9],
  [11, 22.38, 24.43, 7], [12, 24.43, 26.73, 10],
  [13, 26.73, 28.38, 7], [14, 28.38, 29.93, 8], [15, 29.93, 31.18, 9], [16, 31.18, 32.43, 6],
  [17, 32.43, 34.53, 8], [18, 34.53, 36.58, 8],
  [19, 36.58, 38.88, 7], [20, 38.88, 40.38, 5], [21, 40.38, 41.58, 7],
  [22, 41.58, 46.13, 10],
  [23, 46.13, 47.78, 8], [24, 47.78, 49.33, 7], [25, 49.33, 51.08, 6], [26, 51.08, 52.88, 8],
  [27, 52.88, 55.13, 7], [28, 55.13, 57.63, 8], [29, 57.63, 59.78, 9],
  [30, 59.78, 61.13, 7], [31, 61.13, 62.48, 10],
  [32, 62.48, 64.83, 10, [31.23, 37.13, 47.9]],
];
export const MEDIDAS = Object.fromEntries(CORTES.map(([n, ini, fim, zoom, ter]) => [String(n), { ini, fim, zoom, zoom_ter: ter || [1, 1, 1], dx: 0, dy: 0, dx_ter: [0, 0, 0], dy_ter: [0, 0, 0], vel_ter: [3155.24, 1500.05, 844.38] }]));
MEDIDAS['1'].dx = -6219.18;

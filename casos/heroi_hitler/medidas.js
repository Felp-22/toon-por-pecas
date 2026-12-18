/* Cortes e câmera do filme do Hitler. Não há original para medir: os tempos saem da nossa narração (audio/linha.json)
   e a câmera segue o molde do Stálin (avanço leve e contínuo em cada plano, de 1,5% a 10%: a regra da área segura
   é "zoom máximo 1,1", então nenhum plano passa de 10%, nem o P1 nem o retrato final).
   [n, ini, fim, zoom %, perfil por terço] */
const CORTES = [
  [1, 0.00, 2.97, 10, [0.29, 2.7, 11.27]], [2, 2.97, 4.15, 1.5],
  [3, 4.15, 6.25, 9], [4, 6.25, 8.42, 8],
  [5, 8.42, 10.35, 8], [6, 10.35, 12.33, 10], [7, 12.33, 14.15, 6], [8, 14.15, 16.00, 7],
  [9, 16.00, 18.55, 8], [10, 18.55, 20.95, 9],
  [11, 20.95, 23.00, 7], [12, 23.00, 25.30, 10],
  [13, 25.30, 26.95, 7], [14, 26.95, 28.50, 8], [15, 28.50, 29.75, 9], [16, 29.75, 31.00, 6],
  [17, 31.00, 33.10, 8], [18, 33.10, 35.15, 8],
  [19, 35.15, 37.45, 7], [20, 37.45, 38.95, 5], [21, 38.95, 40.15, 7],
  [22, 40.15, 44.70, 10],
  [23, 44.70, 46.35, 8], [24, 46.35, 47.90, 7], [25, 47.90, 49.65, 6], [26, 49.65, 51.45, 8],
  [27, 51.45, 53.70, 7], [28, 53.70, 56.20, 8], [29, 56.20, 58.35, 9],
  [30, 58.35, 59.70, 7], [31, 59.70, 61.05, 10],
  [32, 61.05, 63.40, 10, [31.23, 37.13, 47.9]],
];
export const MEDIDAS = Object.fromEntries(CORTES.map(([n, ini, fim, zoom, ter]) => [String(n), { ini, fim, zoom, zoom_ter: ter || [1, 1, 1], dx: 0, dy: 0, dx_ter: [0, 0, 0], dy_ter: [0, 0, 0], vel_ter: [3155.24, 1500.05, 844.38] }]));
MEDIDAS['1'].dx = -6219.18;

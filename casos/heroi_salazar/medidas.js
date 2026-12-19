/* Cortes e câmera do filme do Salazar. Os tempos saem da nossa narração (trabalho/heroi_salazar/audio/linha.json):
   cada corte cai entre palavras. Câmera no molde do Stálin/Hitler: avanço leve e contínuo, de 4% a 10%
   (regra da área segura: zoom máximo 1,1). [n, ini, fim, zoom %, perfil por terço]
   19/12 (sem "Caiu o"): P1 vai até o quadro 137 (4,5667 s), em que a roleta trava e a voz começa "Salazar.". */
const CORTES = [
  [1, 0.00, 4.5667, 10, [0.29, 2.7, 11.27]], [2, 4.5667, 5.59, 1.5],
  [3, 5.59, 8.36, 8], [4, 8.36, 9.64, 7],
  [5, 9.64, 11.60, 8], [6, 11.60, 13.90, 7], [7, 13.90, 15.73, 8],
  [8, 15.73, 17.93, 9], [9, 17.93, 20.21, 7], [10, 20.21, 21.61, 6],
  [11, 21.61, 23.79, 8], [12, 23.79, 25.49, 7], [13, 25.49, 27.03, 6], [14, 27.03, 30.27, 9],
  [15, 30.27, 33.19, 8], [16, 33.19, 35.19, 7], [17, 35.19, 37.50, 8], [18, 37.50, 39.47, 6], [19, 39.47, 40.23, 5],
  [20, 40.23, 41.58, 6], [21, 41.58, 42.38, 5],
  [22, 42.38, 43.84, 7], [23, 43.84, 45.54, 8],
  [24, 45.54, 48.16, 9], [25, 48.16, 49.93, 7], [26, 49.93, 52.12, 8],
  [27, 52.12, 55.55, 8],
  [28, 55.55, 57.49, 7], [29, 57.49, 60.05, 6],
  [30, 60.05, 62.28, 7], [31, 62.28, 64.65, 8],
  [32, 64.65, 67.14, 10, [31.23, 37.13, 47.9]],
];
export const MEDIDAS = Object.fromEntries(CORTES.map(([n, ini, fim, zoom, ter]) => [String(n), { ini, fim, zoom, zoom_ter: ter || [1, 1, 1], dx: 0, dy: 0, dx_ter: [0, 0, 0], dy_ter: [0, 0, 0], vel_ter: [3155.24, 1500.05, 844.38] }]));
MEDIDAS['1'].dx = -6219.18;

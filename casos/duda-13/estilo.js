/* Estilo do caso: o mesmo 3D macio. voce = a Duda de noite; dia = a mesma Duda às nove, de boné; a Carol de sempre; Rose (salão) e Nina são novas. */
const DUDA = { pele: '#eeb08c', cabelo: '#8a3f1f', estilo: 'ondas', palpebra: '#c08cc0', batom: '#c8324a', calca: '#6f9fd0', barra: '#a9c6e2', sapato: '#f6efe8', sola: '#e6d6c4', capa: '#ff7fa8', rasgo: 1, pulseira: ['#241d2a', '#f2c94c'], risca: 0.12, unha: '#d2263c' };
export const ELENCO = {
  voce: { ...DUDA, roupa: '#e2322f', rimel: 0.8, franjas: ['longa', 'c1', 'c2', 'c3', 'c4'] },
  dia: { ...DUDA, camisa: 1, roupa: '#f3c64e', gola: '#fff3da', rimel: 0.35, franjas: ['c4', 'boa'] },
  carol: { pele: '#85492e', cabelo: '#33190f', estilo: 'cachos', palpebra: '#ea5f94', batom: '#b32c5c', roupa: '#12a99c', calca: '#f1e6d4', barra: '#f1e6d4', sapato: '#12988e', sola: '#f6efe4', capa: '#25c0b2', rimel: 0.5, pulseira: ['#241d2a', '#ff8fb0'], unha: '#ea5f94' },
  rose: { pele: '#8f5637', cabelo: '#a82c5e', estilo: 'puff', palpebra: '#d9a441', batom: '#b02a4c', social: 1, roupa: '#fdf3e2', gola: '#f0dcc0', punho: '#f0dcc0', avental: '#2f8a83', nomeAv: 'ROSE', calca: '#3a3444', sapato: '#fdf6ea', sola: '#e6d6c4', unha: '#f5c24a', rimel: 0, pulseira: ['#8f5637', '#8f5637'], capa: '#333333', mangaPadrao: 0.42 },
  nina: { pele: '#f0c09c', cabelo: '#2b2440', mecha: '#3fc4b4', estilo: 'chanel', risca: -0.25, palpebra: '#8fb0d8', batom: '#d2506a', social: 1, roupa: '#fdf3e2', gola: '#f0dcc0', punho: '#f0dcc0', avental: '#2f8a83', nomeAv: 'NINA', calca: '#3a3444', sapato: '#f59ac0', sola: '#fff1e0', unha: '#3fc4b4', rimel: 0, pulseira: ['#f0c09c', '#f0c09c'], capa: '#333333', mangaPadrao: 0.42 } };
export const BONE = { bone: '#2f6fc8', emblema: '#fff3da' };
export const LEGENDA = { x: 478, y: 1230, tamanho: 82, largura: 780, cores: ['#fffaf0', '#ffc53d', '#ff6a55'], contorno: '#1a1020' };
export const FOV = 24;

/* Estilo do caso: o mesmo 3D macio, festa de virada. Todo mundo de branco, menos a menina de macacão. Esmalte e pulseira dizem de quem é cada mão: Carol rosa, Bia roxo com pulseira turquesa, a menina de trás preto com pulseiras empilhadas. */
const B = { rimel: 0.3, pulseira: ['#e8b83a', '#fbf6ea'], capa: '#333333', barra: '#ece4d6', sapato: '#f6efe8', sola: '#e6d6c4' };
export const ELENCO = {
  voce: { pele: '#eeb08c', cabelo: '#8a3f1f', estilo: 'ondas', palpebra: '#c08cc0', batom: '#c8324a', roupa: '#fbf8f0', calca: '#f1ece0', barra: '#fbf8f0', sapato: '#e8c25a', sola: '#f6efe4', capa: '#ff7fa8', rimel: 0.7, pulseira: ['#241d2a', '#f2c94c'], risca: 0.12, unha: '#d2263c' },
  bia: { pele: '#d69a6c', cabelo: '#e3b25c', estilo: 'franja', palpebra: '#35b6c4', batom: '#a82c56', roupa: '#dfe4f2', paete: 1, calca: '#f3efe6', barra: '#fbf8f0', sapato: '#efe6f2', sola: '#9d90ac', capa: '#7a4fd6', rimel: 0.35, pulseira: ['#241d2a', '#19b8c8'], unha: '#7a3fd0' },
  carol: { pele: '#85492e', cabelo: '#33190f', estilo: 'cachos', palpebra: '#ea5f94', batom: '#b32c5c', roupa: '#fffaf0', calca: '#f1e6d4', barra: '#fbf3e4', sapato: '#f6efe4', sola: '#e6d6c4', capa: '#25c0b2', rimel: 0.5, pulseira: ['#241d2a', '#ff6fa4'], unha: '#ff5f9a' },
  macacao: { ...B, pele: '#c98d63', cabelo: '#4a1f3a', estilo: 'puff', palpebra: '#7fc0a0', batom: '#b0483c', social: 1, macacaoF: 1, roupa: '#f2c230', gola: '#e0ae1c', punho: '#e0ae1c', calca: '#f2c230', sapato: '#c0392b', sola: '#7a1f1f', unha: '#c0392b', mangaPadrao: 1 },
  tras: { ...B, pele: '#f3d2ba', cabelo: '#16141f', estilo: 'chanel', risca: -0.3, palpebra: '#3a3450', batom: '#5a1f3a', roupa: '#f6f2ea', calca: '#e9e4da', sapato: '#1d1a24', sola: '#1d1a24', unha: '#17151f', pulseira: ['#1d1a24', '#1d1a24'], empilha: 1, tatuagem: 1, rimel: 0.8 },
  f1: { ...B, pele: '#8f5637', cabelo: '#2a1a1c', estilo: 'puff', palpebra: '#d9a441', batom: '#a8402f', roupa: '#fbf6ea', calca: '#f3ecdc', unha: '#e9a23a' },
  f2: { ...B, pele: '#f0c09c', cabelo: '#d2a558', estilo: 'ondas', risca: -0.12, palpebra: '#8fb8d8', batom: '#c25a5a', roupa: '#f2ede2', calca: '#fbf8f0', unha: '#5a8ac0' },
  f3: { ...B, pele: '#c98d63', cabelo: '#231a22', estilo: 'preso', jovem: 1, palpebra: '#b0884a', batom: '#b0483c', roupa: '#ece6f0', paete: 1, calca: '#f3efe6', unha: '#b0483c' },
  f4: { ...B, pele: '#eaa985', cabelo: '#a8402a', estilo: 'franja', palpebra: '#7fa06a', batom: '#c0503c', roupa: '#fffaf0', calca: '#e9e0d0', unha: '#3f8a58' },
  f5: { ...B, pele: '#6f3d28', cabelo: '#1d1214', estilo: 'cachos', palpebra: '#5fb0c0', batom: '#8f3a4a', roupa: '#f6f0e2', calca: '#fbf8f0', unha: '#5fb0c0' },
  f6: { ...B, pele: '#e2a47c', cabelo: '#5a3422', estilo: 'chanel', risca: 0.2, palpebra: '#c87a9a', batom: '#b8485a', roupa: '#f3eee4', calca: '#efe8da', unha: '#c87a9a' } };
for (const [n, d, c] of [['f7', 'f2', { cabelo: '#33190f', pele: '#d69a6c' }], ['f8', 'f4', { cabelo: '#231a22', pele: '#f0c09c', palpebra: '#c08cc0' }]]) ELENCO[n] = { ...ELENCO[d], ...c };
export const LEGENDA = { x: 478, y: 1440, tamanho: 82, largura: 780, cores: ['#fffaf0', '#ffc53d', '#ff6a55'], contorno: '#1a1020' };
export const FOV = 24;

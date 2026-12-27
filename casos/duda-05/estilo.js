/* Estilo do caso: 3D macio com maquiagem carregada, noite de verão. Forma, luz e cortes medidos na referência; personagens, roupas e cores próprias. */
export const ELENCO = {
  voce: { pele: '#eeb08c', cabelo: '#8a3f1f', estilo: 'ondas', palpebra: '#c08cc0', batom: '#c8324a', roupa: '#e2322f', calca: '#6f9fd0', barra: '#a9c6e2', sapato: '#f6efe8', sola: '#e6d6c4', capa: '#ff7fa8', rasgo: 1, rimel: 1, pulseira: ['#241d2a', '#f2c94c'], risca: 0.12 },
  bia: { pele: '#d69a6c', cabelo: '#e3b25c', estilo: 'franja', palpebra: '#35b6c4', batom: '#a82c56', roupa: '#7a3fd0', paete: 1, calca: '#26202c', barra: '#26202c', sapato: '#efe6f2', sola: '#9d90ac', capa: '#7a4fd6', rimel: 0.35, pulseira: ['#241d2a', '#f0eef6'] },
  carolT: { pele: '#85492e', cabelo: '#33190f', estilo: 'cachos', palpebra: '#ea5f94', batom: '#b32c5c', roupa: '#12a99c', toalha: 1, turbante: '#7fded3', calca: '#85492e', sapato: '#ffa9c4', sola: '#ffe1ea', capa: '#25c0b2', rimel: 0, pulseira: ['#241d2a', '#ff8fb0'] },
  garcom: { pele: '#c98d63', cabelo: '#2b1c18', estilo: 'curto', palpebra: '#b97d56', batom: '#a8604e', roupa: '#f7f3ea', homem: 1, calca: '#23202c', barra: '#23202c', sapato: '#2b2833', sola: '#17151c', capa: '#333333', rimel: 0, pulseira: ['#c98d63', '#c98d63'] },
  carol: { pele: '#85492e', cabelo: '#33190f', estilo: 'cachos', palpebra: '#ea5f94', batom: '#b32c5c', roupa: '#12a99c', calca: '#f1e6d4', barra: '#f1e6d4', sapato: '#12988e', sola: '#f6efe4', capa: '#25c0b2', rimel: 0.5, pulseira: ['#241d2a', '#ff8fb0'] },
  jess: { pele: '#f0c09c', cabelo: '#23202f', estilo: 'franja', palpebra: '#f4b92e', batom: '#e0453c', roupa: '#ff8420', calca: '#f3ecff', barra: '#f3ecff', sapato: '#ffd24d', sola: '#fff4d8', capa: '#ff9a3c', rimel: 0.6, pulseira: ['#ffd24d', '#23202f'] },
};
/* dia seguinte: a mesma cara, só que a Duda acorda com pomada e batata na cara */
for (const [k, r] of [['voce', 1.5], ['bia', 1.2], ['carol', 1]]) ELENCO[k + 'R'] = { ...ELENCO[k], rimel: r, ressaca: k === 'voce' };
export const LEGENDA = { x: 478, y: 1440, tamanho: 82, largura: 780, cores: ['#fffaf0', '#ffc53d', '#ff6a55'], contorno: '#1a1020' };
export const FOV = 24;

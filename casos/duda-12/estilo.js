/* Estilo do caso: o mesmo 3D macio, noite de samba. As três de sempre; a Duda está com a blusa de seda da mãe, com a mancha de vinho. A mãe é a do ep. 5; a moça do pastel é a do Bar da Neide (ep. 7). */
const B = { rimel: 0, pulseira: ['#241d2a', '#f2c94c'], capa: '#333333', barra: '#26202c', sapato: '#f6efe8', sola: '#e6d6c4' };
const BIA = { pele: '#d69a6c', cabelo: '#e3b25c', estilo: 'franja', palpebra: '#35b6c4', batom: '#a82c56', roupa: '#7a3fd0', paete: 1, calca: '#26202c', barra: '#26202c', sapato: '#efe6f2', sola: '#9d90ac', capa: '#7a4fd6', rimel: 0.35, pulseira: ['#241d2a', '#f0eef6'], unha: '#7a3fd0' };
export const SEDA = '#bfe0ee';
export const ELENCO = {
  voce: { pele: '#eeb08c', cabelo: '#8a3f1f', estilo: 'ondas', palpebra: '#c08cc0', batom: '#c8324a', social: 1, seda: 1, mancha: 1, laco: '#eaf6fb', roupa: SEDA, gola: '#eaf6fb', punho: '#eaf6fb', mangaPadrao: 0.62, calca: '#6f9fd0', barra: '#a9c6e2', sapato: '#f6efe8', sola: '#e6d6c4', capa: '#ff7fa8', rasgo: 1, rimel: 0.7, pulseira: ['#241d2a', '#f2c94c'], risca: 0.12, unha: '#d2263c' },
  bia: BIA, biaO: { ...BIA, escuros: '#d8286a' },
  carol: { pele: '#85492e', cabelo: '#33190f', estilo: 'cachos', palpebra: '#ea5f94', batom: '#b32c5c', roupa: '#12a99c', calca: '#f1e6d4', barra: '#f1e6d4', sapato: '#12988e', sola: '#f6efe4', capa: '#25c0b2', rimel: 0.5, pulseira: ['#241d2a', '#ff8fb0'], unha: '#ea5f94' },
  mae: { pele: '#eaa985', cabelo: '#7a3f26', estilo: 'preso', palpebra: '#dc9a7c', batom: '#c26a62', roupa: '#4fb0a4', roupao: 1, barraRoupao: '#fbeed6', calca: '#f6dfe6', barra: '#f6dfe6', sapato: '#f59ac0', sola: '#fff1e0', capa: '#333333', rimel: 0, rugas: 1, unha: '#f2c4b0', pulseira: ['#eaa985', '#eaa985'] },
  /* a roda */
  moco: { ...B, pele: '#7a4a30', cabelo: '#1d1412', estilo: 'curto', semCilios: 1, camisa: 1, roupa: '#fbf6ea', gola: '#2f9a5a', palpebra: '#8a5a3e', batom: '#8a4a40', chapeu: '#f6ecd4', fita: '#c0392b', calca: '#3b4a66', unha: '#c98a6a' },
  surdo: { ...B, pele: '#c98d63', cabelo: '#2a1a1c', estilo: 'puff', palpebra: '#e8a33a', batom: '#c8443f', roupa: '#f2b82e', calca: '#3f6f9a', unha: '#e8a33a', rimel: 0.3 },
  ganza: { ...B, pele: '#d9a27a', cabelo: '#b9b3b6', estilo: 'curto', semCilios: 1, bigode: 1, camisa: 1, roupa: '#2f9a83', gola: '#fbf0dc', palpebra: '#c08a68', batom: '#a86a58', chapeu: '#3a2c28', fita: '#e8b83a', calca: '#6a5a4a', unha: '#e2b494' },
  amend: { ...B, pele: '#a5673f', cabelo: '#241613', estilo: 'curto', semCilios: 1, camisa: 1, roupa: '#ef7a4a', gola: '#fff0dc', palpebra: '#9a6040', batom: '#9a5548', bone: '#2456c8', calca: '#4a5a6a', unha: '#c98a6a' },
  moca: { pele: '#c98d63', cabelo: '#231a22', estilo: 'preso', jovem: 1, palpebra: '#c98a5a', batom: '#b0483c', social: 1, roupa: '#fbf4e6', gola: '#efe3cc', punho: '#efe3cc', avental: '#ef7a1c', faixaCab: '#ef7a1c', calca: '#3b4a66', sapato: '#26242e', sola: '#f4efe4', unha: '#c98d63', capa: '#333333', rimel: 0, pulseira: ['#c98d63', '#c98d63'], mangaPadrao: 0.42 } };
export const LEGENDA = { x: 478, y: 1440, tamanho: 82, largura: 780, cores: ['#fffaf0', '#ffc53d', '#ff6a55'], contorno: '#1a1020' };
export const FOV = 24;

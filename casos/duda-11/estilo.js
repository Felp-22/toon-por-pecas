/* Estilo do caso: o mesmo 3D macio. A Duda com a roupa branca da virada (ep. 8), agora amassada na cama; a Sandra e a família na mesa do almoço. */
const B = { rimel: 0.3, pulseira: ['#e8b83a', '#fbf6ea'], capa: '#333333', barra: '#ece4d6', sapato: '#f6efe8', sola: '#e6d6c4' };
export const ELENCO = {
  voce: { pele: '#eeb08c', cabelo: '#8a3f1f', estilo: 'ondas', palpebra: '#c08cc0', batom: '#c8324a', roupa: '#fbf8f0', calca: '#f1ece0', barra: '#fbf8f0', sapato: '#e8c25a', sola: '#f6efe4', capa: '#ff7fa8', rimel: 0.7, pulseira: ['#241d2a', '#f2c94c'], risca: 0.12, unha: '#d2263c' },
  cama: { pele: '#eeb08c', cabelo: '#8a3f1f', estilo: 'ondas', palpebra: '#c08cc0', batom: '#c8324a', roupa: '#fbf8f0', calca: '#f1ece0', barra: '#fbf8f0', capa: '#ff7fa8', rimel: 1, pulseira: ['#241d2a', '#f2c94c'], risca: 0.12, descalca: 1, sandalia: '#e8c25a', unha: '#d2263c' }, /* a mesma Duda, descalça e com o rímel escorrido */
  bia: { pele: '#d69a6c', cabelo: '#e3b25c', estilo: 'franja', palpebra: '#35b6c4', batom: '#a82c56', roupa: '#dfe4f2', paete: 1, calca: '#f3efe6', barra: '#fbf8f0', sapato: '#efe6f2', sola: '#9d90ac', capa: '#7a4fd6', rimel: 0.35, pulseira: ['#241d2a', '#19b8c8'], unha: '#7a3fd0' },
  carol: { pele: '#85492e', cabelo: '#33190f', estilo: 'cachos', palpebra: '#ea5f94', batom: '#b32c5c', roupa: '#fffaf0', calca: '#f1e6d4', barra: '#fbf3e4', sapato: '#f6efe4', sola: '#e6d6c4', capa: '#25c0b2', rimel: 0.5, pulseira: ['#241d2a', '#ff6fa4'], unha: '#ff5f9a' },
  /* a Sandra da depilação e a família dela, no almoço do dia primeiro */
  sandra: { ...B, pele: '#c98a60', cabelo: '#6a1f34', estilo: 'chanel', mecha: '#e0803a', risca: -0.25, palpebra: '#8fbf9a', batom: '#d2405a', social: 1, roupa: '#e8604a', gola: '#fff0dc', calca: '#3a4a7a', sapato: '#e8c25a', unha: '#d2263c', rimel: 0, mangaPadrao: 0.72 },
  maeS: { ...B, pele: '#d9a582', cabelo: '#c9c3c4', estilo: 'preso', rugas: 1, palpebra: '#c79ab8', batom: '#b8606a', social: 1, roupa: '#8a6fc0', gola: '#f2e6fa', calca: '#5a4a7a', sapato: '#5a4a7a', unha: '#e2a0b0', rimel: 0, oculos: '#7a2f4a', mangaPadrao: 0.9 },
  tio: { ...B, pele: '#b87a52', cabelo: '#2a1a16', estilo: 'curto', semCilios: 1, camisa: 1, roupa: '#3f8fb0', gola: '#ffd24d', calca: '#4a4a5a', palpebra: '#a86a48', batom: '#a05a48', sapato: '#3a3440', unha: '#d9a07a', rimel: 0 },
  /* o casal que se abraça na calçada da frente */
  f1: { ...B, pele: '#8f5637', cabelo: '#2a1a1c', estilo: 'puff', palpebra: '#d9a441', batom: '#a8402f', roupa: '#fbf6ea', calca: '#f3ecdc', unha: '#e9a23a' },
  f3: { ...B, pele: '#c98d63', cabelo: '#231a22', estilo: 'preso', jovem: 1, palpebra: '#b0884a', batom: '#b0483c', roupa: '#ece6f0', paete: 1, calca: '#f3efe6', unha: '#b0483c' } };
export const LEGENDA = { x: 478, y: 1440, tamanho: 82, largura: 780, cores: ['#fffaf0', '#ffc53d', '#ff6a55'], contorno: '#1a1020' };
export const FOV = 24;

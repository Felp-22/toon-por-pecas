/* Estilo do caso pescador-cenote. Tudo o que é aparência deste vídeo mora aqui, não no núcleo.
   Identidade própria (não copiada): cenote de Iucatã com mata, calcário claro, água turquesa, destaque laranja. */
export const C = {
  ceuAlto: '#8fcbdc', ceuBaixo: '#fbe6c4', morroLonge: '#a9cdb3', morroPerto: '#7fb38a',
  copa: '#3f8f4e', copaClara: '#62b05d', copaEscura: '#2b6b3d', tronco: '#6b4a33', grama: '#5c9a45', arbusto: '#4b9a4f',
  rocha: ['#e6d9bb', '#d8c8a5', '#c6b48f', '#ad9e82', '#948c7c', '#7a7a7c', '#616570', '#4c5263'],
  rochaPinta: '#00000014', arDentro: '#dfe8dc',
  aguaTopo: '#5fd6cf', aguaFundo: '#17668f', aguaLinha: '#d9fbf6', raio: '#ffffff',
  tunel: '#15223c', tunelFundo: '#0b1220',
  pedra: '#8c8f97', pedraClara: '#a9adb3', alga: '#2f8a6b', algaClara: '#46a57d',
  roupa: '#1d1f26', faixa: '#ff8a1f', pele: '#b9774d', peleSombra: '#9c6240', vidro: '#a8e6f0', garrafa: '#cdd5dc', valvula: '#5a5f68',
  nadadeira: '#ff8a1f', arpao: '#596069', lanterna: '#ffd34d', saco: '#2f6f5a',
  chapeu: '#e2bf6e', chapeuFita: '#7a4b2a', camisa: '#f4f1e8', calca: '#7a5536', pelePai: '#a86c45', bigode: '#2a1d16', sapato: '#3a2a1f',
  peixe: '#d9dee3', peixeFaixa: '#f2c230', peixeBarbatana: '#b4bcc5',
  bolha: '#ffffff', luz: '#fff1b8',
  preto: '#16161d', branco: '#ffffff', destaque: '#ff9a2e', crachaFundo: '#0f1d33',
};
export const CONTORNO_PX = 6;
export const LEGENDA = { fonte: 'Poppins', peso: 800, tamanho: 0.074, altura: 0.70, cor: '#ffffff', sombra: 'rgba(0,0,0,0.55)', contorno: { cor: '#0b0c12', largura: 0.17 },
  destaques: { submersa: C.destaque, voltou: C.destaque, cenote: C.destaque, pedras: C.destaque, fenda: C.destaque },
  maxChars: 16, maxPalavras: 3, segura: 0.8, ligacao: ['de', 'do', 'um', 'a', 'o', 'e', 'no', 'na', 'num', 'numa', 'com', 'até', 'uma', 'se'] };
export const FONTES = [{ nome: 'Poppins', url: '/node_modules/@fontsource/poppins/files/poppins-latin-800-normal.woff2', peso: 800 },
  { nome: 'Poppins', url: '/node_modules/@fontsource/poppins/files/poppins-latin-600-normal.woff2', peso: 600 }];
export const VOZ = { servico: 'ElevenLabs', nome: 'Leonardo - Deep & Resonant', id: '4XmhZ74tBbUVCXIYNMMo', modelo: 'eleven_multilingual_v2', velocidade: 1.1 };

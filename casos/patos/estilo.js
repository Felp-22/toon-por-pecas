/* Estilo do caso patos. Tudo o que é aparência deste vídeo mora aqui, não no núcleo.
   Medido nos quadros da referência (folha a cada 4 s e detalhes de 0:16, 0:47 e 1:41): cores chapadas e um pouco
   apagadas, sombra em 2 tons suaves, traço preto fino e regular, céu azul claro, morros verde-claros em camadas. */
export const PALETA = {
  ceu: '#a9d3ef', ceuBaixo: '#d9eef7', nuvem: '#ffffff',
  morro1: '#a9d46b', morro2: '#93c65a', morro3: '#7fb84e',
  grama: '#86c34f', gramaEsc: '#6ea93e', gramaRisco: '#5f9a35',
  terra: '#c98a52', terraEsc: '#a86a3a', terraPinta: '#b5763f', pedrinha: '#9a9a98', minhoca: '#e9a3a9',
  buracoTerra: '#9c6434', rachado: '#7a4a25',
  agua: '#7fb9df', aguaCorte: '#6aa7d3', aguaFundo: '#4f8fc0', aguaVerde: '#7d9b3c', aguaVerdeCorte: '#6c8a30', espuma: '#e9f6ff',
  lona: '#26262b', pedra: '#a3a6ab', pedraEsc: '#888b91', pedraClara: '#b9bcc0',
  madeira: '#c99a5e', madeiraEsc: '#9b6f3c', madeiraRisco: '#7d5426', cerca: '#a8794a', cercaEsc: '#86592f',
  tronco: '#8a6a4a', copa: '#a6cf82', copaEsc: '#8fbd6a', celeiro: '#c23b2f', celeiroBranco: '#f2efe8', silo: '#c9ced3', siloTeto: '#8f969e',
  /* fazendeiro */
  pele: '#e8b48a', camisa: '#c8372d', camisaXadrez: '#7d1f1a', jeans: '#3f67a8', jeansEsc: '#2f4f86', bota: '#7a4a28', bone: '#d9c58f', boneAba: '#b9a46c', luva: '#c9a36a', fivela: '#e8c34a',
  /* patos */
  pataCorpo: '#a7774c', pataEsc: '#7d5534', pataClara: '#c79b6c', espelho: '#5a4fc0', bico: '#e3a12f', bicoMacho: '#e8c23a', pe: '#f09a2c',
  machoCabeca: '#2f7a3e', machoColar: '#ffffff', machoPeito: '#8a4a2a', machoCorpo: '#c9c6bd', machoCostas: '#8d8a84', machoRabo: '#2b2b30',
  patinho: '#f6d24a', patinhoAsa: '#e5b733', olho: '#1c1c22',
  /* sistemas */
  cano: '#2f3138', bomba: '#3d6db3', bombaGrade: '#d8dbe0', painel: '#27407a', painelGrade: '#8fb0e0', painelMoldura: '#c9ccd2',
  casinha: '#d9a75f', casinhaEsc: '#b8864a', casinhaTeto: '#3f8a8a', casinhaTetoEsc: '#2f6e6e', calha: '#b9bec5', piso: '#8a6a48', pisoEsc: '#6f5236', paredeDentro: '#c4955a',
  tanque: '#2f78c4', tanqueEsc: '#235f9e', mesa: '#9b6f3c', chocadeira: '#f0a83a', chocadeiraVidro: '#ffe7b5', visor: '#173a2a', visorTexto: '#6cf08a',
  bateria: '#2a2c33', bateriaVerde: '#5fd36a', controlador: '#3f74c9', ovo: '#f4efe2', palha: '#e3c46e',
  peixe: '#8f9aa6', peixeEsc: '#6c7783', peixeBarriga: '#d5dbe0', larva: '#3a3a3a', mosquito: '#2a2a2e', alga: '#5c9d3a',
  raposa: '#e0702c', raposaBranco: '#fbf3e8', raposaEsc: '#3a2a22', tela: '#8e959d',
  milho: '#5fae3a', milhoEsc: '#468a2a', espiga: '#f2cf4a', canteiro: '#8a5a33', terraCanteiro: '#6b4426',
  bacia: '#c2c8cf', baciaEsc: '#9aa1aa', lentilha: '#8fd04a', racao: '#e9e0c8', racaoTexto: '#7a3a1c', graos: '#d8a64a', cesto: '#c08a4a', conta: '#fbfaf3',
  noiteCeu: '#2a3a6b', lua: '#f3f0d8', chuva: '#cfe3f5',
  /* rótulos de tela (como na referência: letra gorda colorida com traço escuro, subtítulo pequeno) */
  rotAmarelo: '#ffd23a', rotVerde: '#7ee05a', rotAzul: '#5cc8ff', rotRoxo: '#c79bff', rotTraco: '#3a2a10', ok: '#3fbf5a', erro: '#e5412f',
};
export const TOON = { rampa: [178, 220, 255], contorno: { largura: 0.0016, cor: '#1a1a1f' } };
/* legenda: branca, 1 a 2 palavras, minúscula, no meio-baixo (68% da altura) */
export const LEGENDA = { fonte: 'Poppins', peso: 800, tamanho: 0.074, altura: 0.68, cor: '#ffffff', sombra: 'rgba(0,0,0,0.75)', maxChars: 14, maxPalavras: 2, ligacao: ['de', 'do', 'da', 'um', 'uma', 'a', 'o', 'e', 'no', 'na', 'em', 'pra', 'que', 'com', 'por', 'se', 'os', 'as'] };
export const FONTE = { nome: 'Poppins', url: '/node_modules/@fontsource/poppins/files/poppins-latin-800-normal.woff2', peso: 800 };
export const VOZ = { servico: 'ElevenLabs', nota: 'reaproveitada do patos v3 (mesma gravação e mesma mixagem); nada gerado de novo' };

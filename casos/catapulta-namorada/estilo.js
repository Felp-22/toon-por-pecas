/* Estilo do caso catapulta-namorada. Tudo o que é aparência deste vídeo mora aqui, não no núcleo. */
export const PALETA = {
  ceuTopo: '#3f7fd6', ceuMeio: '#8dbcf0', ceuBaixo: '#d9ecfb', nuvem: '#ffffff',
  grama: '#6f9a3c', gramaPinta: ['#5f8a33', '#80aa48', '#6a9238', '#8bb354'], gramaLonge: '#5d8a35', caminho: '#c9c2b2', caminhoPinta: ['#b9b2a2', '#d6d0c2'],
  tronco: '#6b4a2e', copa: '#2f7d32', copaClara: '#3f9440', copaLonge: '#2c6b2e',
  bancoMadeira: '#8a5a35', bancoFerro: '#26262c', poste: '#22232a', globo: '#fbfbf2',
  concreto: '#b9b9b4', concretoPinta: ['#a9a9a4', '#c6c6c1'],
  amarelo: '#f2b80f', amareloEsc: '#c48d06', preto: '#18181d', vermelho: '#c9282b', vermelhoEsc: '#8e1b1e', branco: '#f2f2ee',
  aco: '#b8c2cc', acoEsc: '#6d7884', trilho: '#2b3f66', trilhoEsc: '#1b2944', magnetoApagado: '#29455f', magnetoAceso: '#5fe2ff',
  mola: '#4f6fa8', capsula: '#e9ecef', capsulaFaixa: '#d0302f', escotilha: '#7f97b8', vidroFundo: '#20303f',
  mesa: '#3a3e47', mesaTampo: '#555b66', botaoVerde: '#2fbf4a', botaoAmarelo: '#f2c21b', monitor: '#15171c', tela: '#123a5c',
  placar: '#121214', led: '#ff4a2a', fumaca: '#55585f', rastro: '#ffffff',
  pele: '#f1c6a0', peleBia: '#f6cfae', bochecha: '#f19a8a', cabelo: '#1c1714', olhoIris: '#3a2a20', boca: '#7a2626',
  caioCamisa: '#1f8f8a', caioCalca: '#3a3d46', caioTenis: '#f07a1e', sola: '#f4f4f0',
  biaBlusa: '#f0645a', biaCalca: '#3d5f9e', biaTenis: '#f6f6f2', prendedor: '#f6c21a', batom: '#d23a4a', lagrima: '#7fc8ff',
};
export const TOON = { rampa: [120, 175, 220, 255], contorno: { largura: 0.0016, cor: '#17171d' } };
/* legenda como na referência: frase curta (até 5 palavras), letra média, branca com sombra, a 62% da altura */
export const LEGENDA = { fonte: 'Poppins', peso: 600, tamanho: 0.056, altura: 0.62, cor: '#ffffff', sombra: 'rgba(0,0,0,0.75)', maxChars: 24, maxPalavras: 5, ligacao: ['de', 'do', 'um', 'a', 'o', 'e', 'que', 'se', 'te'] };
export const FONTE = { nome: 'Poppins', url: '/node_modules/@fontsource/poppins/files/poppins-latin-600-normal.woff2', peso: 600 };
export const FONTE_PLACA = { nome: 'Poppins', url: '/node_modules/@fontsource/poppins/files/poppins-latin-800-normal.woff2', peso: 800 };
export const VOZ = { servico: 'ElevenLabs', nome: 'Will - Dynamic, Curious and Engaging', id: 'r3KkFedJ4n8aabIZ0RFQ', modelo: 'eleven_multilingual_v2' };
export const TEXTOS = { peso: '95 t', motor: '7.500 CV', cabine: 'PRESSURIZADA', unidade: 'km/h' };
/* cortes medidos na referência (s) */
export const CORTES = [0, 0.8, 1.9, 3.467, 5.967, 6.967, 8.2, 9.8, 11.2, 13.8, 14.867, 16.433, 17.933, 20.367, 21.5, 22.733, 24.635];

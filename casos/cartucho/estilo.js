/* Estilo do caso cartucho. Medido na folha da referência (um quadro a cada 2 s): parede de furinhos bege, piso de
   lajotas bege, peças chapadas com contorno escuro, cortes com hachura diagonal, latão amarelo, bala cobre-laranja,
   bloco do cano azul-acinzentado, armação verde, gás em bolinhas vermelhas, laranja e amarelas. */
export const PALETA = {
  parede: '#e6d9bd', paredeFuro: '#c9b994', piso: '#dccfb2', pisoJunta: '#c2b391',
  latao: '#e8b73e', lataoEsc: '#c8901f', lataoCorte: '#f3cd63', lataoFundo: '#a8761a',
  bala: '#e2763c', balaEsc: '#b9522a', espoleta: '#c9cdd2', espoletaMassa: '#f0c419',
  polvora: '#3a3d38', polvoraClara: '#5a5f57', gas1: '#e8503a', gas2: '#f39a2a', gas3: '#ffd84a', fumaca: '#9a9a98',
  aco: '#b8c2cc', acoEsc: '#7d8894', bloco: '#a9bdd3', blocoHach: '#8ea6c0', blocoFundo: '#6f849c', alma: '#4f5d6c', raia: '#e8b73e',
  laranja: '#f07a2a', ferrolho: '#9fb2c6', ferrolhoHach: '#87a0b8', ferrolhoFundo: '#5d6f82',
  armacao: '#86a873', armacaoHach: '#749a62', armacaoFundo: '#55704a', carregador: '#3b4049', carregadorFundo: '#262a30', transportador: '#d8443a', mola: '#9aa6b2',
  manometro: '#c9ced4', mostrador: '#f6f2e6', ponteiro: '#d33a2c', verde: '#3fae5a', amarelo: '#f3c73a', vermelho: '#e0483a',
  explosao1: '#ffd84a', explosao2: '#f39a2a', explosao3: '#e0483a',
  bola: '#8a4a2a', bolaCost: '#ffffff', garrafa: '#4fa060', garrafaEsc: '#3a8049', rolha: '#c99a5e', pavio: '#d9cfa8', paquimetro: '#b8c2cc', paquimetroEsc: '#7d8894', regua: '#f3c73a', reguaRisco: '#3a2a10',
  olhoBranco: '#fbfaf5', iris: '#3a8fd0', pupila: '#16161c', palpebra: '#e6d9bd', sobrancelha: '#7a4a28',
  rotAmarelo: '#ffd23a', rotVerde: '#7ee05a', rotAzul: '#5cc8ff', rotLaranja: '#ff9a3a', rotVermelho: '#ff6a5a', rotTraco: '#2a1e0c', ok: '#3fbf5a', erro: '#e5412f',
};
export const TOON = { rampa: [175, 220, 255], contorno: { largura: 0.0017, cor: '#1c1a22' } };
/* legenda: branca, 1 a 2 palavras, minúscula, no meio-baixo, como a referência */
export const LEGENDA = { fonte: 'Poppins', peso: 800, tamanho: 0.07, altura: 0.7, cor: '#ffffff', sombra: 'rgba(0,0,0,0.75)', maxChars: 14, maxPalavras: 2, ligacao: ['de', 'do', 'da', 'um', 'uma', 'a', 'o', 'e', 'no', 'na', 'em', 'pra', 'que', 'com', 'por', 'se', 'os', 'as', 'num'] };
export const FONTE = { nome: 'Poppins', url: '/node_modules/@fontsource/poppins/files/poppins-latin-800-normal.woff2', peso: 800 };
export const VOZ = { servico: 'ElevenLabs', nota: 'reaproveitada da versão antiga do tema #6 (mesma gravação, mesmos efeitos, mesma mixagem mix.wav); nada gerado de novo' };
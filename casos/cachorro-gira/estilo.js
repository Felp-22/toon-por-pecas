/* Estilo do caso cachorro-gira. Tudo o que é aparência deste vídeo mora aqui, não no núcleo. Cores escolhidas por nós (não amostradas da referência). */
export const PALETA = {
  piso: '#5a3a26', pisoEsc: '#3f281a', pisoClaro: '#6e4a31', pisoVeio: '#2e1d13',
  feltro: '#3d6db3', feltroEsc: '#284d86', feltroClaro: '#5b8bd0', costura: '#dfe8f6',
  la: '#e8dcc4', laEsc: '#c9b898', laClaro: '#f6eedd',
  pelo: '#d08a45', peloEsc: '#a5652c', peloClaro: '#f0bd7c', creme: '#f6e2bf', nariz: '#2a1d18', olho: '#1a1310',
  cinza: '#9aa0a8', cinzaEsc: '#6c727c', cinzaClaro: '#c9cdd3', cinzaCreme: '#e4e6e8',
  mato: '#2c7465', matoEsc: '#0e3530', matoClaro: '#4f9a80', matoAmarelo: '#9aa957', capimDeitado: '#c9c27a', capimDeitadoEsc: '#9c9450',
  inseto: '#c6f03c', insetoEsc: '#2f5e12',
  coleira: '#d23a32', plaquinha: '#f2c14e', plaquinhaEsc: '#b5862a',
  edredom: '#c9653f', edredomEsc: '#9e4a2c', lencol: '#f2ece2', travesseiro: '#fbf8f3', pele: '#e9b48e', peleEsc: '#c98e68', cabelo1: '#3a2a20', cabelo2: '#8a5a2b', cabeceira: '#7a4f30',
  bola: '#d8e84a', osso: '#f4ecd8', quente: '#ffb347', frio: '#bfe6ff',
  destaque: '#ffd23f', destaqueTexto: '#1d1a16',
};
export const LEGENDA = { fonte: 'Poppins', peso: 800, tamanho: 0.078, altura: 0.79, cor: '#ffffff', apagada: 'rgba(255,255,255,0.62)', sombra: 'rgba(0,0,0,0.55)',
  contorno: '#121014', contornoLargura: 0.17, maxChars: 18, maxPalavras: 3, ligacao: ['de', 'do', 'um', 'a', 'o', 'e', 'no', 'em', 'pra', 'que', 'se', 'da', 'à', 'os', 'nem', 'uma'] };
export const FONTE = { nome: 'Poppins', url: '/node_modules/@fontsource/poppins/files/poppins-latin-800-normal.woff2', peso: 800 };
export const VOZ = { servico: 'ElevenLabs', nome: 'Will - Deep, Smooth and Affectionate', id: 'CstacWqMhJQlnfLPxRG4', modelo: 'eleven_multilingual_v2' };
/* palavras-chave que ganham caixa de destaque na legenda (sem pontuação, minúsculas) */
export const DESTAQUES = ['gira', 'enroladinho', 'ritual', 'você', 'capim', 'bicho', 'rosquinha', 'órgãos', 'matilha', 'encostado', 'ninho', 'barriga', 'parceirinho', 'calor'];

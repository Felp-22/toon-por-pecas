/* Estilo do caso cachorro-gira. Tudo o que é aparência deste vídeo mora aqui, não no núcleo. Cores escolhidas por nós (não amostradas da referência). */
export const PALETA = {
  piso: '#5a3a26', pisoEsc: '#3f281a', pisoClaro: '#6e4a31', pisoVeio: '#2e1d13',
  feltro: '#86bde8', feltroEsc: '#2a5c99', feltroClaro: '#8cc0ef', costura: '#dfe8f6',
  la: '#e8dcc4', laEsc: '#c9b898', laClaro: '#f6eedd',
  pelo: '#d98636', peloEsc: '#8f4c1c', peloClaro: '#f4c07a', creme: '#f6e2bf', nariz: '#2a1d18', olho: '#1a1310',
  cinza: '#72665b', cinzaEsc: '#392f29', cinzaClaro: '#9c9184', cinzaCreme: '#c5b7a2',
  mato: '#2f7d78', matoEsc: '#0b2630', matoClaro: '#58a493', matoAmarelo: '#b3a574', matoFundo: '#1a4a52', capimDeitado: '#4f9a72', capimDeitadoEsc: '#24604e', capimClaro: '#9cc88a', capimPalha: '#c8b46c', vagalume: '#d9ff7a',
  inseto: '#c6f03c', insetoEsc: '#2f5e12',
  coleira: '#d23a32', plaquinha: '#f2c14e', plaquinhaEsc: '#b5862a',
  edredom: '#c9653f', edredomEsc: '#9e4a2c', lencol: '#f2ece2', travesseiro: '#fbf8f3', pele: '#e9b48e', peleEsc: '#c98e68', cabelo1: '#3a2a20', cabelo2: '#8a5a2b', cabeceira: '#7a4f30',
  bola: '#d8e84a', osso: '#f4ecd8', quente: '#ffb347', frio: '#bfe6ff',
  destaque: '#ffd23f', destaqueTexto: '#1d1a16',
};
export const LEGENDA = { fonte: 'Poppins', peso: 800, tamanho: 0.078, altura: 0.75, x: 478.5 / 1080, largura: 745 / 1080, /* área segura: centro (478, 1440), largura ≤ 780, tamanho 84 ≤ 88 */ cor: '#ffffff', apagada: 'rgba(255,255,255,0.62)', sombra: 'rgba(0,0,0,0.55)',
  contorno: '#121014', contornoLargura: 0.17, maxChars: 18, maxPalavras: 3, ligacao: ['de', 'do', 'um', 'a', 'o', 'e', 'no', 'em', 'pra', 'que', 'se', 'da', 'à', 'os', 'nem', 'uma'] };
export const FONTE = { nome: 'Poppins', url: '/node_modules/@fontsource/poppins/files/poppins-latin-800-normal.woff2', peso: 800 };
export const VOZ = { servico: 'ElevenLabs', nome: 'Will - Deep, Smooth and Affectionate', id: 'CstacWqMhJQlnfLPxRG4', modelo: 'eleven_v4' };
/* palavras-chave que ganham caixa de destaque na legenda (sem pontuação, minúsculas) */
export const DESTAQUES = ['gira', 'enroladinho', 'ritual', 'você', 'capim', 'bicho', 'rosquinha', 'órgãos', 'matilha', 'encostado', 'ninho', 'barriga', 'parceirinho', 'calor'];

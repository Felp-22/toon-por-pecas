/* Estilo do caso bomba-saudade. Tudo o que é aparência deste vídeo mora aqui, não no núcleo. */
export const PALETA = {
  ceuTopo: '#3b7bd4', ceuMeio: '#8fbdf0', ceuBaixo: '#dcedfb', ceuAlto: '#2f66c4', nuvem: '#ffffff', nuvemSombra: '#b9c9de',
  grama: '#6f9a3c', gramaPinta: ['#5f8a33', '#80aa48', '#6a9238', '#8bb354'], caminho: '#c9c2b2', caminhoPinta: ['#b9b2a2', '#d6d0c2'],
  tronco: '#6b4a2e', copa: '#2f7d32', copaClara: '#3f9440', copaLonge: '#2c6b2e',
  bancoMadeira: '#8a5a35', bancoFerro: '#26262c', poste: '#22232a', globo: '#fbfbf2',
  /* casa da Bia */
  parede: '#9fd3c7', paredeRipa: '#8cc2b5', porta: '#e8604c', portaQuadro: '#fbf7ee', telhado: '#b4513c', degrau: '#d8d2c4', vaso: '#c8693e', flor: ['#ff6f91', '#ffd23f', '#ffffff', '#ff9f1c'], arbusto: '#3e8a3a', caixaCorreio: '#2f5d9e',
  /* arsenal */
  piso: '#8b9096', pisoPinta: ['#7f848a', '#979ca2'], faixaPiso: '#f2c21b', paredeArsenal: '#5d6b7a', nervura: '#4a5663', teto: '#3a434e', ponte: '#f2b80f', ponteEsc: '#c48d06',
  bombaCorpo: '#e8e4d8', bombaNariz: '#30353d', bombaFaixa: '#f2b80f', bombaAleta: '#c7c3b8', berco: '#c9302c', bercoEsc: '#8e1f1c', preto: '#18181d', aco: '#b8c2cc', acoEsc: '#6d7884',
  trena: '#f6c90e', trenaCaixa: '#d33a2c', estagioApagado: '#4b5563', estagioAceso: '#ff8a1f', nucleo: '#7dffb0', nucleoBrilho: '#c8ffe0', vidro: '#bfe6ff', placaPerigo: '#f6c90e',
  painel: '#2b3038', mostrador: '#f4f1e6', ponteiro: '#d32f2f',
  /* céu e avião */
  aviao: '#8a95a3', aviaoEsc: '#5d6773', aviaoClaro: '#b4bec9', cabine: '#1d2a38', motor: '#4a525d', camposA: '#7aa84a', camposB: '#93b85a', camposC: '#c9b56a', camposD: '#5f8f3c', estrada: '#cfc8b8', telhadoCidade: ['#c0583f', '#d7d0c4', '#9fb4c8', '#e2a65a'],
  /* fumaça (tons já quantizados no desenho do sprite) */
  fumacaClara: '#f4ece0', fumacaMeio: '#cdbfae', fumacaSombra: '#9b8d80', fogo: '#ffb347', fogoForte: '#ff7a1a', clarao: '#fffbe8',
  /* personagens */
  pele: '#f1c6a0', peleBia: '#f6cfae', bochecha: '#f19a8a', cabelo: '#2a1d16', cabeloLuz: '#4a3326', cabeloBia: '#5a3422', cabeloBiaLuz: '#7a4a30',
  olhoIris: '#3a2a20', boca: '#7a2626', lagrima: '#7fc8ff', unha: '#f6d9c4',
  caioMoletom: '#1f8f8a', caioMoletomEsc: '#166f6b', caioCalca: '#3b5c8c', caioTenis: '#f07a1e', sola: '#f4f4f0', cadarco: '#ffffff',
  biaSueter: '#f0645a', biaSueterEsc: '#c94a42', biaGola: '#fbf7ee', biaCalca: '#4f74b0', biaTenis: '#f6f6f2', brinco: '#f2c21b', batom: '#d23a4a',
  celular: '#1b1d22', celularBorda: '#3a3e46', coracao: '#ff4f7a',
};
/* rampa com 5 tons (a anterior tinha 4): passagem de luz mais macia na pele e na roupa */
export const TOON = { rampa: [112, 150, 190, 226, 255], contorno: { largura: 0.0016, cor: '#17171d' } };
/* legenda na área segura: centro (478, 1440), até 780 de largura, contorno preto, palavra falada em amarelo claro (como a referência) */
export const LEGENDA = { fonte: 'Poppins', peso: 800, tamanho: 0.0667, altura: 0.75, centroX: 478 / 1080, largura: 780 / 1080, cor: '#ffffff', corAtual: '#ffe45c', sombra: 'rgba(0,0,0,0.75)', contorno: 0.2, corContorno: '#101010', maxChars: 20, maxPalavras: 4, ligacao: ['de', 'do', 'um', 'a', 'o', 'e', 'que', 'se', 'te', 'na', 'pro', 'pra', 'é'] };
/* ajuste único do palco para a área segura (regra do Felipe, 18/12) */
export const PALCO = { s: 0.91, cx: 505, yOrig: 362, yDest: 330 };
export const FONTE = { nome: 'Poppins', url: '/node_modules/@fontsource/poppins/files/poppins-latin-600-normal.woff2', peso: 600 };
export const FONTE_PLACA = { nome: 'Poppins', url: '/node_modules/@fontsource/poppins/files/poppins-latin-800-normal.woff2', peso: 800 };
export const VOZ = { servico: 'ElevenLabs', nome: 'Will - Dynamic, Curious and Engaging', id: 'r3KkFedJ4n8aabIZ0RFQ', modelo: 'eleven_multilingual_v2' /* gravada antes da regra de 16/12; voz nova só em eleven_v4 */ };
export const TEXTOS = { peso: '27 t', comprimento: '8 m', potencia: 'POTÊNCIA', unidadePot: 'MT', altitude: 'ALTITUDE', velocidade: 'VELOCIDADE', perigo: 'RADIAÇÃO', perigo2: 'só pessoal autorizado', app: 'Manda Já', item: 'BOMBA NUCLEAR', botao: 'ENVIAR', enviando: 'Enviando...', compartilhar: 'Enviar para:', amigo: 'Seu amigo' };
/* cortes medidos na referência (s) */
export const CORTES = [0, 3.967, 7.1, 8.167, 10.433, 11.7, 13.4, 14.9, 16.433, 19.333, 21.567, 22.533, 23.0, 23.767, 26.533];

/* Estilo do caso ouro-enterrado. Toda aparência deste vídeo mora aqui, não no núcleo.
   Cores escolhidas olhando os quadros da referência (só como medida; nenhum pixel é copiado). */
export const PALETA = {
  ceu: '#9fd3ef', ceuBaixo: '#f3e2c4',
  terra: '#d9b17c', terraPinta: ['#caa06c', '#e4c18f', '#bf9462', '#efd3a6'],
  corte: ['#b88452', '#a4703f', '#8f5d33', '#7a4c29', '#6a4024'], raiz: '#6b4426', pedra: '#9a8b7a',
  buraco: '#4a2c17', buracoBorda: '#8a5d36', monte: '#b98a58', bolso: '#5b3a20', bolsoCheio: '#9c6b3f',
  barro: '#d6b083', barroEsc: '#b98c5f', tijolo: '#c99868', portaAzul: '#1f7e95', portaAzulEsc: '#145a6b', moldura: '#e8d3b0',
  vaso: '#c8693a', vasoEsc: '#9b4c27', cupula: '#3a9ba6', casaLonge: '#e2c49c', palmeira: '#4f8a3c', palmeiraTronco: '#8b6238',
  folha: ['#4f9a3a', '#5fae42', '#3f8431', '#6cbf4d'], tronco: '#7a5332',
  pedraPoco: '#a89884', pedraPocoEsc: '#857561', madeira: '#8a5a33', corda: '#cbb48a', agua: '#2f6f7a',
  ouro: '#f4b81c', ouroClaro: '#ffe27a', ouroEsc: '#c98a0c', pote: '#b9673a', poteEsc: '#8e4a27',
  pele: '#c98d5f', peleEsc: '#a86e45', barba: '#3b2416', branco: '#f3efe6', turbante: '#f6f3ec', turbanteTopo: '#c8322c',
  colete: '#2f5a9c', faixa: '#c22f2a', saia: '#e98a2a', sapato: '#b8322b', calca: '#eeeae0',
  fez: '#c0302a', bigode: '#1d1410', coleteVerde: '#3f8a3a', coleteAmarelo: '#e9c23a', calcaRoxa: '#6a3d78', portaVermelha: '#b4362c',
  bode: '#f1ede4', bodeMancha: '#8a5530', bodeFocinho: '#e9a7a0', chifre: '#d8c9a8', olhoBode: '#e8b62a',
  toupeira: '#8d7f9a', toupeiraEsc: '#6d6079', toupeiraRosa: '#f1a3a8',
};
/* sombreamento macio: rampa de 6 tons, filtrada (sem degraus duros), contorno quase invisível */
export const TOON = { rampa: [92, 132, 172, 208, 236, 255], contorno: { largura: 0.0007, cor: '#3b2617' } };
/* legenda na área segura do Felipe: centro y 1440, até 2 linhas, largura <= 780, centro x 478 */
export const LEGENDA = { fonte: 'Poppins', peso: 800, tamanho: 62, entrelinha: 74, centroY: 1440, centroX: 478, largura: 780,
  cor: '#ffffff', destaque: '#ffd23a', sombra: 'rgba(0,0,0,0.75)' };
export const FONTE = { nome: 'Poppins', url: '/node_modules/@fontsource/poppins/files/poppins-latin-800-normal.woff2', peso: 800 };
export const VOZ = { servico: 'ElevenLabs', nome: 'Cicero - Conversacional', id: 'bOfmGBubwU6YlrKXeRkh', modelo: 'eleven_multilingual_v2', velocidade: 1.1 };

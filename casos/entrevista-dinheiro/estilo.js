/* Estilo do caso entrevista-dinheiro. Tudo o que é aparência deste vídeo mora aqui, não no núcleo.
   Cores tiradas a olho dos quadros da referência (escritório de luz branca, personagens fofos de contorno preto). */
export const PALETA = {
  /* personagens */
  coelha: '#efe2b8', coelhaSombra: '#e0cf9c', orelhaDentro: '#f2b9c0',
  gato: '#fbfbf8', gatoAzul: '#6f9fd0', gatoAzulEsc: '#5684b8',
  olho: '#1d1719', brilho: '#ffffff', rubor: '#f4a3b5', ruborRisco: '#e9758f', boca: '#7a2c33', lingua: '#ee8a98', linha: '#1d1719',
  /* sala */
  parede: '#d9cbbd', paredeBaixa: '#cdbfb2', rodape: '#9d9189', chao: '#4a4c52', chaoPinta: '#43454b', teto: '#e9e4dc',
  mesaTampo: '#f4f4f2', mesaFrente: '#2d2f35', mesaPerna: '#8d9097',
  cadeiraVerde: '#7f9a62', cadeiraVerdeEsc: '#6a8450', cadeiraPreta: '#2b2c31', cromado: '#b8bcc4',
  madeira: '#8a4a2a', madeiraClara: '#a9683f',
  monitor: '#2a2c31', tela: '#f7f9fb', planilhaLinha: '#c9d3dd', planilhaVerde: '#3d8a4f',
  caneca: '#f1ece2', cafe: '#5a3a24', papel: '#fbfaf6', pastaAmarela: '#f0cf63', teclado: '#e9eaec', tecla: '#c9ccd2',
  estante: '#5b5f66', pastaAz: '#3e5f8a', pastaCinza: '#7d8590', pastaBranca: '#e8e8e4', caixaPapelao: '#b48a5c',
  cortica: '#b88a5a', corticaMoldura: '#7a5536', mapaAgua: '#b9d3dc', mapaTerra: '#e7dfc4', mapaEstrada: '#d24b3a',
  cortina: '#cbbd84', cortinaEsc: '#b2a56f', janela: '#e8edf0', persiana: '#f4f4f2', aquecedor: '#ecebe6',
  porta: '#7b4f2c', portaMoldura: '#a9adb3', caixaLuz: '#9a9ea4', molduraMapa: '#3c3f45',
  celular: '#1f2126', celularTela: '#3fae6a', carimbo: '#b23a3a', caneta: '#2c4f9e', calendario: '#ffffff', calendarioTopo: '#c94a3f',
};
/* toon suave: três tons, contorno fino nos objetos (os personagens ganham contorno mais grosso em pecas.js) */
export const TOON = { rampa: [176, 218, 255], contorno: { largura: 0.0016, cor: '#1d1719' } };
/* legenda como na referência: uma frase inteira por vez, branca, contorno escuro fino, perto da base (área segura do celular) */
export const LEGENDA = { fonte: 'Poppins', peso: 700, tamanho: 0.05, altura: 0.80, cor: '#ffffff', contorno: '#1b1b1f', larguraContorno: 0.16, maxLargura: 0.86 };
export const FONTE = { nome: 'Poppins', url: '/node_modules/@fontsource/poppins/files/poppins-latin-700-normal.woff2', peso: 700 };
export const VOZ = {
  servico: 'ElevenLabs', modelo: 'eleven_v4',
  R: { nome: 'Gato Recrutador (entrevista-dinheiro)', id: 'Qr7HtLDUwM7TEkvkEJ78' },
  C: { nome: 'Coelha Candidata (entrevista-dinheiro)', id: 'gADV5p8Syll7BZ4rycP1' },
};

/* Estilo do caso menino-errado-po. Tudo o que é aparência deste vídeo mora aqui, não no núcleo.
   Cores escolhidas por nós (não copiadas): interior quente e escuro, exterior azul-marinho. */
export const C = {
  /* corredor */
  parede: '#3f5c55', paredeEsc: '#2e443f', lambri: '#6d4528', rodape: '#4a2d19', piso: '#8a5a34', pisoEsc: '#6e4527', teto: '#2c3b37',
  porta: '#7b4a26', portaEsc: '#5a3318', batente: '#e9dcc2', macaneta: '#d9b24a', vidro: '#e8d9a8', vidroSombra: '#3a2c1c',
  cortina: '#f29a3a', cortinaEsc: '#c86a1f', cortinaSombra: '#5a2a10', janelaMoldura: '#e9dcc2',
  tapete: '#9e2630', tapeteBorda: '#d9b24a', sal: '#f6f4ee',
  guardaChuva: '#2f6db5', guardaChuvaAro: '#1d4a80', gc1: '#d8c02c', gc2: '#2b2b33', cabo: '#5a3318', coronha: '#8a5428', cano: '#2a2d33',
  cabide: '#5a3318', casaco1: '#3c7a4a', casaco2: '#d2a43a', escada: '#7b4a26', corrimao: '#5a3318', luminaria: '#1d2422', lampada: '#ffe7a8', quadro: '#d9b24a',
  /* Timmy */
  pele: '#f3c6a2', peleEsc: '#d99f7c', pijama: '#24345e', estrela: '#f4d03f', punho: '#f2efe6', gorro: '#d63a3a', gorroFaixa: '#f2efe6', pantufa: '#9aa0aa', cabelo: '#6a3d1e', olho: '#ffffff', pupila: '#16161c',
  /* a mulher alta */
  vestido: '#eef0f2', vestidoEsc: '#c9ced6', rosto: '#d7dce6', cabeloPreto: '#121216', chapeu: '#c9c4b6', chapeuFita: '#18181c', boca: '#3a1e24',
  /* exterior */
  ceu: '#0d1a33', ceuBaixo: '#1d3155', tabua: '#6f6a78', tabuaEsc: '#55515e', varanda: '#5d4a3c', lanterna: '#ffcf6a', lua: '#f4f1d8', grama: '#1f3a33', cerca: '#1e4a33',
};
export const TOON = { rampa: [110, 175, 255], contorno: { largura: 0.0024, cor: '#101014' } };
/* legenda e textos de tela seguem a área segura do Felipe (Shared/regras/AREA_SEGURA.md) */
export const LEG = { x: 478.5, y: 1440, larg: 780, tamanho: 80, fonte: 'Poppins', peso: 800, cor: '#ffffff', destaque: '#e8394a', contorno: '#000000' };
export const TARJA = { y: 280, larg: 900, tamanho: 60 };
export const FONTE = { nome: 'Poppins', url: '/node_modules/@fontsource/poppins/files/poppins-latin-800-normal.woff2', peso: 800 };
export const VOZES = {
  narrador: 'Nassif (acdKA5HckGxoxxvy40dA)', mae_falsa: 'Amanda Kelly (oi8rgjIfLgJRsQ6rbZh3)', mae: 'Scheila (cyD08lEy76q03ER1jZ7y)',
  timmy: 'Jonas, biblioteca (IGmfzACCDHYu8YfQJuVi)', monstro: 'Mulher Alta, Voice Design (x3UR5vcBsetbTuACIsGX)', modelo: 'eleven_multilingual_v2',
};

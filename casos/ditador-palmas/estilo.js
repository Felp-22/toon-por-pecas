/* Estilo do caso ditador-palmas. Toda a aparência deste vídeo mora aqui, não no núcleo. */
export const PALETA = {
  /* galeria das cápsulas */
  galeriaParede: '#3a0c0e', galeriaPainel: '#521316', galeriaFriso: '#1d0506', galeriaChao: '#151316', metal: '#5a5e66', metalClaro: '#9aa0aa',
  vidro: '#cfe6ff', luzFria: '#eaf4ff', placa: '#2a0809', placaBorda: '#8a1e22', selecao: '#f2c21b', faixaA: '#e0b21a', faixaB: '#141414',
  /* pátio */
  ceuNoite: '#16213a', tijolo: '#6e4a36', tijoloEsc: '#4f3326', reboco: '#8b7a66', pedra: '#3b3f4a', pedraClara: '#555b68', poste: '#22252b', lanterna: '#ffd9a0', janelaAcesa: '#f0b765', janelaApagada: '#1b2230',
  /* apartamento */
  paredeBege: '#c9b993', paredeMancha: '#a99673', barraVerde: '#2f4a36', barraVerdeEsc: '#22382a', tabua: '#5a3a25', passadeira: '#7a2622', portaMadeira: '#6b4a30', portaVerde: '#2f6b4f', lampada: '#ffe3a6',
  ladrilhoA: '#a0553a', ladrilhoB: '#e2d2b0', xadrezA: '#b3242a', xadrezB: '#efe6d6', fogao: '#2b2b30', panela: '#7b7f86', roupa: ['#e9e4d8', '#9fb1c4', '#c9a27a', '#e8e1cf'], moldura: '#d4a43a', molduraEsc: '#8a6420', retratoFundo: '#6b3a26',
  /* pele e roupas */
  pele: '#f0c7a4', peleRosto: '#eab694', boca: '#5a1d1d', cabeloPreto: '#24201e', grisalho: '#b8b6b0', grisalhoEsc: '#77746e', branco: '#f6f3ec',
  vermelho: '#e0262b', vermelhoEsc: '#8e1418',
};
export const TOON = { rampa: [110, 175, 235, 255], contorno: { largura: 0.0022, cor: '#120f12' } };
/* legenda: regra AREA_SEGURA (centro x 478,5 / y 1440, tamanho até 88, largura até 780) */
export const LEG = { x: 478.5, y: 1440, larg: 780, size: 88, fonte: 'Poppins', peso: 900, maxChars: 15, maxPalavras: 3, ligacao: ['de', 'do', 'da', 'um', 'uma', 'a', 'o', 'e', 'em', 'na', 'no', 'com', 'sob', 'se', 'que', 'pela', 'para'] };
export const TARJA = { y: 280, texto: 'QUEM MANDA NA SUA VIDA?', /* gancho v6 (Felipe, 18/12 noite): tudo nos primeiros 4 s combina com a fala 1 */ ate: 7.4 };
/* palco reduzido para a área segura: escala .91, centro em x 505, sobe 30 px */
export const PALCO = { s: 0.91, cx: 505, sobe: 30 };
export const VERMELHAS = ['FUGIU', 'DELE', 'STÁLIN', '1937', 'REGRA', 'NUNCA', 'APLAUDIR', 'ARDENDO', 'PARAR', 'PRETO', 'RECORTADO', 'RI', 'SILÊNCIO', 'VESTIDO', 'MANHÃ', 'TETO', 'ESCADA', 'VIZINHO', 'VAZIO', 'RIR'];
export const FONTE = { nome: 'Poppins', url: '/node_modules/@fontsource/poppins/files/poppins-latin-900-normal.woff2', peso: 900 };
export const FONTE2 = { nome: 'Poppins', url: '/node_modules/@fontsource/poppins/files/poppins-latin-700-normal.woff2', peso: 700 };
export const VOZ = { servico: 'ElevenLabs', nome: 'Nassif - Documentary, History & Thriller', id: 'acdKA5HckGxoxxvy40dA', modelo: 'eleven_v4' };

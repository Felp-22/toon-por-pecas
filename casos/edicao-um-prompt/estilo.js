/* Estilo do caso edicao-um-prompt. Tudo o que é aparência deste vídeo mora aqui, não no núcleo. */
export const PALETA = {
  pele: '#f0c4a4', peleSombra: '#d9a283', cabelo: '#6b4630', cabeloEsc: '#553522', camiseta: '#4c5058', gola: '#3d4048',
  foneCorpo: '#1f2838', foneAro: '#4d87c9', foneAlmofada: '#2a3446', olhoBranco: '#ffffff', iris: '#4a5d70', pupila: '#14161c',
  boca: '#6a2228', dente: '#f6f1ea', sobrancelha: '#4a2f20',
  parede: '#bdb4a8', paredeLado: '#a99f93', teto: '#d2cbc1', cama: '#6f6a66', coberta: '#8f939b', cobertaEsc: '#787c85', travesseiro: '#eceae4',
  prateleira: '#8a6a4f', planta: '#4f8a4a', vaso: '#d9d3c9', quadro: '#e9e4da', janelaLuz: '#fff6e6',
  ceuTopo: '#2f3f6e', ceuMeio: '#c8708a', ceuBaixo: '#ffb064', sol: '#ffe2a8', chaoCidade: '#3a3442', predio: ['#4d4759', '#5a5266', '#675c6e', '#504b5c'],
  vermelho: '#e3101f', neon: '#fff35a', neonBrilho: '#ffcf00', ciano: '#4ff0ff', azulEscuro: '#050b1e', azulPasta: '#2a5bff',
  branco: '#ffffff', preto: '#000000', sombraTexto: 'rgba(0,0,0,0.55)',
};
export const TOON = { rampa: [150, 205, 255], contorno: { largura: 0.0019, cor: '#1a1a22' } };
/* tela vertical em três andares, medidos na referência (quadro 1080x1920) */
export const TELA = { W: 1080, H: 1920, faixaY: 558, faixaH: 608 };
export const FAIXAS = {
  topo: [{ texto: 'POV: essa edição inteira foi UM comando', y: 388, tam: 40, peso: 600 }, { texto: 'até os efeitos sonoros', y: 436, tam: 30, peso: 500 }],
  baixo: [{ partes: [['Comente ', '#ffffff'], ['POCKET', '#e3101f']], y: 1428, tam: 56, peso: 700 }, { texto: 'para ver o passo a passo', y: 1490, tam: 32, peso: 500 }],
};
/* legenda pequena palavra por palavra (como na referência: bem menor que o padrão de vídeo curto) */
export const LEGENDA = { tam: 34, peso: 600, cor: '#ffffff', sombra: 'rgba(0,0,0,0.65)', maxPalavras: 6 };
export const FONTES = [400, 500, 600, 700, 800].map(p => ({ nome: 'Poppins', url: `/node_modules/@fontsource/poppins/files/poppins-latin-${p}-normal.woff2`, peso: p })); /* o arquivo "latin" já cobre ç, ã, é, õ */
export const VOZ = { servico: 'ElevenLabs', nome: 'Lucas - Engaging, Captivating and Kind', id: '7lu3ze7orhWaNeSPowWx', modelo: 'eleven_v4', velocidade: 1.08 };

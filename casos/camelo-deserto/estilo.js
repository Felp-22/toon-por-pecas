/* Estilo do caso: paleta, legenda e área segura. Só este vídeo usa estes valores. */
export const COR = {
  ceuAlto: '#2B8BDA', ceuMeio: '#86C8EF', ceuBaixo: '#D9F0FA',
  ceuTempAlto: '#9AA99A', ceuTempBaixo: '#D8C79C',
  dunaLuz: '#F2D7A0', dunaBase: '#E3B978', dunaSombra: '#C9995A',
  areiaLonge: '#F8E4A4', areiaMeio: '#F0CC76', areiaPerto: '#D9A44C', areiaRisco: 'rgba(160,110,45,.30)',
  quente: '#F0762C', quenteFundo: '#E0521F',
  verde: '#5DAA3A', verdeEscuro: '#3C7F2A',
  amarelo: '#FFE500', branco: '#FFFFFF',
};
export const MUSCULO = { luz: '#F4666A', base: '#CE2433', sombra: '#8C0F1F', contorno: '#6E0A17', fibra: 'rgba(255,190,190,.30)', brilho: 'rgba(255,235,235,.42)', traco: 2 };
export const MUSCULO_LONGE = { luz: '#B8404A', base: '#8F1826', sombra: '#5C0A15', contorno: '#4A0711', fibra: 'rgba(255,170,170,.16)', brilho: 'rgba(255,220,220,.14)', traco: 2 };
export const OSSO = { luz: '#FFFBEA', base: '#EFE3C6', sombra: '#BDAA83', contorno: '#857250', traco: 2 };
export const OSSO_LONGE = { luz: '#D6CBB0', base: '#BFB393', sombra: '#8E7F60', contorno: '#665739', traco: 2 };
export const ALMOFADA = { luz: '#FCE0B0', base: '#F3B56E', sombra: '#D7883F', contorno: '#A9662A', fibra: 'rgba(255,255,255,0)', brilho: 'rgba(255,250,235,.55)', traco: 2 };
export const QUEIMADO = { luz: '#FF9A6B', base: '#E8442A', sombra: '#B02213', contorno: '#7E160B', fibra: 'rgba(255,255,255,0)', brilho: 'rgba(255,225,200,.35)', traco: 2 };
export const CASCO = { luz: '#7A6558', base: '#46352C', sombra: '#231813', contorno: '#150D0A', fibra: 'rgba(255,255,255,0)', brilho: 'rgba(255,240,225,.28)', traco: 2 };
/* Área segura 1080x1920 (regra fixa): tudo que importa em x 70-1025 de y 250 a 1110 e em x 70-887 de y 1110 a 1500. */
export const SEGURA = { x0: 70, x1: 1025, y0: 250, yMeio: 1110, x1Baixo: 887, y1: 1500, chaoMax: 1340 };
export const LEGENDA = { x: 478.5, y: 1440, tamanho: 74, tamanhoChave: 88, largura: 780, fonte: 'Poppins', peso: 800 };
export const TITULO = { y: 298, tamanho: 55, some: 2.2 };   // y do meio das letras; o acento fica abaixo de y 250

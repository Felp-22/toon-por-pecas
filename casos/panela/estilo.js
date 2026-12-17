/* Estilo do caso panela: panela de pressão em corte sobre a boca do fogão, peças chapadas com contorno preto, cortes com
   hachura diagonal. Alumínio claro, baquelite preta, água azul forte, vapor em bolinhas brancas, espuma creme.
   Cada uma das quatro peças tem uma cor só dela (a mesma do nome na tela): peso cinza-escuro, pino vermelho,
   borracha laranja, trava amarela. Legenda de uma palavra. */
export const PALETA = {
  ceu: '#cfe9e4', azulejo: '#eef6f2', azulejoJunta: '#c9ded6', bancada: '#d8d2c8', fogao: '#f3f3f1', fogaoBorda: '#c9cdd2', grade: '#2f3238', queimador: '#4a4e57',
  chama: '#4aa3ff', chamaMiolo: '#c9ecff',
  aluminio: '#cfd6de', aluminioRisco: '#a3afbb', aluminioDentro: '#b5bfca', baquelite: '#2d2f36', baqueliteRisco: '#17181c',
  peso: '#5b626c', pesoRisco: '#3c4149', pino: '#e5412f', pinoRisco: '#a92a1d', borracha: '#f08a2c', borrachaRisco: '#c5651a', trava: '#ffd23a', travaRisco: '#c99f12',
  agua: '#3aa8f5', aguaRisco: '#2a8fd6', feijao: '#7a3b22', vapor: '#f7fcff', espuma: '#f3e6c4',
  rotAmarelo: '#ffd23a', rotVerde: '#9be35a', rotAzul: '#5cc8ff', rotLaranja: '#ff9a3a', rotVermelho: '#ff6a5a', rotCinza: '#c7ced6', rotTraco: '#1c1a22', ok: '#3fbf5a', erro: '#e5412f', destaque: '#ffe14a',
};
export const TOON = { rampa: [175, 220, 255], contorno: { largura: 0.0017, cor: '#1c1a22' } };
/* legenda: uma palavra por vez, branca, minúscula, no meio-baixo */
export const LEGENDA = { fonte: 'Poppins', peso: 800, tamanho: 0.085, altura: 0.72, cor: '#ffffff', sombra: 'rgba(0,0,0,0.8)', maxChars: 14, maxPalavras: 1, ligacao: [] };
export const FONTE = { nome: 'Poppins', url: '/node_modules/@fontsource/poppins/files/poppins-latin-800-normal.woff2', peso: 800 };
export const VOZ = { servico: 'ElevenLabs', voz: 'r3KkFedJ4n8aabIZ0RFQ', modelo: 'eleven_v4', nota: 'gerada uma vez (voz e 15 efeitos) em 17/12, mixada com ffmpeg' };

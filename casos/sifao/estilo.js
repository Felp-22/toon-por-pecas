/* Estilo do caso sifão: maquete de banheiro em corte, peças chapadas com contorno preto, cortes com hachura diagonal.
   Canos de PVC claros com o miolo escuro, louça branca, água azul forte (é a estrela), gás de esgoto em bolinhas verdes,
   esgoto marrom, terra, tijolo e concreto em corte. Legenda de uma palavra. */
export const PALETA = {
  ceu: '#bfe6f7', azulejo: '#e4f1f6', azulejoJunta: '#c3dbe6', piso: '#d7dde0', poco: '#b9c4cc',
  concreto: '#c9c3b8', concretoRisco: '#a59d90', tijolo: '#e0a57c', tijoloRisco: '#bd7f57', terra: '#9c7651', terraPedra: '#7f5d3d', grama: '#7cbf5a',
  telha: '#cf6a3f', telhaRisco: '#a9502c',
  pvc: '#eef1f4', pvcRisco: '#b9c2cc', miolo: '#414a57', mioloClaro: '#5a6573',
  louca: '#fbfbf8', loucaRisco: '#c7d3dc', loucaCorpo: '#e3e9ee', pedra: '#cfc9c0', pedraRisco: '#aaa298', cromo: '#c9d2da', cromoEsc: '#8c99a6',
  agua: '#3aa8f5', aguaClara: '#8fd3ff', esgoto: '#7a5a2e', esgotoClaro: '#9a7840', gas: '#9bd13a', gasEsc: '#6f9f22', vapor: '#f4fbff', ar: '#dff4ff', vacuo: '#ff8fb0',
  latao: '#e8b73e', lataoRisco: '#c8901f', lataoMiolo: '#7a5514', painel: '#24324a', pergaminho: '#f1e2bd', tinta: '#5a3a1a',
  espelho: '#cfe9f5', calendario: '#ffffff', calendarioTopo: '#e5412f', jarra: '#4fb36a',
  rotAmarelo: '#ffd23a', rotVerde: '#9be35a', rotAzul: '#5cc8ff', rotLaranja: '#ff9a3a', rotVermelho: '#ff6a5a', rotTraco: '#1c1a22', ok: '#3fbf5a', erro: '#e5412f', destaque: '#ffe14a',
};
export const TOON = { rampa: [175, 220, 255], contorno: { largura: 0.0017, cor: '#1c1a22' } };
/* legenda: uma palavra por vez, branca, minúscula, no meio-baixo */
export const LEGENDA = { fonte: 'Poppins', peso: 800, tamanho: 0.085, altura: 0.72, cor: '#ffffff', sombra: 'rgba(0,0,0,0.8)', maxChars: 14, maxPalavras: 1, ligacao: [] };
export const FONTE = { nome: 'Poppins', url: '/node_modules/@fontsource/poppins/files/poppins-latin-800-normal.woff2', peso: 800 };
export const VOZ = { servico: 'ElevenLabs', voz: 'r3KkFedJ4n8aabIZ0RFQ', modelo: 'eleven_v4', nota: 'desde 16/12 noite o modelo é eleven_v4 (o vídeo do sifão aprovado foi gerado com eleven_multilingual_v2); gerada uma vez (voz e 16 efeitos), mixada com ffmpeg' };

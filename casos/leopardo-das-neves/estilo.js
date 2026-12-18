/* Estilo do caso leopardo-das-neves. Aparência só deste vídeo (não vai para o núcleo). */
export const PALETA = {
  ceuTopo: '#bfcfe0', ceuHorizonte: '#e9eff5', nevoa: '#e3eaf1', neve: '#f3f6fa', neveSombra: '#b9c6d6',
  montanha: '#f4f7fb', pedra: '#6d727a', capim: '#b9a46a',
  peloPreto: '#18171c', peloCinza: '#a9a8aa', peloBarriga: '#e6e3dd', mancha: '#2a2826', gelo: '#dbe9f7',
  olhoBranco: '#f6f3ea', iris: '#e8c214', pupila: '#0c0c0e', nariz: '#2b1d1f', orelhaDentro: '#6b4a4e', garra: '#26221f',
  selo: '#1d1d21', seloBorda: '#f2c31b', seloTexto: '#ffffff', certo: '#2fbf4a', alertaCor: '#f2c31b', erro: '#e23b3b',
};
/* Legenda: uma palavra por vez, maiúscula, letra pesada branca com contorno escuro, a 62% da altura (y≈1190 em 1920). */
export const LEGENDA = { fonte: 'Poppins', peso: 900, tamanho: 0.068, altura: 0.62, cor: '#ffffff', contorno: '#17171b' };
/* Selo: pílula escura de borda amarela no alto (y≈290, dentro da área segura). */
export const SELO = { y: 290 / 1920, altura: 100 / 1920, fonte: 50 / 1080 };

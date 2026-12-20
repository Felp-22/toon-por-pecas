/* Estilo do caso segredo-jiraiya (2D chapado), medido na referência (ANALISE.md, seções 5 e 6). */
export const ESTILO = {
  traco: 7, // contorno preto uniforme, em px de 1080
  preto: '#15111a',
  fps: 30, W: 1080, H: 1920,
  // palco da área segura (AREA_SEGURA.md): escala 0,91 com centro em x 505, sobe um pouco
  palco: { s: 0.91, cx: 505, cy: 700, sobe: 18 },
  zoomMax: 1.1, chaoY: 1340,
  fundos: {
    noite: { centro: '#1d4660', borda: '#0f2032' },
    inimigo: { centro: '#4a3780', borda: '#19142e' },
    memoria: { centro: '#d8a660', borda: '#966c3e' },
    investigacao: { centro: '#7b5136', borda: '#3c241f' },
    erro: { centro: '#5a1f36', borda: '#2f101d' },
    perigo: { centro: '#5a1f2c', borda: '#2e111f' },
    ouro: { centro: '#e0b04a', borda: '#5b3a12' },
  },
  pele: { clara: '#f6d2b0', sombra: '#dca681', escura: '#e9bb93' },
  legenda: { fonte: 'Poppins', peso: 800, tamanho: 80, x: 478, y: 1440, largura: 780, cor: '#ffffff', sombra: 'rgba(0,0,0,0.75)', maxChars: 16, maxPalavras: 3 },
  cores: { ciano: '#45c6ee', ouro: '#f4b92e', vermelho: '#ff3b55', lilas: '#b597ff' },
  tarja: { y: 280, altura: 74, fonte: 40 },
};

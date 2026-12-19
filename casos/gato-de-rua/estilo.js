/* Estilo do caso gato-de-rua. Tudo o que é aparência deste vídeo mora aqui, não no núcleo.
   Referência: 3D low-poly, faces planas, cores sólidas, SEM contorno preto. */
export const PALETA = {
  /* céu por hora do dia */
  ceuDia: '#8fd3f2', ceuTarde: '#f39a62', ceuNoite: '#1f2456',
  /* rua e calçada */
  calcada: '#c9c2b4', calcadaJunta: '#a49d90', meioFio: '#dcd6cb', asfalto: '#4b4d57',
  /* casa de Mainha */
  parede: '#5fbfae', paredeBarra: '#3f9c8c', alpendre: '#b9573f', alpendreJunta: '#93412f',
  telhado: '#c0582f', telhadoEsc: '#97411f', porta: '#2f63a8', portaMoldura: '#f3efe6', janelaMoldura: '#f3efe6',
  vidroDia: '#9ec9dc', vidroAceso: '#ffd77a', vidroApagado: '#283063', veneziana: '#2f8a4a',
  muro: '#f1ece2', grade: '#f6f4ee', luzPorta: '#ffcf72',
  vizinhaA: '#f2c94c', vizinhaB: '#ef8fa0', vizinhaTelhado: '#b85a33',
  poste: '#9a9893', lampada: '#ffe9a8', lua: '#f4f0d8',
  /* objetos */
  roda: '#f28a1e', rodaEsc: '#c96a10', suporte: '#8d939b', laco: '#e3263a',
  caixa: '#c99a5b', caixaEsc: '#a87b43', tigela: '#2f7fd0', racao: '#8a5a2b',
  cadeira: '#f7f7f4', relogioAro: '#c0392b', relogioFundo: '#fbfaf3', ponteiro: '#22222a',
  /* gato */
  gato: '#f0913a', gatoEsc: '#cf6f22', gatoClaro: '#fff6ea', focinho: '#f28c9c', olhoVerde: '#62c45a', pupila: '#14141a', bigode: '#ffffff', boca: '#5a2128',
  /* Mainha */
  pele: '#8a5a3c', peleEsc: '#6e4630', cabelo: '#2a1d18', vestido: '#d9485f', vestidoBolinha: '#ffe6a8', camisola: '#b9a6dc', lenco: '#7b3f9a', chinelo: '#2a9d6f',
  brinco: '#f2c230', labio: '#6e2a2e', olhoBranco: '#fbf6ee', olhoEsc: '#24160f',
};
/* tons do sombreado: 3 degraus suaves, sem contorno */
export const TOON = { rampa: [175, 220, 255] };
/* legenda dentro da área segura: centro x≈478, y≈1440 (de 1080x1920), fonte ≤ 88 px, largura ≤ 780 */
export const LEGENDA = { fonte: 'Poppins', peso: 800, tamanho: 0.0796, cx: 478 / 1080, cy: 1440 / 1920, largMax: 780 / 1080, cor: '#ffffff', sombra: 'rgba(0,0,0,0.65)', maxChars: 16, maxPalavras: 3, ligacao: ['de', 'do', 'um', 'a', 'o'] };
export const GRITO = { texto: 'VIXE MARIA!', cor: '#ffd21f', borda: '#5a3a00', tamanho: 0.135, cx: 0.5, cy: 0.40, largMax: 0.84 };
export const FECHO = { topo: 'SEGUE PRA VER O PRÓXIMO', botao: 'Seguir', corBotao: '#fe2c55', cyTopo: 280 / 1920 };
export const FONTE = { nome: 'Poppins', url: '/node_modules/@fontsource/poppins/files/poppins-latin-800-normal.woff2', peso: 800 };
export const VOZ = { servico: 'ElevenLabs', nome: 'Cicero (sotaque nordestino)', id: 'bOfmGBubwU6YlrKXeRkh', modelo: 'eleven_v4_turbo' };

/* ---- v2 (trecho "Seu Zé da padaria"): superfícies lisas e 4 tons de sombra, sem contorno ---- */
export const TOON2 = { rampa: [120, 178, 222, 255] };

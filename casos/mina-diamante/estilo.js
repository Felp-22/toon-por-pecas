/* Estilo do caso mina-diamante. Tudo o que é aparência deste vídeo mora aqui, não no núcleo. */
export const PALETA = { sky: '#8ccbf0', sand: '#f2b778', sandDark: '#e19a5c', hill: '#e9a768', hillDark: '#d98f52', pile: '#c9783f', pit: ['#eda865', '#e0904f', '#d27c43', '#c46b3a', '#b45f33'], yellow: '#f6c21a', black: '#1c1c22', white: '#f4f2ec', blueRoof: '#2f5fa8', window: '#77a9dc', green: '#1f7a3e', steel: '#3a3f4a', rock: '#a46a3f',
  /* takes 2 a 5 (cenários), medidos nos quadros da referência */
  nuvem: '#ffffff', cone: '#ff7417', coneBase: '#16151a', chapa: '#9e938d', chapaFriso: '#7b726d', chapaBeiral: '#575a65', chapaColuna: '#63676f',
  caixote: '#d08a4c', caixoteFriso: '#8a5428', caixoteTexto: '#4a2a12',
  paredeClara: '#d3d5cc', paredeFaixa: '#5a7889', teto: '#a9aba6', ladrilho: '#cfd6dd', rejunte: '#8d96a4', faixaChao: '#f2bf03',
  marinho: '#213253', aco: '#a3abb5', acoPerna: '#4f555c', bandeja: '#2e64a0', poste: '#c4c6cc', corda: '#df3324', porta: '#5783a7',
  madeira: '#b07d4e', madeiraEsc: '#8a5a35', bancoFaixa: '#e6352e', bancoClaro: '#c3c9d3',
  armario: '#6189ab', armarioEsc: '#1d364e', puxador: '#c8d4df', placaBranca: '#fdf8f5', placaBorda: '#283552',
  cheiro: '#7cbe4c', rotulo: '#e13b3d', rotuloBorda: '#a1282b',
  /* takes 6 a 20 (cenários, objetos e gráficos de tela; papel Elementos), medidos nos quadros da referência */
  t06_paredeMina: '#a4abb0', t06_portaMina: '#1f2428', t06_portaMinaMoldura: '#5d6369', t06_placaMina: '#7a3f26', t06_placaMinaLetra: '#f3e9df',
  t06_luminaria: '#fbfaf0', t06_luminariaMoldura: '#b9bbb4', t06_balcao: '#8f949d', t06_balcaoTampo: '#343b46', t06_balcaoTubo: '#c8342c',
  t06_monitor: '#15171c', t06_tela: '#0a1d33', t06_telaGrade: '#1b3a5e', t06_telaTexto: '#7fd0ff', t06_osso: '#c6ecff', t06_ossoBrilho: '#55c4ff',
  t06_detectado: '#ee3b3b', t06_telaAlarme: '#3b1824', t06_portico: '#eeeeec', t06_porticoVidro: '#a9c0cf', t06_listraAmarela: '#f2c21b', t06_listraPreta: '#161616',
  t06_luzVerde: '#3ad35a', t06_poeira: '#dcc69c', t06_vidroPorta: '#d4e3ec', t06_bordaPorta: '#d3302b', t06_alarme: '#ff3a2c',
  t06_ceuManha: '#f4b07a', t06_morroManha: '#e8935a', t06_areia: '#f2b775', t06_areiaPinta: '#e3a467', t06_morroOliva: '#bcae63', t06_morroLaranja: '#e09e62',
  t06_madeira: '#9a6136', t06_madeiraEsc: '#5e3a20', t06_tira: '#d8352b', t06_carrinho: '#3a7cab', t06_pneu: '#1f1f21', t06_tetoGuarita: '#2b2b30',
  t06_cercaPoste: '#6e7079', t06_placaProibida: '#c8202c', t06_rastelo: '#f6c21a', t06_rasteloBarra: '#6d6f7f', t06_faixaRastelada: '#fdf6e2', t06_faixaSulco: '#e6d9bb',
  t06_faixaBorda: '#8c8f98', t06_luva: '#8a4f2a', t06_luvaEsc: '#5b321b', t06_picape: '#c2401f',
  t06_caminhao: '#ffc205', t06_caminhaoFriso: '#c99500', t06_caminhaoPreto: '#1d1d22', t06_janela: '#2d4b65', t06_farol: '#fff3cf', t06_motorFundo: '#3e424d',
  t06_ventilador: '#c9c7c3', t06_mangueira: '#141418', t06_motorFaixa: '#b02522', t06_cilindro: '#7d8494', t06_ferrugem: '#94502a', t06_ferrugemEsc: '#6a3519',
  t06_carga: '#a5613b', t06_mato: '#4f8f36', t06_tambor: '#2b5a35', t06_fumaca: '#4a5262', t06_chaoTerra: '#cdbfa9',
  t06_placaVerde: '#1f6b3c', t06_placaVerdeLetra: '#e4e8e6', t06_cancela: '#d0222c', t06_asfalto: '#a7a6a6', t06_placaAposentado: '#3a332f', t06_ano: '#f7c21b', t06_anoBorda: '#2a1a10',
};
export const TOON = { rampa: [150, 205, 255], contorno: { largura: 0.0021, cor: '#15151c' } };
export const LEGENDA = { fonte: 'Poppins', peso: 800, tamanho: 0.082, altura: 0.715, cor: '#ffffff', sombra: 'rgba(0,0,0,0.6)', maxChars: 16, maxPalavras: 3, ligacao: ['de', 'do', 'um', 'a', 'o'] };
export const FONTE = { nome: 'Poppins', url: '/node_modules/@fontsource/poppins/files/poppins-latin-800-normal.woff2', peso: 800 };
export const VOZ = { servico: 'ElevenLabs', nome: 'Felipe Leão - Deep, Energetic, Powerful', id: 'ZgmYvdcrNoefQ4HErYZN', modelo: 'eleven_v4' };
/* takes 21 a 36 (cenários, objetos e gráficos de tela; papel Elementos), medidos nos quadros da referência */
export const t21_PALETA = { chaoClaro: '#cabaa5', fumaca: '#1e1f26', fumacaClara: '#597e96', marrom: '#9d6126', arbusto: '#4f8a3a', fio: '#1c1c22',
  lampada: '#fbd65a', lampadaBase: '#a9a59a', raio: '#f6c21a', cartao: '#fbfaf6', cartaoTraco: '#1c1c22', cartaoVermelho: '#d5322a',
  balcaoTampo: '#8c542f', balcaoFrente: '#e1ac65', vidro: '#acdbf7', perfil: '#8e98a6',
  chapaBege: '#e6d4bd', chapaBegeFriso: '#c9b79f', telhado: '#7d8088', chamine: '#d6cbb8', placaAzul: '#1f4f8f', janela: '#3a6aa8', persiana: '#9ea1a8', persianaFriso: '#6e7179',
  portaVao: '#16181d', portaLamina: '#acacae', portaLaminaFriso: '#7c7e84', caixaPorta: '#5d6068', placaVagaBorda: '#d93a2c', poste: '#8a5a35',
  tamborAzul: '#2f6fa8', tamborVerde: '#3b7842', tamborVermelho: '#e73b25', tamborAro: '#2a2c33',
  paredeInterna: '#4f576c', listraAmarela: '#f2b705', listraPreta: '#1b1b20', piso: '#78819b', pisoRejunte: '#5a6280',
  calha: '#858aa4', calhaClara: '#babad3', amareloMaq: '#df961b', feixe: '#7762ab', bocal: '#afafca', detector: '#2a2f3d', ciano: '#41c6ff',
  painelRoxo: '#4c174b', cacamba: '#4a4f65', terra: '#9a5a30', perna: '#3f4352', caixaAzul: '#25619d', caixaAzulTampa: '#1e508a', fenda: '#0f1014',
  ouro: '#e3b02a', ferramenta: '#d8392b', alca: '#1c1c22', maquinaRoxo: '#78286e', maquinaTopo: '#4a5063', luzVerde: '#36c24a', luzAmarela: '#f4c430', luzVermelha: '#ef3b2c',
  lata: '#a4a7c0', lataTampa: '#abaec8', soldaQuente: '#fff2a8', soldaFria: '#f08a1d', poeira: '#d9c39a', faiscaA: '#ffd54a', faiscaB: '#ffffff',
  robo: '#e27414', roboPonta: '#1c1c22', carroForte: '#3c4247', carroForteEsc: '#2a2f33', interior: '#0e1012', faixaVermelha: '#d5322a', tampaMaq: '#9ea3b8' };
/* textos de cena e rótulos de tela em português [CASO.md: textos de cena em português] */
export const t21_TEXTOS = { cartao: 'CASA', fachada: 'USINA DE BENEFICIAMENTO', vagaTitulo: 'PRECISA-SE', vagaLinha: 'CONSERTO DE MÁQUINAS', vagaMiudo: 'informe-se lá dentro',
  autorizados: 'SÓ AUTORIZADOS', painel: 'TRIAGEM', lata: 'LACRADO',
  rotulo27: 'PRÉDIO LACRADO', rotulo28: 'TRIAGEM POR RAIO X', rotulo34: 'LATA DE AÇO SOLDADA' };
/* takes 37 a 52 (papel Elementos, cenários e objetos), medidos nos quadros da referência */
export const t37_PALETA = {
  /* mapa (takes 37 e 51) */
  areia: '#f1bd72', areiaGrama: '#dcc777', grama: '#b4cd7a', asfalto: '#55575e', asfaltoBorda: '#2e3036', tracejado: '#f2f2ee',
  rota: '#f7c51e', rotaTraco: '#c9940c', rastro: '#22c8f5', rastroTraco: '#9beeff', rastroBorda: '#1b6f9a',
  mapaCavaPiso: '#fdac66', mapaCavaParede: '#e58a4e', mapaCavaFundo: '#c46b37', mapaMorro: '#a8b86a', guarda: '#8c929c',
  predioMina: '#efe9dc', predioMina2: '#ddd5c6', predioMinaLaje: '#cfc8bb', arbustoDeserto: '#7f8b34', arbustoCidade: '#3f9a45',
  cidade: ['#eff3db', '#e3dcee', '#f2d5d8', '#d9dbe0', '#f6ead6'], cidadeJanela: '#c9d6ea', sede: '#1f3a63', sedeJanela: '#9fcefd', sedeLaje: '#16294a',
  placaVermelha: '#e13b3d', placaVermelhaBorda: '#a1282b', placaPreta: '#2a2d35', placaPretaBorda: '#8d939c',
  lapidacaoParede: '#fff0df', lapidacaoTelhado: '#8a5534', joalheria: '#e93278', joalheriaParede: '#f1e6f0', joalheriaPorta: '#d9cbd8', vitrine: '#bbe4ff',
  marcador: '#1bcfff', marcadorBrilho: '#c9f4ff', etiqueta: '#0a2340', conferido: '#2baa61',
  /* cava por dentro (takes 38 a 41 e 52) e céu laranja (takes 38 a 41) */
  ceuLaranja: '#f38f57', luzCeuLaranja: '#ffd2b0', solLaranja: '#ffe0c4', morroLaranja: '#b9683f', morroLaranja2: '#a35a35', morroOliva: '#b59a52', morroAzul: '#d79a62',
  cavaPiso: '#f8a25c', cavaParede: '#94492a', cavaFundo: '#c4602f', cavaPedra: '#8a4423',
  maquinaEscura: '#26272d', vidroMaquina: '#2f3d4d', torreVigia: '#3a3f4a', tremonha: '#c48a3c', tremonhaEscura: '#7a5630', picapeVermelha: '#d8352c',
  nuvemChuva: '#857476', nuvemVinco: '#4d4044', gota: '#80b2e9', bandeiraPau: '#6b4423', bandeiraPano: '#f6f5f0',
  /* sala de compra, corredor e scanner (takes 42 a 50) */
  salaParede: '#17202e', piso: '#a0602c', pisoJunta: '#5c3518', mesaTampo: '#2a7553', mesaMadeira: '#6b3d1c', mesaMadeiraEsc: '#5a321a',
  cadeira: '#8c2f24', cadeiraPe: '#1c1c22', dourado: '#d4a265', cupulaVerde: '#1d6b40', suporte: '#ece2d4', suporteFriso: '#b9ab98', papel: '#fbfaf3',
  paredeVerde: '#173028', lambri: '#5b3720', lambriFriso: '#432918', porta: '#7a4626', batente: '#5b3720', quadro: '#82613b',
  diamanteCoroa: '#eef5f2', diamantePavilhao: '#a9c9da', copia: '#cfe2ee', copiaPavilhao: '#a3c3d8', diamanteClose: '#eaf4f5', diamanteCloseFaceta: '#a5b1bc', diamanteAresta: '#5d7c90', gravado: '#455468',
  scannerBase: '#f1ebe1', scannerAro: '#a7adb5', pedestal: '#697782', cupula: '#d4dce2', cupulaAresta: '#8a949b', feixeVermelho: '#ff2b2b', laser: '#6ef0a8',
  monitorMoldura: '#1a1d24', telaAzul: '#04182d', telaAzulListra: '#0c2a47', arameCiano: '#2bd0ff', barraFundo: '#0e3556', telaVerde: '#2bc165',
  telaVinho: '#2c0b0e', telaVinhoListra: '#401418', arameVermelho: '#ff7272', telaVermelho: '#ff4444' };

/* Elenco fixo do heroi_saddam: o mesmo desenho e o mesmo lugar em todos os planos (erro 1 do Felipe: continuidade).
   Todos diferentes entre si (rosto, cabelo, bigode, óculos, roupa, idade). */
import { bracoAte } from './recortes.js';

/* você: pedreiro, jaqueta azul de trabalho, bigode fino */
export const VOCE = { seed: 7, pele: '#cf9a72', cabelo: 'curto', corCabelo: '#1e1a18', roupa: 'jaqueta', corRoupa: '#3e5a7a', bigode: 'fino', corBigode: '#1e1a18', iris: '#4a2e1a', humor: 'neutra' };
/* o colega da piada: cachos, barba, camisa listrada, sempre meio sorrindo */
export const COLEGA = { seed: 21, pele: '#b98058', cabelo: 'cachos', corCabelo: '#1a1614', roupa: 'listras', barba: true, corBarba: '#2a2420', humor: 'alegre', iris: '#3a2416', largo: 1.04 };
/* o velho da prensa de carimbo */
export const VELHO = { seed: 33, pele: '#c08a62', cabelo: 'gorro', corCabelo: '#d8d4cc', roupa: 'acolchoado', corRoupa: '#6a5236', barba: true, corBarba: '#d8d4cc', velho: true, humor: 'neutra', iris: '#4a3a2a' };
/* o arqueólogo: óculos, colete cáqui, grisalho */
export const ARQUEOLOGO = { seed: 45, pele: '#e8b48e', cabelo: 'repartido', corCabelo: '#9a948a', roupa: 'colete', corRoupa: '#9c8455', oculos: true, bigode: 'fino', corBigode: '#8a847a', velho: true, humor: 'preocupada', iris: '#4a6a8a' };
/* o capataz do partido: farda verde-oliva, quepe, bigode grosso */
export const CAPATAZ = { seed: 57, pele: '#c4875e', cabelo: 'quepe', corQuepe: '#3f4a2a', corFaixa: '#a01d18', corCabelo: '#1e1a18', roupa: 'farda', corRoupa: '#4e5636', bigode: 'grosso', corBigode: '#1a1512', humor: 'brava', iris: '#2a1a10', largo: 1.1 };
/* os dois homens do carro preto: ternos escuros, rostos diferentes */
export const AGENTE_A = { seed: 301, pele: '#c98e66', cabelo: 'repartido', corCabelo: '#141210', roupa: 'terno', corRoupa: '#17181d', bigode: 'grosso', corBigode: '#141210', humor: 'brava', iris: '#2a2a2a', largo: 1.06 };
export const AGENTE_B = { seed: 302, pele: '#b88560', cabelo: 'curto', corCabelo: '#2a2018', roupa: 'terno', corRoupa: '#1d1f26', bigode: 'fino', corBigode: '#2a2018', humor: 'neutra', iris: '#3a2a1a', alto: 1.05, oculos: true };
/* o presidente no painel (caricatura nossa: farda, bigode grosso, sorriso) */
export const SADDAM = { seed: 502, pele: '#c98e66', cabelo: 'repartido', corCabelo: '#1e1a18', roupa: 'farda', corRoupa: '#4e5636', bigode: 'grosso', corBigode: '#1e1a18', humor: 'alegre', iris: '#2a1a10', corSobrancelha: '#1e1a18', largo: 1.05 };
/* pedreiro da Babilônia antiga (só a mão aparece) */
export const ANTIGO = { pele: '#b07a50' };

/* poses de braço [ombroE, cotoveloE, ombroD, cotoveloD]; bracoAte(lado, x, y) leva a mão ao ponto da figura (500 x 1000) */
export const SOLTO = [0.12, 0.05, 0.12, 0.05];
export const pose = (e, d) => [...(e ? bracoAte(-1, e[0], e[1]) : SOLTO.slice(0, 2)), ...(d ? bracoAte(1, d[0], d[1]) : SOLTO.slice(2))];
export const CRUZADOS = () => pose([330, 520], [170, 500]);

/* cápsulas da roleta: as mesmas caricaturas do Stálin aprovado */
export const DITADORES = [
  ['MUSSOLINI', { seed: 501, pele: '#e2ab84', cabelo: 'quepe', corQuepe: '#1a1a1e', corFaixa: '#8a7a3a', roupa: 'farda', corRoupa: '#1e1e22', humor: 'brava', largo: 1.08 }],
  ['BOKASSA', { seed: 503, pele: '#7a4a30', cabelo: 'coroa', corCabelo: '#1e1a18', roupa: 'colete', humor: 'alegre' }],
  ['FRANCO', { seed: 504, pele: '#e8b48e', cabelo: 'repartido', corCabelo: '#2e2119', roupa: 'farda', corRoupa: '#8a8460', bigode: 'fino', humor: 'neutra' }],
  ['GADDAFI', { seed: 505, pele: '#c98e66', cabelo: 'cachos', corCabelo: '#1e1a18', roupa: 'vestido', corRoupa: '#c9b48a', humor: 'brava' }],
  ['IDI AMIN', { seed: 506, pele: '#6a3e28', cabelo: 'quepe', corQuepe: '#4a5232', corFaixa: '#b38a2a', roupa: 'farda', corRoupa: '#4e5636', humor: 'alegre', largo: 1.12 }],
  ['MOBUTU', { seed: 507, pele: '#5e3c28', cabelo: 'gorro', corCabelo: '#c9a04a', roupa: 'terno', corRoupa: '#3a3a40', oculos: true, humor: 'neutra' }],
  ['PINOCHET', { seed: 508, pele: '#eab48a', cabelo: 'quepe', corQuepe: '#5a5e66', corFaixa: '#c9a23a', roupa: 'farda', corRoupa: '#5a5e66', bigode: 'fino', corBigode: '#d8d4cc', humor: 'brava' }],
  ['CEAUȘESCU', { seed: 509, pele: '#eab48a', cabelo: 'repartido', corCabelo: '#8c8478', roupa: 'terno', humor: 'neutra' }],
  ['POL POT', { seed: 511, pele: '#d9a37a', cabelo: 'curto', corCabelo: '#1e1a18', roupa: 'jaqueta', corRoupa: '#202228', humor: 'alegre' }],
  ['STÁLIN', { seed: 500, pele: '#e2ab84', cabelo: 'paraTras', corCabelo: '#8e8a84', roupa: 'tunica', bigode: 'grosso', corBigode: '#3a342e', corSobrancelha: '#4a443c', humor: 'brava', iris: '#5a4a2a', velho: true, largo: 1.04 }],
  ['SADDAM', { ...SADDAM, humor: 'neutra' }],
  ['PAPA DOC', { seed: 510, pele: '#5a3a26', cabelo: 'curto', corCabelo: '#2a2420', roupa: 'terno', oculos: true, humor: 'neutra' }],
  ['KIM JONG-IL', { seed: 512, pele: '#e8b892', cabelo: 'cachos', corCabelo: '#1e1a18', roupa: 'jaqueta', corRoupa: '#6a6a5a', oculos: true, humor: 'neutra' }],
];

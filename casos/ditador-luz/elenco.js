/* Elenco fixo do filme: o mesmo desenho em todos os planos.
   Correções pedidas: nada de cabeça careca e pálida (todos têm cabelo ou quepe e pele quente)
   e oficiais da mesa todos diferentes (rosto, cabelo, bigode, óculos, roupa, idade). */

export const VOCE = { seed: 7, pele: '#eebd96', cabelo: 'gorro', corCabelo: '#a2643a', roupa: 'jaqueta', corRoupa: '#46597e', iris: '#6b4a2b', humor: 'neutra' };
export const VIZINHO = { seed: 41, pele: '#efc29b', cabelo: 'curto', corCabelo: '#6a625a', roupa: 'sueter', humor: 'brava', velho: true, iris: '#5a7a3a', corSobrancelha: '#4a4038', bigode: 'fino', corBigode: '#5a524a' };
export const VIZINHA = { seed: 52, pele: '#f0c4a0', cabelo: 'lenco', corLenco: '#a83a2a', corCabelo: '#5a3a22', roupa: 'vestido', humor: 'preocupada', iris: '#4a6a8a' };
export const IDOSA = { seed: 63, pele: '#e9b892', cabelo: 'lenco', corLenco: '#4a4f6a', corCabelo: '#b8b6b0', roupa: 'vestido', corRoupa: '#3e3a44', velho: true, humor: 'preocupada', iris: '#4a3a2a' };
export const MENINO = { seed: 74, pele: '#f3cfae', cabelo: 'bone', corBone: '#4a4c50', corCabelo: '#6e4a2a', roupa: 'listras', humor: 'neutra', iris: '#6b4a2b', largo: 0.94 };
export const OPERARIO = { seed: 85, pele: '#dda57e', cabelo: 'bone', corBone: '#2f3034', corCabelo: '#3d2b1f', roupa: 'acolchoado', barba: true, corBarba: '#5a4a3a', humor: 'neutra', iris: '#3d5a3a' };

/* diretor: cabelo grisalho repartido, óculos, bigode fino, terno escuro; é quem senta primeiro */
export const DIRETOR = { seed: 101, pele: '#eab48a', cabelo: 'repartido', corCabelo: '#8c8478', roupa: 'terno', oculos: true, bigode: 'fino', corBigode: '#6a6258', velho: true, humor: 'preocupada', iris: '#4a3a2a', alto: 1.04 };
/* a mesa: quatro oficiais bem diferentes */
export const OFICIAIS = [
  { seed: 111, pele: '#d99d74', cabelo: 'quepe', corQuepe: '#4a5232', corFaixa: '#9c1c1c', corCabelo: '#2e2119', roupa: 'farda', corRoupa: '#4e5636', bigode: 'grosso', corBigode: '#2a1d16', humor: 'brava', iris: '#3a2a1a', largo: 1.1, alto: 0.95 },
  { seed: 112, pele: '#f3cfae', cabelo: 'cachos', corCabelo: '#8a4a26', roupa: 'farda', corRoupa: '#3a4a5a', humor: 'neutra', iris: '#4a6a8a', alto: 0.96 },
  { seed: 113, pele: '#e8b48e', cabelo: 'repartido', corCabelo: '#1e1a18', roupa: 'jaqueta', corRoupa: '#1e2230', humor: 'brava', iris: '#2a3a4a', largo: 0.9, alto: 1.08 },
  { seed: 114, pele: '#e2a882', cabelo: 'curto', corCabelo: '#d8d4cc', roupa: 'colete', barba: true, corBarba: '#c8c4bc', velho: true, humor: 'alegre', iris: '#6b4a2b' },
];
export const ORADOR = { seed: 210, pele: '#e8b48e', cabelo: 'repartido', corCabelo: '#2e2119', roupa: 'farda', corRoupa: '#8a8460', humor: 'brava', iris: '#4a3a2a', bigode: 'fino', corBigode: '#2e2119' };
/* agentes da polícia secreta: casaco longo e quepe azul de faixa vermelha, rostos diferentes */
export const AGENTE_A = { seed: 301, pele: '#e0a47c', cabelo: 'quepe', corQuepe: '#23345e', corFaixa: '#a01d18', corCabelo: '#2a1d16', roupa: 'casaco', bigode: 'grosso', corBigode: '#2a1d16', humor: 'brava', iris: '#2a2a2a', largo: 1.08 };
export const AGENTE_B = { seed: 302, pele: '#efc29b', cabelo: 'quepe', corQuepe: '#23345e', corFaixa: '#a01d18', corCabelo: '#6e4a2a', roupa: 'casaco', corRoupa: '#24262e', humor: 'neutra', iris: '#4a6a8a', largo: 0.9, alto: 1.06, corSobrancelha: '#2a1d16' };

/* poses de braço [ombroE, cotoveloE, ombroD, cotoveloD] (negativo = cruza à frente do corpo) */
export function palmas(f, forca = 1) { const s = 0.5 + 0.5 * Math.cos(f * Math.PI * 2); const a2 = -2.24 + 0.42 * s * forca, a1 = 0.25 + 0.06 * s * forca; return [a1, a2, a1, a2]; }
export const aplaudindo = (f, forca = 1) => ({ braco: palmas(f, forca), frente: true });
export const BRACO_SOLTO = [0.12, 0.05, 0.12, 0.05];

/* cápsulas: os ditadores em caricatura nossa (roupa, cabelo, bigode); Stálin com túnica clara e cabelo para trás */
export const STALIN = { seed: 500, pele: '#e2ab84', cabelo: 'paraTras', corCabelo: '#8e8a84', roupa: 'tunica', bigode: 'grosso', corBigode: '#3a342e', corSobrancelha: '#4a443c', humor: 'brava', iris: '#5a4a2a', velho: true, largo: 1.04 };
export const DITADORES = [
  ['IVÃ', { seed: 501, pele: '#e8b48e', cabelo: 'coroa', corCabelo: '#4a3424', roupa: 'vestido', corRoupa: '#6a1e1e', barba: true, corBarba: '#4a3424', humor: 'brava' }],
  ['SADDAM', { seed: 502, pele: '#c98e66', cabelo: 'repartido', corCabelo: '#1e1a18', roupa: 'farda', corRoupa: '#4e5636', bigode: 'grosso', corBigode: '#1e1a18', humor: 'neutra' }],
  ['BOKASSA', { seed: 503, pele: '#7a4a30', cabelo: 'coroa', corCabelo: '#1e1a18', roupa: 'colete', humor: 'alegre' }],
  ['FRANCO', { seed: 504, pele: '#e8b48e', cabelo: 'repartido', corCabelo: '#2e2119', roupa: 'farda', corRoupa: '#8a8460', bigode: 'fino', humor: 'neutra' }],
  ['GADDAFI', { seed: 505, pele: '#c98e66', cabelo: 'cachos', corCabelo: '#1e1a18', roupa: 'vestido', corRoupa: '#c9b48a', humor: 'brava' }],
  ['IDI AMIN', { seed: 506, pele: '#6a3e28', cabelo: 'quepe', corQuepe: '#4a5232', corFaixa: '#b38a2a', roupa: 'farda', corRoupa: '#4e5636', humor: 'alegre', largo: 1.12 }],
  ['CALÍGULA', { seed: 507, pele: '#f0c4a0', cabelo: 'curto', corCabelo: '#c9a24a', roupa: 'vestido', corRoupa: '#7a2a5a', humor: 'neutra' }],
  ['PINOCHET', { seed: 508, pele: '#eab48a', cabelo: 'quepe', corQuepe: '#5a5e66', corFaixa: '#c9a23a', roupa: 'farda', corRoupa: '#5a5e66', bigode: 'fino', corBigode: '#d8d4cc', humor: 'brava' }],
  ['CEAUȘESCU', { seed: 509, pele: '#eab48a', cabelo: 'repartido', corCabelo: '#8c8478', roupa: 'terno', humor: 'neutra' }],
  ['PAPA DOC', { seed: 510, pele: '#5a3a26', cabelo: 'curto', corCabelo: '#2a2420', roupa: 'terno', oculos: true, humor: 'neutra' }],
  ['POL POT', { seed: 511, pele: '#d9a37a', cabelo: 'curto', corCabelo: '#1e1a18', roupa: 'jaqueta', corRoupa: '#202228', humor: 'alegre' }],
  ['STÁLIN', STALIN],
  ['KIM JONG-IL', { seed: 512, pele: '#e8b892', cabelo: 'cachos', corCabelo: '#1e1a18', roupa: 'jaqueta', corRoupa: '#6a6a5a', oculos: true, humor: 'neutra' }],
];

/* Elenco fixo do Mao: o mesmo desenho em todos os planos (vila, embaixada, campo, casa).
   Camponeses de 1958: roupa acolchoada de algodão (azul anil, cinza), chapéu de palha, lenço. Sem gente careca nem pálida. */

/* você: chapéu de palha, roupa acolchoada azul anil */
export const VOCE = { seed: 7, pele: '#e8b48e', cabelo: 'chapeu', corCabelo: '#1e1a18', corChapeu: '#dcb866', roupa: 'acolchoado', corRoupa: '#2f4f86', iris: '#3a2a1a', humor: 'neutra', corSobrancelha: '#1e1a18' };
/* vizinho do tambor: mais velho, boné cinza, roupa cinza */
export const VIZINHO = { seed: 41, pele: '#e2a882', cabelo: 'bone', corBone: '#4a4c50', corCabelo: '#77746e', roupa: 'acolchoado', corRoupa: '#5d6168', humor: 'alegre', velho: true, iris: '#3a2a1a', corSobrancelha: '#4a4038', bigode: 'fino', corBigode: '#5a524a' };
/* sua filha da bandeira: lenço vermelho, roupa clara */
export const FILHA = { seed: 52, pele: '#f0c4a0', cabelo: 'lenco', corLenco: '#c8302a', corCabelo: '#1e1a18', roupa: 'acolchoado', corRoupa: '#6f8fb8', humor: 'alegre', iris: '#3a2a1a', largo: 0.94 };
/* seu filho da vara: boné azul, roupa acolchoada verde */
export const FILHO = { seed: 74, pele: '#f3cfae', cabelo: 'bone', corBone: '#2f4f86', corCabelo: '#1e1a18', roupa: 'acolchoado', corRoupa: '#4f6a3a', humor: 'neutra', iris: '#3a2a1a', largo: 0.94 };
/* vizinhos da embaixada (o mutirão do portão) */
export const VIZINHA = { seed: 63, pele: '#e9b892', cabelo: 'lenco', corLenco: '#3a5a8a', corCabelo: '#1e1a18', roupa: 'acolchoado', corRoupa: '#7a3a2a', humor: 'preocupada', iris: '#3a2a1a' };
export const RAPAZ = { seed: 85, pele: '#dda57e', cabelo: 'curto', corCabelo: '#1e1a18', roupa: 'acolchoado', corRoupa: '#3a3c44', humor: 'brava', iris: '#3a2a1a' };
/* diplomata polonês: terno escuro, óculos, cabelo claro repartido */
export const DIPLOMATA = { seed: 101, pele: '#f3cfae', cabelo: 'repartido', corCabelo: '#c9b07a', roupa: 'terno', oculos: true, humor: 'brava', iris: '#4a6a8a', alto: 1.04, corSobrancelha: '#8a6a3a' };

/* cápsulas: caricaturas nossas. Mao: cabelo para trás com testa alta, pinta no queixo, terno cinza fechado (sem cinto) */
export const MAO = { seed: 500, pele: '#e8b48e', cabelo: 'paraTras', corCabelo: '#1e1a18', roupa: 'maoTerno', corRoupa: '#8a8f86', pinta: true, humor: 'neutra', iris: '#2a1d16', largo: 1.1, alto: 1.06, corSobrancelha: '#1e1a18' };
export const DITADORES = [
  /* v6: só ditadores do século 20 (sai Ivã e Calígula, entram Mussolini e Tito) */
  ['MUSSOLINI', { seed: 501, pele: '#e8b48e', cabelo: 'quepe', corQuepe: '#1e1e22', corFaixa: '#8a8a8a', roupa: 'farda', corRoupa: '#2a2a2e', humor: 'brava', largo: 1.08 }],
  ['SADDAM', { seed: 502, pele: '#c98e66', cabelo: 'repartido', corCabelo: '#1e1a18', roupa: 'farda', corRoupa: '#4e5636', bigode: 'grosso', corBigode: '#1e1a18', humor: 'neutra' }],
  ['STÁLIN', { seed: 520, pele: '#e2ab84', cabelo: 'paraTras', corCabelo: '#8e8a84', roupa: 'tunica', bigode: 'grosso', corBigode: '#3a342e', corSobrancelha: '#4a443c', humor: 'brava', iris: '#5a4a2a', velho: true, largo: 1.04 }],
  ['FRANCO', { seed: 504, pele: '#e8b48e', cabelo: 'repartido', corCabelo: '#2e2119', roupa: 'farda', corRoupa: '#8a8460', bigode: 'fino', humor: 'neutra' }],
  ['GADDAFI', { seed: 505, pele: '#c98e66', cabelo: 'cachos', corCabelo: '#1e1a18', roupa: 'vestido', corRoupa: '#c9b48a', humor: 'brava' }],
  ['IDI AMIN', { seed: 506, pele: '#6a3e28', cabelo: 'quepe', corQuepe: '#4a5232', corFaixa: '#b38a2a', roupa: 'farda', corRoupa: '#4e5636', humor: 'alegre', largo: 1.12 }],
  ['TITO', { seed: 507, pele: '#eab48a', cabelo: 'paraTras', corCabelo: '#9a948a', roupa: 'farda', corRoupa: '#d8d4c4', humor: 'neutra', velho: true }],
  ['PINOCHET', { seed: 508, pele: '#eab48a', cabelo: 'quepe', corQuepe: '#5a5e66', corFaixa: '#c9a23a', roupa: 'farda', corRoupa: '#5a5e66', bigode: 'fino', corBigode: '#d8d4cc', humor: 'brava' }],
  ['CEAUȘESCU', { seed: 509, pele: '#eab48a', cabelo: 'repartido', corCabelo: '#8c8478', roupa: 'terno', humor: 'neutra' }],
  ['PAPA DOC', { seed: 510, pele: '#5a3a26', cabelo: 'curto', corCabelo: '#2a2420', roupa: 'terno', oculos: true, humor: 'neutra' }],
  ['POL POT', { seed: 511, pele: '#d9a37a', cabelo: 'curto', corCabelo: '#1e1a18', roupa: 'jaqueta', corRoupa: '#202228', humor: 'alegre' }],
  ['MAO', MAO],
  ['KIM JONG-IL', { seed: 512, pele: '#e8b892', cabelo: 'cachos', corCabelo: '#1e1a18', roupa: 'jaqueta', corRoupa: '#6a6a5a', oculos: true, humor: 'neutra' }],
  ['BOKASSA', { seed: 503, pele: '#7a4a30', cabelo: 'coroa', corCabelo: '#1e1a18', roupa: 'colete', humor: 'alegre' }],
];
export const BRACO_SOLTO = [0.12, 0.05, 0.12, 0.05];

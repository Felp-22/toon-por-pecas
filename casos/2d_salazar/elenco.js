/* Elenco fixo do filme do Salazar: o mesmo desenho em todos os planos.
   O Salazar é caricatura nossa: magro, cabelo grisalho com risca de lado, sobrancelhas escuras, terno preto,
   colarinho alto e gravata escura. Nenhum emblema. Agentes da PIDE de sobretudo comum e chapéu (sem insígnia). */
import { desenharPessoa } from './pessoa.js';

/* você e sua família (casa, rua, café) */
export const VOCE = { seed: 7, pele: '#eebd96', cabelo: 'curto', corCabelo: '#4a3222', roupa: 'colete', corRoupa: '#4a5568', iris: '#6b4a2b', humor: 'neutra', bigode: 'fino', corBigode: '#4a3222' };
export const ESPOSA = { seed: 21, pele: '#f0c4a0', cabelo: 'longo', corCabelo: '#3a2418', roupa: 'vestido', corRoupa: '#2f5a7a', humor: 'neutra', iris: '#4a3a2a' };
export const FILHO = { seed: 33, pele: '#f3cfae', cabelo: 'curto', corCabelo: '#3d2b1f', roupa: 'listras', humor: 'alegre', iris: '#6b4a2b', largo: 0.94 };

/* Salazar: desenho base + rosto mais fino e risca marcada, desenhados por cima */
const SALAZAR_BASE = { seed: 520, pele: '#e9bc9a', cabelo: 'repartido', corCabelo: '#9a978f', roupa: 'terno', corRoupa: '#1d1f26', velho: true, humor: 'neutra', iris: '#3a3a3a', corSobrancelha: '#2e2a26', largo: 0.9, alto: 1.04, nariz: 1.25 };
export function desenharSalazar(c, a = {}, o = {}) {
  desenharPessoa(c, { ...SALAZAR_BASE, ...o }, a);
  if (o.costas) return;
  const x = 250, y = 175;
  /* risca funda do lado esquerdo e cabelo bem assentado */
  c.strokeStyle = '#d8d4cc'; c.lineWidth = 4; c.beginPath(); c.moveTo(x - 44, y - 118); c.quadraticCurveTo(x - 52, y - 96, x - 50, y - 70); c.stroke();
  /* maçãs do rosto marcadas (rosto magro) */
  c.strokeStyle = 'rgba(120,64,44,0.45)'; c.lineWidth = 3;
  for (const s of [-1, 1]) { c.beginPath(); c.moveTo(x + s * 70, y + 18); c.quadraticCurveTo(x + s * 62, y + 60, x + s * 48, y + 92); c.stroke(); }
  /* colarinho alto branco por cima da gola */
  c.fillStyle = '#f2eee4'; for (const s of [-1, 1]) { c.beginPath(); c.moveTo(x, 312); c.lineTo(x + s * 40, 286); c.lineTo(x + s * 46, 318); c.lineTo(x + s * 8, 336); c.closePath(); c.fill(); c.lineWidth = 2.5; c.strokeStyle = '#2a1b14'; c.stroke(); }
}
export const SALAZAR = { desenho: (c, a) => desenharSalazar(c, a) };

/* o fiscal dos isqueiros: farda cinza de repartição, boné, caderneta de multas */
export const FISCAL = { seed: 61, pele: '#e0a47c', cabelo: 'quepe', corQuepe: '#3a3e46', corFaixa: '#22252b', corCabelo: '#2a1d16', roupa: 'jaqueta', corRoupa: '#4a505a', humor: 'brava', iris: '#2a2a2a', bigode: 'grosso', corBigode: '#2a1d16' };
/* o vizinho do fósforo (a piada): boina, colete */
export const VIZINHO = { seed: 64, pele: '#d9a07a', cabelo: 'bone', corBone: '#2a2b30', corCabelo: '#8c8a84', roupa: 'sueter', corRoupa: '#6a4a3a', velho: true, humor: 'alegre', iris: '#4a3a2a', bigode: 'grosso', corBigode: '#d8d4cc' };
/* o censor: velho de óculos, terno cinza */
export const CENSOR = { seed: 66, pele: '#eab48a', cabelo: 'repartido', corCabelo: '#c8c4bc', roupa: 'terno', corRoupa: '#4a4e58', oculos: true, velho: true, humor: 'brava', iris: '#4a3a2a', corSobrancelha: '#8c8478' };
/* o bufo do café: jornal na mão, chapéu, finge que lê */
export const BUFO = { seed: 68, pele: '#e8b48e', cabelo: 'bone', corBone: '#3a3228', corCabelo: '#2e2119', roupa: 'casaco', corRoupa: '#4a4034', humor: 'neutra', iris: '#2a2a2a', bigode: 'fino', corBigode: '#2e2119' };
/* dois agentes da PIDE: sobretudo e chapéu comuns, sem insígnia */
export const AGENTES = [
  { seed: 301, pele: '#e0a47c', cabelo: 'chapeu', corChapeu: '#2a2620', corFita: '#111111', corCabelo: '#2a1d16', roupa: 'casaco', corRoupa: '#2a2c34', bigode: 'grosso', corBigode: '#2a1d16', humor: 'brava', iris: '#2a2a2a', largo: 1.06 },
  { seed: 302, pele: '#efc29b', cabelo: 'chapeu', corChapeu: '#3a3a40', corFita: '#151515', corCabelo: '#3a2a1a', roupa: 'casaco', corRoupa: '#36302a', humor: 'brava', iris: '#3a3a3a', alto: 1.04 },
];

export const BRACO_SOLTO = [0.12, 0.05, 0.12, 0.05];

/* cápsulas: ditadores em caricatura nossa (mesma galeria do Stálin e do Hitler); o Salazar entra no lugar do Hitler */
export const DITADORES = [
  ['MUSSOLINI', { seed: 501, pele: '#e8b48e', cabelo: 'quepe', corQuepe: '#1e1e22', corFaixa: '#b38a2a', roupa: 'farda', corRoupa: '#2a2a2e', humor: 'brava' }],
  ['SADDAM', { seed: 502, pele: '#c98e66', cabelo: 'repartido', corCabelo: '#1e1a18', roupa: 'farda', corRoupa: '#4e5636', bigode: 'grosso', corBigode: '#1e1a18', humor: 'neutra' }],
  ['BOKASSA', { seed: 503, pele: '#7a4a30', cabelo: 'coroa', corCabelo: '#1e1a18', roupa: 'colete', humor: 'alegre' }],
  ['FRANCO', { seed: 504, pele: '#e8b48e', cabelo: 'repartido', corCabelo: '#2e2119', roupa: 'farda', corRoupa: '#8a8460', bigode: 'fino', humor: 'neutra' }],
  ['GADDAFI', { seed: 505, pele: '#c98e66', cabelo: 'cachos', corCabelo: '#1e1a18', roupa: 'vestido', corRoupa: '#c9b48a', humor: 'brava' }],
  ['IDI AMIN', { seed: 506, pele: '#6a3e28', cabelo: 'quepe', corQuepe: '#4a5232', corFaixa: '#b38a2a', roupa: 'farda', corRoupa: '#4e5636', humor: 'alegre', largo: 1.12 }],
  ['TRUJILLO', { seed: 507, pele: '#d9a37a', cabelo: 'repartido', corCabelo: '#2a2420', roupa: 'farda', corRoupa: '#e8e2d4', bigode: 'fino', corBigode: '#2a2420', humor: 'neutra' }],
  ['PINOCHET', { seed: 508, pele: '#eab48a', cabelo: 'quepe', corQuepe: '#5a5e66', corFaixa: '#c9a23a', roupa: 'farda', corRoupa: '#5a5e66', bigode: 'fino', corBigode: '#d8d4cc', humor: 'brava' }],
  ['CEAUȘESCU', { seed: 509, pele: '#eab48a', cabelo: 'repartido', corCabelo: '#8c8478', roupa: 'terno', humor: 'neutra' }],
  ['PAPA DOC', { seed: 510, pele: '#5a3a26', cabelo: 'curto', corCabelo: '#2a2420', roupa: 'terno', oculos: true, humor: 'neutra' }],
  ['POL POT', { seed: 511, pele: '#d9a37a', cabelo: 'curto', corCabelo: '#1e1a18', roupa: 'jaqueta', corRoupa: '#202228', humor: 'alegre' }],
  ['SALAZAR', SALAZAR],
  ['KIM JONG-IL', { seed: 512, pele: '#e8b892', cabelo: 'cachos', corCabelo: '#1e1a18', roupa: 'jaqueta', corRoupa: '#6a6a5a', oculos: true, humor: 'neutra' }],
];
export { figurante } from './pessoa.js';

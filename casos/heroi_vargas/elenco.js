/* Elenco fixo do Vargas: o mesmo desenho em todos os planos (sala, rua, DIP).
   Brasil de 1937–1945: colete e camisa, vestido estampado, terno claro, farda de polícia azul-escura, farda verde-oliva. */
import { desenharPessoa } from './recortes.js';

/* você: cabelo repartido, colete marrom e camisa clara */
export const VOCE = { seed: 7, pele: '#d9a07a', cabelo: 'repartido', corCabelo: '#2e2119', roupa: 'colete', corRoupa: '#6a4a2e', iris: '#3a2a1a', humor: 'neutra', corSobrancelha: '#2e2119', bigode: 'fino', corBigode: '#2e2119' };
/* sua esposa: cabelo cacheado, vestido azul */
export const ESPOSA = { seed: 23, pele: '#e8b48e', cabelo: 'cachos', corCabelo: '#3d2b1f', roupa: 'vestido', corRoupa: '#2f6a9a', iris: '#4a3020', humor: 'alegre', largo: 0.96 };
/* sua filha: cachos, vestido amarelo */
export const FILHA = { seed: 52, pele: '#c98e66', cabelo: 'cachos', corCabelo: '#1e1a18', roupa: 'vestido', corRoupa: '#e0a82a', iris: '#3a2a1a', humor: 'alegre', largo: 0.92 };
/* o avô da poltrona: velho, bigode branco, suéter verde */
export const AVO = { seed: 41, pele: '#e2a882', cabelo: 'repartido', corCabelo: '#d8d4cc', roupa: 'sueter', corRoupa: '#4f6a3a', velho: true, bigode: 'grosso', corBigode: '#e8e4dc', corSobrancelha: '#c8c4bc', humor: 'neutra', iris: '#3a2a1a' };
/* o censor do DIP: óculos, terno cinza, bigode fino, cara fechada */
export const CENSOR = { seed: 101, pele: '#f0c4a0', cabelo: 'repartido', corCabelo: '#1e1a18', roupa: 'terno', corRoupa: '#4a4e58', oculos: true, bigode: 'fino', corBigode: '#1e1a18', humor: 'brava', iris: '#3a2a1a' };
/* o jornalista d'O Estado de S. Paulo: terno azul, cabelo curto */
export const JORNALISTA = { seed: 121, pele: '#d9a07a', cabelo: 'curto', corCabelo: '#3a2a1e', roupa: 'terno', corRoupa: '#34507a', humor: 'preocupada', iris: '#3a2a1a', corSobrancelha: '#3a2a1e' };
/* polícia (1937–1940): farda azul-escura, quepe com faixa vermelha */
const POL = { pele: '#e8b48e', cabelo: 'quepe', corQuepe: '#22304e', corFaixa: '#b01c1c', roupa: 'farda', corRoupa: '#2a3858', humor: 'brava', iris: '#3a2a1a' };
export const POLICIA = [
  { ...POL, seed: 201 },
  { ...POL, seed: 202, pele: '#c98e66', bigode: 'grosso', corBigode: '#1e1a18' },
  { ...POL, seed: 203, pele: '#f0c4a0', humor: 'neutra' },
];
/* militares de 1945: farda verde-oliva */
const MIL = { pele: '#e2ab84', cabelo: 'quepe', corQuepe: '#4a5232', corFaixa: '#c9a23a', roupa: 'farda', corRoupa: '#56603a', humor: 'brava', iris: '#3a2a1a' };
export const MILITARES = [{ ...MIL, seed: 301, bigode: 'fino', corBigode: '#3a2a1a' }, { ...MIL, seed: 302, pele: '#c98e66' }];

/* cápsulas: caricatura nossa. Vargas: baixo e redondo, cabelo ralo penteado para trás, terno claro, sorriso e charuto */
export const VARGAS = { seed: 530, pele: '#eab48a', cabelo: 'paraTras', corCabelo: '#4a4440', roupa: 'terno', corRoupa: '#d2c8ae', humor: 'alegre', iris: '#3a2a1a', largo: 1.16, alto: 0.95, velho: true, corSobrancelha: '#3a3430', nariz: 1.2 };
/* charuto no canto da boca (cabeça em 250,175; boca em y 245), em coordenadas da figura 500 x 1000 */
export function charuto(c, brasa = 1) {
  c.save(); c.translate(268, 250); c.rotate(-0.22);
  c.fillStyle = '#6a3a1e'; c.beginPath(); c.roundRect(0, -9, 92, 18, 8); c.fill(); c.lineWidth = 3.5; c.strokeStyle = '#2a1b14'; c.stroke();
  c.fillStyle = '#c9a23a'; c.fillRect(16, -9, 10, 18); c.fillStyle = '#9a9690'; c.fillRect(86, -8, 10, 16);
  c.fillStyle = `rgba(255,${110 + 60 * brasa | 0},40,${0.6 + 0.4 * brasa})`; c.beginPath(); c.arc(96, 0, 6, 0, 7); c.fill();
  c.restore();
}
export const VARGAS_CHARUTO = { desenho: (c, an = {}) => { desenharPessoa(c, VARGAS, an); charuto(c); } };

export const DITADORES = [
  ['IVÃ', { seed: 501, pele: '#e8b48e', cabelo: 'coroa', corCabelo: '#4a3424', roupa: 'vestido', corRoupa: '#6a1e1e', barba: true, corBarba: '#4a3424', humor: 'brava' }],
  ['SADDAM', { seed: 502, pele: '#c98e66', cabelo: 'repartido', corCabelo: '#1e1a18', roupa: 'farda', corRoupa: '#4e5636', bigode: 'grosso', corBigode: '#1e1a18', humor: 'neutra' }],
  ['STÁLIN', { seed: 520, pele: '#e2ab84', cabelo: 'paraTras', corCabelo: '#8e8a84', roupa: 'tunica', bigode: 'grosso', corBigode: '#3a342e', corSobrancelha: '#4a443c', humor: 'brava', iris: '#5a4a2a', velho: true, largo: 1.04 }],
  ['FRANCO', { seed: 504, pele: '#e8b48e', cabelo: 'repartido', corCabelo: '#2e2119', roupa: 'farda', corRoupa: '#8a8460', bigode: 'fino', humor: 'neutra' }],
  ['GADDAFI', { seed: 505, pele: '#c98e66', cabelo: 'cachos', corCabelo: '#1e1a18', roupa: 'vestido', corRoupa: '#c9b48a', humor: 'brava' }],
  ['IDI AMIN', { seed: 506, pele: '#6a3e28', cabelo: 'quepe', corQuepe: '#4a5232', corFaixa: '#b38a2a', roupa: 'farda', corRoupa: '#4e5636', humor: 'alegre', largo: 1.12 }],
  ['CALÍGULA', { seed: 507, pele: '#f0c4a0', cabelo: 'curto', corCabelo: '#c9a24a', roupa: 'vestido', corRoupa: '#7a2a5a', humor: 'neutra' }],
  ['PINOCHET', { seed: 508, pele: '#eab48a', cabelo: 'quepe', corQuepe: '#5a5e66', corFaixa: '#c9a23a', roupa: 'farda', corRoupa: '#5a5e66', bigode: 'fino', corBigode: '#d8d4cc', humor: 'brava' }],
  ['CEAUȘESCU', { seed: 509, pele: '#eab48a', cabelo: 'repartido', corCabelo: '#8c8478', roupa: 'terno', humor: 'neutra' }],
  ['PAPA DOC', { seed: 510, pele: '#5a3a26', cabelo: 'curto', corCabelo: '#2a2420', roupa: 'terno', oculos: true, humor: 'neutra' }],
  ['POL POT', { seed: 511, pele: '#d9a37a', cabelo: 'curto', corCabelo: '#1e1a18', roupa: 'jaqueta', corRoupa: '#202228', humor: 'alegre' }],
  ['VARGAS', VARGAS_CHARUTO],
  ['KIM JONG-IL', { seed: 512, pele: '#e8b892', cabelo: 'cachos', corCabelo: '#1e1a18', roupa: 'jaqueta', corRoupa: '#6a6a5a', oculos: true, humor: 'neutra' }],
  ['MAO', { seed: 500, pele: '#e8b48e', cabelo: 'paraTras', corCabelo: '#1e1a18', roupa: 'maoTerno', corRoupa: '#8a8f86', pinta: true, humor: 'neutra', largo: 1.1, alto: 1.06 }],
];
export const BRACO_SOLTO = [0.12, 0.05, 0.12, 0.05];

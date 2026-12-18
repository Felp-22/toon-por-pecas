/* Elenco fixo do filme do Hitler: o mesmo desenho em todos os planos.
   Regra do tema: nenhum símbolo nazista, nenhuma braçadeira, nenhum uniforme da SS. O Hitler é caricatura nossa
   (risca de lado, mecha na testa, bigode curto) de terno civil escuro. Agentes e policiais de casaco comum. */
import { desenharPessoa } from './recortes.js';

/* a família (você, esposa, filho, filha, seu pai): aparece em casa, na escada e na rua */
export const VOCE = { seed: 7, pele: '#eebd96', cabelo: 'curto', corCabelo: '#6a4a2a', roupa: 'colete', corRoupa: '#4a5568', iris: '#6b4a2b', humor: 'neutra' };
export const ESPOSA = { seed: 21, pele: '#f0c4a0', cabelo: 'longo', corCabelo: '#8a5a2a', roupa: 'vestido', corRoupa: '#2f5a7a', humor: 'neutra', iris: '#4a6a8a' };
export const FILHO = { seed: 33, pele: '#f3cfae', cabelo: 'curto', corCabelo: '#c9a24a', roupa: 'listras', humor: 'alegre', iris: '#4a6a8a', largo: 0.94 };
export const FILHA = { seed: 34, pele: '#f3cfae', cabelo: 'longo', corCabelo: '#c9a24a', roupa: 'vestido', corRoupa: '#a8323a', humor: 'neutra', iris: '#4a6a8a' };
export const AVO = { seed: 45, pele: '#e9b892', cabelo: 'curto', corCabelo: '#d8d4cc', roupa: 'sueter', corRoupa: '#5a4a3a', velho: true, bigode: 'grosso', corBigode: '#d8d4cc', corSobrancelha: '#bdb8ae', oculos: true, humor: 'preocupada', iris: '#5a7a3a' };

/* Hitler: desenho base + bigode curto e mecha caída na testa, desenhados por cima */
const HITLER_BASE = { seed: 500, pele: '#ecb995', cabelo: 'repartido', corCabelo: '#2a211c', roupa: 'terno', corRoupa: '#33363e', humor: 'brava', iris: '#3a4a6a', corSobrancelha: '#2a211c' };
export function desenharHitler(c, a = {}, o = {}) {
  desenharPessoa(c, { ...HITLER_BASE, ...o }, a);
  if (o.costas) return;
  const x = 250, y = 175;
  /* mecha: da risca (direita) caindo em diagonal sobre a testa até acima da sobrancelha esquerda */
  c.fillStyle = HITLER_BASE.corCabelo; c.beginPath(); c.moveTo(x + 46, y - 104); c.quadraticCurveTo(x - 30, y - 96, x - 82, y - 52);
  c.quadraticCurveTo(x - 70, y - 78, x - 10, y - 100); c.closePath(); c.fill();
  c.lineWidth = 3; c.strokeStyle = '#1a1410'; c.stroke();
  /* bigode curto e quadrado logo abaixo do nariz */
  c.fillStyle = '#231a16'; c.beginPath(); c.roundRect(x - 19, y + 44, 38, 17, 3); c.fill(); c.lineWidth = 2; c.stroke();
}
export const HITLER = { desenho: (c, a) => desenharHitler(c, a) };

/* poupança: o caixa da agência */
export const CAIXA = { seed: 61, pele: '#eab48a', cabelo: 'repartido', corCabelo: '#8c8478', roupa: 'terno', corRoupa: '#3a3e4a', oculos: true, velho: true, humor: 'neutra', iris: '#4a3a2a' };
/* família judia do térreo (vista de costas, saindo com malas): pai, mãe, menina */
export const TERREO = [
  { seed: 71, pele: '#e8b48e', cabelo: 'bone', corBone: '#2a2b30', corCabelo: '#3d2b1f', roupa: 'casaco', corRoupa: '#3a3a44', humor: 'preocupada' },
  { seed: 72, pele: '#f0c4a0', cabelo: 'lenco', corLenco: '#4a4f6a', corCabelo: '#3d2b1f', roupa: 'vestido', corRoupa: '#3e3a44', humor: 'preocupada' },
  { seed: 73, pele: '#f3cfae', cabelo: 'longo', corCabelo: '#3d2b1f', roupa: 'vestido', corRoupa: '#6a3a4a', humor: 'preocupada' },
];
/* policial comum na porta do prédio: casaco verde-escuro, quepe sem insígnia */
export const POLICIAL = { seed: 75, pele: '#e0a47c', cabelo: 'quepe', corQuepe: '#2f3a2c', corFaixa: '#23281f', corCabelo: '#2a1d16', roupa: 'casaco', corRoupa: '#2c3328', humor: 'brava', iris: '#2a2a2a', bigode: 'fino', corBigode: '#2a1d16' };
/* estudantes de Munique (dois irmãos; nomes não aparecem) e os dois homens que os levam */
export const IRMAO = { seed: 81, pele: '#efc29b', cabelo: 'repartido', corCabelo: '#5a3a22', roupa: 'terno', corRoupa: '#4a4a52', humor: 'neutra', iris: '#4a6a8a' };
export const IRMA = { seed: 82, pele: '#f3cfae', cabelo: 'longo', corCabelo: '#3a2418', roupa: 'vestido', corRoupa: '#2a3a5a', humor: 'neutra', iris: '#6b4a2b' };
export const AGENTES = [
  { seed: 301, pele: '#e0a47c', cabelo: 'repartido', corCabelo: '#2a1d16', roupa: 'casaco', corRoupa: '#24262e', bigode: 'grosso', corBigode: '#2a1d16', humor: 'brava', iris: '#2a2a2a', largo: 1.06 },
  { seed: 302, pele: '#efc29b', cabelo: 'curto', corCabelo: '#6e4a2a', roupa: 'casaco', corRoupa: '#2e2a26', humor: 'brava', iris: '#4a6a8a', alto: 1.04 },
];
/* 1944: menino de 16 anos da rua e o homem que distribui fuzis (roupa civil) */
export const MENINO16 = { seed: 91, pele: '#f1c7a0', cabelo: 'bone', corBone: '#3a3c40', corCabelo: '#8a5a2a', roupa: 'jaqueta', corRoupa: '#4a4a3a', humor: 'preocupada', iris: '#4a6a8a', largo: 0.92 };
export const DISTRIBUIDOR = { seed: 95, pele: '#d99d74', cabelo: 'bone', corBone: '#26272b', corCabelo: '#3d2b1f', roupa: 'casaco', corRoupa: '#3a3428', humor: 'brava', iris: '#3a2a1a', bigode: 'grosso', corBigode: '#2e2119' };

export const BRACO_SOLTO = [0.12, 0.05, 0.12, 0.05];

/* cápsulas: ditadores em caricatura nossa (mesma galeria do Stálin); o Hitler entra no lugar do Stálin */
export const DITADORES = [
  /* v6: a roleta é só de ditadores do século 20 (saíram Ivã e Calígula) */
  ['MUSSOLINI', { seed: 501, pele: '#e8b48e', cabelo: 'careca', roupa: 'terno', humor: 'brava', largo: 1.06 }],
  ['SADDAM', { seed: 502, pele: '#c98e66', cabelo: 'repartido', corCabelo: '#1e1a18', roupa: 'farda', corRoupa: '#4e5636', bigode: 'grosso', corBigode: '#1e1a18', humor: 'neutra' }],
  ['BOKASSA', { seed: 503, pele: '#7a4a30', cabelo: 'coroa', corCabelo: '#1e1a18', roupa: 'colete', humor: 'alegre' }],
  ['FRANCO', { seed: 504, pele: '#e8b48e', cabelo: 'repartido', corCabelo: '#2e2119', roupa: 'farda', corRoupa: '#8a8460', bigode: 'fino', humor: 'neutra' }],
  ['GADDAFI', { seed: 505, pele: '#c98e66', cabelo: 'cachos', corCabelo: '#1e1a18', roupa: 'vestido', corRoupa: '#c9b48a', humor: 'brava' }],
  ['IDI AMIN', { seed: 506, pele: '#6a3e28', cabelo: 'quepe', corQuepe: '#4a5232', corFaixa: '#b38a2a', roupa: 'farda', corRoupa: '#4e5636', humor: 'alegre', largo: 1.12 }],
  ['MOBUTU', { seed: 507, pele: '#6a3e28', cabelo: 'gorro', corCabelo: '#c9a24a', roupa: 'terno', oculos: true, humor: 'neutra' }],
  ['PINOCHET', { seed: 508, pele: '#eab48a', cabelo: 'quepe', corQuepe: '#5a5e66', corFaixa: '#c9a23a', roupa: 'farda', corRoupa: '#5a5e66', bigode: 'fino', corBigode: '#d8d4cc', humor: 'brava' }],
  ['CEAUȘESCU', { seed: 509, pele: '#eab48a', cabelo: 'repartido', corCabelo: '#8c8478', roupa: 'terno', humor: 'neutra' }],
  ['PAPA DOC', { seed: 510, pele: '#5a3a26', cabelo: 'curto', corCabelo: '#2a2420', roupa: 'terno', oculos: true, humor: 'neutra' }],
  ['POL POT', { seed: 511, pele: '#d9a37a', cabelo: 'curto', corCabelo: '#1e1a18', roupa: 'jaqueta', corRoupa: '#202228', humor: 'alegre' }],
  ['HITLER', HITLER],
  ['KIM JONG-IL', { seed: 512, pele: '#e8b892', cabelo: 'cachos', corCabelo: '#1e1a18', roupa: 'jaqueta', corRoupa: '#6a6a5a', oculos: true, humor: 'neutra' }],
];

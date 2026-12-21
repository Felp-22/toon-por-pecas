'use strict';
// Elenco do vídeo #23 Pinochet (Chile); base herdada do #18 — Ferdinand e Imelda Marcos (Filipinas, 1965–1986). Base: elenco do Bokassa v6 (mantido porque ajudantes.js usa BOK_IMP).
const TARJA_NOME = 'STÁLIN • URSS';
const PRETO = '#3A3E48', PRETO_C = '#2C2F38';
const PELE_A = ['#5A3A28', '#6B4430', '#4A2E20', '#7A4E36'];
const PELE_T = PELE_A, PELE_U = PELE_A, PELE_R = PELE_A[1], PELE_R2 = PELE_A[2], PELE_K = PELE_A[1];
const OLIVA = '#5E6A3A';
// Bokassa: cabeça raspada, rosto largo, papada, bigode fino; farda verde coberta de medalhas, dragonas, quepe de marechal
const BOK_BASE = { cabelo: 'careca', corCabelo: '#1A1210', pele: '#4E3222', corSobr: '#140E0B', sobrGrossa: true, cabecaX: 1.16, cabecaY: 1.0, papada: true, largo: 1.16, bigode: true, corBigode: '#1A1210', expr: 'sorriso' };
const BOKASSA = { ...BOK_BASE, chapeu: 'quepeMarechal', corChapeu: OLIVA, roupa: { tipo: 'farda', cor: OLIVA, calca: '#4E5830', bolsos: 2, medalhasMuitas: true, dragonas: true } };
const BOK_CIVIL = { ...BOK_BASE, roupa: { tipo: 'farda', cor: OLIVA, calca: '#4E5830', bolsos: 2, dragonas: true } };
// imperador: farda branca com faixa, manto (desenhado à parte) e coroa (naCabeca)
const BOK_IMP = { ...BOK_BASE, roupa: { tipo: 'farda', cor: '#F2EEE4', calca: '#E4DED0', bolsos: 0, dragonas: true, faixa: '#D8342A', medalhasMuitas: true, medalhasN: 8 } };
// velho, de terno, no tribunal e na saída
const BOK_VELHO = { ...BOK_BASE, corSobr: '#8A8480', corBigode: '#9A948C', roupa: { tipo: 'terno', cor: '#3A3A42', calca: '#2E2E36' }, expr: 'triste' };
// o primo, David Dacko: terno claro, óculos
const DACKO = { cabelo: 'curto', corCabelo: '#1A1412', roupa: { tipo: 'terno', cor: '#C8BCA4', calca: '#A89C84' }, pele: PELE_A[1], oculos: true, cabecaX: 1.02, expr: 'assustado' };
// Giscard: alto, magro, calvo na frente
const GISCARD = { cabelo: 'tras', corCabelo: '#6A5A4A', roupa: { tipo: 'terno', cor: '#2A3048', calca: '#222838' }, pele: '#F0C9A2', cabecaX: .92, cabecaY: 1.1, expr: 'sorriso' };
// você: camisa amarela, pele escura
const VOCE = { cabelo: 'curto', corCabelo: '#120D0B', roupa: { tipo: 'jaqueta', cor: '#E8B23A', calca: '#4A4A52' }, pele: PELE_A[1] };
const ESPOSA = { cabelo: 'lenco', corCabelo: '#2E8A4A', roupa: { tipo: 'blusa', cor: '#E8B23A', calca: '#E8B23A', flores: true }, pele: PELE_A[3], expr: 'sorriso' };
// povo centro-africano
const POVO_AF = [
  { cabelo: 'curto', corCabelo: '#120D0B', roupa: { tipo: 'jaqueta', cor: '#3D7BD9', calca: '#3A3A44' }, pele: PELE_A[0] },
  { cabelo: 'lenco', corCabelo: '#D8342A', roupa: { tipo: 'blusa', cor: '#2E8A4A', calca: '#2E8A4A' }, pele: PELE_A[1] },
  { cabelo: 'curto', corCabelo: '#120D0B', roupa: { tipo: 'jaqueta', cor: '#E8B23A', calca: '#3A342E' }, pele: PELE_A[2] },
  { cabelo: 'lenco', corCabelo: '#3D7BD9', roupa: { tipo: 'blusa', cor: '#C8285A', calca: '#C8285A' }, pele: PELE_A[3] },
  { cabelo: 'crespo', corCabelo: '#120D0B', roupa: { tipo: 'jaqueta', cor: '#F4F2EC', calca: '#3A342E' }, pele: PELE_A[1] },
];
// estudantes de uniforme (camisa caqui)
const ESTUDANTES = [
  { cabelo: 'curto', corCabelo: '#120D0B', roupa: { tipo: 'jaqueta', cor: '#C8B080', calca: '#6A5A3A' }, pele: PELE_A[0], expr: 'bravo' },
  { cabelo: 'crespo', corCabelo: '#120D0B', roupa: { tipo: 'blusa', cor: '#C8B080', calca: '#6A5A3A' }, pele: PELE_A[3], expr: 'grito' },
  { cabelo: 'curto', corCabelo: '#120D0B', roupa: { tipo: 'jaqueta', cor: '#C8B080', calca: '#6A5A3A' }, pele: PELE_A[2], expr: 'bravo' },
  { cabelo: 'mulher', corCabelo: '#120D0B', roupa: { tipo: 'blusa', cor: '#C8B080', calca: '#6A5A3A' }, pele: PELE_A[1], expr: 'grito' },
];
const SOLDADO_FR = { cabelo: 'curto', corCabelo: '#4A3A2A', chapeu: 'boina', corChapeu: '#B8202C', roupa: { tipo: 'farda', cor: '#6A7048', calca: '#5A6038' }, pele: '#E6B890', expr: 'bravo' };
const JUIZES = [
  { cabelo: 'curto', corCabelo: '#9A948C', roupa: { tipo: 'terno', cor: '#1E1E24', calca: '#1E1E24' }, pele: PELE_A[2], oculos: true, expr: 'bravo' },
  { cabelo: 'lenco', corCabelo: '#2E5A8A', roupa: { tipo: 'blusa', cor: '#1E1E24', calca: '#1E1E24' }, pele: PELE_A[3], expr: 'bravo' },
  { cabelo: 'curto', corCabelo: '#120D0B', roupa: { tipo: 'terno', cor: '#1E1E24', calca: '#1E1E24' }, pele: PELE_A[0], expr: 'neutro' },
];
// os outros ditadores (só na roleta)
const AMIN = { cabelo: 'curto', corCabelo: '#120D0B', chapeu: 'quepeMarechal', corChapeu: OLIVA, roupa: { tipo: 'farda', cor: OLIVA, calca: '#4E5830', bolsos: 2, medalhasMuitas: true, dragonas: true }, pele: '#4A3020', corSobr: '#120D0B', cabecaX: 1.2, cabecaY: 1.03, papada: true, largo: 1.22 };
const CEAU = { cabelo: 'ceausescu', corCabelo: '#B9B4AD', corSobr: '#4A3E36', roupa: { tipo: 'terno', cor: '#2F3542', calca: '#262A34' }, pele: '#EDC29E', cabecaX: .95, cabecaY: 1.08 };
const STALIN = { cabelo: 'tras', corCabelo: '#4E423B', bigode: 'stalin', corBigode: '#3A302A', sobrGrossa: true, corSobr: '#3A302A', roupa: { tipo: 'tunica', cor: '#BDB7A4', calca: '#A39D8A', bolsos: 4, estrela: true, dragonas: true }, pele: '#F0C9A2', cabecaX: 1.05, cachimbo: true };
const KIM = { cabelo: 'kim', corCabelo: '#17131A', roupa: { tipo: 'tunica', cor: '#26262B', calca: '#1E1E22', bolsos: 2 }, pele: '#F3D0AE', cabecaX: 1.15, papada: true };
const NIYAZOV = { cabelo: 'niyazov', corCabelo: '#15110F', roupa: { tipo: 'terno', cor: '#22304A', calca: '#1B2638' }, pele: '#E6B890', corSobr: '#1A1412', sobrGrossa: true, cabecaX: 1.2, cabecaY: 1.02, papada: true, largo: 1.12 };
// ===== #18 Marcos =====
const PELE_PH = ['#C98F60', '#B98052', '#D9A270', '#A8714A'];
// Ferdinand Marcos: cabelo preto penteado para trás com risca, rosto largo; barong (camisa bordada) ou terno escuro
const MARCOS = { cabelo: 'marcos', corCabelo: '#141012', pele: '#D3A077', corSobr: '#141012', sobrGrossa: true, cabecaX: 1.06, cabecaY: 1.02, largo: 1.04, roupa: { tipo: 'barong', cor: '#F3EAD0', calca: '#26262C' }, expr: 'sorriso' };
const MARCOS_TERNO = { ...MARCOS, roupa: { tipo: 'terno', cor: '#2A2C36', calca: '#22242C', gravata: '#8A1E24' } };
const MARCOS_VELHO = { ...MARCOS, papada: true, cabecaX: 1.14, corCabelo: '#2A2422', expr: 'assustado' };
// Imelda: bufante alto, vestido terno com mangas borboleta, saia longa até o chão (cobre as pernas)
const IMELDA = { cabelo: 'imelda', corCabelo: '#17110E', pele: '#E2B48A', corSobr: '#17110E', roupa: { tipo: 'blusa', cor: '#F6EEE2', saia: '#F6EEE2', saiaLonga: true, borboleta: true, sapato: '#C8282A' }, expr: 'sorriso', pinta: true };
const IMELDA_VELHA = { ...IMELDA, corCabelo: '#2A2220', roupa: { ...IMELDA.roupa, cor: '#E8B8C8', saia: '#E8B8C8' } };
// Ninoy Aquino: óculos, terno claro
const NINOY = { cabelo: 'curto', corCabelo: '#1A1412', oculos: true, pele: '#D7A57C', cabecaX: 1.04, roupa: { tipo: 'terno', cor: '#F2F0EA', calca: '#E2E0D8', camisa: '#FFFFFF', gravata: '#B8B2A4' }, expr: 'sorriso' };
// você: camisa amarela (a mesma da série), pele morena filipina
const VOCE_PH = { cabelo: 'curto', corCabelo: '#120D0B', roupa: { tipo: 'jaqueta', cor: '#E8B23A', calca: '#4A4A52' }, pele: PELE_PH[0] };
const POVO_PH = [
  { cabelo: 'curto', corCabelo: '#120D0B', roupa: { tipo: 'jaqueta', cor: '#3D7BD9', calca: '#3A3A44' }, pele: PELE_PH[1] },
  { cabelo: 'mulher', corCabelo: '#17110E', roupa: { tipo: 'blusa', cor: '#C8285A', calca: '#3A3A44' }, pele: PELE_PH[2] },
  { cabelo: 'curto', corCabelo: '#120D0B', roupa: { tipo: 'jaqueta', cor: '#2E8A4A', calca: '#3A342E' }, pele: PELE_PH[3] },
  { cabelo: 'longo', corCabelo: '#17110E', roupa: { tipo: 'blusa', cor: '#F4F2EC', calca: '#2C3E66' }, pele: PELE_PH[0] },
  { cabelo: 'baguncado', corCabelo: '#120D0B', roupa: { tipo: 'jaqueta', cor: '#D8342A', calca: '#3A342E' }, pele: PELE_PH[1] },
];
// EDSA: camisetas amarelas (a cor do Ninoy), freira, soldado que não atira
const AMARELO_EDSA = '#F2C230';
const POVO_EDSA = POVO_PH.map((p, i) => ({ ...p, roupa: { ...p.roupa, cor: i % 2 ? AMARELO_EDSA : p.roupa.cor } }));
const FREIRA = { cabelo: 'lenco', corCabelo: '#22222A', roupa: { tipo: 'blusa', cor: '#22222A', calca: '#22222A', colarinho: true, cruz: true }, pele: PELE_PH[2], expr: 'sorriso' };
const SOLDADO_PH = { cabelo: 'curto', corCabelo: '#120D0B', chapeu: 'capacete', corChapeu: '#4E5A34', roupa: { tipo: 'farda', cor: '#5A6A3A', calca: '#4E5A34', bolsos: 2 }, pele: PELE_PH[1], expr: 'neutro' };
const CRIANCA_PH = [{ cabelo: 'curto', corCabelo: '#120D0B', roupa: { tipo: 'jaqueta', cor: '#B8A890', calca: '#6A5A4A' }, pele: PELE_PH[3], expr: 'triste', semPiscar: false }, { cabelo: 'mulher', corCabelo: '#17110E', roupa: { tipo: 'blusa', cor: '#C8A0A0', calca: '#6A5A4A' }, pele: PELE_PH[1], expr: 'triste' }];
// ===== #23 Pinochet =====
const PELE_CL = ['#E6B890', '#D9A77C', '#C99468', '#F0C9A2'];
const CINZA_EX = '#7E8279'; // farda cinza do Exército chileno
// Pinochet em 1973: farda cinza, quepe, óculos escuros, bigode, cabelo grisalho curto
const PINO_BASE = { cabelo: 'curto', corCabelo: '#8A847C', pele: '#EBC09A', corSobr: '#5A544C', sobrGrossa: true, bigode: true, corBigode: '#6A645C', cabecaX: 1.04, papada: true, largo: 1.06, expr: 'bravo' };
const PINOCHET = { ...PINO_BASE, oculosEscuros: true, chapeu: 'quepe', corChapeu: CINZA_EX, roupa: { tipo: 'farda', cor: CINZA_EX, calca: '#6A6E66', bolsos: 2, dragonas: true, medalhas: true } };
const PINO_TV = { ...PINO_BASE, roupa: { tipo: 'terno', cor: '#2E3038', calca: '#26282E', gravata: '#2A3A6A' }, expr: 'sorriso' };
const PINO_VELHO = { ...PINO_BASE, corCabelo: '#E4E0D8', corBigode: '#DAD6CE', corSobr: '#C8C4BC', chapeu: 'quepe', corChapeu: CINZA_EX, roupa: PINOCHET.roupa };
// Salvador Allende: óculos de aro grosso, bigode, cabelo penteado para trás, terno
const ALLENDE = { cabelo: 'tras', corCabelo: '#4A4440', oculos: true, bigode: true, corBigode: '#3A3430', pele: '#EBC09A', cabecaX: 1.04, roupa: { tipo: 'terno', cor: '#5A5650', calca: '#4A4640', gravata: '#2A2A30' }, expr: 'neutro' };
// Víctor Jara: cabelo cheio e crespo, camisa escura
const JARA = { cabelo: 'crespo', corCabelo: '#2A1E18', pele: '#D9A77C', roupa: { tipo: 'blusa', cor: '#3A3E4A', calca: '#2E3446' }, expr: 'sorriso' };
// você: a camisa amarela da série, torcedor chileno
const VOCE_CL = { cabelo: 'curto', corCabelo: '#2A1E18', roupa: { tipo: 'jaqueta', cor: '#E8B23A', calca: '#4A4A52' }, pele: PELE_CL[1] };
const SOLDADO_CL = { cabelo: 'curto', corCabelo: '#2A1E18', chapeu: 'capacete', corChapeu: '#5A5E4A', roupa: { tipo: 'farda', cor: '#6A6E58', calca: '#5A5E4A', bolsos: 2 }, pele: PELE_CL[2], expr: 'bravo' };
// junta: Marinha (branco), Força Aérea (azul), Carabineros (verde)
const JUNTA = [
  { cabelo: 'tras', corCabelo: '#9A948C', chapeu: 'quepe', corChapeu: '#F2F0EA', roupa: { tipo: 'farda', cor: '#F2F0EA', calca: '#E2E0D8', dragonas: true }, pele: PELE_CL[3], bigode: false, expr: 'bravo' },
  { cabelo: 'curto', corCabelo: '#4A4440', chapeu: 'quepe', corChapeu: '#4A5A7A', roupa: { tipo: 'farda', cor: '#4A5A7A', calca: '#3E4C68', dragonas: true }, pele: PELE_CL[0], oculos: true, expr: 'bravo' },
  { cabelo: 'curto', corCabelo: '#6A645C', chapeu: 'quepe', corChapeu: '#4E6A44', roupa: { tipo: 'farda', cor: '#4E6A44', calca: '#42583A', dragonas: true }, pele: PELE_CL[1], bigode: true, corBigode: '#5A544C', expr: 'bravo' },
];
const JOGADOR_CL = { cabelo: 'curto', corCabelo: '#2A1E18', roupa: { tipo: 'blusa', cor: '#D52B1E', calca: '#1E3A8A', sapato: '#F4F4F0' }, pele: PELE_CL[1], expr: 'neutro' };
const POVO_CL = [
  { cabelo: 'curto', corCabelo: '#2A1E18', roupa: { tipo: 'jaqueta', cor: '#3D7BD9', calca: '#3A3A44' }, pele: PELE_CL[0] },
  { cabelo: 'mulher', corCabelo: '#3A2A1E', roupa: { tipo: 'blusa', cor: '#C8285A', calca: '#3A3A44' }, pele: PELE_CL[3] },
  { cabelo: 'curto', corCabelo: '#4A3A2A', roupa: { tipo: 'jaqueta', cor: '#2E8A4A', calca: '#3A342E' }, pele: PELE_CL[2] },
  { cabelo: 'longo', corCabelo: '#2A1E18', roupa: { tipo: 'blusa', cor: '#F4F2EC', calca: '#2C3E66' }, pele: PELE_CL[1] },
  { cabelo: 'baguncado', corCabelo: '#2A1E18', roupa: { tipo: 'jaqueta', cor: '#D8342A', calca: '#3A342E' }, pele: PELE_CL[0] },
];
const POVO_CINZA = POVO_CL.map(p => ({ ...p, roupa: { ...p.roupa, cor: '#8A8C90', calca: '#6A6C70' }, expr: 'triste' }));
// ===== Stálin 2D (URSS, 1937): povo de apartamento comunal e fábrica, cores apagadas =====
const PELE_SU = ['#F2CDA8', '#EBC39A', '#F5D6B8', '#E2B48C'];
const VOCE_SU = { cabelo: 'curto', corCabelo: '#3A2A20', roupa: { tipo: 'jaqueta', cor: '#C8902E', calca: '#3E3E46' }, pele: PELE_SU[0] };
const VIZINHO_SU = { cabelo: 'curto', corCabelo: '#6A5A4A', bigode: true, corBigode: '#5A4A3A', roupa: { tipo: 'jaqueta', cor: '#4E6E8E', calca: '#3A3A42' }, pele: PELE_SU[3], cabecaX: 1.05 };
const VIZINHA_SU = { cabelo: 'lenco', corCabelo: '#B8322A', roupa: { tipo: 'blusa', cor: '#7A5A8A', calca: '#4A3A4A' }, pele: PELE_SU[2] };
const DIRETOR_SU = { cabelo: 'careca', corCabelo: '#8A8078', oculos: true, bigode: true, corBigode: '#8A8078', roupa: { tipo: 'terno', cor: '#4A4A54', calca: '#3A3A44', gravata: '#8A2A22' }, pele: PELE_SU[1], papada: true, largo: 1.12 };
const ORADOR_SU = { cabelo: 'tras', corCabelo: '#3A2E26', roupa: { tipo: 'tunica', cor: '#6A6A5A', calca: '#4A4A40', bolsos: 2 }, pele: PELE_SU[1], bigode: true, corBigode: '#3A2E26' };
const AGENTE_SU = { cabelo: 'curto', corCabelo: '#2A2018', chapeu: 'quepe', corChapeu: '#2E4A8A', roupa: { tipo: 'farda', cor: '#4A4E3A', calca: '#2E3240', bolsos: 2, cinto: true }, pele: PELE_SU[3], expr: 'bravo', semPiscar: true };
const POVO_SU = [
  { cabelo: 'curto', corCabelo: '#3A2A20', chapeu: 'boneOperario', corChapeu: '#4A4A50', roupa: { tipo: 'jaqueta', cor: '#5A6A7A', calca: '#3A3A42' }, pele: PELE_SU[0] },
  { cabelo: 'lenco', corCabelo: '#B8322A', roupa: { tipo: 'blusa', cor: '#8A6A4A', calca: '#4A3A30' }, pele: PELE_SU[2] },
  { cabelo: 'curto', corCabelo: '#5A4A3A', bigode: true, corBigode: '#4A3A2A', roupa: { tipo: 'jaqueta', cor: '#6A5A44', calca: '#3A342E' }, pele: PELE_SU[3] },
  { cabelo: 'mulher', corCabelo: '#4A3A2A', roupa: { tipo: 'blusa', cor: '#4E6A5A', calca: '#3A3A44' }, pele: PELE_SU[1] },
  { cabelo: 'curto', corCabelo: '#2A2018', chapeu: 'ushanka', corChapeu: '#5A4A3A', roupa: { tipo: 'jaqueta', cor: '#7A4A3A', calca: '#3A3A42' }, pele: PELE_SU[0] },
  { cabelo: 'tras', corCabelo: '#8A8078', roupa: { tipo: 'terno', cor: '#4A4A54', calca: '#3A3A44' }, pele: PELE_SU[2] },
];
const POVO = POVO_SU;
// roleta do gancho: só ditadores do século XX; Stálin é a carta 0 (a que trava na frente)
const DITADORES = [
  { nome: 'STÁLIN', p: { ...STALIN, expr: 'bravo', semFumaca: true } },
  { nome: 'PINOCHET', p: { ...PINOCHET, expr: 'mal' } },
  { nome: 'IDI AMIN', p: { ...AMIN, expr: 'mal' } },
  { nome: 'CEAUȘESCU', p: { ...CEAU, expr: 'mal' } },
  { nome: 'MARCOS', p: { ...MARCOS_TERNO, expr: 'mal' } },
  { nome: 'BOKASSA', p: { ...BOKASSA, expr: 'sorriso' } },
];

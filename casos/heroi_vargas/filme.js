/* O filme inteiro do Vargas: 26 planos em ordem (cápsulas, sala, rua, DIP). */
import { iniciar } from './luz.js';
import { capsulasPlanos } from './cena_capsulas.js';
import { salaPlanos } from './cena_sala.js';
import { ruaPlanos } from './cena_rua.js';
import { dipPlanos } from './cena_dip.js';
import { TOTAL } from './narracao.js';

export const PLANOS = [...capsulasPlanos, ...salaPlanos, ...ruaPlanos, ...dipPlanos].sort((a, b) => a.ini - b.ini);
for (let i = 1; i < PLANOS.length; i++) if (Math.abs(PLANOS[i].ini - PLANOS[i - 1].fim) > 1e-6) console.warn('buraco entre planos', PLANOS[i - 1].nome, PLANOS[i].nome);
if (PLANOS[PLANOS.length - 1].fim < TOTAL) console.warn('último plano acaba antes da voz');
window.PLANOS = PLANOS.map(p => ({ nome: p.nome, ini: p.ini, fim: p.fim }));
iniciar(PLANOS);

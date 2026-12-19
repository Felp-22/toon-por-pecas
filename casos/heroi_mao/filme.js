/* O filme inteiro do Mao: 32 planos em ordem (cápsulas, vila, embaixada, arrozal, casa). */
import { iniciar } from './luz.js';
import { capsulasPlanos } from './cena_capsulas.js';
import { vilaPlanos } from './cena_vila.js';
import { embaixadaPlanos } from './cena_embaixada.js';
import { campoPlanos } from './cena_campo.js';
import { casaPlanos } from './cena_casa.js';
import { TOTAL } from './narracao.js';

export const PLANOS = [...capsulasPlanos, ...vilaPlanos, ...embaixadaPlanos, ...campoPlanos, ...casaPlanos].sort((a, b) => a.ini - b.ini);
for (let i = 1; i < PLANOS.length; i++) if (Math.abs(PLANOS[i].ini - PLANOS[i - 1].fim) > 1e-6) console.warn('buraco entre planos', PLANOS[i - 1].nome, PLANOS[i].nome);
if (PLANOS[PLANOS.length - 1].fim < TOTAL) console.warn('último plano acaba antes da voz');
window.PLANOS = PLANOS.map(p => ({ nome: p.nome, ini: p.ini, fim: p.fim }));
iniciar(PLANOS);

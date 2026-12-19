/* O filme inteiro do heroi_saddam: 30 planos em ordem, tempos tirados da narração (narracao.js). */
import { iniciar } from './luz.js';
import { capsulasPlanos } from './cena_capsulas.js';
import { canteiroPlanos } from './cena_canteiro.js';
import { antigaPlanos } from './cena_antiga.js';
import { museuPlanos } from './cena_museu.js';

export const PLANOS = [...capsulasPlanos, ...canteiroPlanos, ...antigaPlanos, ...museuPlanos].sort((a, b) => a.ini - b.ini);
for (let i = 1; i < PLANOS.length; i++) if (Math.abs(PLANOS[i].ini - PLANOS[i - 1].fim) > 0.001) console.warn('buraco entre planos', i, PLANOS[i - 1].fim, PLANOS[i].ini);
window.PLANOS_INFO = PLANOS.map((p, i) => [i + 1, p.ini, p.fim]);
iniciar(PLANOS);

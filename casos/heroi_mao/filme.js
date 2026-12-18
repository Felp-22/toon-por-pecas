/* O filme inteiro do Mao: 32 planos em ordem (cápsulas, vila, embaixada, arrozal, casa).
   v6: o gancho novo é 1,701 s mais longo. Os planos S3 em diante continuam escritos nos tempos da v1 e são
   empurrados aqui por DESL; dentro deles o relógio é devolvido aos tempos da v1, então cada ação fica casada
   com a mesma palavra. */
import { iniciar } from './luz.js';
import { capsulasPlanos } from './cena_capsulas.js';
import { vilaPlanos } from './cena_vila.js';
import { embaixadaPlanos } from './cena_embaixada.js';
import { campoPlanos } from './cena_campo.js';
import { casaPlanos } from './cena_casa.js';
import { TOTAL } from './narracao.js';

export const DESL = 1.701;
const empurrar = (p) => ({ ...p, ini: p.ini + DESL, fim: p.fim + DESL,
  depois: p.depois && ((ctx, tl, t) => p.depois(ctx, tl, t - DESL)),
  async montar(ctx) { const m = await p.montar(ctx); return { ...m, mover: (c, tl, t) => m.mover(c, tl, t - DESL) }; } });

export const PLANOS = [...capsulasPlanos, ...[...vilaPlanos, ...embaixadaPlanos, ...campoPlanos, ...casaPlanos].map(empurrar)].sort((a, b) => a.ini - b.ini);
for (let i = 1; i < PLANOS.length; i++) if (Math.abs(PLANOS[i].ini - PLANOS[i - 1].fim) > 1e-6) console.warn('buraco entre planos', PLANOS[i - 1].nome, PLANOS[i].nome);
if (PLANOS[PLANOS.length - 1].fim < TOTAL - 0.01) console.warn('último plano acaba antes da voz');
window.PLANOS = PLANOS.map(p => ({ nome: p.nome, ini: p.ini, fim: p.fim }));
iniciar(PLANOS);

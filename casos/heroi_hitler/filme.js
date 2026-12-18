/* Filme inteiro do Hitler (herói): junta os planos de cada cenário, em ordem de tempo. */
import { iniciar } from './luz.js';
const MODULOS = ['cena_capsulas.js', 'cena_fabrica.js', 'cena_casa.js', 'cena_poupanca.js', 'cena_cidade.js', 'cena_escada.js', 'cena_memoria.js', 'cena_universidade.js', 'cena_retrato.js'];
const PLANOS = [];
for (const m of MODULOS) {
  try { const x = await import('./' + m); PLANOS.push(...(x.planos || x.capsulasPlanos || [])); }
  catch (e) { console.error('falhou ' + m + ': ' + e.message); if (!String(e.message).includes('Failed to fetch')) throw e; }
}
PLANOS.sort((a, b) => a.ini - b.ini);
window.PLANOS = PLANOS.map(p => p.n);
await iniciar(PLANOS);

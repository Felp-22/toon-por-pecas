/* O filme inteiro do heroi_saddam v6: 30 planos em ordem, tempos tirados da narração (narracao.js).
   v6: o gancho novo (fala 1 + "Saddam.") ocupa 0–6,35 s; os planos do canteiro em diante continuam escritos nos
   tempos antigos e entram empurrados D = 1,65 s (cada um recebe o tempo antigo, t - D). */
import { iniciar } from './luz.js';
import { capsulasPlanos } from './cena_capsulas.js';
import { canteiroPlanos } from './cena_canteiro.js';
import { antigaPlanos } from './cena_antiga.js';
import { museuPlanos } from './cena_museu.js';

const D = 1.65;
function empurrar(p) {
  return { ...p, ini: p.ini + D, fim: p.fim + D,
    depois: p.depois ? (ctx, tl, t) => p.depois(ctx, tl, t - D) : undefined,
    exposicaoEm: p.exposicaoEm ? (t) => p.exposicaoEm(t - D) : undefined,
    async montar(c) {
      const m = await p.montar(c);
      return { ...m, mover: (cam, tl, t) => m.mover(cam, tl, t - D), exposicaoEm: m.exposicaoEm ? (t) => m.exposicaoEm(t - D) : undefined };
    } };
}

export const PLANOS = [...capsulasPlanos, ...[...canteiroPlanos, ...antigaPlanos, ...museuPlanos].map(empurrar)].sort((a, b) => a.ini - b.ini);
for (let i = 1; i < PLANOS.length; i++) if (Math.abs(PLANOS[i].ini - PLANOS[i - 1].fim) > 0.001) console.warn('buraco entre planos', i, PLANOS[i - 1].fim, PLANOS[i].ini);
window.PLANOS_INFO = PLANOS.map((p, i) => [i + 1, p.ini, p.fim]);
iniciar(PLANOS);
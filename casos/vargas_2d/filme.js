/* Vargas 2D: liga os planos ao motor 2D (window.frame / window.READY para o render). */
import { iniciar } from './m2d.js';
import { PLANOS, FIM_VOZ, CTA_INI, TOTAL } from './planos.js';
import { CTA_PALAVRAS } from './cta_palavras.js';
iniciar(PLANOS, { fimVoz: FIM_VOZ, ctaIni: CTA_INI, total: TOTAL, extra: CTA_PALAVRAS });

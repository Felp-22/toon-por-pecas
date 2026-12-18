/* Filme: cada take na sua faixa de tempo. Prévia: node nucleo/quadro.mjs pagina=casos/ditador-palmas/filme.html t=... */
import { iniciarFilme } from './montagem.js';
import { t01, t03 } from './takes/t01_t03.js';
import { t04, t05, t06, t07, t08 } from './takes/t04_t08.js';
iniciarFilme([t01, t03, t04, t05, t06, t07, t08]);

/* Quadros de teste: node nucleo/quadro.mjs pagina=casos/x/takes/t01.html w=540 h=960 t=0,1.2,2.5 saida=teste */
import fs from 'fs'; import { abrir, args } from './navegador.mjs';
const a = args(); const { b, quadro } = await abrir(a.pagina, a.w || 540, a.h || 960);
for (const t of (a.t || '0').split(',').map(Number)) fs.writeFileSync(`${a.saida || 'quadro'}_${t.toFixed(2)}.jpg`, await quadro(t));
await b.close();

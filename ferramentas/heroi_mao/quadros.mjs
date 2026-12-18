/* Quadros soltos para conferir: node ferramentas/heroi_mao/quadros.mjs pagina=casos/heroi_mao/filme.html w=540 h=960 tempos=1,2.5 saida=dir */
import fs from 'fs'; import path from 'path'; import { abrir, args } from '../../nucleo/navegador.mjs';
const a = args(); const W = +(a.w || 540), H = +(a.h || 960); fs.mkdirSync(a.saida, { recursive: true });
const { b, quadro } = await abrir(a.pagina, W, H);
for (const t of a.tempos.split(',').map(Number)) { const buf = await quadro(t); fs.writeFileSync(path.join(a.saida, `q_${t.toFixed(2).padStart(6, '0')}.jpg`), buf); console.log('ok', t); }
await b.close();

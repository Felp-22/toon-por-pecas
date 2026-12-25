/* node casos/duda-foto/foto.mjs saida=foto.png n=64 */
import fs from 'fs'; import { abrir, args } from '../steph-01/abrir.mjs';
const a = args(); const { b, quadro } = await abrir('casos/duda-foto/foto.html', 1080, 1080, `&n=${a.n || 24}`); try { fs.writeFileSync(a.saida, await quadro(0)); } finally { await b.close(); } console.log('ok');

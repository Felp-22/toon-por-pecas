import {existsSync as pausaExiste, readFileSync as pausaLe} from 'node:fs'; if (pausaExiste('E:/Trabalho/duda-13/PAUSADO.txt')) { console.error(pausaLe('E:/Trabalho/duda-13/PAUSADO.txt','utf8')); process.exit(3); }
/* Folha de conferência: node casos/duda-13/folha.mjs saida=... [t=1,2 | meio] [w=270] [col=8] [n=4] ; um quadro por plano */
import fs from 'fs'; import { execFileSync } from 'child_process'; import { abrir, args } from './abrir.mjs';
const a = args(), w = +(a.w || 270), h = Math.round(w * 16 / 9); const { b, p: pg, quadro } = await abrir('casos/duda-13/video.html', w, h);
const P = await pg.evaluate(() => window.PLANOS.map(p => [p.a, Math.min(p.b, window.DUR)]));
const de = +(a.de || 0), ate = +(a.ate || 99); const ts = a.t ? a.t.split(',').map(Number) : P.slice(de, ate).map(([x, y]) => x + (y - x) * +(a.f || 0.62));
const d = `${a.saida}_tmp`; fs.mkdirSync(d, { recursive: true }); let i = 0; const t0 = Date.now(); for (const t of ts) fs.writeFileSync(`${d}/${String(i++).padStart(3, '0')}.jpg`, await quadro(t)); console.log(i, 'quadros', (Date.now() - t0) / i, 'ms cada'); await b.close();
execFileSync('ffmpeg', ['-v', 'error', '-y', '-i', `${d}/%03d.jpg`, '-vf', `tile=${a.col || 8}x${Math.ceil(i / (a.col || 8))}`, '-frames:v', '1', a.saida]); fs.rmSync(d, { recursive: true }); process.exit(0);

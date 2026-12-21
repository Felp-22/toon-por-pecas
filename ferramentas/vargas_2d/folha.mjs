/* Folha de quadros: 2 quadros por plano (a 30% e 80% do plano). node ferramentas/vargas_2d/folha.mjs saida=PASTA [so=3,4] */
import fs from 'fs'; import { abrir, args } from '../../nucleo/navegador.mjs';
const a = args(); const { b, quadro } = await abrir('casos/vargas_2d/index.html', 1080, 1920);
const pg = (await b.pages()).at(-1); const PL = await pg.evaluate(() => window.PLANOS);
fs.mkdirSync(a.saida, { recursive: true }); const so = a.so ? a.so.split(',').map(Number) : null; const lista = [];
for (const [i, p] of PL.entries()) { if (so && !so.includes(i + 1)) continue; for (const k of [0.3, 0.8]) { const t = Math.round((p.ini + (Math.min(p.fim, 73.7) - p.ini) * k) * 30) / 30; const f = `${a.saida}/p${String(i + 1).padStart(2, '0')}_${t.toFixed(2)}.jpg`; fs.writeFileSync(f, await quadro(t + 0.001)); lista.push({ plano: i + 1, nome: p.nome, t, f }); } }
fs.writeFileSync(`${a.saida}/lista.json`, JSON.stringify(lista)); await b.close();

/* Abre a página e mostra o erro com a pilha completa. Uso: node depurar.mjs <pagina> (PORTA no ambiente) */
import puppeteer from 'puppeteer-core';
const b = await puppeteer.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: 'new', args: ['--no-sandbox', '--use-angle=d3d11'] });
const p = await b.newPage(); p.on('pageerror', e => console.log('ERRO', e.stack || e.message));
p.on('console', m => console.log('CONSOLE', m.type(), m.text()));
await p.goto(`http://localhost:${process.env.PORTA}/${process.argv[2]}?w=200&h=356`); await new Promise(r => setTimeout(r, 8000));
console.log('READY', await p.evaluate(() => window.READY)); await b.close();

/* Quadros de teste com parâmetros extras na página e folha lado a lado.
   Uso: node quadros.mjs pagina=... t=1,2 extra="plano=A&cam=..." saida=prefixo [w=360 h=640]   (PORTA no ambiente) */
import fs from 'fs'; import puppeteer from 'puppeteer-core';
const a = Object.fromEntries(process.argv.slice(2).map(x => { const i = x.indexOf('='); return [x.slice(0, i), x.slice(i + 1)]; }));
const w = a.w || 360, h = a.h || 640;
const b = await puppeteer.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: 'new', args: ['--no-sandbox', '--ignore-gpu-blocklist', '--use-angle=d3d11'] });
const p = await b.newPage(); p.on('pageerror', e => console.log('ERRO', e.stack || e.message));
for (const ex of (a.extra || '').split('|')) {
  await p.goto(`http://localhost:${process.env.PORTA}/${a.pagina}?w=${w}&h=${h}${ex ? '&' + ex : ''}`); await p.waitForFunction('window.READY===true', { timeout: 60000 });
  for (const t of (a.t || '0').split(',').map(Number)) { const d = await p.evaluate(t => window.frame(t), t); const nome = `${a.saida}_${(ex || 'x').replace(/[^a-zA-Z0-9]/g, '').slice(0, 12)}_${t.toFixed(2)}.jpg`; fs.writeFileSync(nome, Buffer.from(d.split(',')[1], 'base64')); console.log(nome); }
}
await b.close();

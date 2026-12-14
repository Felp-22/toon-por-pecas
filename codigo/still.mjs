import puppeteer from 'puppeteer-core'; import fs from 'fs';
const a = Object.fromEntries(process.argv.slice(2).map(x => x.split('=')));
const b = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', headless: 'new', args: ['--no-sandbox', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const p = await b.newPage(); p.on('pageerror', e => console.log('ERR', e.message)); p.on('console', m => { if (m.type() === 'error') console.log('CON', m.text()); });
await p.goto(`http://localhost:8766/${a.page || 'index.html'}?w=${a.w}&h=${a.h}&m=${a.m}`); await p.waitForFunction('window.READY===true', { timeout: 60000 });
for (const t of (a.t || '0').split(',').map(Number)) { const d = await p.evaluate(t => window.frame(t), t); fs.writeFileSync(`${a.out || 'st'}_${t.toFixed(2)}.jpg`, Buffer.from(d.split(',')[1], 'base64')); }
await b.close();

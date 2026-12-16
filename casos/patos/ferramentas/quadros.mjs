/* Quadros de teste no TEMPO DO VÍDEO e folha única: node casos/patos/ferramentas/quadros.mjs T=1,5.2,... saida=E:/.../testes/x [w=540 h=960 colunas=6]
   Abre UMA página com ?global (o mundo é o mesmo em todos os takes), salva x_T.jpg e monta x_folha.jpg com ffmpeg. */
import fs from 'node:fs'; import { execFileSync } from 'node:child_process'; import puppeteer from 'puppeteer-core';
const a = Object.fromEntries(process.argv.slice(2).map(x => x.split('='))); const w = +(a.w || 540), h = +(a.h || 960), porta = process.env.PORTA || 8766;
const Ts = a.T.split(',').map(Number); const arqs = Ts.map(T => `${a.saida}_${T.toFixed(2)}.jpg`);
if (!a.so_folha) {
const b = await puppeteer.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: 'new', args: ['--no-sandbox', '--ignore-gpu-blocklist', '--use-angle=d3d11'] });
const p = await b.newPage(); p.on('pageerror', e => console.log('ERRO', e.message)); p.on('console', m => { if (m.type() === 'error') console.log('CONSOLE', m.text()); });
await p.goto(`http://localhost:${porta}/casos/patos/takes/t01.html?w=${w}&h=${h}&global=1`); await p.waitForFunction('window.READY===true', { timeout: 90000 });
for (const T of Ts) { const f = `${a.saida}_${T.toFixed(2)}.jpg`; const d = await p.evaluate(t => window.frame(t), T); fs.writeFileSync(f, Buffer.from(d.split(',')[1], 'base64')); }
await b.close(); }
const col = +(a.colunas || 6), lin = Math.ceil(arqs.length / col);
const filtros = arqs.map((_, i) => `[${i}:v]scale=${Math.round(w / 2)}:-1,drawtext=fontfile=arial.ttf:text='${Ts[i].toFixed(1)}':x=8:y=8:fontsize=22:fontcolor=yellow:box=1:boxcolor=black@0.6[v${i}]`).join(';');
const lay = arqs.map((_, i) => `${(i % col) * Math.round(w / 2)}_${Math.floor(i / col) * Math.round(h / 2)}`).join('|');
execFileSync('ffmpeg', ['-y', '-loglevel', 'error', ...arqs.flatMap(f => ['-i', f]), '-filter_complex', `${filtros};${arqs.map((_, i) => `[v${i}]`).join('')}xstack=inputs=${arqs.length}:layout=${lay}:fill=black`, '-q:v', '3', `${a.saida}_folha.jpg`], { cwd: 'C:/Windows/Fonts' });
console.log('folha', `${a.saida}_folha.jpg`, lin, 'linhas');


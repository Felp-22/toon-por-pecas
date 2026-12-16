/* Render dos takes na placa NVIDIA, um take por vez: node casos/patos/ferramentas/render_nvenc.mjs saida=E:/.../takes [takes=1,2,...] [cq=19] [w=1080 h=1920]
   30 quadros/s com índice global: o take N vai do quadro round(t0*30) até round(t1*30)-1, então a soma bate com o áudio.
   h264_nvenc -preset p6 -tune hq -rc vbr -cq 19 -b:v 0 -pix_fmt yuv420p. Se a placa falhar, para e avisa (não troca sozinho). */
import fs from 'node:fs'; import path from 'node:path'; import { spawn } from 'node:child_process'; import puppeteer from 'puppeteer-core';
const a = Object.fromEntries(process.argv.slice(2).map(x => x.split('='))); const w = +(a.w || 1080), h = +(a.h || 1920), cq = a.cq || '19', FPS = 30, porta = process.env.PORTA || 8766;
const tempos = JSON.parse(fs.readFileSync(new URL('../narracao/tempos.json', import.meta.url), 'utf8'));
const lista = a.takes ? a.takes.split(',').map(Number) : tempos.takes.map(k => k.n); fs.mkdirSync(a.saida, { recursive: true });
for (const n of lista) { const k = tempos.takes.find(x => x.n === n); const nn = String(n).padStart(2, '0'); const i0 = Math.round(k.t0 * FPS), i1 = Math.round(k.t1 * FPS);
  const ini = Date.now();
  const b = await puppeteer.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: 'new', args: ['--no-sandbox', '--ignore-gpu-blocklist', '--use-angle=d3d11'] });
  const p = await b.newPage(); p.on('pageerror', e => console.log('ERRO', nn, e.message));
  await p.goto(`http://localhost:${porta}/casos/patos/takes/t${nn}.html?w=${w}&h=${h}`); await p.waitForFunction('window.READY===true', { timeout: 90000 });
  const arq = path.join(a.saida, `t${nn}.mp4`);
  const ff = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', String(FPS), '-c:v', 'mjpeg', '-i', '-', '-c:v', 'h264_nvenc', '-preset', 'p6', '-tune', 'hq', '-rc', 'vbr', '-cq', cq, '-b:v', '0', '-pix_fmt', 'yuv420p', '-r', String(FPS), arq], { stdio: ['pipe', 'inherit', 'inherit'] });
  const fim = new Promise((ok, erro) => ff.on('close', c => c === 0 ? ok() : erro(new Error('ffmpeg/nvenc falhou no take ' + nn + ' (código ' + c + ')'))));
  for (let i = i0; i < i1; i++) { const d = await p.evaluate(t => window.frame(t), i / FPS - k.t0); if (!ff.stdin.write(Buffer.from(d.split(',')[1], 'base64'))) await new Promise(r => ff.stdin.once('drain', r)); }
  ff.stdin.end(); await fim; await b.close();
  console.log(`t${nn}`, i1 - i0, 'quadros', ((Date.now() - ini) / 1000).toFixed(0) + 's'); }

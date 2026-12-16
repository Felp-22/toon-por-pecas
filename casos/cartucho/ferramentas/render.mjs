/* Render do vídeo inteiro na placa NVIDIA: node casos/cartucho/ferramentas/render.mjs saida=E:/.../final.mp4 audio=E:/.../mix.wav [cq=19] [w=1080 h=1920] [dur=108.42]
   Uma página, um relógio: quadro i mostra T = i / 30. Vídeo h264_nvenc -preset p6 -tune hq -rc vbr -cq 19 -b:v 0 -pix_fmt yuv420p;
   depois junta o áudio (mix.wav reaproveitado) sem mexer no vídeo. Se a placa falhar, para e avisa (não troca sozinho). */
import fs from 'node:fs'; import { spawn } from 'node:child_process'; import puppeteer from 'puppeteer-core';
const a = Object.fromEntries(process.argv.slice(2).map(x => x.split('='))); const w = +(a.w || 1080), h = +(a.h || 1920), cq = a.cq || '19', FPS = 30, porta = process.env.PORTA || 8766;
const dur = +(a.dur || 108.42), n = Math.round(dur * FPS), mudo = a.saida.replace(/\.mp4$/, '_mudo.mp4');
const roda = (args) => new Promise((ok, erro) => { const f = spawn('ffmpeg', args, { stdio: ['pipe', 'inherit', 'inherit'] }); f.on('close', c => c === 0 ? ok() : erro(new Error('ffmpeg falhou (código ' + c + ')'))); return f; });
const ini = Date.now();
const b = await puppeteer.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: 'new', args: ['--no-sandbox', '--ignore-gpu-blocklist', '--use-angle=d3d11'] });
const p = await b.newPage(); p.on('pageerror', e => console.log('ERRO', e.message));
await p.goto(`http://localhost:${porta}/casos/cartucho/takes/video.html?w=${w}&h=${h}`); await p.waitForFunction('window.READY===true', { timeout: 90000 });
const ff = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', String(FPS), '-c:v', 'mjpeg', '-i', '-', '-c:v', 'h264_nvenc', '-preset', 'p6', '-tune', 'hq', '-rc', 'vbr', '-cq', cq, '-b:v', '0', '-pix_fmt', 'yuv420p', '-r', String(FPS), mudo], { stdio: ['pipe', 'inherit', 'inherit'] });
const fim = new Promise((ok, erro) => ff.on('close', c => c === 0 ? ok() : erro(new Error('ffmpeg/nvenc falhou (código ' + c + ')'))));
for (let i = 0; i < n; i++) { const d = await p.evaluate(t => window.frame(t), i / FPS); if (!ff.stdin.write(Buffer.from(d.split(',')[1], 'base64'))) await new Promise(r => ff.stdin.once('drain', r));
  if (i % 300 === 0) console.log('quadro', i, 'de', n); }
ff.stdin.end(); await fim; await b.close();
if (a.audio) { await roda(['-y', '-loglevel', 'error', '-i', mudo, '-i', a.audio, '-map', '0:v', '-map', '1:a', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '192k', '-shortest', a.saida]); fs.unlinkSync(mudo); }
console.log(n, 'quadros', ((Date.now() - ini) / 1000).toFixed(0) + 's');

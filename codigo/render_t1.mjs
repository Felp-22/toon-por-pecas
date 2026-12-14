import puppeteer from 'puppeteer-core'; import { spawn } from 'child_process'; import fs from 'fs';
const W = 1080, H = 1920, FPS = 60, N = Math.round(2.5667 * FPS);
const b = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', headless: 'new', args: ['--no-sandbox', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const p = await b.newPage(); p.on('pageerror', e => console.log('ERR', e.message));
await p.goto(`http://localhost:8766/take1.html?w=${W}&h=${H}`); await p.waitForFunction('window.READY===true', { timeout: 60000 });
const ff = spawn('ffmpeg', ['-y', '-v', 'error', '-f', 'image2pipe', '-framerate', String(FPS), '-c:v', 'mjpeg', '-i', '-', '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '17', '-pix_fmt', 'yuv420p', 'take1_v.tmp.mp4']);
const t0 = Date.now();
for (let f = 0; f < N; f++) { const d = await p.evaluate(t => window.frame(t), (f + 0.001) / FPS); const buf = Buffer.from(d.split(',')[1], 'base64'); if (!ff.stdin.write(buf)) await new Promise(r => ff.stdin.once('drain', r)); if (f % 40 === 0) console.log(f, ((Date.now() - t0) / (f + 1)).toFixed(0), 'ms/f'); }
ff.stdin.end(); const code = await new Promise(r => ff.on('close', r)); if (code === 0) fs.renameSync('take1_v.tmp.mp4', 'take1_v.mp4'); console.log('done', code); await b.close();

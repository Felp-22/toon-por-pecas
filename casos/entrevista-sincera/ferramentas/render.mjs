/* Render do caso em prioridade baixa, com NVENC. Uso (na raiz): PORTA=18937 node casos/entrevista-sincera/ferramentas/render.mjs saida=x.mp4 [w=540 h=960 cq=26] */
import fs from 'fs'; import os from 'os'; import path from 'path'; import { spawn, execSync } from 'child_process'; import puppeteer from 'puppeteer-core';
import { args } from '../../../nucleo/navegador.mjs';
/* abre o Chrome com GPU e espera até 3 min (o PC é dividido e às vezes está cheio) */
async function abrir(pagina, w, h) {
  const b = await puppeteer.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: 'new', timeout: 180000, protocolTimeout: 600000, args: ['--no-sandbox', '--ignore-gpu-blocklist', '--use-angle=d3d11'] });
  const p = await b.newPage(); p.on('pageerror', e => console.log('ERRO', e.stack || e.message)); p.on('console', m => { if (m.type() === 'error') console.log('CONSOLE', m.text()); });
  await p.goto(`http://localhost:${process.env.PORTA}/${pagina}?w=${w}&h=${h}${process.env.EXTRA ? '&' + process.env.EXTRA : ''}`, { timeout: 180000 }); await p.waitForFunction('window.READY===true', { timeout: 180000 });
  return { b, quadro: async t => Buffer.from((await p.evaluate(t => window.frame(t), t)).split(',')[1], 'base64') };
}
os.setPriority(os.constants.priority.PRIORITY_BELOW_NORMAL);
const a = args(); const W = +(a.w || 540), H = +(a.h || 960), FPS = 30, cq = a.cq || '26';
const caso = 'casos/entrevista-sincera'; const DUR = JSON.parse(fs.readFileSync(`${caso}/narracao/tempos.json`, 'utf8')).duracao; const N = Math.round(DUR * FPS);
const jogando = () => { try { return execSync('tasklist /FI "IMAGENAME eq cs2.exe" /NH').toString().toLowerCase().includes('cs2.exe'); } catch { return false; } };
const { b, quadro } = await abrir(`${caso}/takes/sincera.html`, W, H);
if (a.t) { const dir = a.dir; fs.mkdirSync(dir, { recursive: true }); for (const t of a.t.split(',').map(Number)) fs.writeFileSync(path.join(dir, `q_${t.toFixed(2).padStart(6, '0')}.jpg`), await quadro(t)); await b.close(); process.exit(0); }
fs.mkdirSync(path.dirname(a.saida), { recursive: true }); const tmp = a.saida.replace(/\.mp4$/, '.tmp.mp4');
const ff = spawn('ffmpeg', ['-y', '-v', 'error', '-f', 'image2pipe', '-framerate', String(FPS), '-c:v', 'mjpeg', '-i', '-', '-i', `${caso}/som/mix.wav`,
  '-c:v', 'h264_nvenc', '-preset', 'p6', '-tune', 'hq', '-rc', 'vbr', '-cq', cq, '-b:v', '0', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '192k', '-ar', '48000', '-af', 'loudnorm=I=-14:TP=-1.5:LRA=11', '-movflags', '+faststart', tmp], { stdio: ['pipe', 'inherit', 'inherit'] });
const t0 = Date.now();
for (let f = 0; f < N; f++) {
  while (f % 90 === 0 && jogando()) { console.log('cs2 aberto, pausado'); await new Promise(r => setTimeout(r, 60000)); }
  const buf = await quadro((f + 0.001) / FPS); if (!ff.stdin.write(buf)) await new Promise(r => ff.stdin.once('drain', r));
  if (f % 300 === 0) console.log(`${f}/${N}`, ((Date.now() - t0) / (f + 1)).toFixed(0), 'ms/quadro');
}
ff.stdin.end(); const code = await new Promise(r => ff.on('close', r)); if (code === 0) fs.renameSync(tmp, a.saida); console.log('fim', code); await b.close();

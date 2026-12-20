/* Render de um take: node nucleo/render.mjs pagina=casos/x/takes/t01.html duracao=2.5667 saida=saida/t01.mp4 [w=1080 h=1920 fps=60 inicio=0]
   inicio= desloca o tempo (segundos) para renderizar um trecho de um filme longo.
   Um render por vez. Arquivo temporário renomeado só se o ffmpeg terminar sem erro. */
import fs from 'fs'; import path from 'path'; import { spawn } from 'child_process'; import { abrir, args } from './navegador.mjs';
const a = args(); const W = +(a.w || 1080), H = +(a.h || 1920), FPS = +(a.fps || 60), N = Math.round(+a.duracao * FPS), INI = +(a.inicio || 0);
const saida = a.saida; fs.mkdirSync(path.dirname(saida), { recursive: true }); const tmp = saida.replace(/\.mp4$/, '.tmp.mp4');
const { b, quadro } = await abrir(a.pagina, W, H);
const ff = spawn(process.env.FFMPEG || 'ffmpeg', ['-y', '-v', 'error', '-f', 'image2pipe', '-framerate', String(FPS), '-c:v', 'mjpeg', '-i', '-', '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '17', '-pix_fmt', 'yuv420p', tmp]);
const t0 = Date.now();
for (let f = 0; f < N; f++) { const buf = await quadro(INI + (f + 0.001) / FPS); if (!ff.stdin.write(buf)) await new Promise(r => ff.stdin.once('drain', r)); if (f % 60 === 0) console.log(`${f}/${N}`, ((Date.now() - t0) / (f + 1)).toFixed(0), 'ms/quadro'); }
ff.stdin.end(); const code = await new Promise(r => ff.on('close', r)); if (code === 0) fs.renameSync(tmp, saida); console.log('fim', code); await b.close();

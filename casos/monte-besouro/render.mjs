/* node casos/monte-besouro/render.mjs ini fim saida.mp4 [w=540] [n=24] [fps=30]  (tempos em segundos) */
import { spawn } from 'child_process'; import fs from 'fs'; import { abrir } from './abrir.mjs';
const [, , ini, fim, saida, w = '540', n = '24', fps = '30'] = process.argv; const W = +w, H = W * 16 / 9, F = +fps, a = Math.round(+ini * F), z = Math.round(+fim * F);
const { b, quadro } = await abrir(W, H, n); const tmp = saida.replace('.mp4', '.tmp.mp4');
const ff = spawn('ffmpeg', ['-y', '-v', 'error', '-f', 'image2pipe', '-framerate', fps, '-c:v', 'mjpeg', '-i', '-', '-vf', 'scale=in_range=pc:out_range=tv:out_color_matrix=bt709,format=yuv420p', '-c:v', 'h264_nvenc', '-preset', 'p6', '-tune', 'hq', '-rc', 'vbr', '-cq', '16', '-b:v', '0', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', tmp], { stdio: ['pipe', 'inherit', 'inherit'] });
const t0 = Date.now(); for (let f = a; f < z; f++) { const q = await quadro((f + .001) / F); if (!ff.stdin.write(q)) await new Promise(r => ff.stdin.once('drain', r)); if ((f - a) % 60 === 0) console.log(`${f - a}/${z - a}`, ((Date.now() - t0) / (f - a + 1)).toFixed(0), 'ms/quadro'); }
ff.stdin.end(); const c = await new Promise(r => ff.on('close', r)); if (c === 0) fs.renameSync(tmp, saida); console.log('fim', c, ((Date.now() - t0) / 1000).toFixed(0) + ' s'); await b.close(); process.exit(c);

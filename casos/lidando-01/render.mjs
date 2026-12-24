/* Render de um pedaço do vídeo: node casos/lidando-01/render.mjs saida=x.mp4 de=0 ate=1065 [w=1080] [fps=30] [n=16]. O arquivo só ganha o nome final se terminar sem erro. */
import fs from 'fs'; import { spawn } from 'child_process'; import { abrir, args } from './abrir.mjs';
const a = args(), W = +(a.w || 1080), H = Math.round(W * 16 / 9), FPS = +(a.fps || 30), de = +a.de, ate = +a.ate, tmp = a.saida.replace(/\.mp4$/, '.tmp.mp4');
const { b, quadro } = await abrir('casos/lidando-01/video.html', W, H, `&n=${a.n || 16}`);
const ff = spawn('ffmpeg', ['-y', '-v', 'error', '-f', 'image2pipe', '-framerate', String(FPS), '-c:v', 'mjpeg', '-i', '-', '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '16', '-vf', 'scale=out_color_matrix=bt709:out_range=tv,format=yuv420p', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-x264-params', 'threads=3', tmp]);
const t0 = Date.now(); for (let f = de; f < ate; f++) { const q = await quadro((f + 0.01) / FPS); if (!ff.stdin.write(q)) await new Promise(r => ff.stdin.once('drain', r)); if ((f - de) % 150 === 0) console.log(f, ate, Math.round((Date.now() - t0) / (f - de + 1)), 'ms/quadro'); }
ff.stdin.end(); const c = await new Promise(r => ff.on('close', r)); if (c === 0) fs.renameSync(tmp, a.saida); console.log('fim', c, ate - de); await b.close(); process.exit(c);

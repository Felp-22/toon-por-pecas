import {existsSync as pausaExiste, readFileSync as pausaLe} from 'node:fs'; if (pausaExiste('E:/Trabalho/duda-13/PAUSADO.txt')) { console.error(pausaLe('E:/Trabalho/duda-13/PAUSADO.txt','utf8')); process.exit(3); }
/* Render em trechos, com retomada: node casos/duda-13/render.mjs pasta=x de=0 ate=1101 [passo=240] [w=1080] [fps=30] [n=16].
   Cada trecho vira pasta/00000.mp4 só depois de terminar sem erro; rodar de novo faz só o que falta. Navegador próprio, reaberto se a placa de vídeo cair. */
import fs from 'fs'; import { spawn } from 'child_process'; process.env.PROPRIO = '1'; const { abrir, args } = await import('./abrir.mjs');
const a = args(), W = +(a.w || 1080), H = Math.round(W * 16 / 9), FPS = +(a.fps || 30), PASSO = +(a.passo || 240); fs.mkdirSync(a.pasta, { recursive: true });
let nav = null, falhas = 0; const t0 = Date.now(); let feitos = 0;
for (let i = +a.de; i < +a.ate;) { const fim = Math.min(i + PASSO, +a.ate), nome = `${a.pasta}/${String(i).padStart(5, '0')}`; if (fs.existsSync(nome + '.mp4')) { i = fim; continue; } let ff;
  try { nav ??= await abrir('casos/duda-13/video.html', W, H, `&n=${a.n || 16}`);
    ff = spawn('ffmpeg', ['-y', '-v', 'error', '-f', 'image2pipe', '-framerate', String(FPS), '-c:v', 'mjpeg', '-i', '-', '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '16', '-vf', 'scale=out_color_matrix=bt709:out_range=tv,format=yuv420p', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-threads', '3', nome + '.tmp.mp4']); ff.stdin.on('error', () => {}); const fechou = new Promise(r => ff.on('close', r));
    for (let f = i; f < fim; f++) { const q = await quadroCheio(nav, f); if (!ff.stdin.write(q)) await new Promise(r => ff.stdin.once('drain', r)); feitos++; }
    ff.stdin.end(); if (await fechou) throw new Error('ffmpeg'); fs.renameSync(nome + '.tmp.mp4', nome + '.mp4'); console.log(fim, a.ate, Math.round((Date.now() - t0) / feitos), 'ms/quadro'); i = fim;
  } catch (e) { console.log('falha no trecho', i, String(e).slice(0, 160)); ff?.kill(); try { await nav?.b.close(); } catch {} nav = null; if (++falhas > 5) process.exit(1); await new Promise(r => setTimeout(r, 4000)); } }
async function quadroCheio(nav, f) { const q = await Promise.race([nav.quadro((f + 0.01) / FPS), new Promise((_, r) => setTimeout(() => r(new Error('quadro demorou 40 s')), 40000).unref())]); if (q.length < 25000) throw new Error('quadro vazio ' + f); return q; }
console.log('fim 0'); await nav?.b.close(); process.exit(0);

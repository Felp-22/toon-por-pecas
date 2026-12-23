/* Re-renderiza só um trecho e encaixa no final.mp4 (som copiado). Uso: PORTA=x node casos/trecho.mjs caso=<pasta> de=<s> ate=<s> */
import fs from 'fs'; import { spawn, execFileSync } from 'child_process'; import { abrir, args } from '../nucleo/navegador.mjs';
const a = args(), D = `casos/${a.caso}/saida`, f0 = Math.round(+a.de * 30), f1 = Math.round(+a.ate * 30);
const { b, quadro } = await abrir(`casos/${a.caso}/takes/filme.html`, 1080, 1920);
const ff = spawn('ffmpeg', ['-y', '-v', 'error', '-f', 'image2pipe', '-framerate', '30', '-c:v', 'mjpeg', '-i', '-', '-c:v', 'h264_nvenc', '-preset', 'p6', '-rc', 'vbr', '-cq', '17', '-b:v', '0', '-pix_fmt', 'yuv420p', `${D}/trecho.mp4`]);
for (let f = f0; f < f1; f++) { const buf = await quadro((f + 0.001) / 30); if (!ff.stdin.write(buf)) await new Promise(r => ff.stdin.once('drain', r)); }
ff.stdin.end(); await new Promise(r => ff.on('close', r)); await b.close();
if (!fs.existsSync(`${D}/final_antes.mp4`)) fs.copyFileSync(`${D}/final.mp4`, `${D}/final_antes.mp4`);
execFileSync('ffmpeg', ['-y', '-v', 'error', '-i', `${D}/final_antes.mp4`, '-i', `${D}/trecho.mp4`, '-filter_complex', `[1:v]setpts=PTS+${f0}/30/TB[s];[0:v][s]overlay=eof_action=pass:enable='between(n,${f0},${f1 - 1})'[v]`, '-map', '[v]', '-map', '0:a', '-c:v', 'h264_nvenc', '-preset', 'p6', '-rc', 'vbr', '-cq', '19', '-b:v', '0', '-pix_fmt', 'yuv420p', '-c:a', 'copy', '-movflags', '+faststart', `${D}/final.mp4`], { stdio: 'inherit' });
console.log('TRECHO_OK', a.caso);

/* Quadros de teste ou vídeo, com servidor interno (raiz = repositório; nada fora dele pode ser lido).
   node filmar.mjs pagina=galeria.html w=1600 h=1200 t=0,1 saida=pasta/nome
   caso=colmeia-2d troca a pasta da página (padrão: enterrado-vivo-2d)
   node filmar.mjs pagina=filme.html w=540 h=960 de=0 ate=19.5 fps=30 video=saida.mp4 */
import http from 'http'; import fs from 'fs'; import path from 'path'; import { fileURLToPath } from 'url'; import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core'; import { args } from '../../nucleo/navegador.mjs';
const aqui = path.dirname(fileURLToPath(import.meta.url)), raiz = path.resolve(aqui, '../..'), a = args(), lidos = new Set();
const tipos = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.woff2': 'font/woff2', '.css': 'text/css' };
const sv = http.createServer((q, r) => { const u = decodeURIComponent(q.url.split('?')[0]), p = path.join(raiz, u); if (!p.startsWith(raiz) || !fs.existsSync(p) || fs.statSync(p).isDirectory()) { r.writeHead(404).end(); return; } lidos.add(u); r.writeHead(200, { 'content-type': tipos[path.extname(p)] || 'application/octet-stream', 'cache-control': 'no-store' }); fs.createReadStream(p).pipe(r); });
await new Promise(k => sv.listen(0, '127.0.0.1', k)); const porta = sv.address().port, W = +(a.w || 540), H = +(a.h || 960);
const exe = [process.env.CHROME, 'C:/Program Files/Google/Chrome/Application/chrome.exe', '/usr/bin/google-chrome', '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'].filter(Boolean).find(p => fs.existsSync(p));
let b, pg, pronto = false; for (let k = 1; ; k++) { try { // com o PC cheio o navegador demora a abrir: 2 min por tentativa, 3 tentativas
  b = await puppeteer.launch({ executablePath: exe, headless: 'new', timeout: 120000, protocolTimeout: 240000, args: ['--no-sandbox', '--ignore-gpu-blocklist', '--disable-extensions', '--no-first-run'] }); pg = await b.newPage(); pg.on('pageerror', e => { console.log('ERRO', e.message); if (!pronto) process.exit(2); }); pg.on('console', m => { if (m.type() === 'error') console.log('CONSOLE', m.text()); });
  await pg.goto(`http://127.0.0.1:${porta}/casos/${a.caso || 'enterrado-vivo-2d'}/${a.pagina}?w=${W}&h=${H}&lang=${a.lang || 'pt'}`, { timeout: 120000 }); await pg.waitForFunction('window.READY===true', { timeout: 120000 }); pronto = true; break; } catch (e) { console.log('tentativa', k, 'FALHOU', e.message); try { await b?.close(); } catch {} if (k === 3) process.exit(1); } }
const quadro = async t => Buffer.from((await pg.evaluate(t => window.frame(t), t)).split(',')[1], 'base64');
if (a.t) for (const t of a.t.split(',').map(Number)) fs.writeFileSync(`${a.saida}_${t.toFixed(2)}.jpg`, await quadro(t));
else { const fps = +(a.fps || 30), i0 = Math.round(+a.de * fps), i1 = Math.round(+a.ate * fps), tmp = a.video.replace(/\.mp4$/, '.tmp.mp4'), t0 = Date.now();
  const ff = spawn('ffmpeg', ['-y', '-v', 'error', '-f', 'image2pipe', '-framerate', String(fps), '-c:v', 'mjpeg', '-i', '-', '-c:v', 'libx264', '-threads', '2', '-preset', 'veryfast', '-crf', a.crf || '16', '-pix_fmt', 'yuv420p', tmp]);
  for (let i = i0; i < i1; i++) { const q = await quadro(i / fps + 1e-4); if (!ff.stdin.write(q)) await new Promise(k => ff.stdin.once('drain', k)); if ((i - i0) % 30 === 29) console.log(i + 1, ((Date.now() - t0) / (i - i0 + 1)).toFixed(0) + ' ms/quadro'); }
  ff.stdin.end(); const c = await new Promise(k => ff.on('close', k)); if (c === 0) fs.renameSync(tmp, a.video); console.log('fim', c); }
if (a.lidos) fs.writeFileSync(a.lidos, [...lidos].sort().join('\n')); await b.close(); sv.close(); process.exit(0);

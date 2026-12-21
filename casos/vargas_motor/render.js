// Renderiza os quadros no Chrome sem janela e manda para o ffmpeg. Lê só arquivos desta pasta (projeto).
const puppeteer = require('puppeteer-core'); const { spawn, spawnSync } = require('child_process'); const fs = require('fs'); const path = require('path');
const A = Object.fromEntries(process.argv.slice(2).map(a => a.split('=')));
const escala = +(A.escala || 0.5), fps = +(A.fps || 30);
(async () => {
  const browser = await puppeteer.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, args: ['--allow-file-access-from-files', '--mute-audio', '--enable-gpu', '--use-angle=d3d11', '--ignore-gpu-blocklist'] });
  const page = await browser.newPage(); const lidos = new Set();
  page.on('request', r => lidos.add(decodeURIComponent(r.url())));
  page.on('console', m => console.log('[pagina]', m.text())); page.on('pageerror', e => console.log('[ERRO]', e.message));
  await page.setViewport({ width: Math.round(1080 * escala), height: Math.round(1920 * escala) });
  await page.goto('file:///' + path.join(__dirname, 'index.html').replace(/\\/g, '/') + '?escala=' + escala + (A.ate ? '&ate=' + A.ate : ''));
  await page.waitForFunction('window.PRONTO===true', { timeout: 30000 });
  const info = await page.evaluate(() => ({ cues: window.CUES, planos: window.PLANOS_INFO }));
  fs.writeFileSync(path.join(__dirname, 'cues.json'), JSON.stringify(info, null, 1));
  if (A.quadros) {
    for (const t of A.quadros.split(',')) { const d = await page.evaluate(t => quadro(+t, 'image/png'), t); fs.writeFileSync(path.join(__dirname, 'previas', `q_${(+t).toFixed(2)}.png`), Buffer.from(d.split(',')[1], 'base64')); }
  } else {
    const ini = +(A.ini || 0), fim = +(A.fim || 5), saida = A.saida || 'saida.mp4';
    // Regra do Felipe (15/12, Shared/regras/RENDER_GPU.md): codificar na placa NVIDIA (h264_nvenc). cq 19 no final, 26 nas prévias (escala<1).
    // Se a placa falhar no teste, usa libx264 só desta vez e avisa (avisar o Orquestrador). Forçar processador: cpu=1.
    const cq = A.cq || (escala < 1 ? '26' : '19');
    const teste = A.cpu ? { status: 1 } : spawnSync('ffmpeg', ['-v', 'error', '-f', 'lavfi', '-i', 'color=s=1080x1920:d=0.2', '-c:v', 'h264_nvenc', '-f', 'null', '-']);
    const gpu = teste.status === 0;
    const cod = gpu ? ['-c:v', 'h264_nvenc', '-preset', 'p6', '-tune', 'hq', '-rc', 'vbr', '-cq', cq, '-b:v', '0']
                    : ['-c:v', 'libx264', '-preset', 'medium', '-crf', A.crf || (escala < 1 ? '26' : '18')];
    console.log(gpu ? `codificacao: placa NVIDIA (h264_nvenc, cq ${cq})` : 'AVISO: placa NVIDIA falhou ou cpu=1 -> libx264 nesta vez; AVISAR O ORQUESTRADOR');
    const ff = spawn('ffmpeg', ['-v', 'error', '-y', '-f', 'image2pipe', '-framerate', String(fps), '-c:v', 'mjpeg', '-i', '-', ...cod, '-pix_fmt', 'yuv420p', '-r', String(fps), saida], { stdio: ['pipe', 'inherit', 'inherit'] });
    const n = Math.round((fim - ini) * fps); const t0 = Date.now();
    // Regra do Orquestrador (16/12): pausar o render enquanto o cs2.exe (jogo do Felipe) estiver aberto.
    const cs2 = () => /cs2\.exe/i.test(String(spawnSync('tasklist', ['/FI', 'IMAGENAME eq cs2.exe', '/NH']).stdout || ''));
    const esperaCs2 = async () => { if (!cs2()) return; console.log('PAUSA: cs2.exe aberto, esperando fechar'); while (cs2()) await new Promise(r => setTimeout(r, 30000)); console.log('cs2.exe fechou, seguindo'); };
    for (let i = 0; i < n; i++) {
      if (i % 60 === 0) await esperaCs2();
      const d = await page.evaluate(t => quadro(t, 'image/jpeg'), ini + i / fps);
      if (!ff.stdin.write(Buffer.from(d.split(',')[1], 'base64'))) await new Promise(r => ff.stdin.once('drain', r));
      if (i % 150 === 0) console.log(`quadro ${i}/${n} ${((Date.now() - t0) / 1000).toFixed(0)}s`);
    }
    ff.stdin.end(); await new Promise(r => ff.on('close', r));
  }
  fs.writeFileSync(path.join(__dirname, 'arquivos_lidos_pelo_render.txt'), [...lidos].join('\n') + '\n');
  await browser.close();
})();

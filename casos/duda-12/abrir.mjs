/* Como nucleo/navegador.mjs, com endereço 127.0.0.1 e falha rápida: erro na página aparece na hora, sem esperar 60 s. */
import puppeteer from 'puppeteer-core'; import fs from 'fs'; export { args } from '../../nucleo/navegador.mjs';
export async function abrir(pagina, w, h, extra = '', porta = process.env.PORTA || 19010) {
  const url = `http://127.0.0.1:${porta}/${pagina}?w=${w}&h=${h}${extra}`; const ok = await fetch(url); if (!ok.ok) throw new Error(`${ok.status} em ${url}`);
  const exe = [process.env.CHROME, 'C:/Program Files/Google/Chrome/Application/chrome.exe', '/usr/bin/google-chrome'].find(p => p && fs.existsSync(p));
  /* se fixo.mjs está rodando, usa o navegador já aberto: abrir e fechar custa mais que os quadros */
  const vivo = !process.env.PROPRIO && await fetch('http://127.0.0.1:18962/json/version', { signal: AbortSignal.timeout(1000) }).then(r => r.ok, () => false);
  const b = vivo ? await puppeteer.connect({ browserURL: 'http://127.0.0.1:18962', defaultViewport: { width: 800, height: 600 } }) : await puppeteer.launch({ executablePath: exe, headless: 'new', args: ['--no-sandbox', '--mute-audio', '--ignore-gpu-blocklist', process.platform === 'win32' ? '--use-angle=d3d11' : '--use-angle=swiftshader'] });
  const p = await b.newPage(); const fechar = b.close.bind(b), sair = async () => { if (vivo) { await p.close(); await b.disconnect(); } else await fechar(); }; let erro; const falha = new Promise((_, r) => { erro = m => r(new Error(m)); }); p.on('pageerror', e => erro('página: ' + (e.stack || e.message))); p.on('console', m => { if (m.type() === 'error' && !/404/.test(m.text())) console.log('CONSOLE', m.text()); });
  try { await p.goto(url); await Promise.race([p.waitForFunction('window.READY===true', { timeout: 300000 }), falha]); } catch (e) { await sair(); throw e; } falha.catch(e => console.log(String(e)));
  b.close = sair; return { b, p, quadro: async t => Buffer.from((await p.evaluate(t => window.frame(t), t)).split(',')[1], 'base64') };
}

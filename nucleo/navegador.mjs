import puppeteer from 'puppeteer-core'; import fs from 'fs';
const CANDIDATOS = [process.env.CHROME, '/usr/bin/google-chrome', 'C:/Program Files/Google/Chrome/Application/chrome.exe', '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'].filter(Boolean);
export async function abrir(pagina, w, h, porta = process.env.PORTA || 8766) {
  const exe = CANDIDATOS.find(p => fs.existsSync(p)); if (!exe) throw new Error('Chrome não encontrado; defina CHROME=caminho');
  const gpu = process.platform === 'win32' ? ['--use-angle=d3d11'] : ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'];
  const b = await puppeteer.launch({ executablePath: exe, headless: 'new', timeout: 240000, protocolTimeout: 600000, args: ['--no-sandbox', '--ignore-gpu-blocklist', ...gpu] });
  const p = await b.newPage(); p.on('pageerror', e => console.log('ERRO', e.message)); p.on('console', m => { if (m.type() === 'error') console.log('CONSOLE', m.text()); });
  await p.goto(`http://localhost:${porta}/${pagina}?w=${w}&h=${h}`); await p.waitForFunction('window.READY===true', { timeout: 240000 });
  return { b, quadro: async (t) => Buffer.from((await p.evaluate(t => window.frame(t), t)).split(',')[1], 'base64') };
}
export const args = () => Object.fromEntries(process.argv.slice(2).map(x => x.split('=')));

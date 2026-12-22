/* Abre a página da cena com tolerância a PC cheio (o Chrome pode levar mais de 30 s para subir). */
import puppeteer from 'puppeteer-core';
const EXE = process.env.CHROME || 'C:/Program Files/Google/Chrome/Application/chrome.exe';
export async function abrir(w, h, n, porta = process.env.PORTA || 8851) {
  for (let v = 1; ; v++) {
    let b; try {
      b = await puppeteer.launch({ executablePath: EXE, headless: 'new', timeout: 240000, protocolTimeout: 600000, args: ['--no-sandbox', '--ignore-gpu-blocklist', '--use-angle=d3d11'] });
      const p = await b.newPage(); p.on('pageerror', e => console.log('ERRO', e.message));
      await p.goto(`http://127.0.0.1:${porta}/casos/monte-kappa/${process.env.PAG || "cena"}.html?w=${w}&h=${h}&n=${n}`, { timeout: 240000 }); await p.waitForFunction('window.READY===true', { timeout: 300000 });
      return { b, p, quadro: async (t) => Buffer.from((await p.evaluate(t => window.frame(t), t)).split(',')[1], 'base64') };
    } catch (e) { console.log(`tentativa ${v}:`, e.message.slice(0, 160)); try { await b?.close(); } catch {} if (v >= 3) throw e; }
  }
}

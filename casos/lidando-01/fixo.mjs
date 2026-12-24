/* Navegador de provas sempre aberto (porta 18938). Parar com Ctrl+C ou encerrando este processo. */
import puppeteer from 'puppeteer-core';
await puppeteer.launch({ executablePath: process.env.CHROME || 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: 'new', args: ['--no-sandbox', '--ignore-gpu-blocklist', '--use-angle=d3d11', '--remote-debugging-port=18938', '--disable-renderer-backgrounding', '--disable-background-timer-throttling', '--disable-backgrounding-occluded-windows'] });
console.log('pronto'); setInterval(() => {}, 1e6);

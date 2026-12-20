/* Prova de entradas do trecho v2: abre a página do render, desenha quadros de todo o trecho e lista cada arquivo que ela pediu.
   Uso (na raiz do repositório, com o servidor local ligado): PORTA=8793 node casos/segredo-jiraiya/takes/entradas_v2.mjs */
import puppeteer from 'puppeteer-core';
const porta = process.env.PORTA || 8793;
const b = await puppeteer.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: 'new', args: ['--no-sandbox'] });
const p = await b.newPage(); const pedidos = new Set();
p.on('request', r => pedidos.add(decodeURI(r.url().replace(`http://localhost:${porta}`, ''))));
await p.goto(`http://localhost:${porta}/casos/segredo-jiraiya/takes/trecho_v2.html?w=270&h=480`); await p.waitForFunction('window.READY===true', { timeout: 60000 });
for (let t = 0; t < 15.75; t += 0.25) await p.evaluate(t => window.frame(t), t);
const lista = [...pedidos].sort(); console.log(lista.join('\n'));
console.log(lista.some(u => /referencia/i.test(u)) ? 'ATENÇÃO: algum pedido toca a pasta referencia' : 'Nenhum pedido toca a pasta referencia.');
await b.close();

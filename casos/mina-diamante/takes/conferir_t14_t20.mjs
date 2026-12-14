/* Conferência da Atuação (takes 14 a 20): abre a página do take, grava quadros e imprime o relatório de contatos
   (window.contatos) nos instantes pedidos. Roda no PC [I-20].
   node casos/mina-diamante/takes/conferir_t14_t20.mjs pagina=casos/mina-diamante/takes/t14.html t=0,0.3,1.6 saida=pasta/t14 [w=540 h=960] [vista=px,py,pz,ax,ay,az,fov] [so=contatos|quadros] */
import puppeteer from 'puppeteer-core'; import fs from 'fs'; import path from 'path';
const a = Object.fromEntries(process.argv.slice(2).map(x => { const i = x.indexOf('='); return [x.slice(0, i), x.slice(i + 1)]; }));
const exe = [process.env.CHROME, 'C:/Program Files/Google/Chrome/Application/chrome.exe', '/usr/bin/google-chrome'].filter(Boolean).find(p => fs.existsSync(p));
const gpu = process.platform === 'win32' ? ['--use-angle=d3d11'] : ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'];
const b = await puppeteer.launch({ executablePath: exe, headless: 'new', args: ['--no-sandbox', '--ignore-gpu-blocklist', ...gpu] });
const p = await b.newPage(); const log = [];
p.on('pageerror', e => log.push('ERRO ' + e.message)); p.on('console', m => { if (m.type() === 'error' || m.type() === 'warning') log.push(m.type() + ' ' + m.text()); });
const w = a.w || 540, h = a.h || 960; const porta = process.env.PORTA || 8766;
await p.goto(`http://localhost:${porta}/${a.pagina}?w=${w}&h=${h}${a.vista ? '&vista=' + a.vista : ''}`);
try { await p.waitForFunction('window.READY===true', { timeout: 60000 }); } catch (e) { console.log(log.join('\n')); console.log('NAO CARREGOU'); await b.close(); process.exit(1); }
const saida = a.saida || 'conferir'; fs.mkdirSync(path.dirname(saida), { recursive: true });
for (const t of (a.t || '0').split(',').map(Number)) {
  if (a.so !== 'contatos') { const d = await p.evaluate(t => window.frame(t), t); fs.writeFileSync(`${saida}_${t.toFixed(2)}.jpg`, Buffer.from(d.split(',')[1], 'base64')); }
  if (a.so !== 'quadros') { const c = await p.evaluate(t => window.contatos ? window.contatos(t) : [], t); for (const x of c) if (x.valor != null) console.log(`t=${t.toFixed(2)}  ${x.nome}: ${x.valor}`); }
}
console.log(log.join('\n')); await b.close();

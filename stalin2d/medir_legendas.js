// Mede a largura final de cada legenda (já com o autoajuste) e aponta as que passam da margem de 60 px.
const puppeteer = require('puppeteer-core'); const path = require('path');
(async () => {
  const b = await puppeteer.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, args: ['--allow-file-access-from-files'] });
  const p = await b.newPage(); await p.setViewport({ width: 270, height: 480 });
  await p.goto('file:///' + path.join(__dirname, 'index.html').replace(/\\/g, '/') + '?escala=0.25'); await p.waitForFunction('window.PRONTO===true');
  const r = await p.evaluate(() => GRUPOS.map(g => { const pl = PLANOS_CALC.find(q => g.s >= q.ini - .05 && g.s < q.fim) || PLANOS_CALC[0]; const size = Math.min(pl.legSize || 96, LEG.size); const ws = g.ws.map(w => w.w.toUpperCase()); const esp = size * .26; let tot = ws.reduce((a, w) => a + larguraTexto(w, size), 0) + esp * (ws.length - 1) + 17; const fit = typeof legFit === "function" ? legFit(ws, size) : 1; const velho = Math.min(1, 980 / (larguraTexto(ws.join(" "), size) + size * .26 * (ws.length - 1) * .2)); return { t: +g.s.toFixed(2), txt: ws.join(' '), larg: Math.round(tot * fit), antes: Math.round(tot * velho) }; }));
  const lim = await p.evaluate(() => LEG.larg); const ruins = r.filter(x => x.larg > lim); console.log('grupos', r.length, 'maior', Math.max(...r.map(x => x.larg)), 'acima de', lim, '(área segura):', ruins.length); ruins.forEach(x => console.log(x.t, x.larg, x.txt)); r.filter(x => x.antes > 960).forEach(x => console.log("ANTES", x.t, x.antes, x.txt));
  await b.close();
})();

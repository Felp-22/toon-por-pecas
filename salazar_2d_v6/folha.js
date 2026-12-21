// Folha de contato v6: 2 quadros por plano (≈12% e ≈60% do plano), 6 planos por folha.
// uso: node folha.js [escala=.3] [semguia|guia] [plano_ini plano_fim]
const puppeteer = require('puppeteer-core'); const path = require('path'); const fs = require('fs');
(async () => {
  const b = await puppeteer.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, args: ['--allow-file-access-from-files'] });
  const p = await b.newPage(); const esc = +(process.argv[2] || .3); const erros = [];
  p.on('pageerror', e => { erros.push(e.message); console.log('[ERRO]', e.message); }); p.on('console', m => console.log('[pagina]', m.text()));
  await p.setViewport({ width: Math.round(1080 * esc), height: Math.round(1920 * esc) });
  await p.goto('file:///' + path.join(__dirname, 'index.html').replace(/\\/g, '/') + '?escala=' + esc + (process.argv[3] === 'semguia' ? '' : '&guia=1'));
  let info = null; for (let k = 0; k < 30 && !info; k++) { info = await p.evaluate(() => window.PRONTO ? window.PLANOS_INFO : null).catch(() => null); if (!info) { if (erros.length) break; await new Promise(r => setTimeout(r, 1000)); } }
  if (!info) { console.log('página não ficou pronta: ' + erros.join(' | ')); await b.close(); process.exit(1); }
  const a0 = +(process.argv[4] || 1), a1 = +(process.argv[5] || info.length);
  const pasta = path.join(__dirname, 'previas', 'folha'); fs.mkdirSync(pasta, { recursive: true });
  const ts = []; for (let i = a0 - 1; i < a1; i++) { const q = info[i], d = q.fim - q.ini; ts.push([i + 1, +(q.ini + d * .12).toFixed(2), +(q.ini + d * .6).toFixed(2)]); }
  const POR = 6;
  for (let f = 0; f * POR < ts.length; f++) {
    const lote = ts.slice(f * POR, f * POR + POR);
    const [url, res] = await p.evaluate((lote, esc) => {
      const cv = document.getElementById('c'), w = cv.width, h = cv.height, cab = 34, gap = 10;
      const fo = document.createElement('canvas'); fo.width = lote.length * (2 * w + gap) + gap; fo.height = h + cab + gap; const g = fo.getContext('2d');
      g.fillStyle = '#222'; g.fillRect(0, 0, fo.width, fo.height); const res = [];
      lote.forEach(([n, ta, tb], j) => {
        [ta, tb].forEach((t, k) => { try { desenhaQuadro(t); } catch (e) { res.push('plano ' + n + ' t=' + t + ': ' + e.message + ' ' + (e.stack || '').split('\n')[1]); } g.drawImage(cv, gap + j * (2 * w + gap) + k * w, cab); });
        g.fillStyle = '#fff'; g.font = 'bold 22px Oswald'; g.fillText('P' + String(n).padStart(2, '0') + '  ' + ta.toFixed(1) + ' / ' + tb.toFixed(1) + 's', gap + j * (2 * w + gap) + 6, 25);
      });
      return [fo.toDataURL('image/jpeg', .85), res];
    }, lote, esc);
    if (res.length) console.log(res.join('\n'));
    fs.writeFileSync(path.join(pasta, `folha_${String(lote[0][0]).padStart(2, '0')}-${String(lote[lote.length - 1][0]).padStart(2, '0')}.jpg`), Buffer.from(url.split(',')[1], 'base64'));
  }
  console.log('planos', info.length, 'fim', info[info.length - 1].fim, erros.length ? 'ERROS: ' + erros.length : 'sem erros');
  await b.close();
})();

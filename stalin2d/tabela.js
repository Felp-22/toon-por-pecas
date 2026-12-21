// Gera a tabela narração → ação (PLANO.md) a partir dos comentários dos planos e dos tempos da voz.
const fs = require('fs'); global.window = {}; eval(fs.readFileSync('tempos.js', 'utf8')); const T = window.TEMPOS;
const src = ['planos_a.js', 'planos_b.js', 'planos_c.js'].map(f => fs.readFileSync(f, 'utf8')).join('\n');
const re = /\{ \/\/ (\d+) — (.*)\n\s*(?:de: (\[(\d+), (\d+)\]|\d+)|inicio: ([\d.]+))([^\n]*)/g;
const extra = l => ({ trans: ((l.match(/trans: '(\w+)'/) || [])[1]) || 'corte', tarja: ((l.match(/tarja: \['([^']*)', '([^']*)'\]/) || [])[2]) || '' });
const linhas = []; let m;
while ((m = re.exec(src))) {
  let s, fala;
  if (m[6]) { s = +m[6]; fala = '(sem voz: placa final)'; }
  else { const n = m[4] ? +m[4] : +m[3], i = m[4] ? +m[5] : 0; s = T.frases[n - 1].palavras[i].s; fala = null; linhas.push({ k: +m[1], n, i }); }
  linhas[linhas.length - 1] && !m[6] ? Object.assign(linhas[linhas.length - 1], { s, acao: m[2], ...extra(m[7]) }) : linhas.push({ k: +m[1], s, acao: m[2], ...extra(m[7]), fala });
}
const pal = []; T.frases.forEach((f, n) => f.palavras.forEach((p, i) => pal.push({ n: n + 1, i, w: p.w, s: p.s })));
const out = ['| # | tempo | fala (voz) | o que se vê (câmera e ação) | entrada | rótulo da tarja |', '|---|---|---|---|---|---|'];
linhas.forEach((l, j) => {
  const fim = linhas[j + 1] ? linhas[j + 1].s : (T.duracao + 1.9);
  const fala = l.fala || pal.filter(p => p.s >= l.s - .01 && p.s < fim - .01).map(p => p.w).join(' ');
  out.push(`| ${l.k} | ${l.s.toFixed(2)}–${fim.toFixed(2)} | ${fala} | ${l.acao} | ${l.trans} | ${l.tarja} |`);
});
fs.writeFileSync('../PLANO.md', '# Pinochet (Chile) v6: tabela narração → ação\n\nVoz nova (eleven_v4, gerada uma vez). Gancho: o Estádio Nacional de Santiago vira prisão em setembro de 1973; a arquibancada onde você torcia vira cela (a coluna fala mostra as palavras como a voz pronuncia: "Pinochê", "Víctor Rara"). Entrada = como o plano entra: chicote/zoom/flash com "vupt", corte = corte seco. 45 planos; o 45 é a placa final (92,77–96,95 s), depois vem o CTA de seguir (3,1 s).\n\n' + out.join('\n') + '\n');
console.log(linhas.length, 'planos');

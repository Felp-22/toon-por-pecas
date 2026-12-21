// Tabela narração → ação do Stálin 2D (PLANO.md) a partir dos comentários dos planos e dos tempos da voz.
const fs = require('fs'); global.window = {}; eval(fs.readFileSync('tempos.js', 'utf8')); const T = window.TEMPOS;
const src = fs.readFileSync('planos_stalin.js', 'utf8');
const norm = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]/g, '');
const achar = (n, txt) => { const i = T.frases[n - 1].palavras.findIndex(p => norm(p.w) === norm(txt)); if (i < 0) throw new Error(`palavra ${txt} na frase ${n}`); return i; };
const re = /\{ \/\/ (\d+) — (.*)\n\s*de: (?:\[(\d+), (\d+)\]|PW\((\d+), '([^']+)'\)|(\d+))([^\n]*)/g;
const linhas = []; let m;
while ((m = re.exec(src))) {
  const n = +(m[3] || m[5] || m[7]), i = m[3] ? +m[4] : m[5] ? achar(n, m[6]) : 0, resto = m[8];
  const ini = (resto.match(/inicio: ([\d.]+)/) || [])[1];
  linhas.push({ k: +m[1], s: ini ? +ini : T.frases[n - 1].palavras[i].s, acao: m[2],
    trans: ((resto.match(/trans: '(\w+)'/) || [])[1]) || 'corte', tarja: ((resto.match(/tarja: \[[^,]*, '([^']*)'\]/) || [])[1]) || '' });
}
const pal = []; T.frases.forEach((f, n) => f.palavras.forEach((p, i) => pal.push({ w: p.w, s: p.s })));
const out = ['| # | tempo (s) | fala (voz) | o que se vê (câmera e ação) | entrada | rótulo da tarja |', '|---|---|---|---|---|---|'];
linhas.forEach((l, j) => {
  const fim = linhas[j + 1] ? linhas[j + 1].s : 1921 / 30;
  const fala = pal.filter(p => p.s >= l.s - .13 && p.s < fim - .13).map(p => p.w).join(' ');
  out.push(`| ${l.k} | ${l.s.toFixed(2)}–${fim.toFixed(2)} | ${fala} | ${l.acao} | ${l.trans} | ${l.tarja} |`);
});
fs.writeFileSync('PLANO.md', '# Stálin (URSS, 1937) em 2D: tabela narração → ação\n\nVoz aprovada (r8 + cauda do CTA), não regravada. O plano começa 0,12 s antes da palavra de corte. Entrada: chicote/zoom/flash (0,26 s, com "vupt"/flash) ou corte seco. Plano 2 entra em 5,10 s (depois da trava da roleta em 4,567 s).\n\n' + out.join('\n') + '\n');
console.log(linhas.length, 'planos');

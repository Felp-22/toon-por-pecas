// Gera a tabela narração → ação (PLANO.md) a partir dos comentários dos planos e dos tempos da voz.
const fs = require('fs'); global.window = {}; eval(fs.readFileSync('tempos.js', 'utf8')); const T = window.TEMPOS;
const src = ['planos_vargas.js'].map(f => fs.readFileSync(f, 'utf8')).join('\n');
const re = /\{ \/\/ (\d+) — (.*?)\r?\n\s*(?:de: (\[(\d+), (\d+)\]|\d+)|inicio: ([\d.]+))([^\n]*)/g;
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
  const fim = linhas[j + 1] ? linhas[j + 1].s : T.duracao;
  const fala = l.fala || pal.filter(p => p.s >= l.s - .01 && p.s < fim - .01).map(p => p.w).join(' ');
  out.push(`| ${l.k} | ${l.s.toFixed(2)}–${fim.toFixed(2)} | ${fala} | ${l.acao} | ${l.trans} | ${l.tarja} |`);
});
fs.writeFileSync('PLANO.md', '# Getúlio Vargas (Brasil) 2D: tabela narração → ação\n\nVoz aprovada (a mesma do vídeo atual, sem regravar). Gancho: roleta de ditadores do século XX que trava no quadro 94 (3,133 s), quando a voz começa "Getúlio" (3,151 s). Entrada = como o plano entra: chicote/zoom/flash com "vupt"; corte = corte seco. 38 planos; o 38 é o CTA de seguir até o último quadro.\n\n' + out.join('\n') + '\n');
console.log(linhas.length, 'planos');

/* Tempos do caso cartucho: palavras da narração já gravada (v antiga) + pausas da montagem antiga -> tempo do vídeo.
   O áudio (mix.wav) é a mixagem antiga, então os tempos têm que ser exatamente estes. Uso: node casos/cartucho/ferramentas/gerar_narracao.mjs */
import fs from 'node:fs';
const d = new URL('../narracao/', import.meta.url);
const pal = JSON.parse(fs.readFileSync(new URL('palavras_v_antiga.json', d), 'utf8'));
const pausas = JSON.parse(fs.readFileSync(new URL('montagem.json', d), 'utf8')).pausas_depois_da_frase;
const sons = JSON.parse(fs.readFileSync(new URL('sons_v_antiga.json', d), 'utf8'));
const nf = Math.max(...pal.map(w => w.f)); const off = {}; let acc = 0;
for (let f = 1; f <= nf; f++) { off[f] = acc; acc += pausas[f] || 0; }
const palavras = pal.map(w => ({ w: w.w, s: +(w.s + off[w.f]).toFixed(3), e: +(w.e + off[w.f]).toFixed(3), f: w.f }));
const frases = []; for (let f = 1; f <= nf; f++) { const l = palavras.filter(p => p.f === f); frases.push({ f, s: l[0].s, e: l[l.length - 1].e, texto: l.map(p => p.w).join(' ') }); }
const duracao = sons.duracao;
fs.writeFileSync(new URL('tempos.json', d), JSON.stringify({ duracao, frases, palavras, sons: sons.sons.sort((a, b) => a.t - b.t) }, null, 1));
for (const f of frases) console.log(f.f, f.s.toFixed(2), f.e.toFixed(2), f.texto);
console.log('duração', duracao);
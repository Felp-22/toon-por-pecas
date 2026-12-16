/* Tempos do caso sifão: alinhamento da ElevenLabs (letra a letra) -> palavras e frases no tempo do vídeo.
   Cada frase (bloco separado por linha em branco no roteiro) ganha uma pausa depois (PAUSAS, em s); o vídeo começa
   com INICIO s de silêncio. Também junta números falados por extenso numa palavra só da legenda ("1775", "5 cm").
   Uso: node casos/sifao/ferramentas/gerar_narracao.mjs audio=E:/Trabalho/video-09-sifao-toon/audio */
import fs from 'node:fs'; import path from 'node:path';
const a = Object.fromEntries(process.argv.slice(2).map(x => x.split('=')));
const al = JSON.parse(fs.readFileSync(path.join(a.audio, 'alinhamento.json'), 'utf8'));
const ch = al.characters, st = al.character_start_times_seconds, en = al.character_end_times_seconds;
const INICIO = 0.15, PAUSA = 0.55, PAUSAS = { 9: 0.8, 10: 0.7, 12: 0.8, 15: 0.7 }, FIM = 1.6;
const words = []; let cur = null, f = 1;
for (let i = 0; i < ch.length; i++) { const c = ch[i];
  if (c === '\n' && i > 0 && ch[i - 1] === '\n') f++;
  if (/\s/.test(c)) { if (cur) { words.push(cur); cur = null; } continue; }
  if (!cur) cur = { w: '', s: st[i], e: en[i], f }; cur.w += c; cur.e = en[i]; }
if (cur) words.push(cur);
const nf = f; const fr = {}; for (const w of words) { (fr[w.f] = fr[w.f] || { s: w.s, e: w.e }).e = w.e; }
/* cortes da voz: no meio do silêncio entre frases (a mixagem usa os mesmos cortes) */
const cortes = [0]; for (let k = 1; k < nf; k++) cortes.push((fr[k].e + fr[k + 1].s) / 2);
const desloc = {}; let acc = INICIO; for (let k = 1; k <= nf; k++) { desloc[k] = acc; acc += PAUSAS[k] ?? PAUSA; }
let pal = words.map(w => ({ w: w.w, s: +(w.s + desloc[w.f]).toFixed(3), e: +(w.e + desloc[w.f]).toFixed(3), f: w.f }));
const junta = (seq, novo) => { for (let i = 0; i + seq.length <= pal.length; i++) {
  if (seq.every((s, j) => pal[i + j].w.toLowerCase().replace(/[.,]/g, '') === s)) { const ult = pal[i + seq.length - 1];
    pal.splice(i, seq.length, { w: novo + (/[.,]$/.test(ult.w) ? ult.w.slice(-1) : ''), s: pal[i].s, e: ult.e, f: pal[i].f }); } } };
junta(['mil', 'setecentos', 'e', 'setenta', 'e', 'cinco'], '1775'); junta(['cinco', 'centímetros'], '5cm');
const frases = []; for (let k = 1; k <= nf; k++) { const l = pal.filter(p => p.f === k); frases.push({ f: k, s: l[0].s, e: l[l.length - 1].e, texto: l.map(p => p.w).join(' ') }); }
const segs = []; for (let k = 1; k <= nf; k++) segs.push({ f: k, de: cortes[k - 1], ate: k < nf ? cortes[k] : null, em: +(cortes[k - 1] + desloc[k]).toFixed(4) });
const duracao = +(frases[nf - 1].e + FIM).toFixed(2);
fs.writeFileSync(new URL('../narracao/tempos.json', import.meta.url), JSON.stringify({ duracao, frases, palavras: pal, segmentosVoz: segs }, null, 1));
for (const x of frases) console.log(x.f, x.s.toFixed(2), x.e.toFixed(2), x.texto);
console.log('duração', duracao);
console.log(pal.map(p => `${p.w}@${p.s.toFixed(2)}`).join(' '));

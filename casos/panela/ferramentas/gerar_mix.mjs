/* Mixagem do caso panela: voz cortada por frase (com as pausas de narracao/tempos.json) + efeitos nos tempos de
   takes/eventos.js. Tudo com ffmpeg (adelay + amix sem normalizar + limitador). Nada é gerado de novo na ElevenLabs.
   A duração é presa na saída (-t): apad sem fim + atrim deixou o ffmpeg escrevendo um wav sem fim (38 GB em 2 min).
   Uso: node casos/panela/ferramentas/gerar_mix.mjs audio=E:/Trabalho/video-10-panela-toon/audio */
import fs from 'node:fs'; import path from 'node:path'; import { spawnSync } from 'node:child_process';
import { SONS } from '../takes/eventos.js';
const a = Object.fromEntries(process.argv.slice(2).map(x => x.split('=')));
const tempos = JSON.parse(fs.readFileSync(new URL('../narracao/tempos.json', import.meta.url), 'utf8'));
const ent = ['-y', '-loglevel', 'error', '-i', path.join(a.audio, 'voz.mp3')];
const efeitos = [...new Set(SONS.map(s => s[1]))]; efeitos.forEach(e => ent.push('-i', path.join(a.audio, 'efeitos', e + '.mp3')));
const f = []; const segs = tempos.segmentosVoz; const mix = [];
f.push(`[0:a]aresample=44100,aformat=channel_layouts=stereo,asplit=${segs.length}${segs.map((_, i) => `[v${i}]`).join('')}`);
segs.forEach((s, i) => { const fim = s.ate == null ? '' : `:end=${s.ate}`; const ms = Math.round(s.em * 1000);
  const saidaFade = s.ate == null ? '' : `,afade=t=out:st=${(s.ate - s.de - 0.02).toFixed(3)}:d=0.02`;
  f.push(`[v${i}]atrim=start=${s.de}${fim},asetpts=PTS-STARTPTS,afade=t=in:d=0.01${saidaFade},adelay=${ms}|${ms}[vs${i}]`); mix.push(`[vs${i}]`); });
efeitos.forEach((e, k) => { const usos = SONS.filter(s => s[1] === e);
  f.push(`[${k + 1}:a]aresample=44100,aformat=channel_layouts=stereo,asplit=${usos.length}${usos.map((_, j) => `[e${k}_${j}]`).join('')}`);
  usos.forEach(([t, , vol], j) => { const ms = Math.round(t * 1000); f.push(`[e${k}_${j}]volume=${vol},adelay=${ms}|${ms}[es${k}_${j}]`); mix.push(`[es${k}_${j}]`); }); });
f.push(`${mix.join('')}amix=inputs=${mix.length}:normalize=0:dropout_transition=0:duration=longest,volume=1.5,alimiter=limit=0.95,apad[out]`);
const saida = path.join(a.audio, 'mix.wav');
const r = spawnSync('ffmpeg', [...ent, '-filter_complex', f.join(';'), '-map', '[out]', '-t', String(tempos.duracao), '-ar', '44100', '-ac', '2', saida], { stdio: 'inherit' });
if (r.status !== 0) throw new Error('ffmpeg falhou');
console.log('mix ok', saida, tempos.duracao + 's', SONS.length, 'efeitos');

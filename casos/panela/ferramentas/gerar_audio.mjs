/* Voz e efeitos do caso panela, gerados UMA vez na ElevenLabs. Não regera o que já existe.
   Uso: node casos/panela/ferramentas/gerar_audio.mjs chave=<arquivo da chave> saida=E:/Trabalho/video-10-panela-toon/audio
   Saída: voz.mp3, alinhamento.json (tempo de cada letra) e efeitos/<nome>.mp3. */
import fs from 'node:fs'; import path from 'node:path';
const a = Object.fromEntries(process.argv.slice(2).map(x => x.split('=')));
const KEY = fs.readFileSync(a.chave, 'utf8').trim(), OUT = a.saida, VOZ = 'r3KkFedJ4n8aabIZ0RFQ';
fs.mkdirSync(path.join(OUT, 'efeitos'), { recursive: true });
const texto = fs.readFileSync(new URL('../narracao/roteiro.txt', import.meta.url), 'utf8').trim().replace(/\r/g, '');
const post = (url, body) => fetch(url, { method: 'POST', headers: { 'xi-api-key': KEY, 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
if (!fs.existsSync(path.join(OUT, 'voz.mp3'))) {
  const r = await post(`https://api.elevenlabs.io/v1/text-to-speech/${VOZ}/with-timestamps?output_format=mp3_44100_128`, {
    text: texto, model_id: 'eleven_v4', voice_settings: { stability: 0.45, similarity_boost: 0.8, style: 0.25, use_speaker_boost: true, speed: 1.08 } });
  if (!r.ok) { console.log('ERRO voz', r.status, (await r.text()).slice(0, 300)); process.exit(r.status === 401 || r.status === 402 ? 2 : 1); }
  const j = await r.json(); fs.writeFileSync(path.join(OUT, 'voz.mp3'), Buffer.from(j.audio_base64, 'base64'));
  fs.writeFileSync(path.join(OUT, 'alinhamento.json'), JSON.stringify(j.alignment)); console.log('voz ok');
}
const EF = {
  pop: ['A small cartoon pop, a part appearing, soft cute pop, very short', 0.5],
  whoosh: ['Quick soft airy whoosh transition, subtle', 0.5],
  corte: ['A clean cartoon slicing swoosh, something being cut in half, metallic shing', 0.8],
  fogo: ['Gas stove burner clicking and igniting, soft whoosh of blue flame', 1.2],
  fervura: ['Water boiling inside a closed metal pot, bubbling, muffled', 2.0],
  chiado: ['Steam hissing out of a small hole, steady pressure cooker hiss', 1.5],
  chacoalha: ['Pressure cooker weight rattling and jiggling on top of the lid with steam hiss', 2.0],
  entope: ['A soft wet clogging squelch, a small hole being plugged by foam', 0.7],
  pino: ['A small metal safety pin popping up with a quick burst of steam', 0.8],
  borracha: ['Rubber gasket squeezing out with a strong burst of steam from the side of a pot', 1.2],
  trava: ['A solid mechanical click of a lock engaging, short', 0.5],
  tampa: ['Twisting a metal pot lid against resistance, it does not turn, short grind', 0.8],
  abre: ['A pressure cooker lid twisting open easily, light metal slide, soft', 0.8],
  erro: ['Short low error buzzer, double beep', 0.6],
  certo: ['Friendly short positive ding, single chime', 0.5],
};
for (const [nome, [txt, dur]] of Object.entries(EF)) {
  const arq = path.join(OUT, 'efeitos', nome + '.mp3'); if (fs.existsSync(arq) && fs.statSync(arq).size > 1000) continue;
  const r = await post('https://api.elevenlabs.io/v1/sound-generation?output_format=mp3_44100_128', { text: txt, duration_seconds: dur, prompt_influence: 0.6 });
  if (!r.ok) { console.log('ERRO', nome, r.status, (await r.text()).slice(0, 200)); if (r.status === 401 || r.status === 402) process.exit(2); continue; }
  fs.writeFileSync(arq, Buffer.from(await r.arrayBuffer())); console.log('ok', nome);
}
fs.writeFileSync(path.join(OUT, 'efeitos', 'pedidos.json'), JSON.stringify(Object.fromEntries(Object.entries(EF).map(([k, v]) => [k, v[0]])), null, 1));
console.log('fim');

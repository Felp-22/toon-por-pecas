/* Voz e efeitos do caso sifão, gerados UMA vez na ElevenLabs. Não regera o que já existe.
   Uso: node casos/sifao/ferramentas/gerar_audio.mjs chave=<arquivo da chave> saida=E:/Trabalho/video-09-sifao-toon/audio
   Saída: voz.mp3, alinhamento.json (tempo de cada letra) e efeitos/<nome>.mp3. */
import fs from 'node:fs'; import path from 'node:path';
const a = Object.fromEntries(process.argv.slice(2).map(x => x.split('=')));
const KEY = fs.readFileSync(a.chave, 'utf8').trim(), OUT = a.saida, VOZ = 'r3KkFedJ4n8aabIZ0RFQ';
fs.mkdirSync(path.join(OUT, 'efeitos'), { recursive: true });
const texto = fs.readFileSync(new URL('../narracao/roteiro.txt', import.meta.url), 'utf8').trim().replace(/\r/g, '');
const post = (url, body) => fetch(url, { method: 'POST', headers: { 'xi-api-key': KEY, 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
if (!fs.existsSync(path.join(OUT, 'voz.mp3'))) {
  const r = await post(`https://api.elevenlabs.io/v1/text-to-speech/${VOZ}/with-timestamps?output_format=mp3_44100_128`, {
    text: texto, model_id: 'eleven_multilingual_v2', voice_settings: { stability: 0.45, similarity_boost: 0.8, style: 0.25, use_speaker_boost: true, speed: 1.08 } });
  if (!r.ok) { console.log('ERRO voz', r.status, (await r.text()).slice(0, 300)); process.exit(r.status === 401 || r.status === 402 ? 2 : 1); }
  const j = await r.json(); fs.writeFileSync(path.join(OUT, 'voz.mp3'), Buffer.from(j.audio_base64, 'base64'));
  fs.writeFileSync(path.join(OUT, 'alinhamento.json'), JSON.stringify(j.alignment)); console.log('voz ok');
}
const EF = {
  pop: ['A small cartoon pop, a part appearing, soft cute pop, very short', 0.5],
  ralo: ['Water draining from a bathroom sink down the pipe, gurgling swirl, close up', 2.0],
  pinga: ['A few last drops of water settling inside a pipe, small soft gurgle', 0.8],
  bolhas: ['Bubbles of gas rising and blubbing in a pipe, low wet bubbling', 1.5],
  bate: ['A soft cartoon bonk, something bouncing off a water surface, short', 0.5],
  papel: ['An old parchment paper being unrolled, dry crinkle', 1.0],
  evapora: ['Very soft gentle steam hiss, slow evaporation, quiet', 2.0],
  fedor: ['Cartoon stink sound, wobbly comedic smell effect, short', 1.0],
  agua: ['Pouring a glass of water into a floor drain, splash and gurgle', 1.5],
  succao: ['Strong slurping suction of water being sucked down a drain pipe', 1.2],
  descida: ['A large rush of water falling down a vertical pipe, whoosh of water', 1.5],
  ar: ['Air rushing into a pipe from above, soft airy whoosh', 1.0],
  whoosh: ['Quick soft airy whoosh transition, subtle', 0.5],
  erro: ['Short low error buzzer, double beep', 0.6],
  certo: ['Friendly short positive ding, single chime', 0.5],
  calendario: ['Calendar pages flipping quickly, paper flutter', 1.0],
};
for (const [nome, [txt, dur]] of Object.entries(EF)) {
  const arq = path.join(OUT, 'efeitos', nome + '.mp3'); if (fs.existsSync(arq) && fs.statSync(arq).size > 1000) continue;
  const r = await post('https://api.elevenlabs.io/v1/sound-generation?output_format=mp3_44100_128', { text: txt, duration_seconds: dur, prompt_influence: 0.6 });
  if (!r.ok) { console.log('ERRO', nome, r.status, (await r.text()).slice(0, 200)); if (r.status === 401 || r.status === 402) process.exit(2); continue; }
  fs.writeFileSync(arq, Buffer.from(await r.arrayBuffer())); console.log('ok', nome);
}
fs.writeFileSync(path.join(OUT, 'efeitos', 'pedidos.json'), JSON.stringify(Object.fromEntries(Object.entries(EF).map(([k, v]) => [k, v[0]])), null, 1));
console.log('fim');

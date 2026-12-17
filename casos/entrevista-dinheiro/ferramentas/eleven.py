"""Chamadas à ElevenLabs para o caso (a chave é lida do arquivo e nunca é mostrada).
Uso:
  python -I eleven.py <chave> desenhar <saida_dir> "<descricao>" "<texto 100-1000 car.>"   -> previas .mp3 + ids.json
  python -I eleven.py <chave> salvar <generated_voice_id> "<nome>" "<descricao>"             -> imprime voice_id
  python -I eleven.py <chave> falar <voice_id> <arquivo_falas.json> <saida_dir>               -> fNN.mp3 + fNN.json (tempos por letra)
  python -I eleven.py <chave> efeito "<descricao>" <duracao_s> <saida.mp3> [influencia=0.5] [loop=0]
Falas: lista de {"id","texto","velocidade"}; cada fala é gerada uma vez (pula se o arquivo já existe)."""
import sys, json, base64, urllib.request, pathlib
k = pathlib.Path(sys.argv[1]).read_text().strip(); cmd = sys.argv[2]; API = 'https://api.elevenlabs.io'
def post(path, body, raw=False):
    r = urllib.request.Request(API + path, data=json.dumps(body).encode(), headers={'xi-api-key': k, 'Content-Type': 'application/json'}, method='POST')
    try: resp = urllib.request.urlopen(r, timeout=300)
    except urllib.error.HTTPError as e: print('erro', e.code, e.read().decode()[:400]); sys.exit(1)
    return resp.read() if raw else json.load(resp)
if cmd == 'desenhar':
    out = pathlib.Path(sys.argv[3]); out.mkdir(parents=True, exist_ok=True)
    d = post('/v1/text-to-voice/design', {'voice_description': sys.argv[4], 'text': sys.argv[5], 'model_id': 'eleven_ttv_v4'})
    ids = []
    for i, p in enumerate(d['previews']):
        (out / f'previa{i}.mp3').write_bytes(base64.b64decode(p['audio_base_64'])); ids.append(p['generated_voice_id'])
    (out / 'ids.json').write_text(json.dumps(ids)); print(len(ids), 'previas')
elif cmd == 'salvar':
    d = post('/v1/text-to-voice', {'generated_voice_id': sys.argv[3], 'voice_name': sys.argv[4], 'voice_description': sys.argv[5]}); print(d['voice_id'])
elif cmd == 'falar':
    vid = sys.argv[3]; falas = json.loads(pathlib.Path(sys.argv[4]).read_text(encoding='utf-8')); out = pathlib.Path(sys.argv[5]); out.mkdir(parents=True, exist_ok=True)
    for f in falas:
        if (out / f"{f['id']}.mp3").exists(): continue
        body = {'text': f['texto'], 'model_id': 'eleven_v4', 'language_code': 'pt', 'voice_settings': {'stability': 0.5, 'similarity_boost': 0.75, 'speed': f.get('velocidade', 1.0)}}
        d = post(f'/v1/text-to-speech/{vid}/with-timestamps?output_format=mp3_44100_128', body)
        (out / f"{f['id']}.mp3").write_bytes(base64.b64decode(d['audio_base64']))
        (out / f"{f['id']}.json").write_text(json.dumps({'texto': f['texto'], 'alinhamento': d.get('alignment')}, ensure_ascii=False), encoding='utf-8'); print(f['id'], 'ok')
elif cmd == 'efeito':
    infl = float(sys.argv[6]) if len(sys.argv) > 6 else 0.5; loop = len(sys.argv) > 7 and sys.argv[7] == '1'
    a = post('/v1/sound-generation?output_format=mp3_44100_128', {'text': sys.argv[3], 'duration_seconds': float(sys.argv[4]), 'prompt_influence': infl, 'loop': loop, 'model_id': 'eleven_text_to_sound_v3'}, raw=True)
    pathlib.Path(sys.argv[5]).write_bytes(a); print('ok', len(a))

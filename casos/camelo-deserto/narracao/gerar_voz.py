"""Gera a narração inteira UMA vez na ElevenLabs, com o tempo de cada letra.
Uso: ELEVEN_KEY=... python gerar_voz.py   (a chave vem só do ambiente; nunca fica em arquivo)
Sai: voz_bruta.mp3 e voz_letras.json (tempos por letra, do próprio serviço)."""
import os, sys, json, base64, urllib.request
aqui = os.path.dirname(os.path.abspath(__file__))
if os.path.exists(os.path.join(aqui, 'voz_bruta.mp3')) and '--de-novo' not in sys.argv:
    sys.exit('voz_bruta.mp3 já existe: a voz é gerada uma vez só (use --de-novo só com roteiro novo).')
rot = json.load(open(os.path.join(aqui, 'roteiro.json'), encoding='utf-8'))
texto = ' '.join(f['pt'] for f in rot['frases'])
VOZ = 'TY3h8ANhQUsJaa0Bga5F'  # Cassio Cruz, narrador brasileiro, tom firme e direto
corpo = {'text': texto, 'model_id': 'eleven_multilingual_v2', 'language_code': 'pt',
         'voice_settings': {'stability': 0.45, 'similarity_boost': 0.8, 'style': 0.2, 'use_speaker_boost': True, 'speed': 1.15}}
req = urllib.request.Request(f'https://api.elevenlabs.io/v1/text-to-speech/{VOZ}/with-timestamps?output_format=mp3_44100_192',
                             data=json.dumps(corpo).encode('utf-8'),
                             headers={'xi-api-key': os.environ['ELEVEN_KEY'], 'Content-Type': 'application/json'})
try:
    r = json.load(urllib.request.urlopen(req, timeout=300))
except urllib.error.HTTPError as e:
    sys.exit(f'ERRO {e.code}: {e.read().decode("utf-8", "replace")[:500]}')
open(os.path.join(aqui, 'voz_bruta.mp3'), 'wb').write(base64.b64decode(r['audio_base64']))
al = r['alignment']
json.dump({'texto': texto, 'letras': al['characters'], 'inicio': al['character_start_times_seconds'], 'fim': al['character_end_times_seconds']},
          open(os.path.join(aqui, 'voz_letras.json'), 'w', encoding='utf-8'), ensure_ascii=False)
print('ok', len(texto), 'letras;', round(al['character_end_times_seconds'][-1], 2), 's')

"""Gera a narração UMA vez (ElevenLabs, eleven_v4) com o texto inteiro do ROTEIRO_PT.md e os tempos de cada caractere.
Uso: python voz.py <arquivo-da-chave> <voice_id>
Saídas em narracao/: frases.json, voz_bruta.mp3, alinhamento.json. Recusa rodar se voz_bruta.mp3 já existir."""
import json, os, re, sys, base64, urllib.request
base = os.path.join(os.path.dirname(__file__), '..', 'narracao')
if os.path.exists(os.path.join(base, 'voz_bruta.mp3')): sys.exit('voz já gerada; não gerar de novo')
linhas = open(os.path.join(base, 'ROTEIRO_PT.md'), encoding='utf-8').read().splitlines()
frases = []
for l in linhas:
    m = re.match(r'\| (F\d\d) \| ([\d.]+) \| ([\d.]+) \| (.*?) \| (.*?) \|$', l)
    if m: frases.append({'id': m[1], 'inicio': float(m[2]), 'teto': float(m[3]), 'en': m[4], 'pt': m[5]})
assert len(frases) == 36, len(frases)
texto, pos = '', []
for f in frases:
    a = len(texto); texto += f['pt']; pos.append((a, len(texto))); texto += ' '
texto = texto.strip()
for f, (a, b) in zip(frases, pos): f['ca'], f['cb'] = a, b
json.dump(frases, open(os.path.join(base, 'frases.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
chave = open(sys.argv[1]).read().strip()
corpo = {'text': texto, 'model_id': 'eleven_v4', 'language_code': 'pt',
         'voice_settings': {'stability': 0.45, 'similarity_boost': 0.8, 'style': 0.25, 'use_speaker_boost': True, 'speed': 1.08}}
req = urllib.request.Request(f'https://api.elevenlabs.io/v1/text-to-speech/{sys.argv[2]}/with-timestamps?output_format=mp3_44100_192',
                             data=json.dumps(corpo).encode(), headers={'xi-api-key': chave, 'Content-Type': 'application/json'})
try:
    r = json.load(urllib.request.urlopen(req, timeout=300))
except urllib.error.HTTPError as e:
    sys.exit(f'erro {e.code}: {e.read().decode()[:500]}')
open(os.path.join(base, 'voz_bruta.mp3'), 'wb').write(base64.b64decode(r['audio_base64']))
json.dump(r.get('alignment') or r.get('normalized_alignment'), open(os.path.join(base, 'alinhamento.json'), 'w', encoding='utf-8'), ensure_ascii=False)
print('ok', len(texto), 'caracteres')

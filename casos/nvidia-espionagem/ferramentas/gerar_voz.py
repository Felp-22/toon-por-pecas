"""Gera a narracao UMA vez na ElevenLabs (com tempos por letra) a partir de narracao/roteiro.json.
Recusa rodar de novo se a voz ja existir (regra: voz gerada uma unica vez).
Uso: python gerar_voz.py <arquivo_da_chave> <pasta narracao> <voice_id>"""
import sys, os, json, base64, requests
chave, pasta, voz = sys.argv[1], sys.argv[2], sys.argv[3]
saida = os.path.join(pasta, 'voz_bruta.mp3')
if os.path.exists(saida):
    sys.exit('A voz ja foi gerada. Nao gero de novo.')
R = json.load(open(os.path.join(pasta, 'roteiro.json'), encoding='utf-8'))
partes = []
for i, r in enumerate(R):
    partes.append(r['pt'])
    if i + 1 < len(R):
        partes.append('\n\n' if R[i + 1]['a'] - r['b'] > 1.5 else ' ')
texto = ''.join(partes)
corpo = {'text': texto, 'model_id': 'eleven_v4', 'language_code': 'pt',
         'voice_settings': {'stability': 0.4, 'similarity_boost': 0.8, 'style': 0.3,
                            'use_speaker_boost': True, 'speed': 1.1}}
h = {'xi-api-key': open(chave, encoding='utf-8').read().strip(), 'Content-Type': 'application/json'}
url = f'https://api.elevenlabs.io/v1/text-to-speech/{voz}/with-timestamps?output_format=mp3_44100_192'
r = requests.post(url, headers=h, json=corpo, timeout=300)
if r.status_code != 200:
    sys.exit(f'Erro {r.status_code}: {r.text[:400]}')
d = r.json()
open(saida, 'wb').write(base64.b64decode(d['audio_base64']))
json.dump({'texto': texto, 'voz': voz, 'modelo': 'eleven_v4', 'ajustes': corpo['voice_settings'],
           'alinhamento': d.get('alignment'), 'alinhamento_normalizado': d.get('normalized_alignment')},
          open(os.path.join(pasta, 'voz_alinhamento.json'), 'w', encoding='utf-8'), ensure_ascii=False)
print('ok', len(texto), 'caracteres')

# Gera a narração inteira UMA vez (ElevenLabs, com tempos de cada caractere). Chave lida do arquivo do cofre, nunca impressa.
import json, sys, base64, urllib.request, os
chave = open(sys.argv[1]).read().strip()
saida = sys.argv[2]
voz = sys.argv[3] if len(sys.argv) > 3 else '4XmhZ74tBbUVCXIYNMMo'   # Leonardo (1ª versão); Will = h96v1HCJtcisNNeagp0R
velocidade = float(sys.argv[4]) if len(sys.argv) > 4 else 1.1
if os.path.exists(saida + '.mp3'): sys.exit('narração já existe; não gerar de novo')
frases = json.load(open('frases.json', encoding='utf8'))
texto = '\n'.join(f[2] for f in frases)
corpo = {"text": texto, "model_id": "eleven_multilingual_v2",
         "voice_settings": {"stability": 0.45, "similarity_boost": 0.8, "style": 0.25, "use_speaker_boost": True, "speed": velocidade}}
req = urllib.request.Request(f"https://api.elevenlabs.io/v1/text-to-speech/{voz}/with-timestamps?output_format=mp3_44100_192",
    data=json.dumps(corpo).encode(), headers={"xi-api-key": chave, "Content-Type": "application/json"})
r = json.load(urllib.request.urlopen(req, timeout=300))
open(saida + '.mp3', 'wb').write(base64.b64decode(r['audio_base64']))
json.dump({"texto": texto, "alinhamento": r['alignment']}, open(saida + '_alinhamento.json', 'w', encoding='utf8'), ensure_ascii=False)
print('ok', len(texto), 'caracteres')

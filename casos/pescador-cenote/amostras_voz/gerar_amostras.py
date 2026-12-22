# Gera a MESMA frase curta com 3 vozes da biblioteca (uma vez cada). Chave lida do cofre, nunca impressa.
import sys as _s; _s.path.insert(0, r"C:\Users\felip\OpenBot\Shared\elevenlabs"); import portao_shim; portao_shim.ativar(quem='Ainda Vivo')  # portão do Orçamento: voz/efeito/música vão por eleven.pedir
import json, sys, os, urllib.request, urllib.parse
chave = open(sys.argv[1]).read().strip()
H = {'xi-api-key': chave, 'Content-Type': 'application/json'}
FRASE = 'Ele perseguiu um peixe até uma caverna submersa... e nunca mais voltou.'
VOZES = [('nassif', 'acdKA5HckGxoxxvy40dA'), ('will_suspense', 'h96v1HCJtcisNNeagp0R'), ('lucas_profundo', 'GIuLCSVfgJaUuh7hYOY8')]
def dono(vid):
    for termo in ['Nassif', 'Will', 'Lucas']:
        q = urllib.parse.urlencode(dict(page_size=100, language='pt', accent='brazilian', gender='male', search=termo))
        for v in json.load(urllib.request.urlopen(urllib.request.Request('https://api.elevenlabs.io/v1/shared-voices?' + q, headers=H), timeout=60))['voices']:
            if v['voice_id'] == vid: return v['public_owner_id'], v['name']
for nome, vid in VOZES:
    saida = f'amostra_{nome}.mp3'
    if os.path.exists(saida): print(nome, 'já existe'); continue
    corpo = {"text": FRASE, "model_id": "eleven_v4", "voice_settings": {"stability": 0.45, "similarity_boost": 0.8, "style": 0.25, "use_speaker_boost": True, "speed": 1.0}}
    def tts():
        return urllib.request.urlopen(urllib.request.Request(f'https://api.elevenlabs.io/v1/text-to-speech/{vid}?output_format=mp3_44100_192', data=json.dumps(corpo).encode(), headers=H), timeout=120).read()
    try: audio = tts()
    except urllib.error.HTTPError as e:
        print(nome, 'tts direto falhou', e.code, e.read()[:200]); dono_id, nm = dono(vid)
        urllib.request.urlopen(urllib.request.Request(f'https://api.elevenlabs.io/v1/voices/add/{dono_id}/{vid}', data=json.dumps({'new_name': nm}).encode(), headers=H), timeout=60)
        audio = tts()
    open(saida, 'wb').write(audio); print(nome, 'ok', len(audio))

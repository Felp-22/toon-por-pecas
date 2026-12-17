"""Mostra o saldo de caracteres de cada chave ElevenLabs (sem mostrar a chave).
Uso: python -I eleven_saldo.py <arquivo_da_chave> [...]"""
import sys, json, urllib.request, pathlib
for p in sys.argv[1:]:
    k = pathlib.Path(p).read_text().strip()
    try:
        r = urllib.request.urlopen(urllib.request.Request('https://api.elevenlabs.io/v1/user/subscription', headers={'xi-api-key': k}), timeout=30)
        d = json.load(r)
        print(pathlib.Path(p).name, d.get('tier'), 'usado', d.get('character_count'), 'de', d.get('character_limit'), 'voz_nova', d.get('can_use_instant_voice_cloning'))
    except Exception as e:
        print(pathlib.Path(p).name, 'erro', getattr(e, 'code', e))

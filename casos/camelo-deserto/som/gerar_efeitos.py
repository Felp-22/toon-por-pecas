"""Gera os efeitos sonoros na ElevenLabs (API de efeitos). Uso: ELEVEN_KEY=... python gerar_efeitos.py [nome ...]
A chave vem só do ambiente. Cada efeito é gerado uma vez (não refaz se o arquivo já existe)."""
import os, sys, json, urllib.request
aqui = os.path.dirname(os.path.abspath(__file__))
efeitos = json.load(open(os.path.join(aqui, 'efeitos.json'), encoding='utf-8'))
for e in efeitos:
    if sys.argv[1:] and e['nome'] not in sys.argv[1:]: continue
    saida = os.path.join(aqui, e['nome'] + '.mp3')
    if os.path.exists(saida): print('já existe', e['nome']); continue
    corpo = {'text': e['pedido'], 'duration_seconds': e['segundos'], 'prompt_influence': e.get('influencia', 0.5)}
    req = urllib.request.Request('https://api.elevenlabs.io/v1/sound-generation?output_format=mp3_44100_192', data=json.dumps(corpo).encode('utf-8'),
                                 headers={'xi-api-key': os.environ['ELEVEN_KEY'], 'Content-Type': 'application/json'})
    try: dados = urllib.request.urlopen(req, timeout=300).read()
    except urllib.error.HTTPError as err: sys.exit(f'ERRO {err.code}: {err.read().decode("utf-8", "replace")[:500]}')
    open(saida, 'wb').write(dados); print('ok', e['nome'], len(dados), 'bytes')

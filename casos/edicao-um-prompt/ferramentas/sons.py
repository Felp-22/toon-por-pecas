"""Gera cada tipo de efeito sonoro UMA vez na ElevenLabs (sound-generation) e grava em sons/<nome>.mp3.
Uso: python sons.py <arquivo_da_chave>
A chave é lida do arquivo e nunca é impressa. Um efeito que já existe não é gerado de novo."""
import json, os, sys, urllib.request
pasta = os.path.join(os.path.dirname(__file__), '..', 'sons')
TIPOS = {  # nome: (descrição em inglês para o gerador, duração em s, laço)
    'deslize': ('fast clean whoosh swish transition for a video edit, short and crisp', 0.8, False),
    'deslize_leve': ('soft subtle air whoosh, very short, gentle', 0.6, False),
    'estalo': ('soft clean user interface pop, a small bubble pop when a window appears', 0.5, False),
    'golpe': ('deep cinematic boom impact hit, short and punchy, low end', 1.2, False),
    'grunhido': ('short evil demonic growl with a low distorted rumble, horror sting', 1.3, False),
    'neon': ('neon sign flickering on with an electric buzz and zap', 1.2, False),
    'subida': ('short rising riser swell with shimmering harmonics, ending abruptly', 1.0, False),
    'brilho': ('magical shimmer sparkle chime, bright and short', 1.0, False),
    'clique': ('single computer mouse click, close and dry', 0.5, False),
    'digitacao': ('fast typing on a laptop keyboard, close', 2.0, False),
    'mensagem': ('phone text message received chime, short and pleasant', 0.6, False),
    'tique': ('rapid digital counter ticking up quickly, small clicks', 2.5, False),
    'bip_rec': ('single short high-pitched electronic beep, a video camera starting to record', 0.7, False),
    'notificacao': ('soft desktop notification chime, two notes', 0.8, False),
    'trilha': ('calm warm lo-fi piano chord progression, mellow background music, no drums, no vocals, seamless loop', 22.0, True),
}
chave = open(sys.argv[1], encoding='utf-8').read().strip()
os.makedirs(pasta, exist_ok=True)
for nome, (txt, dur, laco) in TIPOS.items():
    saida = os.path.join(pasta, nome + '.mp3')
    if os.path.exists(saida): print(nome, 'já existe'); continue
    corpo = json.dumps({'text': txt, 'duration_seconds': dur, 'prompt_influence': 0.5, 'loop': laco, 'model_id': 'eleven_text_to_sound_v2'}).encode()
    req = urllib.request.Request('https://api.elevenlabs.io/v1/sound-generation?output_format=mp3_44100_192', data=corpo, headers={'xi-api-key': chave, 'Content-Type': 'application/json'})
    try:
        with urllib.request.urlopen(req, timeout=120) as r: open(saida, 'wb').write(r.read())
        print(nome, 'ok')
    except urllib.error.HTTPError as e:
        print(nome, 'erro', e.code, e.read()[:300].decode('utf-8', 'replace'))
json.dump({k: {'descricao': v[0], 'duracao': v[1], 'laco': v[2]} for k, v in TIPOS.items()}, open(os.path.join(pasta, 'tipos.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)

"""Gera cada efeito de sons/eventos.json na ElevenLabs (sound-generation), uma vez cada.
Pula os que ja existem. Uso: python gerar_sons.py <arquivo_da_chave> <pasta sons>"""
import sys, os, json, requests, time
chave, pasta = sys.argv[1], sys.argv[2]
h = {'xi-api-key': open(chave, encoding='utf-8').read().strip(), 'Content-Type': 'application/json'}
E = json.load(open(os.path.join(pasta, 'eventos.json'), encoding='utf-8'))
os.makedirs(os.path.join(pasta, 'gerados'), exist_ok=True)
for e in E:
    arq = os.path.join(pasta, 'gerados', e['id'] + '.mp3')
    if os.path.exists(arq):
        continue
    corpo = {'text': e['prompt'], 'duration_seconds': max(0.5, e['dur']), 'prompt_influence': 0.6}
    for tent in range(3):
        r = requests.post('https://api.elevenlabs.io/v1/sound-generation?output_format=mp3_44100_128',
                          headers=h, json=corpo, timeout=120)
        if r.status_code == 200:
            open(arq, 'wb').write(r.content); print(e['id'], 'ok'); break
        print(e['id'], 'erro', r.status_code, r.text[:200]); time.sleep(3)

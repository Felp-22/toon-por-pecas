# Grava a narração inteira (ElevenLabs, com o tempo de cada caractere) em partes de até 1.150 letras, cortadas em fim de frase.
# Uma geração por parte, sempre pelo portão do Orçamento (a chave fica com ele). Velocidade 1.0: nada é acelerado, cortado nem pausado.
# Uso (dentro de narracao/): python -I ../gerar_voz.py
import json, sys, base64, os
sys.path.insert(0, r"C:\Users\felip\OpenBot\Shared\elevenlabs"); from eleven import pedir  # portão do Orçamento
VOZ, MODELO, MAX = 'acdKA5HckGxoxxvy40dA', 'eleven_v4_turbo', 1150   # Nassif
frases = [f[2] for f in json.load(open('frases.json', encoding='utf8'))]
partes, atual = [], []
alvo = len('\n'.join(frases)) / 2
for f in frases:
    if atual and (len('\n'.join(atual + [f])) > MAX or (not partes and len('\n'.join(atual)) >= alvo)): partes.append(atual); atual = []
    atual.append(f)
partes.append(atual)
assert len(partes) == 2 and all(len('\n'.join(p)) <= MAX for p in partes), [len('\n'.join(p)) for p in partes]
for i, p in enumerate(partes, 1):
    saida = f'nassif_parte{i}'
    if os.path.exists(saida + '.mp3'): print(saida, 'já existe; não gerar de novo'); continue
    texto = '\n'.join(p)
    corpo = {"text": texto, "model_id": MODELO, "voice_settings": {"stability": 0.45, "similarity_boost": 0.8, "style": 0.25, "use_speaker_boost": True, "speed": 1.0}}
    r = json.loads(pedir(f"/v1/text-to-speech/{VOZ}/with-timestamps?output_format=mp3_44100_192", corpo, quem='Ainda Vivo', video='pescador-cenote', timeout=300))
    open(saida + '.mp3', 'wb').write(base64.b64decode(r['audio_base64']))
    json.dump({"texto": texto, "frases": p, "alinhamento": r['alignment']}, open(saida + '_alinhamento.json', 'w', encoding='utf8'), ensure_ascii=False)
    print('ok', saida, len(texto), 'letras')

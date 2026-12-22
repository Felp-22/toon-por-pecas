"""Grava a narração: uma geração por voz (todas as falas da voz num texto só), com tempo por letra.
Passa pelo portão do Orçamento (nunca lê chave). Uso: python -I gravar.py [--simular]"""
import sys, json, base64, pathlib
sys.path.insert(0, r"C:\Users\felip\OpenBot\Shared\elevenlabs")
from eleven import pedir
AQUI = pathlib.Path(__file__).resolve().parent.parent / 'narracao'
sys.path.insert(0, str(AQUI))
from roteiro import FALAS
VOZES = {'R': 'TY3h8ANhQUsJaa0Bga5F',  # Cassio Cruz = Seu Tobias
         'C': 'acdKA5HckGxoxxvy40dA'}  # Nassif = Pipo
SIM = '--simular' in sys.argv
for q, voz in VOZES.items():
    destino = AQUI / f'voz_{q}.mp3'
    if destino.exists():
        print(q, 'já gravada'); continue
    texto = '\n'.join(t for p, t in FALAS if p == q)
    corpo = {'text': texto, 'model_id': 'eleven_v4_turbo', 'language_code': 'pt',
             'voice_settings': {'stability': 0.5, 'similarity_boost': 0.75, 'speed': 1.0}}
    d = pedir(f'/v1/text-to-speech/{voz}/with-timestamps?output_format=mp3_44100_192', corpo,
              quem='Entrevista Fofa', video='entrevista-dinheiro-v2', simular=SIM, saida=str(destino))
    if SIM: continue
    d = json.loads(d)
    destino.write_bytes(base64.b64decode(d['audio_base64']))
    (AQUI / f'voz_{q}.json').write_text(json.dumps({'texto': texto, 'alinhamento': d.get('alignment')}, ensure_ascii=False), encoding='utf-8')
    print(q, 'ok', len(texto), 'letras')

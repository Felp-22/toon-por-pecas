"""Gera a narração UMA vez (ElevenLabs, com tempos por letra).
Uso: python gerar_voz.py <arquivo_da_chave>
Lê as frases de ROTEIRO_PT.md, grava saida/audio/voz.mp3 e narracao/alinhamento.json.
Recusa rodar de novo se a voz já existir (a voz é gerada uma vez só)."""
import json, re, sys, base64, urllib.request, pathlib

CASO = pathlib.Path(__file__).resolve().parent.parent
VOZ_ID = 'bOfmGBubwU6YlrKXeRkh'  # Cicero - Conversacional
MODELO = 'eleven_multilingual_v2'

def frases():
    out = []
    for linha in (CASO / 'ROTEIRO_PT.md').read_text(encoding='utf-8').splitlines():
        m = re.match(r'^\|\s*(\d+)\s*\|\s*([\d,]+)\s*\|[^|]*\|\s*([^|]+?)\s*\|', linha)
        if m:
            out.append({'n': int(m.group(1)), 'inicio': float(m.group(2).replace(',', '.')), 'texto': m.group(3).replace('**', '')})
    return out

def main():
    mp3 = CASO / 'saida' / 'audio' / 'voz.mp3'
    if mp3.exists():
        sys.exit('a voz já foi gerada; não gero de novo')
    fr = frases()
    assert len(fr) == 33, len(fr)
    texto = ''
    for f in fr:
        if texto: texto += ' '
        f['de'] = len(texto); texto += f['texto']; f['ate'] = len(texto)
    chave = pathlib.Path(sys.argv[1]).read_text().strip()
    corpo = json.dumps({'text': texto, 'model_id': MODELO,
                        'voice_settings': {'stability': 0.45, 'similarity_boost': 0.8, 'style': 0.35, 'use_speaker_boost': True, 'speed': 1.1}}).encode()
    req = urllib.request.Request(f'https://api.elevenlabs.io/v1/text-to-speech/{VOZ_ID}/with-timestamps?output_format=mp3_44100_192',
                                 data=corpo, headers={'xi-api-key': chave, 'Content-Type': 'application/json'})
    with urllib.request.urlopen(req, timeout=300) as r:
        res = json.loads(r.read())
    mp3.parent.mkdir(parents=True, exist_ok=True)
    mp3.write_bytes(base64.b64decode(res['audio_base64']))
    al = res['alignment']
    (CASO / 'narracao').mkdir(exist_ok=True)
    json.dump({'texto': texto, 'frases': fr, 'letras': al['characters'], 'inicio': al['character_start_times_seconds'],
               'fim': al['character_end_times_seconds'], 'voz': VOZ_ID, 'modelo': MODELO, 'velocidade': 1.1},
              open(CASO / 'narracao' / 'alinhamento.json', 'w', encoding='utf-8'), ensure_ascii=False)
    print('ok', len(texto), 'letras', round(al['character_end_times_seconds'][-1], 2), 's')

main()

"""Gera UMA vez a narração do trecho (frases 1 a 8, ~16 s) na voz aprovada Cassio Cruz,
sempre pelo portão único Shared/elevenlabs/eleven.py (ele confere saldo, teto e registra o gasto).
Uso: python ferramentas/gerar_voz_trecho.py [--simular]
Grava saida/audio/voz_trecho.mp3 e narracao/alinhamento_trecho.json. Recusa rodar de novo."""
import json, sys, base64, pathlib

sys.path.insert(0, r'C:\Users\felip\OpenBot\Shared\elevenlabs')
from eleven import pedir  # noqa: E402

CASO = pathlib.Path(__file__).resolve().parent.parent
VOZ_ID = 'TY3h8ANhQUsJaa0Bga5F'  # Cassio Cruz (voz aprovada pelo Felipe, 20/12)
MODELO = 'eleven_v4_turbo'
N_FRASES = 8  # o trecho vai até 16,3 s


def main():
    simular = '--simular' in sys.argv
    mp3 = CASO / 'saida' / 'audio' / 'voz_trecho.mp3'
    if mp3.exists() and not simular:
        sys.exit('a voz do trecho já foi gerada; não gero de novo')
    fr = json.load(open(CASO / 'narracao' / 'alinhamento.json', encoding='utf-8'))['frases'][:N_FRASES]
    texto = ''
    for f in fr:
        if texto: texto += ' '
        f['de'] = len(texto); texto += f['texto']; f['ate'] = len(texto)
    corpo = {'text': texto, 'model_id': MODELO,
             'voice_settings': {'stability': 0.45, 'similarity_boost': 0.8, 'style': 0.3, 'use_speaker_boost': True, 'speed': 1.1}}
    res = pedir(f'/v1/text-to-speech/{VOZ_ID}/with-timestamps?output_format=mp3_44100_192', corpo,
                quem='Rua Mashallah', video='ouro-enterrado-trecho', simular=simular, saida=str(mp3))
    if simular:
        print(len(texto), 'letras'); return
    res = json.loads(res)
    mp3.parent.mkdir(parents=True, exist_ok=True)
    mp3.write_bytes(base64.b64decode(res['audio_base64']))
    al = res['alignment']
    json.dump({'texto': texto, 'frases': fr, 'letras': al['characters'], 'inicio': al['character_start_times_seconds'],
               'fim': al['character_end_times_seconds'], 'voz': VOZ_ID, 'modelo': MODELO, 'velocidade': 1.1},
              open(CASO / 'narracao' / 'alinhamento_trecho.json', 'w', encoding='utf-8'), ensure_ascii=False)
    print('ok', len(texto), 'letras', round(al['character_end_times_seconds'][-1], 2), 's')


main()

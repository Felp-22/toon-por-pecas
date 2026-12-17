"""Consultas de leitura na ElevenLabs (sem mostrar a chave).
Uso: python -I eleven_info.py <arquivo_da_chave> modelos
     python -I eleven_info.py <arquivo_da_chave> vozes "<busca>" [idioma]
     python -I eleven_info.py <arquivo_da_chave> minhas"""
import sys, json, urllib.request, urllib.parse, pathlib
k = pathlib.Path(sys.argv[1]).read_text().strip(); cmd = sys.argv[2]
def get(url):
    return json.load(urllib.request.urlopen(urllib.request.Request(url, headers={'xi-api-key': k}), timeout=60))
if cmd == 'modelos':
    for m in get('https://api.elevenlabs.io/v1/models'):
        print(m['model_id'], '|', m.get('name'), '| pt' if any(l.get('language_id') == 'pt' for l in m.get('languages', [])) else '', '| speed' if m.get('can_use_speaker_boost') is not None else '', '| max', m.get('maximum_text_length_per_request'))
elif cmd == 'vozes':
    q = {'page_size': 40, 'search': sys.argv[3]}
    if len(sys.argv) > 4: q['language'] = sys.argv[4]
    d = get('https://api.elevenlabs.io/v1/shared-voices?' + urllib.parse.urlencode(q))
    for v in d.get('voices', []):
        print(v['voice_id'], '|', v.get('public_owner_id', '')[:8], '|', v['name'][:40], '|', v.get('gender'), v.get('age'), v.get('accent'), v.get('language'), '|', v.get('use_case'), '|', (v.get('description') or '')[:90].replace('\n', ' '), '| uso', v.get('cloned_by_count'))
elif cmd == 'minhas':
    for v in get('https://api.elevenlabs.io/v2/voices?page_size=100')['voices']:
        print(v['voice_id'], '|', v['name'][:50], '|', v.get('category'), '|', (v.get('labels') or {}))

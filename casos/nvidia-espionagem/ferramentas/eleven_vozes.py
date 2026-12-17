"""Lista vozes da conta e da biblioteca compartilhada da ElevenLabs (sem imprimir a chave).
Uso: python eleven_vozes.py <arquivo_da_chave> [busca da biblioteca] [idioma=pt]"""
import sys, requests
h = {'xi-api-key': open(sys.argv[1], encoding='utf-8').read().strip()}
if len(sys.argv) == 2:
    for v in requests.get('https://api.elevenlabs.io/v2/voices?page_size=100', headers=h, timeout=30).json()['voices']:
        l = v.get('labels', {}); print(v['voice_id'], '|', v['name'], '|', v.get('category'), '|', l.get('gender'), l.get('age'), l.get('accent'), l.get('use_case') or l.get('use case'), l.get('descriptive'))
else:
    p = {'search': sys.argv[2], 'page_size': 30, 'gender': 'male', 'sort': 'usage_character_count_1y'}
    if len(sys.argv) > 3: p['language'] = sys.argv[3]
    for v in requests.get('https://api.elevenlabs.io/v1/shared-voices', headers=h, params=p, timeout=30).json().get('voices', []):
        print(v['voice_id'], '|', v['name'], '|', v.get('accent'), v.get('language'), v.get('age'), v.get('use_case'), v.get('descriptive'), '|', (v.get('description') or '')[:90].replace('\n', ' '), '|', v.get('public_owner_id'))

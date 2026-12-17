"""Mostra o saldo de créditos e os modelos de uma conta ElevenLabs, sem imprimir a chave.
Uso: python eleven_conta.py <arquivo_da_chave> [modelos]"""
import sys, requests
k = open(sys.argv[1], encoding='utf-8').read().strip()
h = {'xi-api-key': k}
s = requests.get('https://api.elevenlabs.io/v1/user/subscription', headers=h, timeout=30)
if s.ok:
    j = s.json(); print('plano', j.get('tier'), 'usado', j.get('character_count'), 'de', j.get('character_limit'), 'renova', j.get('next_character_count_reset_unix'))
else:
    print('erro', s.status_code, s.text[:200])
if len(sys.argv) > 2:
    m = requests.get('https://api.elevenlabs.io/v1/models', headers=h, timeout=30)
    for x in m.json():
        print(x['model_id'], '|', x.get('name'), '| pt' if any(l.get('language_id') == 'pt' for l in x.get('languages', [])) else '')

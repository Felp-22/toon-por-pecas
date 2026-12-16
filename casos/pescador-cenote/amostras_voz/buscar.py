# Busca vozes na biblioteca pública da ElevenLabs (só leitura, chave lida do cofre, nunca impressa)
import json, sys, urllib.request, urllib.parse
chave = open(sys.argv[1]).read().strip()
vistos = {}
for extra in [dict(accent='brazilian'), dict(accent='brazilian', use_cases='narrative_story'), dict(search='documentary', accent='brazilian'), dict(search='narrador'), dict(search='documentário')]:
    q = dict(page_size=100, language='pt', gender='male', sort='usage_character_count_1y', **extra)
    req = urllib.request.Request('https://api.elevenlabs.io/v1/shared-voices?' + urllib.parse.urlencode(q), headers={'xi-api-key': chave})
    for v in json.load(urllib.request.urlopen(req, timeout=60)).get('voices', []):
        vistos[v['voice_id']] = v
for v in sorted(vistos.values(), key=lambda v: -(v.get('usage_character_count_1y') or 0)):
    print(v['voice_id'], '|', v.get('name'), '|', v.get('accent'), '|', v.get('age'), '|', v.get('use_case'), '|', (v.get('descriptive') or ''), '|', (v.get('description') or '')[:110].replace('\n', ' '), '|', v.get('public_owner_id','')[:6], '|', v.get('usage_character_count_1y'))

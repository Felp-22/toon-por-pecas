# Busca vozes na biblioteca pública da ElevenLabs (só leitura, chave lida do cofre, nunca impressa)
import json, sys, urllib.request, urllib.parse
import sys; sys.path.insert(0, r"C:\Users\felip\OpenBot\Shared\elevenlabs"); from eleven import pedir  # portão do Orçamento
pass  # (chave agora fica com o portão; leitura de chave removida)
vistos = {}
for extra in [dict(accent='brazilian'), dict(accent='brazilian', use_cases='narrative_story'), dict(search='documentary', accent='brazilian'), dict(search='narrador'), dict(search='documentário')]:
    q = dict(page_size=100, language='pt', gender='male', sort='usage_character_count_1y', **extra)
    
    for v in json.loads(pedir('/v1/shared-voices?' + urllib.parse.urlencode(q), None, quem='Ainda Vivo', video='amostras_voz', timeout=60)).get('voices', []):
        vistos[v['voice_id']] = v
for v in sorted(vistos.values(), key=lambda v: -(v.get('usage_character_count_1y') or 0)):
    print(v['voice_id'], '|', v.get('name'), '|', v.get('accent'), '|', v.get('age'), '|', v.get('use_case'), '|', (v.get('descriptive') or ''), '|', (v.get('description') or '')[:110].replace('\n', ' '), '|', v.get('public_owner_id','')[:6], '|', v.get('usage_character_count_1y'))

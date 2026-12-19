"""Uma leitura da abertura. Executar explicitamente, nunca durante a montagem."""
import sys as _s; _s.path.insert(0, r"C:\Users\felip\OpenBot\Shared\elevenlabs"); import portao_shim; portao_shim.ativar(quem='História Bizarra')  # portão do Orçamento: voz/efeito/música vão por eleven.pedir
import os, json, re, base64
from pathlib import Path
import requests
p=Path('saida/sinc')
p.mkdir(exist_ok=True)
mp3,registro=p/'voz.mp3',p/'voz.json'
if mp3.exists() or registro.exists():
    raise SystemExit('A leitura já existe')
texto=' '.join(s.split('|')[-2] for s in Path('ROTEIRO_PT.md').read_text(encoding='utf8').splitlines() if '|Voz e texto|' in s)
assert texto=='Em 1907, uma cozinheira de Nova York espalhou uma febre. Sua comida matava gente.'
pedido=dict(text='[rushed] '+texto.replace('1907,','1907'),model_id='eleven_v4',language_code='pt',voice_settings=dict(speed=1.15))
res=requests.post('https://api.elevenlabs.io/v1/text-to-speech/nPczCjzI2devNBz1zQrb/with-timestamps',
                  headers={'xi-api-key':os.environ['ELEVENLABS_API_KEY']},json=pedido,timeout=90)
print(res.status_code,res.headers.get('character-cost'))
if not res.ok:
    print(res.json().get('detail',{}).get('status'))
    raise SystemExit(1)
dados=res.json()
a=dados['alignment']
mp3.write_bytes(base64.b64decode(dados['audio_base64']))
registro.write_text(json.dumps(dict(modelo=pedido['model_id'],velocidade=1.15,custo=res.headers.get('character-cost'),alinhamento=a),ensure_ascii=False),encoding='utf8')
print([(m[0],a['character_start_times_seconds'][m.start()],a['character_end_times_seconds'][m.end()-1]) for m in re.finditer(r'\S+',''.join(a['characters']))])

import sys as _s; _s.path.insert(0, r"C:\Users\felip\OpenBot\Shared\elevenlabs"); import portao_shim; portao_shim.ativar(quem='História Bizarra')  # portão do Orçamento: voz/efeito/música vão por eleven.pedir
import requests, json,os,base64
from pathlib import Path
p=Path('saida')
def gerar(nome,rota,dados):
 arq=p/(nome+'.mp3')
 if arq.exists():return
 r=requests.post('https://api.elevenlabs.io/v1/'+rota,headers={'xi-api-key':os.environ['ELEVENLABS_API_KEY']},json=dados,timeout=120)
 print(nome,r.status_code,r.headers.get('character-cost'),flush=True)
 if not r.ok:
  print(r.json().get('detail',{}).get('status'));return
 if nome=='voz':
  j=r.json()
  (p/'alinhamento.json').write_text(json.dumps(j['alignment']))
  arq.write_bytes(base64.b64decode(j['audio_base64']))
 else: arq.write_bytes(r.content)
texto=' '.join(s.split('|')[-2] for s in Path('ROTEIRO_PT.md').read_text(encoding='utf8').splitlines() if '|Voz e texto|' in s)
assert texto=='Em 1907, uma cozinheira de Nova York espalhou uma febre. Sua comida matava gente.'
gerar('voz','text-to-speech/nPczCjzI2devNBz1zQrb/with-timestamps',dict(text=texto,model_id='eleven_v4',language_code='pt',voice_settings=dict(stability=.58,similarity_boost=.77,speed=1.2)))
for nome,seg,desc in [
 ('teclas',5.5,'Sparse haunting bright music box synth chimes over a dark soft sustained analog pad, small ascending minor arpeggio, eerie historical mystery TV sting, no voices or drums'),
 ('subida',1.1,'A single reverse cymbal soft air swoosh rising from silence into a clean short bright tick at its end'),
 ('pulso',11,'A continuous 136 BPM instrumental electronic drum machine groove with bouncing octave bass and sparkling plucked keys playing an original minor key mystery motif. Strong beat from first instant, steady four on the floor, dry, crisp, no voices'),
 ('virada',.88,'Short accelerating electronic snare drum roll, tight retro drum machine fill with rapid stutter ending on a low tom, isolated')]:
 gerar(nome,'sound-generation',dict(text=desc,duration_seconds=seg,prompt_influence=.45,model_id='eleven_text_to_sound_v2'))
gerar('motivo','sound-generation',dict(text='Bright playful mysterious 1980s electronic synthesizer lead melody only, short plucked electric piano notes running up and down a minor scale, crisp staccato 8th note arpeggios at 136 BPM. No percussion, no voice.',duration_seconds=10.5,prompt_influence=.48))

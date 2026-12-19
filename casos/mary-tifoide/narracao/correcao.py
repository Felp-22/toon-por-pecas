"""Uma geração por faixa. Não executa automaticamente na montagem."""
import sys as _s; _s.path.insert(0, r"C:\Users\felip\OpenBot\Shared\elevenlabs"); import portao_shim; portao_shim.ativar(quem='História Bizarra')  # portão do Orçamento: voz/efeito/música vão por eleven.pedir
import os,sys,base64,json,requests
from pathlib import Path
p=Path('saida/retomada')
p.mkdir(exist_ok=True)
api='https://api.elevenlabs.io/v1/'
h={'xi-api-key':os.environ['ELEVENLABS_API_KEY']}
def pedir(nome,rota,config):
 arq=p/(nome+'.mp3')
 recibo=p/(nome+'.json')
 if arq.exists() or recibo.exists():raise SystemExit('Já há uma resposta local para '+nome)
 r=requests.post(api+rota,json=config,headers=h,timeout=180)
 print(nome,r.status_code,r.headers.get('character-cost'),flush=True)
 if not r.ok:
  print(str(r.json().get('detail'))[:360])
  raise SystemExit(1)
 info=dict(modelo=config['model_id'],custo=r.headers.get('character-cost'))
 if nome=='voz':
  dados=r.json()
  info.update(alinhamento=dados.get('alignment'),normalizado=dados.get('normalized_alignment'))
  audio=base64.b64decode(dados['audio_base64'])
 else:audio=r.content
 arq.write_bytes(audio)
 recibo.write_text(json.dumps(info,ensure_ascii=False),encoding='utf8')
 print('Gravado',len(audio))
if sys.argv[1]=='voz':
 m=requests.get(api+'models',headers=h,timeout=20).json()
 assert any(a['model_id']=='eleven_v4' and a['can_do_text_to_speech'] and any(l['language_id']=='pt' for l in a['languages']) for a in m)
 fala=' '.join(l.split('|')[-2] for l in Path('ROTEIRO_PT.md').read_text(encoding='utf8').splitlines() if '|Voz e texto|' in l)
 assert fala=='Em 1907, uma cozinheira de Nova York espalhou uma febre. Sua comida matava gente.'
 pedir('voz','text-to-speech/nPczCjzI2devNBz1zQrb/with-timestamps',dict(model_id='eleven_v4',text=fala,language_code='pt'))
if sys.argv[1]=='musica':
 def parte(ms,titulo,estilos):
  return dict(duration_ms=ms,text='[Instrumental '+titulo+']',positive_styles=estilos,negative_styles=['voices','singing','spoken word','orchestral score'])
 inicio=parte(5300,'Intro',['136 BPM','4/4','D minor','instrumental retro electronic mystery','three bars of sparse descending glass bell electric piano melody','quiet sinister sustained analog pad','clear high notes with a little tape delay','beatless opening under a narrator','short rising sweep in the last second'])
 tema=parte(7059,'Drop',['136 BPM','D minor','immediate full four on the floor electronic kick','driving syncopated octave synth bass','bright sharp plucked synthesizer plays a catchy eerie detective hook','tight closed hats and snappy snare on two and four','playful tension','punchy 1980s synth dance groove'])
 fim=parte(4411,'Hook variation',['136 BPM','D minor','fast gated snare fill on beat three into a downbeat','continue the dance pulse','sly plucked keyboard answer to the hook','punchy dry kick','pulsing synth bass','maintain energy to the very end'])
 pedir('musica','music',dict(model_id='music_v2_5',composition_plan={'chunks':[inicio,tema,fim]}))

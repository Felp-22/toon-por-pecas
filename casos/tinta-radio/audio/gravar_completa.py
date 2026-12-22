"""Uma gravação inteira da narração aprovada, pelo portão de voz. Não corta, não acelera, não mexe em pausa.
uso: python audio/gravar_completa.py simular|gravar [pasta da tomada]"""
import sys,os,json,base64
sys.path.insert(0,r'C:\Users\felip\OpenBot\Shared\elevenlabs')
from eleven import pedir
VOZ='TY3h8ANhQUsJaa0Bga5F'; S='saida/completo/'+(sys.argv[2]+'/' if len(sys.argv)>2 else ''); os.makedirs(S,exist_ok=True)
md=open('ROTEIRO_COMPLETO.md',encoding='utf8').read().split('## Texto da narração')[1].split('## Cenas')[0]
texto='\n\n'.join(l[2:].strip() for l in md.split('\n') if l.startswith('> '))
corpo={'text':texto,'model_id':'eleven_v4_turbo','language_code':'pt','voice_settings':{'stability':.5,'similarity_boost':.8,'speed':1.0}}
print(len(texto),'letras'); assert len(texto)<=1150 and texto.endswith('próximo.')
if sys.argv[1]=='gravar': assert not os.path.exists(S+'voz.mp3'),'já gravada'
json.dump(corpo,open('audio/fala_completa.json','w',encoding='utf8'),ensure_ascii=False,indent=1)
r=pedir(f'/v1/text-to-speech/{VOZ}/with-timestamps?output_format=mp3_44100_192',corpo,quem='História Bizarra',video='tinta-radio-completo',saida=os.path.abspath(S+'fala_resposta.json'),simular=sys.argv[1]!='gravar')
if sys.argv[1]!='gravar': print(r); sys.exit()
open(S+'fala_resposta.json','wb').write(r); d=json.loads(r); open(S+'voz.mp3','wb').write(base64.b64decode(d['audio_base64']))
a=d['alignment']; W=[];p='';t0=t1=0
for c,i,f in zip(a['characters'],a['character_start_times_seconds'],a['character_end_times_seconds']):
    if c.isspace():
        if p: W.append([p,round(t0,3),round(t1,3)]); p=''
    else:
        if not p: t0=i
        p+=c; t1=f
if p: W.append([p,round(t0,3),round(t1,3)])
json.dump(W,open(S+'palavras.json','w',encoding='utf8'),ensure_ascii=False,indent=0)
assert ''.join(w[0] for w in W)==''.join(texto.split()),'alinhamento difere do texto'
print(len(W),'palavras, fala termina em',W[-1][2])

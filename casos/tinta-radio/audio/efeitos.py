"""Um som próprio para cada ação, só pelo portão. uso: python -I efeitos.py simular|gerar [nome ...]"""
import sys,json
from pathlib import Path
sys.path.insert(0,r'C:\Users\felip\OpenBot\Shared\elevenlabs');from eleven import pedir
S=Path(__file__).resolve().parents[1]/'saida/completo/efeitos';S.mkdir(parents=True,exist_ok=True)
F=' Dry close-up recording, single sound, no music, no voice.'
E={'corrente':(.6,'Pull-chain of an old ceiling lamp being pulled, small metal bead chain and one click.'),
'passos_rua':(2,'Group of five women in leather boots walking on cobblestones at night, steady overlapping footsteps.'),
'pincel_mostrador':(.8,'Fine wet paintbrush making one short stroke on smooth metal, very soft.'),
'borra':(.8,'Frayed dry paintbrush scratching and smearing thick paint on metal.'),
'pincel_boca':(.5,'Tiny soft lip pop as a thin paintbrush is pulled out of closed lips.'),
'pincel_pote':(.8,'Paintbrush dipped in thick paint inside a small ceramic cup, ferrule tapping the rim once.'),
'dente':(.5,'One tiny tooth dropping on porcelain, small hard tick.'),
'osso':(.5,'One dry brittle snap of a small old bone, short and clean.'),
'bandeja':(.8,'Metal dental instruments rattling briefly on a steel tray.'),
'carimbo':(.6,'Heavy wooden rubber stamp slammed once on paper on a wooden desk.'),
'interruptor':(.5,'Old 1920s rotary wall light switch turned, one loud clunk.'),
'folha_sai':(.7,'One sheet of thick paper sliding quickly off a desk.'),
'folha_entra':(.7,'One sheet of thick paper placed on a desk and pressed flat by a hand.'),
'escada':(1.5,'Slow tired woman footsteps climbing old creaking wooden stairs.'),
'porta_bate':(.8,'Heavy wooden office door with glass pane slammed shut in a hallway.'),
'porta_abre':(.9,'Old wooden door handle turning and door opening gently with a small creak.'),
'tampa_fresta':(1,'Old wooden lid pried open with short stubborn wood creaks.'),
'tampa':(1.5,'Heavy old wooden coffin lid opening slowly with a long creak.'),
'risco':(.9,'Wide paintbrush making two quick wet strokes on paper.'),
'murmurio':(3,'Low murmur of a crowd inside a large wooden courtroom, distant indistinct room tone.'),
'caneta':(1.2,'Fountain pen signing a name quickly on paper.')}
quer=sys.argv[2:] or list(E);tot=0
for n in quer:
    d,p=E[n];f=S/f'{n}.mp3'
    if sys.argv[1]=='gerar' and f.exists():print('já existe',n);continue
    c={'text':p+('' if n in('passos_rua','murmurio')else F),'duration_seconds':d,'prompt_influence':.55}
    if n=='murmurio':c['text']+=' No clear words.'
    r=pedir('/v1/sound-generation?output_format=mp3_44100_192',c,quem='História Bizarra',video='tinta-radio-completo',simular=sys.argv[1]!='gerar',saida=str(f))
    if sys.argv[1]=='gerar':f.write_bytes(r);print('gerado',n,len(r))
    tot+=d
print('segundos',tot)

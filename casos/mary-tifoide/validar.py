from pathlib import Path
import subprocess,json,hashlib,psutil,time
psutil.Process().nice(psutil.IDLE_PRIORITY_CLASS)
def obter(*cmd):
 while any(p.info['name']=='cs2.exe' for p in psutil.process_iter(['name'])):time.sleep(5)
 return subprocess.check_output(cmd,creationflags=subprocess.IDLE_PRIORITY_CLASS)
from edicao import pasta, integral
sons=set()
for nome,w,h,taxa in [('final',1080,1920,60),('leve',540,960,30),('lado_a_lado',1080,1016,60)]:
 p=pasta/(nome+'.mp4')
 v,a,*extras=json.loads(obter('ffprobe','-v','error','-show_streams','-of','json',p))['streams']
 if integral and nome=='lado_a_lado':
  assert len(extras)==1 and extras[0]['tags']['language']=='eng'
  assert a['tags']['language']=='por' and a['disposition']['default']
  obter('ffmpeg','-xerror','-v','error','-threads','2','-i',p,'-map','0:v','-map','0:a','-f','null','-')
 print(nome,v['width'],v['height'],v['nb_frames'],v['duration'],a['duration'],v['r_frame_rate'],hashlib.sha256(p.read_bytes()).hexdigest())
 assert (v['width'],v['height'],v['r_frame_rate'])==(w,h,str(taxa)+'/1')
 assert int(v['nb_frames'])==round(65.3*taxa) and float(v['duration'])==float(a['duration'])==65.3
 pts=sorted(float(t) for t in obter('ffprobe','-v','error','-select_streams','v:0','-show_entries','packet=pts_time','-of','csv=p=0',p).splitlines())
 assert max(abs(t-i/taxa) for i,t in enumerate(pts))<.0001
 sons.add(obter('ffmpeg','-v','error','-i',p,'-map','0:a:0','-c','copy','-f','hash','-').decode().strip())
print(sons)
assert len(sons)==1
for lang in ['ORIGINAL','PT']:
 rows=[l.split('|') for l in Path('ROTEIRO_'+lang+'.md').read_text(encoding='utf8').splitlines() if l.startswith('|') and l[1].isdigit()]
 assert len(rows)==32 and sum(l[3]=='Voz e texto' for l in rows)==2
 tempos=[l[1:4] for l in rows]
 if lang=='ORIGINAL':base=tempos
 else:assert base==tempos

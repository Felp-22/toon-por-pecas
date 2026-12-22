"""Se o prazo apertar: junta os planos já refeitos com os da versão anterior, quadro a quadro, num arquivo só a 30 fps.
uso: python filme_completa.py <versao_anterior.mp4> <pasta dos blocos> <saida mudo.mp4>"""
import subprocess,sys,json
from pathlib import Path
A=Path(__file__).resolve().parent;ant,S,out=Path(sys.argv[1]),Path(sys.argv[2]),Path(sys.argv[3]);W,H=540,960;Q=W*H*3//2
T,pl=json.loads(subprocess.run(['node','-e',"import('./filme.mjs').then(m=>console.log(JSON.stringify([m.TOTAL,m.PLANOS.map(p=>[p[0],Math.ceil(p[1]*m.FPS-1e-4)])])))"],cwd=A,capture_output=True,text=True,check=True).stdout)
cru=lambda f:subprocess.Popen(['ffmpeg','-v','error','-i',str(f),'-map','0:v','-fps_mode','passthrough','-pix_fmt','yuv420p','-f','rawvideo','-'],stdout=subprocess.PIPE)
v=cru(ant);C=['-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709'];novos=[];n0=0
e=subprocess.Popen(['ffmpeg','-v','error','-y','-f','rawvideo','-pix_fmt','yuv420p','-s',f'{W}x{H}','-r','30',*C,'-i','-','-c:v','h264_nvenc','-preset','p6','-rc','vbr','-cq','16','-b:v','0','-g','30',*C,str(out)],stdin=subprocess.PIPE)
for i,(n,a) in enumerate(pl):
    q=(pl[i+1][1] if i+1<len(pl) else T)-a;f=S/f'{i:02d}_{n}.mp4';b=b''
    if f.exists():
        p=cru(f);b=p.stdout.read();p.wait()
    velho=v.stdout.read(q*Q)
    if len(b)==q*Q:novos.append(n)
    else:b=velho
    assert len(b)==q*Q,(n,len(b)/Q,q);e.stdin.write(b);n0+=q
e.stdin.close();v.kill();print('refeitos:',', '.join(novos),'| codificador',e.wait(),'| quadros',n0)

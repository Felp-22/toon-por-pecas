"""Montagem por compassos da composição estéreo da segunda abertura."""
from pathlib import Path
import numpy as np
from scipy.signal import butter, sosfilt

def estender(fundo,fx,voz,base,s,ler,normalizar,controlar):
    def am(t): return round(t*s)
    n=am(65.30)
    voz=np.pad(voz,(0,n-len(voz)))
    fx=np.pad(fx,(0,n-len(fx)))
    musica=np.zeros((n,2))
    musica[:len(fundo)]=fundo
    # Do primeiro ataque ao último, a fonte mantém um pulso de 136 bpm.
    bruto=ler(Path('saida/retomada/musica.mp3'),
        'equalizer=f=85:t=q:w=1:g=-2,equalizer=f=1600:t=q:w=1.1:g=3,acompressor=threshold=0.115:ratio=2.8:attack=8:release=110',2).reshape(-1,2)[am(.45):]
    bruto=normalizar(bruto[:am(15.45)],base-4)
    piano=normalizar(bruto[:am(5.24)],base-7)
    def parte(a,b,origem,ganho=0,filtro=None,teclas=False):
        i,j=am(a),am(b)
        # Dissolver antes da batida e deixar o ataque inteiro.
        r=am(.043 if not teclas else .09)
        src=piano if teclas else bruto
        ini=am(origem)-r
        y=src[ini:ini+j-i+r].copy()
        assert len(y)==j-i+r and ini>=0,(a,b,origem)
        if filtro:
            y=sosfilt(butter(2,filtro,fs=s,output='sos'),y,axis=0)
        y*=10**(ganho/20)
        m=np.linspace(0,np.pi/2,r)[:,None]
        musica[i-r:i]=musica[i-r:i]*np.cos(m)+y[:r]*np.sin(m)
        musica[i:j]=y[r:]
    # Investigação, descoberta da portadora, confronto e retorno à cozinha.
    parte(15.45,19.417,8.387,-.7,5800)
    parte(19.417,26.483,5.3,-.4)
    parte(26.483,30.883,10.595,-1.1,3100)
    parte(30.883,33.533,12.36,-1.8,1300)
    parte(33.533,35.30,.19,0,None,True)
    parte(35.30,42.367,5.30)
    parte(42.367,47.65,8.83,-1.4,3800)
    parte(47.65,49.417,2.0,0,None,True)
    parte(49.417,56.483,7.065,-.45)
    parte(56.483,59.133,12.36,-.5)
    parte(59.133,63.533,7.065,-2.2,1200)
    parte(63.533,65.30,.19,-.6,None,True)
    # Retomar o piano sobre a ilha, tirando o peso dos graves.
    for a,b,origem in [(23.833,26.483,.10),(45,47.65,1.79),(60.0,63.533,.11)]:
        i,j=am(a),am(b)
        musica[i:j]+=piano[am(origem):am(origem)+j-i]*np.sin(np.linspace(0,np.pi,j-i)[:,None])*.54
    musica[-am(.83):]*=np.linspace(1,0,am(.83))[:,None]
    for nome,entradas in [('subida',[34.417,48.533]),('virada',[26.49,44.99,57.8])]:
        efeito=normalizar(ler(Path('saida')/(nome+'.mp3')),base-19)
        for a in entradas:
            i=am(a)
            y=efeito[:am(.88 if nome=='subida' else .55)].copy()
            y[-am(.06):]*=np.linspace(1,0,am(.06))
            fx[i:i+len(y)]+=y
    controlar(fx[am(15.45):],10**((base-16.5)/20))
    return musica,fx,voz

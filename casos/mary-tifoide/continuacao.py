from pathlib import Path
import json
d=json.loads(Path('dados.json').read_text(encoding='utf8'))
# Centro da lente, aproximação inicial e final. O último plano recua.
focos={14:(105,489,2.03,2.2),17:(270,425,1.75,1.88),20:(388,408,2.01,2.16),22:(270,383,1.12,1.2),23:(250,440,1.42,1.52),24:(270,361,2.01,2.11),25:(270,396,1.23,1.28),32:(402,421,2.85,3.12),34:(311,378,1.94,2.08),36:(182,380,2.33,2.53),38:(270,372,1.52,1.65),40:(286,435,1.18,1.24),46:(260,347,1.54,1.62),47:(152,476,1.71,1.87),48:(347,552,1.19,1.25),50:(270,402,2.27,2.39),52:(260,319,1.79,1.85),55:(350,436,2.16,2.21),56:(270,480,1.22,1)}
for i in range(14,57):
 a,b=d['cuts'][i-1:i+1]
 x,y,f,z=focos.get(i,(270,480,1,1.04))
 teclas=[]
 for t in [0,.33,.67,1]:
  u=x+((t-1)*37 if i==48 else (1-t)*39 if i==56 else 0)
  teclas.append([round(t*(b-a)/60,6),[round(u,2),y,round(960/(f+(z-f)*t),3)],[round(u,2),y,0]])
 pasta=Path('takes')
 nome=f't{i:02}'
 (pasta/(nome+'_camera.js')).write_text(f'export const INICIO={a}/60, DURACAO={b-a}/60, FOV=[42,42]\nexport const TECLAS={json.dumps(teclas)}\n',encoding='utf8')
 for ext in ['.html','.js']:
  (pasta/(nome+ext)).write_text((pasta/('t10'+ext)).read_text(encoding='utf8').replace('t10',nome).replace('ctx,10,t',f'ctx,{i},t'),encoding='utf8')
linhas=['1906: numa casa,|seis adoecem.','Febre tifoide.|A cozinheira tinha ido embora.','Ninguém sabia|por quê.','George Soper|a rastreou.','A febre a seguia|por toda parte.','Mas ela não|estava doente.','Ela se sentia bem.|Nem um sintoma.','Os germes viviam|dentro dela.','Uma portadora|saudável.','A primeira conhecida|na América do Norte.','Ela perseguiu Soper|com um garfo.','Então a|polícia chegou.','Março de 1907:|levada à força.','Trancada sozinha|numa ilha no rio.','Por três anos.','Libertada em 1910:|nunca mais cozinhar.','Novo nome:|Mary Brown.','E continuou|cozinhando.','1915: um hospital.|25 adoecem.','Duas pessoas morreram.|A cozinheira: Mary Brown.','Presa pelo|resto da vida.','Ela nunca se|sentiu doente.']

leg={}
for i in range(14,57):
 s=linhas[(i-13)//2]
 assert s.replace('|',' ')==d['rows'][i-1][-1],s
 leg[i]=s.split('|')
Path('takes/legendas.js').write_text('export const linhas='+json.dumps(leg,ensure_ascii=False,indent=1)+'\n',encoding='utf8')


// Perfil da Grace, nuca, caveira do espelho e o chefe.
import {INK,lerp,cl,rad,rnd,mix,rgba,linear,radial,forma,traco,pincelada,membro,mancha,elipse,curva,amostra} from './base.mjs'
import * as K from './cabeca.mjs';import {PELE,CAB} from './cabeca.mjs';import * as B from './corpo.mjs'
// ---------- perfil virado para a direita ----------
export function perfil(x,e={},op={}){const C=op.pele||PELE,o=e.open||0,q=e.bico||0,lid=e.lid??.45,br=e.brow||0,ta=op.luzVerde||0
  const dq=q*4.5,do_=o*7
  const lb=[[92,62],[95+dq*.4,70],[103+dq,78-do_*.4],[104+dq,84-do_*.6],[91+dq*.5,88-do_*.7]],li=[[91+dq*.5,89+do_*.5],[102+dq,93+do_],[101+dq,101+do_],[92+dq*.3,108+do_*.8]]
  const F=[[30,-118],[62,-100],[82,-64],[87,-34],[80,-8],[92,16],[108,36],[118,48],[112,58],[97,60],...lb.slice(1),...li,[91,120+do_*.6],[89,132+do_*.6],[75,146+do_*.6],[47,149+do_*.4],[12,134],[-22,116],[-36,70],[-40,0],[-20,-80]]
  // pescoço
  forma(x,[[40,150],[30,190],[32,240],[60,330,1],[-150,330,1],[-104,240],[-92,160],[-86,60]],{cor:linear(x,-90,0,60,0,C.sombra,C.base,C.sombra),linha:C.linha,lw:3.2,dentro:x=>{mancha(x,10,160,90,54,C.fundo,.8);pincelada(x,[[-30,130],[-6,200],[22,262]],rgba(C.fundo,.45),6,.1,.1)}})
  // ombro e gola
  forma(x,[[-170,318],[-90,262],[-40,250],[40,262],[96,292],[150,350],[180,460,1],[-260,460,1],[-230,370]],{cor:linear(x,160,260,-200,440,B.ROUPA.blusaL,B.ROUPA.blusa,B.ROUPA.blusaS),lw:3.4})
  forma(x,[[-112,224],[-40,250],[30,238],[62,222],[96,262],[104,316],[60,330],[-30,318],[-130,322],[-146,262]],{cor:linear(x,100,220,-140,320,B.ROUPA.gola,mix(B.ROUPA.gola,'#7f8a90',.4)),lw:3.4,dentro:x=>traco(x,[[92,268],[92,304],[56,318],[-30,306],[-124,308]],rgba(B.ROUPA.lenco,.8),2.8)})
  forma(x,F,{cor:linear(x,110,-60,-40,120,C.claro,[.5,C.base],[1,C.sombra]),linha:C.linha,lw:3.4,dentro:x=>{
    mancha(x,46,60,34,26,C.rubor,.42);mancha(x,-20,110,80,50,C.fundo,.4);mancha(x,60,-12,34,26,C.sombra,.45);mancha(x,96,30,14,24,'#fff4e4',.5);mancha(x,74,132+do_*.6,20,14,C.claro,.7);mancha(x,84,112+do_*.6,16,6,C.sombra,.55)
    elipse(x,64,72,2,2);x.fillStyle='#5b2c1f';x.fill()
    if(ta){x.globalCompositeOperation='screen';mancha(x,104,90,62,62,'#7cff4e',.75*ta);x.globalCompositeOperation='source-over'}}})
  // lábios
  const Lu='#c4554d',Ll='#e07f70',cant=[70-q*-6,87+(e.smile||0)*-4]
  if(o>.05){x.beginPath();curva(x,[cant,[92+dq*.5,87-do_*.7],[92+dq*.5,90+do_*.6]],true);x.fillStyle='#3a0f0f';x.fill()}
  forma(x,[cant,[84,79-do_*.3],[96+dq*.7,74-do_*.3],[103+dq,78-do_*.4],[104+dq,84-do_*.6],[91+dq*.5,88-do_*.7]],{cor:Lu,lw:0});forma(x,[cant,[91+dq*.5,89+do_*.5],[102+dq,93+do_],[101+dq,101+do_],[90+dq*.4,102+do_]],{cor:linear(x,0,88+do_,0,104+do_,mix(Lu,'#000000',.06),Ll),lw:0})
  if(ta>0){x.save();x.beginPath();x.arc(103+dq,88,Math.max(.1,ta*46),0,7);x.clip();forma(x,[cant,[84,79-do_*.3],[96+dq*.7,74-do_*.3],[103+dq,78-do_*.4],[104+dq,84-do_*.6],[91+dq*.5,88-do_*.7]],{cor:'#62dc34',lw:0});forma(x,[cant,[91+dq*.5,89+do_*.5],[102+dq,93+do_],[101+dq,101+do_],[90+dq*.4,102+do_]],{cor:linear(x,0,88+do_,0,104+do_,'#6fe03c','#c4ff78'),lw:0});x.restore()}
  mancha(x,96+dq*.8,97+do_,7,3,'#ffffff',.65);mancha(x,98+dq*.8,80-do_*.4,4,2,'#ffffff',.4)
  if(q)for(const u of[.3,.55,.8]){traco(x,[[lerp(74,100+dq,u),95+do_],[lerp(78,97+dq,u),101+do_]],rgba('#5a1c18',.35),1.1)}
  pincelada(x,[cant,[82,88-do_*.4],[91+dq*.5,88-do_*.7]],'#5a1c18',2.3,.4,.4);if(o>.05)pincelada(x,[cant,[82,89+do_*.4],[91+dq*.5,89+do_*.5]],'#5a1c18',2,.4,.4);pincelada(x,[[70,82],[67,88],[69,94]],rgba(C.linha,.6),2,.2,.2)
  // nariz
  pincelada(x,[[93,42],[86,48],[88,58],[95,59]],C.linha,2.6,.2,.3);x.save();x.translate(102,57);x.rotate(-.1);elipse(x,0,0,5,2);x.fillStyle='#4a1a14';x.fill();x.restore()
  // olho de perfil
  const top=lerp(-15,7,lid),a=[34,2],f=[69,-1];if(lid<.95){x.save();x.beginPath();curva(x,[a,[46,top*.8],[60,top],[f[0],f[1]-2],[f[0]+1,5],[54,8]],true);x.clip();x.fillStyle='#f6ede0';x.fillRect(20,-20,60,40);x.save();x.translate(63+(e.look?.[0]||0)*3,-1+(e.look?.[1]||0)*5);x.scale(.55,1);elipse(x,0,0,11.5,12.5);x.fillStyle=radial(x,0,3,1,12,'#c99a4e','#7a5326','#23130b');x.fill();elipse(x,1,0,5,5.6);x.fillStyle='#0d0706';x.fill();x.restore();elipse(x,61,-5,2,2.8);x.fillStyle='#fff';x.fill();x.fillStyle=linear(x,0,top,0,top+12,'rgba(60,24,20,.6)','rgba(60,24,20,0)');x.fillRect(20,top-2,60,16);x.restore()}
  pincelada(x,[a,[46,lerp(top*.8,6,lid)],[60,top],[72,lerp(-3,7,lid)]],'#1f0e0a',4.4,.2,.6);for(const[u,l]of[[66,9],[71,11]]){const y=lerp(-6,6.5,lid);pincelada(x,[[u,y],[u+l*.6,y+lerp(-3,3.5,lid)],[u+l,y+lerp(-9,2.5,lid)]],'#1f0e0a',2.6,.9,.05)}
  pincelada(x,[[38,-12],[52,lerp(-24,-10,lid)],[68,-10]],rgba(C.linha,.5),2,.1,.1);pincelada(x,[[32,-28-br],[52,-41-br],[78,-34-br]],'#3f2216',6.4,.08,.3)
  // orelha e cabelo puxado
  const H=[[72,-88],[44,-72],[18,-46],[2,-10],[-6,30],[-22,58],[-46,80],[-96,84],[-138,40],[-150,-40],[-124,-118],[-70,-172],[0,-184],[56,-158],[84,-118]]
  forma(x,[[-26,22],[-8,10],[2,26],[-4,48],[-18,64],[-30,54]],{cor:C.base,linha:C.linha,lw:3,dentro:x=>mancha(x,-14,38,9,16,C.sombra,.8)})
  forma(x,H,{cor:linear(x,90,-160,-140,60,CAB.claro,[.4,CAB.base],[1,CAB.escuro]),lw:3.6,dentro:x=>{const r=rnd(5);for(let i=0;i<70;i++){const u=i/69,h=[lerp(72,-40,Math.pow(u,1.0)),lerp(-90,84,u)+Math.sin(u*3)*-14],j=.6+r()*.5;pincelada(x,[h,[h[0]-70*j,h[1]-62+u*40],[-132+r()*20,-50+u*60-r()*50]],rgba(r()>.55?CAB.claro:CAB.escuro,.3+.4*r()),2.6+r()*2,.2,.1)}
    x.filter='blur(6px)';pincelada(x,[[54,-128],[0,-140],[-60,-112]],rgba(CAB.brilho,.7),18,.05,.05);x.filter='none'}})
  forma(x,[[-120,-120],[-168,-150],[-196,-110],[-186,-60],[-148,-50]],{cor:radial(x,-160,-112,4,60,CAB.claro,CAB.base,CAB.escuro),lw:3.6,dentro:x=>{for(let i=0;i<8;i++){x.beginPath();x.ellipse(-150,-96,8+i*6,8+i*6,0,2,5);x.strokeStyle=rgba(i%2?CAB.escuro:CAB.claro,.5);x.lineWidth=2;x.stroke()}}})
  for(const P of[[[50,-76],[56,-62],[52,-44]],[[66,-86],[72,-74],[70,-62]],[[-20,60],[-14,80],[-22,100]]])pincelada(x,P,CAB.base,3,.7,.05)
  pincelada(x,[[16,-44],[10,10],[22,52],[12,96]],CAB.base,4.6,.6,.05);pincelada(x,[[12,-30],[4,20],[12,60]],CAB.claro,2.6,.6,.05)}
// ---------- nuca e ombros, de costas ----------
const NUCA=[[-30,104],[-78,84],[-110,30],[-120,-46],[-102,-116],[-56,-158],[0,-170],[56,-158],[102,-116],[120,-46],[110,30],[78,84],[30,104]]
export function mechasNuca(n,sem){const r=rnd(sem),o=[];for(let i=0;i<n;i++){const u=(i+.5)/n*2-1,a=u*2.45,bx=Math.sin(a)*122,by=-34+Math.cos(a)*138,q=r();o.push({r:q,P:[[bx,Math.min(by,100)],[bx*.86+u*8,lerp(Math.min(by,100),-140,.36)],[bx*.5,lerp(Math.min(by,100),-140,.72)],[u*34,-142]].slice(0,q>.75?3:4)})}return o}
export function nucaAcesa(x,cor='#8dff5a'){for(const m of mechasNuca(58,12)){if(m.r<.3)continue;pincelada(x,m.P,rgba(m.r>.75?'#dcffb0':cor,.3+.5*m.r),2.2+m.r*2,.15,.1)}x.save();x.beginPath();curva(x,[[-50,-150],[-52,-194],[-20,-228],[24,-226],[52,-192],[48,-152],[24,-138],[-26,-138]]);x.clip();for(let i=0;i<14;i++){x.beginPath();x.ellipse(2,-184,5+i*4.6,4+i*4.4,.2,i*1.1,i*1.1+3.9);x.strokeStyle=rgba(i%3?cor:'#dcffb0',.4+.03*i);x.lineWidth=2.6;x.stroke()}x.restore();x.save();x.translate(88,-168);x.rotate(-1.27);x.scale(1.08,1.08);forma(x,[[-6.4,-18],[6.4,-18],[4.2,-8],[0,0,1],[-4.2,-8]],{cor:'#d6ff9c',lw:0});x.restore()}
export function nuca(x,op={}){const R=op.roupa||B.ROUPA,G=op.cab||CAB,PE=op.pele||PELE;forma(x,[[-46,60,1],[-42,160],[-66,214],[66,214],[42,160],[46,60,1]],{cor:linear(x,-45,0,45,0,PE.base,PE.sombra),linha:PE.linha,lw:3.6,dentro:x=>mancha(x,0,90,70,50,PE.fundo,.7)})
  forma(x,[[-60,212],[-130,236],[-186,280],[-206,400],[-214,900,1],[214,900,1],[206,400],[186,280],[130,236],[60,212],[0,226]],{cor:linear(x,-200,0,200,0,R.blusaL,R.blusa,R.blusaS),lw:4,dentro:x=>{if(op.avental!==false)for(const l of[-1,1])forma(x,[[l*84,236,1],[l*114,240,1],[l*60,900,1],[l*24,900,1]],{cor:R.avental,lw:3});for(let i=-6;i<=6;i++)pincelada(x,[[i*26,300],[i*24,520],[i*28,860]],rgba(R.blusaS,.35),5,.05,.05)}})
  forma(x,[[-58,206],[-120,232],[-138,296],[-120,352],[0,366],[120,352],[138,296],[120,232],[58,206],[0,220]],{cor:linear(x,-130,0,130,0,R.gola,mix(R.gola,'#7f8a90',.45)),lw:3.8,dentro:x=>traco(x,[[-126,250],[-124,300],[-108,340],[0,352],[108,340],[124,300],[126,250]],rgba(R.lenco,.8),3.2)})
  // coque alto, como na vista de frente; as mechas sobem da nuca até ele
  forma(x,NUCA,{cor:linear(x,-120,-160,120,80,G.claro,[.4,G.base],[1,G.escuro]),lw:4,dentro:x=>{for(const m of mechasNuca(70,8))pincelada(x,m.P,rgba(m.r>.5?G.claro:G.escuro,.3+.4*m.r),3+m.r*2.4,.25,.1);x.filter='blur(7px)';pincelada(x,[[-92,-60],[-74,-120],[-30,-152]],rgba(G.brilho,.6),20,.05,.05);x.filter='none'}})
  if(op.meio)op.meio(x);if(op.marca!==false){x.save();x.translate(88,-168);x.rotate(-1.27);x.scale(1.08,1.08);B.pincelObjeto(x,1,'#b8f58c',205);x.restore()}
  forma(x,[[-54,-150],[-56,-196],[-22,-232],[26,-230],[56,-194],[52,-150],[24,-134],[-26,-134]],{cor:radial(x,-16,-190,6,80,G.claro,G.base,G.escuro),lw:4,dentro:x=>{for(let i=0;i<9;i++){x.beginPath();x.ellipse(4,-150,10+i*6.4,8+i*9,-.12,Math.PI*1.02,Math.PI*1.98);x.strokeStyle=rgba(i%2?G.escuro:G.brilho,.45);x.lineWidth=2.4;x.stroke()}}})
  for(const l of[-1,1])pincelada(x,[[l*30,100],[l*36,132],[l*28,160]],G.base,4,.6,.05)}
// ---------- caveira ----------
export function caveira(x,e={},op={}){const O=op.cor||{claro:'#fdf8e2',base:'#ded6b4',sombra:'#8f8a68',linha:'#2b2a1c'},op_=e.open||0,v=op.verde??1
  const jaw=op_*16
  // vértebras
  for(let i=0;i<4;i++)forma(x,[[-20,150+i*22],[0,146+i*22],[20,150+i*22],[24,162+i*22],[0,168+i*22],[-24,162+i*22]],{cor:linear(x,-22,0,22,0,O.claro,O.sombra),linha:O.linha,lw:3})
  // mandíbula
  forma(x,[[-80,40],[-84,84+jaw*.6],[-62,124+jaw],[-34,148+jaw],[0,153+jaw],[34,148+jaw],[62,124+jaw],[84,84+jaw*.6],[80,40],[56,72+jaw*.7],[34,96+jaw],[0,100+jaw],[-34,96+jaw],[-56,72+jaw*.7]],{cor:linear(x,-80,40,80,150,mix(O.claro,'#b6ff7a',.35*v),mix(O.base,'#6fdc3a',.5*v),mix(O.sombra,'#3d8a22',.6*v)),linha:O.linha,lw:3.6,dentro:x=>{mancha(x,0,136+jaw,30,12,O.claro,.6);if(op.trinca)for(const P of[[[-30,146+jaw],[-22,128+jaw],[-34,116+jaw],[-24,100+jaw]],[[40,142+jaw],[36,126+jaw],[48,114+jaw]]])pincelada(x,P,O.linha,3.4,.2,.8)}})
  forma(x,[[-30,-172],[-78,-148],[-108,-92],[-110,-34],[-92,8],[-88,40],[-62,60],[-46,78],[-38,90],[38,90],[46,78],[62,60],[88,40],[92,8],[110,-34],[108,-92],[78,-148],[30,-172]],{cor:radial(x,-30,-90,20,210,O.claro,[.5,O.base],[1,O.sombra]),linha:O.linha,lw:3.8,dentro:x=>{mancha(x,84,-20,46,110,O.sombra,.6);for(const l of[-1,1]){mancha(x,l*70,44,24,26,O.sombra,.7);mancha(x,l*42,-34,40,16,O.claro,.6)}pincelada(x,[[-14,-168],[-6,-140],[-20,-116],[-10,-92]],rgba(O.linha,.55),3,.2,.05)}})
  for(const l of[-1,1]){forma(x,[[l*14,-4],[l*20,-26],[l*46,-34],[l*68,-20],[l*68,8],[l*48,28],[l*24,22]],{cor:'#0d0b08',linha:O.linha,lw:3.4,dentro:x=>{mancha(x,l*42,10,24,14,'#3f7a26',.5*v);if(op.olhos){mancha(x,l*42,-2,14,14,'#b8ff70',op.olhos)}}})}
  forma(x,[[0,26],[-13,52],[-10,62],[0,56],[10,62],[13,52]],{cor:'#0d0b08',linha:O.linha,lw:3})
  // dentes
  const dv=mix('#fffbe8','#d3ff9c',.6*v);for(let i=-4;i<4;i++){const w=9.4,X=i*w,c=Math.abs(i+.5)*1.1;forma(x,[[X+.6,74+c*.2,1],[X+w-.6,74+c*.2,1],[X+w-1.2,90-c],[X+w/2,92-c],[X+1.2,90-c]],{cor:dv,linha:O.linha,lw:2})
    if(!(op.falta||[]).includes(i))forma(x,[[X+1.2,94-c+jaw],[X+w/2,92-c+jaw],[X+w-1.2,94-c+jaw],[X+w-.8,107-c*.8+jaw,1],[X+.8,107-c*.8+jaw,1]],{cor:dv,linha:O.linha,lw:2})}}
export function costelas(x,v=1){const c1=mix('#ece4c4','#8fe85a',.25*v),c2=mix('#8f8a68','#3d8a22',.4*v),L='#2b2a1c'
  forma(x,[[-13,244],[13,244],[10,470],[0,492],[-10,470]],{cor:linear(x,-12,0,12,0,c1,c2),linha:L,lw:3})
  for(const l of[-1,1]){membro(x,[[l*8,250],[l*80,236],[l*170,268]],[9,8,11],{cor:c1,linha:L,lw:3});for(let i=0;i<6;i++){const y=276+i*36,w=106+18*Math.sin((i+1)*.55);membro(x,[[l*10,y],[l*w*.62,y-8],[l*w,y+22],[l*w*.86,y+58]],[7.5,7.5,7,4.5],{cor:linear(x,0,0,l*w,0,c1,c2),linha:L,lw:3})}}}
// ---------- chefe ----------
export const CHEFE={larg:[88,99,102,108,112,104,70],ys:[-92,-40,-4,36,82,118,148],queixo:158,olho:23,olhoL:10,olhoA:10.5,iris:'#4d6472',iris2:'#8fb0bb',nariz:1.8,boca:19,labio:'#a4584c',labio2:'#c07a68',cilio:0,sobr:'#6e6258',sobrL:11}
const PC={claro:'#fbd9bd',base:'#eab793',sombra:'#bd7a5a',fundo:'#8c4a38',rubor:'#d9604c',linha:'#43211a'}
export function chefeCabeca(x,e,op={}){const f={yaw:0,pitch:0,lid:0,look:[0,0],brow:0,worry:0,smile:0,open:0,wide:0,...e},P=K.projetor(f),s=Math.sin(rad(f.yaw)),Lz=op.luz??-1,G={c:'#b9ae9f',b:'#83786c',e:'#4a4038'}
  // pescoço atrás da papada
  forma(x,[[-58,120,1],[-62,214,1],[62,214,1],[58,120,1]],{cor:linear(x,-60,0,60,0,PC.sombra,PC.base,PC.fundo),linha:PC.linha,lw:3.2,dentro:x=>mancha(x,0,190,70,30,PC.fundo,.7)})
  // papada
  forma(x,[[-96+s*24,96],[-84+s*26,164],[-40+s*30,192],[34+s*30,192],[84+s*24,160],[98+s*20,96]],{cor:linear(x,Lz*90,100,-Lz*90,190,PC.base,PC.sombra,PC.fundo),linha:PC.linha,lw:3.6})
  for(const l of[-1,1]){const a=P(l*96,0,1.04);if(a[0]*l>58)forma(x,[[a[0]-l*22,-66],[a[0]+l*10,-52],[a[0]+l*16,-6],[a[0]+l*8,44],[a[0]-l*20,56]],{cor:linear(x,a[0]-20,0,a[0]+20,0,l<0?G.c:G.b,l<0?G.b:G.e),lw:3.6,dentro:x=>{for(let i=0;i<9;i++)pincelada(x,[[a[0]-l*20+l*i*4,-60],[a[0]-l*10+l*i*3,0],[a[0]-l*16+l*i*3,52]],rgba(i%2?G.c:G.e,.55),3)}})
    K.orelha(x,f,PC,l)}
  // cocuruto
  const top=[[-96+s*8,-40],[-94-s*4,-96],[-62-s*14,-146],[-s*20,-164],[62-s*14,-146],[94-s*4,-96],[96+s*8,-40]]
  forma(x,[...top,[0,-20]],{cor:linear(x,Lz*95,-60,-Lz*100,90,PC.claro,[.45,PC.base],[1,PC.sombra]),linha:PC.linha,lw:3.6,dentro:x=>{mancha(x,Lz*34-s*10,-118,34,16,'#ffffff',.6,-.3)}})
  const B=K.contornoRosto(f,CHEFE);x.save();x.beginPath();x.rect(-200,-48,400,400);x.clip();K.rosto(x,f,PC,CHEFE,{luz:Lz,rubor:.5,careca:1,vinco:1,...op});traco(x,B.slice(0,5),PC.linha,3.6);traco(x,B.slice(-5),PC.linha,3.6);x.restore()
  for(const y of[-66,-80]){pincelada(x,[P(-34,y+4,1),P(0,y-2,1),P(34,y+4,1)],rgba(PC.fundo,.4),2.8,.05,.05)}
  // fios penteados por cima da careca
  for(let i=0;i<6;i++)pincelada(x,[[-90-s*4+i*2,-92-i*7],[-30-s*16,-142-i*3.2],[50-s*14,-138-i*4+i*2],[80-s*4,-112+i*3]],rgba(i%2?G.e:G.b,.75),3,.5,.05)
  // óculos
  const g=[-1,1].map(l=>P(l*24,1,1.06));x.lineWidth=4.2;for(const[i,l]of[[0,-1],[1,1]]){const k=1-.42*Math.max(0,l*s);x.save();x.translate(...g[i]);x.scale(k,1);elipse(x,0,0,29,27);x.fillStyle=linear(x,-20,-24,16,24,'rgba(255,255,255,.34)','rgba(255,255,255,.02)',[1,'rgba(180,220,255,.16)']);x.fill();x.strokeStyle='#7c5a1f';x.lineWidth=5;x.stroke();x.strokeStyle='#e0b658';x.lineWidth=2.2;x.stroke();x.restore()}
  const pa=P(-9,-2,1.12),pb=P(9,-2,1.12);traco(x,[pa,P(0,-7,1.16),pb],'#b98a34',4);for(const l of[-1,1]){const a=P(l*46,-2,1.03),b=P(l*96,-6,1.05);if(l*s<.2)traco(x,[a,b],'#9a7228',3.6)}
  if(op.brilhoOculos)for(const c of g){x.save();x.translate(...c);x.beginPath();x.moveTo(-20,-10);x.lineTo(-6,-22);x.lineTo(4,-22);x.lineTo(-22,4);x.closePath();x.fillStyle=`rgba(255,255,255,${.75*op.brilhoOculos})`;x.fill();x.restore()}}
export function chefeCorpo(x,o={}){const T={c:'#7a6a4e',b:'#584a37',e:'#2f271f'},d=(o.yaw||0)*.5
  forma(x,[[-70,190],[-150,226],[-226,276],[-252,380],[-240,600],[-250,1000,1],[250,1000,1],[240,600],[252,380],[226,276],[150,226],[70,190]],{cor:linear(x,-240,200,240,700,T.c,[.35,T.b],[1,T.e]),lw:4.4,dentro:x=>{x.strokeStyle='rgba(20,14,8,.22)';x.lineWidth=2;for(let i=-14;i<15;i++){x.beginPath();x.moveTo(i*20,180);x.lineTo(i*20+10,1000);x.stroke()}for(let i=0;i<40;i++){x.beginPath();x.moveTo(-260,200+i*20);x.lineTo(260,206+i*20);x.stroke()}mancha(x,190,500,110,400,'#120c08',.5)}})
  forma(x,[[-54+d,196],[-70+d,330],[-40+d,560],[-60,1000,1],[64,1000,1],[44+d,560],[72+d,330],[54+d,196]],{cor:linear(x,-60,0,70,0,'#8d3a2c','#5d2019'),lw:4,dentro:x=>{mancha(x,20,300,60,120,'#200a08',.4)}})
  forma(x,[[-60+d,150],[-66+d,196],[-20+d,214],[d,300,1],[20+d,214],[66+d,196],[60+d,150]],{cor:linear(x,-40,0,40,0,'#ffffff','#c9c2ba'),lw:3.4})
  for(const y of[400,460,520,590]){elipse(x,d*.8,y,7,7);x.fillStyle='#e0b658';x.fill();x.strokeStyle=INK;x.lineWidth=2.6;x.stroke()}
  traco(x,[[d,470],[36+d,512],[62+d*.6,500]],'#7c5a1f',6);traco(x,[[d,470],[36+d,512],[62+d*.6,500]],'#e9c468',2.8)
  for(const l of[-1,1])forma(x,[[l*52+d,190,1],[l*104+d*.6,214],[l*132,300],[l*96,330,1],[l*120,366,1],[l*52+d*.6,560,1],[l*66+d,330]],{cor:l<0?linear(x,-130,200,-50,500,T.c,T.b):linear(x,50,200,130,500,T.b,T.e),lw:4})
  forma(x,[[d-6,222],[d-46,204],[d-50,246],[d-6,236]],{cor:'#26384a',lw:3.4});forma(x,[[d+6,222],[d+46,204],[d+50,246],[d+6,236]],{cor:'#1a2734',lw:3.4});forma(x,[[d-9,219],[d+9,219],[d+9,240],[d-9,240]],{cor:'#31485e',lw:3})}
export const ROUPA_CHEFE={blusa:'#5d4e3a',blusaL:'#75654b',blusaS:'#40362a',gola:'#f1ebe0'};export{PC}

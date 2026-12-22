// Corpo, braços e mãos por juntas. Unidade: meia largura do rosto = 100, queixo em y=148.
import {tela,INK,lerp,cl,rad,rnd,mix,rgba,linear,radial,forma,traco,pincelada,membro,mancha,elipse,curva,poli} from './base.mjs'
import {PELE} from './cabeca.mjs'
export const ROUPA={blusa:'#a9bccb',blusaL:'#dfe8ec',blusaS:'#5c7186',gola:'#f3ead8',lenco:'#2f4a6b',avental:'#c9a877',aventalL:'#ead0a2',aventalS:'#8a6540'}
export function pescoco(x,e,C=PELE){const s=Math.sin(rad(e.yaw||0));forma(x,[[-38+s*10,86,1],[-36,150],[-46,200],[-74,232,1],[74,232,1],[46,200],[36,150],[38+s*10,86,1]],{cor:linear(x,-45,0,50,0,C.base,C.base,C.sombra),linha:C.linha,lw:3.6,dentro:x=>{mancha(x,6+s*30,150,70,46,C.fundo,.85);pincelada(x,[[-14,196],[-6,214],[-3,228]],rgba(C.fundo,.6),3);pincelada(x,[[16,190],[10,212],[4,228]],rgba(C.fundo,.6),3)}})}
export function tronco(x,o={}){const R=o.roupa||ROUPA,s=Math.sin(rad(o.yaw||0)),d=s*26
  forma(x,[[-62,214],[-128,238],[-178,272],[-190,330],[-160,430],[-136,560],[-150,700],[-190,980,1],[190,980,1],[150,700],[136,560],[160,430],[190,330],[178,272],[128,238],[62,214],[0,226]],{cor:linear(x,-190,240,190,620,R.blusaL,[.35,R.blusa],[1,R.blusaS]),lw:4,dentro:x=>{
    for(const[a,b,c]of[[[-150,300],[-118,380],[-128,470]],[[150,300],[118,380],[128,470]],[[-92,268],[-80,330],[-86,400]],[[98,268],[84,330],[88,400]],[[-60,450],[-48,520],[-70,590]],[[66,450],[52,520],[72,590]]])pincelada(x,[a,b,c],rgba(R.blusaS,.6),5,.05,.05)
    for(let i=-7;i<=7;i++)traco(x,[[i*24+d*.4,220],[i*21+d*.8,560]],rgba(R.blusaS,.16),2)
    mancha(x,d+20,236,150,58,'#26303c',.42);mancha(x,170,520,90,300,'#1c2430',.4)}})
  if(o.avental!==false){
    const A=[[-86+d,372,1],[86+d,372,1],[104+d*.7,540],[150,640],[178,980,1],[-178,980,1],[-150,640],[-104+d*.7,540]]
    for(const l of[-1,1])forma(x,[[l*84+d,376,1],[l*62+d,376,1],[l*82,268,1],[l*104,272,1]],{cor:l<0?R.aventalL:R.avental,lw:3.4})
    forma(x,A,{cor:linear(x,-150,400,170,760,R.aventalL,[.4,R.avental],[1,R.aventalS]),lw:4,dentro:x=>{
      x.setLineDash([9,8]);traco(x,[[-78+d,384],[78+d,384]],rgba(R.aventalS,.8),2.4);x.setLineDash([])
      for(const q of[-60,-20,28,70])pincelada(x,[[q+d*.6,580],[q*1.2,700],[q*1.5,960]],rgba(R.aventalS,.6),7,.05,.6)
      const r=rnd(5);for(let i=0;i<16;i++){elipse(x,-70+r()*150+d*.8,410+r()*230,1.5+r()*4,1.2+r()*3);x.fillStyle=rgba('#c4e39a',.6);x.fill()}}})
    forma(x,[[-122+d*.5,548],[d*.5,562],[122+d*.5,548],[126+d*.5,582],[d*.5,598],[-126+d*.5,582]],{cor:R.aventalS,lw:3.4})}
  gola(x,o)}
export function gola(x,o={}){const R=o.roupa||ROUPA,d=Math.sin(rad(o.yaw||0))*26
  // gola marinheiro
  for(const l of[-1,1])forma(x,[[l*46,204,1],[l*92,228],[l*126,282],[l*104,322,1],[l*50+d*.6,300],[d,330,1],[l*10+d*.8,262]],{cor:l<0?R.gola:mix(R.gola,'#8f8a86',.35),lw:3.6,dentro:x=>{traco(x,[[l*98,236],[l*114,280],[l*98,310],[l*52+d*.6,289],[d+l*4,316]],rgba(R.lenco,.75),3)}})
  forma(x,[[d-16,318],[d+16,318],[d+19,344],[d-19,344]],{cor:R.lenco,lw:3.2});forma(x,[[d-12,342],[d-27,388],[d-9,380],[d-1,352]],{cor:mix(R.lenco,'#ffffff',.12),lw:3.2});forma(x,[[d+12,342],[d+24,392],[d+7,382],[d+1,352]],{cor:R.lenco,lw:3.2})}
export function braco(x,O,E,Wr,o={}){const R=o.roupa||ROUPA,C=o.pele||PELE,g=o.g||1,cor=o.escuro?R.blusaS:R.blusa,cl_=o.escuro?R.blusa:R.blusaL
  const u=o.punho??.42,m=[lerp(E[0],Wr[0],u),lerp(E[1],Wr[1],u)]
  const n=(a,b)=>{const d=[b[0]-a[0],b[1]-a[1]],q=Math.hypot(...d)||1;return[-d[1]/q,d[0]/q]}
  const N=n(E,Wr),gr=(a,b,w,c1,c2,c3)=>{const M=[(a[0]+b[0])/2,(a[1]+b[1])/2],k=n(a,b),z=(k[0]*-.6+k[1]*-.8)>0?1:-1;return linear(x,M[0]+k[0]*w*z,M[1]+k[1]*w*z,M[0]-k[0]*w*z,M[1]-k[1]*w*z,c1,[.4,c2],[1,c3])}
  const am=[lerp(O[0],E[0],.5),lerp(O[1],E[1],.5)]
  // um só degradê para a manga inteira: a emenda do cotovelo some
  const cx=(O[0]+E[0]+m[0])/3,cy=(O[1]+E[1]+m[1])/3,ex=Math.max(90,(Math.max(O[0],E[0],m[0])-Math.min(O[0],E[0],m[0]))/2+30),ey=Math.max(90,(Math.max(O[1],E[1],m[1])-Math.min(O[1],E[1],m[1]))/2+30)
  const GG=linear(x,cx-ex*.6,cy-ey*.8,cx+ex*.6,cy+ey*.8,cl_,[.45,cor],[1,R.blusaS]),dobras=(us,l)=>(x,Q,w,L,Rr)=>{for(const f of us){const i=Math.floor(f*(Q.length-1)),A=(l?Rr:L)[i];pincelada(x,[A,[lerp(A[0],Q[i][0],.7)+3,lerp(A[1],Q[i][1],.7)+7],Q[Math.min(Q.length-1,i+3)]],rgba(R.blusaS,.6),5,.6,.05)}}
  // a manga nasce do ombro: o começo dela some no tecido do tronco, em vez de virar uma bola por cima dele
  {const t=tela(x.canvas.width,x.canvas.height),l=O[0]<0?-1:1;t.setTransform(x.getTransform());membro(t,[O,am,E],[52*g,50*g,41*g],{ini:true,costura:true,cor:GG,lw:4,dentro:dobras([.35,.6,.82],0)})
    if(o.funde!==false){const cx=O[0]-l*30*g,cy=O[1]+6*g,r=104*g;t.globalCompositeOperation='destination-out';t.fillStyle=radial(t,cx,cy,0,r,[0,'rgba(0,0,0,1)'],[.3,'rgba(0,0,0,.94)'],[.62,'rgba(0,0,0,.4)'],[1,'rgba(0,0,0,0)']);t.fillRect(cx-r,cy-r,r*2,r*2)}
    x.save();x.setTransform(1,0,0,1,0,0);x.drawImage(t.canvas,0,0);x.restore()}
  // antebraço de pele por baixo do punho
  membro(x,[E,m,Wr],[26*g,27*g,20*g,16.5*g],{cor:gr(E,Wr,26*g,C.claro,C.base,C.sombra),linha:C.linha,lw:3.6,ponta:false,aberto:true})
  const meio=[lerp(E[0],m[0],.5),lerp(E[1],m[1],.5)]
  membro(x,[E,meio,m],[41*g,40*g,35*g],{ini:true,cor:GG,lw:4,ponta:false,aberto:true,dentro:dobras([.12,.45,.7],1)})
  {const v1=[O[0]-E[0],O[1]-E[1]],v2=[m[0]-E[0],m[1]-E[1]],a1=Math.hypot(...v1)||1,a2=Math.hypot(...v2)||1,b=[v1[0]/a1+v2[0]/a2,v1[1]/a1+v2[1]/a2],bm=Math.hypot(...b);if(bm>.3){const q=[b[0]/bm,b[1]/bm];pincelada(x,[[E[0]+q[0]*44*g,E[1]+q[1]*44*g],[E[0]+q[0]*14*g,E[1]+q[1]*14*g],[E[0]-q[0]*12*g+q[1]*8,E[1]-q[1]*12*g-q[0]*8]],rgba(INK,.75),5,.8,.05)}}
  // punho dobrado
  const a=m,b=[lerp(m[0],Wr[0],.16),lerp(m[1],Wr[1],.16)],w1=37*g,w2=34*g
  forma(x,[[a[0]+N[0]*w1,a[1]+N[1]*w1],[b[0]+N[0]*w2,b[1]+N[1]*w2],[b[0]-N[0]*w2,b[1]-N[1]*w2],[a[0]-N[0]*w1,a[1]-N[1]*w1]].map(p=>[...p,1]),{cor:gr(a,b,w1,'#fffaf0',R.gola,'#a89c8c'),lw:3.6})}
// ---------- mãos ----------
const dedo=(x,P,w,C,o={})=>{const r=membro(x,P,w,{cor:o.cor||linear(x,Math.min(...P.map(p=>p[0]))-8,Math.min(...P.map(p=>p[1]))-10,Math.max(...P.map(p=>p[0]))+8,Math.max(...P.map(p=>p[1]))+12,C.claro,[.4,C.base],[1,C.sombra]),linha:C.linha,lw:o.lw||3,aberto:true})
  if(o.unha){const e=r.e,a=r.ang+(o.vira||0);x.save();x.translate(e[0]-Math.cos(a)*1,e[1]-Math.sin(a)*1);x.rotate(a);elipse(x,2,o.uy||0,7.2,w[w.length-1]*.62);x.fillStyle=o.corUnha||'#f6cdbb';x.fill();x.strokeStyle=rgba(C.linha,.45);x.lineWidth=1.5;x.stroke();x.restore()}
  if(o.dobra)for(const u of o.dobra){const i=Math.floor(u*(r.Q.length-1)),q=r.Q[i],l=r.L[i];traco(x,[[lerp(q[0],l[0],.75),lerp(q[1],l[1],.75)],[lerp(q[0],l[0],.1),lerp(q[1],l[1],.1)]],rgba(C.linha,.4),1.8)}
  return r}
export function pincelObjeto(x,tinta=0,cor='#c9ff7a',L=250,desf=0){ // ponta em 0,0; cabo para cima
  forma(x,[[-4.5,-54],[4.5,-54],[3.4,-L+18],[0,-L],[-3.4,-L+18]],{cor:linear(x,-5,0,5,0,'#d58a4a','#a4572a','#5e2b16'),lw:2.6})
  forma(x,[[-6,-58,1],[6,-58,1],[6.6,-30,1],[-6.6,-30,1]],{cor:linear(x,-7,0,7,0,'#f4efe0','#b9b2a4','#6e6a66'),lw:2.6});traco(x,[[-6,-50],[6,-50]],'#6e6a66',1.6);traco(x,[[-6,-38],[6,-38]],'#6e6a66',1.6)
  if(desf>.05){forma(x,[[-6.4,-31,1],[6.4,-31,1],[9,-20],[7,-13],[-7,-13],[-9,-20]],{cor:'#4a2414',lw:2.2});for(const[k,l]of[[-1,.94],[-.6,1.08],[-.2,.95],[.22,1.1],[.62,.97],[1,1.05]]){const e=[k*15*desf,-31+30*l],m=[k*9,-17];pincelada(x,[[k*5,-30],m,e],'#24100a',8,.95,.12);pincelada(x,[[k*5,-30],m,e],'#5e2e1a',4.6,.95,.12);if(tinta)pincelada(x,[[lerp(m[0],e[0],.15),lerp(m[1],e[1],.15)],[lerp(m[0],e[0],.6),lerp(m[1],e[1],.6)],e],cor,5.4,.75,.15)}return}
  forma(x,[[-6.4,-31,1],[6.4,-31,1],[6.6,-18],[0,0,1],[-6.6,-18]],{cor:linear(x,-6,0,6,0,'#6b3a22','#2f150c'),lw:2.4});if(tinta){forma(x,[[-6.4,-18],[6.4,-18],[4.2,-8],[0,0,1],[-4.2,-8]],{cor:cor,lw:1.6,linha:'#4e8a2a'})}}
// pinça segurando pincel. Origem = ponto da pinça; mão se estende para +x. ang = inclinação do pincel
export function maoPincel(x,o={}){const C=o.pele||PELE,a=o.ang??.62,av=o.avanco??74,uc=o.corUnha
  dedo(x,[[104,22],[72,36],[50,40],[44,54],[62,62]],[13,13,11.5,10.5,9.5],C,{cor:C.sombra})
  dedo(x,[[98,6],[62,16],[34,22],[24,38],[40,50]],[14,14,12.5,11.5,10.5],C)
  dedo(x,[[92,-10],[56,-10],[26,0],[8,18]],[14.5,14,12.5,10.5],C,{unha:1,corUnha:uc,vira:-.2})
  forma(x,[[176,34,1],[140,46],[112,52],[82,44],[62,10],[70,-46],[104,-46],[140,-32],[176,-16,1]],{semFecho:true,cor:linear(x,80,-44,130,60,C.claro,[.4,C.base],[1,C.sombra]),linha:C.linha,lw:3,dentro:x=>{mancha(x,92,-4,34,20,C.sombra,.35);pincelada(x,[[104,-34],[124,-20],[134,2]],rgba(C.fundo,.35),3)}})
  x.fillStyle=C.base;x.beginPath();x.ellipse(76,-20,13,22,0,0,7);x.fill()
  dedo(x,[[90,-34],[52,-50],[22,-40],[3,-8]],[16,14.5,12.5,10],C,{unha:1,corUnha:uc,vira:-.35,uy:-1,dobra:[.36,.42]})
  x.save();x.rotate(a);x.translate(0,av);if(o.objeto)o.objeto(x);else pincelObjeto(x,o.tinta??1,o.corTinta,o.cabo,o.desf||0);x.restore()
  dedo(x,[[122,34],[84,40],[46,32],[24,20],[3,5]],[19,17,14.5,12.5,10],C,{unha:1,corUnha:uc,uy:1.5,dobra:[.62,.67]})
  mancha(x,112,24,24,14,C.base,.95);mancha(x,174,9,22,17,C.base,.8);return{ponta:[-Math.sin(a)*av,Math.cos(a)*av]}}
// pincel com a ponta em 'tip': ag = ângulo do pincel na tela, r = giro da mão (antebraço segue +x girado), l=-1 espelha
export function poseP(tip,ag,r,g,l=1,av=74){const h=[tip[0]+l*Math.sin(ag)*av*g,tip[1]-Math.cos(ag)*av*g],c=Math.cos(r),s=Math.sin(r);return{h,g,l,r,ang:ag-r,av,wr:[h[0]+l*g*(172*c-10*s),h[1]+g*(172*s+10*c)]}}
export function maoP(x,p,o={}){x.save();x.translate(...p.h);x.scale(p.l*p.g,p.g);x.rotate(p.r);maoPincel(x,{ang:p.ang,avanco:p.av,...o});x.restore()}
// palma aberta. Origem = pulso; dedos para cima. abre 0..1
export function maoAberta(x,o={}){const C=o.pele||PELE,k=o.abre??1,f=o.fecha??0,l=o.lado??1;x.save();x.scale(l,1)
  const D=[[-37,-78,-.34,62,12],[-13,-90,-.11,74,13],[12,-90,.1,70,13],[36,-78,.32,54,11]]
  forma(x,[[-20,0,1],[-30,-22],[-47,-56],[-47,-84],[-14,-98],[14,-98],[44,-86],[46,-52],[34,-20],[22,0,1]],{semFecho:true,cor:radial(x,-6,-56,8,74,C.claro,C.base,C.sombra),linha:C.linha,lw:3.2,dentro:x=>{mancha(x,-30,-36,20,30,C.rubor,.22);mancha(x,28,-40,18,30,C.rubor,.22)}})
  const T=[[-6,-30],[-34,-38],[-62,-56],[-78-8*k,-80],[-86-14*k,-104]];dedo(x,T,[20,19,15.5,12.5,10],C,{dobra:[.72]});x.save();x.beginPath();curva(x,[[-17,-5],[-26,-22],[-42,-40],[-44,-60],[-44,-84],[-10,-88],[30,-80],[34,-30],[18,-4]]);x.clip();x.fillStyle=radial(x,-6,-56,8,74,C.claro,C.base,C.sombra);x.fillRect(-80,-120,160,120);mancha(x,28,-40,18,30,C.rubor,.22);x.restore();mancha(x,-44,-50,15,17,C.base,.95)
  for(const[X,Y,a,L,w]of D){const A=a*(.35+.75*k),d=u=>[X+Math.sin(A)*L*u,Y+8-Math.cos(A)*L*u*(1-f*.45)];dedo(x,[d(0),d(.5),d(1.02)],[w+1,w,w-1.5],C,{dobra:[.34,.68]})}
  x.fillStyle=C.base;for(const[X,Y]of D){mancha(x,X,Y+8,13,12,C.base,.9)}
  pincelada(x,[[-38,-66],[-10,-62],[12,-74],[30,-78]],rgba(C.fundo,.45),2.6);pincelada(x,[[-40,-56],[-10,-46],[24,-50],[42,-56]],rgba(C.fundo,.45),2.6);pincelada(x,[[-36,-64],[-14,-50],[-12,-22],[-18,-8]],rgba(C.fundo,.5),2.8);x.restore()}
// punho fechado em volta de uma corrente vertical. Origem = centro do punho; pulso para baixo-direita
export function maoPuxa(x,o={}){const C=o.pele||PELE
  forma(x,[[4,86],[-9,46],[-8,-40],[14,-56],[40,-48],[56,-22],[59,14],[52,50],[40,82]],{semFecho:true,cor:linear(x,-10,-40,60,50,C.base,[.5,C.base],[1,C.sombra]),linha:C.linha,lw:3.2})
  const Y=[-38,-15,8,29];Y.forEach((y,i)=>dedo(x,[[(i?44:34)-i*2,y+(i?-2:1)],[16,y-9+(i?0:1)],[-16+i*2,y-5],[-25+i*2.5,y+3],[-13+i*2,y+9]],[12,12.5,12,11,8.5].map(v=>v*(1-i*.05)),C,{dobra:[.3]}))
  {x.save();x.beginPath();curva(x,[[-6,-40],[14,-54],[40,-46],[54,-22],[57,14],[50,50],[42,78],[2,84],[-10,46]]);x.clip();for(const y of[-42,-19,4,25])mancha(x,46,y,22,17,C.base,1);x.restore()}
  dedo(x,[[34,38],[14,18],[-6,2],[-20,-14]],[15,14,12,9.5],C,{unha:1,vira:0,dobra:[.55]});mancha(x,34,38,16,14,C.base,.9)}
// mão segurando lenço contra o rosto. Origem = centro dos nós dos dedos; pulso para baixo
export function maoLenco(x,o={}){const C=o.pele||PELE
  forma(x,[[-58,-62],[-22,-84],[24,-78],[52,-50],[60,-6],[74,44],[46,58],[30,96],[4,66],[-26,104],[-42,58],[-72,48],[-60,-6]],{cor:linear(x,-60,-60,60,90,'#ffffff',[.5,'#e9e4dc'],[1,'#a9a4a8']),linha:'#4a4248',lw:3.4,dentro:x=>{for(const P of[[[-40,-50],[-34,0],[-54,40]],[[30,-60],[36,0],[56,40]],[[-10,40],[-20,70],[-28,98]],[[14,30],[22,60],[30,90]]])pincelada(x,P,'rgba(110,104,122,.55)',5,.1,.1);if(o.sangue){mancha(x,-34,-30,26,24,'#a3171c',.85*o.sangue);mancha(x,-20,-48,12,10,'#a3171c',.7*o.sangue)}}})
  forma(x,[[-16,100,1],[-32,48],[-34,2],[-20,-16],[26,-16],[42,6],[40,46],[30,96,1]],{semFecho:true,cor:linear(x,-36,0,46,70,C.claro,[.45,C.base],[1,C.sombra]),linha:C.linha,lw:3.2,dentro:x=>{for(const q of[-18,2,20])pincelada(x,[[q,4],[q+2,30],[q+3,56]],rgba(C.fundo,.3),3)}})
  for(const[X,L,a]of[[-26,46,-.2],[-7,56,-.06],[13,54,.08],[31,42,.22]])dedo(x,[[X,8],[X+Math.sin(a)*L*.55,-L*.5],[X+Math.sin(a)*L*.7,-L]],[11.5,11.5,9.8],C,{unha:1,dobra:[.45]})
  for(const X of[-24,-6,13,29])mancha(x,X,8,12,11,C.base,.95)
  dedo(x,[[-26,48],[-46,28],[-56,4]],[14,12.5,10],C,{unha:1});mancha(x,-26,46,14,12,C.base,.9)}
// quanto girar uma mão desenhada 'para cima' para continuar a linha do antebraço
export const segue=(E,w,k=.85)=>Math.atan2(w[0]-E[0],-(w[1]-E[1]))*k
export function grau(x,dx,dy,fn,r=0,s=1){x.save();x.translate(dx,dy);x.rotate(r);x.scale(Math.abs(s),s<0?-s:s);if(s<0)x.scale(-1,1);fn(x);x.restore()}

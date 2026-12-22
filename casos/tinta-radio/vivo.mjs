// Corpo vivo: a coluna curva como uma peça só, o ombro acompanha a mão, a roupa atrasa. Tudo em segundos, nunca em quadros.
import {lerp,cl,mix,comDobra,rgba,linear,radial,forma,traco,pincelada,mancha,membro,curva,elipse,INK} from './base.mjs'
import * as K from './cabeca.mjs';import * as B from './corpo.mjs'
const S5=x=>{x=cl(x);return x*x*x*(x*(x*6-15)+10)},lomba=(x,a,b)=>{const u=cl((x-a)/(b-a)),s=Math.sin(Math.PI*u);return s*s}
// gesto de 0 a 1 com antecipação (recua antes) e assentamento (passa e volta), sem quina de velocidade
export const gesto=(t,a,b,an=.09,ov=.07)=>{const d=b-a,A=a-d*.32,Z=b+d*.45;if(t<=A)return 0;if(t>=Z)return 1;return S5((t-a)/d)-an*lomba(t,A,a+d*.36)+ov*lomba(t,b-d*.2,Z)}
// parte presa que chega atrasada e balança: a mesma curva, um pouco antes no tempo
export const atraso=(f,t,l=.07,m=.55)=>{const a=f(t-l),b=f(t-l*2);return a+(a-b)*m}
export const vel=(f,t,h=.02)=>(f(t+h)-f(t-h))/(2*h)
// p: tor e cab em radianos (positivo = direita da tela), omb:[[dx,dy],[dx,dy]] esquerdo/direito, resp 0..1, desl do corpo, barra = atraso da roupa embaixo
export function corpoVivo(p={}){const{tor=0,cab=tor,omb=[[0,0],[0,0]],resp=0,desl=[0,0],barra=0,base=880,peito=0}=p
  const ang=y=>{const a=tor*S5((base-y)/(base-330)*.95);return y>262?a:lerp(cab,a,S5((y-128)/134))}
  const Y0=1040,ps=4,T=[];let sx=desl[0],sy=Y0+desl[1];for(let y=Y0;y>=-300;y-=ps){T.push([sx,sy,ang(y)]);const a=ang(y-ps/2);sx+=Math.sin(a)*ps;sy-=Math.cos(a)*ps}
  const s=y=>{const f=cl((Y0-y)/ps,0,T.length-1.001),i=Math.floor(f),u=f-i,a=T[i],b=T[i+1];return[lerp(a[0],b[0],u),lerp(a[1],b[1],u),lerp(a[2],b[2],u)]}
  const D=(X,Y)=>{if(Y>Y0)return[X+desl[0],Y+desl[1]]
    const g=Math.exp(-(((Y-390)/120)**2)),h=Math.exp(-(((Y-285)/90)**2));X*=1+(.02*resp+.03*peito)*g;Y-=5*resp*h
    const l=X<0?0:1,w=Math.exp(-(((Math.abs(X)-172)/84)**2)-(((Y-292)/(Y<292?70:120))**2));X+=omb[l][0]*w;Y+=omb[l][1]*w
    if(barra&&Y>420)X+=barra*((Y-420)/500)**1.6
    const q=s(Y),c=Math.cos(q[2]),n=Math.sin(q[2]);return[q[0]+X*c,q[1]+X*n]}
  const pe=s(150);{const a=pe[2],q=p.queixo??12;pe[0]-=Math.sin(a)*q;pe[1]+=Math.cos(a)*q}
  return{D,p,ombro:l=>D((l||-1)*150,302),cabeca:(x,f)=>{x.save();x.translate(pe[0],pe[1]);x.rotate(pe[2]);x.translate(0,-150);f(x);x.restore()},
    naCabeca:(X,Y)=>{const c=Math.cos(pe[2]),n=Math.sin(pe[2]);return[pe[0]+X*c-(Y-150)*n,pe[1]+X*n+(Y-150)*c]},
    corpo:(x,f)=>comDobra(D,()=>f(x)),
    braco:(x,l,w,o={})=>{l=l||-1;const S=D(l*150,302),E=junta(S,w,o.l1||214,o.l2||198,o.dir??-l);B.braco(x,S,o.E||E,w,o);return E}}}
// braço numa camada por cima (mão na frente de um objeto): o ombro fica só na camada do corpo, sem bola nem emenda
export const soltaOmbro=(x,V,l,r=215)=>{const S=V.ombro(l);x.save();x.globalCompositeOperation='destination-out';x.fillStyle=radial(x,S[0],S[1],0,r,[0,'rgba(0,0,0,1)'],[.6,'rgba(0,0,0,1)'],[1,'rgba(0,0,0,0)']);x.fillRect(S[0]-r,S[1]-r,r*2,r*2);x.restore()}
export function junta(S,Tg,l1,l2,l){const dx=Tg[0]-S[0],dy=Tg[1]-S[1],d=cl(Math.hypot(dx,dy),Math.abs(l1-l2)+4,l1+l2-3),a=Math.atan2(dy,dx),c=Math.acos(cl((l1*l1+d*d-l2*l2)/(2*l1*d),-1,1));return[S[0]+Math.cos(a+c*l)*l1,S[1]+Math.sin(a+c*l)*l1]}
// quanto o ombro sobe e avança para a mão chegar lá
export const ombroPara=(w,l,k=1)=>[cl((w[0]-l*190)/420,-1,1)*20*k,-cl((470-w[1])/430,0,1.1)*30*k]
// ---------- mãos novas ----------
const pele=(x,P,C)=>linear(x,Math.min(...P.map(p=>p[0]))-8,Math.min(...P.map(p=>p[1]))-10,Math.max(...P.map(p=>p[0]))+8,Math.max(...P.map(p=>p[1]))+12,C.claro,[.4,C.base],[1,C.sombra])
export function dedo(x,P,w,C,o={}){const r=membro(x,P,w,{cor:o.cor||pele(x,P,C),linha:C.linha,lw:o.lw||3,aberto:true})
  if(o.unha){const e=r.e,a=r.ang+(o.vira||0);x.save();x.translate(e[0]-Math.cos(a),e[1]-Math.sin(a));x.rotate(a);x.beginPath();x.ellipse(1,o.uy||0,7.4,w[w.length-1]*.64,0,0,7);x.fillStyle=o.corUnha||'#f6cdbb';x.fill();x.strokeStyle=rgba(C.linha,.45);x.lineWidth=1.5;x.stroke();x.restore()}
  for(const u of o.dobra||[]){const i=Math.floor(u*(r.Q.length-1)),q=r.Q[i],a=r.L[i],b=r.R[i];traco(x,[[lerp(q[0],a[0],.5),lerp(q[1],a[1],.5)],[lerp(q[0],b[0],.5),lerp(q[1],b[1],.5)]],rgba(C.linha,.35),1.8)}return r}
// dorso da mão pousada. Origem = pulso, dedos para -y. curva 0..1 dobra os dedos; abre 0..1 separa; lado=1 polegar à esquerda
export function maoDorso(x,o={}){const C=o.pele||B_PELE,c=o.curva??.3,k=o.abre??.3,l=o.lado??1,t=o.toque||[0,0,0,0];x.save();x.scale(l,1)
  const D=[[-31,-74,-.2,60,12.4],[-10,-84,-.05,70,13],[12,-82,.09,66,12.6],[32,-70,.24,52,11.2]]
  dedo(x,[[-14,-24],[-40,-44],[-58-8*k,-68],[-60-14*k,-96+c*14]],[17,16,13.5,10.5],C,{unha:1,dobra:[.68]})
  forma(x,[[-22,6,1],[-31,-24],[-43,-56],[-42,-80],[-12,-94],[14,-93],[42,-78],[42,-48],[32,-20],[23,6,1]],{semFecho:true,cor:radial(x,-8,-52,8,78,C.claro,C.base,C.sombra),linha:C.linha,lw:3.2,dentro:x=>{mancha(x,28,-34,18,34,C.fundo,.22)}})
  for(let i=0;i<4;i++){const[X,Y,a0,L,w]=D[i],a=a0*(.5+1.1*k),q=t[i],d=(u,e)=>[X+Math.sin(a)*L*u,Y+6-Math.cos(a)*L*u*(1-c*.42)+e];dedo(x,[d(0,0),d(.5,-c*12-q*5),d(1.02,c*7-q*10)],[w+1.4,w,w-2],C,{unha:1,dobra:[.5]})}
  for(const[X,Y]of D){mancha(x,X,Y+8,13.5,12,C.base,.95);traco(x,[[X-6,Y+3],[X,Y-1],[X+6,Y+3]],rgba(C.linha,.32),2)}
  for(const X of[-22,-6,11,25])pincelada(x,[[X*.95,-62],[X*.6,-36],[X*.4,-16]],rgba(C.fundo,.2),3,.1,.05);x.restore()}
// mão solta de quem anda. Origem = pulso, dedos para +y; f = para que lado os dedos dobram
export function maoSolta(x,o={}){const C=o.pele||B_PELE,f=o.f||1;x.save();x.scale(f,1)
  for(const[X,Y,L,d,w]of[[-13,54,44,.05,9.5],[-3,58,50,.16,10.5],[8,56,48,.28,10.5]])dedo(x,[[X,Y-8],[X+Math.sin(d)*L*.5+3,Y+L*.5],[X+Math.sin(d)*L+13,Y+L*.86]],[w+1.5,w,w-2],C,{dobra:[.45]})
  forma(x,[[-17,-6,1],[-22,24],[-24,54],[-8,66],[14,64],[25,46],[22,18],[16,-6,1]],{semFecho:true,cor:linear(x,-22,0,26,60,C.claro,[.4,C.base],[1,C.sombra]),linha:C.linha,lw:3})
  dedo(x,[[15,20],[27,42],[29,66],[25,84]],[12,12,10.5,8.5],C,{unha:1});mancha(x,13,26,12,14,C.base,.9);x.restore()}
const B_PELE=K.PELE
// ---------- andar de verdade: o pé pousa pelo calcanhar, fica parado no chão, sai pela ponta ----------
export const CHAO=1250,PASSO={A:150,T:.96,c:.58},veloc=(o=PASSO)=>2*o.A/(o.c*o.T) // unidades do corpo por segundo: o cenário anda junto, sem patinar
function pe(ph,o){const{A,c}=o,p=((ph%1)+1)%1;if(p<c){const u=p/c;return{x:A-2*A*u,y:0,a:-.38*(1-suaveS(cl(p/.1)))+.75*suaveS(cl((p-.4)/(c-.4))),l:Math.max(0,(p-.4)/(c-.4))}}
  const u=(p-c)/(1-c);return{x:lerp(-A,A,S5(u*.86+.07-.07*Math.cos(Math.PI*u)*0)),y:-74*Math.sin(Math.PI*Math.min(1,u*1.02))**1.2,a:lerp(.75,-.38,suaveS(cl(u*1.25))),l:1-u}}
const suaveS=x=>x*x*(3-2*x)
export function andarilha(x,m,t,o={}){const d=o.d||1,P={...PASSO,...(o.passo||{})},f=t/P.T+(m.f||0),R=m.roupa||B.ROUPA,PE=m.pele||B_PELE,c4=Math.cos(4*Math.PI*f),s2=q=>Math.cos(2*Math.PI*(f-q))
  const hy=c4*9,giro=s2(0),QY=648+hy // quadril: baixo quando os pés estão longe um do outro
  const L=[0,.5].map((q,i)=>{const g=pe(f+q,P);if(o.rampa){g.y-=o.rampa*g.x;if(g.l<1&&g.y<-1)g.y-=0}const hx=d*(i?-10:14),H=[hx,QY],tn=[hx+d*g.x-d*Math.sin(g.a)*18*0,CHAO+g.y-46-Math.max(0,g.a)*34],J=junta(H,tn,291,279,-d);return{...g,H,tn,J,i}})
  const V=corpoVivo({base:600,desl:[0,hy],tor:d*((o.inclina??.05)+.012*s2(.08)),cab:d*(.02-.02*s2(.2))+(o.cab||0),omb:[[d*giro*13,-4-3*c4+(o.aceno?.[0]||0)],[d*giro*13,-4-3*c4+(o.aceno?.[1]||0)]],resp:.4})
  const e={yaw:d*34,pitch:2+2.5*Math.cos(4*Math.PI*(f-.09)),lid:pisca3(t,m.f||0),smile:.6,look:[d*.35,.05],coque:[-d*3-2.4*Math.sin(4*Math.PI*f),4.5*Math.cos(4*Math.PI*(f-.14))],fio:-d*7-5*Math.sin(4*Math.PI*(f-.06)),...(o.e||{})}
  // braço de trás balança ao contrário da perna do mesmo lado
  const balanco=(l,q)=>{const S=V.ombro(l),b=Math.cos(2*Math.PI*(f+q-.03)),a=d*b*.4-d*.02,r=366-Math.abs(b)*8,w=[S[0]+Math.sin(a)*r+l*16,S[1]+Math.cos(a)*r-(b>0?b*b*46:0)];return{S,w,b}}
  const longe=d>0?1:-1,perto=-longe,BL=balanco(longe,0),BP=balanco(perto,.5)
  const braco=(l,q,esc)=>{const E=V.braco(x,l,q.w,{roupa:R,pele:PE,escuro:esc,punho:.8,g:.98,dir:d,l1:200,l2:184}),r=Math.atan2(q.w[0]-E[0],q.w[1]-E[1]);x.save();x.translate(...q.w);x.rotate(-r*.8);x.scale(.92,.92);maoSolta(x,{pele:PE,f:d});x.restore()}
  const perna=q=>{const mei=mix(R.blusaS,'#1a1418',.72);membro(x,[q.H,q.J,q.tn],[52,40,25],{cor:linear(x,q.J[0]-40,0,q.J[0]+40,0,mix(mei,'#ffffff',.16),mei),lw:4,ponta:false,k:.45});x.save();x.translate(...q.tn);x.rotate(d*q.a);x.scale(d,1)
    // botina: a sola dobra na ponta quando o calcanhar sobe
    const dob=q.a>0?q.a*.62:0;forma(x,[[-24,-44,1],[25,-44,1],[27,-8],[46,8],[66+dob*6,18-dob*26],[78+dob*2,32-dob*40],[72,44-dob*44],[34,44],[-2,42],[-30,44,1],[-33,20],[-25,-4]],{cor:linear(x,-30,-40,50,44,'#6b4632','#3a221a','#1c100c'),lw:4,dentro:x=>{mancha(x,40,14,22,9,'#d9a27a',.35)}});forma(x,[[-33,38,1],[-10,38,1],[-12,52,1],[-31,52,1]],{cor:'#140b08',lw:2.6});for(let i=0;i<3;i++)traco(x,[[8,-34+i*13],[24,-32+i*13]],'#c9a06a',2.4);x.restore()}
  const lg=L[d>0?1:0],pt=L[d>0?0:1]
  const HY=1022+hy*.7,xh=q=>{const a=q.J,b=q.tn,u=cl((HY-a[1])/(b[1]-a[1]));return HY<a[1]?lerp(q.H[0],a[0],(HY-q.H[1])/(a[1]-q.H[1])):lerp(a[0],b[0],u)}
  const ant=t2=>{const f0=f-t2,k=[0,.5].map(q=>pe(f0+q,P).x*.62);return[Math.min(...k),Math.max(...k)]},at=ant(.09),fr=Math.max(xh(L[0]),xh(L[1]),14+at[1]*.5)+46,tr=Math.min(xh(L[0]),xh(L[1]),-14+at[0]*.5)-46
  const la=o.acenaLonge?longe:perto,comAcena=()=>{const w=o.acena(V);V.braco(x,la,w.w,{roupa:R,pele:PE,punho:.66,g:.98,dir:w.dir??la*-1,l1:200,l2:184,escuro:la===longe});x.save();x.translate(...w.w);x.rotate(w.r||0);x.scale(.85,.85);if(w.mao)w.mao(x);else B.maoAberta(x,{pele:PE,lado:la,abre:.6});x.restore()}
  if(o.acenaLonge)comAcena();else braco(longe,BL,1)
  forma(x,[[tr+8,HY-14],[lerp(tr,fr,.5),HY-34],[fr-8,HY-14],[fr-10,HY+4],[lerp(tr,fr,.5),HY+12],[tr+10,HY+4]],{cor:'#120c14',lw:3})
  perna(lg);perna(pt)
  const JX=q=>q.J[0],jf=Math.max(JX(L[0]),JX(L[1])),jt=Math.min(JX(L[0]),JX(L[1])),onda=i=>Math.sin(2*Math.PI*f*2-i*1.1)*5
  const Q0=V.D(0,560),SAIA=[[Q0[0]-76,Q0[1],1],[-104,QY],[Math.min(-108,jt-34),QY+150],[tr-6,HY-10],[tr+6,HY+8],[lerp(tr,fr,.22),HY+15+onda(1)],[lerp(tr,fr,.5),HY+10+onda(2)],[lerp(tr,fr,.78),HY+15+onda(3)],[fr-6,HY+8],[fr+6,HY-10],[Math.max(108,jf+34),QY+150],[104,QY],[Q0[0]+76,Q0[1],1]]
  forma(x,SAIA,{cor:linear(x,d>0?tr:fr,0,d>0?fr:tr,0,R.blusaS,mix(R.blusaS,'#0c0a14',.3),mix(R.blusaS,'#0c0a14',.6)),lw:4.4,dentro:x=>{for(let i=0;i<8;i++){const u=.08+i*.12,a=[Q0[0]+lerp(-70,70,u),Q0[1]+16],b=[lerp(tr,fr,u)+onda(i)*.8,HY+6],c=[lerp(lerp(-104,104,u),lerp(jt-40,jf+40,u),.6),QY+140];pincelada(x,[a,c,b],i%2?'rgba(6,5,12,.5)':rgba(R.blusa,.35),i%2?10:6,.12,.7)}}})
  if(o.avental!==false){const u0=d>0?.42:.18,u1=d>0?.86:.58,hy2=HY-64,A=[[Q0[0]-52+d*16,Q0[1]-4,1],[Q0[0]+52+d*16,Q0[1]-4,1],[lerp(-60,100,d>0?1:.6)+0,QY+20],[lerp(tr,fr,u1)+onda(2)*.7,hy2,1],[lerp(tr,fr,(u0+u1)/2),hy2+14+onda(1)],[lerp(tr,fr,u0)+onda(0)*.7,hy2,1],[lerp(-100,60,d>0?.4:0),QY+20]];forma(x,A,{cor:linear(x,-60,560,60,960,R.aventalL,[.4,R.avental],[1,R.aventalS]),lw:4,dentro:x=>{for(const u of[.25,.5,.75])pincelada(x,[[Q0[0]+lerp(-40,70,u),Q0[1]+30],[lerp(-60,90,u),QY+120],[lerp(tr,fr,lerp(u0,u1,u)),hy2]],rgba(R.aventalS,.6),7,.05,.6)}})}
  // tronco por cima da saia, cortado na cintura
  x.save();x.beginPath();x.rect(-400,-400,800,400+592+hy);x.clip();V.corpo(x,x=>{B.pescoco(x,e,PE);B.tronco(x,{yaw:e.yaw*.9,roupa:R,avental:o.avental});if(o.sobre)o.sobre(x,e)});x.restore()
  V.cabeca(x,x=>K.grace(x,e,{luz:-1,pele:PE,cab:m.cab||K.CAB,R:m.R,pinta:m.gr,marca:m.gr,bob:m.bob,fita:m.fita,...(o.opCab||{})}))
  if(o.acena&&!o.acenaLonge)comAcena();else braco(perto,BP,0)
  return{V,e,maos:[BL.w,o.acena?o.acena(V).w:BP.w],L}}
const pisca3=(t,f)=>Math.max(0,1-Math.abs(((t+f*3)%2.7)-.6)/.085)

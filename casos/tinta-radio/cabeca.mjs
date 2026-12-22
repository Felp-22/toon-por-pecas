// Cabeça em 2,5D: os traços ficam sobre um volume e giram com ele (yaw, pitch em graus).
import {pincelObjeto} from './corpo.mjs'
import {INK,lerp,cl,rad,rnd,mix,rgba,linear,radial,forma,traco,pincelada,membro,mancha,elipse,curva,amostra,macio} from './base.mjs'
export const PELE={claro:'#fbe0c6',base:'#f2c7a4',sombra:'#cf8f6c',fundo:'#a4614a',rubor:'#e0705c',linha:'#4a261b'}
export const DOENTE={claro:'#eadfce',base:'#d9c3ab',sombra:'#a98a78',fundo:'#7c5c55',rubor:'#b98a80',linha:'#3b2622'}
export const ROSTO={larg:[85,95,99,99,85,58,28],ys:[-92,-40,-4,36,82,111,136],queixo:142,olho:23,olhoL:13.2,olhoA:18.4,iris:'#7a5326',iris2:'#c99a4e',nariz:.82,boca:13.2,labio:'#c4554d',labio2:'#e07f70',cilio:1,sobr:'#3f2216',sobrL:5.6}
const E0={yaw:0,pitch:0,lid:0,look:[0,0],brow:0,worry:0,smile:0,open:0,wide:0}
export function projetor(e){const Y=rad(e.yaw),Pp=rad(e.pitch);return(a,y,r=1)=>{const t=rad(a)+Y;return[100*r*Math.sin(t),y*Math.cos(Pp)+100*r*Math.cos(t)*Math.sin(Pp)*.62]}}
export function contornoRosto(e,R=ROSTO){const s=Math.sin(rad(e.yaw)),py=Math.sin(rad(e.pitch))*46,K=[.02,.06,.03,.1,.2,.3,.36],o=[]
  const X=(i,l)=>{let w=R.larg[i];const longe=l*s>0;if(longe&&i==2)w-=Math.abs(s)*9;if(longe&&i==3)w-=Math.abs(s)*3;if(!longe&&i>=4&&i<6)w+=Math.abs(s)*7;return l*w+K[i]*s*100}
  const yy=i=>R.ys[i]+py*[.7,.85,1,.9,.7,.55,.45][i]*(e.pitch>0?1:.8)
  for(let i=0;i<7;i++)o.push([X(i,1),yy(i)]);o.push([s*37,R.queixo+py*.42]);for(let i=6;i>=0;i--)o.push([X(i,-1),yy(i)]);return o}
export function orelha(x,e,C,lado=-1){const P=projetor(e),p=P(88*lado,16,1);if(p[0]*lado<72)return;x.save();x.translate(p[0]+lado*4,p[1]);x.scale(lado,1)
  forma(x,[[-8,-24],[8,-30],[16,-16],[12,4],[4,22],[-6,24]],{cor:C.base,linha:C.linha,lw:3.2,dentro:x=>mancha(x,2,0,10,20,C.sombra,.7)});traco(x,[[2,-20],[9,-12],[5,2],[0,8]],rgba(C.linha,.7),2);x.restore()}
export function rosto(x,e0,C=PELE,R=ROSTO,op={}){
  const e={...E0,...e0},P=projetor(e),s=Math.sin(rad(e.yaw)),Lz=op.luz??-1 // lado de onde vem a luz
  const B=contornoRosto(e,R)
  forma(x,B,{cor:linear(x,Lz*95,-60,-Lz*100,90,C.claro,[.45,C.base],[1,C.sombra]),linha:op.careca?rgba(C.linha,.42):C.linha,lw:op.careca?2.8:3.6,dentro:x=>{
    if(!op.careca)mancha(x,...P(0,-55,.9),70,46,C.claro,.75)
    mancha(x,-Lz*98+s*10,40,52,120,C.fundo,.5);mancha(x,-Lz*60+s*34,140,70,34,C.fundo,.42)
    const c1=P(-42,46,.98),c2=P(42,46,.98);for(const[c,l]of[[c1,-1],[c2,1]])mancha(x,c[0],c[1],25*(1-.35*Math.max(0,l*s)),19,C.rubor,op.rubor??.52)
    if(op.magro){for(const l of[-1,1]){const c=P(44*l,72,.98);mancha(x,c[0],c[1],17,34,C.fundo,.55*op.magro,l*.35)}}
    mancha(x,...P(0,121,.86),26,7,C.sombra,.5);mancha(x,...P(0,139,.8),24,13,C.claro,.5)
    if(!op.careca)mancha(x,...P(0,-94,.8),110,26,C.fundo,.42)
  }})
  // cavidade dos olhos e lateral do nariz
  for(const l of[-1,1]){const c=P(l*(R.olho-2),-10,.99);mancha(x,c[0],c[1],25,20,op.olheira?'#7b5563':C.sombra,op.olheira?.4+.3*op.olheira:.38)}
  if(op.olheira)for(const l of[-1,1]){const c=P(l*R.olho,16,.99);mancha(x,c[0],c[1],19,9,'#6d4256',.6*op.olheira)}
  const tip=P(0,50,1.05+.2*R.nariz)
  {x.save();const a=P(-Lz*4,-22,1),b=P(-Lz*3,20,1.12),c=tip,d=P(-Lz*12,56,1.02),f=P(-Lz*11,10,.98)
    x.beginPath();curva(x,[a,b,[c[0]-Lz*2,c[1]+4],d,f],true);x.fillStyle=linear(x,b[0],b[1],f[0]-Lz*4,f[1],rgba(C.sombra,.62),rgba(C.sombra,0));x.fill();x.restore()}
  mancha(x,tip[0]+Lz*3,tip[1]-6,8,8,'#ffffff',.42);mancha(x,...P(Lz*1.5,10,1.08),4,24,'#fff6e8',.5)
  if(Math.abs(e.yaw)>9){const l=Math.sign(s);pincelada(x,[P(l*7,-20,1.0),P(l*3.4,4,1.08),P(l*2.4,28,1.16),[tip[0]+l*5.5,tip[1]-3],[tip[0]+l*2,tip[1]+8]],rgba(C.linha,op.careca?.85:.6),2.6,.05,.4)}
  const n1=P(-9.5,56,1.05),n2=P(9.5,56,1.05),nb=P(0,62,1.12)
  mancha(x,nb[0],nb[1]+6,17,7,C.fundo,.42)
  for(const[n,l]of[[n1,-1],[n2,1]]){const ad=l*s>.16;if(!ad)pincelada(x,[[n[0]+l*1,n[1]-9],[n[0]+l*3.6,n[1]-2],[n[0]+l*1,n[1]+5],[n[0]-l*3,n[1]+5]],C.linha,3,.2,.2)
    const h=P(l*4.6,60,1.1);x.save();x.translate(h[0],h[1]);x.rotate(l*.35);x.scale(1-.5*Math.max(0,l*s*1.6),1);elipse(x,0,0,3.7,2);x.fillStyle=rgba('#4a1a14',.85);x.fill();x.restore()}
  pincelada(x,[P(-3.4,63,1.1),[nb[0],nb[1]+2.5],P(3.4,63,1.1)],rgba(C.linha,.75),2.2,.1,.1)
  for(const l of[-1,1])olho(x,e,P,C,R,l,op)
  boca(x,e,P,C,R,op)
  if(op.pinta){const p=P(-18,70,1);elipse(x,p[0],p[1],1.9,1.9);x.fillStyle='#5b2c1f';x.fill()}
  return{B,P,tip}}
function olho(x,e,P,C,R,l,op){
  const s=Math.sin(rad(e.yaw)),i=P(l*(R.olho-R.olhoL+1),3,.98),o=P(l*(R.olho+R.olhoL+2),-2.5,.98),m=P(l*(R.olho+1),0,.99)
  const w=o[0]-i[0],A=R.olhoA*(1+e.wide*.35),lid=cl(e.lid),top=lerp(-A,8.5,lid),bot=8.5-(e.smile>0?e.smile*2.5:0)*(1-lid)
  const y=m[1],px=u=>i[0]+w*u
  const sup=[[i[0],i[1]],[px(.24),y+lerp(top*.72,7,lid)],[px(.55),y+top],[px(.83),y+lerp(top*.66,5.5,lid)],[o[0],o[1]]]
  const inf=[[o[0],o[1]],[px(.72),y+bot*.92],[px(.4),y+bot],[i[0],i[1]]]
  if(lid<.93){x.save();x.beginPath();curva(x,[...sup.slice(0,4),[o[0],o[1],0],...inf.slice(1,3)],true);x.clip()
    x.fillStyle=linear(x,0,y-A,0,y+9,'#cdbfb6','#fbf5ec','#efe2d6');x.fillRect(i[0]-w,y-30,w*3,60);x.fillRect(Math.min(i[0],o[0])-5,y-30,Math.abs(w)+10,60)
    const cx=px(.5)+e.look[0]*7.5+s*3,cy=y-1+e.look[1]*6,ir=12.6,k=cl(Math.abs(w)/42,.5,1)
    x.save();x.translate(cx,cy);x.scale(k,1);elipse(x,0,0,ir,ir);x.fillStyle=radial(x,0,3,1,ir,[0,R.iris2],[.6,R.iris],[1,'#23130b']);x.fill()
    elipse(x,0,0,5.6*(op.pupila??1),5.6*(op.pupila??1));x.fillStyle='#0d0706';x.fill();x.restore()
    mancha(x,cx+3*k,cy+6,6*k,4,R.iris2,.55)
    elipse(x,cx-4*k,cy-5,3.1*k,3.1);x.fillStyle=op.reflexo||'#ffffff';x.fill();elipse(x,cx+4.5*k,cy+4.5,1.4*k,1.4);x.fillStyle='rgba(255,255,255,.7)';x.fill()
    x.fillStyle=linear(x,0,y+top-1,0,y+top+11,'rgba(60,24,20,.6)','rgba(60,24,20,0)');x.fillRect(Math.min(i[0],o[0])-5,y+top-6,Math.abs(w)+10,20);x.restore()
    if(op.molhado){elipse(x,px(.5),y+bot-1.5,Math.abs(w)*.3,2.2);x.fillStyle='rgba(255,255,255,.65)';x.fill()}
    pincelada(x,inf,rgba(C.linha,.7),2,.3,.2)
  }else mancha(x,px(.5),y-1,Math.abs(w)*.5,10,C.sombra,.35)
  // pálpebra, cílios e dobra
  const G=R.cilio;pincelada(x,G||!R.homem?[...sup,[o[0]+l*(2+3*G)*(1-.4*Math.max(0,l*s)),o[1]-3-2*G]]:sup,R.homem?'#3a2018':'#1f0e0a',R.homem?3.2:4.4+1.6*G,.35,R.homem?.3:.12)
  if(G)for(const[u,c]of[[.72,5],[.88,7]]){const a=[px(u),lerp(sup[3][1],o[1],(u-.7)*2.4)-1];const d=lid>.6?1:-1;pincelada(x,[a,[a[0]+l*c*.5,a[1]+d*c*.7],[a[0]+l*c,a[1]+d*c]],'#1f0e0a',2.2,.8,.05)}
  traco(x,[[px(.1),y+top*.6-7-lid*0],[px(.5),y+lerp(-A,-6,lid)-6.5],[px(.92),y+lerp(-A*.6,-4,lid)-5]],rgba(C.linha,.5),1.9)
  // sobrancelha
  const br=-e.brow*8,wo=e.worry*8,b1=P(l*(R.olho-13),-31+br-wo,1),b2=P(l*(R.olho+2),-39+br-wo*.1,1),b3=P(l*(R.olho+18),-29+br+wo*.7,.98)
  const Q=amostra([b1,b2,b3],10),T=R.sobrL;x.beginPath();Q.forEach((p,j)=>{const u=j/(Q.length-1);x[j?'lineTo':'moveTo'](p[0],p[1]-T*.5*(1-u*.7))});for(let j=Q.length-1;j>=0;j--){const u=j/(Q.length-1);x.lineTo(Q[j][0],Q[j][1]+T*.5*(1-u*.85))}x.closePath();x.fillStyle=R.sobr;x.fill()}
function boca(x,e,P,C,R,op){
  const b=R.boca,sm=e.smile,op_=cl(e.open)
  const cl1=P(-b*(1+.14*sm),89-5.5*sm,.99),cr=P(b*(1+.14*sm),88-5.5*sm,.99),mid=P(0,88+1.5*sm-1*op_,1.06),dn=13*op_
  const up=[cl1,P(-b*.62,83.2-2*sm,1.03),P(-b*.22,79.6-.6*sm,1.06),P(0,81.6,1.07),P(b*.22,79.6-.6*sm,1.06),P(b*.62,83.2-2*sm,1.03),cr]
  const li=[cr,P(b*.45,88.5+sm,1.05),mid,P(-b*.45,88.5+sm,1.05),cl1]
  const li2=[cr,P(b*.5,89+sm+dn*.8,1.05),[mid[0],mid[1]+dn],P(-b*.5,89+sm+dn*.8,1.05),cl1]
  const lo=[cl1,P(-b*.6,95+dn*.9,1.03),P(0,99.5+dn,1.06),P(b*.6,95+dn*.9,1.03),cr]
  if(op_>.02){x.beginPath();curva(x,[...li,...li2.slice(1,4).reverse()],true);x.fillStyle='#3a0f0f';x.fill();x.save();x.clip();const t=op.dentes!==false;if(t){x.beginPath();x.ellipse(mid[0],mid[1]-1,b*1.45,4+5*Math.min(1,op_*1.2),0,0,7);x.fillStyle='#fbf3e4';x.fill()}mancha(x,mid[0],mid[1]+dn+1,13,6,'#c8605a',.9);x.restore()}
  const lab=op.labio||R.labio,lab2=op.labio2||R.labio2
  x.beginPath();curva(x,[...up,...li.slice(1,4)],true);x.fillStyle=lab;x.fill()
  x.beginPath();curva(x,[...li2.slice().reverse(),...lo.slice(1,4).reverse()],true);x.fillStyle=linear(x,0,mid[1]+dn,0,mid[1]+dn+11,mix(lab,'#000000',.08),lab2);x.fill()
  mancha(x,mid[0]-3,mid[1]+dn+6.5,8,2.6,'#ffffff',.5)
  pincelada(x,li,'#5a1c18',2.7,.5,.5);if(op_>.02)pincelada(x,li2,'#5a1c18',2,.4,.4)
  for(const[c,l]of[[cl1,-1],[cr,1]])pincelada(x,[[c[0]-l*1.5,c[1]-1],[c[0]+l*2.6,c[1]-2-sm*2.5]],rgba(C.linha,.8),2.4,.6,.2)
  if(op.vinco&&sm>.35)for(const l of[-1,1]){const a=P(l*(b+9),70,1),d=P(l*(b+12),90,.98);pincelada(x,[a,[a[0]+l*5,(a[1]+d[1])/2],d],rgba(C.linha,.32*sm),2.2,.1,.1)}}
// ---------- cabelo da Grace: volume alto, coque atrás e fios soltos ----------
export const CAB={base:'#4a2416',claro:'#8c4a28',escuro:'#22100b',brilho:'#d98a4c'}
export function linhas(e){const P=projetor(e),s=Math.sin(rad(e.yaw)),py=Math.sin(rad(e.pitch))*34
  const H=[P(-84,34,1.0),P(-74,0,1.0),P(-62,-36,1),P(-44,-66,.98),P(-20,-86,.94),P(4,-80,.95),P(26,-88,.94),P(48,-66,.98),P(64,-34,1),P(75,2,1.0),P(84,34,1.0)]
  if(s)for(const i of s>0?[10,9,8]:[0,1,2]){const q=H[i],k=Math.abs(s);q[1]-=k*(i%10?14:52);const lim=95-Math.max(0,q[1]-20)*.2;q[0]=cl(q[0],-lim,lim)+(s>0?1:-1)*4}
  const cx=-s*26,S=[];const A=[-214,-192,-168,-143,-117,-90,-63,-37,-12,12,34]
  const rx=121,ry=122
  A.forEach((a,i)=>{const r=rad(a),b=1+.018*Math.sin(i*2.1);S.push([cx+rx*b*Math.cos(r),-62+ry*b*Math.sin(r)*1.06+py])})
  return{H,S,cx,py,s,P}}
export function cabeloTras(x,e,C=CAB,op={}){const{cx,s,py}=linhas(e),bob=op.bob?26:0
  forma(x,[[cx-108,-70],[cx-108-bob*.3,0],[cx-96-bob,58+bob],[cx-66-bob*1.6,92+bob*1.6],[cx,100],[cx+66+bob*1.6,92+bob*1.6],[cx+96+bob,58+bob],[cx+108+bob*.3,0],[cx+108,-70],[cx,-120]],{cor:C.escuro,linha:INK,lw:3.6})
  // o pincel espetado no coque é a marca da Grace
  if(op.marca){x.save();x.translate(cx-s*46-84+(e.coque?.[0]||0)*1.2,-176+py*1.3+(e.coque?.[1]||0));x.rotate(1.27+(e.coque?.[0]||0)*.006);x.scale(1.05,1.05);pincelObjeto(x,1,'#b8f58c',200);x.restore()}
  if(op.bob)return
  // coque
  const bx=cx-s*46+(e.coque?.[0]||0),by=-196+py*1.3+(e.coque?.[1]||0);forma(x,[[bx-48,by+16],[bx-44,by-20],[bx-10,by-42],[bx+30,by-34],[bx+50,by-4],[bx+42,by+28]],{cor:radial(x,bx-14,by-16,4,64,C.claro,C.base,C.escuro),lw:3.6,dentro:x=>{for(let i=0;i<9;i++){x.beginPath();x.ellipse(bx+4,by+8,10+i*5.4,6+i*5,-.4,Math.PI*.9,Math.PI*2.05);x.strokeStyle=rgba(i%2?C.escuro:C.claro,.55);x.lineWidth=2;x.stroke()}}})}
const LIN=(A,u)=>{const f=u*(A.length-1),i=Math.min(A.length-2,Math.floor(f)),t=f-i,g=j=>A[cl(j,0,A.length-1)],a=g(i-1),b=g(i),c=g(i+1),d=g(i+2);return[0,1].map(k=>.5*((2*b[k])+(-a[k]+c[k])*t+(2*a[k]-5*b[k]+4*c[k]-d[k])*t*t+(-a[k]+3*b[k]-3*c[k]+d[k])*t*t*t))}
export function fios(e,n=44,seed=7){const{H,S,s,P}=linhas(e),r=rnd(seed),o=[];for(let i=0;i<n;i++){const u=(i+.5)/n,h=LIN(H,u),z=LIN(S,cl(u*.92+.04)),f=.72+r()*.28,puxa=Math.sin(u*Math.PI)
    const m1=[lerp(h[0],z[0],.34),lerp(h[1],z[1],.34)-10*puxa],m2=[lerp(h[0],z[0],.72)-s*8*puxa,lerp(h[1],z[1],.72)-7*puxa];const e2=[lerp(h[0],z[0],f),lerp(h[1],z[1],f)]
    o.push({P:[h,m1,f>.8?m2:e2,...(f>.8?[e2]:[])],u,r:r()})}return o}
export function cabeloFrente(x,e,C=CAB,op={}){const L=linhas(e),{H,S}=L,Lz=op.luz??-1
  const via=[...H.map(p=>p),...S.slice().reverse()]
  // sombra do cabelo na testa
  x.save();x.beginPath();curva(x,contornoRosto(e,op.R||ROSTO),true);x.clip();x.beginPath();curva(x,H.map(p=>[p[0],p[1]+9]),false);x.strokeStyle=rgba('#6b2f1e',.35);x.lineWidth=16;x.stroke();x.restore()
  forma(x,via,{cor:linear(x,Lz*110,-150,-Lz*120,20,C.claro,[.42,C.base],[1,C.escuro]),lw:3.8,dentro:x=>{
    for(const f of fios(e,64,3)){pincelada(x,f.P,rgba(f.r>.55?C.claro:C.escuro,.28+.4*f.r),2.4+f.r*2.6,.2,.1)}
    // faixa de brilho
    const b=[];for(let i=0;i<=20;i++){const u=.12+i/20*.6,h=LIN(H,u),z=LIN(S,u);b.push([lerp(h[0],z[0],.55),lerp(h[1],z[1],.55)-6])}
    macio(x,7,x=>pincelada(x,Lz<0?b.slice(0,15):b.slice(6),rgba(C.brilho,.7),20,.02,.02))
    for(const f of fios(e,26,11)){const a=f.P[1],b=f.P[2];pincelada(x,[a,b],rgba(C.brilho,.12+.25*f.r),2,.1,.1)}
  }})
  if(op.fita){const b=[];for(let i=0;i<=18;i++){const u=.03+i/18*.94,h=LIN(H,u),z=LIN(S,u);b.push([lerp(h[0],z[0],.42),lerp(h[1],z[1],.42)])}x.beginPath();curva(x,b,false);x.strokeStyle=INK;x.lineWidth=21;x.stroke();x.strokeStyle=op.fita;x.lineWidth=14;x.stroke();x.strokeStyle='rgba(255,255,255,.25)';x.lineWidth=3;x.stroke()}
  // fios soltos nas têmporas
  const P=L.P,fi=e.fio||0;for(const l of[-1,1]){const a=P(l*70,-8,1.0);if(Math.abs(a[0])<60)continue;pincelada(x,[a,[a[0]+l*7+fi*.25,a[1]+30],[a[0]+l*2+fi*.7,a[1]+62],[a[0]+l*9+fi*1.3,a[1]+88+(op.solto||0)*30]],C.base,4.6,.6,.05);pincelada(x,[[a[0]-l*2,a[1]+4],[a[0]-l*3+fi*.3,a[1]+34],[a[0]+l*3+fi*.7,a[1]+58]],C.claro,2.6,.6,.05)}
  if(op.solto)for(const[u,d]of[[.34,-1],[.55,1],[.7,1]]){const h=LIN(H,u);pincelada(x,[h,[h[0]+d*12,h[1]+14],[h[0]+d*9,h[1]+44]],C.base,3,.6,.05)}}
// parte acesa do cabelo, rosto e boca no escuro
export function acesoCabeca(x,e,k=1,verde='#8dff5a',marca=true,coque=true){const F=fios(e,64,3);for(const f of F){if(f.r<.22)continue;pincelada(x,f.P,rgba(f.r>.7?'#dcffb0':verde,(.35+.6*f.r)*k),2.2+f.r*2.2,.15,.1)}
  const{H,P,cx,s,py}=linhas(e);const bx=cx-s*46+(e.coque?.[0]||0),by=-196+py*1.3+(e.coque?.[1]||0);if(coque){x.save();x.beginPath();curva(x,[[bx-46,by+16],[bx-42,by-19],[bx-10,by-40],[bx+29,by-32],[bx+48,by-4],[bx+40,by+26]]);x.clip();for(let i=0;i<12;i++){x.beginPath();x.ellipse(bx+3,by-2,5+i*4.6,4+i*4,-.4,i*1.1,i*1.1+3.9);x.strokeStyle=rgba(i%3?verde:'#dcffb0',(.4+.03*i)*k);x.lineWidth=2.4;x.stroke()}x.restore()}if(marca){x.save();x.translate(bx-84+(e.coque?.[0]||0)*.2,by+20);x.rotate(1.27+(e.coque?.[0]||0)*.006);x.scale(1.05,1.05);forma(x,[[-6.4,-18],[6.4,-18],[4.2,-8],[0,0,1],[-4.2,-8]],{cor:'#d6ff9c',lw:0});x.restore()}
  if((e.lid||0)<.6)for(const l of[-1,1]){const c=P(l*24,-1,.99),X=c[0]+(e.look?.[0]||0)*7.5+s*3,Y=c[1]-1+(e.look?.[1]||0)*6,w=1-.45*Math.max(0,l*s);x.beginPath();x.ellipse(X,Y,11*w,11,0,.25,2.9);x.strokeStyle=rgba(verde,.75*k);x.lineWidth=2.6;x.stroke();elipse(x,X-4*w,Y-5,3.6*w,3.6);x.fillStyle=`rgba(240,255,225,${.95*k})`;x.fill();for(const d of[-1,1]){mancha(x,X+d*13*w,Y+1,6*w,5,'#d8ffc0',.4*k)}}
  const r=rnd(21);for(let i=0;i<70;i++){const a=-70+r()*140,y=-70+r()*205,q=P(a,y,.99);if(Math.abs(y)<16||Math.abs(q[0])>92-Math.max(0,y-60)*.45)continue;elipse(x,q[0],q[1],.8+r()*1.5,.8+r()*1.5);x.fillStyle=rgba('#c8ff8e',(.3+.6*r())*k);x.fill()}}
export const labioAceso={labio:'#59d62e',labio2:'#c9ff7a'}
export function acesoBoca(x,e,R=ROSTO,k=1){x.save();x.globalAlpha=k;boca(x,{...E0,...e},projetor({...E0,...e}),PELE,R,labioAceso);x.restore()}
export function grace(x,e,op={}){const C=op.pele||PELE,K=op.cab||CAB;const f={...E0,...e};cabeloTras(x,f,K,op);if(op.pescoco)op.pescoco(x);const R={...ROSTO,...(op.R||{})};const r=rosto(x,f,C,R,{pinta:1,...op});cabeloFrente(x,f,K,{...op,R});return r}

// Os 12 planos. desenha(quadro) devolve um canvas 1080x1920.
import fs from 'node:fs';import path from 'node:path';import {fileURLToPath} from 'node:url'
import {tela,W,H,INK,lerp,cl,prog,suave,sai,mola,seg,rnd,rad,deriva,mix,rgba,linear,radial,forma,traco,pincelada,mancha,elipse,curva,iluminar,multiplica,soma,rim,brilho,acabamento} from './base.mjs'
import * as K from './cabeca.mjs';import * as B from './corpo.mjs';import * as O from './outros.mjs';import * as C from './cenarios.mjs';import {gesto,atraso,vel,corpoVivo} from './vivo.mjs'
const AQUI=path.dirname(fileURLToPath(import.meta.url))
export const FPS=60,DUR=20,TOTAL=1200
export const T={clique:1.3,acesa:2.32,espelho:3.2,caveira:4.43,fabrica:5.45,dentro:6.33,grace:7.33,relogio:9.35,escuro:10.85,boca:12.2,tinta:13.6,traco:14.6,chefe:15.32,depois:17.5,palma:18.74,dente1:19.12,dente2:19.56,fim:20}
export const em=(x,a,b,s,f,r=0)=>{x.save();x.translate(a,b);if(r)x.rotate(r);x.scale(s,s);f(x);x.restore()}
export const camada=f=>{const x=tela();f(x);return x}
export const poe=(x,c,a=1)=>{x.save();x.setTransform(1,0,0,1,0,0);x.globalAlpha=a;x.drawImage(c.canvas||c,0,0);x.restore()}
export function ik(S,Tg,l1=232,l2=222,l=1){const dx=Tg[0]-S[0],dy=Tg[1]-S[1],d=Math.min(l1+l2-2,Math.hypot(dx,dy)),a=Math.atan2(dy,dx),c=Math.acos(cl((l1*l1+d*d-l2*l2)/(2*l1*d),-1,1));return[S[0]+Math.cos(a+c*l)*l1,S[1]+Math.sin(a+c*l)*l1]}
export const pisca=(t,...q)=>Math.max(0,...q.map(c=>1-Math.abs(t-c)/.085))
export const particulas=(x,t,seed,n,cor,op={})=>{const r=rnd(seed);for(let i=0;i<n;i++){const a=r(),b=r(),c=r(),v=.3+r();const X=(a*W+Math.sin(t*v+c*9)*26),Y=((b*H-t*22*v)%H+H)%H,s=(op.t||1.6)*(.5+c*1.4);elipse(x,X,Y,s,s);x.fillStyle=rgba(cor,(op.a??.5)*(.35+.65*Math.abs(Math.sin(t*1.6*v+c*7))));x.fill()}}
export const VERDE={claro:'#e6ffc2',base:'#8fe85a',sombra:'#3c9a2c',fundo:'#1f6420',rubor:'#8fe85a',linha:'#123a14'}
export const po=(x,seed=4,k=1)=>{const r=rnd(seed);for(let i=0;i<150;i++){const y=240+r()*430,w=y<300?120:150-(y>520?20:0),X=-w+r()*2*w,s=.9+r()*2.3;elipse(x,X,y,s,s);x.fillStyle=rgba(r()>.6?'#eaffc8':'#9dff63',(.25+.7*r())*k);x.fill()}}
export const escurece=(L,o={})=>{const n=iluminar(L,x=>{multiplica(x,o.cor||'#22383c');x.globalCompositeOperation='screen';x.fillStyle=radial(x,o.x??540,o.y??1150,20,o.r??760,[0,`rgba(70,190,50,${o.v??.34})`],[1,'rgba(20,60,20,0)']);x.fillRect(0,0,W,H)});rim(n,-9,-4,'#86aef0',o.rim??.55,7);return n}
export const sombraBase=(x,y=1020,a=.62)=>{x.fillStyle=linear(x,0,y,0,H,[0,'rgba(10,5,5,0)'],[.35,`rgba(10,5,5,${a})`],[1,`rgba(10,5,5,${a+.16})`]);x.fillRect(0,y,W,H-y)}
// ---------------------------------------------------------------- 1. quarto: ela apaga a luz
export function p1(x,t,V={}){const ac=t<T.clique?1:cl(1-(t-T.clique)/.07),z=lerp(1.0,1.07,suave(cl(t/2.32))),pux=seg(t,.72,1.28,u=>u*u*(3-2*u))*(1-seg(t,1.31,1.62,mola)*.8)
  const cam=x=>{x.translate(540,860);x.scale(z,z);x.translate(-540-14*t,-860)}
  const F=tela();F.drawImage(C.quartoDesf(3),-60-14*t*.5,-60);if(ac<1){const d=tela();d.drawImage(F.canvas,0,0);multiplica(d,'#1b2a44');mancha(d,215,560,420,520,'#7fa4e8',.42);x.drawImage(d.canvas,0,0)}
  if(ac>0){multiplica(F,'#ffdca6');F.globalCompositeOperation='screen';mancha(F,800,360,720,820,'#ffb84e',.62);F.globalCompositeOperation='multiply';F.fillStyle=radial(F,770,420,300,1300,[0,'rgba(255,255,255,1)'],[1,'rgba(92,60,50,1)']);F.fillRect(0,0,W,H);F.globalCompositeOperation='source-over';x.globalAlpha=ac;x.drawImage(F.canvas,0,0);x.globalAlpha=1}
  const m=[272+2*Math.sin(t*3.1),-42-13*seg(t,.28,.66)*(1-seg(t,.72,.95))+pux*58],fp=q=>seg(q,.72,1.28,u=>u*u*(3-2*u))*(1-seg(q,1.31,1.62,mola)*.8),ante=q=>gesto(q,.26,.66,0,0)*(1-gesto(q,.70,.98,0,0)),pa=atraso(fp,t,.05,.6),Z=corpoVivo({tor:.018*ante(t)-.045*pa+.004*deriva(t),cab:lerp(.02,-.035,seg(t,1.5,1.85))+.03*ante(t-.04)-.05*atraso(fp,t,.09,.7)+.008*deriva(t),omb:[[0,3*pa],[5,-20-13*ante(t)+15*fp(t)]],resp:.5+.5*Math.sin(t*2.3),barra:-vel(fp,t-.05)*3,queixo:0}),S=Z.ombro(1);let mg=0,wr,E;for(let i=0;i<4;i++){const c=Math.cos(mg),s=Math.sin(mg);wr=[m[0]+19*c-68*s,m[1]+19*s+68*c];E=ik(S,wr,214,196,1);mg=B.segue(E,wr)}const fim=0
  const olha=seg(t,1.5,1.85),e={yaw:lerp(25,17,olha),pitch:lerp(-9,3,olha),look:[lerp(.7,.35,olha),lerp(-.7,.25,olha)],smile:lerp(.25,.75,olha),open:lerp(0,.28,seg(t,1.62,1.95)),brow:lerp(.1,.8,olha),wide:lerp(0,.4,olha),lid:Math.max(pisca(t,.45,2.9),0),...(V.e?V.e(olha,t):{})}
  const r=lerp(.02,-.035,olha)+.008*deriva(t),gx=404+5*Math.sin(t*1.7)-6*pux,gy=770+4*Math.sin(t*2.2)+11*pux-7*seg(t,.28,.66)*(1-seg(t,.72,.95))
  const RV=V.roupa,PV=V.pele,corpo=x=>{Z.braco(x,-1,[-176+6*pa,690-6*pa],{roupa:RV,pele:PV});Z.corpo(x,x=>{B.pescoco(x,e,PV);B.tronco(x,{yaw:20,roupa:RV,avental:V.avental});if(V.sobre)V.sobre(x)});B.braco(x,S,E,wr,{g:1.05,roupa:RV,pele:PV});Z.corpo(x,x=>B.gola(x,{yaw:20,roupa:RV}))}
  e.coque=[vel(fp,t-.08)*1.6,vel(fp,t-.08)*1.4];e.fio=vel(fp,t-.12)*2.4;const cab=(x,f)=>Z.cabeca(x,f)
  const luz=x=>{const g=camada(x=>{cam(x);em(x,850,0,1,x=>{x.save();x.translate(-0,0);C.luminaria(x,ac);x.restore();const f=770-60; });});poe(x,g)}
  luz(x)
  if(ac>0){const a=t*5.2,mx=850+Math.cos(a)*(150+26*Math.sin(t*3)),my=352+Math.sin(a*1.3)*62,b=Math.abs(Math.sin(t*46));x.save();cam(x);x.globalAlpha=ac;x.translate(mx,my);x.rotate(Math.cos(a)*.5);for(const l of[-1,1]){forma(x,[[0,0],[l*(9+15*b),-15],[l*(12+19*b),-3],[l*(7+9*b),9]],{cor:'#f6e4bd',linha:'#5a3a20',lw:2})}elipse(x,0,0,3,9);x.fillStyle='#6b4426';x.fill();x.restore()}
  // corrente
  const mao=[gx+m[0]*1.62,gy+m[1]*1.62],corr=camada(x=>{cam(x);const a=[850,262],b=[mao[0]+4,mao[1]],bal=t>T.clique?Math.sin((t-T.clique)*13)*7*Math.exp(-(t-T.clique)*2.2):0;const n=40;for(let i=0;i<=n;i++){const u=i/n,X=lerp(a[0],b[0],u)+Math.sin(u*Math.PI)*bal,Y=lerp(a[1],b[1]+30,u);elipse(x,X,Y,4.4,4.4);x.fillStyle=ac>.5?'#e8bd62':'#7d7a5a';x.fill();x.strokeStyle=INK;x.lineWidth=1.8;x.stroke()}})
  const L=camada(x=>{cam(x);em(x,gx,gy,1.62,x=>{corpo(x);cab(x,x=>K.grace(x,e,{luz:1,marca:1,...(V.opCab||{})}))})}),M=camada(x=>{cam(x);em(x,mao[0],mao[1],1.62*.86,x=>B.maoPuxa(x,{pele:PV}),mg)})
  if(ac>0){const a=iluminar(L,o=>{o.globalCompositeOperation='multiply';o.fillStyle=linear(o,900,300,150,1250,'#fff3d6','#f3c690','#7c5148');o.fillRect(0,0,W,H)});rim(a,8,-7,'#ffe2a0',.75,6);const mm=iluminar(M,o=>multiplica(o,'#ffedc8'));poe(x,a,ac);poe(x,corr,ac);poe(x,mm,ac)}
  if(ac<1){const k=(1-ac)*(.8+.2*seg(t,1.35,1.9));const d=escurece(L,{x:480,y:1100}),dm=escurece(M,{x:850,y:700,r:300});const ec=tela();ec.drawImage(corr.canvas,0,0);multiplica(ec,'#40564c');const D=tela();poe(D,d);poe(D,iluminar(corr,o=>multiplica(o,'#4c6a5c')));poe(D,dm)
    brilho(D,g=>{cam(g);em(g,gx,gy,1.62,g=>{Z.corpo(g,g=>po(g,4,.95));cab(g,g=>{K.acesoCabeca(g,e,1,'#8dff5a',V.marca!==false);K.acesoBoca(g,e)})});g.save();g.globalAlpha=.8;em(g,mao[0],mao[1],1.62*.86,g=>B.maoPuxa(g,{pele:VERDE}),mg);g.restore()},[7,34],.92*k);x.save();x.globalAlpha=1-ac;x.drawImage(D.canvas,0,0);x.restore();x.save();x.globalCompositeOperation='screen';particulas(x,t,6,46,'#b6ff7c',{a:.7*k});x.restore()}
  if(ac>.4){x.save();x.globalCompositeOperation='screen';x.globalAlpha=ac*.5;x.filter='blur(20px)';x.beginPath();x.moveTo(720,262);x.lineTo(1010,262);x.lineTo(1500,1900);x.lineTo(180,1900);x.closePath();x.fillStyle=linear(x,0,262,0,1700,'rgba(255,214,130,.55)','rgba(255,190,90,0)');x.fill();x.restore()}
  sombraBase(x,1080,.5)}
// ---------------------------------------------------------------- 2. mãos e rosto acesos
export function p2(x,t){const u=t-T.acesa,z=lerp(1.02,1.08,u/.9);x.fillStyle='#0a1418';x.fillRect(0,0,W,H);const q=tela();q.drawImage(C.quartoDesf(14),-150,-250,1400,2350);multiplica(q,'#141f34');mancha(q,120,500,400,560,'#6f95df',.35);x.drawImage(q.canvas,0,0)
  const cam=x=>{x.translate(540,900);x.scale(z,z);x.translate(-540,-900)}
  const s=u/.88,e={yaw:lerp(-12,9,suave(cl(s*1.1))),pitch:lerp(15,6,s),look:[lerp(-.7,.6,suave(cl(s*1.2))),.75],smile:.72,open:.22,brow:.7,wide:.35,lid:.1}
  const R=[0,1].map(i=>{const l=i?1:-1;return{l,x:540+l*lerp(330,318,s),y:1205+230*(1-sai(cl(u/(.26+i*.07))))+Math.sin(t*3+i*1.4)*8-lerp(0,16,s)+(i?26*(1-suave(cl(s*1.4))):-26*(1-suave(cl(s*1.4)))),r:l*(.16+.2*Math.sin(t*3.4+i*2.1))}})
  const L=camada(x=>{cam(x);em(x,540,730,2.25,x=>{B.pescoco(x,e);B.tronco(x,{yaw:-4});K.grace(x,e,{luz:-1,marca:1})})})
  const maos=(x,p)=>{cam(x);for(const h of R)em(x,h.x,h.y,2.05,x=>{if(!p)B.braco(x,[h.l*60,560],[h.l*36,330],[1,-3],{g:1.27,punho:.5});B.maoAberta(x,{lado:h.l<0?-1:1,abre:.68+.32*Math.sin(t*6.5+h.l*1.1),fecha:.22+.22*Math.sin(t*6.5+h.l*1.1+2),pele:p})},h.r)}
  const Mm=camada(x=>maos(x)),D=tela();poe(D,escurece(L,{y:1330,v:.55,r:760}));rim(D,-8,3,'#7dff55',.0);poe(D,escurece(Mm,{y:1230,v:.62,r:760,cor:'#48666c'}))
  brilho(D,g=>{cam(g);em(g,540,730,2.25,g=>{po(g,9,.9);K.acesoCabeca(g,e);K.acesoBoca(g,e)})},[8,36],.85)
  const Gm=camada(g=>{maos(g,VERDE)});{ // o verde é forte nas pontas dos dedos e some no pulso
    Gm.globalCompositeOperation='destination-in';Gm.fillStyle=linear(Gm,0,820,0,1230,'rgba(0,0,0,1)','rgba(0,0,0,.35)');Gm.setTransform(1,0,0,1,0,0);Gm.fillRect(0,0,W,H)}
  D.save();D.globalCompositeOperation='screen';for(const b of[12,46]){D.filter=`blur(${b}px)`;D.drawImage(Gm.canvas,0,0)}D.filter='none';D.globalAlpha=.8;D.drawImage(Gm.canvas,0,0);D.restore()
  poe(x,D);x.save();x.globalCompositeOperation='screen';particulas(x,t,16,70,'#c6ff92',{a:.8,t:2.2});x.restore();sombraBase(x,1180,.5)}
// ---------------------------------------------------------------- 3. espelho
export function p3(x,t){const u=t-T.espelho,cv=seg(t,T.caveira-.05,T.caveira+.1),z=lerp(1,1.07,suave(u/2.25))+.4*seg(t,T.caveira,T.caveira+.42,sai)+.03*seg(t,T.caveira-.03,T.caveira+.06)*(1-.5*seg(t,T.caveira+.06,T.caveira+.4)),sus=seg(t,T.caveira+.05,T.caveira+.3,sai)
  const cam=x=>{x.translate(700,600);x.scale(z,z);x.translate(-700,-600)}
  const F=tela();F.save();cam(F);F.drawImage(C.quartoDesf(3),-420,-160,1500,2516);F.restore();multiplica(F,mix('#1d2c40','#4a1210',cv*.9));if(cv<1)mancha(F,120,600,360,520,'#7fa4e8',.18*(1-cv));mancha(F,690,660,620,700,mix('#2f7a2a','#a01812',cv),.5);x.drawImage(F.canvas,0,0)
  const cx=690,cy=640,rx=292,ry=404
  // moldura
  const Md=camada(x=>{cam(x);x.save();x.translate(cx,cy);mancha(x,14,24,rx*1.5,ry*1.42,'#000000',.6);for(const[k,c,l]of[[56,INK,0],[50,'#9a6d2c',0],[36,'#e0b45a',0],[20,'#8a5c22',0],[8,'#f0cf7e',0]]){elipse(x,0,0,rx+k,ry+k);x.fillStyle=c==='#e0b45a'?linear(x,-rx,-ry,rx,ry,'#ffe9ab','#c4913c','#7a4f1a','#d8a850'):c;x.fill()}
    for(let i=0;i<44;i++){const a=i/44*6.283;elipse(x,Math.cos(a)*(rx+43),Math.sin(a)*(ry+43),6.4,6.4);x.fillStyle='#f3d68c';x.fill();x.strokeStyle=INK;x.lineWidth=2;x.stroke()}
    for(const s of[-1,1]){em(x,0,-ry-52,1,x=>{pincelada(x,[[0,0],[s*50,-34],[s*104,-14],[s*76,18],[s*54,0]],INK,26,.5,.3);pincelada(x,[[0,0],[s*50,-34],[s*104,-14],[s*76,18],[s*54,0]],'#e0b45a',17,.5,.3)})}elipse(x,0,-ry-56,24,28);x.fillStyle='#f0cf7e';x.fill();x.strokeStyle=INK;x.lineWidth=4;x.stroke();elipse(x,0,0,rx,ry);x.fillStyle=radial(x,-60,-80,40,460,'#22404a','#0a1518');x.fill();x.lineWidth=5;x.stroke();x.restore()})
  poe(x,iluminar(Md,o=>{multiplica(o,mix('#5d6f7a','#a0483a',cv));o.globalCompositeOperation='screen';mancha(o,690,760,420,420,mix('#3f9a34','#7a1a10',cv),.35)}))
  const e={yaw:lerp(24,5,suave(cl(u/1.2))),pitch:lerp(8,1,suave(cl(u/1))),look:[lerp(.5,.15,u/1.2),.15],smile:lerp(.6,.1,seg(t,3.9,4.35)),brow:.5,wide:.2,lid:pisca(t,3.72)}
  const clip=x=>{cam(x);x.beginPath();x.ellipse(cx,cy,rx,ry,0,0,7);x.clip()}
  const gx=cx+6,gy=cy+4,s=1.42
  if(cv<1){const L=camada(x=>{clip(x);em(x,gx,gy,s,x=>{x.scale(-1,1);B.pescoco(x,e);B.tronco(x,{yaw:10});K.grace(x,e,{luz:-1,marca:1})})});const d=escurece(L,{x:690,y:1000,v:.5});brilho(d,g=>{clip(g);em(g,gx,gy,s,g=>{g.scale(-1,1);po(g,4,.9);K.acesoCabeca(g,e);K.acesoBoca(g,e)})},[7,30],.95);poe(x,d,1-cv)}
  if(cv>0){const sk={open:.1+.75*seg(t,4.62,4.95)*(1-.7*seg(t,5.12,5.32))},L=camada(x=>{clip(x);em(x,gx,gy,s,x=>{x.scale(-1,1);x.translate(0,170);x.rotate(.09*Math.sin((t-4.43)*3.2));x.translate(0,-170);K.cabeloTras(x,{...e,yaw:0},{base:'#2a1710',claro:'#4a2a1c',escuro:'#140b08'},{marca:1});O.costelas(x,1);O.caveira(x,sk,{trinca:1,verde:1});K.cabeloFrente(x,{...e,yaw:0,pitch:0},{base:'#33190f',claro:'#6a3820',escuro:'#160a06',brilho:'#7fae5a'},{luz:-1,solto:1})})});const d=iluminar(L,o=>{o.globalCompositeOperation='multiply';o.fillStyle=linear(o,0,300,0,1050,'#fffef0','#c9ddb4','#5d8a58');o.fillRect(0,0,W,H)});rim(d,9,-3,'#ff5a3c',.8,7);brilho(d,g=>{clip(g);em(g,gx,gy,s,g=>{g.scale(-1,1);g.translate(0,170);g.rotate(.09*Math.sin((t-4.43)*3.2));g.translate(0,-170);g.globalAlpha=.4;g.beginPath();g.rect(-200,66,400,110);g.clip();O.caveira(g,sk,{verde:1,cor:{claro:'#d6ff9c',base:'#8fe85a',sombra:'#2f8a22',linha:'#0c2a0c'}})})},[10,44],.8*cv);poe(x,d,cv)}
  // reflexo do vidro
  x.save();clip(x);x.globalCompositeOperation='screen';for(const[a,w]of[[-150,70],[-50,22]]){x.beginPath();x.moveTo(cx+a+190,cy-ry);x.lineTo(cx+a+w+190,cy-ry);x.lineTo(cx+a+w-200,cy+ry);x.lineTo(cx+a-200,cy+ry);x.closePath();x.fillStyle='rgba(190,215,235,.09)';x.fill()}x.restore()
  // ela, de costas
  const N=camada(x=>{x.translate(540,960);x.scale(1+(z-1)*1.7,1+(z-1)*1.7);x.translate(-540,-960);em(x,262-sus*30,1040+sus*8+4*Math.sin(t*2),1.86,x=>O.nuca(x),.03-sus*.05+.01*deriva(t))}),n=iluminar(N,o=>{multiplica(o,mix('#3a525c','#4a2a26',cv));});rim(n,11,-6,mix('#8dff5a','#ff5a3c',cv),.85,8)
  brilho(n,g=>{g.translate(540,960);g.scale(1+(z-1)*1.7,1+(z-1)*1.7);g.translate(-540,-960);em(g,262-sus*30,1040+sus*8+4*Math.sin(t*2),1.86,g=>{const r=rnd(12);O.nucaAcesa(g);for(let i=0;i<120;i++){elipse(g,-170+r()*340,290+r()*300,.8+r()*2,.8+r()*2);g.fillStyle=rgba('#c8ff8e',.3+.6*r());g.fill()}},.03-sus*.05+.01*deriva(t))},[7,26],lerp(.8,.4,cv));poe(x,n)
  x.save();x.globalCompositeOperation='screen';particulas(x,t,26,40,mix('#b6ff7c','#ff8a5a',cv),{a:.6});x.restore();const fl=t>T.caveira-.05?Math.max(0,1-(t-T.caveira+.05)/.16):0;if(fl){x.fillStyle=`rgba(214,255,170,${fl*.5})`;x.fillRect(0,0,W,H)}sombraBase(x,1080,.5)}
// ---------------------------------------------------------------- 4. oficina, 1917
export const LOIRA={base:'#a9742c',claro:'#e4b660',escuro:'#5c3812',brilho:'#fff0b4'},PRETO={base:'#241a1e',claro:'#4e3e48',escuro:'#0d090c',brilho:'#a096bc'},RUIVA={base:'#8c3a1a',claro:'#cf6a34',escuro:'#4a1a0c',brilho:'#ffb07a'},CINZA={base:'#5e4a3c',claro:'#8e7460',escuro:'#2e221a',brilho:'#d8bfa4'}
export const MORENA={claro:'#e9b98e',base:'#c98f64',sombra:'#96603f',fundo:'#6b3d28',rubor:'#c0604a',linha:'#3a1e14'}
export const roupa=(b,l,s,g,a)=>({...B.ROUPA,blusa:b,blusaL:l,blusaS:s,lenco:g,...(a||{})})
export const MOCAS=[
 {cab:LOIRA,bob:1,fita:'#8a3040',roupa:roupa('#c9a3a6','#f0d6d2','#7f5a64','#6b2f3a'),R:{larg:[86,95,99,100,92,72,40],iris:'#3f6a86',iris2:'#8fc0da',sobr:'#8a6230'},yaw:14,f:.3},
 {gr:1,yaw:-16,f:0},
 {cab:PRETO,pele:MORENA,roupa:roupa('#a8b48c','#dfe4c4','#5c6a48','#3a4a28'),R:{larg:[84,91,93,90,76,54,28],iris:'#2e1a10',iris2:'#7a4a28',sobr:'#140c0c',nariz:.8,labio:'#a43e40'},yaw:-20,f:.62},
 {cab:RUIVA,bob:1,roupa:roupa('#d8cdb0','#f6efdc','#8c7c5c','#2f5a4a'),R:{iris:'#4a6a34',iris2:'#a0c070',sobr:'#6e2c12'},yaw:18,f:.8},
 {cab:CINZA,roupa:roupa('#8f9fb6','#ccd6e4','#4e5c74','#6b2f3a'),R:{larg:[88,98,102,102,94,74,42],nariz:1.3},yaw:-10,f:.45},
 {cab:LOIRA,pele:K.PELE,roupa:roupa('#b7c7a8','#e6eeda','#66785a','#2f4a6b'),R:{larg:[84,91,93,91,78,56,28]},yaw:12,f:.12},
 {cab:PRETO,bob:1,fita:'#d8c06a',roupa:roupa('#caa88a','#eed8c0','#7c5e46','#2f4a6b'),R:{iris:'#3a2418',sobr:'#1a1010'},yaw:-22,f:.55}]
export function operaria(x,m,t,o={}){const c=((t*.62+m.f)%1+1)%1,vai=suave(prog(c,.0,.2))*(1-suave(prog(c,.42,.62))),pinta=c>.62||c<.02
  const e={yaw:m.yaw+6*vai,pitch:lerp(16,3,vai),lid:Math.max(lerp(.42,.25,vai),pisca(c,.3)*.9),look:[-.2,lerp(.9,.3,vai)],smile:.1,brow:0,...(o.e||{})}
  const P=K.projetor({...e}),bo=P(0,92,1.05),A=[4+(pinta?Math.sin(t*9+m.f*7)*5:0),492+(pinta?Math.cos(t*11)*3:0)],tip=[lerp(A[0],bo[0]-2,vai),lerp(A[1],bo[1]+3,vai)-Math.sin(vai*Math.PI)*6]
  const p=B.poseP(tip,lerp(.42,1.12,vai),lerp(.12,1.2,vai),.76,-1),E=[lerp(-262,-226,vai),lerp(446,470,vai)]
  const R=m.roupa||B.ROUPA,pe=m.pele||K.PELE
  B.braco(x,[156,300],[196,480],[84,560],{roupa:R,pele:pe,escuro:1});B.pescoco(x,e,pe);B.tronco(x,{yaw:e.yaw,roupa:R})
  const mao=()=>{B.braco(x,[-146,302],E,p.wr,{roupa:R,pele:pe,g:1.08,punho:.46});B.gola(x,{yaw:e.yaw,roupa:R})}
  mao();K.grace(x,e,{luz:-1,pele:pe,cab:m.cab||K.CAB,R:m.R,pinta:m.gr,marca:m.gr,bob:m.bob,fita:m.fita,...(o.op||{})});B.maoP(x,p,{pele:pe,cabo:200});return{tip,vai}}
export function bancada(x,y,o={}){const h=o.h||56;C.madeira(x,-60,y,1500,h,'#c08a58','#8f5f38',o.s||2);x.fillStyle='rgba(255,236,190,.28)';x.fillRect(-60,y,1500,5);C.madeira(x,-60,y+h,1500,1000,'#6f4527','#2c1810',(o.s||2)+5);x.fillStyle=linear(x,0,y+h,0,y+h+50,'rgba(10,4,2,.6)','rgba(10,4,2,0)');x.fillRect(-60,y+h,1500,50);x.strokeStyle=INK;x.lineWidth=4.5;x.strokeRect(-80,y,1560,h)
  x.lineWidth=4;for(let i=0;i<5;i++){x.strokeStyle='rgba(16,8,5,.55)';x.strokeRect(-10+i*300,y+h+70,250,420);x.strokeStyle='rgba(255,200,140,.12)';x.strokeRect(-5+i*300,y+h+75,250,420)}}
export const discos=(x,L,r)=>{for(const[a,b,k=1]of L){x.save();x.translate(a,b);x.scale(1,.38);mancha(x,3,14,r*1.3,r*1.1,'#1a0a05',.6);C.mostrador(x,r*k);x.fillStyle='#a9ee78';for(let i=0;i<12;i++){elipse(x,Math.sin(i*.5236)*r*k*.7,-Math.cos(i*.5236)*r*k*.7,r*.08,r*.08);x.fill()}x.restore()}}
// figura inteira, andando. Origem = chão entre os pés; altura ~ 640
function andando(x,m,t,o={}){const f=t*9.6+m.f*6.3,b=Math.abs(Math.sin(f))*15,ps=Math.sin(f),R=m.roupa||B.ROUPA||B.ROUPA
  for(const l of[-1,1]){const u=l*ps,y=-2-Math.max(0,u)*30;forma(x,[[l*34-15,y-60],[l*34+15,y-60],[l*34+19,y-18],[l*34+24,y],[l*34-24,y+3],[l*34-19,y-18]],{cor:'#2a1a16',lw:3})}
  x.save();x.translate(ps*11,-b);const sw=ps*19
  forma(x,[[-78,-372],[-92,-300],[-108+sw,-66],[-114+sw,-44],[sw*.6,-34],[114+sw,-44],[108+sw,-66],[92,-300],[78,-372]],{cor:linear(x,-100,0,100,0,R.blusaS,mix(R.blusaS,'#0c0a14',.55)),lw:4,dentro:x=>{for(const q of[-60,-22,20,58])pincelada(x,[[q*.6,-350],[q+sw*.4,-200],[q*1.35+sw,-20]],'rgba(8,6,14,.45)',8,.1,.6)}})
  em(x,0,-640+0,.62,x=>{for(const l of[-1,1]){const alta=(m.pose===1&&l<0)||(m.pose===2&&l>0),w=alta?[l*(m.pose===1?96:236),(m.pose===1?236:150)+ps*14]:[l*(178+16*l*ps),600-l*ps*58],E=alta?[l*(m.pose===1?236:262),(m.pose===1?400:330)]:[l*212,470-l*ps*20];B.braco(x,[l*150,304],E,w,{roupa:R,pele:m.pele||K.PELE,punho:.7,escuro:l>0});if(alta)em(x,w[0],w[1]+6,.62,x=>B.maoAberta(x,{pele:m.pele,lado:l,abre:.6}),m.pose===1?.25:.1);else forma(x,[[w[0]-17,w[1]-8],[w[0]+17,w[1]-8],[w[0]+15,w[1]+30],[w[0]+2,w[1]+44],[w[0]-14,w[1]+32]],{cor:(m.pele||K.PELE).base,linha:K.PELE.linha,lw:3})}
    x.save();x.beginPath();x.moveTo(-270,-260);x.lineTo(270,-260);x.lineTo(270,400);x.lineTo(150,430);x.lineTo(124,474);x.lineTo(-124,474);x.lineTo(-150,430);x.lineTo(-270,400);x.closePath();x.clip();B.pescoco(x,{yaw:m.yaw},m.pele);B.tronco(x,{yaw:m.yaw,roupa:R});x.restore();x.save();x.translate(0,150);x.rotate(ps*.06);x.translate(0,-150);K.grace(x,{yaw:m.yaw,smile:.7,open:m.vira?.5:.12,pitch:m.pose===1?9:2,look:m.pose===1?[-.6,.6]:[0,0]},{luz:-1,pele:m.pele,cab:m.cab||K.CAB,R:m.R,pinta:m.gr,marca:m.gr,bob:m.bob,fita:m.fita});x.restore()})
  forma(x,[[-82,-352],[0,-343],[82,-352],[84,-330],[0,-320],[-84,-330]],{cor:'#4a3420',lw:3})
  x.restore();return{b,ps}}
function p4a(x,t){const u=(t-T.fabrica)/.88,z=lerp(1.0,1.07,sai(cl(u)));x.save();x.translate(540,1150);x.scale(z,z);x.translate(-540,-1150);x.drawImage(C.fachada(),-162,-40);C.fumaca(x,92,380,t);C.fumaca(x,970,470,t+3,.85);x.restore()
  const cam=x=>{x.translate(540,1150);x.scale(z,z);x.translate(-540,-1150)},L=[[2,352,1322,.41,20,0],[3,742,1330,.46,-24,2],[0,190,1470,.58,16,0],[4,880,1490,.66,-20,1],[1,530,1610,.8,9,0]].map(([i,X,Y,s,yw,ps],k)=>({m:{...MOCAS[i],pose:ps,yaw:yw,f:k*.37,vira:k===2?1:0},X:X+(X-540)*.12*u,Y:Y+u*105*s,s:s*(1+u*.09)}))
  // sombra no chão e corpo, de trás para a frente
  for(const p of L){const c=camada(x=>{cam(x);em(x,p.X,p.Y,p.s,x=>andando(x,p.m,t))});x.save();cam(x);mancha(x,p.X+10*p.s,p.Y+2,150*p.s,24*p.s,'#07040c',.8);x.restore()
    const d=iluminar(c,o=>{multiplica(o,'#7681a0');o.globalCompositeOperation='screen';mancha(o,p.X,p.Y-300*p.s,260*p.s,330*p.s,'#4fbf3a',.34)});rim(d,-5,-6,'#ffbf72',.75,5);const b=andaB(p.m,t)
    brilho(d,g=>{cam(g);em(g,p.X+b.ps*11*p.s,p.Y-b.b*p.s,p.s,g=>{em(g,0,-640,.62,g=>{po(g,p.m.f*50+3,.9);g.save();g.translate(0,150);g.rotate(b.ps*.06);g.translate(0,-150);const e={yaw:p.m.yaw,smile:.7,open:p.m.vira?.5:.12,pitch:p.m.pose===1?9:2,look:p.m.pose===1?[-.6,.6]:[0,0]};K.acesoCabeca(g,e,.95,'#8dff5a',!!p.m.gr,!p.m.bob);K.acesoBoca(g,e,{...K.ROSTO,...(p.m.R||{})});g.restore();for(const l of[-1,1]){const m=p.m;if((m.pose===1&&l<0)||(m.pose===2&&l>0))em(g,l*(m.pose===1?96:236),(m.pose===1?236:150)+b.ps*14+6,.62,g=>B.maoAberta(g,{pele:VERDE,lado:l,abre:.6}),m.pose===1?.25:.1);else{elipse(g,l*(178+16*l*b.ps),600-l*b.ps*58+14,17,25);g.fillStyle='rgba(150,245,95,.9)';g.fill()}}})})},[6,24],.85);poe(x,d)}
  x.save();x.globalCompositeOperation='screen';particulas(x,t,61,50,'#b6ff7c',{a:.6,t:1.8});x.restore();sombraBase(x,1500,.45)}
const andaB=(m,t)=>{const f=t*9.6+m.f*6.3;return{b:Math.abs(Math.sin(f))*15,ps:Math.sin(f)}}
function p4(x,t){const u=t-T.dentro,k=suave(u/1.0),pan=lerp(20,66,k),z=lerp(1.2,1.13,sai(cl(u/1.0)))
  x.save();x.translate(540,430);x.scale(z,z);x.translate(-540,-430);x.drawImage(C.oficina(),-150-pan*.45,-70);x.globalCompositeOperation='multiply';x.fillStyle=linear(x,0,300,0,1300,'#fff2dc','#c08e66','#5e3e30');x.fillRect(-200,-200,1500,2300);x.globalCompositeOperation='source-over'
  const tr=camada(x=>{x.save();x.translate(540,430);x.scale(z,z);x.translate(-540,-430);[4,3,5,6].forEach((i,j)=>em(x,24+j*326-pan*.75,725+(j%2)*10,.66,x=>operaria(x,MOCAS[i],t+j)));x.save();x.translate(-pan*.75,0);bancada(x,1035,{h:34,s:3});discos(x,[[150,1050],[250,1053],[470,1050],[560,1054],[780,1050],[880,1053],[1080,1050]],28);for(const X of[205,515,830])em(x,X,1012,.24,x=>C.cadinho(x));x.restore();x.restore()})
  x.restore();poe(x,iluminar(tr,o=>{o.globalCompositeOperation='multiply';o.fillStyle=linear(o,0,560,0,1250,'#ffeccb','#c4946c','#7a523e');o.fillRect(0,0,W,H);o.globalCompositeOperation='screen';o.fillStyle='rgba(255,226,170,.13)';o.fillRect(0,0,W,H)}))
  x.save();x.globalCompositeOperation='screen';x.globalAlpha=.62;x.drawImage(C.feixes(),-150-pan*.5,-70);x.restore()
  const fr=camada(x=>{x.save();x.translate(540,430);x.scale(z,z);x.translate(-540,-430);x.translate(-pan*1.3,0);[0,1,2].forEach(i=>em(x,118+i*462+(i===2?16:0),925+(i===1?-16:10),.85,x=>operaria(x,MOCAS[i],t)));bancada(x,1330,{h:64});discos(x,[[70,1360],[268,1362],[532,1358],[730,1362],[994,1358],[1190,1362]],50);for(const X of[172,634,1096])em(x,X,1300,.4,x=>C.cadinho(x));x.restore()})
  const f=iluminar(fr,o=>{o.globalCompositeOperation='multiply';o.fillStyle=linear(o,0,680,300,1780,'#fffaf0','#f2cfa4','#8f6048');o.fillRect(0,0,W,H)});rim(f,-5,-7,'#fff0c4',.6,5);poe(x,f)
  x.save();x.globalCompositeOperation='screen';particulas(x,t,3,60,'#fff0c8',{a:.55,t:1.7});x.restore()
  // luminárias em primeiro plano
  for(const[a,s]of[[230,.62],[840,.62]])em(x,a-pan*1.1,150,s,x=>{traco(x,[[0,-400],[0,0]],INK,9);forma(x,[[-30,0,1],[30,0,1],[62,54],[196,118,1],[-196,118,1],[-62,54]],{cor:linear(x,-190,0,190,0,'#f7f4ea','#b9b6aa','#6f6c66'),lw:6});forma(x,[[-196,112],[196,112],[190,132],[-190,132]],{cor:'#4a4a44',lw:5});elipse(x,0,134,40,16);x.fillStyle='#fff6cf';x.fill()})}
// ---------------------------------------------------------------- 5. Grace
function p5(x,t){const u=t-T.grace,z=lerp(1,1.08,suave(u/2.0)),sob=seg(t,8.28,8.6)*(1-seg(t,9.12,9.32))
  x.save();x.translate(540,700);x.scale(1+(z-1)*.5,1+(z-1)*.5);x.translate(-540,-700);x.drawImage(C.oficinaDesf(6),-330,-160);x.restore();x.save();x.globalCompositeOperation='screen';x.globalAlpha=.6;x.drawImage(C.feixes(),-330,-160);x.restore()
  const cam=x=>{x.translate(540,760);x.scale(z,z);x.translate(-540,-760)}
  // colega desfocada ao fundo
  const cg=tela();em(cg,950,640,.86,x=>operaria(x,MOCAS[2],t+.4));em(cg,110,650,.84,x=>operaria(x,MOCAS[0],t));x.save();x.filter='blur(7px)';x.drawImage(iluminar(cg,o=>multiplica(o,'#f3d3a6')).canvas,0,0);x.restore()
  const L=camada(x=>{cam(x);em(x,575,540+4*Math.sin(t*2.6),1.5,x=>{const e={yaw:lerp(-19,-5,sob),pitch:lerp(17,-1,sob),lid:Math.max(lerp(.42,.02,sob),pisca(t,7.75,8.42,9.05)),look:[lerp(-.35,.05,sob),lerp(.95,0,sob)],smile:lerp(.12,.75,sob),open:lerp(0,.2,sob),worry:.28*(1-sob),brow:lerp(.35,.45,sob),wide:.1*sob}
    const m={gr:1,yaw:0,f:0};graceBancada(x,t,e,1-sob)})})
  const l=iluminar(L,o=>{o.globalCompositeOperation='multiply';o.fillStyle=linear(o,120,300,980,1300,'#fffdf4','#f7d9b0','#96664e');o.fillRect(0,0,W,H)});rim(l,-7,-7,'#fff2c8',.8,6);poe(x,l)
  const b=camada(x=>{cam(x);bancada(x,1138,{h:78,s:4});discos(x,[[96,1178],[1010,1180]],72);em(x,856,1092,.58,x=>C.cadinho(x));em(x,582,1180,1,x=>{x.scale(1,.42);mancha(x,6,20,150,130,'#1a0a05',.6);C.mostrador(x,112);for(const n of[12,1])C.pintaNumero(x,n,112,1,{contorno:false});C.pintaNumero(x,2,112,cl(u/.95),{contorno:false})})});poe(x,iluminar(b,o=>{o.globalCompositeOperation='multiply';o.fillStyle=linear(o,0,1130,0,1800,'#fff2da','#8f6450');o.fillRect(0,0,W,H)}))
  // mão por cima do mostrador
  const M=camada(x=>{cam(x);em(x,575,540+4*Math.sin(t*2.6),1.5,x=>graceMao(x,t,1-sob,lerp(-19,-5,sob)))});poe(x,iluminar(M,o=>{o.globalCompositeOperation='multiply';o.fillStyle=linear(o,120,300,980,1300,'#fffdf4','#f7d9b0','#96664e');o.fillRect(0,0,W,H)}))
  x.save();x.globalCompositeOperation='screen';particulas(x,t,13,50,'#fff0c8',{a:.6,t:2});x.restore();sombraBase(x,1260,.4)}
const poseMao=(t,p)=>B.poseP([6+p*Math.sin(t*8)*6-(1-p)*10,430+p*Math.cos(t*10)*3-(1-p)*22],.42,.1,.8,-1)
function graceBancada(x,t,e,p){B.braco(x,[156,300],[214,470],[110,560],{escuro:1});B.pescoco(x,e);B.tronco(x,{yaw:e.yaw});x.save();x.translate(0,150);x.rotate(.012*deriva(t)+(1-p)*.035);x.translate(0,-150);K.grace(x,e,{luz:-1,marca:1});x.restore()}
function graceMao(x,t,p,e){const m=poseMao(t,p);B.braco(x,[-146,302],[-268,418],m.wr,{g:1.1,punho:.46});B.gola(x,{yaw:e});B.maoP(x,m)}
// ---------------------------------------------------------------- 6. mostrador visto de cima, depois no escuro
const bracoTopo=(x,o={})=>B.braco(x,[1000,470],[640,270],[170,12],{g:1.42,punho:.5,...o})
export function p6(x,t){const u=t-T.relogio,esc=seg(t,T.escuro,T.escuro+.16),z=lerp(1.12,1.02,suave(prog(t,9.35,10.85)))-.2*suave(prog(t,10.8,12.2)),R=392
  const cam=x=>{x.translate(540,730);x.scale(z,z);x.rotate(lerp(-.05,.02,u/2.85));x.translate(-540,-730)}
  const P=[[60,250,170,.4],[1040,240,176,1.2],[-10,1130,190,2.2],[1050,1180,196,.9],[250,1700,176,.6],[830,1720,176,1.8],[540,20,160,2.6],[-240,640,180,1],[1330,700,180,.2]]
  const ns=[[3,9.42,9.88],[4,10.03,10.52]];let tip=null
  const cena=(x,luz)=>{cam(x);let nd=0;if(luz){x.drawImage(C.tampo(),-420,-330,1920,2500)}
    for(const[a,b,r,g]of P)em(x,a,b,1,x=>{const k=nd++;if(!luz)x.globalAlpha=cl(.12+seg(t,10.95+k*.075,11.1+k*.075)*.88);if(luz){mancha(x,14,24,r*1.32,r*1.32,'#1a0a05',.7);C.mostrador(x,r)}for(let n=1;n<=12;n++)C.pintaNumero(x,n,r,1,{contorno:false,cor:luz?'#b2ea8a':'#a6ff66'})},g)
    if(luz){em(x,880,300,1,x=>0)}
    em(x,540,730,1,x=>{if(luz){mancha(x,20,34,R*1.34,R*1.34,'#1a0a05',.75);C.mostrador(x,R);x.save();x.globalCompositeOperation='screen';elipse(x,-120,-190,170,90,-.6);x.fillStyle='rgba(190,215,240,.05)';x.fill();x.restore()}
      for(let n=1;n<=12;n++){const q=ns.find(q=>q[0]===n);const v=n===12||n<3?1:q?prog(t,q[1],q[2]):0;if(!luz&&!v)continue;const p=C.pintaNumero(x,n,R,v,{contorno:luz&&v<1,cor:luz?'#b8f58c':'#a6ff66'});if(q&&t>=q[1]&&t<q[2])tip=p}
      if(luz){elipse(x,0,0,13,13);x.fillStyle='#d8a850';x.fill();x.strokeStyle=INK;x.lineWidth=3;x.stroke()}})}
  const L=camada(x=>cena(x,true));const li=iluminar(L,o=>{o.globalCompositeOperation='multiply';o.fillStyle=radial(o,430,560,200,1250,'#fff6e4','#f0cfa2','#7a4c38');o.fillRect(0,0,W,H)})
  if(esc<1)poe(x,li)
  if(esc>0){const d=tela();d.drawImage(L.canvas,0,0);multiplica(d,'#1a2833');mancha(d,540,730,760,820,'#3f9a34',.32);brilho(d,g=>cena(g,false),[8,40],1);if(esc<1){x.save();x.globalAlpha=esc;x.drawImage(d.canvas,0,0);x.restore()}else x.drawImage(d.canvas,0,0);x.save();x.globalCompositeOperation='screen';particulas(x,t,31,70,'#c6ff92',{a:.75*esc,t:2});x.restore()}
  // mão pintando: sai pela direita antes de escurecer
  const fora=seg(t,10.5,10.88,u=>Math.pow(u,1.5));if(fora<1){if(!tip){const n3=C.numero(3,R),n4=C.numero(4,R),f3=n3.at(-1).at(-1),i4=n4[0][0],k=seg(t,9.88,10.03);tip=t<9.42?C.numero(3,R)[0][0]:t<10.1?[lerp(f3[0],i4[0],k)+Math.sin(k*Math.PI)*16,lerp(f3[1],i4[1],k)]:n4.at(-1).at(-1)}
    const M=camada(x=>{cam(x);const s=1.72,a=.7,av=74,X=540+tip[0]+Math.sin(a)*av*s+fora*900,Y=730+tip[1]-Math.cos(a)*av*s+fora*260;em(x,X,Y,s,x=>{bracoTopo(x);B.maoPincel(x,{ang:a,avanco:av})},.0)})
    const sm=tela();sm.filter='blur(14px)';sm.drawImage(M.canvas,-16,34);sm.filter='none';sm.globalCompositeOperation='source-in';sm.fillStyle='#120804';sm.fillRect(0,0,W,H);x.save();x.globalAlpha=.5;x.drawImage(sm.canvas,0,0);x.restore();poe(x,iluminar(M,o=>multiplica(o,'#fff0da')))}
  sombraBase(x,1100,.42)}
// ---------------------------------------------------------------- 7. pincel na boca, de perfil
function p7(x,t){const u=t-T.boca,z=lerp(1,1.09,suave(u/1.4)),en=seg(t,12.22,12.66,sai),sa=seg(t,13.2,13.48),fe=seg(t,12.6,12.82)*(1-seg(t,13.16,13.34)*.5),verde=seg(t,12.74,13.1)
  x.drawImage(C.oficinaDesf(9),-250,-60,1500,2080);x.globalCompositeOperation='multiply';x.fillStyle=linear(x,0,200,0,1500,'#fff0d2','#c4926a','#5e3e30');x.fillRect(0,0,W,H);x.globalCompositeOperation='source-over';x.save();x.globalCompositeOperation='screen';x.globalAlpha=.7;x.drawImage(C.feixes(),-200,-100);x.restore()
  const cam=x=>{x.translate(520,790);x.scale(z,z);x.translate(-520,-790)},s=3.25,ox=660,oy=500
  const e={yaw:-lerp(20,23,fe),pitch:lerp(1,4,fe),lid:Math.max(lerp(.12,.4,fe),pisca(t,13.4)*.9),look:[-lerp(.85,.5,fe),lerp(.5,.95,fe)],open:lerp(.5,.02,fe),smile:lerp(0,-.25,fe),brow:.35*fe,worry:.12},R={...K.ROSTO,boca:lerp(13.2,9.8,fe)},P=K.projetor(e),bo=P(0,90,1.07)
  const d=lerp(74,0,en)+sa*46,rol=Math.sin((t-12.75)*15)*.1*fe,tip=[bo[0]-2-d,bo[1]+1-d*.12]
  const lz=(o,a,b,c)=>{o.globalCompositeOperation='multiply';o.fillStyle=linear(o,60,300,1000,1250,a,b,c);o.fillRect(0,0,W,H)}
  const L=camada(x=>{cam(x);em(x,ox,oy,s,x=>{B.pescoco(x,e);B.tronco(x,{yaw:-18});K.grace(x,e,{luz:-1,marca:1,R:{boca:R.boca}});if(verde){x.save();x.beginPath();x.arc(bo[0]-3,bo[1],Math.max(.1,verde*24),0,7);x.clip();K.acesoBoca(x,e,R);x.restore()}})})
  const l=iluminar(L,o=>lz(o,'#fffdf4','#f7d6ae','#8a5a48'));rim(l,-8,-7,'#fff0c6',.75,7);poe(x,l)
  const M=camada(x=>{cam(x);em(x,ox,oy,s,x=>{const p=B.poseP(tip,1.2+rol,1.22,.8,-1,78);B.braco(x,[-60,640],[-178,486],p.wr,{g:1.2,punho:.5});B.maoP(x,p,{corTinta:sa>.1?'#d9ffa8':'#b8f58c',desf:sa>.02?0:1-fe})})})
  const sm=tela();sm.filter='blur(16px)';sm.drawImage(M.canvas,-14,30);sm.filter='none';sm.globalCompositeOperation='source-in';sm.fillStyle='#2a0f08';sm.fillRect(0,0,W,H);x.save();x.globalAlpha=.4;x.drawImage(sm.canvas,28,0);x.restore();poe(x,iluminar(M,o=>lz(o,'#fffaf0','#f3cfa6','#8a5c48')))
  // a ponta fica dentro da boca: os lábios fecham por cima dela
  if(fe>.3&&sa<.12){const V=camada(x=>{cam(x);em(x,ox,oy,s,x=>{x.save();x.beginPath();x.ellipse(bo[0]-1,bo[1]+.5,9.5,10,0,0,7);x.clip();K.acesoBoca(x,e,R);x.restore()})});poe(x,V,cl((fe-.3)*3))}
  {const bl=Math.max(0,1-Math.abs(t-13.46)/.13);if(bl){x.save();cam(x);x.translate(ox+tip[0]*s,oy+tip[1]*s);x.globalCompositeOperation='screen';for(const a of[0,1.571]){x.save();x.rotate(a+.3);x.beginPath();x.moveTo(-72*bl,0);x.lineTo(0,-7);x.lineTo(72*bl,0);x.lineTo(0,7);x.closePath();x.fillStyle='#f4ffdc';x.fill();x.restore()}mancha(x,0,0,48*bl,48*bl,'#d8ff9c',.9);x.restore()}}
  if(verde){x.save();x.globalCompositeOperation='screen';mancha(x,520+(ox+bo[0]*s-520)*z,790+(oy+bo[1]*s-790)*z,150,120,'#8dff5a',.42*verde);x.restore()}
  sombraBase(x,1120,.5)}
// ---------------------------------------------------------------- 8. pincel na tinta
export function p8(x,t){const u=t-T.tinta,z=lerp(1.0,1.07,u),de=seg(t,13.68,13.95)*(1-seg(t,14.22,14.5)),su=seg(t,14.22,14.55)
  x.drawImage(C.oficinaDesf(6),-160,-420,1500,2080);multiplica(x,'#c99c74');const cam=x=>{x.translate(500,800);x.scale(z,z);x.translate(-500,-800)}
  x.save();cam(x);C.madeira(x,-200,1010,1500,1100,'#a87446','#4c2c1a',6);x.fillStyle='rgba(255,226,170,.35)';x.fillRect(-200,1010,1500,6);x.restore()
  const bx=430,by=640,s=2.35,sup=by+6*s
  const V=camada(x=>{cam(x);em(x,bx,by,s,x=>C.cadinho(x,1,{glow:1,rotulo:1,onda:prog(t,13.86,14.5),ox:16}))});poe(x,iluminar(V,o=>{o.globalCompositeOperation='multiply';o.fillStyle=linear(o,200,500,760,1150,'#fffaf0','#c79a7e');o.fillRect(0,0,W,H)}))
  brilho(x,g=>{cam(g);em(g,bx,by,s,g=>{elipse(g,0,4,90,19);g.fillStyle='rgba(150,240,90,.55)';g.fill()})},[26,70],.8)
  const tipY=lerp(sup-190,sup+34,de)+0,tipX=bx+40-Math.sin(t*9)*8*de
  const M=camada(x=>{cam(x);const sm=1.85,a=.42,av=80,X=tipX+Math.sin(a)*av*sm,Y=tipY-Math.cos(a)*av*sm;x.save();x.beginPath();x.rect(-900,-900,4000,900+sup);x.rect(tipX+70,-900,3000,4000);x.clip();em(x,X,Y,sm,x=>{B.braco(x,[900,-120],[430,-60],[170,10],{g:1.4,punho:.74});B.maoPincel(x,{ang:a,avanco:av})});x.restore()});poe(x,iluminar(M,o=>{o.globalCompositeOperation='multiply';o.fillStyle=linear(o,300,200,1000,1000,'#fffaf0','#ecc6a0');o.fillRect(0,0,W,H);o.globalCompositeOperation='screen';mancha(o,bx,by,330,260,'#5fd02e',.35)}))
  // pingo que cai de volta
  const g=prog(t,14.3,14.48);if(g>0&&g<1){const Y=lerp(tipY+6,sup,g*g);x.save();cam(x);forma(x,[[tipX,Y-14],[tipX+7,Y+4],[tipX,Y+12],[tipX-7,Y+4]],{cor:'#c6ff8e',linha:'#3f6b22',lw:2.5});x.restore()}
  x.save();x.globalCompositeOperation='screen';particulas(x,t,41,34,'#c6ff92',{a:.6,t:2});x.restore();sombraBase(x,1120,.5)}
// ---------------------------------------------------------------- 9. pincel no relógio, bem de perto
export function p9(x,t){const u=t-T.traco,R=1000,v=prog(t,14.64,15.2),z=lerp(1.04,1.1,u/.72);const c=C.numero(8,R),mx=Math.sin(8*Math.PI/6)*R*.73,my=-Math.cos(8*Math.PI/6)*R*.73
  const cam=x=>{x.translate(540,720);x.scale(z,z);x.rotate(-.1);x.translate(-mx-30,-my)};let tip
  const L=camada(x=>{cam(x);C.mostrador(x,R);for(let n=1;n<=12;n++){const q=C.pintaNumero(x,n,R,n<8?1:n===8?v:0,{contorno:n>=8,cor:'#b8f58c'});if(n===8)tip=q}});x.drawImage(C.tampo(),0,0);poe(x,iluminar(L,o=>{o.globalCompositeOperation='multiply';o.fillStyle=radial(o,430,560,200,1250,'#ffffff','#e8d0ac','#6a4a3c');o.fillRect(0,0,W,H)}))
  brilho(x,g=>{cam(g);for(const n of[6,7])C.pintaNumero(g,n,R,1,{contorno:false,cor:'rgba(140,240,90,.5)'});C.pintaNumero(g,8,R,v,{contorno:false,cor:'rgba(140,240,90,.5)'})},[14,44],.7)
  const M=camada(x=>{cam(x);const s=2.7,a=.72,av=74;em(x,tip[0]+Math.sin(a)*av*s,tip[1]-Math.cos(a)*av*s,s,x=>{bracoTopo(x);B.maoPincel(x,{ang:a,avanco:av})})})
  const sm=tela();sm.filter='blur(18px)';sm.drawImage(M.canvas,-20,44);sm.filter='none';sm.globalCompositeOperation='source-in';sm.fillStyle='#050608';sm.fillRect(0,0,W,H);x.save();x.globalAlpha=.6;x.drawImage(sm.canvas,0,0);x.restore();poe(x,iluminar(M,o=>multiplica(o,'#fff2de')));sombraBase(x,1120,.5)}
// ---------------------------------------------------------------- 10. o chefe
const falaChefe=t=>{const S=[[16.49,.4],[16.62,.15],[16.72,.65],[16.86,.2],[16.98,.7],[17.08,.35],[17.2,.6],[17.32,.1]];if(t<16.47||t>17.36)return 0;let v=0;for(const[c,a]of S)v=Math.max(v,a*Math.max(0,1-Math.abs(t-c)/.095));return v}
export function p10(x,t){const u=t-T.chefe,z=lerp(1,1.07,suave(u/2.18)),fa=falaChefe(t),fi=seg(t,17.2,17.42),vai=seg(t,15.42,15.92),vol=seg(t,16.12,16.5),na=vai*(1-vol),vd=seg(t,15.94,16.1)
  x.save();x.translate(540,700);x.scale(1+(z-1)*.4,1+(z-1)*.4);x.translate(-540,-700);x.drawImage(C.oficinaDesf(6),-120,-150);x.restore();x.globalCompositeOperation='multiply';x.fillStyle=linear(x,0,200,0,1500,'#fff0d2','#c4926a','#5e3e30');x.fillRect(0,0,W,H);x.globalCompositeOperation='source-over';x.save();x.globalCompositeOperation='screen';x.globalAlpha=.9;x.drawImage(C.feixes(),-330,-200);x.restore()
  const cam=x=>{x.translate(600,760);x.scale(z,z);x.translate(-600,-760)}
  const inc=seg(t,16.2,16.7),bx=626,by=548+inc*20,s=1.46
  const e={yaw:lerp(-8,-24,inc),pitch:lerp(-2,9,inc),look:[lerp(-.2,-.7,inc),lerp(.1,.5,inc)],lid:Math.max(lerp(.12,.75,na),pisca(t,16.85)*.8),smile:lerp(lerp(.3,0,na),.95,Math.max(vol,fi))*(1-fa*.35),open:Math.max(fa,na*.42),brow:lerp(.1,.7,seg(t,16.3,16.6))-fi*.4}
  const gira=-.02-inc*.05+fa*.012,P=K.projetor(e),bo=P(0,93,1.06),c0=Math.cos(gira),s0=Math.sin(gira),boT=[bo[0]*c0-(bo[1]-170)*s0,155+bo[0]*s0+(bo[1]-170)*c0]
  const nega=seg(t,16.45,16.6)*(1-seg(t,17.3,17.45)),baixo=[58+nega*20*Math.sin((t-16.45)*15),330-nega*14],pe=B.poseP([lerp(baixo[0],boT[0]+3,na),lerp(baixo[1],boT[1]+2,na)],lerp(.42,1.05,na),lerp(1.0,1.02,na),1.0,1,76)
  const fn=q=>seg(q,15.42,15.92)*(1-seg(q,16.12,16.5)),Zc=corpoVivo({tor:gira*.55,cab:gira*.55,omb:[[0,-4*na],[8*na,-24*atraso(fn,t,.03,.5)-6*nega]],resp:.5+.5*Math.sin(t*2.4),barra:-vel(fn,t-.04)*2.2}),Sc=Zc.D(196,332)
  const Lc=camada(x=>{cam(x);em(x,bx,by,s,x=>{Zc.corpo(x,x=>O.chefeCorpo(x,{yaw:e.yaw}));const tr=x=>{x.translate(0,170);x.rotate(gira);x.translate(0,-170)}
    x.save();x.translate(0,-15);tr(x);O.chefeCabeca(x,e,{brilhoOculos:fi*(1-seg(t,17.42,17.5)),...(vd>.05?{labio:mix('#a4584c','#4fae2c',vd),labio2:mix('#c07a68','#b6f57e',vd)}:{})});x.restore()
    const E=[lerp(262,270,na),lerp(596,478,na)];B.braco(x,Sc,E,pe.wr,{roupa:O.ROUPA_CHEFE,pele:O.PC,g:1.4,punho:.74});B.maoP(x,pe,{pele:O.PC,tinta:vd<.5?1:0,cabo:190})})})
  const lc=iluminar(Lc,o=>{o.globalCompositeOperation='multiply';o.fillStyle=linear(o,250,200,1080,1300,'#fff8e8','#f0cba0','#7a5140');o.fillRect(0,0,W,H)});rim(lc,-7,-7,'#fff0c4',.7,6)
  if(vd>0)brilho(lc,g=>{cam(g);em(g,bx,by,s,g=>{g.translate(0,155);g.rotate(gira);g.translate(0,-170);const q=P(0,95,1.06);elipse(g,q[0],q[1],17,6);g.fillStyle=`rgba(130,240,80,${.42*vd})`;g.fill()})},[10,30],.9);poe(x,lc)
  const g={yaw:lerp(22,27,vai),pitch:lerp(-6,-13,vai),look:[.7,-.75],lid:pisca(t,16.75),smile:lerp(-.15,.45,seg(t,16.95,17.3)),worry:.6*(1-seg(t,17,17.3)),brow:lerp(.2,.7,vai),wide:lerp(.2,.5,na),open:.12+.12*na}
  const Lg=camada(x=>{cam(x);em(x,206,905+Math.sin(t*2)*3,1.36,x=>{const fv=q=>seg(q,15.42,15.92),Zg=corpoVivo({tor:-.03*vai+.004*deriva(t),cab:.05*vai-.05*atraso(fv,t,.08,.5),omb:[[0,-12*vai],[0,-12*vai]],resp:.5+.5*Math.sin(t*3.1),queixo:0});Zg.braco(x,-1,[-184,690]);Zg.corpo(x,x=>{B.pescoco(x,g);B.tronco(x,{yaw:24})});Zg.braco(x,1,[170,690],{escuro:1});Zg.cabeca(x,x=>K.grace(x,g,{luz:-1,marca:1}))})})
  const lg=iluminar(Lg,o=>{o.globalCompositeOperation='multiply';o.fillStyle=linear(o,0,600,560,1500,'#fffdf4','#f3d0a6','#8a5c48');o.fillRect(0,0,W,H)});const sg=tela();sg.filter='blur(26px)';sg.drawImage(Lg.canvas,26,20);sg.filter='none';sg.globalCompositeOperation='source-in';sg.fillStyle='#1a0c06';sg.fillRect(0,0,W,H);x.save();x.globalAlpha=.45;x.drawImage(sg.canvas,0,0);x.restore();rim(lg,-6,-7,'#fff0c4',.7,6);poe(x,lg)
  x.save();x.globalCompositeOperation='screen';particulas(x,t,53,44,'#fff0c8',{a:.5,t:2});x.restore();sombraBase(x,1120,.55)}
// ---------------------------------------------------------------- 11. anos depois
export const VEST={...B.ROUPA,blusa:'#6d5a72',blusaL:'#a693a8',blusaS:'#392c40',gola:'#d9d3c8',lenco:'#2a2230'},CABD={base:'#4b352c',claro:'#7b5c4a',escuro:'#241814',brilho:'#a58468'}
export function p11(x,t){const u=t-T.depois,z=lerp(1.0,1.08,suave(u/1.24)),dor=seg(t,18.02,18.24),cam=x=>{x.translate(520,760);x.scale(z,z);x.translate(-520,-760)}
  x.drawImage(C.lavDesf(5),-60-u*14,-120);multiplica(x,'#a9b9b6')
  const e={yaw:lerp(16,11,dor),pitch:lerp(2,9,dor),lid:Math.max(lerp(.28,1,dor),pisca(t,17.72)),look:[.3,.35],worry:lerp(.7,1,dor),smile:-.55,open:Math.max(lerp(.05,.12,dor),.6*seg(t,18.16,18.3)),brow:-.2*dor},tr=dor*Math.sin(t*46)*2.6,cai=prog(t,18.3,18.74)
  const L=camada(x=>{cam(x);em(x,530+tr,720+dor*20-9*Math.sin(cl(u/.5)*Math.PI),1.86,x=>{const fd=q=>gesto(q,18.02,18.24,.1,.1),dd=fd(t),dt=atraso(fd,t,.05,.6),Zd=corpoVivo({tor:.05*dt,cab:-.04-.13*dt,omb:[[7*dd,-22*dd],[-6*dd,-17*dd]],resp:.5+.5*Math.sin(t*4),queixo:0,barra:-vel(fd,t-.04)*1.6});e.fio=-vel(fd,t-.08)*2;Zd.braco(x,1,[182,680],{roupa:VEST,pele:K.DOENTE,escuro:1});Zd.corpo(x,x=>{B.pescoco(x,e,K.DOENTE);B.tronco(x,{yaw:14,roupa:VEST,avental:false})});Zd.cabeca(x,x=>K.grace(x,e,{luz:-1,pele:K.DOENTE,cab:CABD,olheira:.9,magro:.9,solto:1,molhado:1,rubor:.1,labio:'#a86a62',labio2:'#c08e84'}))
    const m=Zd.naCabeca(-56,134),w=[m[0]-3,m[1]+86];Zd.braco(x,-1,w,{roupa:VEST,pele:K.DOENTE,punho:.52,g:.86,l1:196,l2:176});em(x,m[0],m[1],.92,x=>B.maoLenco(x,{pele:K.DOENTE,sangue:seg(t,17.9,18.6)}),.14)})})
  const l=iluminar(L,o=>{o.globalCompositeOperation='multiply';o.fillStyle=linear(o,150,300,950,1300,'#f6fbf6','#cfd6cf','#5f6a70');o.fillRect(0,0,W,H)});rim(l,-7,-5,'#e9fbff',.7,6);poe(x,l)
  if(cai>0){const P=K.projetor(e),q=P(0,98,1.08);x.save();cam(x);const X=530+q[0]*1.86+24,Y=720+dor*20+q[1]*1.86;em(x,X+cai*20,Y+cai*cai*440,1.2,x=>C.dente(x),.3+cai*2.2);x.restore()}
  sombraBase(x,1080,.6)}
// ---------------------------------------------------------------- 12. os dentes na palma
export function p12(x,t){const u=t-T.palma,z=lerp(1.0,1.09,suave(u/1.26)),cam=x=>{x.translate(540,900);x.scale(z,z);x.translate(-540,-900)}
  x.save();x.translate(540,960);x.scale(1+(z-1)*.5,1+(z-1)*.5);x.rotate(-.06);x.translate(-540,-960);x.drawImage(C.piaDesf(9),-110,-100);x.restore();multiplica(x,'#7d8f92');const b1=t>T.dente1?Math.exp(-(t-T.dente1)*9)*Math.sin((t-T.dente1)*34):0,b2=t>T.dente2?Math.exp(-(t-T.dente2)*9)*Math.sin((t-T.dente2)*34):0,af=(b1+b2)*9+Math.sin(t*37)*.9+Math.sin(t*23)*1.1,ac=seg(t,19.62,19.95)
  const s=4.15,ox=560,oy=1190+af
  const L=camada(x=>{cam(x);em(x,ox,oy,s,x=>{B.braco(x,[40,430],[22,230],[1,-3],{roupa:VEST,pele:K.DOENTE,g:1.27,punho:.4});B.maoAberta(x,{lado:-1,pele:K.DOENTE,abre:.42+.04*Math.sin(t*3)-b1*.05,fecha:.36+.1*seg(t,19.1,19.9)+.12*Math.max(0,b1)+.12*Math.max(0,b2)})
    // lenço aberto sobre a palma
    mancha(x,8,-44,64,54,'#2a1c1c',.55)
    forma(x,[[-46,-92],[-22,-98],[6,-93],[34,-97],[54,-78],[48,-52],[58,-28],[34,-14],[8,-22],[-14,-8],[-38,-20],[-50,-44],[-42,-68]],{cor:linear(x,-50,-96,56,-10,'#ffffff',[.5,'#ebe6de'],[1,'#a7a3aa']),linha:'#4a4248',lw:2,dentro:x=>{for(const P of[[[-40,-84],[-20,-60],[-28,-24]],[[30,-90],[24,-60],[44,-34]],[[-6,-92],[2,-70],[-4,-50]]])pincelada(x,P,'rgba(110,104,122,.45)',3,.1,.1);const a=seg(t,T.dente1,19.7,sai),b=seg(t,T.dente2,20,sai);traco(x,[[-45,-88],[-22,-93],[6,-88],[33,-92],[49,-77],[43,-52],[52,-30],[33,-19],[8,-27],[-14,-13],[-35,-24],[-45,-45],[-37,-68],[-45,-88]],'rgba(120,112,130,.4)',1.1);mancha(x,-34,-78,20,14,'#ffffff',.7);mancha(x,40,-24,24,16,'#6d6878',.4);mancha(x,-8,-52,8+13*a,7+10*a,'#b3161c',.85*a);mancha(x,20,-66,5+9*b,5+8*b,'#b3161c',.8*b)}})})})
  const l=iluminar(L,o=>{o.globalCompositeOperation='multiply';o.fillStyle=linear(o,200,300,950,1400,'#fbfffa','#d5dcd6','#66727a');o.fillRect(0,0,W,H)});rim(l,-7,-5,'#e9fbff',.65,6);poe(x,l)
  for(const[t0,px,py,r0,r1,q]of[[T.dente1,-8,-56,-.7,.5,0],[T.dente2,17,-66,.5,-.9,1]]){const f=prog(t,t0-.3,t0);if(f<=0)continue;const po=t>t0?Math.abs(Math.sin(cl((t-t0)/.2)*Math.PI))*(1-cl((t-t0)/.22)):0,alt=t<t0?1-f*f:po*.1,gi=t>t0?lerp(r1-.35,r1,seg(t,t0,t0+.26,mola)):lerp(r0,r1-.35,f)
    // ela olha de cima: o dente sai de perto do olho e diminui até pousar
    const X=px+alt*4,Y=py+alt*24,tm=.46*(1+alt*.75)
    const D=camada(x=>{cam(x);em(x,ox,t<t0?1190:oy,s,x=>{mancha(x,px+3+alt*12,py+6+alt*10,15+alt*16,8+alt*12,'#241214',.6*(1-alt*.75));em(x,X,Y,tm,x=>C.dente(x,1,{carie:q}),gi)})});poe(x,iluminar(D,o=>multiplica(o,'#f4f7f0')),cl(f*7))}
  // o rádio que ficou nos dentes: a luz cai e eles acendem, como ela no começo
  if(ac>0){x.save();x.globalCompositeOperation='multiply';x.globalAlpha=ac*.82;x.fillStyle='#1b2c33';x.fillRect(0,0,W,H);x.restore();brilho(x,g=>{cam(g);for(const[px,py,r]of[[-8,-56,.5],[17,-66,-.9]])em(g,ox,oy,s,g=>em(g,px,py,.46,g=>C.denteAceso(g),r))},[9,38,90],ac)}
  sombraBase(x,1170,.55)}
// ---------------------------------------------------------------- legenda
const PAL=JSON.parse(fs.readFileSync(path.join(AQUI,'audio/palavras.json'),'utf8'))
const O_='#ffcf5c',R_='#ff5a45',V_='#a6ff66'
// [entra, sai, linhas]; cada item: [texto, índice da palavra na fala, cor]
export const LEG=[
 [0,3.2,[[['Ela',0],['apagava',1],['a',2],['luz',3]],[['e',4],['continuava',5],['acesa.',6,V_,1.28]]]],
 [3.2,5.45,[[['Esse',7],['brilho',8],['estava',9]],[['matando',10,R_,1.45],['ela.',11]]]],
 [7.33,9.35,[[['Grace',14,O_],['Fryer',15,O_]],[['tinha',16],['18',17],['anos,',18]]],36],
 [9.35,12.2,[[['e',19],['pintava',20],['relógios',21]],[['com',22],['tinta',23],['radioativa.',24,V_,1.12]]]],
 [12.2,15.32,[[['Pincel',25],['na',26],['boca,',27,O_]],[['na',28],['tinta,',29,V_]],[['no',30],['relógio.',31,O_]]]],
 [15.32,17.5,[[['O',32],['chefe',33],['garantiu:',34]],[['“não',35],['tem',36],['perigo”.',37,O_]]]],
 [17.5,20.1,[[['Os',38],['dentes',39,R_],['dela',40]],[['começaram',41],['a',42],['cair.',43,R_,1.3]]]]]
function legenda(x,t){const g=LEG.find(g=>t>=g[0]&&t<g[1]);if(!g)return;const n=g[2].length,fs_=n>2?92:96,al=108,y0=(n>2?1268:1300)+(g[3]||0);x.save();x.font=`${fs_}px Legenda`;x.textBaseline='alphabetic';x.lineJoin='round'
  g[2].forEach((l,j)=>{const esp=x.measureText(' ').width*1.05,ws=l.map(w=>x.measureText(w[0]).width*(w[3]||1)),gr=Math.max(...l.map(w=>w[3]||1)),tot=ws.reduce((a,b)=>a+b,0)+esp*(l.length-1);let X=540-tot/2;l.forEach((w,i)=>{const t0=w[1]===0?-1:PAL[w[1]][1]-.04,u=prog(t,t0,t0+.13);if(u>0){const s=(w[3]||1)*(w[2]?lerp(1.22,1,mola(u)):1),dy=(1-sai(u))*20+(gr-1)*46;x.save();x.globalAlpha=cl(u*2.4);x.translate(X+ws[i]/2,y0+j*al+dy);x.scale(s,s);x.textAlign='center';x.shadowColor='rgba(0,0,0,.55)';x.shadowBlur=14;x.shadowOffsetY=5;x.strokeStyle='#150a08';x.lineWidth=17;x.strokeText(w[0],0,0);x.shadowColor='transparent';x.fillStyle=w[2]||'#fffaf0';x.fillText(w[0],0,0);x.restore()}X+=ws[i]+esp})});x.restore()}
function titulo(x,t){const w=(s,X,Y,f,c,lw,a=1,k=1,sp=0)=>{x.save();x.globalAlpha=a;x.translate(X,Y);x.scale(k,k);x.font=f;x.textAlign='center';x.textBaseline='middle';x.letterSpacing=sp+'px';x.lineJoin='round';x.shadowColor='rgba(0,0,0,.6)';x.shadowBlur=22;x.shadowOffsetY=8;x.strokeStyle='#1a0c08';x.lineWidth=lw;x.strokeText(s,0,0);x.shadowColor='transparent';x.fillStyle=c;x.fillText(s,0,0);x.restore()}
  if(t>=T.fabrica&&t<T.grace){const u=prog(t,5.56,5.8);if(u>0)w('1917',540,392,'310px Titulo',linear(x,0,-130,0,130,'#fff0b8','#ffcf5c','#e0922c'),30,cl(u*3),lerp(1.35,1,mola(u)));const v=prog(t,5.98,6.2);if(v>0)w('ORANGE, NOVA JERSEY',540,566,'64px Legenda','#fffaf0',14,sai(v),1,5)}
  if(t>=T.depois&&t<T.palma){const v=prog(t,17.54,17.72);if(v>0)w('ANOS DEPOIS',540,205,'104px Titulo','#fffaf0',18,sai(v),lerp(1.12,1,sai(v)),6)}}
const PLANOS=[[0,p1],[T.acesa,p2],[T.espelho,p3],[T.fabrica,p4a],[T.dentro,p4],[T.grace,p5],[T.relogio,p6],[T.boca,p7],[T.tinta,p8],[T.traco,p9],[T.chefe,p10],[T.depois,p11],[T.palma,p12]]
export function desenha(q,op={}){const t=q/FPS,x=tela();let f=p1;for(const[a,g]of PLANOS)if(t>=a-1e-6)f=g;x.save();f(x,t);x.restore();acabamento(x,t,.5);if(op.texto!==false){titulo(x,t);legenda(x,t)}return x.canvas}

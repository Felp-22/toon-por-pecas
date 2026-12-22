// Elenco novo: Mollie, dentista, professor, advogado, juiz e a Grace com colete. Rostos sobre o mesmo volume 2,5D da prévia.
import {INK,lerp,cl,rad,rnd,mix,rgba,linear,radial,forma,traco,pincelada,membro,mancha,elipse,curva,amostra} from './base.mjs'
import * as K from './cabeca.mjs';import * as B from './corpo.mjs'
const E0={yaw:0,pitch:0,lid:0,look:[0,0],brow:0,worry:0,smile:0,open:0,wide:0}
const LIN=(A,u)=>{const f=u*(A.length-1),i=Math.min(A.length-2,Math.floor(f)),t=f-i,g=j=>A[cl(j,0,A.length-1)],a=g(i-1),b=g(i),c=g(i+1),d=g(i+2);return[0,1].map(k=>.5*((2*b[k])+(-a[k]+c[k])*t+(2*a[k]-5*b[k]+4*c[k]-d[k])*t*t+(-a[k]+3*b[k]-3*c[k]+d[k])*t*t*t))}
// ---------- homens ----------
export const H_={
 dentista:{pele:{claro:'#f7d3b8',base:'#e6b492',sombra:'#b87a5c',fundo:'#8a4e3a',rubor:'#d86a54',linha:'#43241b'},R:{larg:[86,97,101,102,96,82,48],ys:[-92,-40,-4,36,82,116,142],queixo:150,olho:24,olhoL:11,olhoA:12.5,iris:'#5a6a3a',iris2:'#a3b56a',nariz:1.5,boca:14,labio:'#ad5a4e',labio2:'#c98070',cilio:0,sobr:'#8a8078',sobrL:10},cab:{base:'#8d857c',claro:'#c9c2b6',escuro:'#4e4842',brilho:'#efe9dd'},estilo:'ralo',bigode:'morsa',rugas:1,espelho:1},
 professor:{pele:{claro:'#fbe2cc',base:'#efc8a8',sombra:'#c48a69',fundo:'#93563f',rubor:'#d97e66',linha:'#46271c'},R:{larg:[80,87,90,88,74,52,28],ys:[-92,-40,-4,36,88,126,156],queixo:164,olho:22,olhoL:11.5,olhoA:13,iris:'#3c5a78',iris2:'#86aed0',nariz:1.35,boca:14.5,labio:'#b0665a',labio2:'#cf8c7c',cilio:0,sobr:'#3a2418',sobrL:8},cab:{base:'#5a3a24',claro:'#96683e',escuro:'#2c1a10',brilho:'#dca870'},estilo:'risca',barba:'cavanhaque',bigode:'fino'},
 advogado:{pele:{claro:'#f6d2ae',base:'#dfad84',sombra:'#ae7650',fundo:'#7c4a31',rubor:'#c96c52',linha:'#3c2116'},R:{larg:[86,94,97,97,94,82,56],ys:[-92,-40,-4,36,82,118,142],queixo:149,olho:24,olhoL:12,olhoA:13.5,iris:'#3a2416',iris2:'#7d5530',nariz:1.1,boca:16,labio:'#ac5a50',labio2:'#cd8274',cilio:.15,sobr:'#17100e',sobrL:9.5},cab:{base:'#1d1719',claro:'#463c44',escuro:'#0c090b',brilho:'#a7a0c0'},estilo:'tras'},
 juiz:{pele:{claro:'#fadcc8',base:'#edc0a4',sombra:'#bf8268',fundo:'#8e5242',rubor:'#dc7260',linha:'#46271f'},R:{larg:[90,99,102,106,110,100,64],ys:[-92,-40,-4,36,82,118,146],queixo:156,olho:23,olhoL:10.5,olhoA:11,iris:'#4a4a52',iris2:'#94949c',nariz:1.7,boca:17,labio:'#a4584c',labio2:'#bf7a6a',cilio:0,sobr:'#e4ded4',sobrL:12},cab:{base:'#cfc8bc',claro:'#f6f1e6',escuro:'#8c857a',brilho:'#ffffff'},estilo:'risca',rugas:1},
 medico:{pele:{claro:'#f9dac6',base:'#ebbda2',sombra:'#ba8068',fundo:'#8a5040',rubor:'#de7862',linha:'#45261e'},R:{larg:[84,92,95,94,86,70,40],ys:[-92,-40,-4,36,84,120,148],queixo:155,olho:23,olhoL:11,olhoA:12.5,iris:'#4a6a4a',iris2:'#92b88a',nariz:1.45,boca:15,labio:'#ac5e50',labio2:'#c98474',cilio:0,sobr:'#8a4a26',sobrL:8.5},cab:{base:'#8f4c26',claro:'#c67c44',escuro:'#4c2412',brilho:'#f0b47c'},estilo:'risca',bigode:'fino',rugas:1},
 coveiro:{pele:{claro:'#e8b98c',base:'#c98f62',sombra:'#935d3c',fundo:'#66392a',rubor:'#b8604a',linha:'#331b12'},R:{larg:[88,97,101,103,100,86,52],ys:[-92,-40,-4,36,82,116,142],queixo:149,olho:24,olhoL:11,olhoA:12.5,iris:'#33231a',iris2:'#6e4c30',nariz:1.6,boca:16,labio:'#9a5044',labio2:'#b8705e',cilio:0,sobr:'#2b1d15',sobrL:11},cab:{base:'#3a2a20',claro:'#6a4e3a',escuro:'#1c120c',brilho:'#a88a6a'},estilo:'tras',barba:'curta',boina:1}}
// três advogados que dizem não: traços próprios, para ninguém confundir com o juiz ou o dentista
H_.nao1={...H_.juiz,cab:{base:'#2a2224',claro:'#564a50',escuro:'#120e10',brilho:'#a89cb0'},R:{...H_.juiz.R,sobr:'#1c1416'},bigode:'fino',estilo:'tras',rugas:0}
H_.nao2={...H_.coveiro,pele:H_.professor.pele,barba:null,boina:0,estilo:'ralo',cab:{base:'#6a4a30',claro:'#9a7450',escuro:'#38261a',brilho:'#d0a880'}}
H_.nao3={...H_.dentista,espelho:0,bigode:'fino',barba:'curta',estilo:'risca',cab:H_.medico.cab,R:{...H_.dentista.R,sobr:'#8a4a26'}}
function linhasH(e,T){const P=K.projetor(e),s=Math.sin(rad(e.yaw)),py=Math.sin(rad(e.pitch))*30,cx=-s*22,alto=T==='ralo'?0:T==='tras'?10:16
  const alt=T==='ralo'?-104:T==='tras'?-84:-80
  const H=[P(-86,38,1.0),P(-84,8,1),P(-72,-34,1),P(-52,T==='ralo'?-92:-66,.98),P(-26,alt,.94),P(0,alt+(T==='tras'?6:-4),.93),P(26,alt,.94),P(52,T==='ralo'?-92:-66,.98),P(72,-34,1),P(84,8,1),P(86,38,1.0)]
  if(s)for(const i of s>0?[10,9,8]:[0,1,2]){const q=H[i],k=Math.abs(s);q[1]-=k*(i%10?10:34);q[0]=cl(q[0],-97,97)+(s>0?1:-1)*3}
  const A=[-206,-188,-166,-142,-117,-90,-63,-38,-14,8,26],S=A.map((a,i)=>{const r=rad(a);return[cx+104*Math.cos(r),-52+(96+alto)*Math.sin(r)+py]});return{H,S,P,s,cx,py}}
export function homem(x,nome,e0={},op={}){const M=H_[nome],C=op.pele||M.pele,G=M.cab,e={...E0,...e0},T=M.estilo,L=linhasH(e,T),{H,S,P,s,cx,py}=L,Lz=op.luz??-1,Rr={...K.ROSTO,...M.R},via=[...H,...S.slice().reverse()]
  // nuca e pescoço de homem, atrás do rosto
  forma(x,[[cx-98,-60],[cx-96,20],[cx-78,72],[cx,88],[cx+78,72],[cx+96,20],[cx+98,-60],[cx,-120]],{cor:G.escuro,lw:3.4})
  for(const l of[-1,1])K.orelha(x,e,C,l)
  K.rosto(x,e,C,Rr,{luz:Lz,rubor:op.rubor??.42,...op})
  const nz=P(0,50,1.05+.2*Rr.nariz)
  if(M.rugas){for(const y of[-64,-78])pincelada(x,[P(-30,y+3,1),P(0,y-2,1),P(30,y+3,1)],rgba(C.fundo,.4),2.8,.05,.05);for(const l of[-1,1]){pincelada(x,[P(l*(Rr.olho+16),6,.98),P(l*(Rr.olho+24),10,.97)],rgba(C.linha,.35),2,.4,.1);pincelada(x,[P(l*14,62,1.02),P(l*25,76,1),P(l*27,94,.98)],rgba(C.linha,.42),2.6,.1,.1)}}
  // barba
  const cr=K.contornoRosto(e,Rr)
  if(M.barba){const cheia=M.barba==='curta',n=cr.length,q=cheia?[3,4,5,6,7,8,9,10,11]:[5,6,7,8,9],out=q.map(i=>[cr[i][0]*(cheia?1.02:1),cr[i][1]+(i===7?(cheia?6:20):i===6||i===8?(cheia?5:12):0)]),inn=cheia?[P(-50,70,1),P(-32,98,1.02),P(-16,108,1.05),P(0,110,1.06),P(16,108,1.05),P(32,98,1.02),P(50,70,1)]:[P(-17,100,1.03),P(-9,107,1.06),P(0,109,1.07),P(9,107,1.06),P(17,100,1.03)]
    if(cheia)mancha(x,...P(0,112,.9),84,40,G.base,.5)
    forma(x,[...out,...inn.map(p=>p)],{cor:linear(x,Lz*70,80,-Lz*70,150,G.claro,G.base,G.escuro),linha:rgba(INK,.85),lw:3,dentro:x=>{const r=rnd(9);for(let i=0;i<46;i++){const a=-46+r()*92,y=104+r()*44,p=P(cheia?a:a*.5,y,1);pincelada(x,[p,[p[0]+(r()-.5)*5,p[1]+12+r()*8]],rgba(r()>.5?G.claro:G.escuro,.5),2.4,.4,.1)}}})}
  if(M.bigode){const mo=M.bigode==='morsa',w=mo?27:19,y0=mo?68:71;for(const l of[-1,1]){const A=[P(0,y0,1.12),P(l*w*.5,y0+1,1.07),P(l*w,y0+(mo?14:9),1.02),P(l*(w+(mo?5:4)),y0+(mo?31:12),1),P(l*w*.62,y0+(mo?28:14),1.06),P(0,y0+(mo?17:10),1.12)];forma(x,A,{cor:linear(x,A[0][0],A[0][1],A[3][0],A[3][1],l*Lz>0?G.claro:G.base,G.escuro),linha:rgba(INK,.85),lw:2.8,dentro:x=>{const r=rnd(4+l);for(let i=0;i<16;i++){const u=r();const a=[lerp(A[0][0],A[2][0],u),lerp(A[0][1],A[2][1],u)-2];pincelada(x,[a,[a[0]+l*6,a[1]+(mo?26:12)]],rgba(i%2?G.claro:G.escuro,.55),2.4,.3,.1)}}})}}
  // cabelo
  x.save();x.beginPath();curva(x,cr,true);x.clip();x.beginPath();curva(x,H.map(p=>[p[0],p[1]+7]),false);x.strokeStyle=rgba('#5a2a1c',.3);x.lineWidth=13;x.stroke();x.restore()
  const pinta=x=>{const r=rnd(6);if(T==='risca'){const px=-.34,a0=LIN(H,.5+px*.8);for(let i=0;i<60;i++){const u=i/59,b=LIN(S,u),dir=u<.3?0:1,h=u<.3?LIN(H,u*.9):[a0[0]+(u-.3)*16,a0[1]-8-(u-.3)*30],m=[lerp(h[0],b[0],.5)+(dir?14:-6),lerp(h[1],b[1],.5)-(dir?26:0)];pincelada(x,[h,m,b],rgba(r()>.5?G.claro:G.escuro,.35+.4*r()),3+r()*2.6,.2,.15)}traco(x,[a0,[a0[0]-3,a0[1]-22],[LIN(S,.36)[0],LIN(S,.36)[1]]],rgba(G.escuro,.9),3.4)}
    else for(let i=0;i<64;i++){const u=(i+.5)/64,h=LIN(H,u),z=LIN(S,cl(u*.92+.04)),f=.7+r()*.3;pincelada(x,[h,[lerp(h[0],z[0],.4)-s*4,lerp(h[1],z[1],.4)-6*Math.sin(u*3.14)],[lerp(h[0],z[0],f),lerp(h[1],z[1],f)]],rgba(r()>.5?G.claro:G.escuro,.35+.4*r()),2.8+r()*2.4,.2,.1)}
    x.save();x.filter='blur(6px)';const b=[];for(let i=0;i<12;i++){const u=.2+i/11*.34,h=LIN(H,u),z=LIN(S,u);b.push([lerp(h[0],z[0],.55),lerp(h[1],z[1],.55)])}pincelada(x,Lz<0?b:b.map(p=>[-p[0],p[1]]),rgba(G.brilho,T==='tras'?.85:.6),T==='tras'?17:13,.02,.02);x.restore()}
  if(T==='ralo'){ // laterais cheias, topo calvo com fios
    const top=[H[2],...S.slice(2,9),H[8],...H.slice(3,8).reverse()];forma(x,top,{cor:linear(x,Lz*95,-140,-Lz*90,-20,C.claro,[.5,C.base],[1,C.sombra]),linha:C.linha,lw:3.4,dentro:x=>{mancha(x,Lz*30,-118,30,14,'#ffffff',.55,-.2);for(let i=0;i<9;i++)pincelada(x,[[-84-s*6+i*3,-86-i*6],[-24-s*14,-134-i*2],[56-s*10,-122-i*2.4+i*2]],rgba(i%2?G.base:G.claro,.75),3,.5,.05)}})
    const g=H.slice(3,8);mancha(x,g[2][0],g[2][1]+4,70,22,C.base,1)
    for(const[a,b]of[[[0,1,2,3],[0,1,2,3]],[[10,9,8,7],[10,9,8,7]]]){const Q=[...a.map(i=>H[i]),...b.slice().reverse().map(i=>i===3||i===7?[lerp(H[i][0],S[i][0],.35),lerp(H[i][1],S[i][1],.35)]:S[i])];if(Math.abs(H[a[1]][0]-S[a[1]][0])<4)continue;forma(x,Q,{cor:linear(x,Q[0][0]-20,0,Q[0][0]+20,0,G.claro,G.base,G.escuro),lw:3.4,dentro:x=>{const r=rnd(3);for(let i=0;i<22;i++){const u=i/21,h=[lerp(H[a[0]][0],H[a[3]][0],u),lerp(H[a[0]][1],H[a[3]][1],u)];pincelada(x,[h,[h[0]+(Q[0][0]<0?-10:10),h[1]-10],[h[0]+(Q[0][0]<0?-24:24),h[1]+4]],rgba(r()>.5?G.claro:G.escuro,.6),3.4,.2,.1)}}})}
  }else forma(x,via,{cor:linear(x,Lz*100,-150,-Lz*110,20,G.claro,[.42,G.base],[1,G.escuro]),lw:3.8,dentro:pinta})
  if(M.suica)for(const l of[-1,1]){const a=P(l*88,30,1.02);if(a[0]*l>62)forma(x,[[a[0]-l*10,0],[a[0]+l*7,6],[a[0]+l*9,50],[a[0]-l*2,82],[a[0]-l*18,60]],{cor:l<0?G.claro:G.base,lw:3})}
  if(M.espelho&&op.espelho!==false){const y=-88+py;pincelada(x,[P(-88,y+10,1.05),P(-40,y-10,1.06),P(0,y-14,1.08),P(40,y-10,1.06),P(88,y+10,1.05)],INK,20,.9,.9);pincelada(x,[P(-88,y+10,1.05),P(-40,y-10,1.06),P(0,y-14,1.08),P(40,y-10,1.06),P(88,y+10,1.05)],'#4a3a34',14,.9,.9);const c=P(op.espAlto?18:8,y-26,1.14);x.save();x.translate(...c);x.scale(1-.3*Math.abs(s),1);elipse(x,0,0,34,34);x.fillStyle=radial(x,-8,-10,2,38,'#ffffff','#cfe0ea',[.8,'#8aa0ae'],[1,'#5c707c']);x.fill();x.strokeStyle=INK;x.lineWidth=4;x.stroke();elipse(x,0,0,6,6);x.fillStyle='#20282c';x.fill();x.restore()}
  if(M.boina){const y=py;forma(x,[[cx-116,-64+y],[cx-122,-108+y],[cx-70,-172+y],[cx+20,-184+y],[cx+104,-146+y],[cx+124,-88+y],[cx+106,-58+y],[cx,-86+y]],{cor:linear(x,-110,-170,110,-60,'#6e6456','#4a4238','#29241e'),lw:4,dentro:x=>{for(const q of[-60,0,60])pincelada(x,[[q,-180+y],[q*1.2,-120+y],[q*1.1,-70+y]],'rgba(20,16,12,.4)',5,.2,.2)}});forma(x,[[-92+s*60,-70+y],[s*66,-92+y],[92+s*50,-70+y],[78+s*62,-50+y],[s*76,-56+y],[-78+s*60,-50+y]],{cor:'#38312a',lw:4})}
  return{P,nz}}
export function pescocoH(x,e,C){const s=Math.sin(rad(e.yaw||0));forma(x,[[-58+s*8,86,1],[-60,170],[-74,232,1],[74,232,1],[60,170],[58+s*8,86,1]],{cor:linear(x,-60,0,64,0,C.base,C.base,C.sombra),linha:C.linha,lw:3.6,dentro:x=>{mancha(x,6+s*30,160,96,44,C.fundo,.85)}})}
// paletó, colete e gravata; ou jaleco; ou toga
export const TERNO={
 professor:{t:['#8b7f6a','#665a48','#352d24'],c:['#a08c5e','#5c4c30'],g:'#7a2f2a',gr:'gravata',xadrez:1,w:.94},
 advogado:{t:['#4a5a78','#2f3c56','#161d2c'],c:['#3a4864','#1c2436'],g:'#a8352e',gr:'gravata',risca:1,w:1.04},
 juiz:{t:['#2e2a30','#1b181d','#0c0a0e'],toga:1,w:1.16},
 dentista:{t:['#ffffff','#e6e8e4','#9aa5a8'],jaleco:1,w:1.06},
 coveiro:{t:['#5e6a5a','#414a3e','#20261f'],c:['#8a7a62','#544632'],g:'#5a3326',gr:'lenco',w:1.1},
 medico:{t:['#4a4238','#332d26','#191511'],c:['#5a5044','#2e271f'],g:'#26384a',gr:'gravata',w:1}}
export const roupaH=n=>{const T=TERNO[n].t;return{blusa:T[1],blusaL:T[0],blusaS:T[2],gola:TERNO[n].jaleco?'#f4f6f2':TERNO[n].toga?'#26222a':'#f1ebe0'}}
export function terno(x,n,o={}){const M=TERNO[n],T=M.t,w=M.w*1.0,d=Math.sin(rad(o.yaw||0))*30
  forma(x,[[-66,204],[-134*w,228],[-196*w,270],[-214*w,350],[-196*w,560],[-206*w,1000,1],[206*w,1000,1],[196*w,560],[214*w,350],[196*w,270],[134*w,228],[66,204]],{cor:linear(x,-210,220,220,640,T[0],[.38,T[1]],[1,T[2]]),lw:4.4,dentro:x=>{
    if(M.risca)for(let i=-12;i<13;i++)traco(x,[[i*19,200],[i*19.5,600],[i*20,1000]],'rgba(214,224,240,.2)',2)
    if(M.xadrez){for(let i=-12;i<13;i++)traco(x,[[i*19,200],[i*20,1000]],'rgba(24,16,8,.2)',2.4);for(let i=0;i<38;i++)traco(x,[[-240,210+i*21],[240,214+i*21]],'rgba(24,16,8,.16)',2.4)}
    if(M.toga)for(let i=-6;i<=6;i++)pincelada(x,[[i*24,260],[i*30,560],[i*36,1000]],i%2?'rgba(120,112,130,.28)':'rgba(0,0,0,.5)',11,.1,.7)
    for(const l of[-1,1])pincelada(x,[[l*150*w,300],[l*138*w,420],[l*152*w,560]],rgba(T[2],.75),6,.05,.05);mancha(x,168,520,100,330,'#0c0a0c',M.jaleco?.18:.42);mancha(x,0,232,130,46,'#0c0a0c',.35)}})
  if(M.jaleco){forma(x,[[-64,186],[-70+d*.4,214],[-40+d*.6,232],[40+d*.6,232],[70+d*.4,214],[64,186],[0,204]],{cor:linear(x,-60,0,60,0,'#ffffff','#cdd4d2'),lw:3.6});pincelada(x,[[58+d*.6,226],[86+d*.7,300],[88+d*.6,560],[92,1000]],INK,4,.8,.8);for(const y of[270,350,430,510,590]){elipse(x,66+d*.7,y,7.5,7.5);x.fillStyle='#fdfcf6';x.fill();x.strokeStyle=INK;x.lineWidth=2.6;x.stroke()}
    forma(x,[[-128,380,1],[-52+d*.4,384,1],[-56+d*.4,470],[-90,482],[-126,468]],{cor:'#eef0ec',lw:3});pincelada(x,[[-104,352],[-102,402]],'#3a3430',6,.9,.9);pincelada(x,[[-84,360],[-83,402]],'#9a9fa4',6,.9,.9);return}
  if(M.toga){forma(x,[[-54,180],[-62+d*.4,214],[-22+d*.6,238],[d*.6,262,1],[22+d*.6,238],[62+d*.4,214],[54,180]],{cor:linear(x,-50,0,50,0,'#ffffff','#cfc8c0'),lw:3.4});for(const l of[-1,1])forma(x,[[l*4+d*.6,244,1],[l*30+d*.6,252,1],[l*36+d*.6,340,1],[l*8+d*.6,344,1]],{cor:l<0?'#ffffff':'#ddd6cc',lw:3.2});for(const l of[-1,1])forma(x,[[l*64,206,1],[l*104,226],[l*84,420],[l*74,1000,1],[l*40+d*.3,1000,1],[l*46+d*.5,420],[l*54+d*.5,300]],{cor:l<0?'#3c3640':'#141116',lw:3.6});return}
  forma(x,[[-52+d*.6,190],[-62+d*.8,330],[-46+d*.8,560],[-54,1000,1],[54,1000,1],[48+d*.8,560],[64+d*.8,330],[52+d*.6,190]],{cor:linear(x,-60,0,66,0,M.c[0],M.c[1]),lw:3.8,dentro:x=>mancha(x,24,300,60,120,'#0c0806',.35)})
  forma(x,[[-56+d*.4,168],[-62+d*.5,206],[-26+d*.8,226],[d*.9,330,1],[26+d*.8,226],[62+d*.5,206],[56+d*.4,168]],{cor:linear(x,-40,0,40,0,'#ffffff','#cdc6be'),lw:3.4})
  if(M.gr==='gravata'){forma(x,[[d*.8-14,216],[d*.8+14,216],[d*.8+10,240],[d*.8-10,240]],{cor:M.g,lw:3});forma(x,[[d*.8-9,240,1],[d*.8+9,240,1],[d*.9+17,350],[d*.9,376,1],[d*.9-17,350]],{cor:linear(x,-16,0,18,0,mix(M.g,'#ffffff',.18),M.g,mix(M.g,'#000000',.35)),lw:3})}
  else{forma(x,[[-58,190],[-20+d,226],[24+d,226],[58,190],[62,222],[20+d,262],[-20+d,262],[-62,222]],{cor:linear(x,-50,0,50,0,mix(M.g,'#ffffff',.2),M.g),lw:3.4});forma(x,[[d-10,252],[d+12,252],[d+20,320],[d-14,326]],{cor:M.g,lw:3.2})}
  for(const y of[400,456,512,568]){elipse(x,d*.7,y,6,6);x.fillStyle='#d9c08a';x.fill();x.strokeStyle=INK;x.lineWidth=2.4;x.stroke()}
  for(const l of[-1,1])forma(x,[[l*50+d*.4,186,1],[l*98+d*.4,212],[l*122,296],[l*90,322,1],[l*110,352,1],[l*50+d*.6,540,1],[l*62+d*.7,330]],{cor:l<0?linear(x,-120,200,-50,480,mix(T[0],'#ffffff',.08),T[1]):linear(x,50,200,120,480,T[1],T[2]),lw:4})
  forma(x,[[-132,384,1],[-84,376,1],[-84,392,1],[-132,400,1]],{cor:T[1],lw:3});if(n==='advogado')forma(x,[[-126,386,1],[-116,356],[-106,382],[-98,352],[-88,378,1]],{cor:'#f6f1e6',lw:2.8})}
// ---------- Mollie: rosto redondo, cabelo preto ondulado repartido, sobrancelha cheia ----------
export const PM={claro:'#f3cba4',base:'#dda67c',sombra:'#ab7050',fundo:'#7a4431',rubor:'#cf5c50',linha:'#3a1e15'},PMD={claro:'#efdcc0',base:'#dabd9a',sombra:'#a88a6c',fundo:'#745746',rubor:'#c46c58',linha:'#382419'}
export const CM={base:'#2a1c1a',claro:'#5e4138',escuro:'#110a0a',brilho:'#b48a78'},RM={larg:[88,99,104,106,98,76,40],ys:[-92,-40,-4,36,80,112,132],queixo:138,olho:24.5,olhoL:14,olhoA:19,iris:'#2f2014',iris2:'#80552c',nariz:.95,boca:14.6,labio:'#b8403e',labio2:'#d97a68',sobr:'#1c100d',sobrL:8.2}
export const ROUPA_M={...B.ROUPA,blusa:'#b46a52',blusaL:'#e0a486',blusaS:'#6e3428',gola:'#f1e4c8',lenco:'#3f5a3a'}
const onda=(a,b,n,amp,lado)=>{const o=[];for(let i=0;i<=n;i++){const u=i/n;o.push([lerp(a[0],b[0],u)+lado*amp*Math.sin(u*Math.PI*n*.5+.4),lerp(a[1],b[1],u)])}return o}
export function mollie(x,e0,op={}){const e={...E0,...e0},dz=op.doente||0,C=op.pele||(dz?PMD:PM),P=K.projetor(e),s=Math.sin(rad(e.yaw)),py=Math.sin(rad(e.pitch))*30,cx=-s*24,G=CM,fi=e.fio||0
  // massa de trás até o ombro, com ondas
  const Lf=[[cx-60,-168+py],[cx-118,-110+py],[cx-132,-30],[cx-118,30],[cx-140+fi*.5,86],[cx-122+fi,142],[cx-70+fi,166]],Rt=Lf.map(p=>[2*cx-p[0]+(p[1]>60?fi:0)*1.2,p[1]]).reverse()
  forma(x,[...Lf,[cx+fi*.6,150],...Rt],{cor:linear(x,-120,-100,130,120,G.base,G.escuro),lw:4,dentro:x=>{const r=rnd(8);for(let i=0;i<40;i++){const u=i/39,X=cx+lerp(-120,120,u);pincelada(x,[[X*.8,-90],[X+8*Math.sin(u*20),0],[X*1.06-8*Math.sin(u*20),80],[X+fi,150]],rgba(r()>.55?G.claro:G.escuro,.4),4,.1,.1)}}})
  if(op.pescoco)op.pescoco(x)
  const r=K.rosto(x,e,C,{...K.ROSTO,...RM,...(op.R||{})},{luz:op.luz??-1,rubor:dz?.15:.5,olheira:dz?.95:0,magro:dz*.45,molhado:dz,...(dz?{labio:'#94605a',labio2:'#b08078'}:{}),...op})
  if(op.inchado){const c=P(44*op.inchado,92,1);mancha(x,c[0],c[1],30,34,'#d2563e',.5);mancha(x,c[0]-6,c[1]-10,16,14,C.claro,.7)}
  // frente: risca de lado e duas ondas largas
  const a0=P(-22,-96,.92),S0=[cx-34,-178+py];x.save();x.beginPath();curva(x,K.contornoRosto(e,{...K.ROSTO,...RM}),true);x.clip();mancha(x,...P(0,-78,.95),110,34,'#5a2418',.4);x.restore()
  const Dd=[a0,P(6,-74,.98),P(36,-62,1),P(62,-34,1.02),P(78,6,1.04),P(84,40,1.03)],De=[a0,P(-40,-72,.98),P(-60,-44,1.01),P(-76,-8,1.03),P(-84,36,1.03)]
  const lado=(H,l)=>{const ex=H.at(-1),X=l*Math.max(Math.abs(ex[0])+16,84);const F=[...H,[ex[0]+l*4,ex[1]+34],[X+l*8+fi,ex[1]+72],[X+l*30+fi*.6,ex[1]+44],[cx+l*132,30],[cx+l*124,-36],[cx+l*122,-100+py],[cx+l*70,-168+py],S0];forma(x,F,{cor:linear(x,-110,-160,120,40,G.claro,[.4,G.base],[1,G.escuro]),lw:4,dentro:x=>{const r=rnd(12+l);for(let i=0;i<34;i++){const u=i/33,k=.1+u*.9,p=LIN([S0,[cx+l*84,-150+py],[cx+l*122,-70],[cx+l*128,20],[X+l*24+fi,ex[1]+56]],k),q=LIN(H,k);const m=j=>[lerp(q[0],p[0],j),lerp(q[1],p[1],j)];const A=m(.15+.7*r());pincelada(x,[[lerp(S0[0],A[0],.12),lerp(S0[1],A[1],.12)],[lerp(S0[0],A[0],.55)+l*8,lerp(S0[1],A[1],.5)-6],A,[A[0]+l*5,A[1]+26],[A[0]-l*2,A[1]+48]],rgba(r()>.5?G.claro:G.escuro,.45),4,.1,.1)}
      x.save();x.filter='blur(7px)';pincelada(x,[[cx+l*50,-140+py],[cx+l*92,-96+py],[cx+l*106,-40]],rgba(G.brilho,l<0?.75:.35),18,.05,.05);pincelada(x,[[cx+l*104,8],[cx+l*110,34]],rgba(G.brilho,.4),16,.05,.05);x.restore()}})}
  if(s>=0){lado(Dd,1);lado(De,-1)}else{lado(De,-1);lado(Dd,1)}
  // presilha: a marca dela
  {const q=[cx-86,-96+py];x.save();x.translate(...q);x.rotate(-.9);for(let i=0;i<5;i++){x.rotate(1.2566);x.beginPath();x.ellipse(0,-13,8.5,12,0,0,7);x.fillStyle='#e8b04a';x.fill();x.strokeStyle=INK;x.lineWidth=2.6;x.stroke()}elipse(x,0,0,7,7);x.fillStyle='#7a2f22';x.fill();x.stroke();x.restore()}
  // pano amarrado no queixo, de quem está com dor de dente
  if(op.pano){const fx=[P(-88,-30,1.12),P(-84,40,1.1),P(-62,104,1.08),[P(0,146,.9)[0],Math.max(150,P(0,150,.9)[1])],P(62,104,1.08),P(84,40,1.1),P(88,-30,1.12)];x.beginPath();curva(x,fx,false);x.strokeStyle=INK;x.lineWidth=36;x.stroke();x.strokeStyle='#e9e4d8';x.lineWidth=29;x.stroke();x.strokeStyle='rgba(120,112,120,.35)';x.lineWidth=5;x.stroke()}
  return r}
// ---------- Grace em 1925-28: colete de couro e aço por cima do vestido ----------
export const PG={claro:'#f3ddc4',base:'#e2bfa0',sombra:'#b58970',fundo:'#855648',rubor:'#c97a6a',linha:'#42261d'},VG={...B.ROUPA,blusa:'#4f6a6c',blusaL:'#8fadac',blusaS:'#26383c',gola:'#ece3d2',lenco:'#7a2f35'},CG={base:'#47291c',claro:'#805038',escuro:'#22110c',brilho:'#c08a60'}
export const OPG={pele:PG,cab:CG,pinta:1,olheira:.55,magro:.6,solto:1,rubor:.2,labio:'#b0665c',labio2:'#c98c80'}
export function colete(x,o={}){const d=Math.sin(rad(o.yaw||0))*26,k=o.k??1,couro=['#c08a5a','#8f5c38','#4c2c1a'],aco=['#f4f6f6','#a9b2b6','#545e64']
  const barra=(P,w)=>{pincelada(x,P,INK,w+7,.95,.95);pincelada(x,P,aco[1],w,.95,.95);pincelada(x,P.map(p=>[p[0]-w*.22,p[1]]),aco[0],w*.3,.6,.6)}
  // hastes que sobem aos ombros e apoio de pescoço
  for(const l of[-1,1]){barra([[l*92+d*.4,470],[l*104+d*.4,360],[l*108+d*.2,268],[l*78,222]],10)}
  forma(x,[[-122+d*.5,436],[-60+d,424],[60+d,424],[122+d*.5,436],[130+d*.4,540],[142,640],[150,700],[0,716],[-150,700],[-142,640],[-130+d*.4,540]],{cor:linear(x,-140,430,150,700,couro[0],[.45,couro[1]],[1,couro[2]]),lw:4.4,dentro:x=>{mancha(x,-70+d,500,40,70,'#ffdcae',.35);mancha(x,120,580,60,160,'#1c0d06',.45);for(const y of[446,694])traco(x,[[-150,y+4],[d,y-4],[150,y+4]],'rgba(255,220,170,.4)',2.4)}})
  for(const l of[-1,1]){barra([[l*52+d*.8,430],[l*56+d*.6,560],[l*64,704]],11);barra([[l*108+d*.4,438],[l*114+d*.3,560],[l*126,696]],10)}
  // tiras com fivela
  for(const y of[478,556,634]){const w=132+(y-478)*.08;forma(x,[[-w,y-11],[d,y-15],[w,y-11],[w,y+11],[d,y+9],[-w,y+11]],{cor:linear(x,-w,0,w,0,'#6e4227','#4a2a18','#2a160c'),lw:3.4});x.save();x.translate(d*.9,y-3);forma(x,[[-15,-15,1],[15,-15,1],[15,15,1],[-15,15,1]],{cor:'#d8b25a',lw:3.2});forma(x,[[-8,-8,1],[8,-8,1],[8,8,1],[-8,8,1]],{cor:'#4a2a18',lw:2.4});traco(x,[[-15,0],[8,0]],'#f4dc96',4);x.restore()}}
export function graceDepois(x,e,op={}){return K.grace(x,e,{luz:-1,...OPG,...op})}
// colete visto de costas: placa de couro, duas hastes na coluna e correias
export function coleteCostas(x){const barra=(P,w)=>{pincelada(x,P,INK,w+7,.95,.95);pincelada(x,P,'#a9b2b6',w,.95,.95);pincelada(x,P.map(p=>[p[0]-w*.22,p[1]]),'#f4f6f6',w*.3,.6,.6)}
  forma(x,[[-140,430],[-60,404],[60,404],[140,430],[150,560],[172,720],[0,740],[-172,720],[-150,560]],{cor:linear(x,-150,420,160,720,'#c08a5a',[.45,'#8f5c38'],[1,'#4c2c1a']),lw:4.6});for(const l of[-1,1]){barra([[l*30,724],[l*28,560],[l*30,380],[l*70,268],[l*104,232]],13);barra([[l*112,432],[l*116,560],[l*134,722]],10)}
  for(const y of[470,560,650]){const w=146+(y-470)*.1;forma(x,[[-w,y-12],[0,y-16],[w,y-12],[w,y+12],[0,y+9],[-w,y+12]],{cor:linear(x,-w,0,w,0,'#6e4227','#4a2a18','#2a160c'),lw:3.6})}for(let i=0;i<8;i++){traco(x,[[-14,430+i*36],[14,448+i*36]],'#ead6ae',4);traco(x,[[14,430+i*36],[-14,448+i*36]],'#ead6ae',4)}}

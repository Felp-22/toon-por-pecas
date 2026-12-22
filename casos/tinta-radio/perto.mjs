// Boca de perfil e pincel, desenhados para o plano bem de perto. O rosto olha para -x; origem = encontro dos lábios.
import {INK,lerp,cl,rnd,mix,rgba,linear,radial,forma,traco,pincelada,mancha,elipse,curva,suave} from './base.mjs'
import {PELE,CAB} from './cabeca.mjs'
// pincel ao longo de x: a ponta fica em 0, o cabo sai para -x. f=0 aberto, f=1 fino. Meia largura da virola = 24
export function pincelPerto(x,f=0,o={}){const L=116,cb=o.cabo||620,V=-L // começo do pelo
  forma(x,[[V-108,-19,1],[V-150,-20],[V-cb*.6,-11],[V-cb,0],[V-cb*.6,11],[V-150,20],[V-108,19,1]],{cor:linear(x,0,-20,0,20,'#d58a4a','#a4572a','#5e2b16'),lw:7})
  pincelada(x,[[V-130,-9],[V-300,-6],[V-cb*.8,-2]],'rgba(255,226,180,.6)',5,.2,.1)
  forma(x,[[V-114,-22,1],[V+6,-25,1],[V+6,25,1],[V-114,22,1]],{cor:linear(x,0,-25,0,25,'#fffaf0','#c4bcae',[.75,'#77726c'],[1,'#a39d94']),lw:7});for(const a of[-18,-34,-88])traco(x,[[V+a,-23],[V+a+3,0],[V+a,23]],'#6e6a66',4)
  const r=rnd(14),N=44,H=[];for(let i=0;i<N;i++){const k=(i+.5)/N*2-1,j=r(),q=r();const e0=[V+L*(.72+.34*j),k*66+(q-.5)*20],m0=[V+L*.42,k*30],e1=[V+L*(1.0-.12*Math.abs(k)*j),k*3.4],m1=[V+L*.48,k*(22-6*j)];H.push({k,j,q,P:[[V,k*21],[lerp(m0[0],m1[0],f),lerp(m0[1],m1[1],f)],[lerp(e0[0],e1[0],f),lerp(e0[1],e1[1],f)]]})}
  H.sort((a,b)=>a.q-b.q);for(const h of H)pincelada(x,h.P,'#1c0b06',13,.95,.2);for(const h of H)pincelada(x,h.P,h.q>.66?'#8a4a2c':h.q>.33?'#5e2e1a':'#3c1a0e',7.5,.95,.15)
  if(o.tinta){if(f<.5){for(const h of H){if(h.j<.12)continue;const a=lerp(.3,.5,h.q),p=[lerp(h.P[1][0],h.P[2][0],a-.3),lerp(h.P[1][1],h.P[2][1],a-.3)];pincelada(x,[p,[lerp(p[0],h.P[2][0],.6),lerp(p[1],h.P[2][1],.55)],h.P[2]],'#3f6b22',14,.6,.35);}for(const h of H){if(h.j<.12)continue;const a=lerp(.3,.5,h.q),p=[lerp(h.P[1][0],h.P[2][0],a-.3),lerp(h.P[1][1],h.P[2][1],a-.3)];pincelada(x,[p,[lerp(p[0],h.P[2][0],.6),lerp(p[1],h.P[2][1],.55)],h.P[2]],h.q>.5?'#c9ff9a':'#a4ec70',9.5,.6,.35)}
      }
    else{forma(x,[[V+L*.42,-20],[V+L*.7,-13],[V+L*.92,-4],[2,0,1],[V+L*.92,4],[V+L*.7,13],[V+L*.42,20],[V+L*.5,8],[V+L*.38,0],[V+L*.5,-9]],{cor:linear(x,0,-20,0,20,'#dcffb0','#a4ec70','#5fae38'),linha:'#3f6b22',lw:4.5});pincelada(x,[[V+L*.52,-9],[V+L*.7,-6],[V+L*.88,-2]],'rgba(255,255,255,.95)',5,.2,.1)}}}
export function perfilPerto(x,s={},parte='tudo'){const C=PELE,ab=s.abre||0,b=s.bico||0,sg=s.suga||0,g=s.verde||0,so=s.sorri||0
  const pr=-b*20,dn=ab*74,fr=b*(s.vao??20) // lábio avança; queixo desce; fr = vão do pincel com a boca fechada nele
  const canto=[lerp(lerp(96,84,ab),52,b)-so*-10,lerp(4,16,ab)-so*12]
  const LS=[[30,-104],[8,-80],[-20+pr,-52],[-26+pr*1.2,-26-fr*.7],[-10+pr,-4-fr]] // lábio de cima, da base ao encontro
  const LI=[[-6+pr,6+dn+fr],[-20+pr*1.2,30+dn+fr*.7],[-12+pr*.9,58+dn],[20,82+dn]]
  const F=[[330,-900],[190,-800],[112,-680],[84,-560],[76,-500],[108,-428],[74,-350],[18,-262],[-44,-204],[-62,-178],[-46,-154],[-4,-146],[30,-138],[32,-122],...LS.slice(0),[...canto],...LI,[42,108+dn*1.02],[30,140+dn*1.04],[24,186+dn*1.05],[62,246+dn*1.05],[150,282+dn*.95],[270,284+dn*.7],[420,236+dn*.3],[560,140],[640,-60],[620,-500],[500,-860]]
  x.save();if(s.pende){x.translate(500,300);x.rotate(s.pende);x.translate(-500,-300)}
  if(parte==='fundo'){ // o que fica atrás do pincel: a boca por dentro
    x.beginPath();curva(x,[[-6+pr,-14-fr],[40,-40],[130,0],[60,60+dn],[-2+pr,14+dn+fr]],true);x.fillStyle='#3a0f0f';x.fill();if(ab>.05){forma(x,[[10,-26],[44,-30],[60,-6],[16,-2]],{cor:'#fbf3e4',lw:0});mancha(x,60,46+dn*.7,60,24,'#c8605a',.9)}x.restore();return}
  const labios=(cor1,cor2,cor3)=>{
    forma(x,[...LS.slice(1),canto,[lerp(canto[0],30,.4),lerp(-46,-52,b)]],{cor:linear(x,0,-90,0,0,cor1,cor2),lw:0});forma(x,[LI[0],LI[1],LI[2],[30,72+dn],[lerp(canto[0],30,.35),lerp(48,56,b)+dn*.8],canto],{cor:linear(x,0,4+dn,0,82+dn,cor2,cor3),lw:0})}
  if(parte==='labio'){labios('#6fe03c','#62dc34','#c4ff78');x.restore();return}
  // pescoço e ombro
  forma(x,[[250,230,1],[300,420],[300,620],[210,800,1],[1100,900,1],[900,500],[760,100,1]],{cor:linear(x,280,0,700,0,C.sombra,C.base,C.sombra),linha:C.linha,lw:9,dentro:x=>{mancha(x,360,320+dn*.5,330,150,C.fundo,.85);pincelada(x,[[620,180],[520,420],[400,690]],rgba(C.fundo,.5),22,.1,.1)}})
  forma(x,[[180,730],[330,650],[560,700],[900,620],[1200,700],[1200,1300,1],[-60,1300,1],[20,940]],{cor:linear(x,0,700,900,1200,'#dfe8ec','#a9bccb','#5c7186'),lw:9})
  forma(x,[[160,760],[250,672],[360,650],[560,700],[840,640],[960,720],[900,900],[600,930],[330,960],[190,1010,1],[120,900]],{cor:linear(x,100,0,900,0,'#f3ead8','#d8cdb8','#a9a39a'),lw:9,dentro:x=>traco(x,[[150,880],[204,966],[340,922],[600,892],[880,866]],'rgba(47,74,107,.75)',8)})
  // rosto
  forma(x,F,{cor:linear(x,-60,-300,560,260,C.claro,[.5,C.base],[1,C.sombra]),linha:C.linha,lw:9,dentro:x=>{mancha(x,250,-90,150,110,C.rubor,.42);mancha(x,480,190,330,170,C.fundo,.45);mancha(x,170,-470,120,84,C.sombra,.5);mancha(x,30,-250,50,110,'#fff4e4',.55);mancha(x,70,190+dn,80,56,C.claro,.7);mancha(x,60,112+dn,70,24,C.sombra,.6)
    if(sg)mancha(x,210,20,74,130,C.fundo,.5*sg);mancha(x,24,-150,60,22,C.sombra,.55);elipse(x,150,-52,8,8);x.fillStyle='#5b2c1f';x.fill()
    // sulco do nariz à boca e furinho do lábio
    pincelada(x,[[74,-160],[104,-110],[112+so*20,-52]],rgba(C.linha,.28+.3*so),7,.1,.1);mancha(x,canto[0]+16,canto[1],22,22,C.fundo,.5)
    if(g){x.globalCompositeOperation='screen';mancha(x,0,20,230,210,'#7cff4e',.34*g);x.globalCompositeOperation='source-over'}}})
  // vão entre os lábios: mostra o pincel atrás
  labios('#a8433f','#c4554d','#e07f70')
  if(g>0){x.save();x.beginPath();x.arc(-14,0,Math.max(.1,g*150),0,7);x.clip();x.globalAlpha=.92;labios('#4fae2c','#62dc34','#c4ff78');x.restore()}
  // rugas do lábio, luz e contorno
  for(const u of[.2,.4,.6,.8]){const a=[lerp(-6,canto[0]-6,u),lerp(-12-fr*.5,canto[1]-8,u)];pincelada(x,[a,[a[0]+2,a[1]-26*(1-u*.5)]],rgba('#5a1c18',.2+.45*b),4,.8,.05);const c=[lerp(-4,canto[0]-6,u),lerp(16+dn+fr*.5,canto[1]+10,u)];pincelada(x,[c,[c[0]+3,c[1]+30*(1-u*.5)]],rgba('#5a1c18',.2+.45*b),4,.8,.05)}
  mancha(x,2+pr*.8,44+dn,24,11,'#ffffff',.8);mancha(x,-4+pr*.8,-46,16,9,'#ffffff',.5)
  pincelada(x,[LS[4],[lerp(LS[4][0],canto[0],.5),lerp(LS[4][1],canto[1],.5)-ab*8],canto],'#5a1c18',8,.5,.5);if(ab>.05||b>.05)pincelada(x,[LI[0],[lerp(LI[0][0],canto[0],.5),lerp(LI[0][1],canto[1],.5)+ab*10],canto],'#5a1c18',7,.5,.5)
  pincelada(x,[[canto[0]-4,canto[1]-3],[canto[0]+12,canto[1]-4-so*12]],rgba(C.linha,.8),7,.5,.2)
  traco(x,[...LS.slice(1)],C.linha,8);traco(x,LI,C.linha,8)
  // nariz
  pincelada(x,[[42,-216],[72,-196],[66,-154],[36,-146]],C.linha,8,.2,.3);x.save();x.translate(10,-154);x.rotate(.12);elipse(x,0,0,21,8);x.fillStyle='#4a1a14';x.fill();x.restore()
  // olho baixo, cílios e sobrancelha
  {const lid=s.lid??.4,lk=s.olha||[0,0],Y=-452,top=lerp(-58,30,lid),A=[268,Y+8],Fz=[128,Y-4];if(lid<.93){x.save();x.beginPath();curva(x,[A,[222,Y+top*.8],[166,Y+top],Fz,[130,Y+22],[196,Y+34]],true);x.clip();x.fillStyle='#f6ede0';x.fillRect(100,Y-80,200,160);x.save();x.translate(158-lk[0]*8,Y-4+lk[1]*18);x.scale(.58,1);elipse(x,0,0,46,50);x.fillStyle=radial(x,0,12,4,48,'#c99a4e','#7a5326','#23130b');x.fill();elipse(x,-4,0,20,23);x.fillStyle='#0d0706';x.fill();x.restore();elipse(x,164,Y-20,8,11);x.fillStyle='#fff';x.fill();x.fillStyle=linear(x,0,Y+top,0,Y+top+44,'rgba(60,24,20,.6)','rgba(60,24,20,0)');x.fillRect(100,Y+top-6,200,60);x.restore()}
    pincelada(x,[A,[222,Y+lerp(top*.8,24,lid)],[166,Y+top],[118,Y+lerp(-12,30,lid)]],'#1f0e0a',15,.2,.6);for(const[u,l]of[[150,50],[134,58],[120,52]]){const y=Y+lerp(-24,28,lid);pincelada(x,[[u,y],[u-l*.6,y+lerp(-8,20,lid)],[u-l,y+lerp(-34,20,lid)]],'#1f0e0a',9,.9,.05)}
    pincelada(x,[[252,Y-44],[196,Y+lerp(-96,-40,lid)],[130,Y-40]],rgba(C.linha,.5),7,.1,.1);pincelada(x,[[290,Y-104],[200,Y-160],[94,Y-128]],'#3f2216',23,.08,.3)}
  // cabelo puxado, orelha e mecha solta
  forma(x,[[560,-20],[620,-60],[640,20],[600,110],[540,120],[530,40]],{cor:C.base,linha:C.linha,lw:8,dentro:x=>mancha(x,590,50,36,66,C.sombra,.8)})
  forma(x,[[140,-800],[260,-740],[370,-640],[440,-500],[480,-320],[520,-140],[580,-40],[660,60],[900,120],[1200,-200],[1200,-1200],[300,-1200]],{cor:linear(x,200,-900,900,0,CAB.claro,[.4,CAB.base],[1,CAB.escuro]),lw:9,dentro:x=>{const r=rnd(5);for(let i=0;i<60;i++){const u=i/59,h=[lerp(150,640,u),lerp(-800,50,Math.pow(u,1.1))-Math.sin(u*3.1)*60];pincelada(x,[h,[h[0]+180,h[1]-120+u*60],[h[0]+480,h[1]-150+u*120]],rgba(r()>.55?CAB.claro:CAB.escuro,.3+.4*r()),9+r()*7,.2,.1)}x.filter='blur(16px)';pincelada(x,[[420,-900],[560,-720],[640,-440]],rgba(CAB.brilho,.6),60,.05,.05);x.filter='none'}})
  const fi=s.fio||0;pincelada(x,[[470,-330],[500+fi*.4,-120],[446+fi,90],[486+fi*1.6,260]],CAB.base,17,.6,.05);pincelada(x,[[482,-270],[516+fi*.3,-100],[476+fi*.8,60]],CAB.claro,9,.6,.05);x.restore()}

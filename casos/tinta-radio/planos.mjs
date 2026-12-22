// Planos do vídeo completo. Cada um usa só o próprio tempo local (segundos) e marcas; a voz vai dizer quando cada um entra.
import {tela,W,H,INK,lerp,cl,prog,suave,sai,mola,seg,rnd,rad,deriva,mix,rgba,linear,radial,forma,traco,pincelada,membro,mancha,elipse,curva,iluminar,multiplica,soma,rim,brilho,acabamento} from './base.mjs'
import * as K from './cabeca.mjs';import * as B from './corpo.mjs';import * as O from './outros.mjs';import * as C from './cenarios.mjs'
import {em,camada,poe,pisca,particulas,sombraBase,escurece,VERDE,po,MOCAS,bancada,discos,operaria} from './cena.mjs'
import {gesto,atraso,vel,corpoVivo,ombroPara,maoDorso,dedo,junta,andarilha,veloc,CHAO,PASSO} from './vivo.mjs'
import {perfilPerto,pincelPerto} from './perto.mjs'
import * as L_ from './elenco.mjs'
import * as D from './cenarios2.mjs'
export const CENAS={}
export const luz3=(L,x0,y0,x1,y1,a,b,c)=>iluminar(L,o=>{o.globalCompositeOperation='multiply';o.fillStyle=linear(o,x0,y0,x1,y1,a,b,c);o.fillRect(0,0,W,H)})
export const zoom=(x,cx,cy,z)=>{x.translate(cx,cy);x.scale(z,z);x.translate(-cx,-cy)}
export function sombraDe(x,L,dx,dy,b,cor,a){const s=tela();s.filter=`blur(${b}px)`;s.drawImage(L.canvas,dx,dy);s.filter='none';s.globalCompositeOperation='source-in';s.fillStyle=cor;s.fillRect(0,0,W,H);x.save();x.setTransform(1,0,0,1,0,0);x.globalAlpha=a;x.drawImage(s.canvas,0,0);x.restore()}
// tampo visto um pouco de cima, com frente
export function mesa(x,y0,y1,o={}){const c=o.cor||['#a06c40','#c8915c','#6f4527','#2c1810'];C.madeira(x,-80,y0,1300,y1-y0,c[0],c[1],o.s||4);x.fillStyle=linear(x,0,y0,0,y0+40,'rgba(20,8,4,.4)','rgba(20,8,4,0)');x.fillRect(-80,y0,1300,40)
  C.madeira(x,-80,y1,1300,40,c[1],c[2],(o.s||4)+1);x.fillStyle='rgba(255,236,190,.3)';x.fillRect(-80,y1,1300,5);C.madeira(x,-80,y1+40,1300,900,c[2],c[3],(o.s||4)+5);x.fillStyle=linear(x,0,y1+40,0,y1+90,'rgba(10,4,2,.6)','rgba(10,4,2,0)');x.fillRect(-80,y1+40,1300,50)
  x.strokeStyle=INK;x.lineWidth=4.5;x.beginPath();x.moveTo(-80,y0);x.lineTo(1220,y0);x.stroke();x.strokeRect(-90,y1,1320,40)}
// ---------------------------------------------------------------- Grace na bancada: o antebraço inteiro pousa na mesa, a outra mão segura o mostrador
CENAS.bancada=[2.6,(x,t)=>{const z=lerp(1,1.07,suave(t/2.6)),olhar=t=>gesto(t,.95,1.3)*(1-gesto(t,2.05,2.35)),k=olhar(t),kc=atraso(olhar,t,.05,.9),kb=gesto(t,1.02,1.45,.04,.05)*(1-gesto(t,2.0,2.3,.04,.05))
  x.save();zoom(x,540,700,1+(z-1)*.5);x.drawImage(C.oficinaDesf(6),-330,-160);x.restore();x.save();x.globalCompositeOperation='screen';x.globalAlpha=.6;x.drawImage(C.feixes(),-330,-160);x.restore()
  const cam=x=>zoom(x,560,760,z),gx=468,gy=486,s=1.44
  const cg=tela();em(cg,985,610,.86,x=>operaria(x,MOCAS[2],t+.4));em(cg,40,640,.84,x=>operaria(x,MOCAS[0],t));x.save();x.filter='blur(7px)';x.drawImage(iluminar(cg,o=>multiplica(o,'#f3d3a6')).canvas,0,0);x.restore()
  // mostrador: o número avança só quando ela olha para ele
  const mx=634,my=1236,R=116,q=t<1?t*.62:t>2.1?.62+(t-2.1)*.62:.62,v4=cl(q/.5),v5=cl((q-.56)/.4);let tp
  const dial=x=>{em(x,mx,my,1,x=>{x.scale(1,.5);mancha(x,8,26,R*1.4,R*1.3,'#1a0a05',.6);C.mostrador(x,R);for(const n of[12,1,2,3])C.pintaNumero(x,n,R,1,{contorno:false});tp=C.pintaNumero(x,4,R,v4,{contorno:false});if(v5>0)tp=C.pintaNumero(x,5,R,v5,{contorno:false})})}
  const md=camada(x=>{cam(x);dial(x)})
  const fig=[(mx+tp[0]-gx)/s,(my+tp[1]*.5-gy)/s],tip=[fig[0]-kb*26,fig[1]-kb*34]
  const p=B.poseP(tip,.5+kb*.12,.02-kb*.05,.84,-1),resp=.5+.5*Math.sin(t*2.6)
  const V=corpoVivo({tor:.055-k*.05+.006*deriva(t),cab:.13-kc*.17+.01*deriva(t+.6),omb:[[6-kb*3,-7-kb*7-Math.sin(t*9)*1.2*(1-kb)],[2,-3+k*5]],resp,barra:-vel(olhar,t)*1.4})
  const e={yaw:lerp(17,3,k),pitch:lerp(19,-2,kc),lid:Math.max(lerp(.46,.02,k),pisca(t,.5,1.02,1.75,2.12)),look:[lerp(.3,0,k),lerp(.95,0,k)],smile:lerp(.1,.78,gesto(t,1.2,1.6)*(1-gesto(t,2.1,2.3))),open:.2*gesto(t,1.25,1.55)*(1-seg(t,2,2.2)),worry:.25*(1-k),brow:lerp(.25,.55,k),coque:[-vel(olhar,t-.05)*3.2,vel(olhar,t-.05)*2],fio:-vel(olhar,t-.09)*5}
  const wl=[282+k*3,584],lz=(L,r=1)=>{const l=luz3(L,120,300,980,1300,'#fffdf4','#f7d9b0','#96664e');if(r)rim(l,-7,-7,'#fff2c8',.8,6);return l}
  const L=camada(x=>{cam(x);em(x,gx,gy,s,x=>{V.corpo(x,x=>{B.pescoco(x,e);B.tronco(x,{yaw:e.yaw*.7})});V.cabeca(x,x=>K.grace(x,e,{luz:-1,marca:1}))})})
  const M=camada(x=>{cam(x);em(x,gx,gy,s,x=>{V.braco(x,1,wl,{escuro:1,l1:218,l2:186,g:1.04,punho:.5,dir:-1});em(x,wl[0],wl[1],.8,x=>maoDorso(x,{lado:-1,curva:.34,abre:.25}),-.98);V.braco(x,0,p.wr,{g:1.06,punho:.5,l1:206,l2:228,dir:1});V.corpo(x,x=>B.gola(x,{yaw:e.yaw*.7}));B.maoP(x,p)})})
  sombraDe(L,M,-4,18,10,'#2a1008',.35);poe(x,lz(L))
  const mt=camada(x=>{cam(x);mesa(x,1108,1352);discos(x,[[70,1176],[1002,1156],[1120,1262]],86);em(x,806,1128,.42,x=>C.cadinho(x))});poe(x,iluminar(mt,o=>{o.globalCompositeOperation='multiply';o.fillStyle=linear(o,0,1108,0,1800,'#fff2da','#8f6450');o.fillRect(0,0,W,H)}))
  poe(x,iluminar(md,o=>multiplica(o,'#fff0d8')))
  // sombra dos braços na mesa
  x.save();x.beginPath();x.rect(0,1108,W,300);x.clip();sombraDe(x,M,-6,20,9,'#1c0a05',.5);x.restore();poe(x,lz(M,0))
  x.save();x.globalCompositeOperation='screen';particulas(x,t,13,50,'#fff0c8',{a:.6,t:2});x.restore();sombraBase(x,1290,.4)}]
// ---------------------------------------------------------------- saída do trabalho: as moças andam de verdade, acesas
CENAS.rua=[2.6,(x,t)=>{const v=veloc(),pan=t*372,sc=.71,Y=1262
  x.drawImage(D.ceuRua(),-60-pan*.05,-40);C.fumaca(x,190-pan*.22,120,t,1.1);x.drawImage(D.telhados(),-40-pan*.22,-160);x.drawImage(D.muro(),-420-pan,452);x.drawImage(D.pedras(),-420-pan,1300)
  x.save();x.globalCompositeOperation='screen';x.filter='blur(16px)';for(let i=0;i<9;i++){const X=-420-pan+60+i*300;if(X<-300||X>1200)continue;const g=i===6;x.beginPath();x.moveTo(X-(g?20:0),1254);x.lineTo(X+(g?230:170),1254);x.lineTo(X+(g?330:210),1560);x.lineTo(X-(g?120:40),1560);x.closePath();x.fillStyle=linear(x,0,1254,0,1560,`rgba(255,196,96,${g?.6:.3})`,'rgba(255,170,80,0)');x.fill()}x.restore()
  for(const X0 of[900,1950]){const X=X0-pan;em(x,X,1296,1.12,x=>D.poste(x,t));x.save();x.globalCompositeOperation='screen';mancha(x,X,1296-940,280,280,'#ffc860',.6);x.restore()}
  // [moça, x inicial, escala, y, fase, velocidade do passo em relação à câmera]
  const G=[[4,70,.56,1240,.85],[3,520,.57,1240,.3],[2,1010,.57,1242,.1],[0,210,sc,Y+18,.55],[1,690,sc+.02,Y+30,0]]
  for(const[i,X0,s,y,f]of G){const X=X0+(v*s-372)*t+(i===1?0:20),m={...MOCAS[i],f},vira=i===1?gesto(t,.75,1.1):i===0?gesto(t,1.2,1.5):0;let R
    const op={d:1,cab:i===1?-.05*vira:i===0?.04*vira:0,e:i===1?{yaw:lerp(34,-4,vira),open:.3*vira,smile:.8,lid:pisca(t,.92)}:i===0?{open:.35*Math.max(0,Math.sin(t*9))*seg(t,.2,.4)*(1-vira),yaw:lerp(34,22,vira),pitch:4,smile:.75}:{smile:.5}}
    if(i===3)op.acena=V=>{const S=V.ombro(0),k=gesto(t,.25,.7);return{w:[lerp(S[0]-30,-150+30*Math.sin(t*11)*k,k),lerp(640,-52,k)],r:-.05+.2*Math.sin(t*11-.5)*k,dir:1}}
    const c=camada(x=>em(x,X,y-CHAO*s,s,x=>{R=andarilha(x,m,t,op)}))
    x.save();for(const l of R.L){mancha(x,X+l.tn[0]*s+10,y+2,(74-Math.min(40,-l.y*.5))*s*1.2,13*s*1.3,'#07040c',.75*(1+l.y/120))}mancha(x,X,y+6,190*s,22*s,'#07040c',.55);x.restore()
    const d=iluminar(c,o=>{multiplica(o,'#7681a0');o.globalCompositeOperation='screen';mancha(o,X,y-640*s,330*s,520*s,'#4fbf3a',.36)});rim(d,-5,-6,'#ffbf72',.75,5)
    brilho(d,g=>em(g,X,y-CHAO*s,s,g=>{R.V.corpo(g,g=>po(g,i*7+3,.85));R.V.cabeca(g,g=>{K.acesoCabeca(g,R.e,.95,'#8dff5a',!!m.gr,!m.bob);K.acesoBoca(g,R.e,{...K.ROSTO,...(m.R||{})})});R.maos.forEach((w,j)=>{if(j&&op.acena){const a=op.acena(R.V);em(g,...a.w,.85,g=>B.maoAberta(g,{pele:VERDE,lado:-1,abre:.6}),a.r)}else mancha(g,w[0]+6,w[1]+42,34,48,'#9dff63',.9)})}),[6,24],.85)
    // reflexo no calçamento molhado
    x.save();x.globalAlpha=.2;x.globalCompositeOperation='screen';x.filter='blur(7px)';x.translate(0,2*y+8);x.scale(1,-1);x.drawImage(d.canvas,0,0);x.restore();poe(x,d)}
  x.save();x.globalCompositeOperation='screen';particulas(x,t,61,50,'#b6ff7c',{a:.6,t:1.8});x.restore();sombraBase(x,1400,.4)}]
// ---------------------------------------------------------------- traços soltos: a ponta do pincel segue exatamente a linha
export const glifos=(s,cx,cy,Hh,esp=1)=>{const w=Hh*.62,L=[],T=s.length*w*esp;[...s].forEach((c,i)=>{const X=cx-T/2+i*w*esp+w*(esp-1)/2;for(const l of C.DIG[c])L.push({c:i,P:l.map(p=>[X+p[0]*w*.9,cy+p[1]*Hh])})});return L}
export function pintaGlifos(x,L,u,{cor='#b8f58c',lw=20,contorno=false,linha=0}={}){
  // só a linha impressa, em pontos, para ver onde a tinta deveria parar
  if(linha){const g=tela(x.canvas.width,x.canvas.height);g.setTransform(x.getTransform());for(const[w,c,m]of[[lw,'#fff8dc','source-over'],[lw-9,'#000','destination-out']]){g.globalCompositeOperation=m;for(const l of L){g.beginPath();curva(g,l.P,false,.35);g.strokeStyle=c;g.lineWidth=w;g.stroke()}}x.save();x.setTransform(1,0,0,1,0,0);x.drawImage(g.canvas,0,0);x.restore();return L[0].P[0]}const q=L.map(l=>l.P.reduce((a,p,i)=>i?a+Math.hypot(p[0]-l.P[i-1][0],p[1]-l.P[i-1][1]):0,0)),tot=q.reduce((a,b)=>a+b,0);let f=u*tot,pt=L[0].P[0]
  if(contorno)for(const l of L){x.beginPath();curva(x,l.P,false,.35);x.strokeStyle='rgba(206,214,190,.4)';x.lineWidth=lw*1.3;x.stroke();x.strokeStyle='#14181f';x.lineWidth=lw*1.3-4;x.stroke()}
  for(let i=0;i<L.length&&f>0;i++){const P=L[i].P,Q=[P[0]];let r=f;for(let j=1;j<P.length;j++){const d=Math.hypot(P[j][0]-P[j-1][0],P[j][1]-P[j-1][1]);if(r>=d){Q.push(P[j]);r-=d}else{const k=r/d;Q.push([lerp(P[j-1][0],P[j][0],k),lerp(P[j-1][1],P[j][1],k)]);break}}pt=Q.at(-1);if(Q.length>1){x.beginPath();curva(x,Q,false,.35);x.strokeStyle=cor;x.lineWidth=lw;x.stroke()}f-=q[i]}return pt}
// ---------------------------------------------------------------- 1917 pintado no próprio mostrador
CENAS.ano=[1.9,(x,t,M={})=>{const fimP=M.pronto??1.12,z=lerp(1.13,1.0,sai(prog(t,0,1.3)))+.03*prog(t,1.2,1.9),R=560,cx=540,cy=735,esc=seg(t,fimP+.12,fimP+.3),cam=x=>{zoom(x,540,850,z);x.translate(cx,cy);x.rotate(lerp(-.06,.0,suave(prog(t,0,1.5))))}
  const L=glifos('1917',0,112,196,1.1),A=L.filter(l=>l.c<2),N=L.filter(l=>l.c>=2),v=prog(t,.1,fimP),u=v<.45?v/.45*.42:v<.55?.42:.42+(v-.55)/.45*.58
  const face=(x,luz)=>{for(let n=1;n<=12;n++)if(n!==6)C.pintaNumero(x,n,R,1,{contorno:false,cor:luz?'#b2ea8a':'#a6ff66'});pintaGlifos(x,A,1,{cor:luz?'#c2fa96':'#c2ff8a',lw:25});return pintaGlifos(x,N,u,{cor:luz?'#c2fa96':'#c2ff8a',lw:25,contorno:luz&&u<1})}
  let tip;const K1=camada(x=>{cam(x);x.save();x.scale(1.25,1.25);x.translate(-650,-1000);x.drawImage(C.tampo(),0,0);x.restore();mancha(x,24,40,R*1.34,R*1.34,'#1a0a05',.75);C.mostrador(x,R)
    x.font='34px Legenda';x.textAlign='center';x.fillStyle='rgba(226,222,196,.72)';x.letterSpacing='7px';x.fillText('ORANGE, NOVA JERSEY',0,-150);x.letterSpacing='0px';for(const s of[-1,1])pincelada(x,[[s*70,-122],[s*10,-116],[s*4,-116]],'rgba(226,222,196,.6)',4,.2,.6)
    tip=face(x,true);elipse(x,0,-40,13,13);x.fillStyle='#d8a850';x.fill();x.strokeStyle=INK;x.lineWidth=3;x.stroke()
    // resíduo de tinta fresca brilhando no traço
    x.save();x.globalCompositeOperation='screen';elipse(x,-170,-270,250,130,-.6);x.fillStyle='rgba(190,215,240,.05)';x.fill();x.restore()})
  const li=iluminar(K1,o=>{o.globalCompositeOperation='multiply';o.fillStyle=radial(o,430,560,200,1250,'#fff6e4','#f0cfa2','#7a4c38');o.fillRect(0,0,W,H)});poe(x,li);brilho(x,g=>{cam(g);pintaGlifos(g,A,1,{lw:22,cor:'rgba(140,240,90,.5)'});pintaGlifos(g,N,u,{lw:22,cor:'rgba(140,240,90,.5)'})},[14,44],.6)
  if(esc>0){const d=tela();d.drawImage(K1.canvas,0,0);multiplica(d,'#1a2833');mancha(d,540,860,760,820,'#3f9a34',.34);brilho(d,g=>{cam(g);face(g,false)},[8,44],1);x.save();x.globalAlpha=esc;x.drawImage(d.canvas,0,0);x.restore();x.save();x.globalCompositeOperation='screen';particulas(x,t,31,60,'#c6ff92',{a:.75*esc,t:2});x.restore()}
  // mão: levanta entre um número e outro, encosta de novo e sai
  const sobe=Math.sin(Math.PI*prog(v,.45,.55)),fo=gesto(t,fimP+.02,fimP+.3,.05,0),sm=2.0,a=.7,av=74;if(fo<1){const M=camada(x=>{cam(x);const X=tip[0]+Math.sin(a)*av*sm+sobe*18+fo*760,Y=tip[1]-Math.cos(a)*av*sm-sobe*34+fo*300,g=.05*Math.sin(t*7)-.12*sobe+fo*.25;em(x,X,Y,sm,x=>{B.braco(x,[900,430],[600,250],[170,12],{g:1.42,punho:.5});B.maoPincel(x,{ang:a-g*.6,avanco:av})},g*.6)})
    sombraDe(x,M,-18-sobe*14,38+sobe*26,14+sobe*8,'#050406',.5);poe(x,iluminar(M,o=>multiplica(o,mix('#fff0da','#3a5048',esc))))}
  sombraBase(x,1160,.42)}]
// ---------------------------------------------------------------- por que ela faz isso: com a ponta aberta o número borra
CENAS.borra=[1.3,(x,t)=>{const R=1000,z=lerp(1.0,1.06,t/1.3),n=glifos('4',-30,20,470,1),mx=0,my=0,cam=x=>{zoom(x,540,760,z);x.translate(540,745);x.rotate(-.06)}
  const v=prog(t,.12,.86),ab=seg(t,0,.1);let tip
  const L=camada(x=>{cam(x);x.fillStyle='#14181f';x.fillRect(-900,-1100,1900,2400);mancha(x,-160,-300,900,800,'#2c3440',.9);for(const[s,X,Y,g]of[['3',330,-640,.12],['5',-330,640,-.1]]){em(x,X,Y,1,x=>pintaGlifos(x,glifos(s,0,0,470),1,{lw:52,cor:'#a9e880'}),g)}
    for(let i=-3;i<9;i++){const a=.35+i*.105;x.beginPath();x.moveTo(-1500+Math.cos(a-.9)*2180,Math.sin(a-.9)*2180);x.lineTo(-1500+Math.cos(a-.9)*2300,Math.sin(a-.9)*2300);x.strokeStyle='rgba(240,240,214,.7)';x.lineWidth=i%5?6:14;x.stroke()}
    // contorno impresso do número: é ele que a tinta deveria respeitar
    
    // o pelo aberto risca em faixas soltas, por fora da linha
    const fx=[-3.1,-2.2,-1.1,0,1,1.9,3],rr=rnd(5);for(const q of[1,0])fx.forEach((k,i)=>{const w=q?(i%2?26:20):(i%2?17:12),dx=k*17*Math.cos(.72),dy=k*17*Math.sin(.72)+(i%3)*4;em(x,dx,dy,1,x=>pintaGlifos(x,n,v*(1-(i%3)*.012),{lw:w,cor:q?'#4f8f34':i%3?'#a4ec70':'#c9ff9a'}))});tip=pintaGlifos(tela(2,2),n,v,{lw:1})
    for(let i=0;i<9;i++){const X=-150+rr()*330,Y=-150+rr()*420,r0=4+rr()*9;if(rr()>v)continue;elipse(x,X,Y,r0,r0*.85);x.fillStyle='#a4ec70';x.fill()}
    pintaGlifos(x,n,0,{lw:52,linha:1})})
  poe(x,iluminar(L,o=>{o.globalCompositeOperation='multiply';o.fillStyle=radial(o,430,560,200,1250,'#ffffff','#e8d0ac','#6a4a3c');o.fillRect(0,0,W,H)}));brilho(x,g=>{cam(g);pintaGlifos(g,n,v,{lw:56,cor:'rgba(140,240,90,.32)'})},[14,44],.6)
  const la=seg(t,.95,1.2,u=>u*u),a=.72,s=3.5,av=92,M=camada(x=>{cam(x);em(x,tip[0]+Math.sin(a)*av*s+la*60+4*Math.sin(t*31),tip[1]-Math.cos(a)*av*s-la*160,s,x=>{B.braco(x,[900,430],[600,250],[170,12],{g:1.42,punho:.5});B.maoPincel(x,{ang:a,avanco:av,objeto:x=>em(x,0,0,1/3.7,x=>pincelPerto(x,0,{tinta:1}),Math.PI/2)})},.04*Math.sin(t*9)-la*.1)})
  sombraDe(x,M,-24,50,18,'#050608',.55);poe(x,iluminar(M,o=>multiplica(o,'#fff2de')));sombraBase(x,1160,.5)}]
// ---------------------------------------------------------------- de perfil, bem de perto: entra aberto, sai fino
CENAS.boca=[2.2,(x,t,M={})=>{const T={entra:.35,fecha:.78,puxa:1.02,fora:1.5,...M},z=lerp(1.16,1.3,suave(prog(t,0,2.1)))
  x.save();x.drawImage(C.oficinaDesf(9),-300,-60,1700,2360);x.restore();x.globalCompositeOperation='multiply';x.fillStyle=linear(x,0,200,0,1500,'#ffe6bc','#b98460','#573a2c');x.fillRect(0,0,W,H);x.globalCompositeOperation='source-over';x.save();x.globalCompositeOperation='screen';x.globalAlpha=.7;x.drawImage(C.feixes(),-200,-100);x.restore()
  const cam=x=>{zoom(x,590,760,z);x.translate(560,760);x.scale(-1,1)}
  const dentro=gesto(t,T.entra,T.fecha-.04,.07,.02),bico=gesto(t,T.fecha-.08,T.fecha+.14,0,.1)*(1-seg(t,T.fora-.04,T.fora+.2)),ab=seg(t,T.entra-.12,T.entra+.16)*(1-seg(t,T.fecha-.08,T.fecha+.1)),puxa=gesto(t,T.puxa,T.fora,.02,.05),fim=seg(t,T.fora,T.fora+.28)
  // a ponta entra 118 px (o pelo inteiro), a boca fecha, o pincel gira e sai já fino
  const tx=lerp(lerp(-150,150,dentro),-150,puxa)-fim*22,ty=lerp(26,20,dentro)*(1-bico)+bico*2-fim*10,gira=Math.sin(prog(t,T.fecha,T.fora)*Math.PI*2)*.05,af=t>T.fecha+.06?1:0
  const st={abre:ab*.95,bico,vao:22*cl((tx+6)/110+(puxa>.02?0:1)),verde:seg(t,T.fecha,T.fecha+.3),suga:bico*(.4+.6*seg(t,T.puxa,T.puxa+.2)),lid:Math.max(lerp(.34,.62,dentro)-.2*fim,pisca(t,T.fora+.34)),olha:[lerp(.6,.9,dentro),.75],pende:.02*dentro-.03*puxa,sorri:fim*.5,fio:Math.sin(t*2)*6-puxa*8}
  const lz=(o,a,b,c)=>{o.globalCompositeOperation='multiply';o.fillStyle=linear(o,1060,300,40,1300,a,b,c);o.fillRect(0,0,W,H)}
  const ang=1.40+gira+.04*Math.sin(t*2.2),mao=x=>{const p=B.poseP([tx-10,ty],ang,1.2+gira,3.5,-1,96);B.braco(x,[p.wr[0]-620,p.wr[1]+1500],[p.wr[0]-300,p.wr[1]+780],p.wr,{g:5.1,punho:.42});B.maoP(x,p,{objeto:x=>em(x,0,0,1.42/3.5,x=>pincelPerto(x,af,{tinta:1,fresca:af?0:1,cabo:900}),Math.PI/2)})}
  const Fz=camada(x=>{cam(x);perfilPerto(x,st,'fundo')}),Ms=camada(x=>{cam(x);mao(x)}),Fr=camada(x=>{cam(x);perfilPerto(x,st,'frente')})
  poe(x,Fz);const lm=iluminar(Ms,o=>lz(o,'#fffaf0','#f3cfa6','#8a5c48'));rim(lm,7,-7,'#fff0c6',.6,7);poe(x,lm);const lf=iluminar(Fr,o=>lz(o,'#fffdf4','#f7d6ae','#8a5a48'));rim(lf,8,-6,'#fff0c6',.8,7)
  if(st.verde){brilho(lf,g=>{cam(g);g.save();g.globalAlpha=.55*st.verde;perfilPerto(g,st,'labio');g.restore()},[10,34],.8)}poe(x,lf)
  // a ponta nova: brilho curto
  {const k=Math.max(0,1-Math.abs(t-T.fora-.16)/.17);if(k){x.save();cam(x);x.translate(tx,ty+4);x.globalCompositeOperation='screen';for(const a of[0,1.571]){x.save();x.rotate(a+.3);x.beginPath();x.moveTo(-120*k,0);x.lineTo(0,-9);x.lineTo(120*k,0);x.lineTo(0,9);x.closePath();x.fillStyle='#f4ffdc';x.fill();x.restore()}mancha(x,0,0,80*k,80*k,'#d8ff9c',.9);x.restore()}}
  x.save();x.globalCompositeOperation='screen';particulas(x,t,23,30,'#fff0c8',{a:.5,t:2});x.restore();sombraBase(x,1150,.5)}]
// ---------------------------------------------------------------- ficha do elenco (só para conferir)
CENAS.elenco=[9,(x,t)=>{const i=Math.floor(t+1e-6);x.fillStyle='#8f8274';x.fillRect(0,0,W,H);const p=(X,Y,s,e,f)=>em(x,X,Y,s,x=>f(x,e)),V=e=>corpoVivo({tor:e.yaw*.0012,cab:e.yaw*.003})
  const E1={yaw:-20,smile:.25,brow:.2,look:[-.2,0]},E2={yaw:24,open:.4,worry:.6,pitch:6,look:[.3,.3]}
  const g=(x,e,n)=>{const v=V(e),H=L_.H_[n];v.corpo(x,x=>{L_.pescocoH(x,e,H?.pele);L_.terno(x,n,e)});v.cabeca(x,x=>L_.homem(x,n,e))}
  const m=(x,e,dz)=>{const v=V(e);v.corpo(x,x=>{B.pescoco(x,e,dz?L_.PMD:L_.PM);B.tronco(x,{yaw:e.yaw,roupa:L_.ROUPA_M,avental:!dz})});v.cabeca(x,x=>L_.mollie(x,e,dz?{doente:1,inchado:1}:{}))}
  const c=(x,e)=>{const v=V(e);v.corpo(x,x=>{B.pescoco(x,e,L_.PG);B.tronco(x,{yaw:e.yaw,roupa:L_.VG,avental:false});L_.colete(x,e)});v.cabeca(x,x=>L_.graceDepois(x,e))}
  const F=[x=>[m,(x,e)=>m(x,e,1)],x=>['dentista','dentista'],x=>['professor','professor'],x=>['advogado','advogado'],x=>[c,c],x=>['juiz','coveiro']][i]();F.forEach((f,j)=>p(290+j*500,760,1.45,j?E2:E1,(x,e)=>typeof f==='string'?g(x,e,f):f(x,e)))}]
CENAS.fundos=[7,(x,t)=>{const f=[D.consultorio,D.sala,D.escada,D.corredor,D.tenda,D.tribunal][Math.floor(t+1e-6)],c=f();if(f===D.escada){x.drawImage(c,900,500,1080,1920,0,0,1080,1920);x.save();x.translate(-900,-500);D.corrimao(x);x.restore()}else x.drawImage(c,-80,0);if(f===D.corredor){em(x,-80,0,1,x=>{D.portaCorredor(x,-1,1.25,1.75,0);D.portaCorredor(x,1,1.7,2.4,1,{luz:1});D.portaCorredor(x,-1,2.4,3.3,.5,{luz:1})})}}]
CENAS.ciclo=[1,(x,t)=>{x.fillStyle='#8a8a92';x.fillRect(0,0,W,H);x.fillStyle='#555';x.fillRect(0,1180,W,8);em(x,290,1180-CHAO*.62,.62,x=>andarilha(x,{...MOCAS[1],yaw:0},t));em(x,790,1180-CHAO*.62,.62,x=>andarilha(x,MOCAS[0],t,{d:-1}))}]
export function desenhaCena(n,t){const x=tela();x.save();CENAS[n][1](x,t);x.restore();acabamento(x,t,.5);return x.canvas}

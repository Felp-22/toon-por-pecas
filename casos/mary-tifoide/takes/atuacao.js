import {historia} from './historia.js'
import {linhas} from './legendas.js'
import {usar,grupo,alpha,path,line,box,oval,glow,clip,label,R,V,H,sat,ease,rnd,c,corpo,cabeca,braco,mao,metal,tabua,pessego,taca,balde,germe,cozinha,jantar,mesa,cama,quarto} from '../pecas.js'
import {palavras} from '../narracao/tempos.js'
import {blocosDeLegenda} from '../../../nucleo/legenda.js'
import {caminhoDeCamera} from '../../../nucleo/camera.js'
import {THREE} from '../../../nucleo/core.js'
import {LEGENDA} from '../estilo.js'
const {sin,cos,PI}=Math
const marfim='#fff9e5',ouro='#ffcf75',coral='#ff5842',tinta='#3c1c20'
const blocos=blocosDeLegenda(palavras.map(({w,a,b})=>w+'|'+a+'|'+b).join(';'),5.3,{maxWords:3,maxChars:16,maxPalavras:3,ligacao:['de','uma']})
function texto(n,t,u,d){
 let y=960*LEGENDA.altura
 if(n>=14){
  let [a,b]=linhas[n]
  const v=n%2?ease(u*10):1
  alpha(v,()=>{
   box(-25,530,590,382,V(530,912,'#100b1400','#130d1bd9','#10091200'))
   label(a,270,b?y-21:y,37,[15,16,51,52].includes(n)?coral:marfim,484,5.7)
   if(b)label(b,270,y+23,38,[23,24,27,28,33,34,47,48].includes(n)?coral:([14,15,16,17,18,37,38,49,50,55,56].includes(n)?marfim:ouro),484,5.7)
  })
  if(n===56)alpha(ease((u/d-.64)/.36),()=>box(0,0,540,960,'#070511'))
  return
 }
 if(n<6){
  const vis=blocos.flatMap(b=>b.words).filter((_,i)=>palavras[i].a<=t+.02).length
  if(n<=3){
   let ll=[vis>1?'Em 1907,':'Em',vis>2?'uma cozinheira':'',vis>4?'de Nova York':'',vis>7?'espalhou uma':'',vis>9?'FEBRE':''].filter(Boolean)
   let yy=n<3?692:530
   for(let [i,s] of ll.entries())label(s,270,yy+i*48+(i===4?18:0),i===4?76:43,i===4?coral:i===0?ouro:marfim,476,6)
  }else{
   label(vis>11?'Sua comida':'Sua',270,533,46,marfim)
   if(vis>12)grupo(270,607,1+.09*sin(PI*sat((t-3.33)*5)),()=>label('MATAVA',0,0,89,coral,475,8))
   if(vis>13)label('gente.',270,683,48,marfim)
  }
  return
 }
 if(n===6)return
 let a=n<=8?['O nome dela era','Mary Mallon.']:n<=10?['Seu melhor prato:','sorvete de pêssego.']:n<=12?['Servido','bem gelado.']:['1906: numa casa,','seis adoecem.']
 let v=[7,9,11,13].includes(n)?ease(u*8):1
 alpha(v,()=>{box(-25,538,590,361,V(538,899,'#100b1400','#130d1bd2','#10091200'))
 label(a[0],270,y-21,37,marfim,497,5.7);label(a[1],270,y+23,38,n===13?marfim:ouro,489,5.7)})
}
function corte(t){
 let q=((t-7.06)*1.22)%1,r=ease(q*2.15)-ease((q-.6)*2.52),x=-6
 oval(0,292,202,24,'#29141aa9')
 box(-186,251,367,37,V(250,297,'#e3a059','#95522c'),'#452124',3,11)
 oval(0,251,180,20,'#dc9c54','#61311e')
 let fatias=Math.min(5,Math.floor((t-7.06)*1.22+.55))
 for(let i=0;i<fatias;i++)grupo(x+22+i*13+(i===0?10*ease((q-.4)*6):10),232-i*2,.57,()=>oval(0,0,21,36,'#ffcc75','#c65421',6),.45+i*.27)
 // O fruto encolhe pela direita. A mão esquerda segura a borda intacta.
 let restos=1-.135*fatias
 grupo(x-40*(1-restos),211,restos,()=>pessego(0,0,.89),0,1)
 braco(-105,173,-57,222,-168,258)
 braco(107,172,90-5*fatias,153+59*r,184,206)
 mao(90-5*fatias,153+59*r,()=>{
 path('M-107 1L-35 -10H-8V8L-35 12L-39 38Q-100 36 -107 1Z',V(-7,36,'#9497ad','#fcfded','#b2c4d2'))
 box(-45,-12,100,22,H(-45,55,'#4b251b','#ad6235','#592a20'),tinta,2,7)
 oval(42,0,4,4,ouro)
 },.20*(1-r)-.035*r)
 mao(-66,216,()=>{},.12)
}
function banca(t){
 grupo(270,296,1,()=>corpo('mary',t))
 tabua(509)
 if (t<662/60)grupo(270,296,1,()=>corte(t))
 else if(t>=795/60)grupo(270,296,1,()=>{
   braco(-105,173,-78,215,-167,238);braco(105,173,90,216,166,242)
   oval(0,283,187,17,'#26120f75')
   box(-170,239,340,33,V(239,273,'#f3b567','#a44829'),tinta,2,10)
   mao(-78,216);mao(90,216)
 })

 grupo(47,527,.68,()=>{
 for(let i=0;i<4;i++)pessego(-71+i*45,-28-i%2*34,.85)
 path('M-113 -7Q-100 70 0 64Q100 70 111 -7Q0 14 -113 -7',H(-114,110,'#485570','#ecd7ba','#8191a1'))
 })
 // A mesma posição governa o cabo e os dedos ao longo da volta.
 let fase=11+Math.max(0,Math.min(4/3,t-662/60))*6
 let gira=t>=662/60 && t<742/60
 grupo(492,548,.85,()=>balde(t,fase,gira))
 grupo(405,561,.30,()=>taca(t,false,false))
}
function cartaz(t,u){
 const a=ease((u-.17)*2.65)
 grupo(435,342,.67,()=>{
 corpo('mary',t)
 braco(99,178,80,280,195,244);mao(80,280)
 braco(-110,171,-260,169,-171,213);mao(-260,169,()=>{},.15)
 })
 tabua(686)
 grupo(192,420,.95,()=>{
 oval(0,15,166,19,metal(),tinta,3)
 oval(0,0,166,15,metal(),tinta,3)
 grupo(0,-6-173*a,1,()=>{
 oval(0,-151,18,16,ouro,tinta,3)
 path('M-155 0C-149 -200 149 -200 155 0Z',metal(),tinta,3)
 line('M-135 -17Q-122 -75 -89 -94','#ffffffb3',7)
 box(-160,-10,320,14,metal(),tinta,3,6)
 })
 if(a>.08)grupo(0,-59,a,()=>label('1907',0,0,110,ouro,300,9))
 })
 alpha(ease((u-.46)*4),()=>label('MARY TIFOIDE',188,528,45,marfim,333,6))
}
function servir(t){
 grupo(270,303,1.1,()=>{
 for(let i of [-1,1])box(i*54-18,480,36,240,'#f2d0a5',tinta,2)
 corpo('mary',t);braco(-102,180,-187,354,-152,269);mao(-187,354)
 braco(104,180,18,307,190,293)
 grupo(18,307,1,()=>{
  oval(0,0,44,25,'#e8af8b',tinta)
  grupo(0,-118,.40,()=>taca(t,false,false))
  for(let i=-2;i<3;i++)oval(i*13,8,9,13,'#f8c89e','#985d4b')
 })
 })
}
function salao(n,t,u){
 let q=ease((u-.29)*1.5)
 jantar(t)
 if(n===3)glow(270,98,355,'#fff3c68c')
 else {
  box(-100,-150,780,1380,'#08061a80')
  glow(108,316,114,'#ff9e3769')
  glow(412,311,129,'#ff9e3769')
 }
 if(n===3){
  grupo(147,257,.62,()=>{corpo('mary',t);braco(101,184,79,247,146,228);mao(79,247);grupo(79,131,.38,()=>taca(t,false,false))})
  grupo(343,252,.74,()=>corpo('pai',t,q,1-q))
  grupo(54,394,.95,()=>corpo('mulher',t,q,1-q));grupo(486,394,.95,()=>corpo('fita',t,q,1-q))
 }
 mesa(t,n===3)
 if(n===3)alpha(q,()=>{glow(276,365,570,'#ff802c40');box(-120,-120,790,1250,'#ff400f1f')})
 else box(-120,-120,790,1250,V(0,850,'#11092744','#0b0824d4'))
}
function doce(n,t,u){
 if(n===1){
 tabua(480)
 oval(270,699,214,54,'#eadbb6')
 for(let i=0;i<50;i++)oval(270+209*cos(i*.126),699+53*sin(i*.126),13,7,'#f5e6bf','#ccaf88',1)
 }else box(-150,-120,850,1250,R(260,438,488,'#452b24','#110c13','#040307'))
 oval(270,704,153,22,'#24131a6b')
 grupo(270,418,1.092,()=>taca(t,n===11,n!==4))
 if(n===4){
 let k=ease(u*2.65)
 alpha(k,()=>{glow(261,338,301,'#8fff4e8a')
 for(let j=0;j<17;j++)germe(270+sin(j*17.31)*121*k,369-(rnd(j+11)*139+12)*k,1.02*k,j*3.8+.41*sin(7*t+j),t)})
 }
}
let fundo
export function prepararFundo(criar){
 const im=criar(480,780)
 let ctx=im.getContext('2d');usar(ctx);ctx.scale(2/3,2/3);ctx.translate(90,90);cozinha()
 fundo=criar(480,780)
 const cf=fundo.getContext('2d');cf.filter='blur(2.6px)';cf.drawImage(im,0,0)
}
export function quadro(ctx,n,u,cam){
 usar(ctx)
 let {TECLAS,FOV,DURACAO,INICIO}=cam
 let t=INICIO+u,q=sat(u/DURACAO)
 const lente=new THREE.PerspectiveCamera()
 caminhoDeCamera(TECLAS,{duracao:DURACAO,fov:FOV})(lente,u)
 let zoom=960/lente.position.z
 box(0,0,540,960,'#1a1017')
 grupo(270,480,zoom,()=>{
 c.translate(-lente.position.x,-lente.position.y)
 if([1,2,6,7,8,9,10,12,16,24,25,26,27,33,34,46,47,48,52].includes(n)){
  if(fundo){c.drawImage(fundo,-90,-90,720,1170)}else cozinha()
  glow(48,511,175+12*sin(t*14),'#ff993077')
 }
 if([1,4,11].includes(n))doce(n,t,u)
 if(n===2)servir(t)
 if(n===3||n===5)salao(n,t,u)
 if(n===6)cartaz(t,u)
 if([7,8,9,10,12].includes(n))banca(t)
 if(n>13)historia(n,t,q)
 if(n===13){
 quarto();cama(105,t,true);cama(435,t,false)
 grupo(270,351,.68,()=>{
 for(let i of [-1,1]){box(i*44-30,292,60,477,H(i*44-35,i*44+36,'#171322','#413740','#171321'),tinta);oval(i*44,762,39,18,'#1d1923')}
 corpo('senhor',t,0,0);line('M-102 165L-131 373M103 169L141 285L48 236','#302734',51)
 mao(-131,377);mao(44,232)
 })
 }
 })
 if(n>=14){
  const frio=[14,15,17,18,49,50,51].includes(n)
  const janela=[16,24,25,26,27,33,34,46,47,48,52].includes(n)
  const noite=[19,20,21,22,23,40,44,55,56].includes(n)
  if(frio||janela||noite){
   const lado=noite?1:-1
   box(0,0,540,960,V(0,950,frio?'#16355628':'#331a1112','#080e1804','#1d102750'))
   c.save();c.globalCompositeOperation='screen'
   glow(270-190*lado,142,janela?342:285,frio?'#cef3ff67':noite?'#929eda47':'#ffdfa25c')
   for(let k=0;k<3;k++)grupo(270-lado*(83+76*k),-12,1,()=>{
    box(-54,-180,108,945,H(-54,54,'#ffffff00',janela?'#ffe8b622':'#c4eaff13','#ffffff00'))
   },-.42*lado)
   c.restore()
   if(janela)glow(27,525,210+7*sin(t*8),'#ff8c1928')
  }
 }
 // Luz, partículas e vinheta aplicadas depois do movimento da câmera.
 for(let j=1;j<=61;j++){
 let x=(rnd(j)*555+8*sin(t+j))%555,y=(1120+rnd(j+65)*1040-t*(6+rnd(j)*9))%1040
 if(j%8===0)glow(x,y,10+17*rnd(j+10),'#fff2bf43')
 else oval(x,y,1.3,1.3,'#fffed983')
 }
 box(0,0,540,960,R(270,386,672,'#21091600','#23081403','#12091338','#080312ee'))
 if(n<6)box(0,300,540,630,V(300,920,'#120b1200','#170f1b6a','#170e160c'))
 if(n===6||n===13)alpha(.7*(1-ease(u*7)),()=>box(0,0,540,960,'#fff6d9'))
 texto(n,t,u,DURACAO)
}
export {banca,cartaz,servir}

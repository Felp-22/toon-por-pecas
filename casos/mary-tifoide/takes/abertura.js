import {usar,grupo,alpha,path,line,box,oval,glow,clip,label,R,V,H,sat,ease,rnd,c,corpo,braco,mao,metal,tabua,taca,germe,cozinha,jantar,mesa,cama,quarto} from '../pecas.js'
import {banca,cartaz,servir} from './atuacao.js'
import {caminhoDeCamera} from '../../../nucleo/camera.js'
import {THREE} from '../../../nucleo/core.js'
const {sin,cos,PI}=Math
const creme='#fff8e5',mel='#ffd684',rubro='#ff5038'
// Cortes do original, com o 3 e o 4 logo antes de "Sua" e "matava" na voz acelerada.
export const cortes=[0,70,108,198,236,318,424,503,583,662,742,795,848,927]
// Centro, altura, aproximação inicial e final.
const focos=[[270,441,1,1.09],[270,435,1.02,1.104],[270,449,1,1.075],[270,421,1,1.14],[270,466,1.095,1],[270,470,1,1.026],[270,428,1.035,1.08],[270,339,1.51,1.61],[271,540,1.54,1.65],[450,451,1.68,1.78],[270,430,1.04,1.095],[270,409,1.27,1.33],[270,487,1,1.055]]
const lentes=focos.map(([x,y,a,b],i)=>{
 const duracao=(cortes[i+1]-cortes[i])/60
 return caminhoDeCamera([0,.33,.67,1].map(t=>[t*duracao,[x,y,960/(a+(b-a)*t)],[x,y,0]]),{duracao,fov:[42,42]})
})
const lente=new THREE.PerspectiveCamera()
let fundo,tempos
export function preparar(criar,alinhamento){
 tempos=Array.from(alinhamento.characters.join('').matchAll(/\S+/g),m=>alinhamento.character_start_times_seconds[m.index])
 if(tempos.length!==14)throw Error('Tempos da gravação')
 const bruto=criar(720,1170)
 const ctx=bruto.getContext('2d')
 usar(ctx);ctx.translate(90,90);cozinha()
 box(-110,-90,820,1210,V(-60,950,'#33223044','#513c2920','#261c1275'))
 box(346,-60,286,313,V(0,240,'#fffedd97','#ffeccc41'))
 fundo=criar(720,1170)
 const cf=fundo.getContext('2d');cf.filter='blur(3.1px)';cf.drawImage(bruto,0,0)
}
function claros(f){
 c.save();c.globalCompositeOperation='screen';f();c.restore()
}
function luzJanela(t){
 c.drawImage(fundo,-90,-90)
 claros(()=>{
  glow(444,112,295,'#ffecae7c')
  glow(53,492,122+8*sin(t*12),'#ff8b135b')
  for(let j=0;j<4;j++)grupo(379+64*j,-22,1,()=>{
   box(-63,-90,126,930,H(-63,63,'#fff7cb00','#ffebb129','#fff8cf00'))
  },.47)
 })
}
function reflexo(x,y,t){
 const brilho=ease(t/.24)*ease((.5-t)/.23)
 if(!brilho)return
 alpha(brilho,()=>claros(()=>{
  glow(x,y,44,'#ffffccbb')
  grupo(x,y,brilho,()=>path('M-26 0Q-2 -1 0 -35Q2 -1 26 0Q2 1 0 35Q-2 1 -26 0','#fffedd',null),.17)
 }))
}
function sobremesa(n,t,u){
 if(n===1){
  tabua(502)
  oval(270,716,220,44,'#26180e77')
  oval(270,711,209,48,'#eee0bc')
  for(let i=0;i<57;i++){
   const a=2*PI*i/57,x=270+202*cos(a),y=711+49*sin(a)
   oval(x,y,15,6,'#f4e5bf','#ae8c5a',.8)
   oval(x,y,6,2,'#a4784d86')
  }
 }else box(-100,-100,810,1240,R(260,370,490,'#442d24','#180f10','#080608'))
 const k=n===1?1.12:n===4?1.27:.99,y=n===1?427:n===4?441:419
 oval(270,y+260*k,157,18,'#170e0a57')
 grupo(270,y,k,()=>taca(t,n===11,n!==4))
 if(n===1)reflexo(419,322,u-.15)
 if(n===11)glow(226,240,170,'#d6f8ff40')
 if(n===4){
  // Os germes saem do sorvete.
  const surto=ease(u*3.3)
  alpha(surto,()=>glow(273,311,230,'#62fa4a7d'))
  for(let j=0;j<14;j++){
   let b=ease((u-rnd(j+2)*.38)*3.1)
   if(b>.002)germe(270+sin(j*11.13)*132*b,375-(66+141*rnd(j+77))*b+5*sin(j+t*6),.91*b,j*2.47+.26*sin(t*6+j),t)
  }
 }
}
function convidados(n,t,u){
 let q=ease((u-.68)*1.66),brasa=n===3?1:1-ease(u*2.25)
 jantar(t)
 if(n===3){
  glow(270,86,271,'#ffdc82ce')
  grupo(140,246,.62,()=>{corpo('mary',t,0,.7);braco(101,184,79,247,146,228);mao(79,247);grupo(79,131,.38,()=>taca(t,false,false))})
  grupo(346,242,.71,()=>corpo('pai',t,q,1-q))
  grupo(66,393,.91,()=>corpo('mulher',t,q,1-q))
  grupo(474,393,.91,()=>corpo('fita',t,q,1-q))
 }else{
  box(-120,-130,780,1380,'#080c258c')
  // Luz lateral sobre as cadeiras vazias.
  for(let x of [38,501]){
   glow(x,319,126,'#ff8a2075')
   for(let j=-2;j<=2;j++)box(x+j*19-4,329,8,182,H(x+j*19-4,x+j*19+4,'#562c20','#edaa51','#6e3918'))
   box(x-52,321,104,13,'#7d3a22','#e2984a',2,3)
  }
 }
 mesa(t,n===3)
 if(n===5){
  box(-120,-90,780,1270,V(0,950,'#0307192b','#090d24a1','#080815eb'))
  for(let x of [31,509])glow(x,338,161,'#d97a223a')
  alpha(brasa*.72,()=>box(-90,-90,760,1280,R(260,206,580,'#ff5214ad','#e1351180','#ff361400')))
  for(let x of [225,315])for(let j=0;j<4;j++){
   let f=(u*.83+j*.24)%1
   alpha(.14*(1-f),()=>glow(x+15*sin(t*3+3*f),359-f*99,9+21*f,'#fbf3deca'))
  }
 }else{
  claros(()=>{
   for(let x of [225,315]){
    glow(x,348,91+9*cos(t*16+x),'#ffbb38d9')
    glow(x,351,31,'#fff6a8fd')
    oval(x,352,5.4,15,'#fffce4')
    oval(x,465,61,17,R(x,465,62,'#fff09289','#ffc34400'))
   }
  })
  alpha(q,()=>{glow(270,336,430,'#ff5c1d80');box(-120,-120,800,1300,'#ff450f22')})
 }
}
function quartoFrio(t){
 quarto()
 box(-80,-90,740,1250,V(30,810,'#4582bd67','#46669923','#161d3f61'))
 glow(340,132,320,'#efffffe3')
 cama(105,t,true);cama(435,t,false)
 grupo(270,344,.66,()=>{
  for(let i of [-1,1]){box(i*44-30,292,60,477,H(i*44-35,i*44+36,'#171322','#413740','#171321'),'#191925');oval(i*44,762,39,18,'#1d1923')}
  corpo('senhor',t,0,0);line('M-102 165L-131 373M103 169L141 285L48 236','#302734',51)
  mao(-131,377);mao(44,232)
 })
}
function texto(n,t,u){
 if(n===6)return
 const y=695
 if(n<6){
  const vis=tempos.filter(a=>a<=t+.025).length
  if(t<tempos[10]-.08){
   const linhas=[vis>1?'Em 1907,':'Em',vis>2?'uma cozinheira':'',vis>6?'de Nova York':vis>5?'de Nova':'',vis>8?'espalhou uma':vis>7?'espalhou':''].filter(Boolean)
   const topo=n===1?520:n===2?658:500
   box(-10,topo-97,560,440,V(topo-97,topo+343,'#0c070800','#0c080ba6','#0b060a00'))
   linhas.forEach((s,i)=>label(s,270,topo+i*43,41,i?creme:mel,414,6))
   if(vis>=10)enfase('FEBRE',topo+190,t-tempos[9],77)
  }else{
   box(-10,392,560,460,V(392,852,'#0c070800','#080514a2','#0b060a00'))
   if(vis>10)label(vis>11?'Sua comida':'Sua',270,522,44,creme,412,6)
   if(n===5&&vis>12)enfase('MATAVA',594,t-tempos[12],85)
   if(vis>13)label('gente.',270,674,49,creme,392,6)
  }
  return
 }
 let a=n<=8?['O nome dela era','Mary Mallon.']:n<=10?['Seu melhor prato:','sorvete de pêssego.']:n<=12?['Servido','bem gelado.']:['1906: numa casa,','seis adoecem.']
 alpha([7,9,11,13].includes(n)?ease(u*12):1,()=>{
  box(-25,525,590,350,V(525,875,'#100b1400','#150f0ce0','#09060600'))
  label(a[0],270,y-20,35,creme,424,5.5);label(a[1],270,y+21,36,n===13?creme:mel,420,5.8)
 })
}
function enfase(s,y,dt,size){
 glow(270,y,189,'#e53d1b5a')
 grupo(270,y,1+.095*sin(PI*sat(dt*4.8)),()=>{
  label(s,0,6,size,'#84200f',426,9)
  label(s,0,0,size,V(-38,43,'#fff8bf','#ff8742','#ec2711'),426,6)
 })
}
export function frame(ctx,k){
 usar(ctx)
 const n=cortes.findIndex(j=>j>k),u=(k-cortes[n-1])/60,t=k/60
 lentes[n-1](lente,u)
 box(0,0,540,960,'#140e0c')
 grupo(270,480,960/lente.position.z,()=>{
  c.translate(-lente.position.x,-lente.position.y)
  if([1,2,6,7,8,9,10,12].includes(n))luzJanela(t)
  if([1,4,11].includes(n))sobremesa(n,t,u)
  if(n===2){grupo(0,-21-21*ease(u*1.6),1,()=>servir(t));claros(()=>glow(382,142,167,'#ffeaba49'))}
  if(n===3||n===5)convidados(n,t,u)
  if(n===6)cartaz(t,u*1.26)
  if(n>=7&&n<=10||n===12)banca(t)
  if(n===13)quartoFrio(t)
 })
 box(0,0,540,960,V(0,950,'#091a3519','#8d53110a','#2514104d'))
 box(0,0,540,960,R(270,376,638,'#1a0a0800','#160c0a01','#1a0b0b35','#0e0707ec'))
 for(let j=0;j<63;j++){
  const x=rnd(j+2)*570-14+10*sin(j+t),y=(1150+rnd(j+191)*1080-t*(7+15*rnd(j)))%1080
  if(j%6===0)glow(x,y,11+14*rnd(j+43),'#ffefc832')
  else oval(x,y,1.1,1.1,'#fffdea5a')
 }
 if(n===6||n===13)alpha(.7*(1-ease(u*6)),()=>box(0,0,540,960,'#fff6d9'))
 texto(n,t,u)
}

import {grupo as g,alpha,path as p,line as l,box as b,oval as o,glow as luz,clip,label as txt,R,V,H,sat,ease as e,rnd as r,c,corpo,cabeca,braco,mao as desenharMao,metal,tabua,taca,germe,quarto,cama} from '../pecas.js'
const {sin,cos,PI}=Math, ink='#382128',az='#1c2840',ouro='#ffd17a',claro='#fff6df',alarme='#ff634c',papel='#fff2c9'
const sinal=(s,x,y,z=30,cor=ink,w=430)=>txt(s,x,y,z,cor,w,0)
let tempo=0
function mao(x,y,objeto,rot=0){
 const lado=x<0?-1:1
 const fase=tempo*(objeto?6:3.5)+lado
 const curva=objeto?.89+.09*sin(fase):.32+.15*sin(fase)
 desenharMao(x,y,objeto,rot+(objeto?0:lado*(.105+.079*sin(fase))),curva,lado)
}
function estrela(x,y,tam){
 let a=[];for(let i=0;i<10;i++)a.push([x+sin(i*PI/5)*tam*(i%2?.44:1),y-cos(i*PI/5)*tam*(i%2?.44:1)])
 p('M'+a.join('L')+'Z',V(y-tam,y+tam,'#fffac0','#da9034'),ink,1)
}
function chapeu(pol=false){
 if(pol){
  p('M-100 -105Q0 -182 100 -105L85 -70H-85Z',V(-142,-68,'#43598a','#162640'))
  b(-86,-85,172,20,az,ink,2,7);l('M-84 -75H84','#c68f42',4)
  p('M-81 -66Q0 -77 81 -66Q0 -32 -81 -66','#100f22');estrela(0,-108,19)
 }else{
  p('M-94 -70L-78 -134Q-74 -160 -35 -151Q0 -140 35 -151Q74 -160 78 -134L94 -70Z',H(-91,91,'#503323','#c89564','#5a3428'))
  b(-88,-93,176,21,'#382636');o(0,-69,141,14,'#704731',ink,3)
 }
}
function manga(x,y,u,v,cor=az){
 let a='M'+x+' '+y+'Q'+(x*1.74)+' '+(v+42)+' '+u+' '+v
 l(a,ink,55);l(a,cor,50);mao(u,v)
}
function homem(tipo,t,q=0,passo=0){
 let pol=tipo===2,sen=tipo===0,cor=pol?'#203867':sen?'#242437':'#756456'
 for(let h of [-1,1]){
  let dx=h*44+sin(passo)*h*42,dy=698-Math.max(0,h*sin(passo))*49
  l('M'+h*48+' 360L'+dx+' '+dy,'#211e2a',70)
  l('M'+h*48+' 360L'+dx+' '+dy,'#504d55',59)
  o(dx,dy+16,40,19,'#181622',ink)
 }
 corpo(sen?'senhor':'pai',t,0,0)
 if(!sen){
  p('M-35 128L0 162L35 128Q114 131 133 177L97 309L115 423H-115L-97 309L-133 177Q-114 131 -35 128Z',H(-125,125,az,cor,cor,az))
  if(pol){
   for(let k of [-1,1])for(let j=0;j<5;j++)o(k*36,195+j*46,7,7,ouro,ink)
   estrela(-71,183,19);b(-101,315,202,29,'#161323',ink);b(-15,315,30,28,ouro,ink)
   g(0,0,1,()=>chapeu(true),.02*sin(3*t))
  }else{
   p('M-55 131L0 302L55 131L0 149Z',claro)
   p('M-16 149H16L8 169L20 242L0 298L-20 242L-8 169Z','#294576')
   for(let h of [-1,1])g(0,0,h,()=>{
    p('M46 127L98 144L66 183L90 188L0 310Z','#99836c')
    o(43,1,39,33,'#ffefcf25','#493c31',3);l('M17 -8L37 -23','#ffefd8',3)
   },0,1)
   l('M-6 -3H6',ink,3)
  }
 }
 manga(-104,175,-127,373-24*sin(passo),cor)
 manga(104,175,131-102*q,365-139*q,cor)
}
function pernas(t,passo=0){
 for(let h of [-1,1]){
 let x=52*h+32*sin(passo)*h,y=699-38*Math.max(0,h*sin(passo))
 l('M'+(h*44)+' 485L'+x+' '+y,'#e9bc95',38);o(x,y,33,17,ink)
 }}
function camas(n,t,q){
 quarto();cama(105,t,true);cama(435,t,false)
 if(n!==14)g(270,351,.68,()=>homem(0,t,n===17?e(q*1.8):1))
}
function termometro(febre,q){
 let cor=febre?'#f0452c':'#52bd79',top=febre?-174:14
 g(260,385,1,()=>{
  o(11,26,38,245,'#3518183c')
  b(-26,-223,52,435,H(-26,26,'#9eb2c6','#fffff4','#d1e6ea','#7891a2'),ink,3,25)
  for(let j=0;j<34;j++)b(9,-195+j*11,j%5===0?16:7,2,az)
  let y=febre?186-(186-top)*e(q*1.65):top
  b(-11,y,19,230-y,cor,null,0,9)
  luz(0,201,91,cor+'99');o(0,201,36,36,R(-12,189,44,'#fff8c7',cor,febre?'#901b17':'#147342'),ink,3)
  l('M-16 -175V142','#ffffffaa',4)
  if(!febre||q>.45)txt(febre?'104°':'98,6°',92,top,45,claro,123,6)
 },-.10)
}
function vazia(t){
 b(211,146,150,61,'#96613f',ink,4,8);b(-18,82,206,618,'#693823',ink,6)
 b(-6,97,180,580,V(90,700,'#8abbcb','#ffefbc','#e4b368'))
 for(let j=0;j<4;j++)b(j*49,420+r(j+6)*88,49,190,'#bb7855')
 p('M-12 96L88 157V618L-12 688Z',H(-8,90,'#875039','#e5b76a'))
 o(74,400,9,12,ouro,ink)
 l('M230 385Q224 163 261 180Q296 178 292 393',claro,12)
 p('M223 355Q267 380 297 355L347 574Q259 597 171 574Z',H(178,346,'#ceb397',claro,'#a89782'))
 l('M232 444v59q28 20 53 0v-59Z','#91795f',2)
 o(261,183,9,10,ink,ouro,2)
 p('M194 183Q197 97 268 107Q326 110 331 183Z',V(115,186,claro,'#d4c6aa'))
 b(193,175,140,16,claro,ink,2,4)
 tabua(602);g(424,548,.37,()=>taca(t))
 p('M78 159L610 470V930L68 633Z','#ffe39a2f',null);luz(120,269,326,'#fff3bc78')
}
function escritorio(){
 b(-150,-150,850,1300,V(0,670,'#163631','#496859','#17272c'))
 b(25,16,265,475,'#132338','#c3a270',13)
 for(let j=0;j<26;j++)b(42+220*r(j),44+420*r(j+57),6,10,ouro)
 b(145,10,12,495,'#ae7c4b');b(21,235,272,13,'#ae7c4b')
 b(296,-100,330,798,'#40252a',ink,8)
 for(let j=0;j<4;j++){
  for(let i=0;i<10;i++){
   let x=304+i*27,y=122+j*141,h=85+41*r(88+i+21*j)
   b(x,y-h,26,h,['#a45036','#294345','#785338','#47537b','#8e3441'][(i+j*3)%5],ink,1,2)
   b(x+3,y-22,20,4,ouro);b(x+3,y-h+11,20,3,ouro)
  }
  b(291,122+j*141,339,12,'#734030',ink)
 }
 luz(76,103,371,'#ffd2854a')
}
function mapa(t,progresso){
 b(-174,-246,348,492,'#72462f',ink,5,6)
 b(-163,-236,326,472,H(-163,156,'#d1bf9d','#fff0c9','#d5c199'))
 for(let j=0;j<24;j++)l('M-153 '+(j*19-215)+'l306 19','#87695156')
 for(let j=0;j<10;j++)l('M'+(j*34-158)+' -223l13 443','#72604144')
 p('M-134 -217L-69 225H-24L-97 -218Z M-44 -218L0 -63L48 24L65 224H99L77 17L31 -218Z','#9dbba9',null)
 sinal('NOVA YORK',0,-207,20)
 const pontos=[[-106,-147],[29,-163],[124,-97],[100,72],[57,157],[-38,192],[-116,96],[-106,-147]]
 for(let j=0;j<7;j++){
  let [x,y]=pontos[j],[a,d]=pontos[j+1],v=e(progresso*7-j)
  l('M'+x+' '+y+'L'+(x+(a-x)*v)+' '+(y+(d-y)*v),'#ac3027',4)
 }
 for(let [x,y] of pontos.slice(0,7))g(x,y,1,()=>{
  b(-17,-4,34,26,claro,ink);p('M-21 -4L0 -21L21 -4Z','#b8362b');b(-5,6,10,15,ink)
  o(0,-22,7,7,'#e95636',ink)
 })
 b(-64,-74,128,151,'#895434',ink,3);b(-58,-68,116,139,'#e6c18b')
 g(0,-6,.37,()=>cabeca('mary',0));sinal('A COZINHEIRA',0,55,14,ink,112)
}
function investigacao(n,t,q){
 escritorio()
 if(n===19||n===20){
  g(126,311,.79,()=>mapa(t,0))
  g(388,365,.89,()=>homem(1,t,.89+.1*sin(t*5)))
  tabua(572);g(81,613,.54,()=>chapeu())
  for(let i=0;i<4;i++)b(269+i*8,588-i*8,199,14,papel,ink)
 }else if(n===22){
  g(323,116,1.3,()=>homem(1,t,.3));tabua(396)
  for(let k=0;k<6;k++)b(58+11*k,418-9*k,342,140,papel,ink,2,4)
  for(let k=0;k<4;k++)b(134,388+26*k,286,3,'#a6936a69')
  let u=e(q*5-1.3)
  if(u>0)g(276,445,1.35-.35*u,()=>alpha(u,()=>{b(-130,-28,260,56,null,'#ae3426',5,3);sinal('FEBRE TIFOIDE',0,0,36,'#ae3426',247)}),-.095)
 }else{
  g(270,319,1.15,()=>mapa(t,n===21?q*.81:.81+.19*e(q*1.8)))
  tabua(603);g(163,686,.72,()=>chapeu())
 }
}
function colher(t,q,raio){
 let a=raio?0:e(q*2.4)-e(q*2.6-1.61)
 g(270,325,.78,()=>{
  pernas(t);corpo('mary',t,0,.4+.6*a);braco(-109,171,-155,345,-178,254);mao(-155,345)
  let x=158-45*a,y=272-97*a
  braco(101,164,x,y,214,288)
  mao(x,y,()=>{
   l('M18 18L-112 -110','#352a24',15);l('M18 18L-112 -110','#c9d9e9',10)
   o(-112,-111,28,13,metal(),ink,2)
   if(!raio&&q<.58)o(-111,-121,21,15,'#ffdd9e',ink)
  })
 })
 if(raio){
  let v=e((q-.12)*1.9)
  alpha(v,()=>{
   b(-100,-100,760,1200,'#051744d1')
   luz(274,480,230,'#295ed99c')
   l('M270 418V592','#a2eaff75',8)
   for(let i=0;i<6;i++)for(let h of [-1,1])g(270,441+i*17,h,()=>l('M0 0Q111 -26 103 36Q79 58 11 19','#8ed8e294',3),0,1)
   luz(302,548,108,'#80ff6899')
   for(let i=0;i<13;i++)germe(300+37*sin(i*11+t),548+30*cos(i*4+t),.44,i+t,t)
  })
 }
}
function lente(n,t,q){
 b(-140,-130,840,1240,R(215,380,540,n===29?'#45665c':'#081918','#030509'))
 if(n===29){
  p('M160 628H408Q449 612 384 587L315 552L226 582Z',metal(),ink,4)
  l('M259 591Q500 518 301 271',ink,61);l('M259 591Q500 518 301 271','#718495',55)
  l('M259 591Q500 518 301 271','#c9c9be',10)
  b(125,484,298,26,metal(),ink,4,7)
  b(189,472,152,12,'#b7f1e4',ink)
  l('M214 288L322 318',ink,48);l('M214 288L322 318','#b8a88a',38);g(257,428+21*e(q*2),1,()=>{
   b(-20,-315,40,300,metal(),ink)
   b(-39,-264,78,208,H(-39,39,'#986027','#ffe9a0','#b2792c'),ink,3,7)
   for(let y of [-321,-274,-70,-23])b(-38,y,76,21,metal(),ink,3,5)
  },-.34)
  o(345,333,34,34,metal(),ink,4);o(345,333,14,14,ink)
  luz(258,468,106,'#93ff6ab6');o(258,471,14+8*sin(q*PI),5,'#99fa6d')
 }else{
  let lente=n===30
  if(lente){o(270,407,228,228,metal(),ink,7);o(270,407,215,215,R(263,400,220,'#ffffd3','#b4e18f','#17383b'),ink,8)}
  else luz(270,410,240,'#69be26a3')
  for(let i=0;i<(lente?12:33);i++){
   let a=i*2.4+t*.33,d=18+Math.sqrt(r(i+34))*123*(.65+q*.4)
   germe(270+cos(a)*d,408+sin(a)*d,lente?.96:.7+.2*sin(i),a+2*sin(t*1.5+i),t)
  }
 }
}
function norte(t){
 b(-175,-100,890,1190,'#08162e')
 for(let j=-4;j<30;j++){b(-200,42*j,990,1,'#668bc231');b(42*j,-120,1,1200,'#668bc231')}
 const costa='M-11 223L38 188L143 183L193 126L264 156L316 208L273 246L289 289L330 294L376 226L420 249L441 302L480 321L496 346L456 368L435 401L415 414L397 435L373 467L368 518L348 527L335 489L276 490L254 539L258 565L239 577L212 556L213 586L249 612L241 641L201 615L169 569L144 536L112 493L79 389L91 309L74 265L22 268L18 291L-11 277Z'
 p(costa,H(10,467,'#d7b683','#ffeab0','#fff8d5'),'#618396',7)
 p('M223 113L278 72L343 109L319 166L265 141ZM343 85L461 41L517 64L474 151L403 214L379 181Z','#eddbad','#7097ad',3)
 for(let i=0;i<4;i++)o(314+19*i,388+11*sin(i*4),13,7,'#678992')
 let a=(t*1.55)%1
 luz(415,414,82,'#8df276ed')
 alpha(1-a,()=>o(415,414,14+65*a,14+65*a,null,'#caff93',3))
 o(415,414,8,8,'#7bf370',ink,2)
 sinal('NOVA YORK',363,435,18,ink,79)
}
function fuga(n,t,q){
 let x=n===33?102-112*e(q):-10
 tabua(753)
 g(x,317+7*sin(t*19),.58,()=>{
  homem(1,t,.86,t*14);g(0,0,1,()=>chapeu(),-.04)
 })
 g(x+278,330+8*sin(t*19),.64,()=>{
  pernas(t,t*14);corpo('mary',t,0,.17,'susto')
  braco(-107,176,-190,316,-194,191);mao(-190,316)
  let v=sin(q*PI),y=159-85*v
  braco(107,174,151,y,265,197)
  mao(151,y,()=>{
   b(-14,-98,28,152,H(-14,14,'#55302b','#b8773d','#49201a'),ink,3,6)
   for(let i of [-1,1]){l('M0 -90Q'+i*22+' -90 '+i*22+' -117V-225','#30202a',11);l('M0 -90Q'+i*22+' -90 '+i*22+' -117V-225','#d8e3e9',7)}
   b(-17,-102,34,12,ouro,ink)
  },.46-.32*v)
 })
}
function predios(dia){
 b(-140,-160,820,1350,V(0,780,dia?'#c3d6d6':'#101a3c','#b57756'))
 for(let j=-1;j<4;j++){
  let x=j*181
  b(x,-104,181,737,dia?['#a85b3d','#b97c56','#a55b4b'][Math.abs(j)%3]:'#352d41',ink,3)
  for(let i=0;i<30;i++)b(x,22*i,181,1,'#ffce9b4a')
  for(let k=0;k<4;k++){
   for(let m=0;m<2;m++){
    let u=x+19+m*84,y=k*143+31
    b(u,y,57,89,dia?'#69809a':(k+m+j)%3?'#181a2a':'#face88',dia?papel:'#685d68',5)
    l('M'+(u+28)+' '+y+'v89m-28 -44h57',dia?claro:'#968692',2)
    b(u-6,y+89,69,8,dia?'#eec798':'#625165',ink)
   }
  }
 }
 b(-200,617,920,630,V(617,960,'#706769','#262531'))
 for(let i=0;i<13;i++)for(let j=-1;j<10;j++)b(88*j+43*(i%2),621+i*32,87,31,'#a8948131','#1f183335',2,5)
 if(!dia)luz(101,233,320,'#ffc06283')
}
function carruagem(){
 g(460,568,.37,()=>{
  b(-82,-101,243,150,'#f2d8a3',ink,6,22)
  for(let i of [-45,55])b(i,-84,73,74,'#a37557',ink,4)
  for(let x of [-45,103]){
   for(let j=0;j<6;j++)g(x,75,1,()=>l('M0 -53V53','#976f3a',5),j*PI/6)
   o(x,75,57,57,null,ink,10);o(x,75,12,12,ouro,ink)
  }
  l('M-80 43L-316 12',ink,11)
  for(let x of [-281,-244,-148,-118])l('M'+x+' -11l-13 67 11 67','#522e27',15)
  o(-208,-24,109,58,'#784332',ink,4)
  p('M-245 -45L-299 -150L-359 -130L-402 -49L-363 -40L-326 -73L-297 6Z','#7c4937')
  p('M-355 -129L-349 -167L-326 -130L-294 -157Q-238 -98 -228 -33L-278 -60L-314 -124Z','#342025')
  o(-352,-97,6,6,ink);l('M-389 -69L-359 -48L-105 -29',ouro,5)
  l('M-115 -41Q-71 -18 -84 65',ink,18)
 })
}
function policia(n,t,q){
 let rua=n>=37
 predios(rua)
 if(rua)carruagem()
 let passo=rua?t*9:0
 g(n===37?-49:0,0,n===37?.74:1,()=>{
 for(let h of [-1,1]){
  let x=270+h*(rua?132:88)
  g(x,311+5*sin(passo+h),.594,()=>{
   homem(2,t,rua?0:(n===36&&h<0?e(q*2):0),passo)
   if(h>0)b(-22,233,44,8,ouro,ink)
  })
 }
 if(rua){
  g(270,334+6*sin(passo),.555,()=>{
   pernas(t,passo);corpo('mary',t,0,.12,'presa')
   for(let h of [-1,1]){
    braco(h*105,164,h*129,323,h*162,248);mao(h*129,323)
    l('M'+h*240+' 165Q'+h*238+' 289 '+h*135+' 237','#203867',56)
    mao(h*135,237)
   }
  })
 }else b(-98,-102,850,1220,'#0c113334')
 },0,1)
}
function silhueta(t,noite){
 b(-100,-150,810,1280,V(-60,501,noite?'#0b1436':'#84607b',noite?'#542c47':'#ffd18b'))
 for(let i=-5;i<32;i++){
  let x=i*23,h=72+r(i+51)*141
  b(x,349-h,26,h,noite?'#1c2039':'#775267')
  for(let j=0;j<h/17-1;j++)for(let k of [3,13])if(r(i*j+k)>.32)b(x+k,357-h+j*16,4,7,noite?'#ffb99592':'#ffd5a5af')
 }
 b(-128,345,810,860,V(345,900,noite?'#263052':'#7894ac','#101b30','#0c0d1b'))
 for(let i=0;i<169;i++)b(r(i+16)*710-96+12*sin(t+i),355+r(i+53)*636,15+31*r(i+3),2,'#c9c3ab38')
}
function ilha(n,t,q){
 let noite=n===54
 silhueta(t,noite)
 p('M-54 539Q194 471 484 514L624 560Q310 592 -7 573Z',V(495,588,'#667541','#203528','#ab8155'))
 for(let j=0;j<19;j++)o(j*36-59,497+11*sin(j),43,34,R(j*36-75,472,47,'#627341','#203626'))
 for(let [x,y,s] of [[175,518,.71],[413,503,1.13]])g(x,y,s,()=>{
  b(-83,-101,166,108,'#bc8d64',ink,3);b(38,-147,20,42,ink)
  p('M-103 -100L0 -153L103 -100Z','#854036')
  for(let i of [-58,-26,26,58])b(i-9,-77,18,26,noite?'#594649':papel,ink,2)
  b(-14,-43,28,49,ink)
 })
 if(noite){
  b(-100,-145,850,1300,'#09092291');luz(156,472,87+16*e(q),'#ffc477c7');b(151,463,12,18,'#fff4bc')
 }else g(35+269*q,622+4*sin(t*7),.77,()=>{
  for(let j=0;j<4;j++)l('M-163 '+(8+j*7)+'l189 -4','#dfecf563',2)
  p('M-76 -17H103L69 19H-52Z','#7e452c')
  b(-51,-39,91,24,papel,ink);b(-19,-75,14,35,ink)
  for(let i=0;i<3;i++)o(-29+i*23,-27,6,6,az)
  for(let j=0;j<3;j++)o(-14-14*j,-83-10*j,10+3*j,9,'#eee5da7a')
 })
}
function janela(n,t,q){
 let velha=n>54
 b(-305,-280,1160,1560,R(152,301,590,'#795539','#281b21','#0e1019'))
 for(let i=-3;i<10;i++)b(i*81,-135,2,1200,'#130d1788')
 b(-14,61,318,442,'#664332',ink,9,4)
 clip('M0 74H290V486H0Z',()=>{
  g(-37,-37,.93,()=>silhueta(t,true))
  b(-24,393,396,134,'#344a35')
  b(43,316,138,99,'#be8354',ink);p('M27 317L104 279L193 317Z','#673837')
  for(let x of [58,102,146])b(x,339,17,28,ouro)
  if(n===42){
   b(0,74,301,420,'#bad5f75f')
   for(let i=0;i<186;i++)o(r(i)*313+12*sin(t+i),74+(r(i+76)*420+t*(44+42*r(i+18)))%420,1+r(i)*3,2+r(i)*2,'#fffffff1')
  }
 })
 for(let x of [-4,142,288])b(x,71,9,417,'#edd5a7')
 for(let y of [70,261,482])b(-3,y,304,10,'#d5b286')
 b(-18,492,344,19,'#a36d49',ink,4);luz(123,229,276,'#ffefc52b')
 g(357,401,.85,()=>{
  pernas(t);corpo('mary',t,0,0,velha?'idosa':'janela')
  for(let h of [-1,1]){braco(h*106,175,h*118,365,h*163,245);mao(h*118,365)}
  if(velha)for(let h of [-1,1])g(0,0,h,()=>{l('M32 21Q65 27 76 14M62 11l13 -4M39 43q10 9 8 25','#945548ad',1.4)},0,1)
 })
 b(-200,-180,1030,1530,'#110e2526')
}
function documento(n,t,q){
 tabua(-169);luz(231,339,393,'#ffc37277')
 if(n===41){
  let f=q*3.65,j=Math.min(3,Math.floor(f)),u=f-j
  function folha(ano){
   b(-140,-158,280,316,V(-158,158,'#ffe7b8','#fff7dd','#d3ae7e'),ink,3,6)
   b(-140,-158,280,65,'#a63326',ink);sinal('MARÇO DE',0,-125,32,claro)
   sinal(String(ano),0,14,99,ink,253)
   for(let i=-2;i<=2;i++)o(i*49,108,4,4,'#9c6735')
  }
  g(270,395,1,()=>folha(1907+Math.min(3,j+1)))
  if(j<3)g(270-270*e(u),395-513*e(u),1,()=>folha(1907+j),-.91*e(u))
 }else if(n===43){
  b(68,118,416,509,'#180e13a4',ink)
  b(59,109,416,509,H(60,474,'#cfb583','#fff5d6','#f1d8a6'),ink,3)
  b(72,124,390,480,null,'#865229',2)
  sinal('DEPARTAMENTO DE SAÚDE',268,178,26,ink,352);b(88,208,361,3,ink)
  for(let [i,s] of ['Eu, Mary Mallon,','prometo que','NUNCA mais','trabalharei como cozinheira.'].entries())sinal(s,268,270+i*54,i===2?43:29,i===2?'#a33222':ink,361)
  b(100,558,324,2,ink)
  let a=e(q*1.32),pts=[]
  for(let j=0;j<=a*102;j++)pts.push([124+j*2.67,531+12*sin(j*.45)-25*Math.pow(Math.max(0,cos(j*.3)),4)])
  if(pts.length>1)l('M'+pts.join('L'),'#2e385a',3)
  if(a<1)g(...pts.at(-1),1,()=>{p('M0 0L-11 -28H11Z',ouro);b(-9,-217,18,190,az,ink,2,6);b(-9,-49,18,7,ouro)},-.6)
 }else if(n===45){
  b(41,232,458,307,H(41,500,'#dab97b','#fff1c7','#ddbc82'),ink,4)
  sinal('PROCURA-SE COZINHEIRA',270,283,32)
  b(63,312,411,2,ink);sinal('Nome:',113,354,26)
  b(118,437,326,2,ink);sinal('Ref.: nenhuma',159,488,24)
  sinal('Mary Brown'.slice(0,Math.ceil(e(q*1.41)*10)),276,397,49,az,321)
 }else{
  b(156,244,218,331,metal(),ink,6,13)
  for(let i of [182,347])for(let j of [268,550]){o(i,j,9,9,'#857c73',ink);l('M'+(i-4)+' '+(j+4)+'l8 -8',ink,3)}
  o(266,395,45,45,ink);p('M251 403L242 492H289L279 405Z',ink)
  g(266,395,1,()=>{
   l('M0 0H174',ink,30);l('M0 0H174','#e7ac48',24);l('M0 -6H178','#fff1a2',5)
   o(200,0,49,49,metal(),ink,3);o(200,0,41,41,'#f4bf5b',ink);o(200,0,24,24,'#201723')
  },-e((q-.07)*1.41)*PI/2)
 }
}
function termo(t){
 escritorio();g(123,332,.71,()=>{corpo('senhor',t,0,0);manga(-101,165,-115,355);l('M98 170L109 260',az,55)})
 g(407,337,.79,()=>{corpo('mary',t,0,.1);braco(112,174,101,278,190,232);mao(101,278);braco(-107,180,-155,291,-185,208)})
 tabua(556);g(266,513,.53,()=>{
  b(-133,-155,266,321,papel,ink,3)
  sinal('DEPARTAMENTO DE SAÚDE',0,-115,17,ink,236)
  for(let i=0;i<6;i++)b(-94,-80+29*i,188,3,'#81684486')
  l('M-67 103q26 -42 28 -2t31 -13t26 15l52 -5',az,4)
  mao(-131,44);mao(131,44)
 })
}
function volta(n,t,q){
 g(260,276,1,()=>{
  corpo('mary',t,0,n===52?1-e(q*2):.91,n===46?'pisca':'')
  if(n!==52){
   braco(101,171,166,234,181,244);mao(166,234)
   const x=-116+36*sin(t*6)
   braco(-107,168,x,134,-214,216)
   mao(x,134,()=>{l('M0 -24L'+(-172-x+20*sin(t*6))+' 161',ink,19);l('M0 -24L'+(-172-x+20*sin(t*6))+' 161','#aa652d',15)})
  }
 })
 tabua(572)
 if(n===52)return
 g(92,580,1,()=>{
  o(0,0,109,17,'#190c1855')
  for(let h of [-1,1])o(h*98,-71,24,14,null,ink,8)
  p('M-96 -115H96L81 -6Q0 22 -81 -6Z',H(-98,99,'#733219','#fbab54','#cc6d32','#542628'),ink,3)
  o(0,-113,96,14,'#e79947',ink)
  o(0,-110,89,11,'#ffe394')
  l('M'+(31+30*sin(t*6))+' -111l2 -10','#a96531',12)
  for(let j=0;j<9;j++){let u=(t*.88+j/9)%1;alpha(.4*(1-u),()=>luz(24*sin(j*2+t*3),-128-u*175,22+u*39,'#fffef4bb'))}
 })
 for(let j=0;j<4;j++)g(233+82*j,558,.25,()=>taca(t,false,false))
}
function enfermaria(n,t,q){
 b(-123,-138,868,1315,V(0,560,'#c8d8cf','#ffffff','#b8d4c7'))
 for(let j=0;j<3;j++){
  b(21+185*j,18,135,316,'#fffefa','#acbdb7',7)
  b(83+185*j,20,7,315,'#d2ded8');b(23+185*j,134,133,7,'#d2ded8')
 }
 b(-100,565,840,644,V(565,1124,'#b1a79f','#483b38'))
 for(let k=0;k<9;k++){b(-95,566+k*k*8,804,3,'#5d58544c');l('M270 312L'+(k*222-579)+' 999','#4d444448',2)}
 for(let i=0;i<3;i++)g(77+i*193,n===51?313:196,.51,()=>g(0,-464,1,()=>cama(0,t,false,i===1?'fita':'mulher')))
 if(n!==51)g(270+(n===49?81*(q-1):0),354+4*sin(t*8),.65,()=>{
  pernas(t,t*7);corpo('mulher',t,0,0,'enfermeira')
  p('M-35 129L0 168L35 129Q124 125 138 192L97 308L148 557H-148L-96 308L-138 192Q-125 130 -35 129Z',H(-148,148,'#aca295','#fffbee','#d8d6ce'))
  b(-102,285,204,24,claro,ink);b(-44,372,88,83,null,'#897861',3,12)
  manga(-105,175,-121,335,'#eee8d8');manga(104,175,68,210+19*sin(t*6),'#eee8d8')
  b(-82,-117,164,54,claro,ink,2,10);b(-8,-111,16,42,'#b03937');b(-21,-98,42,16,'#b03937')
 })
 for(let i of [-1,1])g(270+i*163,512,.69,()=>{
   g(0,-464,1,()=>cama(0,t,false,i===-1?'fita':'mulher',n===51))
   if(n===51){
    b(-133,-110,266,438,V(-110,328,claro,'#bac4bc'),ink,2,17)
    l('M0 -10Q26 41 0 124','#467456',7)
    p('M8 83Q-67 79 -82 22Q-11 16 8 83M7 86Q23 16 88 23Q71 75 7 86Z','#497e52')
    for(let j=0;j<8;j++)g(0,-16,1,()=>o(0,-31,16,35,'#fffdf5','#aaa9a1',2),PI*j/4)
    o(0,-16,14,14,ouro)
   }
 })
 if(n===51)b(-150,-120,895,1230,'#12233752')
}
export function historia(n,t,q){
 tempo=t
 if([14,17,18].includes(n))camas(n,t,q)
 if(n===15){quarto();tabua(620);termometro(true,q)}
 if(n===16)vazia(t)
 if(n>=19&&n<=23)investigacao(n,t,q)
 if([24,25,27].includes(n))colher(t,n===24?0:q,n===27)
 if(n===26)termometro(false,q)
 if(n>=28&&n<=30)lente(n,t,q)
 if(n===31||n===32)norte(t)
 if(n===33||n===34)fuga(n,t,q)
 if(n>=35&&n<=38)policia(n,t,q)
 if(n===39||n===54)ilha(n,t,q)
 if([40,42,55,56].includes(n))janela(n,t,q)
 if([41,43,45,53].includes(n))documento(n,t,q)
 if(n===44)termo(t)
 if([46,47,48,52].includes(n))volta(n,t,q)
 if([49,50,51].includes(n))enfermaria(n,t,q)
}

import {PALETA as P} from './estilo.js'
import {THREE} from '../../nucleo/core.js'
export let c
export function usar(ctx){c=ctx;c.lineCap='round';c.lineJoin='round'}
const {sin,cos,PI}=Math,ink=P.tinta
export const sat=x=>Math.max(0,Math.min(x,1)), ease=x=>sat(x)**2*(3-2*sat(x)), rnd=i=>(sin(i*578.45)*83473%1+1)%1
export function grupo(x,y,s,f,a=0,sy=s){c.save();c.translate(x,y);c.rotate(a);c.scale(s,sy);f();c.restore()}
export function alpha(v,f){c.save();c.globalAlpha*=sat(v);f();c.restore()}
function grad(g,cols){cols.forEach((v,i)=>g.addColorStop(i/(cols.length-1),v));return g}
export const V=(a,b,...cols)=>grad(c.createLinearGradient(0,a,0,b),cols),H=(a,b,...cols)=>grad(c.createLinearGradient(a,0,b,0),cols),R=(x,y,r,...cols)=>grad(c.createRadialGradient(x,y,0,x,y,r),cols)
function draw(f,k,w,p){if(f){c.fillStyle=f;p?c.fill(p):c.fill()}if(k&&w){c.lineWidth=w;c.strokeStyle=k;p?c.stroke(p):c.stroke()}}
export function path(d,f,k=ink,w=1.65){draw(f,k,w,new Path2D(d))}
export function line(d,k=ink,w=1.6){path(d,null,k,w)}
export function oval(x,y,a,b,f,k=null,w=1.5){c.beginPath();c.ellipse(x,y,a,b,0,0,2*PI);draw(f,k,w)}
export function box(x,y,a,b,f,k=null,w=1.6,r=0){c.beginPath();c.roundRect(x,y,a,b,r);draw(f,k,w)}
export function glow(x,y,r,col){oval(x,y,r,r,R(x,y,r,col,col.slice(0,7)+'00'))}
export function clip(d,f){c.save();c.clip(new Path2D(d));f();c.restore()}
export function label(t,x,y,size,col,max=510,w=6,font='Poppins'){
 c.save();c.font='800 '+size+'px '+font;c.textAlign='center';c.textBaseline='middle'
 const k=Math.min(.87,max/c.measureText(t).width)
 c.translate(x,y);c.scale(k,1)
 c.strokeStyle='#1b1018';c.lineWidth=w;c.fillStyle=col
 if(w){c.shadowBlur=6;c.shadowColor='#13081199';c.shadowOffsetY=4;c.strokeText(t,0,0);c.shadowBlur=0;c.shadowOffsetY=0}
 c.fillText(t,0,0);c.restore()
}
const pele=(x,y,r)=>R(x,y,r,'#fff4da','#f4c69e','#ad6455')
const ouro=(x,y)=>H(x,y,'#8d5129','#ffd880','#fff6c0','#d89c44','#8a4725')
const aco=(x,y)=>H(x,y,'#566071','#eef6fc','#a7b6c5','#ffffff','#65768b')
const vestido=Hh=>H(-138,138,'#122746','#30558a','#5179a5','#2b5184','#112844')
function flores(d){clip(d,()=>{for(let j=0;j<12;j++)for(let i=-3;i<=3;i++)grupo(i*46+j%2*22,j*37+136,1,()=>{
 for(let l=0;l<5;l++)oval(4*cos(l*1.257),4*sin(l*1.257),2.6,2.6,'#e6dccbb0')
 oval(0,0,2.4,2.4,'#d99643');line('M4 3q8 2 7 8','#a2bdac',2)
})})}
export function cabeca(tipo,t,blush=0,sorriso=1,gesto=""){
 const mary=tipo==='mary',homem=['pai','filho','senhor'].includes(tipo),loira=mary||tipo==='fita',idoso=tipo==='senhor',hair=gesto==='idosa'?['#5d5457','#cac0b7','#faf8ef']:idoso?['#453e43','#c4b9ae','#f3e3cc']:loira?['#663415','#bb7632','#f8cc6f']:['#24131a','#593028','#ae6540']
 const [a,b,d]=hair
 if(!homem){
  oval(3,-119,52,46,R(-12,-149,77,d,b,a),ink,2)
  for(let i=0;i<6;i++)line('M-46 -112 Q0 '+(-207+i*8)+' 49 -111',i%2?d+'80':a+'97',1.8)
  oval(0,-21,105,124,H(-104,104,a,b,d,b,a),ink,2.5)
 }
 for(let k of [-1,1])grupo(90*k,10,k,()=>{oval(0,0,13,23,pele(-6,-6,32),ink);line('M2 9 Q13 -12 -2 -10','#ab5d4e',2)},0,1)
 let cara=homem?'M-89 -28 Q-92 -111 0 -109 Q92 -110 89 -28 L84 44 Q80 88 29 108 Q0 119 -29 108 Q-80 88 -84 44Z':'M-91 -24 Q-92 -110 0 -108 Q92 -110 91 -24 C90 57 41 110 0 110 C-41 110 -90 57 -91 -24Z'
 path(cara,pele(-10,-14,142),ink,2.1)
 clip(cara,()=>{for(let k of [-1,1]){
  glow(58*k,35,43,'#dd463953');alpha(blush,()=>glow(55*k,34,62,'#ec3320b8'))
  if(mary)for(let i=1;i<17;i++)oval(k*(22+46*rnd(i+2)),19+22*rnd(i),.75+rnd(i+1),1.1,'#994a358e')
 }})
 if(homem){
  path('M-89 5 C-112 -98 -69 -124 4 -126 C86 -128 105 -76 88 9 L72 -47 Q-7 -49 -55 -86 Q-79 -75 -89 5',V(-129,-43,a,b,a))
  for(let i=0;i<6;i++)line('M-64 '+(-89-i*3)+'Q-21 '+(-56-i*15)+' 78 '+(-51-i*6),d+'77',2)
 }else{
  for(let k of [-1,1])grupo(0,0,k,()=>{
   path('M-1 -100 C33 -96 83 -67 89 -6 L87 43 C114 -26 113 -122 0 -126Z',H(0,101,a,b,d,b,a))
   for(let i=0;i<8;i++)line('M3 '+(-103-2.6*i)+' Q'+(79+i*5)+' -85 '+(87+i)+' '+(-14+i*2),i%2?a+'90':d+'9c',1.5)
  },0,1)
  if(mary){
   path('M-94 -66 Q-72 -167 0 -148 Q78 -161 94 -66 Q0 -86 -94 -66',H(-90,90,'#c6b098','#fffdeb','#fff','#e3cfb0'))
   for(let i=-5;i<6;i++)line('M'+(i*12)+' '+(-146+1.28*i*i)+'q'+(i*4)+' 18 '+(i*4)+' '+(65-.62*i*i),'#bda99495',1.45)
   line('M-92 -71 Q0 -92 92 -71','#724927',6)
   for(let i=-11;i<=11;i++)oval(i*8,-73+.086*i*i,5,5,'#fffcf0','#937352',.9)
   path('M68 -69 Q36 -85 50 -96 Q69 -92 68 -69 Q72 -99 84 -86 Q83 -76 68 -69','#437958','#284a35')
   oval(68,-70,5,5,'#ffe2a2',ink)
  }else if(loira){
   line('M-92 -50Q0 -120 92 -50','#ac243a',15)
   path('M51 -89 Q24 -144 8 -108 Q12 -78 51 -89 Q103 -61 91 -102Q75 -119 51 -89','#c1324e');oval(48,-91,12,13,'#e94e54',ink)
  }
 }
 let blink=1-ease(1-Math.abs((t+({mary:.15,senhor:.85,fita:.28}[tipo]||0))%2.41-1.18)/.095)
 if(!mary && !idoso)blink*=1-ease((blush-.26)*1.5)
 for(let k of [-1,1])grupo(k*41,-1,k,()=>{
  if(gesto==="susto")glow(18,-30,38,"#d3464755")
  let sobr=gesto==="susto"?-12:gesto==='enfermeira'?10*ease((t-57.8)*2):0
  line('M-26 '+(-25+sobr)+' Q-3 -43 27 -27',a,homem?6:4)
  let abertura=blink
  if(gesto==='pisca' && k===1)abertura*=ease((Math.abs(t-54.06)-.11)*9)
  if(gesto==='presa')abertura*=ease((t-43.68)*3)+1-ease((t-43.39)*5)
  if(gesto==='febre')abertura=.37*sin(PI*sat((t-15.45)/1.31))
  glow(2,1,32,'#81382a55')
  if(abertura>.1)grupo(0,0,1,()=>{
   path('M-27 4 Q-7 -24 28 -1 Q9 22 -27 4',V(-14,12,'#c5b1a2','#fffef5','#f4ede1'),'#703f32',1.4)
   oval(-1,1,12.5,12,mary?V(-11,12,'#0d1c30','#315982','#87c5e8'):V(-12,12,'#211317','#75472b','#c28b50'),ink)
   oval(-1,1,7.4,8.3,'#140f1a');oval(-5,-4,3.5,3.5,'white');oval(4,5,1.7,1.7,'#fff')
   line('M-26 4 Q-6 -24 28 0 L33 -4','#2e171d',3.3)
   if(!homem)for(let i=0;i<5;i++)line('M'+(7+i*5)+' '+(-10+i*2)+'q'+(4+i)+' -2 '+(5+i)+' -10','#351c20',1.9)
  },0,abertura)
  else line('M-25 2q26 14 56 -4',ink,3)
  if(idoso){oval(0,0,38,32,'#ffedbc1a','#795127',4);line('M-26 -12Q-15 -27 2 -25','#ffffffaa',3)}
 },0,1-blush*.50)
 if(idoso)line('M-6 -5q6 -5 12 0','#774e21',4)
 path('M-4 9Q-6 22 -12 28Q-15 38 1 38Q17 38 12 29',V(17,37,'#fff2d810','#c26b55a6'),'#a4624c',1.8)
 oval(-6,35,3,1.8,'#793e34');oval(7,35,3,1.8,'#793e34')
 if(gesto==="susto")oval(0,62,12,17,"#842d32",ink,2)
 else grupo(0,59,.87,()=>{
 path('M-26 0Q-8 -6 0 -3Q7 -6 26 0Q0 '+(7+sorriso*34)+' -26 0',V(0,17,'#70202a','#cb473f','#773030'),'#76272a')
 if(sorriso>.5)path('M-20 1Q0 4 20 1Q0 12 -20 1','#fff4de',null)
 },-0.025)
 if(homem)path('M0 46Q-17 35 -30 49Q-40 59 -51 53Q-37 72 0 53Q39 72 51 53Q40 59 30 49Q17 35 0 46',V(40,61,a,b,a))
}
export function corpo(tipo,t,blush=0,sorriso=1,gesto=""){
 let mary=tipo==='mary',homem=['pai','senhor'].includes(tipo),cor=homem?'#212336':tipo==='fita'?'#b65765':'#6e4069'
 path('M-108 435L-91 292 Q-130 214 -135 170Q-127 134 -28 125H28Q127 134 135 170Q130 214 91 292L108 435Z',mary?vestido():H(-134,134,'#231c29',cor,cor,'#211b27'))
 if(mary){
 flores('M-95 290L-132 155Q0 100 132 155L95 290L109 435H-109Z')
 path('M-96 288H96L145 535H-145Z',H(-145,145,'#14264c','#366498','#1b3150'))
 path('M-72 292H72L103 515H-103Z',H(-98,99,'#c2b098','#fff6e0','#dbc8af'))
 line('M-46 369H46V427Q0 451 -46 427Z','#a49788',2)
 for(let i=-4;i<=4;i++)line('M'+i*16+' 309l'+i*6+' 191','#75534623',2)
 box(-95,283,190,18,'#fdf4dc',ink,2,4)
 }
 path('M-29 86L-34 133Q0 168 34 133L29 86',V(97,148,'#955042','#ffd7af'))
 if(!homem){
 for(let i=-6;i<=6;i++)oval(i*8,152-.65*i*i,6,6,'#fff4d9','#9c755b',1)
 oval(0,169,12,15,ouro(-12,12),ink)
 }else{
 path('M-51 130L0 278L51 130L0 150Z','#fffae7')
 path('M-15 150H15L9 171L19 225L0 272L-19 225L-9 171Z',tipo==='pai'?'#b13635':'#232330')
 for(let k of [-1,1])grupo(0,0,k,()=>path('M40 126L97 146L68 182L90 187L0 290Z','#39374a'),0,1)
 }
 grupo(0,2.1*sin(t*4),1,()=>cabeca(tipo,t,blush,sorriso,gesto),.026*sin(t*3))
}
export function braco(x,y,mx,my,ex,ey){
 let l='M'+x+' '+y+' Q'+ex+' '+ey+' '+mx+' '+my
 line(l,ink,64);line(l,'#254675',60);line(l,'#416a99',44)
 for(let i=0;i<6;i++){let u=i/6,v=1-u;oval(x*v*v+2*u*v*ex+mx*u*u,y*v*v+2*u*v*ey+my*u*u,5,5,'#eee6c391')}
 oval(mx,my,30,25,'#fff1db',ink)
}
export function mao(x,y,f=()=>{},rot=0,flexao=null,lado=1){
 if(flexao!==null){
  // A peça segura permanece no eixo do punho. O indicador fecha antes do mínimo.
  grupo(x,y,1,()=>{
   oval(0,0,31,27,pele(-8,-15,53),ink,2)
   f()
   c.save();c.scale(lado,1)
   for(let j=3;j>=0;j--){
    const dobra=sat(flexao+.045*(j-1))
    const h=[37,40,37,30][j]-dobra*13
    grupo(-20+j*13,-5+Math.abs(1-j)*2,1,()=>{
     box(-7,0,14,h,pele(-3,6,36),'#9b5646',1.3,7)
     line('M-4 11Q0 13 4 11','#bb775b8c',1)
     oval(0,h-7,3.7,4.5,'#ffe7cb81')
    },(1-dobra)*(.18-j*.12)+dobra*.09)
   }
   grupo(-27,-5,1,()=>{
    oval(0,0,11,22,pele(-5,-7,33),'#8b473a',1.6)
    oval(0,12,5,6,'#ffe8cf9e')
   },-1.03*flexao-.12)
   c.restore()
  },rot)
  return
 }
 grupo(x,y,1,()=>{
  oval(0,0,33,30,pele(-9,-14,52),ink,2)
  f()
  for(let i=-2;i<=1;i++)box(i*13,-4,15,28,pele(i*13+7,1,32),'#944d3c',1.15,7)
  grupo(-22,-11,1,()=>oval(0,0,12,23,pele(-4,-6,31),'#9d5944'),.83)
 },rot)
}
export function pessego(x,y,s){grupo(x,y,s,()=>{
 path('M0 -35C-52 -54 -65 13 -12 39Q0 46 12 39C64 13 51 -51 0 -35Z',R(-13,-24,70,'#fff5ba','#ffb243','#ed5e24','#b22628'),'#833722',2)
 line('M-4 -34Q24 -8 6 27','#c441206e',3)
 path('M0 -34Q8 -63 38 -52Q26 -30 0 -34','#558148','#344e2d')
 line('M-29 -11q1 -13 14 -16','#ffefaba0',5)
})}
export function taca(t,frio=false,colher=true){
 // Origem no centro da borda. Pé em y=259.
 oval(0,252,106,13,aco(-105,105),ink,2)
 path('M-13 93H13L11 222 Q16 239 88 248Q0 259 -88 248Q-16 239 -11 222Z',aco(-21,22),ink,1.8)
 oval(0,0,161,24,'#68473f','#fff3da',3)
 oval(0,-13,110,42,'#ffce86','#ae663b');for(let i of [-1,1])pessego(i*90,-27,1.36)
 if(frio)for(let i=0;i<6;i++){
 let u=(i/6+t*.67)%1
 alpha(sin(u*PI)*.29,()=>oval(7+sin(u*10)*35,-165-u*116,32+u*56,11+7*u,'#dcf5ff'))
 }
 for(let i of [-1,1]){
 let x=i*40,y=i===1?-106:-80
 oval(x,y,67,64,R(x-20,y-30,102,'#fffefa','#fff0c1','#d49551'),'#ab6d40',1.8)
 for(let j=0;j<61;j++)oval(x+(rnd(j+12)-.5)*88,y+(rnd(j+108)-.5)*80,rnd(j+4)*2+1,1.5,j%3?'#c6814066':'#ffffffb9')
 }
 path('M-160 0C-158 169 158 169 160 0 Q0 32 -160 0Z',H(-160,160,'#7b878f','#e5f3fd','#97acba','#f5ffff','#9fa9be','#74808d'),ink,2.6)
 for(let i=-6;i<=6;i++){let x=i*22;line('M'+x+' 18Q'+x+' 60 '+(x*.8)+' '+(117-i*i*1.2),'#3f475c63',2)}
 oval(0,0,160,15,null,'#fffbec',4);line('M-141 27Q-137 54 -108 74','#fffefaab',7)
 path('M6 -157Q-12 -203 -55 -188Q-38 -155 6 -157','#479158','#253f2e',2)
 line('M4 -159L-42 -185','#b2d87a',2)
 if(colher)grupo(132,-112,1,()=>{
 path('M-6 0L-9 -222Q0 -242 9 -222L6 0Z',aco(-9,9),ink,2)
 oval(0,14,23,42,aco(-26,28),ink,2.5)
 },-.66)
}
export function germe(x,y,s,a,t){grupo(x,y,s,()=>{
 glow(0,0,68,'#95ff77ae')
 for(let i=-2;i<=2;i++)line('M'+(i*4)+' -20q'+(sin(t*12+i)*18)+' -13 '+(i*5)+' -24t'+(i*5)+' -23','#adf978',2)
 box(-12,-25,24,50,H(-12,12,'#75bc46','#e1ff91','#78d140'),'#27442a',2,12)
 line('M-6 -14v16','#f9ffe6',3)
},a)}
export function balde(t,fase=11,gira=false){
 let x=62*cos(fase),y=-222+12*sin(fase)
 if(gira)braco(-143,-91,x-10,y-16,-131,y+8)
 oval(0,3,96,13,'#24151577')
 path('M-84 -161H84L72 0Q0 15 -72 0Z',H(-85,85,'#6c351d','#c47b3a','#eead62','#995126','#532b22'))
 for(let i=-5;i<=5;i++)line('M'+i*15+' -152L'+i*13+' 0','#673422',1.7)
 oval(0,-163,84,14,'#302637',ink)
 for(let i=0;i<14;i++)grupo(rnd(i+5)*138-69,-166-rnd(i+2)*9,1,()=>box(-9,-10,19,20,'#d4efff','#a2bcd6',1.4,2),rnd(i)*2)
 for(let i of [0,1,2]){let w=84-i*5;grupo(0,-156+i*67,w/84,()=>path('M-85 0Q0 14 85 0V15Q0 31 -85 15Z',aco(-85,85)))}
 box(-31,-204,62,48,aco(-32,32),ink,2,5);oval(0,-202,32,6,'#f0f7ff',ink)
 line('M0 -203V-222L'+x+' '+y,ink,10);line('M0 -203V-222L'+x+' '+y,'#c0c8d1',7)
 if(gira)mao(x,y-22,()=>box(-8,-16,16,37,ouro(-8,8),ink,1.5,5))
 else box(x-9,y-29,18,34,ouro(x-9,x+9),ink,1.6,6)
 for(let i=0;i<3;i++)oval(sin(t*2+i)*33,-240-19*i,36,10,'#e2f6ff39')
}
export function metal(){return aco(-160,160)}
export function tabua(y){box(-240,y,1020,1000,V(y,y+500,'#b36a36','#63311e','#351b1a'))
 for(let j=0;j<12;j++){
 let h=y+j*64
 box(-230,h,1020,3,'#291524a1');box(-230,h+3,1020,2,'#ffcb7c40')
 for(let i=0;i<15;i++)oval(rnd(i+j*34)*900-135,h+7+rnd(i+44*j)*49,40+rnd(i+5)*160,.5+rnd(i),i%2?'#dda26334':'#54251c29')
 }}
export function cozinha(){
 box(-400,-300,1400,1600,V(0,640,'#9f7254','#ffe2ad','#ffd89c','#80624a'))
 for(let i=-3;i<=10;i++){box(-380,i*49,1400,2,'#9a6b4342');for(let j=-5;j<10;j++)box(j*103+(i%2)*53,i*49,2,49,'#8b614a33')}
 box(-400,374,1400,305,V(374,670,'#687258','#3e473a','#1c2627'))
 for(let i=-3;i<9;i++)box(i*137,396,118,202,null,'#a2906959',6,7)
 box(-400,348,1400,32,V(348,380,'#c88652','#412121'))
 box(342,-75,323,333,'#593125');box(356,-66,304,310,V(0,240,'#95aaba','#f9cc8b'))
 for(let i=0;i<5;i++){let y=40+rnd(i+2)*116;box(356+i*58,y,56,240-y,i%2?'#873627':'#a54f30')
 for(let k=0;k<3;k++)for(let j=0;j<4;j++)box(363+i*58+k*15,y+j*20+7,8,13,'#ffda87')}
 box(468,-60,14,320,'#52352d');box(347,119,320,12,'#633f2a')
 for(let i=0;i<6;i++){let x=325+i*43;box(x,284,35,64,['#e6bf85','#912f1f','#f0d5a4','#466550'][i%4],ink,2,6);box(x+4,275,26,11,'#804f26')}
 box(-70,-150,183,480,'#493136');box(-154,290,331,370,'#332934',ink,5,15)
 box(-104,424,246,155,'#1c1421','#c58747',8,14)
 for(let i=0;i<5;i++)oval(11+i*34,353,9,9,'#fcbb63')
 for(let i=0;i<5;i++)oval(i*25,535,20,48-rnd(i)*28,'#fd6726')
 glow(48,519,207,'#ffac36ef')
 box(-140,14,470,8,'#3c2320')
 for(let i=-1;i<4;i++){let x=9+i*92,y=80+i%2*28;box(x-6,10,12,y,'#72381d')
 oval(x,y,44,45,R(x-10,y-19,70,'#ffcd77','#c26530','#6e2b21'),'#482019',4);oval(x,y,35,36,null,'#ffbb6b92',3)}
 box(-300,654,1300,600,V(651,995,'#95522f','#411b21'))
 for(let j=-6;j<=6;j++)line('M'+(270+j*94)+' 655L'+(270+j*190)+' 1150','#3b1824',3)
 glow(319,263,520,'#ffdf9f8c')
}
export function jantar(t){
 box(-120,-90,780,1300,V(0,700,'#512537','#211523','#120e1d'))
 box(105,-40,330,454,V(-30,395,'#ab5971','#efb376'),'#c28e4e',8)
 for(let i=0;i<6;i++){
 let x=110+i*54,y=104+101*rnd(i+14)
 box(x,y,53,408-y,i%2?'#4c3347':'#5b4358')
 for(let j=0;j<6;j++)for(let k=0;k<2;k++)box(x+12+k*22,y+12+31*j,9,17,'#ffd989')
 }
 box(263,0,14,410,'#915431')
 for(let i of [-1,1])grupo(270,0,i,()=>{
  path('M110 -90Q89 149 171 282Q116 337 110 580H245L199 -90Z',H(120,223,'#7f1e2f','#aa3641','#621c30','#4c1c29'))
  line('M145 279l74 -17','#eab465',14)
  box(216,72,92,146,'#3c2734','#c78a44',12)
 },0,1)
 line('M270 -60V78M190 74Q270 132 350 74','#dcaf60',6)
 for(let i=-2;i<=2;i++){box(266+i*39,43,8,44,'#fff1c7');glow(270+i*39,41,51,'#ffd377b2');oval(270+i*39,41,4,10,'#fff7ae')}
 for(let [x,y,s] of [[138,289,.74],[341,294,.74],[39,427,1.13],[501,427,1.13]])grupo(x,y,s,()=>{
 box(-74,-120,148,322,'#552320','#311421',6,58)
 box(-57,-102,114,225,'#962e38','#bd7d40',4,48)
 for(let j=0;j<4;j++)for(let i=0;i<3;i++)oval(i*29-28,-49+38*j,4,5,'#e6ac64')
 })
}
export function mesa(t,acesa){
 path('M169 415H371L678 843H-138Z',V(415,843,'#ffefcd','#dfc49a','#c5a883'))
 for(let i=-4;i<=4;i++)line('M'+(270+i*24)+' 416L'+(270+i*92)+' 840','#846a5838',2)
 box(-104,810,769,315,V(810,1040,'#f7d8ab','#875e46'),ink)
 for(let i=-8;i<=38;i++)box(i*18,812,16,270,H(i*18,i*18+16,'#6c3c291c','#fffadd17','#49231740'))
 for(let x of [225,315]){
 oval(x,453,19,5,ouro(x-14,x+16));box(x-6,366,12,87,'#fff2c4','#a87551')
 line('M'+x+' 366v-9',ink,2)
 if(acesa){glow(x,346,92,'#fdab33d0');oval(x,351,6+sin(t*9),13,'#fffeda')}
 }
 for(let [x,y,s] of [[269,458,.24],[155,600,.35],[385,600,.35]])grupo(x,y,s,()=>{oval(0,262,160,26,'#2c1b2855');taca(t,false,false)})
}
export function quarto(){
 box(-100,-120,740,1320,V(-35,750,'#a0bec5','#e1e8de','#9b9b88'))
 box(172,6,338,344,V(0,325,'#89c7e2','#f0f4d2','#4688a6'),'#fcf5df',19)
 box(182,203,318,137,'#4381a0')
 path('M373 181L430 75V181Z','#fff3de',null);path('M390 187H480L463 210H411Z','#83452f')
 box(327,4,20,348,'#fef5de');box(170,148,330,19,'#fef9e9')
 box(-90,403,800,330,'#b0a289');tabua(717)
 glow(326,96,479,'#fffcd99f')
}
export function cama(x,t,homem,tipo="mulher",vazio=false){
 grupo(x,464,.88,()=>{
 oval(0,407,163,28,'#3b20236a')
 for(let a of [-1,1])box(a*115-11,285,22,132,'#4d2922',ink)
 box(-141,-216,282,556,V(-220,-42,'#c08344','#753d27','#4c201c'),ink,3,61)
 box(-136,-164,272,513,'#fff0cc',ink,3,18)
 box(-115,-136,230,248,R(0,-20,156,'#fffefa','#eee8d2','#cfb999'),'#c1ab89',3,26)
 if(!vazio)grupo(0,2+4*sin(5*t),.87,()=>cabeca(homem?'filho':tipo,t,.25+.74*ease((t-14.13)*2.2),0,homem&&t>=15.45?'febre':''))
 grupo(0,4*sin(5*t),1,()=>{
 box(-138,107,276,270,H(-138,138,'#652632','#af4843','#bc5448','#8d2a32','#5f1e29'),ink,2,15)
 for(let k=0;k<8;k++){box(-135+k*38,114,5,254,'#ffceb56b');box(-136,110+k*36,272,5,'#efc6a885')}
 box(-139,90,278,48,V(90,139,'#fff9e8','#e6d1b3'),'#916d59',2,12)
 })
 })
}
export function objeto(x,y,s){
 let no=new THREE.Group();no.position.set(x,y,0);no.scale.setScalar(s);return no
}

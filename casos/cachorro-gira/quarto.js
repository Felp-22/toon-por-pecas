// Cabeceira, travesseiros e colcha. Coordenadas do desenho em milímetros.
import { THREE, rnd, setSeed } from '../../nucleo/core.js';
import * as A from './pecas.js';
import { T, bola, cor, luz, risco, tela, sin, cos } from './ilustracao.js';
function caixa(c,x,y,w,h,r,f){
 c.beginPath();c.roundRect(x,y,w,h,r);c.fillStyle=f;c.fill()
}
function sombra(c,forca='#3919208c',n=25){c.shadowColor=forca;c.shadowBlur=n;c.shadowOffsetX=n*.29;c.shadowOffsetY=n*.56}
function almofada(c,k){
 c.save();c.translate(k*365,264);c.rotate(.037*k);
 sombra(c,'#3d304a66',31);
 caixa(c,-328,-176,656,358,72,cor(c.createLinearGradient(0,-176,0,182),'#fffefa','#fffdf7','#d9dce2','#afadbf'));sombra(c,'transparent');
 c.strokeStyle='#fffbe9';c.lineWidth=4;c.beginPath();c.roundRect(-313,-158,624,320,64);c.stroke();
 for(let i=0;i<20;i++){
  c.save();c.rotate(Math.PI*(i%2));c.translate(rnd()*460-230,-156);c.rotate(.7*rnd()-.35);
  bola(c,0,39,9,62,cor(c.createLinearGradient(-9,0,9,0),'#73627c00','#70698417','#ffffff00'));c.restore()
 }
 bola(c,0,20,248,151,luz(c,0,3,231,'#524258aa','#62586900'));
 c.restore()
}
function pessoa(k){
 const c=tela(516,528);c.scale(1.5,1.5);c.translate(172,179);
 const longo=k<0;
 const pele=longo?['#ffe1bc','#f0ab85','#ba6450']:['#e9ac82','#c07753','#843e32'];
 const cabelo=longo?['#976040','#592c23','#2d191f']:['#554143','#302029','#1b1420'];
 sombra(c,'#35213792',19);
 bola(c,0,-16,longo?129:109,longo?147:124,luz(c,0,-16,151,...cabelo));sombra(c,'transparent');
 for(let i=0;i<420;i++){
  const a=rnd()*T,r=.79+rnd()*.21;
  bola(c,(longo?126:106)*r*cos(a),-15+(longo?142:121)*r*sin(a),rnd()*14+3,1.4,i%3?'#ffcf9224':'#0d080d40',a+Math.PI/2)
 }
 for(const j of [-1,1]){
  bola(c,j*94,33,18,29,luz(c,j*94,33,28,...pele));
  bola(c,j*95,34,8,14,'#8d393666')
 }
 bola(c,0,23,97,114,luz(c,0,13,128,...pele));
 if(!longo){
  risco(c,'M-96 9 Q-82 113 -40 85 Q0 69 40 85 Q82 113 96 9 Q87 133 0 139 Q-86 132 -96 9','#5a2f2ebb');
  for(let i=0;i<440;i++){const X=(rnd()-.5)*160,Y=86+rnd()*59;if((X/98)**2+((Y-20)/115)**2<1)bola(c,X,Y,.88,1.95,'#29182166',-.23)}
 }
 for(const j of [-1,1]){
  c.save();c.scale(j,1);
  bola(c,63,57,30,23,luz(c,63,57,31,'#e9534c73','#d7504a00'));
  risco(c,'M19 8 Q41 -8 67 6',cabelo[1],longo?5:9);
  risco(c,'M21 31 Q40 53 61 30','#45222a',6);
  if(longo)risco(c,'M56 34 L66 34 M52 38 L58 43','#45222a',3);
  c.restore()
 }
 risco(c,'M-3 34 Q-5 47 -11 56 Q-4 64 6 59','#8c342e94',4);
 risco(c,'M-6 46 L-8 52','#ffefd78c',3);
 if(longo)risco(c,'M-18 85 Q-1 99 18 84','#913c3e',5);
 else bola(c,0,91,12,9,'#47212d');
 c.save();sombra(c,'#562b3070',9);
 const topo=longo?'M-100 43 Q-124 -51 -72 -98 C-24 -142 76 -115 93 -55 Q114 -27 98 48 Q76 2 49 -35 Q11 -10 -66 -16 Q-85 -9 -100 43':'M-96 13 Q-115 -93 -57 -108 Q37 -147 90 -71 Q113 -40 94 15 Q80 -41 53 -50 Q-4 -32 -58 -52 Q-88 -39 -96 13';
 risco(c,topo,luz(c,-12,-74,113,...cabelo));sombra(c,'transparent');c.clip(new Path2D(topo));
 for(let i=0;i<185;i++){
  const X=rnd()*239-120;
  risco(c,'M'+X+' -135 q'+(X*.8)+' 64 '+(X*.25-19)+' 133',i%3?'#ffcb881e':'#170d1655',1+rnd()*2)
 }
 c.restore();return c.canvas
}
function colcha(c){
 const tecido=tela(1600,1580),im=tecido.createImageData(1600,1580);
 // Duas elevações por baixo do pano e um vale no centro. Nervuras de costura em losangos.
 for(let j=0;j<1580;j++)for(let i=0;i<1600;i++){
  const x=i-800,y=j+.00005*x*x+11*sin(x*.012+j*.009);
  const a=(Math.abs(x)-363-24*sin(j*.006))/(215-.027*j);
  const sombra=.29*Math.exp(-a*a)*(.57-1.65*a*Math.sign(x))*(1-.61*j/1580)-.14*Math.exp(-x*x/27700);
  const d1=cos((x+y)*.022),d2=cos((x-y)*.022);
  const nervura=.017*(d1+d2)-.048*(Math.pow((1-d1)/2,18)+Math.pow((1-d2)/2,18));
  const dobra=Math.exp(-Math.pow((Math.abs(x)-170)/150,2))*.055*sin(y*.034+Math.abs(x)*.008);
  const luz=.91+sombra+nervura+dobra+.021*cos(x*.029+sin(y*.011))+.09*(rnd()-.5)-.26*Math.pow(Math.abs(x)/800,12)-.29*Math.pow(j/1580,33);
  const p=(j*1600+i)*4;im.data[p]=206*luz;im.data[p+1]=94*luz;im.data[p+2]=64*luz;im.data[p+3]=255;
 }
 tecido.putImageData(im,0,0);
 c.save();c.beginPath();c.roundRect(-800,426,1600,1574,40);c.clip();
 c.drawImage(tecido.canvas,-800,426);
 for(let i=0;i<82;i++){
  c.save();const k=i%2?1:-1;c.translate(k*(rnd()*500+199),rnd()*1450+485);c.rotate((rnd()-.5)*.95);
  c.scale(.4+rnd(),.55+rnd());
  bola(c,0,0,129,14,cor(c.createLinearGradient(0,-14,0,14),'#5f110c00','#5a0d1226','#ffbc951c','#ffccaa00'));c.restore()
 }
 c.strokeStyle='#ffdfac89';c.lineWidth=2;c.setLineDash([11,9]);c.beginPath();c.roundRect(-779,447,1558,1532,29);c.stroke();
 c.restore();c.save();sombra(c,'#4f131a80',22);
 risco(c,'M-799 384 Q-544 349 -332 392 Q-88 428 233 389 Q480 356 799 388 L799 519 Q539 482 259 514 Q0 548 -349 512 Q-587 484 -799 525Z',cor(c.createLinearGradient(0,371,0,542),'#c8bdba','#fff8e5','#ffefd3','#c89881'));
 c.restore();
}
export const formaOsso='M-76 -31 C-96 -77 -154 -40 -127 0 C-154 40 -96 77 -76 31 Q0 27 76 31 C96 77 154 40 127 0 C154 -40 96 -77 76 -31 Q0 -27 -76 -31Z';
export function pintar(cena){
 setSeed(872);
 const c=tela(1960,2390);c.translate(980,175);
 sombra(c,'#160c0fd9',84);caixa(c,-847,-62,1694,2116,76,'#402221');sombra(c,'transparent');
 caixa(c,-841,-93,1682,2129,70,cor(c.createLinearGradient(-841,0,841,0),'#683d2c','#b8784e','#5c3123'));
 for(let i=0;i<150;i++){const y=rnd()*129-87;risco(c,'M-810 '+y+' q450 '+(rnd()*34-17)+' 900 0 t720 0',i%2?'#41111434':'#ffd9a733',rnd()*2)}
 caixa(c,-804,0,1608,2014,49,'#dacdb9');
 for(let k of [-1,1])almofada(c,k);
 colcha(c);
 c.save();c.translate(-525,1788);c.rotate(.47);c.scale(.72,.72);sombra(c,'#4c1a18b3',15);
 risco(c,formaOsso,cor(c.createLinearGradient(0,-46,0,50),'#fff6c9','#fffadd','#caa688'));c.restore();
 c.save();c.translate(520,1762);sombra(c,'#441119b3',16);
 bola(c,0,0,51,51,luz(c,-4,-4,58,'#faffaa','#c5dc3f','#657922'));sombra(c,'transparent');
 risco(c,'M-26 -43 Q3 2 -26 43 M25 -43 Q-2 6 25 43','#fff8d5',5);c.restore();
 function plano(img,w,h,x,y,ord){
  const tex=new THREE.CanvasTexture(img);tex.colorSpace=THREE.SRGBColorSpace;
  const p=A.quad(w/1000,h/1000,A.mat(tex),ord,cena);p.position.set(x/1000,-y/1000,0);return p
 }
 plano(c.canvas,1960,2390,0,1020,5);
 const rostos=[-1,1].map(k=>plano(pessoa(k),344,352,k*365,222,7));
 return t=>rostos.forEach((p,i)=>{p.rotation.z=(1-2*i)*.13+.014*sin(t*1.9+i);p.position.y=-.222+.004*sin(t*(1.8+i*.25));p.scale.setScalar(1+.009*cos(t*2+i))})
}

// Pose de costas. Peças independentes para que peito, coleira, língua e patas acompanhem o fôlego.
import {rnd,setSeed} from '../../nucleo/core.js';
import {x,bola,luz,cor,risco,tela,s,T,sin,cos,pulso} from './ilustracao.js';
import {formaOsso} from './quarto.js';
function fios(c,w,h,n,cores,comprimento){
 for(let i=0;i<n;i++){
  const a=rnd()*T,r=Math.sqrt(rnd()),X=w*r*cos(a),Y=h*r*sin(a);
  const lado=X/w,l=comprimento*(.55+.7*rnd()),dx=l*(lado*.7+rnd()*.48-.24);
  c.globalAlpha=.115+rnd()*.32;c.strokeStyle=cores[i%cores.length];c.lineWidth=.55+rnd()*1.5;
  c.beginPath();c.moveTo(X,Y);c.quadraticCurveTo(X+dx*.25,Y+l*.6,X+dx,Y+l);c.stroke()
 }c.globalAlpha=1
}
function peca(w,h,fn){
 const c=tela(w*4,h*4);c.scale(4,4);c.translate(w/2,h/2);fn(c);
 return ()=>x.drawImage(c.canvas,-w/2,-h/2,w,h)
}
setSeed(773);
const mel=['#fff2bd','#c7742f','#863509','#fdb653','#fdd992'];
const leite=['#fffdf2','#ffffe1','#efd2a6','#cb956c'];
const peito=peca(362,584,c=>{
 bola(c,0,0,148,263,luz(c,-12,-18,260,'#ffde9f','#dc802e','#8b4015'));
 fios(c,147,257,9100,mel,15);
 bola(c,0,0,111,254,cor(c.createLinearGradient(-112,0,112,0),'#c87b3500','#f8d69c','#fff6d9','#fce3b3','#ba5f1600'));
 fios(c,95,247,6200,leite,20);
 for(let j=0;j<3;j++)for(let i of [-1,1])bola(c,i*(44+j*4),22+j*61,5,6,'#e98e8382')
});
const cabeca=peca(490,348,c=>{
 for(const k of [-1,1]){
  c.save();c.scale(k,1);c.translate(135,-2);c.rotate(.94);
  bola(c,0,0,46,95,luz(c,0,-3,103,'#e19748','#a8521c','#673118'));
  fios(c,45,87,932,mel,10);bola(c,0,5,28,72,luz(c,0,5,69,'#994428','#6d2c1644'));c.restore()
 }
 bola(c,0,0,121,112,luz(c,0,2,127,'#ffce79','#dd8635','#944314'));
 fios(c,117,104,3600,mel,12);
 for(const k of [-1,1]){
  c.save();c.scale(k,1);c.translate(69,-18);
  bola(c,5,14,30,19,luz(c,4,13,28,'#ff9b7eaf','#fe943100'));
  risco(c,'M-11 6 Q5 21 19 2','#42231a',7);risco(c,'M-6 29 Q10 35 21 23','#ffe4a6',6);c.restore()
 }
 bola(c,0,-49,57,51,'#532529');
 bola(c,0,-85,60,68,luz(c,0,-83,77,'#fffbe9','#ffe8bb','#d3a072'));
 c.save();c.translate(0,-84);fios(c,56,61,1160,leite,8);c.restore();
 for(let k of [-1,1]){
  bola(c,k*24,-66,39,40,luz(c,k*24,-66,45,'#fff8e6','#f6d7a3'));
  for(let u=0;u<3;u++)bola(c,k*(26+10*cos(u*2)),-63+9*sin(u*2),2.2,2.2,'#9c5f39ac')
 }
 bola(c,0,-127,34,25,luz(c,-2,-129,31,'#5a4233','#251617','#160f11'));
 bola(c,-10,-136,10,5,'#ffffffa8',-.22);
});
const pata=peca(122,132,c=>{
 bola(c,0,0,48,50,luz(c,0,0,53,'#ffedc8','#ecac62','#bc6429'));
 fios(c,46,47,560,mel,7);
 const f=luz(c,0,8,31,'#895042','#351d21');
 risco(c,'M-23 12 Q-9 -16 0 -11 Q11 -14 23 12 Q31 32 9 27 Q0 22 -10 27 Q-33 31 -23 12',f);
 for(let i=0;i<4;i++){
  const a=i*.78-1.17;bola(c,31*sin(a),-31*cos(a),7.3,10.6,luz(c,31*sin(a),-31*cos(a),12,'#96574c','#331c1d'),a*.45)
 }
});
function placa(t){
 x.save();x.translate(0,-177);
 x.fillStyle=cor(x.createLinearGradient(0,-19,0,18),'#8c1d19','#ff5d4b','#c72225','#761525');
 x.beginPath();x.roundRect(-121,-18,242,37,15);x.fill();
 x.setLineDash([7,5]);risco(x,'M-111 1 H111','#ffb586',2);x.setLineDash([]);
 x.strokeStyle='#775130';x.lineWidth=9;x.beginPath();x.arc(0,23,17,0,T);x.stroke();x.strokeStyle='#ffdc6a';x.lineWidth=5;x.stroke();
 x.translate(0,71);x.scale(.785,.9);
 const a=t-42.8;x.rotate(.043*sin(4*t)+.14*sin(17*a)*pulso(t,42.8,42.96,43.04,43.62));
 x.save();x.translate(3,7);risco(x,formaOsso,'#6d321da3');x.restore();
 risco(x,formaOsso,cor(x.createLinearGradient(-111,-50,107,43),'#925623','#ffcc44','#fff8bd','#f0ac33','#9f5315'));
 risco(x,formaOsso,'#834520',3.4);x.save();x.scale(.96,.93);risco(x,formaOsso,'#ffe799',2.2);x.restore();
 x.save();x.clip(new Path2D(formaOsso));
 const v=-196+398*s(t,42.91,44.35);
 x.fillStyle=cor(x.createLinearGradient(v-28,-17,v+28,12),'#fff8da00','#fffdeecd','#fff8da00');x.fillRect(-145,-63,290,126);
 x.restore();
 const frase='SEGUE A GENTE!',p=s(t,45.03,46.36),n=Math.ceil(p*frase.length);
 x.font='800 23px Poppins';x.textAlign='center';x.textBaseline='middle';
 if(n){
  x.fillStyle='#fff2b7';x.fillText(frase.slice(0,n),0,3,191);
  x.fillStyle='#502611';x.fillText(frase.slice(0,n),0,1,191);
 }else if(t>43.8 && sin(t*12)>0)risco(x,'M0 -12V12','#63331c',3);
 x.restore()
}
export function dormir(t){
 const r=sin(t*3.75)+.28*sin(t*7.5);
 x.save();x.lineCap='round';x.lineJoin='round';
 x.save();x.scale(1,1.73);bola(x,18,4,220,220,luz(x,18,4,220,'#3e10138a','#4b141459','#52141200'));x.restore();
 x.save();x.translate(0,207);x.rotate(.42*sin(t*4.6));
 risco(x,'M0 0 Q-10 79 13 124 T8 205','#943612',35);
 risco(x,'M-5 0 Q-15 79 8 124 T3 205','#eba44d',29);
 risco(x,'M10 179 Q9 195 4 207','#ffe9ae',28);x.restore();
 for(let i of [-1,1])for(let j of [-1,1]){
  x.save();x.translate(i*86,j*139+13);x.rotate(i*j*(.21+.085*sin(3*t+j*2+i)+.2*pulso(t,39.32,39.5,39.58,39.95)));x.scale(i,1);
  risco(x,'M0 0 Q70 -12 110 0',cor(x.createLinearGradient(0,-30,0,30),'#f4bb69','#de842c','#9a471b'),59);
  x.translate(113,0);x.rotate(.64+.16*sin(t*4+i));pata();x.restore()
 }
 x.save();x.scale(1+.038*r,1+.014*r);peito();x.restore();
 x.save();x.translate(0,-256-3*r);x.rotate(.15+.031*r);cabeca();
 x.translate(35,-44);x.rotate(.05+.08*r);
 risco(x,'M-3 -6 C13 -19 62 -23 68 -1 Q71 25 6 12Z',cor(x.createLinearGradient(0,-15,0,19),'#bb435b','#ff9195','#e26e79'));
 risco(x,'M3 -3 L46 0','#af314caa',3);x.restore();
 x.translate(0,-3*r);placa(t);x.restore()
}

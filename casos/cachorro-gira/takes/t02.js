// Rosquinha, calor e proteção. Retorno ao capim para a chegada da matilha.
import { THREE, rnd, setSeed, lerp } from '../../../nucleo/core.js';
import * as A from '../pecas.js';
import { protagonista, voltando, protegendo, familia, repouso } from '../continuidade.js';
import {renderer,camera,W,H,x,T,s,pulso,bola,cor,luz,risco,tela,filma,montar,sin,cos,membros} from '../ilustracao.js';
const quarto=new THREE.Scene();
A.piso(10,0,quarto,.45);
const cama=A.caminha(10,quarto,1.85);
const ator=protagonista(renderer,x,camera), dog=ator.cao;
const doce=tela(460,460);
function rosquinha(c){
 setSeed(46);c.translate(230,230);
 c.shadowColor='#30110ab0';c.shadowOffsetY=18;c.shadowBlur=24;
 c.lineWidth=119;c.strokeStyle=cor(c.createRadialGradient(0,0,68,0,0,190),'#713513','#d57a30','#ffcd7a','#d6701c','#8d421e');
 c.beginPath();c.arc(0,0,129,0,T);c.stroke();c.shadowColor='transparent';
 for(let i=0;i<2600;i++){
  const a=rnd()*T,r=72+rnd()*114;bola(c,r*cos(a),r*sin(a),rnd()*2,1.5,i%2?'#ffe3aa88':'#61271745',a);
 }
 c.beginPath();
 for(let i=0;i<=360;i++){const a=i*T/360,r=167+9*sin(10*a)+6*sin(17*a);c.lineTo(r*cos(a),r*sin(a))}
 c.closePath();c.moveTo(84,0);c.arc(0,0,84,0,T,true);
 c.shadowColor='#6d2216af';c.shadowOffsetY=6;c.shadowBlur=6;
 c.fillStyle=cor(c.createRadialGradient(0,0,83,0,0,180),'#a83939','#ffb8ad','#f18b86','#c35351');c.fill('evenodd');c.shadowColor='transparent';
 for(let i=0;i<122;i++){
  const a=rnd()*T,r=96+rnd()*55;bola(c,r*cos(a),r*sin(a),6,2.6,['#fff3c8','#783929','#ffe354','#fff'][i%4],rnd()*T)
 }
}
rosquinha(doce);
function calor(t){
 x.save();x.translate(W/2,H/2);x.scale(W,W);
 const vento=pulso(t,19.85,20.4,21.6,22.35),anel=pulso(t,20.42,21.06,22.94,23.42);
 if(vento>0)for(const k of [-1,1]){
  x.save();x.scale(1,k);x.globalAlpha=vento*.76;x.lineCap='round';
  for(let i=0;i<5;i++){
   const u=((t-19.85)*.78+i/5)%1,ra=.42+i*.018;
   x.strokeStyle=i%2?'#daf8ff':'#93d8ff';x.lineWidth=.006;
   x.beginPath();x.arc(0,0,ra,Math.PI-u*3.65,Math.PI-u*3.65+.65+i*.052);x.stroke()
  }
  x.restore()
 }
 x.globalCompositeOperation='screen';
 const brilho=pulso(t,18.45,18.92,19.15,19.86);
 bola(x,0,0,.44,.44,luz(x,0,0,.44,'rgba(255,145,47,'+(.85*brilho+.7*anel)+')','#ff8d2000'));
 const toque=pulso(t,17.88,18.19,18.24,18.62);
 x.globalAlpha=toque;bola(x,.112,.108,.17,.17,luz(x,.112,.108,.17,'#ffffe7','#ffb744ab','#ff840000'));
 if(anel){
  x.globalAlpha=anel;x.shadowColor='#ff9521';x.shadowBlur=.026*W;
  x.strokeStyle='#ffcb48';x.lineWidth=.021;x.beginPath();x.arc(0,0,.42+.008*sin(5*t),0,T);x.stroke();
  x.strokeStyle='#fff8b6';x.lineWidth=.007;x.stroke();
 }
 x.restore();
}
function orgaos(t){
 const u=pulso(t,21.72,22.28,23,23.45);if(!u)return;
 x.save();x.translate(W/2,H/2);x.scale(W/760,W/760);x.globalAlpha=u;
 bola(x,0,0,251,251,luz(x,0,0,250,'#371029f7','#561732cf','#49102500'));
 x.lineCap='round';
 for(const k of [-1,1]){
  x.save();x.scale(k*(1+.04*sin(t*5)),1);
  risco(x,'M0 -145 L0 -94 Q15 -77 58 -69','#ffd8c6',14);
  risco(x,'M25 -87 C31 -137 80 -129 114 -44 Q143 37 86 18 Q11 30 25 -87',luz(x,68,-54,90,'#ffd5ce','#fb8693','#b12954'));
  risco(x,'M30 -69 Q51 -62 63 -29 M48 -54 L80 -60 M57 -41 L47 -24','#ffdece99',5);
  x.restore()
 }
 risco(x,'M-22 47 Q-22 102 3 88 C36 29 99 69 68 113 C35 157 -27 117 -45 85 L-44 47Z',luz(x,20,85,89,'#ffdf96','#ff945e','#b9454a'));
 const b=1+.13*Math.pow(Math.max(0,sin(10*t)),4);x.scale(b,b);
 risco(x,'M0 48 C-107 -21 -24 -57 0 -21 C27 -59 101 -12 0 48',luz(x,0,0,54,'#ff9386','#fc324c','#a31037'));
 bola(x,-22,-17,10,6,'#fff6e5aa',-.75);x.restore()
}
function aconchego(t){
 const d=s(t,15.12,16.85),r=s(t,17.45,18.23),f=s(t,18.55,19.32);
 const abre=s(t,15.07,15.68),fixa=s(t,22.92,23.42);
 const raio=lerp(voltando.r,.217-.051*d-.013*r-.004*f,abre);
 const ang=lerp(voltando.a,1.85-.78*d-.14*r,abre);
 const esp=A.espDeCirculo(0,0,raio,ang,-1);
 dog.pose({esp,olhos:t>15.23&&t<16.35?1:0,respira:t/2.15,forcaResp:.051*abre*(1-fixa),
  vira:lerp(lerp(voltando.vira,-.39-.36*d-.39*r+.045*sin(t*4),abre),protegendo.vira,fixa),
  recolhe:lerp(1,.5*d+.5*r,abre),abana:(.44-.38*r)*sin(8*t)*abre*(1-fixa)});
 cama.userData.fundo.material.opacity=.28+.12*d;
 const L=lerp(voltando.largura,1.32,s(t,15.07,15.9))-.35*s(t,15,18.2)-.19*s(t,18.3,21.9)+.04*s(t,22,23.5);
 const largura=lerp(L,protegendo.largura,fixa);
 filma(quarto,0,0,largura);
 A.luzSuave(x,W,H,'255,229,187',.15);
 if(t<=15.07)repouso(dog,voltando);
 if(t>=23.42)repouso(dog,protegendo);
 ator.desenhar(largura,1-s(t,15.02,15.48));
 const u=pulso(t,16.65,16.97,19.46,19.94);
 if(u){x.save();x.translate(W*.77,H/2-W*(.39+.014*sin(t*5)));x.rotate(.31*sin(t*3));const z=W*(.335*u+.042*pulso(t,16.78,16.95,16.96,17.18));x.drawImage(doce.canvas,-z/2,-z/2,z,z);x.restore()}
 calor(t);orgaos(t)
}

const mata=new THREE.Scene();
A.mato(12,0,mata);
const ninho=new A.Ninho({tam:2.16,ordem:20,parent:mata,rMeio:.54,meiaLarg:.31});
ninho.desenhar([[0,0,.836]]);
const frente=A.primeiroPlano(W*1.2|0,H*1.2|0);
const bando=membros(mata,.8);
const vaga=A.vagalumes(13,28,mata,1.9);
function matilha(t){
 const movimento=s(t,23.57,25.85),fim=s(t,28.96,29.42);
 const r=lerp(protegendo.r,familia.r,movimento),a=lerp(protegendo.a,familia.a,movimento);
 dog.pose({esp:A.espDeCirculo(0,0,r,a,-1),recolhe:1,olhos:0,respira:t/2.1,
  forcaResp:.036*movimento*(1-fim),vira:lerp(protegendo.vira,familia.vira+.04*cos(3*t)*(1-fim),movimento)});
 if(t<=23.57)repouso(dog,protegendo);
 if(t>=29.42)repouso(dog,familia);
 for(const {cao,a,e,i} of bando){
  const inicio=23.5+[0,.41,.16,.68,.9][i],u=t-inicio;
  const R=.15*e,cx=.38*cos(a),cy=.38*sin(a);
  const caminho=A.caminhoEntraGira(cx,cy,R,a+Math.PI);
  const dist=u<1.66?1.07*(u-1.66):.89*(1-Math.pow(1-Math.min(1,(u-1.66)/1.53),1.84));
  const d=s(u,2.62,3.23),anda=1-d;
  cao.pose({esp:A.espDeCaminho(caminho,dist,e),anda,balanco:.7*anda,abana:.39*sin(7*u)*anda+.095*cos(t*4+i),fase:dist/.28,
    vira:-1.32*d+.11*sin(t*4+i)*anda,olhos:d<.6?1:0,respira:t/(2.1+i*.1)+i*.36,forcaResp:.047,recolhe:d})
 }
 vaga(t);const L=lerp(.87*protegendo.largura,1.83,s(t,23.57,25.4))-.38*s(t,25.8,29.42);
 filma(mata,0,0,L);x.drawImage(frente,-.1*W,-.1*H);A.luzSuave(x,W,H,'145,201,238',.17);
 ator.desenhar(L/.87,s(t,23.52,24.07));
 const quentinho=pulso(t,26.98,27.92,28.96,29.42);x.save();x.globalCompositeOperation='screen';
 for(const {a,i} of bando){
  x.globalAlpha=quentinho*(.37+.12*sin(t*5-i));const X=W/2+W*.226*cos(a)/L,Y=H/2-W*.226*sin(a)/L,r=W*.206;
  bola(x,X,Y,r,r,luz(x,X,Y,r,'#ffb24f','#ff872400'))
 }x.restore()
}
montar(15,t=>t<23.5?aconchego(t):matilha(t));

// Do ninho no mato ao ninho na cama, em um único movimento de câmera.
import { THREE, lerp } from '../../../nucleo/core.js';
import * as A from '../pecas.js';
import {W,H,x,T,s,pulso,bola,luz,filma,montar,sin,cos,membros} from '../ilustracao.js';
import {pintar} from '../quarto.js';
import {dormir} from '../barriga.js';
const suite=new THREE.Scene();
A.piso(16,0,suite,.45);
const respirar=pintar(suite), e=.689;
const dog=new A.Cao({escala:e,coleira:true,parent:suite,ordem:128});
const ecos=membros(suite,.565);
const X=.147,Y=-1.027;
const pista=A.caminhoEntraGira(X,Y,.157,Math.PI/2);
function passeio(t){
 const entra=s(t,29.88,31.04),volta=s(t,30.95,32.47),deita=s(t,31.86,32.86);
 const d=-1.7*(1-entra)+.914*volta;
 const anda=1-deita,rola=s(t,37.52,38.27);
 const base=A.espDeCaminho(pista,d,e);
 const esp=deita<.001?base:A.misturaEsp(base,A.espDeCirculo(X,Y,.157-.05*deita,Math.PI-.914/.157-.26*deita,-1,e),deita);
 // Desenrolar a coluna pela redução progressiva da curvatura, sem cruzar o dorso.
 let pose=esp;
 if(rola){
  const ang=1.773-rola*.203,k=(1-rola)*9.34;
  pose=A.espDeCaminho(u=>{
   const th=ang-k*u;
   return {x:X+(-.105*(1-rola))+(k>.001?(sin(ang)-sin(th))/k:u*cos(ang)),
    y:Y+lerp(-.021,.175,rola)+(k>.001?(cos(th)-cos(ang))/k:u*sin(ang)),th}
  },0,e)
 }
 const pulo=pulso(t,30.15,30.44,30.45,30.79);
 dog.pose({esp:pose,anda,balanco:anda*.65,abana:anda*sin(t*11)*.63+.16*sin(t*5),fase:d/.215,
  olhos:t>32.39?0:1,vira:-1.03*deita*(1-rola)+.07*sin(t*3.5),respira:t/2.16,forcaResp:.05,recolhe:deita*(1-rola)});
 const muda=s(t,38.26,38.33);
 dog.g.visible=muda<.5;
 dog.g.position.set(X,0,0);dog.g.scale.x=1-.43*s(t,38.08,38.3)+.11*pulo;dog.g.position.x-=X*dog.g.scale.x;
 dog.g.scale.y=1+.11*pulo-.25*rola;dog.g.position.y=Y*(1-dog.g.scale.y);
 if(muda)dog.opacidade=1;
 dog.sombra.material.opacity=(1-muda)*(.5-.27*pulo);
}
function lembranca(t){
 const u=pulso(t,34.89,35.85,36.11,36.73),vai=s(t,36,36.76);
 for(const {cao,i,a,e} of ecos){
  cao.g.visible=u>0;if(!u)continue;
  const X0=cos(a)*.536,Y0=-1.071+sin(a)*.48;
  const px=lerp(X0,Math.sign(X0)*.367,vai),py=lerp(Y0,-.42,vai);
  cao.pose({esp:A.espDeCirculo(px,py,.152*e,a+.44+.19*sin(t*3+i),-1,e),vira:-1.1,olhos:0,respira:t/2+i,recolhe:1});
  for(const m of [cao.corpo,cao.cabeca,cao.rabo])m.material.uniforms.tinta.value.setRGB(1.4,1.93,3);
  cao.opacidade=u*.63
 }
}
function familia(t){
 const pan=s(t,29.5,30.43),perto=pulso(t,30.44,31.72,32.03,33.93);
 const barriga=s(t,36.87,39.27),zoom=s(t,42.56,44.47);
 const largura=1.91-.89*perto-1.134*barriga-.485*zoom;
 const cx=X*(perto+barriga);
 const cy=lerp(1.77,-1.044,pan)-.36*pulso(t,29.97,30.43,30.46,31.42)+.018*perto+.022*barriga+.068*zoom;
 respirar(t);passeio(t);lembranca(t);filma(suite,cx,cy,largura);
 A.luzSuave(x,W,H,'255,219,173',.17);
 const k=W/largura;
 x.save();x.translate(W/2-k*cx,H/2+k*cy);x.scale(k/1000,k/1000);
 for(const lado of [-1,1]){
  const br=pulso(t,36.06,36.66,36.75,37.66);
  x.save();x.globalAlpha=br;x.globalCompositeOperation='screen';
  bola(x,365*lado,454,346,346,luz(x,365*lado,454,346,'#fffac2','#ffad3c85','#ff9f2700'));x.restore()
 }
 const trans=s(t,38.26,38.33);
 if(trans>=.5){
  x.save();x.translate(1000*X,-1000*Y);x.scale(e*(.58+.42*s(t,38.29,38.56)),e);x.globalAlpha=1;
  x.rotate((1-s(t,38.29,38.6))*.08);
  x.save();x.scale(1,1.7);bola(x,25,27,296,296,luz(x,25,27,296,'#410f11ba','#45101073','#42151400'));x.restore();
  dormir(t);
  if(t>39.1&&t<42.92){
   for(let i=0;i<5;i++){
    const j=t-39.12-i*.55,u=j/1.57;
    if(u<0||u>1)continue;
    x.save();x.translate(171+46*sin(u*5),-311-354*u);x.rotate(.19*sin(u*6));
    x.globalAlpha=pulso(u,0,.18,.63,1)*.88;x.font='800 '+(47+52*u)+'px Poppins';
    x.strokeStyle='#652e2b';x.lineWidth=9;x.strokeText('Z',0,0);x.fillStyle='#fff1d1';x.fillText('Z',0,0);x.restore()
   }
  }
  x.restore()
 }
 x.restore();
}
montar(29.5,familia);

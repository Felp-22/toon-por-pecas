// Do ninho no mato ao ninho na cama, em um único movimento de câmera.
import { THREE, lerp } from '../../../nucleo/core.js';
import * as A from '../pecas.js';
import { protagonista,familia as encontro,repouso } from '../continuidade.js';
import {renderer,camera,W,H,x,T,s,pulso,bola,luz,filma,montar,sin,cos,membros} from '../ilustracao.js';
import {pintar} from '../quarto.js';
import {dormir} from '../barriga.js';
const suite=new THREE.Scene();
A.piso(16,0,suite,.45);
const respirar=pintar(suite), e=.689;
const ator=protagonista(renderer,x,camera),dog=ator.cao;
const ecos=membros(suite,.565);
const X=.147,Y=-1.027;
function passeio(t){
 const entra=s(t,29.59,30.43),volta=s(t,30.28,32.47),deita=s(t,31.86,32.86);
 const anda=entra*(1-deita),rola=s(t,37.52,38.27);
 const d=.914*volta;
 const raio=lerp(encontro.r,.157/e,entra)-.05*deita/e;
 const angulo=lerp(encontro.a,Math.PI,entra)-d/.157-.26*deita;
 const esp=A.espDeCirculo(0,0,raio,angulo,-1);
 // Desenrolar a coluna pela redução progressiva da curvatura, sem cruzar o dorso.
 let pose=esp;
 if(rola){
  const ang=1.773-rola*.203,k=(1-rola)*9.34;
  pose=A.espDeCaminho(v=>{
     const u=v*e;
   const th=ang-k*u;
   return {x:(-.105*(1-rola)+(k>.001?(sin(ang)-sin(th))/k:u*cos(ang)))/e,
    y:(lerp(-.021,.175,rola)+(k>.001?(cos(th)-cos(ang))/k:u*sin(ang)))/e,th}
  },0,1)
 }
 dog.pose({esp:pose,anda,balanco:anda*.65,abana:anda*sin(t*11)*.63+.16*sin(t*5)*entra,fase:d/.215,
  olhos:t<29.95||t>32.39?0:1,vira:lerp(encontro.vira,-1.03*deita*(1-rola)+.07*sin(t*3.5),entra),
  respira:t/2.16,forcaResp:.05*entra,recolhe:1-entra+deita*(1-rola)});
 if(t<=29.59)repouso(dog,encontro);
 const muda=s(t,38.26,38.33);
 dog.g.visible=muda<.5;
 const apoia=pulso(t,30.28,30.44,30.46,30.71);
 dog.g.scale.set(1+.035*apoia-.43*s(t,38.08,38.3),1-.048*apoia-.25*rola,1);
 dog.sombra.material.opacity=(1-muda)*.5;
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
 const pan=s(t,29.59,30.43),perto=pulso(t,30.44,31.72,32.03,33.93);
 // área segura: zoom até 1,1. A aproximação vira corte no início da frase e só o empurrão final é contínuo (largura 0,854→0,776 e 0,429→0,390).
 const barriga=t<37.12?0:.931+.069*s(t,37.12,39.27),zoom=t<42.8?0:.715+.081*s(t,42.8,44.8);
 const largura=lerp(e*encontro.largura,1.91,pan)-.89*perto-1.134*barriga-.485*zoom;
 const cx=X*(1-pan+perto+barriga)+(zoom>0?.045*largura:0); // patas de trás antes da coluna de botões
 const cy=lerp(Y,-1.044,pan)+.018*perto+.022*barriga+.068*zoom+(zoom>0?-.105:.17*pan-.27*barriga)*largura; // área segura: rostos dos donos inteiros abaixo de y 250 ou fora do quadro; patas até y 1340
 respirar(t);passeio(t);lembranca(t);filma(suite,cx,cy,largura);
 A.luzSuave(x,W,H,'255,219,173',.17);
 if(dog.g.visible)ator.desenhar(largura/e,1-s(t,29.52,30.03),(cx-X)/e,(cy-Y)/e);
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

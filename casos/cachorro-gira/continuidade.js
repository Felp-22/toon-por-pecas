// O protagonista é uma camada independente. A máscara nunca recebe essa camada.
// Uma unidade de desenho é a escala do cão. A largura da câmera é dada nessa unidade.
import { THREE } from '../../nucleo/core.js';
import { Cao, espDeCirculo, cameraDeCima } from './pecas.js';
import { pintarCamada } from '../../nucleo/area_segura.js';

export const primeira = { r:.166, a:1.2-(2*2.6+2/3)-.35, vira:-.90,
  largura:3.1*2*Math.tan(Math.PI/12)*9/16 };
export const voltando = { r:.166, a:Math.PI-2.05*2*Math.PI-.3, vira:-.92,
  largura:4.4*2*Math.tan(Math.PI/12)*9/16/.87 };
export const protegendo = { r:.149, a:.93, vira:-1.13, largura:1.21 };
export const familia = { r:.132/.87, a:2.527, vira:-1.21, largura:1.45/.87 };
export function repouso(cao,p){
 cao.pose({esp:espDeCirculo(0,0,p.r,p.a,-1),olhos:0,recolhe:1,vira:p.vira});
}
export function protagonista(renderer,ctx,camera){
 const cena=new THREE.Scene();
 const cao=new Cao({parent:cena,coleira:true,semente:5});
 const {width:W,height:H}=ctx.canvas;
 const desenhar=(largura,cinza,cx=0,cy=0)=>{
  for(const m of [cao.corpo,cao.cabeca,cao.rabo])m.material.uniforms.ancestral.value=cinza;
  for(const p of cao.patas)p.material.color.setRGB(1-.82*cinza,1-.57*cinza,1-.19*cinza);
  // O vermelho da coleira escurece até virar a dobra do pescoço.
  // A cobertura permanece a mesma inclusive na fresta entre cabeça e cauda.
  cao.coleira.material.color.setRGB(1-.927*cinza,1-.22*cinza,1-.08*cinza);
  cameraDeCima(camera,cx,cy,largura/(2*Math.tan(Math.PI/12)*W/H));
  renderer.setClearColor(0,0);
  renderer.render(cena,camera);
  pintarCamada(ctx,renderer.domElement);
  // Para conferir a silhueta sem o fundo, em prévias de teste.
  if(window.auditar)window.auditar(renderer.domElement);
 };
 return {cao,desenhar};
}
// Setor de duas bordas ligeiramente curvas. A origem fica sob o dorso.
// Sem traço sobreposto: o contraste entre os fundos marca a frente de avanço.
export function espiral(ctx,w,h,u){
 const x=w*.36,y=h*.5,r=Math.hypot(w,h);
 const angulo=(p,raio)=>2.50+2*Math.PI*p-.32*raio/w;
 const ponto=(p,d)=>ctx.lineTo(x+d*Math.cos(angulo(p,d)),y+d*Math.sin(angulo(p,d)));
 ctx.beginPath();ctx.moveTo(x,y);
 for(let i=1;i<=96;i++)ponto(0,i*r/96);
 ctx.arc(x,y,r,angulo(0,r),angulo(u,r));
 for(let i=95;i>=0;i--)ponto(u,i*r/96);
 ctx.closePath();ctx.clip();
}

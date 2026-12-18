import { THREE, rnd, setSeed, lerp } from '../../nucleo/core.js';
import { criarPalco } from '../../nucleo/palco.js';
import { blocosDeLegenda, carregarFonte } from '../../nucleo/legenda.js';
import * as A from './pecas.js';
import { LEGENDA, FONTE } from './estilo.js';
import { cameraNoPalco, entrarNoPalco, pintarCamada } from '../../nucleo/area_segura.js';
export const {W,H,ctx:x,renderer,camera}=criarPalco({fov:30,perto:.05,longe:50});
cameraNoPalco(camera,W,H); // área segura: ajuste único do palco
export const T=Math.PI*2, {sin,cos}=Math, s=A.passo;
export const pulso=(t,a,b,c,d)=>s(t,a,b)-s(t,c,d);
export function cor(g,...cores){cores.forEach((c,i)=>g.addColorStop(i/(cores.length-1),c));return g}
export function bola(c,X,Y,w,h,f,a=0){c.fillStyle=f;c.beginPath();c.ellipse(X,Y,w,h,a,0,T);c.fill()}
export function luz(c,X,Y,r,...cores){return cor(c.createRadialGradient(X-r*.22,Y-r*.29,0,X,Y,r),...cores)}
export function risco(c,d,f,l=0){const p=new Path2D(d);if(l){c.strokeStyle=f;c.lineWidth=l;c.stroke(p)}else{c.fillStyle=f;c.fill(p)}}
export function tela(w,h){const z=document.createElement('canvas');z.width=w;z.height=h;const c=z.getContext('2d');c.lineJoin=c.lineCap='round';return c}
export function filma(cena,cx,cy,larg){
 A.cameraDeCima(camera,cx,cy,larg/(2*Math.tan(Math.PI/12)*W/H));
 renderer.render(cena,camera);pintarCamada(x,renderer.domElement);
}
export async function montar(inicio,desenha){
 await carregarFonte(FONTE.nome,FONTE.url,FONTE.peso);
 const words=(await (await fetch('../narracao/palavras.json')).json()).palavras;
 const blocos=blocosDeLegenda(A.palavrasParaTexto(words),99,LEGENDA);
 window.frame=tempo=>{
  const t=inicio+tempo;x.fillStyle='#000';x.fillRect(0,0,W,H);x.save();entrarNoPalco(x,W);desenha(t);x.restore();
  A.vinheta(x,W,H,.52,'23,10,13');
  A.legendaKaraoke(x,W,H,blocos,words,t,LEGENDA);
  return x.canvas.toDataURL('image/jpeg',.95);
 };window.READY=true;
}
export function membros(cena,escala){
 return [1,.93,.99,1.05,.96].map((k,i)=>{
  const e=escala*k, a=.23+i*T/5;
  const cao=new A.Cao({tipo:'lobo',ordem:50+9*i,parent:cena,escala:e,semente:15+i});
  for(const m of [cao.corpo,cao.cabeca,cao.rabo])m.material.uniforms.tinta.value.multiplyScalar([1.19,.89,1.34,1.07,.98][i]);
  return {cao,a,e,i};
 })
}

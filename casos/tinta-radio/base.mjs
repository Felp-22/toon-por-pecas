// Base de desenho: traço, volume, luz e tempo. Nada aqui lê arquivo de vídeo nem de referência.
import {createCanvas,GlobalFonts} from '@napi-rs/canvas'
import {fileURLToPath} from 'node:url'
import path from 'node:path'
const AQUI=path.dirname(fileURLToPath(import.meta.url))
GlobalFonts.registerFromPath(path.join(AQUI,'fontes/BarlowCondensed-Bold.ttf'),'Legenda')
GlobalFonts.registerFromPath(path.join(AQUI,'fontes/BarlowCondensed-ExtraBold.ttf'),'Titulo')
export const W=1080,H=1920,INK='#24140f'
export const tela=(w=W,h=H)=>{const c=createCanvas(w,h);const x=c.getContext('2d');x.lineCap='round';x.lineJoin='round';return x}
export const lerp=(a,b,t)=>a+(b-a)*t
export const cl=(v,a=0,b=1)=>Math.max(a,Math.min(b,v))
export const prog=(t,a,b)=>cl((t-a)/(b-a))
export const suave=x=>x*x*(3-2*x)
export const sai=x=>1-Math.pow(1-x,3)
export const mola=x=>x<=0?0:x>=1?1:1-Math.pow(2,-9*x)*Math.cos(x*8.5)
export const seg=(t,a,b,f=suave)=>f(prog(t,a,b))
export const rnd=s=>{let a=s>>>0;return()=>{a=(a+0x6D2B79F5)|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
export const rad=d=>d*Math.PI/180
// onda lenta e irregular para respiração e deriva
export const deriva=(t,s=1)=>Math.sin(t*1.7*s)*.6+Math.sin(t*2.9*s+1.3)*.4
export const hex=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16))
export const mix=(a,b,t)=>{const A=hex(a),B=hex(b);return'#'+A.map((v,i)=>Math.round(lerp(v,B[i],t)).toString(16).padStart(2,'0')).join('')}
export const rgba=(h,a)=>{const[r,g,b]=hex(h);return`rgba(${r},${g},${b},${a})`}
export function linear(x,x0,y0,x1,y1,...st){const g=x.createLinearGradient(x0,y0,x1,y1);st.forEach((s,i)=>Array.isArray(s)?g.addColorStop(s[0],s[1]):g.addColorStop(i/(st.length-1),s));return g}
export function radial(x,cx,cy,r0,r1,...st){const g=x.createRadialGradient(cx,cy,r0,cx,cy,r1);st.forEach((s,i)=>Array.isArray(s)?g.addColorStop(s[0],s[1]):g.addColorStop(i/(st.length-1),s));return g}
// dobra do corpo: enquanto ativa, todo ponto desenhado passa por ela (o tronco, a gola e o pescoço curvam como uma peça só)
let DOBRA=null
export const comDobra=(d,f)=>{const a=DOBRA;DOBRA=d;try{return f()}finally{DOBRA=a}}
const dob=P=>DOBRA?P.map(p=>{const q=DOBRA(p[0],p[1]);return p[2]?[q[0],q[1],p[2]]:q}):P
// curva suave por pontos; ponto [x,y,1] é quina
export function curva(x,P,fechada=true,k=.5){P=dob(P)
  const n=P.length,g=i=>fechada?P[(i+n)%n]:P[cl(i,0,n-1)]
  x.moveTo(P[0][0],P[0][1])
  for(let i=0;i<(fechada?n:n-1);i++){const a=g(i-1),b=g(i),c=g(i+1),d=g(i+2),q=k/3
    const t1=b[2]?[0,0]:[(c[0]-a[0])*q,(c[1]-a[1])*q],t2=c[2]?[0,0]:[(d[0]-b[0])*q,(d[1]-b[1])*q]
    x.bezierCurveTo(b[0]+t1[0],b[1]+t1[1],c[0]-t2[0],c[1]-t2[1],c[0],c[1])}
  if(fechada)x.closePath()}
// forma com preenchimento, sombra interna recortada e contorno
export function forma(x,P,{cor,linha=INK,lw=4,k=.5,dentro,fechada=true,semFecho=false}={}){
  const f=typeof P==='function'?P:()=>curva(x,P,fechada,k)
  x.beginPath();f(x);if(cor){x.fillStyle=cor;x.fill()}
  if(dentro){x.save();x.clip();dentro(x);x.restore();x.beginPath();f(x)}
  if(semFecho){x.beginPath();curva(x,P,false,k)}
  if(lw&&linha){x.strokeStyle=linha;x.lineWidth=lw;x.stroke()}}
export function traco(x,P,cor=INK,lw=4,k=.5){x.beginPath();curva(x,P,false,k);x.strokeStyle=cor;x.lineWidth=lw;x.stroke()}
// traço que afina nas pontas
export function pincelada(x,P,cor=INK,lw=5,ini=.15,fim=.1,k=.5){const Q=amostra(P,18,k);const w=Q.map((_,i)=>{const u=i/(Q.length-1);return lw*lerp(u<.5?ini:fim,1,Math.pow(Math.sin(Math.PI*u),.7))/2});poli(x,contorno(Q,w));x.fillStyle=cor;x.fill()}
export function amostra(P,n=16,k=.5){const o=[];const g=i=>P[cl(i,0,P.length-1)];const q=k/3
  for(let i=0;i<P.length-1;i++){const a=g(i-1),b=g(i),c=g(i+1),d=g(i+2);const p1=[b[0]+(c[0]-a[0])*q,b[1]+(c[1]-a[1])*q],p2=[c[0]-(d[0]-b[0])*q,c[1]-(d[1]-b[1])*q]
    for(let j=0;j<n;j++){const t=j/n,u=1-t;o.push([0,1].map(e=>u*u*u*b[e]+3*u*u*t*p1[e]+3*u*t*t*p2[e]+t*t*t*c[e]))}}
  o.push(P[P.length-1].slice(0,2));return o}
export function contorno(Q,w){const L=[],R=[];Q.forEach((p,i)=>{const a=Q[Math.max(0,i-1)],b=Q[Math.min(Q.length-1,i+1)];const dx=b[0]-a[0],dy=b[1]-a[1],m=Math.hypot(dx,dy)||1;L.push([p[0]-dy/m*w[i],p[1]+dx/m*w[i]]);R.push([p[0]+dy/m*w[i],p[1]-dx/m*w[i]])});return L.concat(R.reverse())}
export function poli(x,P){P=dob(P);x.beginPath();P.forEach((p,i)=>i?x.lineTo(p[0],p[1]):x.moveTo(p[0],p[1]));x.closePath()}
// membro ou dedo: eixo com largura variável e ponta redonda
export function membro(x,P,larg,{cor,linha=INK,lw=4,dentro,ponta=true,k=.5,aberto=false,ini=false,costura=false}={}){
  if(DOBRA){const d=dob(P);return comDobra(null,()=>membro(x,d,larg,{cor,linha,lw,dentro,ponta,k,aberto,ini,costura}))}
  const Q=amostra(P,12,k),n=Q.length;const w=Q.map((_,i)=>{const u=i/(n-1)*(larg.length-1),j=Math.min(larg.length-2,Math.floor(u));return lerp(larg[j],larg[j+1],suave(u-j))})
  const L=[],R=[];Q.forEach((p,i)=>{const a=Q[Math.max(0,i-1)],b=Q[Math.min(n-1,i+1)],dx=b[0]-a[0],dy=b[1]-a[1],m=Math.hypot(dx,dy)||1;L.push([p[0]-dy/m*w[i],p[1]+dx/m*w[i]]);R.push([p[0]+dy/m*w[i],p[1]-dx/m*w[i]])})
  const e=Q[n-1],ang=Math.atan2(e[1]-Q[n-2][1],e[0]-Q[n-2][0]),we=w[n-1]
  const a0=Math.atan2(Q[1][1]-Q[0][1],Q[1][0]-Q[0][0]);const via=(tr)=>{const ini_=ini&&!(tr&&(aberto||costura));if(ini_)x.arc(Q[0][0],Q[0][1],w[0],a0-Math.PI/2,a0+Math.PI/2,true);L.forEach((p,i)=>i||ini_?x.lineTo(...p):x.moveTo(...p));if(ponta)x.arc(e[0],e[1],we,ang+Math.PI/2,ang-Math.PI/2,true);R.slice().reverse().forEach(p=>x.lineTo(...p))}
  x.beginPath();via();x.closePath();if(cor){x.fillStyle=cor;x.fill()}
  if(dentro){x.save();x.clip();dentro(x,Q,w,L,R);x.restore()}
  if(lw&&linha){x.beginPath();via(true);if(!aberto&&!costura)x.closePath();x.strokeStyle=linha;x.lineWidth=lw;x.stroke();if(costura){const l=Q[0][0]<0?-1:1,c=l<0?-2.45:-.69;x.beginPath();x.arc(Q[0][0],Q[0][1],w[0],c-.62,c+.62);x.stroke()}}
  return{Q,w,L,R,ang,e}}
export const elipse=(x,cx,cy,rx,ry,r=0)=>{if(DOBRA)[cx,cy]=DOBRA(cx,cy);x.beginPath();x.ellipse(cx,cy,Math.max(.01,rx),Math.max(.01,ry),r,0,7)}
export function mancha(x,cx,cy,rx,ry,cor,a=1,r=0){if(DOBRA)[cx,cy]=DOBRA(cx,cy);x.save();x.translate(cx,cy);x.rotate(r);x.scale(rx,ry);const g=x.createRadialGradient(0,0,0,0,0,1);g.addColorStop(0,rgba(cor,a));g.addColorStop(.55,rgba(cor,a*.45));g.addColorStop(1,rgba(cor,0));x.fillStyle=g;x.beginPath();x.arc(0,0,1,0,7);x.fill();x.restore()}
// borrão barato: desenha pequeno, borra e amplia. O olho não vê diferença num borrão, e custa de 4 a 16 vezes menos
export function borrada(cv,px,op){const w=cv.width,h=cv.height,k=px>=18?4:px>=5?2:1,o=createCanvas(Math.ceil(w/k),Math.ceil(h/k)),x=o.getContext('2d'),a=k>1?createCanvas(o.width,o.height):cv;if(k>1){const y=a.getContext('2d');y.drawImage(cv,0,0,w,h,0,0,o.width,o.height)}x.filter=`blur(${px/k}px)`;x.drawImage(a,op?.dx/k||0,op?.dy/k||0);x.filter='none';if(op?.cor){x.globalCompositeOperation='source-in';x.fillStyle=op.cor;x.fillRect(0,0,o.width,o.height)}return o}
// traço ou forma com borda macia: desenha à parte, pequeno, borra e devolve no lugar (respeita recorte, modo e opacidade)
export function macio(x,px,fn){const w=x.canvas.width,h=x.canvas.height,k=px>=18?4:px>=5?2:1,a=createCanvas(Math.ceil(w/k),Math.ceil(h/k)),y=a.getContext('2d'),t=x.getTransform();y.lineCap=y.lineJoin='round';y.setTransform(t.a/k,t.b/k,t.c/k,t.d/k,t.e/k,t.f/k);fn(y);const b=createCanvas(a.width,a.height),z=b.getContext('2d');z.filter=`blur(${px/k}px)`;z.drawImage(a,0,0);x.save();x.setTransform(1,0,0,1,0,0);x.drawImage(b,0,0,w,h);x.restore()}
export function desfoque(ctx,px){const o=tela(ctx.canvas.width,ctx.canvas.height);o.filter=`blur(${px}px)`;o.drawImage(ctx.canvas,0,0);o.filter='none';return o}
// luz sobre uma camada pronta, respeitando a silhueta dela
export function iluminar(ctx,fn){const o=tela(ctx.canvas.width,ctx.canvas.height);o.drawImage(ctx.canvas,0,0);fn(o);o.globalCompositeOperation='destination-in';o.globalAlpha=1;o.drawImage(ctx.canvas,0,0);o.globalCompositeOperation='source-over';return o}
export function multiplica(o,cor,a=1){o.globalCompositeOperation='multiply';o.globalAlpha=a;o.fillStyle=cor;o.fillRect(0,0,o.canvas.width,o.canvas.height);o.globalAlpha=1;o.globalCompositeOperation='source-over'}
export function soma(o,cor,a=1,modo='screen'){o.globalCompositeOperation=modo;o.globalAlpha=a;o.fillStyle=cor;o.fillRect(0,0,o.canvas.width,o.canvas.height);o.globalAlpha=1;o.globalCompositeOperation='source-over'}
// luz de contorno: a borda da silhueta voltada para (dx,dy)
export function rim(ctx,dx,dy,cor,a=.8,bl=6){const w=ctx.canvas.width,h=ctx.canvas.height,m=tela(w,h);m.drawImage(ctx.canvas,0,0);m.globalCompositeOperation='destination-out';m.drawImage(borrada(ctx.canvas,bl),-dx,-dy,w,h);const bd=bl*2+Math.abs(dx)+2,bh=bl*2+Math.abs(dy)+2;m.globalCompositeOperation='destination-out';m.fillStyle='#000';if(dx<0)m.fillRect(0,0,bd,h);else if(dx>0)m.fillRect(w-bd,0,bd,h);if(dy<0)m.fillRect(0,0,w,bh);else if(dy>0)m.fillRect(0,h-bh,w,bh);m.globalCompositeOperation='source-in';m.fillStyle=cor;m.fillRect(0,0,w,h);ctx.save();ctx.setTransform(1,0,0,1,0,0);ctx.globalCompositeOperation='screen';ctx.globalAlpha=a;ctx.drawImage(m.canvas,0,0);ctx.restore()}
// camada com brilho: desenha fn e soma versões borradas
export function brilho(ctx,fn,raios=[8,28],a=1){const g=tela(ctx.canvas.width,ctx.canvas.height);g.setTransform(ctx.getTransform());fn(g);ctx.save();ctx.setTransform(1,0,0,1,0,0);ctx.globalCompositeOperation='screen';ctx.globalAlpha=a;for(const r of raios)ctx.drawImage(borrada(g.canvas,r),0,0,ctx.canvas.width,ctx.canvas.height);ctx.drawImage(g.canvas,0,0);ctx.restore()}
let _grao;export function acabamento(x,t,vin=.55){
  if(!_grao){_grao=[0,1,2,3].map(s=>{const g=tela(540,960),r=rnd(91+s),d=g.createImageData(540,960);for(let i=0;i<d.data.length;i+=4){const v=r()*255;d.data[i]=d.data[i+1]=d.data[i+2]=v;d.data[i+3]=13}g.putImageData(d,0,0);return g.canvas})}
  x.save();x.setTransform(1,0,0,1,0,0);x.fillStyle=radial(x,540,820,480,1230,[0,'rgba(8,4,6,0)'],[1,`rgba(8,4,6,${vin})`]);x.fillRect(0,0,W,H)
  x.globalCompositeOperation='overlay';x.drawImage(_grao[Math.floor(t*30+1e-6)%4],0,0,W,H);x.restore()}

// A grade do clipe: 136 bpm, 4 tempos por compasso. Corte, transformação, zoom e câmera leem isto, nunca segundos soltos.
import {cl} from './base.mjs'
export const BPM=136,TEMPO=60/BPM,COMP=4*TEMPO,COMPASSOS=40,DURACAO=COMPASSOS*COMP
export const inicio=n=>(n-1)*COMP
const S5=x=>{x=cl(x);return x*x*x*(x*(x*6-15)+10)},lomba=(x,a,b)=>{const u=cl((x-a)/(b-a)),s=Math.sin(Math.PI*u);return s*s}
// t em segundos do filme -> compasso n (1..40), u 0..1 no compasso, b 0..4 em tempos, batida inteira, fração e pulso (1 na batida, cai rápido)
export function grade(t){const n=Math.min(COMPASSOS,Math.floor(t/COMP+1e-6)+1),b=Math.max(0,(t-inicio(n))/TEMPO),k=Math.floor(b+1e-6),f=Math.max(0,b-k)
  return{t,n,b,u:b/4,tempo:k+1,f,pulso:Math.exp(-f*4.6),s:b*TEMPO,
    // passou desde o tempo k (0..3.99), em d tempos: reto, suave ou com antecipação e assentamento
    reto:(k,d=1)=>cl((b-k)/d),de:(k,d=1)=>S5((b-k)/d),ges:(k,d=1,an=.08,ov=.08)=>{const x=(b-k)/d;return x<=-.32?0:x>=1.45?1:S5(x)-an*lomba(x,-.32,.36)+ov*lomba(x,.8,1.45)},
    // golpe: sobe na hora no tempo k e some
    golpe:(k,q=3)=>b<k?0:Math.exp(-(b-k)*q),
    // câmera: entra devagar o compasso inteiro e dá um tranco curto em cada batida
    camera:(z0,z1,tranco=.012)=>z0+(z1-z0)*S5(b/4*.9+.05)+tranco*Math.exp(-f*5)}}

// uso: node foto2.mjs saida.jpg largura colunas cena:tempo ...   (fotos isoladas dos planos do vídeo completo, sem vídeo)
import fs from 'node:fs';import {createCanvas} from '@napi-rs/canvas';import {desenhaCena} from './planos2.mjs'
const [,,out,w,c,...ts]=process.argv,L=+w,C=+c,A=Math.round(L*16/9),k=createCanvas(L*Math.min(C,ts.length),A*Math.ceil(ts.length/C)),x=k.getContext('2d')
ts.forEach((s,i)=>{const[n,t]=s.split(':'),a=Date.now(),f=desenhaCena(n,+t);x.drawImage(f,(i%C)*L,Math.floor(i/C)*A,L,A);process.stdout.write(`${s}:${Date.now()-a}ms `)});fs.writeFileSync(out,k.toBuffer('image/jpeg',90))

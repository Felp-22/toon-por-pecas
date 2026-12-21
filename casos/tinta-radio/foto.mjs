// uso: node foto.mjs saida.jpg largura colunas t1 t2 ...   (fotos isoladas, sem vídeo)
import fs from 'node:fs';import {createCanvas} from '@napi-rs/canvas';import {desenha,FPS} from './cena.mjs'
const [,,out,w,c,...ts]=process.argv,L=+w,C=+c,A=Math.round(L*16/9),k=createCanvas(L*Math.min(C,ts.length),A*Math.ceil(ts.length/C)),x=k.getContext('2d')
ts.forEach((t,i)=>{const s=Date.now(),f=desenha(Math.round(+t*FPS));x.drawImage(f,(i%C)*L,Math.floor(i/C)*A,L,A);process.stdout.write(`${t}:${Date.now()-s}ms `)});fs.writeFileSync(out,k.toBuffer('image/jpeg',90))

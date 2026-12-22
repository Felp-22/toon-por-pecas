// node filme_foto.mjs saida.jpg largura colunas t1 t2 ...  (tempos do filme, em segundos)
import fs from 'node:fs';import {createCanvas} from '@napi-rs/canvas';import {quadro,FPS} from './filme.mjs'
const [,,out,w,c,...ts]=process.argv,L=+w,C=+c,A=Math.round(L*16/9),k=createCanvas(L*Math.min(C,ts.length),A*Math.ceil(ts.length/C)),x=k.getContext('2d');ts.forEach((t,i)=>x.drawImage(quadro(Math.round(+t*FPS)),(i%C)*L,Math.floor(i/C)*A,L,A));fs.writeFileSync(out,k.toBuffer('image/jpeg',88))

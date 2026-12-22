// node recorte.mjs saida.jpg t x y w h [t x y w h ...]  recortes em tamanho real
import fs from 'node:fs';import {createCanvas} from '@napi-rs/canvas';import {desenha} from './cena.mjs'
const a=process.argv.slice(3).map(Number),n=a.length/5,k=createCanvas(900*n,900),x=k.getContext('2d');for(let i=0;i<n;i++){const[t,X,Y,w,h]=a.slice(i*5,i*5+5);x.drawImage(desenha(Math.round(t*60)),X,Y,w,h,i*900,0,900,900)}fs.writeFileSync(process.argv[2],k.toBuffer('image/jpeg',90))

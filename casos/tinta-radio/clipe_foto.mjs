// node clipe_foto.mjs saida.jpg largura compasso [compasso ...]  -> uma coluna por compasso: começo, meio e fim
import fs from 'node:fs';import {createCanvas} from '@napi-rs/canvas';import {inicio,COMP} from './grade.mjs';import {quadroClipe} from './clipe.mjs'
const [,,out,w,...ns]=process.argv,L=+w,A=Math.round(L*16/9),U=(process.env.U||'.06,.52,.95').split(',').map(Number),k=createCanvas(L*ns.length,A*U.length),x=k.getContext('2d')
for(const[i,n]of ns.entries())for(const[j,u]of U.entries()){const s=Date.now();x.drawImage(quadroClipe(inicio(+n)+u*COMP),i*L,j*A,L,A);process.stdout.write(`${n}@${u}:${Date.now()-s} `);globalThis.gc?.();await new Promise(r=>setImmediate(r))}fs.writeFileSync(out,k.toBuffer('image/jpeg',88))

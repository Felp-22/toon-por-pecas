import fs from 'node:fs';import {tela,rad} from './base.mjs';import * as C from './cabeca.mjs';import * as B from './corpo.mjs'
const x=tela(1900,1300);x.fillStyle='#8a6f58';x.fillRect(0,0,1900,1300)
x.save();x.translate(420,330);x.scale(1.05,1.05);const e={yaw:22,pitch:8,lid:.2,look:[-.2,.7],smile:.3}
C.cabeloTras(x,{...e});B.braco(x,[-150,300],[-215,520],[-90,640]);B.pescoco(x,e);B.tronco(x,{yaw:22});B.braco(x,[158,300],[230,520],[120,600]);x.restore()
x.save();x.translate(420,330);x.scale(1.05,1.05);C.grace(x,e);x.restore()
const p=[(x)=>B.maoPincel(x),(x)=>B.maoAberta(x),(x)=>B.maoPuxa(x),(x)=>B.maoLenco(x,{sangue:1}),x=>B.maoAberta(x,{abre:.2,fecha:.5,lado:-1}),x=>B.maoPincel(x,{ang:-.5})]
p.forEach((f,i)=>{x.save();x.translate(980+(i%3)*330,330+Math.floor(i/3)*620);x.scale(2,2);f(x);x.restore()})
fs.writeFileSync('saida/f_corpo.jpg',x.canvas.toBuffer('image/jpeg',90))

import fs from 'node:fs';import {tela,rad} from './base.mjs';import * as C from './cabeca.mjs'
const x=tela(1800,1200);x.fillStyle='#8a6f58';x.fillRect(0,0,1800,1200)
const poses=[[{yaw:0},{}],[{yaw:24,look:[.3,.2],smile:.5},{}],[{yaw:-26,pitch:14,lid:.35,look:[-.3,.8]},{}],[{yaw:20,pitch:-6,smile:.8,open:.5,wide:.6,brow:.8},{}],[{yaw:-18,worry:.9,smile:-.6,wide:.3,look:[.6,-.1]},{pele:C.DOENTE,olheira:1,magro:1,solto:1,cab:{base:'#4b352c',claro:'#7b5c4a',escuro:'#241814',brilho:'#a58468'}}],[{yaw:10,lid:1,smile:.3},{}]]
poses.forEach(([e,o],i)=>{x.save();x.translate(300+(i%3)*600,330+Math.floor(i/3)*600);x.scale(1.45,1.45);C.grace(x,e,o);x.restore()})
fs.mkdirSync('saida',{recursive:true});fs.writeFileSync('saida/f_cabeca.jpg',x.canvas.toBuffer('image/jpeg',90))

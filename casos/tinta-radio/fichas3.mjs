import fs from 'node:fs';import {tela,rad} from './base.mjs';import * as C from './cabeca.mjs';import * as B from './corpo.mjs';import * as O from './outros.mjs'
const x=tela(2200,1400);x.fillStyle='#8a6f58';x.fillRect(0,0,2200,1400)
const em=(a,b,s,f)=>{x.save();x.translate(a,b);x.scale(s,s);f(x);x.restore()}
em(330,360,1.5,x=>{O.perfil(x,{open:.35,bico:1,lid:.5},{luzVerde:.5});B.grau(x,196,72,x=>B.maoPincel(x,{ang:1.32}),0,.95)})
em(900,330,1.2,x=>O.nuca(x))
em(1360,330,1.2,x=>{O.costelas(x);O.caveira(x,{open:.2},{trinca:1})})
em(1850,330,1.2,x=>{O.chefeCorpo(x,{yaw:-20});O.chefeCabeca(x,{yaw:-20,pitch:8,smile:.7,look:[-.5,.4],lid:.15})})
em(200,1100,1.2,x=>B.maoAberta(x));em(480,1080,1.2,x=>B.maoPuxa(x))
em(900,1100,.8,x=>{O.chefeCabeca(x,{yaw:22,open:.4,smile:.5,brow:.6})})
fs.writeFileSync('saida/f_outros.jpg',x.canvas.toBuffer('image/jpeg',90))

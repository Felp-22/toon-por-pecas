import {createCanvas,Path2D,GlobalFonts} from '@napi-rs/canvas'
import fs from 'node:fs'
import os from 'node:os'
os.setPriority(0,os.constants.priority.PRIORITY_LOW)
globalThis.Path2D=Path2D
GlobalFonts.registerFromPath('../../node_modules/@fontsource/poppins/files/poppins-latin-800-normal.woff','Poppins')
import * as p from './pecas.js'
const quadro=createCanvas(1200,800),c=quadro.getContext('2d');p.usar(c)
p.box(0,0,1200,800,'#eadfcf')
let nomes=['Mary','Convidada','Fita','Anfitrião','Senhor','Paciente','Sorvete','Balde']
for(let i=0;i<8;i++){
 let x=150+i%4*300,y=i<4?178:578
 p.oval(x,y+137,101,12,'#37252025')
 p.grupo(x,y,i===6?.51:1,()=>i<6?p.cabeca(['mary','mulher','fita','pai','senhor','filho'][i],.5,i===5?.93:0,i===0?1:0):i===6?p.taca(0):p.grupo(0,130,1,()=>p.balde(0)))
 p.label(nomes[i],x,y+183,26,'#382128',270,0)
}
fs.writeFileSync('saida/galeria.jpg',quadro.toBuffer('image/jpeg',94))

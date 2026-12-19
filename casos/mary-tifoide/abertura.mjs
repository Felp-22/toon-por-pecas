import {createCanvas,Path2D,GlobalFonts} from '@napi-rs/canvas'
import fs from 'node:fs'
import os from 'node:os'
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import {preparar,frame,cortes} from './takes/abertura.js'
os.setPriority(0,os.constants.priority.PRIORITY_LOW)
for(const arq of ['referencia/ref.mp4','../../../referencia/7719667328815959318.mp4']){
 if(!process.permission||process.permission.has('fs.read',arq))throw Error('Rever permissões')
 console.log('Leitura vedada',arq)
}
const pasta='saida/retomada/'
globalThis.Path2D=Path2D
GlobalFonts.registerFromPath('../../node_modules/@fontsource/poppins/files/poppins-latin-800-normal.woff','Poppins')
const voz=JSON.parse(fs.readFileSync('saida/sinc/voz_ajustada.json','utf8'))
if(voz.modelo!=='eleven_v4'||cortes.at(-1)!==927)throw Error('Conferir voz e duração')
preparar(createCanvas,voz.alinhamento)
const tela=createCanvas(540,960),ctx=tela.getContext('2d')
if(process.argv[2]==='teste'){
 const folha=createCanvas(1080,1280),f=folha.getContext('2d')
 const lista=[28,90,150,192,215,232,250,268,290,312,330,404,471,538,711,872]
 lista.forEach((k,i)=>{
  frame(ctx,k)
  f.drawImage(tela,i%6*180,Math.floor(i/6)*320,180,320)
 })
 for(const [j,k] of [40,387].entries()){
  frame(ctx,k)
  f.drawImage(tela,0,370,540,480,j*540,960,540,320)
 }
 fs.writeFileSync(pasta+'teste.jpg',folha.toBuffer('image/jpeg',94))
}else{
 const ff=spawn('ffmpeg',['-v','error','-y','-threads','1','-f','rawvideo','-pix_fmt','rgba','-s','540x960','-r','60','-i','-','-i',pasta+'som.wav','-map','0:v','-map','1:a','-c:v','libx264','-threads','2','-preset','veryfast','-crf','16','-pix_fmt','yuv420p','-c:a','aac','-b:a','160k','-movflags','+faststart',pasta+'previa.tmp.mp4'],{stdio:['pipe','ignore','inherit'],windowsHide:true})
 os.setPriority(ff.pid,os.constants.priority.PRIORITY_LOW)
 const done=once(ff,'close')
 for(let k=0;k<cortes.at(-1);k++){
  frame(ctx,k)
  if(!ff.stdin.write(Buffer.from(tela.data())))await once(ff.stdin,'drain')
 }
 ff.stdin.end()
 if((await done)[0])throw Error('Codificação')
 fs.renameSync(pasta+'previa.tmp.mp4',pasta+'previa_mary_v4.mp4')
}

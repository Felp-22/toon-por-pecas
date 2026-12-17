import {createCanvas,Path2D,GlobalFonts} from '@napi-rs/canvas'
import fs from 'node:fs'
import os from 'node:os'
import {prepararFundo} from './takes/atuacao.js'
import {spawn} from 'node:child_process'
import {once} from 'node:events'
os.setPriority(0,os.constants.priority.PRIORITY_LOW)
for(const f of ['referencia/ref.mp4','../../../referencia/7719667328815959318.mp4']){
 if(!process.permission||process.permission.has('fs.read',f))throw Error('Rever leitura')
 console.log('leitura vedada',f)
}
globalThis.Path2D=Path2D
GlobalFonts.registerFromPath('../../node_modules/@fontsource/poppins/files/poppins-latin-800-normal.woff','Poppins')
prepararFundo(createCanvas)
const teste=process.argv[2]==='teste',w=teste?360:1080,h=w*16/9
const tela=createCanvas(w,h),ctx=tela.getContext('2d')
ctx.scale(w/540,h/960)
for(let i=1;i<=56;i++){
 const id='t'+String(i).padStart(2,'0')
 const {frame,duracao}=await import('./takes/'+id+'.js')
 const total=Math.round(duracao*60)
 const out='saida/filme/'+id
 if(teste){
  for(let j=0;j<4;j++){
   frame(ctx,(j+.48)*duracao/4)
   fs.writeFileSync(out+'_'+j+'.jpg',tela.toBuffer('image/jpeg',93))
  }
  continue
 }
 if(fs.existsSync(out+'.mp4')&&!process.argv.slice(3).includes(String(i)))continue
 const ff=spawn('ffmpeg',['-v','error','-y','-threads','1','-f','rawvideo','-pix_fmt','rgba','-s','1080x1920','-r','60','-i','-','-threads','3','-c:v','libx264','-crf','16','-preset','veryfast','-pix_fmt','yuv420p','-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709','-vf','scale=out_color_matrix=bt709','-an',out+'.tmp.mp4'],{stdio:['pipe','ignore','inherit'],windowsHide:true})
 os.setPriority(ff.pid,os.constants.priority.PRIORITY_LOW)
 const done=once(ff,'close')
 for(let k=0;k<total;k++){
  frame(ctx,k/60)
  if(!ff.stdin.write(Buffer.from(tela.data())))await once(ff.stdin,'drain')
 }
 ff.stdin.end()
 if((await done)[0])throw Error(id)
 fs.renameSync(out+'.tmp.mp4',out+'.mp4')
 console.log(id,total,new Date().toISOString())
}

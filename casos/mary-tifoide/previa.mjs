import {createCanvas,Path2D,GlobalFonts} from '@napi-rs/canvas'
import fs from 'node:fs'
import os from 'node:os'
os.setPriority(0,os.constants.priority.PRIORITY_LOW)
globalThis.Path2D=Path2D
GlobalFonts.registerFromPath('../../node_modules/@fontsource/poppins/files/poppins-latin-800-normal.woff','Poppins')
import * as p from './pecas.js'
import {execFileSync,spawn} from 'node:child_process'
import {once} from 'node:events'
import {prepararFundo} from './takes/atuacao.js'
prepararFundo(createCanvas)
if(process.permission){for(let dir of ['referencia','../../../referencia']){if(process.permission.has('fs.read',dir+'/ref.mp4'))throw Error('Permissao excessiva');console.log(dir,'leitura vedada')}}
const testar=process.argv[2]!=='video'
async function pausa(){
 while(execFileSync('tasklist.exe',['/fi','IMAGENAME eq cs2.exe','/nh'],{windowsHide:true}).toString().includes('cs2.exe'))await new Promise(r=>setTimeout(r,10000))
}
let tela=createCanvas(540,960),ctx=tela.getContext('2d')
for(let i=1;i<=13;i++){
 if(process.argv[3] && +process.argv[3]!==i)continue
 await pausa()
 let id='t'+String(i).padStart(2,'0')
 let {frame,duracao}=await import('./takes/'+id+'.js')
 if(testar){
 for(let k of [0,1,2,3,4,5,6,7]){
 frame(ctx,duracao*(k+.4)/8)
 fs.writeFileSync('saida/'+id+'_'+k+'.jpg',tela.toBuffer('image/jpeg',94))
 }
 continue
 }
 let ff=spawn('ffmpeg',['-v','error','-y','-f','image2pipe','-framerate','60','-c:v','mjpeg','-threads','1','-i','-','-threads','2','-vcodec','libx264','-crf','16','-preset','veryfast','-pix_fmt','yuv420p','saida/'+id+'.tmp.mp4'],{stdio:['pipe','ignore','inherit'],windowsHide:true})
 os.setPriority(ff.pid,os.constants.priority.PRIORITY_LOW)
 let done=once(ff,'close')
 for(let k=0;k<Math.round(duracao*60);k++){
 if(k%30===29)await pausa()
 frame(ctx,k/60)
 if(!ff.stdin.write(tela.toBuffer('image/jpeg',94)))await once(ff.stdin,'drain')
 }
 ff.stdin.end()
 if((await done)[0])throw Error(id)
 fs.renameSync('saida/'+id+'.tmp.mp4','saida/'+id+'.mp4')
 console.log(id)
}


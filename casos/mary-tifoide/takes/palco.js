export async function iniciar(desenhar){
 let q=new URLSearchParams(location.search),tela=document.querySelector('canvas')
 tela.width=+(q.get('w')||540);tela.height=+(q.get('h')||960)
 const ctx=tela.getContext('2d');ctx.scale(tela.width/540,tela.height/960)
 let f=new FontFace('Poppins','url(/node_modules/@fontsource/poppins/files/poppins-latin-800-normal.woff)',{weight:'800'})
 document.fonts.add(await f.load())
 window.frame=t=>{desenhar(ctx,t);return tela.toDataURL('image/jpeg',.92)}
 window.frame(.4);window.READY=true
}import {prepararFundo} from './atuacao.js';prepararFundo((w,h)=>Object.assign(document.createElement('canvas'),{width:w,height:h}))

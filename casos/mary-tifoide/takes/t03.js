import {quadro} from './atuacao.js'
import * as cam from './t03_camera.js'
export const duracao=cam.DURACAO
export function frame(ctx,t){quadro(ctx,3,t,cam)}
if(typeof window!=='undefined')import('./palco.js').then(m=>m.iniciar(frame))
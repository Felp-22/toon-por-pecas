import {quadro} from './atuacao.js'
import * as cam from './t51_camera.js'
export const duracao=cam.DURACAO
export function frame(ctx,t){quadro(ctx,51,t,cam)}
if(typeof window!=='undefined')import('./palco.js').then(m=>m.iniciar(frame))
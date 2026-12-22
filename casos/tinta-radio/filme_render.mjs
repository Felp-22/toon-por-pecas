// quadros crus na saída padrão; roda com node --permission e só lê esta pasta e as bibliotecas
// a cada quadro devolve a memória das telas: sem isto o processo passava de 10 GB
import {quadro,TOTAL} from './filme.mjs';import {PROVISORIO} from './textos.mjs'
if(PROVISORIO)throw Error('este idioma ainda não tem voz: legenda com tempo provisório não vai para o render')
const [a,b]=process.argv.slice(2).map(Number),folga=()=>new Promise(r=>setImmediate(r));for(let q=a;q<Math.min(b,TOTAL);q++){{const d=Buffer.from(quadro(q).data());if(!process.stdout.write(d))await new Promise(r=>process.stdout.once('drain',r))}globalThis.gc?.();await folga()}

// quadros crus na saída padrão; roda com node --permission e só lê esta pasta e as bibliotecas
import {quadro,TOTAL} from './filme.mjs'
const [a,b]=process.argv.slice(2).map(Number);for(let q=a;q<Math.min(b,TOTAL);q++){if(!process.stdout.write(quadro(q).data()))await new Promise(r=>process.stdout.once('drain',r))}

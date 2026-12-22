// Quadros crus na saída padrão: node --permission ... render.mjs inicio fim  |  ffmpeg
import {desenha,TOTAL} from './cena.mjs'
const [a,b]=process.argv.slice(2).map(Number)
for(let q=a;q<Math.min(b,TOTAL);q++){const c=desenha(q),d=c.data();if(!process.stdout.write(d))await new Promise(r=>process.stdout.once('drain',r));if((q-a)%60===0)process.stderr.write(`q${q} `)}

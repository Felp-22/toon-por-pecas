// confere: o quadro q a 30 fps é idêntico ao quadro 2q a 60 fps (nenhum tempo depende da taxa) e o desenho não guarda estado
import crypto from 'node:crypto';import {CENAS,desenhaCena} from './planos2.mjs'
const h=c=>crypto.createHash('md5').update(c.data()).digest('hex'),p=process.argv.slice(2);let ruim=0
for(const n of p){for(const q of [4,11,19]){const a=h(desenhaCena(n,q/30));desenhaCena(n,(2*q+1)/60);const b=h(desenhaCena(n,2*q/60));if(a!==b){ruim++;console.log('DIFERENTE',n,q)}}console.log('ok',n)}
process.exit(ruim?1:0)

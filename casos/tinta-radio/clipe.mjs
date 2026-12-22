// O clipe: um plano por compasso. PLANO[n](x,g), com g vindo da grade.
import {tela,acabamento} from './base.mjs';import {grade} from './grade.mjs';import {DENTRO} from './dentro.mjs';import {NOVOS} from './novos.mjs'
export const PLANO={...DENTRO,...NOVOS}
export function quadroClipe(t){const g=grade(t),x=tela();if(PLANO[g.n]){x.save();PLANO[g.n](x,g);x.restore()}acabamento(x,t,.5);return x.canvas}

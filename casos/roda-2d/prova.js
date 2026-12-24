// folha de peças: node ../enterrado-vivo-2d/filmar.mjs caso=roda-2d pagina=prova.html w=.. h=.. t=N saida=..   (N = número da folha)
import { S, f, rect, em } from '../enterrado-vivo-2d/traco.js'; import { X, cv, base, cam } from '../enterrado-vivo-2d/palco.js'; import * as M from '../enterrado-vivo-2d/mesa.js';
import * as O from './objetos_mesa.js'; import * as Q from './pecas_roda.js'; import * as A from './palco_roda.js'; import * as K from '../enterrado-vivo-2d/pecas.js'; import { TX, maos } from '../enterrado-vivo-2d/palco.js';
const FOLHAS = [t => { M.mesa(); em(200, 1080, 0, 1, () => { O.sino(t, .22); O.ondasSino(.5); }); em(520, 1080, 0, 1, () => O.salaSilenciosa(t, .8, 0)); em(840, 1080, 0, 1, () => O.salaSilenciosa(t, 0, 1)); },
  t => A.largo(t, 0, 1, () => A.cena(t, { exp: K.EXP.deboche }, { escriba: {} })),
  t => { cam(540, 700, 1.5, 0, () => { em(540, 700, 0, 1, () => Q.escrivao(t, { olha: 0 })); }); },
  t => { for (let i = 0; i < 10; i++) em(180 + (i % 3) * 330, 250 + (i / 3 | 0) * 440, 0, .46, () => Q.folha(TX, i + 1, () => em(0, -120, 0, 1, () => Q.preso(i)))); em(510, 1570, 0, .46, () => Q.folha(TX, 11, () => Q.nosso(K.EXP.medo))); em(860, 1570, 0, 1, () => Q.fotoCao(t)); },
  t => { em(300, 620, 0, 1, () => Q.cofre()); em(760, 500, 0, 1, () => { Q.base(); Q.martelo(); }); em(330, 860, 0, 1, () => Q.aponta()); em(200, 1180, 0, 1, () => { const p = Q.letra(4.6); em(p[0], p[1], 0, 1, () => Q.maoPena()); }); em(820, 1000, 0, 1, () => Q.calas()); },
  t => cam(150, 330, 2.6, 0, () => A.cena(t, { exp: K.EXP.medo, aperta: [0, 1], vira: [0, 1.1] }, { catraca: { g: 0, s: 0 } }))];
export const folha = fn => FOLHAS.push(fn);
window.frame = t => { base(); f(rect(0, 0, 1080, 1920), '#f1e0bd', 0); FOLHAS[Math.floor(t)](t % 1); base(); return cv.toDataURL('image/jpeg', .93); };
await new FontFace('Poppins', 'url(../../node_modules/@fontsource/poppins/files/poppins-latin-800-normal.woff2)', { weight: '800' }).load().then(x => document.fonts.add(x)); window.READY = true;

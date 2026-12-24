// folha de peças: node ../enterrado-vivo-2d/filmar.mjs caso=roda-2d pagina=prova.html w=.. h=.. t=N saida=..   (N = número da folha)
import { S, f, rect, em } from '../enterrado-vivo-2d/traco.js'; import { X, cv, base, cam } from '../enterrado-vivo-2d/palco.js'; import * as M from '../enterrado-vivo-2d/mesa.js';
import * as O from './objetos_mesa.js';
const FOLHAS = [t => { M.mesa(); em(200, 1080, 0, 1, () => { O.sino(t, .22); O.ondasSino(.5); }); em(520, 1080, 0, 1, () => O.salaSilenciosa(t, .8, 0)); em(840, 1080, 0, 1, () => O.salaSilenciosa(t, 0, 1)); }];
export const folha = fn => FOLHAS.push(fn);
window.frame = t => { base(); f(rect(0, 0, 1080, 1920), '#f1e0bd', 0); FOLHAS[Math.floor(t)](t % 1); base(); return cv.toDataURL('image/jpeg', .93); };
await new FontFace('Poppins', 'url(../../node_modules/@fontsource/poppins/files/poppins-latin-800-normal.woff2)', { weight: '800' }).load().then(x => document.fonts.add(x)); window.READY = true;

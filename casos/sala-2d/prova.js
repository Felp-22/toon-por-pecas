// folha de peças: filmar.mjs caso=sala-2d pagina=prova.html t=N   (N = número da folha)
import { f, rect, em } from '../enterrado-vivo-2d/traco.js'; import { cv, base, cam } from '../enterrado-vivo-2d/palco.js'; import * as K from '../enterrado-vivo-2d/pecas.js';
import * as Z from './pecas_sala.js'; import * as A from './palco_sala.js'; import * as Q from './pecas_espelho.js';
const FOLHAS = [t => A.largo(t, 0, 1, () => A.cena(t, { exp: K.EXP.deboche }, { luz: 0 })), t => A.largo(t, 0, 1, () => A.cena(t, { exp: K.EXP.medo }, { luz: 2.75, sombra: 20 })),
  t => { em(300, 900, 0, 1, () => Z.porta({ abre: .6, tranca: 0 })); em(800, 900, 0, 1, () => { Z.porta(); Z.risco({ k: 1 }); Z.fresta(1, 30); }); Z.toc('TOC', 250, 1150, .4); em(600, 1130, 0, 1, () => Z.coracao(.5)); em(860, 1130, 0, 1, () => Z.janelaPeito(1, .4, t)); em(250, 1500, 0, 1, () => Z.maoColeira()); em(620, 1500, 0, 1, () => Z.esteto()); },
  t => cam(560, 960, .8, 0, () => { Q.quintal(t); em(560, 1262, 0, 1, () => Z.arvore(t)); }), t => { em(540, 500, 0, 1.6, () => Z.gravura(t, { onda: .5, palma: 1 })); em(540, 1350, 0, 1.6, () => Z.gravura(t, { balao: 1, bate: .5 })); }];
window.frame = t => { base(); f(rect(0, 0, 1080, 1920), '#f1e0bd', 0); FOLHAS[Math.floor(t)](t % 1); base(); return cv.toDataURL('image/jpeg', .93); };
await new FontFace('Poppins', 'url(../../node_modules/@fontsource/poppins/files/poppins-latin-800-normal.woff2)', { weight: '800' }).load().then(x => document.fonts.add(x)); window.READY = true;

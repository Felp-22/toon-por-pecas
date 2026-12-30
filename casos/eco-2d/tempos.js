// O relógio das palavras: T(frase, n) = começo da palavra n (0 = a primeira); Z(frase) = fim da frase. Tudo no tempo do final principal em português.
import { ID, falada } from '../enterrado-vivo-2d/palco.js';
const PT = await (await fetch('./idiomas/pt.json')).json();
export const T = (f, k = 0) => PT.palavras[PT.frases[f - 1][0] + k].a, Z = f => PT.palavras[PT.frases[f - 1][1] - 1].b;
export const ECOS = PT.textos.ecos;
const B = ID.base ? await (await fetch(`./idiomas/${ID.base}.json`)).json() : null; // outro idioma: o tempo de roteiro é o do final em português que serviu de molde
export const FIM = [24, 25, 26].map(i => B ? B.palavras[B.frases[i][0]].a : falada(ID.frases[i][0])); // escolhe, A, B: mudam com o final

// O relógio das palavras: T(frase, n) = começo da palavra n (0 = a primeira); Z(frase) = fim da frase. Tudo no tempo do final principal em português.
import { ID, falada } from '../enterrado-vivo-2d/palco.js';
const PT = await (await fetch('./idiomas/pt.json')).json();
export const T = (f, k = 0) => PT.palavras[PT.frases[f - 1][0] + k].a, Z = f => PT.palavras[PT.frases[f - 1][1] - 1].b;
export const FIM = [22, 23, 24].map(i => falada(ID.frases[i][0])); // escolhe, A, B: mudam com o final

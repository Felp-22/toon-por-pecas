/* Estilo e TEMPOS do caso frigideira-risadinha. Tudo que muda quando a voz chega (cortes, instantes das ações, textos) mora aqui. */
export { FONTE, FONTE_PLACA, LEGENDA, PALCO } from '../bomba-saudade/estilo.js';
export const DUR = 27.05;
/* cortes na referência (s): 0 2,50 4,73 7,70 9,73 11,37 12,80 14,53 15,70 16,97 17,97 19,13 20,03 22,13 22,70 23,50 24,43 27,05.
   Abaixo, os mesmos 17 cortes presos à MESMA palavra na nossa voz (desvio máximo 0,88 s, no meio da lista técnica; começo e fim iguais). */
export const CORTES = [0, 2.73, 4.65, 7.38, 9.38, 10.69, 11.92, 13.7, 14.92, 16.22, 17.5, 18.68, 19.75, 22.42, 23.08, 23.84, 24.65, 27.05];
/* instantes das ações (s), também presos às palavras */
export const EV = {
  kkk: [0.18, 0.66, 1.16, 1.66, 2.16], viraOlho: 2.95, sobrancelha: 3.46, sorriso: 4.78, pergunta: [5.23, 6.72],
  maoChega: 7.8, levanta: 8.2, fita: 9.5, peso: 10.95, brilho: 12.45, separa: 13.85, rebite: 15.38, aperta: 16.52, laranja: 18.1, esquenta: [18.75, 19.4],
  chega: 20.62, arma: 21.12, golpe: 21.46, bate: 23.4, toque: 25.36,
};
export const TEXTOS = { riso: 'KKKK', balao: 'Tá rindo de quê, amor?', diametro: '32 cm', peso: '3,6 kg', ceramica: 'CERÂMICA + TITÂNIO', camada: 'TRIPLA CAMADA', aco: 'AÇO CIRÚRGICO', carvalho: 'CARVALHO', temperatura: 'TEMPERATURA', gato: 'gatinhos engraçados', amiga: 'Minha amiga', aviso: 'NÃO FAÇA ISSO', enviar: 'ENVIAR', enviado: 'ENVIADO' };

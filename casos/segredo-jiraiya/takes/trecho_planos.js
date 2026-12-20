/* Planos do trecho: n = número no PLANO.md, ini = nosso corte (na palavra que dispara), orig = corte na referência.
   efeitos: [id, instante na nossa linha]. Quando o corte andou mais de 0,3 s, o efeito andou junto (ver fichas/trecho.md). */
export const DUR = 15.75;
const T = (txt, nome, ini) => ({ txt, nome, ini });
export const PLANOS = [
  { n: 1, ini: 0.00, orig: 0.00, gatilho: 'O Jiraiya', tarja: T('O MESTRE', 'JIRAIYA', 0.00), efeitos: [['e01', 0.00]] },
  { n: 2, ini: 1.00, orig: 1.00, gatilho: 'seis rostos', entrada: { tipo: 'desliza', d: 0.2, lado: 1 }, tarja: T('SEIS CAMINHOS', 'PAIN', 1.22), efeitos: [['e02', 1.02], ['e03', 1.22]] },
  { n: 3, ini: 1.75, orig: 1.75, gatilho: 'do Pain', efeitos: [['e04', 1.78]] },
  { n: 4, ini: 2.33, orig: 2.25, gatilho: 'a mensagem', entrada: { tipo: 'fusao', d: 0.2 }, efeitos: [] },
  { n: 5, ini: 3.65, orig: 3.25, gatilho: 'o verdadeiro', efeitos: [['e05', 3.81], ['e06', 4.00], ['e07', 4.25], ['e08', 4.53]] },
  { n: 6, ini: 4.88, orig: 4.75, gatilho: 'O primeiro rosto', efeitos: [['e09', 4.91]] },
  { n: 7, ini: 5.55, orig: 5.50, gatilho: 'confunde', entrada: { tipo: 'desliza', d: 0.2, lado: -1 }, efeitos: [] },
  { n: 8, ini: 6.05, orig: 6.00, gatilho: 'ele é o do', efeitos: [] },
  { n: 9, ini: 6.55, orig: 6.50, gatilho: 'Yahiko', entrada: { tipo: 'cortina', d: 0.8 }, tarja: T('VILA DA CHUVA', 'YAHIKO', 6.62), efeitos: [['e10', 6.77]] },
  { n: 10, ini: 7.40, orig: 7.50, gatilho: 'um menino', entrada: { tipo: 'fusao', d: 0.2 }, tarja: T('VILA DA CHUVA', 'YAHIKO', 0), efeitos: [] },
  { n: 11, ini: 8.45, orig: 8.25, gatilho: 'na Vila da Chuva', tarja: T('VILA DA CHUVA', 'YAHIKO', 0), efeitos: [] },
  { n: 12, ini: 9.28, orig: 9.00, gatilho: 'Os olhos', efeitos: [['e11', 9.23]] },
  { n: 13, ini: 10.15, orig: 10.00, gatilho: 'Nagato', entrada: { tipo: 'fusao', d: 0.2 }, tarja: T('O ALUNO', 'NAGATO', 10.20), efeitos: [] },
  { n: 14, ini: 10.88, orig: 10.75, gatilho: 'outro aluno', tarja: T('O ALUNO', 'NAGATO', 0), efeitos: [] },
  { n: 15, ini: 11.38, orig: 11.25, gatilho: 'dele', entrada: { tipo: 'fusao', d: 0.2 }, efeitos: [['e12', 11.38]] },
  { n: 16, ini: 11.88, orig: 11.75, gatilho: 'E, de algum jeito', entrada: { tipo: 'desliza', d: 0.25, lado: -1 }, efeitos: [] },
  { n: 17, ini: 12.72, orig: 12.50, gatilho: 'cada um dos homens', efeitos: [['e13', 12.72], ['e14', 13.02], ['e15', 13.17]] },
  { n: 18, ini: 13.52, orig: 13.50, gatilho: 'na frente dele', efeitos: [] },
  { n: 19, ini: 14.55, orig: 14.50, gatilho: 'esses', efeitos: [['e16', 14.53]] },
  { n: 20, ini: 14.80, orig: 14.75, gatilho: 'mesmos olhos', efeitos: [['e17', 15.03], ['e18', 15.25], ['e19', 15.49]] },
];

/* O filme inteiro: os 37 planos em ordem, cada um com a câmera medida no original (medidas.js). */
import { iniciar, AJUSTE } from './luz.js';
import { capsulasPlanos } from './cena_capsulas.js';
import { patio } from './cena_patio.js';
import { salaoPlanos } from './cena_salao.js';
import { planos as apartamento } from './cena_apartamento.js';
import { planos as noite } from './cena_noite.js';

export const PLANOS = [...capsulasPlanos, patio, ...salaoPlanos, ...apartamento, ...noite].sort((a, b) => a.ini - b.ini);
if (PLANOS.length !== 37) console.warn('planos:', PLANOS.length);
/* Calibração medida: rendi a prévia, medi com medir_todos.py e multipliquei o zoom (em escala log) pela razão original/nosso.
   O avanço da câmera mede o que está na distância do alvo; o fluxo óptico pesa mais o que está perto, por isso a correção.
   Rodada 1 (prévia 540x960). P1 e P21 têm movimento próprio e são corrigidos no próprio plano. P17 fica de fora (medida do original não vale). */
const CAL1 = { 4: 0.26, 5: 0.647, 6: 1.241, 9: 0.675, 10: 0.365, 11: 1.383, 13: 1.168, 14: 0.387, 16: 1.932, 19: 1.158, 20: 0.352,
  22: 1.118, 23: 0.654, 25: 1.36, 26: 0.731, 28: 0.839, 29: 0.716, 31: 2.053, 33: 2.164, 34: 0.69, 35: 0.578, 36: 0.818, 37: 1.095 };
/* Rodada 2 (segunda prévia): só os planos que ainda saíram fora da tolerância. */
const CAL2 = { 4: 0.862 };
/* Rodada 3 (render final 1080x1920): P7 e P9 (no P9 a lente mudou de 45 para 38 mm para o rosto não encher a tela).
   P31 e P33 ficam sem calibração: no nosso e no original o rastreamento segue o farol e as botas, que se mexem,
   e não a câmera; a medida muda de uma rodada para outra (P33: +4,4%, +13,7%, +1,5%). A câmera usa o zoom medido no original. */
const CAL3 = { 7: 1.196, 9: 0.843 };
const SEM_CAL = new Set(['31', '33']);
for (const n of new Set([...Object.keys(CAL1), ...Object.keys(CAL2), ...Object.keys(CAL3)])) AJUSTE[n] = SEM_CAL.has(n) ? 1 : (CAL1[n] ?? 1) * (CAL2[n] ?? 1) * (CAL3[n] ?? 1);
iniciar(PLANOS);

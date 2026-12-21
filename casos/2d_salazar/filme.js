/* Filme 2D do Salazar: junta os planos de cada cena, em ordem de tempo, e entrega window.frame(t). */
import { montar } from './motor2d.js';
import { PALAVRAS } from './narracao.js';
import { TRAVA } from './cena_gancho.js';

const MODULOS = ['cena_gancho.js', 'cena_rua.js', 'cena_censura.js', 'cena_cafe.js', 'cena_noite.js', 'cena_tarrafal.js', 'cena_fim.js'];
export const CTA_INI = 66.929, TOTAL = 69.92;
/* fala do CTA (cauda_cta.wav em 66,929 s; início pela energia 67,224, demais palavras pelo Whisper) */
const CTA_PAL = [['Segue', 67.224, 67.489], ['o', 67.489, 67.569], ['perfil', 67.569, 67.989], ['pra', 67.989, 68.149], ['não', 68.149, 68.329], ['perder', 68.329, 68.589], ['o', 68.589, 68.789], ['próximo.', 68.789, 69.069]];

/* palavras-chave em laranja na legenda */
const CHAVES = new Set(['DITADOR', 'VIDA', 'SALAZAR', 'PORTUGAL', 'ISQUEIRO', 'LICENÇA', 'GOVERNO', 'CIGARRO', 'MULTA', '250', 'ESCUDOS', 'FISCAL', 'LEVA', 'FÓSFOROS', 'NACIONAIS', 'VIZINHO', 'SORRI', 'DIA', 'JORNAL', 'CENSOR', 'LÁPIS', 'AZUL', 'RISCA', 'CARIMBA', 'VISADO', 'CENSURA', 'CAFÉ', 'HOMEM', 'PIDE', 'INFORMANTES', 'BUFOS', 'RECLAMA', 'ANOTA', 'MADRUGADA', 'PORTA', 'PRISÃO', 'DORMIR', 'DIAS', 'TARRAFAL', 'MORTE', '30', 'MORREM', 'ESPOSA', 'AUTORIZAÇÃO', '36', 'ANOS', 'CADEIRA', '68', '1970', 'SOBREVIVERIA?', 'ISQUEIRO?', 'SEGUE', 'PERFIL', 'PRÓXIMO']);

async function fontes() {
  for (const [p, u] of [[900, 'poppins-latin-900-normal.woff2'], [700, 'poppins-latin-700-normal.woff2']]) {
    const f = new FontFace('Poppins', `url(/node_modules/@fontsource/poppins/files/${u})`, { weight: String(p) }); await f.load(); document.fonts.add(f);
  }
  await document.fonts.load('100px Impact'); await document.fonts.ready;
}

await fontes();
const PLANOS = [];
for (const m of MODULOS) {
  try { const x = await import('./' + m); PLANOS.push(...x.planos); }
  catch (e) { console.error('falhou ' + m + ': ' + e.message); if (!String(e.message).includes('Failed to fetch')) throw e; }
}
PLANOS.sort((a, b) => a.ini - b.ini);
montar(PLANOS, {
  palavras: [...PALAVRAS, ...CTA_PAL], chave: (w) => CHAVES.has(w),
  impactos: [[TRAVA, 0.9], [11.64, 0.8], [14.7, 0.4], [27.26, 1], [39.71, 0.4], [41.25, 0.9], [41.58, 0.8], [41.9, 0.7], [43.3, 0.8], [47.23, 0.7], [58.38, 1], [64.78, 0.5]],
  ctaIni: CTA_INI, ganchoAte: 5.0,
  pilulasFixas: [{ s: 'SALAZAR • ESTADO NOVO', estilo: 'contorno' }, { s: 'PORTUGAL 1932–68', estilo: 'cheia' }],
});

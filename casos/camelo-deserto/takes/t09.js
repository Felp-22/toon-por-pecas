/* Take 9 (plano aberto): o sol cozinha o bicho. O termômetro vai ao vermelho, ele sua (a água do medidor cai), seca (medidor zera) e morre (fica cinza, a cabeça cai, X vermelho). */
import { lerp, rampa, suave, mola, camera, linear, radial, acaso } from '../motor2d.js';
import { ceu, nuvem, dunas, chao, sombra, ondasDeCalor } from '../pecas/cenario.js';
import { animal } from '../pecas/animal.js';
import { termometro } from '../pecas/hud.js';
import { medidor, xis, gota, tingido } from '../pecas/extras.js';

const HZ = 640, Y_PES = 1300, X = 375, S = .74, PASSO = 80, CICLOS = .55;
const SOL = [600, 366];
const OBJ = [{ tipo: 'tufo', x: 1440, y: 1130, s: .8, semente: 2 }, { tipo: 'tufo', x: 760, y: 1248, s: .75, semente: 6 }, { tipo: 'pedra', x: 640, y: 905, s: 1.3 }, { tipo: 'pedra', x: 300, y: 1690 }, { tipo: 'tufo', x: 900, y: 1760, semente: 7 }];

/* Quantos ciclos de passo faltam para parar (negativo antes, zero depois): anda de t0 até s0 e freia até s1. Parado, o bicho fica na pose padrão. */
function ciclos(t, t0, s0, s1, v) { const f = k => { const u = rampa(k, s0, s1); return v * (Math.min(k, s0) - t0 + (s1 - s0) * (u - u * u * u + u * u * u * u / 2)); }; return f(t) - f(s1); }

/* Sol grande de desenho: clarão que pulsa, raios em ponta que giram e disco amarelo. forca de 0 a 1. */
function solForte(ctx, x, y, r, t, forca) {
  ctx.save(); ctx.translate(x, y);
  const pulso = 1 + .05 * Math.sin(t * 9) * forca, rc = r * (2.5 + .7 * forca) * (1 + .08 * Math.sin(t * 6) * forca);
  ctx.fillStyle = radial(ctx, 0, 0, r * .5, rc, [[0, `rgba(255,238,150,${.6 + .3 * forca})`], [.45, `rgba(255,205,90,${.2 + .22 * forca})`], [1, 'rgba(255,190,60,0)']]);
  ctx.beginPath(); ctx.arc(0, 0, rc, 0, 7); ctx.fill();
  const n = 14, giro = t * .35; ctx.lineJoin = 'round';
  for (let i = 0; i < n; i++) { const a = giro + i / n * Math.PI * 2, comp = r * (1.3 + (i % 2 ? .16 : .4) * (.5 + .5 * forca) + .09 * Math.sin(t * 8 + i * 2.1) * forca), l = .12, rb = r * 1.1;
    ctx.beginPath(); ctx.moveTo(Math.cos(a - l) * rb, Math.sin(a - l) * rb); ctx.lineTo(Math.cos(a) * comp, Math.sin(a) * comp); ctx.lineTo(Math.cos(a + l) * rb, Math.sin(a + l) * rb); ctx.closePath();
    ctx.fillStyle = '#FFC21A'; ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = '#C96A00'; ctx.stroke(); }
  ctx.beginPath(); ctx.arc(0, 0, r * pulso, 0, 7); ctx.fillStyle = radial(ctx, 0, 0, r * .1, r * pulso, [[0, '#FFFCD8'], [.6, '#FFE24A'], [1, '#FFB400']], -r * .3, -r * .3); ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = '#C96A00'; ctx.stroke();
  ctx.restore();
}
/* Facho do sol em cima do corpo. */
function facho(ctx, t, k) {
  if (k <= 0) return; const p = .8 + .2 * Math.sin(t * 10);
  ctx.save(); ctx.fillStyle = linear(ctx, SOL[0], SOL[1], 380, 900, [[0, `rgba(255,232,120,${.4 * k * p})`], [1, `rgba(255,170,60,${.2 * k * p})`]]);
  ctx.beginPath(); ctx.moveTo(SOL[0] - 60, SOL[1] + 40); ctx.lineTo(SOL[0] + 60, SOL[1] + 40); ctx.lineTo(650, 1010); ctx.lineTo(110, 1010); ctx.closePath(); ctx.fill(); ctx.restore();
}
/* Suor: gotas azul-claras que nascem no corpo, escorrem e pingam no chão. */
const SUOR = [[170, 880], [215, 950], [262, 862], [300, 930], [345, 985], [392, 872], [430, 940], [475, 990], [520, 882], [565, 940], [598, 884], [690, 812], [780, 730], [250, 1000], [410, 1012], [540, 1000], [840, 700], [330, 870]];
function suor(ctx, t, t0, forca) {
  if (forca <= 0) return;
  SUOR.forEach(([x, y], i) => {
    const per = .8 + acaso(i * 2.3) * .35, f = (((t - t0) / per + acaso(i * 5.9)) % 1 + 1) % 1, R = 13 + 6 * acaso(i * 3.7);
    const cresce = rampa(f, 0, .16), desce = suave(f, .16, .5) * 44, cai = rampa(f, .5, .95), yChao = Y_PES + 4 - acaso(i * 1.3) * 26;
    const yy = Math.min(yChao, y + desce + cai * cai * (yChao - y - 44));
    if (f < .95) gota(ctx, x + Math.sin(i * 2.1) * 3, yy, R * cresce, '#9ADCFF', forca);
    else { const q = (f - .95) / .05; ctx.save(); ctx.globalAlpha = forca * (1 - q); ctx.strokeStyle = '#6FC3F5'; ctx.lineWidth = 4; ctx.beginPath(); ctx.ellipse(x, yChao, 10 + 22 * q, 3 + 6 * q, 0, 0, 7); ctx.stroke(); ctx.restore(); }
  });
}

export function t09(ctx, t, D, F) {
  const sol = D(17, 'sol'), coz = D(17, 'cozinhá-lo'), ele = D(18, 'ele'), sua = D(18, 'sua'), seca = D(18, 'seca'), morre = D(18, 'morre');
  const solK = suave(t, sol.a, sol.a + .3), cozK = suave(t, coz.a, coz.b - .1);
  const suaK = suave(t, sua.a, sua.a + .18) * (1 - suave(t, seca.a, seca.a + .3)), secaK = suave(t, seca.a, seca.b), morto = suave(t, morre.a, morre.a + .3);
  const ciclo = ciclos(t, F.de, ele.a, sua.a + .25, CICLOS), d = ciclo * PASSO / .6;
  const o = { horizonte: HZ, yPes: Y_PES, desloca: d * S, t, objetos: OBJ };
  const zoom = lerp(1, 1.05, suave(t, F.de, F.ate)), PX = X + 60;
  ctx.save(); camera(ctx, zoom, PX, Y_PES);
  ceu(ctx, { ...o, sol: SOL, raiosDe: SOL, raioDe: .45, raios: .45 + .45 * solK });
  nuvem(ctx, 900 - (t - F.de) * 9, 330, 1.0); nuvem(ctx, 250 - (t - F.de) * 7, 560, .6);
  solForte(ctx, SOL[0], SOL[1], lerp(76, 94, mola(rampa(t, sol.a, sol.a + .4))), t, .3 + .7 * Math.max(solK, cozK));
  dunas(ctx, o); chao(ctx, o);
  sombra(ctx, X + 30, Y_PES + 8, 300, 24, .3);
  facho(ctx, t, cozK * (1 - .5 * morto));
  // o bicho: treme de calor, avermelha; quando morre fica cinza e a cabeça cai
  const treme = cozK * (1 - morto) * Math.sin(t * 52) * 1.8;
  const cinza = Math.max(.45 * secaK, morto);                              // ao secar ele já perde a cor; morto fica todo cinza
  ctx.save(); if (cinza > 0) ctx.filter = `grayscale(${cinza.toFixed(3)}) brightness(${(1 - .1 * morto).toFixed(3)})`;
  tingido(ctx, c => animal(c, { x: X + treme, y: Y_PES, s: S, perna: 2, pescoco: 'longo', pe: 'largo', fase: .08 + ciclo, passo: PASSO, balanco: 3, t,
    agacha: 10 * secaK + 34 * morto + Math.sin(t * 2.2) * 2 * (1 - morto), inclina: .035 * morto,
    cabecaBaixa: .12 + .25 * cozK + .45 * secaK + 1.2 * suave(t, morre.a, morre.a + .38), olhoFechado: Math.max(.45 * secaK, suave(t, morre.a, morre.a + .2)) }),
    c => { const q = .24 * cozK * (1 - secaK); if (q > 0) { c.fillStyle = `rgba(255,96,20,${q})`; c.fillRect(-400, -400, 1900, 2800); } if (morto > 0) { c.fillStyle = `rgba(150,146,140,${.5 * morto})`; c.fillRect(-400, -400, 1900, 2800); } });
  ctx.restore();
  const quente = cozK * (1 - .7 * morto);
  if (quente > 0) ondasDeCalor(ctx, [[170, 826], [262, 812], [352, 806], [442, 808], [530, 814], [612, 826], [700, 760], [800, 668], [905, 664]], t, `rgba(255,246,214,${.95 * quente})`, 1.15);
  suor(ctx, t, sua.a, suaK);
  xis(ctx, 392, 925, 250, (t - (morre.a + .1)) / .3);
  ctx.restore();
  // medidores do lado esquerdo: termômetro do corpo (com fio até o lombo) e água
  const nivel = lerp(lerp(.5, .6, solK), .97, cozK), agua = lerp(lerp(.3, .12, suave(t, sua.a, seca.a)), 0, secaK)   /* começa em 30%, onde o plano 8 deixou o medidor */;
  const yL0 = Y_PES + S * (-(213 * 2 * .94 + 34) - 72 - 96 + 10 * secaK + 34 * morto), xL = PX + zoom * (214 - PX), yL = Y_PES + zoom * (yL0 - Y_PES);
  ctx.save(); ctx.lineCap = 'round';
  for (const [cor, lw] of [['#1E1410', 12], ['#fff', 5]]) { ctx.strokeStyle = cor; ctx.lineWidth = lw; ctx.beginPath(); ctx.moveTo(166, 650); ctx.quadraticCurveTo(170, (650 + yL) / 2, xL, yL); ctx.stroke(); }
  ctx.fillStyle = '#1E1410'; ctx.beginPath(); ctx.arc(xL, yL, 13, 0, 7); ctx.fill(); ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(xL, yL, 7.5, 0, 7); ctx.fill(); ctx.restore();
  termometro(ctx, 166, 296, nivel, t, 1, 1.5);
  medidor(ctx, 318, 296, agua, 'agua', t, 1, 1.18);
}

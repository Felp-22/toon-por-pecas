/* Take 10 (plano aberto): em vez de lutar contra o calor, o corpo o guarda. De dia o bicho fica alaranjado (quente) e NÃO sua: a água fica cheia e parada.
   O sol cruza o céu; à noite o calor sai do corpo em ondas, a cor volta ao normal e o termômetro desce ao verde. */
import { lerp, rampa, suave, mola, camera, linear, radial, acaso } from '../motor2d.js';
import { ceu, nuvem, dunas, chao, sombra, ondasDeCalor } from '../pecas/cenario.js';
import { animal } from '../pecas/animal.js';
import { termometro } from '../pecas/hud.js';
import { medidor, gota, ceuNoite, veuNoite, tingido } from '../pecas/extras.js';

const HZ = 640, Y_PES = 1300, X = 375, S = .74, PASSO = 80, CICLOS = .5;
const OBJ = [{ tipo: 'tufo', x: 1440, y: 1130, s: .8, semente: 2 }, { tipo: 'tufo', x: 760, y: 1248, s: .75, semente: 6 }, { tipo: 'pedra', x: 640, y: 905, s: 1.3 }, { tipo: 'pedra', x: 300, y: 1690 }, { tipo: 'tufo', x: 900, y: 1760, semente: 7 }];

/* Quantos ciclos de passo faltam para parar (negativo antes, zero depois): anda de t0 até s0 e freia até s1. */
function ciclos(t, t0, s0, s1, v) { const f = k => { const u = rampa(k, s0, s1); return v * (Math.min(k, s0) - t0 + (s1 - s0) * (u - u * u * u + u * u * u * u / 2)); }; return f(t) - f(s1); }

/* O sol é o MESMO dos outros planos (ceu() com sol e raiosDe). Aqui só um reforço por cima: clarão amarelo macio que pulsa, sem disco. */
function solForte(ctx, x, y, r, t, forca) {
  ctx.save(); ctx.translate(x, y);
  const pulso = 1 + .05 * Math.sin(t * 9) * forca, R = r * (1.45 + .4 * forca) * (1 + .04 * Math.sin(t * 6) * forca);   // nada passa de 1,92 r
  const n = 12, giro = t * .22;                                         // raios discretos: cunhas claras e macias, sem contorno
  for (let i = 0; i < n; i++) { const a = giro + i / n * Math.PI * 2, l = .1 + .035 * (i % 2), ri = r * .9, Ri = R * (i % 2 ? .86 : 1);
    ctx.fillStyle = linear(ctx, Math.cos(a) * ri, Math.sin(a) * ri, Math.cos(a) * Ri, Math.sin(a) * Ri, [[0, `rgba(255,242,170,${.3 + .55 * forca})`], [1, 'rgba(255,242,170,0)']]);
    ctx.beginPath(); ctx.moveTo(Math.cos(a - l) * ri, Math.sin(a - l) * ri); ctx.lineTo(Math.cos(a - l * .25) * Ri, Math.sin(a - l * .25) * Ri); ctx.lineTo(Math.cos(a + l * .25) * Ri, Math.sin(a + l * .25) * Ri); ctx.lineTo(Math.cos(a + l) * ri, Math.sin(a + l) * ri); ctx.closePath(); ctx.fill(); }
  ctx.fillStyle = radial(ctx, 0, 0, r * .6, R, [[0, `rgba(255,246,190,${.7 + .25 * forca})`], [.4, `rgba(255,226,120,${.28 + .25 * forca})`], [1, 'rgba(255,220,110,0)']]);   // clarão macio
  ctx.beginPath(); ctx.arc(0, 0, R, 0, 7); ctx.fill();
  ctx.beginPath(); ctx.arc(0, 0, r * pulso, 0, 7); ctx.fillStyle = radial(ctx, 0, 0, r * .1, r * pulso, [[0, '#FFFEF0'], [.65, '#FFF3B0'], [1, '#FFDC62']], -r * .25, -r * .25); ctx.fill();   // disco sem contorno duro
  ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(255,196,70,.55)'; ctx.stroke();
  ctx.restore();
}
/* Sinal verde de "certo" (a água não foi gasta). */
function certo(ctx, x, y, r, k) {
  if (k <= 0) return; const s = mola(k);
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  ctx.beginPath(); ctx.arc(0, 0, r, 0, 7); ctx.fillStyle = '#35C759'; ctx.fill(); ctx.lineWidth = 7; ctx.strokeStyle = '#1E1410'; ctx.stroke();
  ctx.strokeStyle = '#fff'; ctx.lineWidth = r * .3; ctx.beginPath(); ctx.moveTo(-r * .45, r * .02); ctx.lineTo(-r * .12, r * .36); ctx.lineTo(r * .48, -r * .34); ctx.stroke(); ctx.restore();
}
/* Placa de "sem suor": gota riscada (em vez de lutar contra o calor suando). */
function semSuor(ctx, x, y, r, k, alfa) {
  if (k <= 0 || alfa <= 0) return; const s = mola(k);
  ctx.save(); ctx.globalAlpha *= alfa; ctx.translate(x, y); ctx.scale(s, s); ctx.lineCap = 'round';
  ctx.beginPath(); ctx.arc(0, 0, r, 0, 7); ctx.fillStyle = 'rgba(255,255,255,.94)'; ctx.fill();
  gota(ctx, 0, r * .26, r * .42, '#9ADCFF');
  for (const [cor, lw] of [['#1E1410', r * .3], ['#E9212B', r * .19]]) { ctx.strokeStyle = cor; ctx.lineWidth = lw; ctx.beginPath(); ctx.arc(0, 0, r, 0, 7); ctx.moveTo(-r * .7, -r * .7); ctx.lineTo(r * .7, r * .7); ctx.stroke(); }
  ctx.restore();
}
/* Bolinhas de calor que saem do sol e entram no corpo (o corpo guarda o calor). */
function calorEntra(ctx, t, sx, sy, forca) {
  if (forca <= 0) return;
  for (let i = 0; i < 13; i++) { const f = ((t * .9 + acaso(i * 3.3)) % 1 + 1) % 1, ax = 170 + acaso(i * 7.1) * 430, ay = 850 + acaso(i * 2.9) * 110;
    const x = lerp(sx + (acaso(i * 5.3) - .5) * 120, ax, f), y = lerp(sy + 60, ay, f * f), r = 27 * (1 - .45 * f), a = forca * Math.sin(Math.PI * Math.min(1, f * 1.15)) * .9;
    ctx.fillStyle = radial(ctx, x, y, 0, r, [[0, `rgba(255,236,150,${a})`], [.5, `rgba(255,150,40,${a * .8})`], [1, 'rgba(255,120,20,0)']]); ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill(); }
}

export function t10(ctx, t, D, F) {
  const lutar = D(19, 'lutar'), guarda = D(19, 'guarda'), deixe = D(20, 'deixe'), quente = D(20, 'quente'), todo = D(20, 'todo'), soltar = D(21, 'soltar'), calor = D(21, 'calor'), noite = D(21, 'noite');
  const guardaK = suave(t, guarda.a, guarda.a + .4), quenteK = suave(t, quente.a, todo.b);
  const noiteK = suave(t, soltar.a, calor.a + .1), soltaK = suave(t, soltar.a, soltar.a + .3), esfria = suave(t, calor.a, noite.a + .25), luaK = suave(t, soltar.a + .1, noite.a + .1);
  const ciclo = ciclos(t, F.de, todo.b, soltar.b, CICLOS), d = ciclo * PASSO / .6;
  const o = { horizonte: HZ, yPes: Y_PES, desloca: d * S, t, objetos: OBJ };
  // o sol cruza o céu durante "deixe o corpo ficar quente o dia todo" e se põe quando o calor é solto
  const u = lerp(.3, 1.08, suave(t, deixe.a, soltar.a + .25)), sx = lerp(300, 950, u), sy = 660 - Math.sin(Math.PI * Math.min(1, u)) * 252 + Math.max(0, u - 1) * 500;
  const tarde = suave(u, .62, 1);
  const zoom = lerp(1, 1.03, suave(t, F.de, F.ate)), PX = X + 60;
  ctx.save(); camera(ctx, zoom, PX, Y_PES);
  ceu(ctx, { ...o, sol: [sx, sy], raiosDe: [sx, sy], raioDe: .9, raios: .7 * (1 - tarde) });
  if (tarde > 0) { ctx.fillStyle = linear(ctx, 0, 180, 0, HZ, [[0, `rgba(255,150,70,0)`], [1, `rgba(255,140,50,${.7 * tarde})`]]); ctx.fillRect(-200, -200, 1500, HZ + 200); }
  nuvem(ctx, 900 - (t - F.de) * 12, 330, 1.0); nuvem(ctx, 520 - (t - F.de) * 9, 545, .6);
  solForte(ctx, sx, sy, 64, t, .45 + .35 * quenteK);
  ceuNoite(ctx, HZ, noiteK, t, [640, lerp(600, 400, luaK)]);
  dunas(ctx, o); chao(ctx, o);
  sombra(ctx, X + 30, Y_PES + 8, 300, 24, .3);
  // corpo quente: brilho laranja em volta e tinta laranja por cima do desenho (some à noite)
  const tinta = guardaK * (1 - esfria), pulso = .85 + .15 * Math.sin(t * 5);
  if (tinta > 0) { ctx.save(); ctx.translate(385, 930); ctx.scale(1, .55); ctx.fillStyle = radial(ctx, 0, 0, 120, 420, [[0, `rgba(255,150,30,${.55 * tinta * pulso * (.6 + .4 * quenteK)})`], [1, 'rgba(255,150,30,0)']]); ctx.beginPath(); ctx.arc(0, 0, 420, 0, 7); ctx.fill(); ctx.restore(); }
  calorEntra(ctx, t, sx, sy, guardaK * (1 - noiteK));
  tingido(ctx, c => animal(c, { x: X, y: Y_PES, s: S, perna: 2, pescoco: 'longo', pe: 'largo', fase: .08 + ciclo, passo: PASSO, balanco: 3, t,
    agacha: Math.sin(t * 2.2) * 2, cabecaBaixa: .12 + .04 * Math.sin(t * 1.7), olhoFechado: suave(t, quente.a + .02, quente.a + .09) * (1 - suave(t, quente.a + .15, quente.a + .23)) }),
    c => { if (tinta > 0) { c.fillStyle = `rgba(255,128,10,${(.4 + .12 * quenteK * pulso) * tinta})`; c.fillRect(-400, -400, 1900, 2800); } });
  veuNoite(ctx, noiteK * .92);
  // à noite o calor guardado sai do corpo para cima
  if (soltaK > 0) { const a = soltaK * (1 - .55 * suave(t, noite.b, noite.b + .6));
    ondasDeCalor(ctx, [[160, 830], [232, 812], [304, 806], [376, 800], [448, 806], [520, 810], [592, 824], [664, 770], [740, 706], [826, 650], [905, 660], [268, 760], [412, 752], [556, 764]], t * 1.5, `rgba(255,176,70,${.98 * a})`, 1.5); }
  ctx.restore();
  // medidores: o termômetro do corpo sobe sem alarme; a água fica cheia e parada
  const nivel = lerp(lerp(lerp(.48 + .05 * suave(t, lutar.a, guarda.a) + .012 * Math.sin(t * 11), .6, guardaK), .7, quenteK), .2, suave(t, soltar.a + .1, noite.b));   // quente e tudo bem: laranja forte, nunca o alarme (que liga acima de .8)
  const yL0 = Y_PES + S * (-(213 * 2 * .94 + 34) - 72 - 96), xL = PX + zoom * (214 - PX), yL = Y_PES + zoom * (yL0 - Y_PES);
  ctx.save(); ctx.lineCap = 'round';
  for (const [cor, lw] of [['#1E1410', 12], ['#fff', 5]]) { ctx.strokeStyle = cor; ctx.lineWidth = lw; ctx.beginPath(); ctx.moveTo(166, 650); ctx.quadraticCurveTo(170, (650 + yL) / 2, xL, yL); ctx.stroke(); }
  ctx.fillStyle = '#1E1410'; ctx.beginPath(); ctx.arc(xL, yL, 13, 0, 7); ctx.fill(); ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(xL, yL, 7.5, 0, 7); ctx.fill(); ctx.restore();
  termometro(ctx, 166, 296, nivel, t, 1, 1.5);
  medidor(ctx, 318, 296, .33, 'agua', t, 1, 1.18);                       // um terço, parado: ele não gasta água suando (não é "encheu")
  certo(ctx, 392, 392, 30, (t - guarda.a - .1) / .3);
  semSuor(ctx, 452, 716, 66, (t - lutar.a) / .3, 1 - suave(t, deixe.a - .1, deixe.a + .15));
}

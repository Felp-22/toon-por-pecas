/* Take 11 (plano aberto): finalmente água. O bicho chega a uma poça, abaixa a cabeça e bebe: o contador sobe de 5 L a 100 L, a barriga enche de azul e a poça baixa. */
import { lerp, rampa, suave, mola, camera, linear, mistura, curva, textoContornado } from '../motor2d.js';
import { ceu, nuvem, dunas, chao, sombra, tufo } from '../pecas/cenario.js';
import { animal } from '../pecas/animal.js';
import { medidor, tingido } from '../pecas/extras.js';

const HZ = 640, Y_PES = 1300, X = 375, S = .74, PASSO = 80, CICLOS = .85;
const B_BEBE = 3.4;                                   // cabecaBaixa com o focinho dentro da poça
const POCA = { x: 774, y: 1236, rx: 98, ry: 34 };     // com a borda molhada vai de x 668 a 880: nunca passa de 880    // poça à direita das patas da frente, dentro de x 887
const OBJ = [{ tipo: 'tufo', x: 1440, y: 1130, s: .8, semente: 2 }, { tipo: 'pedra', x: 640, y: 905, s: 1.3 }, { tipo: 'pedra', x: 300, y: 1690 }, { tipo: 'tufo', x: 900, y: 1760, semente: 7 }, { tipo: 'pedra', x: 180, y: 1120, s: 1.1 }];

/* Quantos ciclos de passo faltam para parar (negativo antes, zero depois): anda de t0 até s0 e freia até s1. */
function ciclos(t, t0, s0, s1, v) { const f = k => { const u = rampa(k, s0, s1); return v * (Math.min(k, s0) - t0 + (s1 - s0) * (u - u * u * u + u * u * u * u / 2)); }; return f(t) - f(s1); }

/* Onde fica a boca do bicho na tela, para um dado cabecaBaixa (mesmas contas do pescoço em animal.js). */
function boca(b, yC) { const r = .06 + .32 * b, c = Math.cos(r), s = Math.sin(r), lx = 202, ly = 36; return [X + S * (588 + lx * c - ly * s), Y_PES + S * (yC - 300 + 150 * b + lx * s + ly * c)]; }
/* Ponto do lado de baixo do pescoço (traqueia), u de 0 (ombro) a 1 (cabeça). */
function goela(b, yC, u) {
  const P = [[262, -76], [430, -70 + b * 30], [470, -300 + b * 110], [596, -306 + b * 150]];
  const pt = k => { const v = 1 - k; return [v * v * v * P[0][0] + 3 * v * v * k * P[1][0] + 3 * v * k * k * P[2][0] + k * k * k * P[3][0], v * v * v * P[0][1] + 3 * v * v * k * P[1][1] + 3 * v * k * k * P[2][1] + k * k * k * P[3][1]]; };
  const a = pt(Math.max(0, u - .01)), c = pt(Math.min(1, u + .01)), L = Math.hypot(c[0] - a[0], c[1] - a[1]), tx = (c[0] - a[0]) / L, ty = (c[1] - a[1]) / L, [x, y] = pt(u), w = lerp(64, 34, u) * .86;
  return [X + S * (x - ty * w), Y_PES + S * (yC + y + tx * w)];
}
function estrela(ctx, x, y, r, alfa) {
  if (alfa <= 0 || r <= 0) return; ctx.save(); ctx.globalAlpha *= alfa; ctx.translate(x, y); ctx.fillStyle = '#fff';
  ctx.beginPath(); for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4, q = i % 2 ? r * .22 : r; ctx.lineTo(Math.cos(a) * q, Math.sin(a) * q); } ctx.closePath(); ctx.fill(); ctx.restore();
}
/* Poça: areia molhada em volta, água azul com reflexos. brilho de 0 a 1 acende a água; nivel de 1 a 0 encolhe a água dentro da borda molhada. */
function poca(ctx, x, y, rx, ry, t, brilho, nivel) {
  ctx.save(); ctx.translate(x, y);
  ctx.fillStyle = 'rgba(150,100,45,.45)'; ctx.beginPath(); ctx.ellipse(0, 4, rx + 8, ry + 9, 0, 0, 7); ctx.fill();
  ctx.fillStyle = '#B98A4A'; ctx.beginPath(); ctx.ellipse(0, 0, rx + 6, ry + 5, 0, 0, 7); ctx.fill();
  const k = lerp(.82, 1, nivel), ax = rx * k, ay = ry * k, yy = (1 - k) * 4;
  ctx.beginPath(); ctx.ellipse(0, yy, ax, ay, 0, 0, 7);
  ctx.fillStyle = linear(ctx, 0, -ay, 0, ay, [[0, mistura('#7CC4EA', '#9BE2FF', brilho)], [.5, mistura('#3C8FCC', '#2F9FEF', brilho)], [1, '#1B6FC4']]); ctx.fill();
  ctx.lineWidth = 4; ctx.strokeStyle = '#0F4A8C'; ctx.stroke();
  ctx.save(); ctx.clip(); ctx.strokeStyle = `rgba(255,255,255,${.5 + .35 * brilho})`; ctx.lineWidth = 4; ctx.lineCap = 'round';
  for (let i = 0; i < 5; i++) { const px = -ax * .7 + i * ax * .34 + Math.sin(t * 1.8 + i * 2) * 8, py = yy - ay * .45 + (i % 3) * ay * .32; ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(px + 34 + 10 * Math.sin(t * 2.4 + i), py); ctx.stroke(); }
  ctx.restore();
  ctx.restore();
}
function relogio(ctx, x, y, r, t) {
  ctx.save(); ctx.translate(x, y); ctx.lineCap = 'round';
  ctx.beginPath(); ctx.arc(0, 0, r, 0, 7); ctx.fillStyle = '#fff'; ctx.fill(); ctx.lineWidth = 8; ctx.strokeStyle = '#1E1410'; ctx.stroke();
  ctx.lineWidth = 3; for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; ctx.beginPath(); ctx.moveTo(Math.cos(a) * r * .74, Math.sin(a) * r * .74); ctx.lineTo(Math.cos(a) * r * .86, Math.sin(a) * r * .86); ctx.stroke(); }
  const am = -Math.PI / 2 + t * 5, ah = -Math.PI / 2 + t * .6;
  ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.cos(ah) * r * .42, Math.sin(ah) * r * .42); ctx.stroke();
  ctx.strokeStyle = '#E9212B'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.cos(am) * r * .68, Math.sin(am) * r * .68); ctx.stroke();
  ctx.fillStyle = '#1E1410'; ctx.beginPath(); ctx.arc(0, 0, 5, 0, 7); ctx.fill(); ctx.restore();
}

export function t11(ctx, t, D, F) {
  const fin = D(22, 'finalmente'), agua = D(22, 'água'), ele = D(23, 'ele'), bebe = D(23, 'bebe'), litros = D(23, 'litros'), dez = D(23, 'dez');
  const brilho = suave(t, agua.a, agua.a + .25), desce = suave(t, ele.a, bebe.a + .1), bebeK = suave(t, bebe.a + .05, bebe.a + .2);
  const enche = rampa(t, bebe.a + .1, litros.a);                       // de 5 L a 100 L: chega a 100 em "litros"
  const anda = rampa(t, F.de, agua.a + .15), ciclo = -.45 * (1 - anda) * (1 - anda), xA = X + ciclo * PASSO / .6 * S;   // dois passos cansados até a poça; o chão e a poça ficam parados (a poça nunca sai da área segura)
  const o = { horizonte: HZ, yPes: Y_PES, desloca: 0, t, objetos: OBJ };
  const zoom = lerp(1, 1.04, suave(t, agua.a, F.ate)), PX = 880;      // o ponto do zoom fica do lado da poça, para ela não sair da área segura
  ctx.save(); camera(ctx, zoom, PX, Y_PES);
  ceu(ctx, { ...o, sol: [620, 380], raiosDe: [620, 380], raioDe: .3, raios: .7 });
  nuvem(ctx, 880 - (t - F.de) * 9, 350, 1.05); nuvem(ctx, 470 - (t - F.de) * 7, 560, .6);
  dunas(ctx, o); chao(ctx, o);
  // a poça vem com o chão enquanto ele anda e para no lugar quando ele para
  const px = POCA.x;
  tufo(ctx, px - POCA.rx + 8, POCA.y - POCA.ry + 2, .7, 3, t); tufo(ctx, px + POCA.rx - 22, POCA.y - POCA.ry + 4, .62, 9, t); tufo(ctx, px + 16, POCA.y - POCA.ry - 8, .6, 5, t);
  poca(ctx, px, POCA.y, POCA.rx, POCA.ry, t, brilho, 1 - enche);
  sombra(ctx, xA + 30, Y_PES + 8, 300, 24, .3);
  // o bicho: olha a água, abaixa a cabeça e bebe; a barriga enche de azul
  const cansado = 1 - suave(t, agua.a, agua.a + .22);                  // com sede: cabeça baixa e olho pesado, até ver a água
  const b = .12 + (.5 * cansado + .12 * (1 - cansado)) * (1 - desce) + (B_BEBE - .12) * desce + bebeK * Math.sin((t - bebe.a) * 19) * .05;
  let info;
  tingido(ctx, c => (info = animal(c, { x: xA, y: Y_PES, s: S, perna: 2, pescoco: 'longo', pe: 'largo', fase: .08 + ciclo, passo: PASSO, balanco: 3, t,
    agacha: Math.sin(t * 2.2) * 2 + 8 * desce, cabecaBaixa: b, olhoFechado: Math.max(.5 * cansado, .7 * bebeK) })),
    c => { if (enche <= 0) return; c.save(); c.translate(xA, Y_PES); c.scale(S, S); c.translate(0, info.yC);
      curva(c, [[-250, -112], [-100, -136], [80, -136], [230, -116], [282, -30], [250, 72], [120, 136], [-60, 150], [-220, 122], [-292, 20]]); c.clip();
      const topo = lerp(150, -6, enche); c.beginPath(); c.moveTo(-330, 220); for (let x = -330; x <= 330; x += 20) c.lineTo(x, topo + Math.sin(x * .04 + t * 7) * 6); c.lineTo(330, 220); c.closePath();
      c.fillStyle = 'rgba(40,150,240,.66)'; c.fill(); c.strokeStyle = 'rgba(220,245,255,.9)'; c.lineWidth = 5; c.stroke(); c.restore(); });
  const [bx0, by] = boca(b, info.yC), bx = bx0 + xA - X;
  if (bebeK > 0) {
    // goles subindo pelo pescoço até o corpo
    for (let j = 0; j < 3; j++) { const f = (((t - bebe.a) / .36 + j / 3) % 1 + 1) % 1, [gx0, gy] = goela(b, info.yC, 1 - f * .95), gx = gx0 + xA - X, a = bebeK * Math.sin(Math.PI * f);
      ctx.save(); ctx.globalAlpha = a; ctx.fillStyle = '#49B4F5'; ctx.strokeStyle = '#0F4A8C'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(gx, gy, 13 + 3 * Math.sin(f * 9), 0, 7); ctx.fill(); ctx.stroke(); ctx.fillStyle = 'rgba(255,255,255,.8)'; ctx.beginPath(); ctx.arc(gx - 4, gy - 4, 4, 0, 7); ctx.fill(); ctx.restore(); }
    // ondinhas na água em volta do focinho
    for (let j = 0; j < 3; j++) { const f = ((t * 1.6 + j / 3) % 1 + 1) % 1; ctx.save(); ctx.globalAlpha = bebeK * (1 - f); ctx.strokeStyle = '#EAF8FF'; ctx.lineWidth = 4; ctx.beginPath(); ctx.ellipse(bx - 6, by + 6, 14 + 46 * f, 4 + 12 * f, 0, 0, 7); ctx.stroke(); ctx.restore(); }
  }
  // brilhos da água quando se fala "água"
  const st = [[-70, -8], [-20, 10], [44, -12], [88, 8], [0, -44], [-104, -30], [110, -34]];
  st.forEach(([dx, dy], i) => { const pisca = .5 + .5 * Math.sin(t * 7 + i * 2.3), nasce = mola(rampa(t, agua.a + i * .03, agua.a + .3 + i * .03)); estrela(ctx, px + dx, POCA.y + dy, (i < 4 ? 20 : 30) * nasce * (.6 + .4 * pisca), brilho * (i < 4 ? 1 - .7 * enche : 1 - suave(t, agua.b, agua.b + .4))); });
  { const f = rampa(t, agua.a, agua.a + .5); if (f > 0 && f < 1) { ctx.save(); ctx.globalAlpha = 1 - f; ctx.strokeStyle = '#fff'; ctx.lineWidth = 7; ctx.beginPath(); ctx.ellipse(px, POCA.y, POCA.rx * (1 + .7 * f), POCA.ry * (1 + 1.2 * f), 0, 0, 7); ctx.stroke(); ctx.restore(); } }   // anel de luz na palavra "água"
  ctx.restore();
  // contador de litros, medidor de água e "10 min"
  const aparece = rampa(t, bebe.a, bebe.a + .22), n = Math.min(100, 5 + 5 * Math.floor(enche * 19 + .001)), cheio = suave(t, litros.a, litros.a + .12);
  medidor(ctx, 136, 296, lerp(lerp(.33, .1, suave(t, F.de, Math.min(F.de + .5, agua.a))), 1, enche), 'agua', t, 1, 1.18);   // abre no nível do plano 10 (um terço), cai ao vermelho antes de "água" e enche ao beber
  if (aparece > 0) { const pulo = 1 + .16 * Math.sin(Math.PI * rampa(t, litros.a, litros.a + .3)) + .03 * Math.sin(enche * 19 * Math.PI * 2) * (1 - cheio);
    ctx.save(); ctx.translate(210, 404); ctx.scale(mola(aparece) * pulo, mola(aparece) * pulo); textoContornado(ctx, `${n} L`, 0, 0, 150, cheio > .5 ? '#FFE500' : '#FFFFFF', { alinha: 'left', contorno: .2 }); ctx.restore(); }
  const min = rampa(t, dez.a, dez.a + .22);
  if (min > 0) { ctx.save(); ctx.translate(212, 552); ctx.scale(mola(min), mola(min)); relogio(ctx, 40, 0, 38, t); textoContornado(ctx, '10 min', 98, 2, 76, '#FFFFFF', { alinha: 'left', contorno: .2 }); ctx.restore(); }
}

/* Peças do fim do vídeo, postas por cima do bicho: capa de gordura, corcova e pele (o camelo pronto).
   Usam as medidas do corpo e da cabeça que animal() devolve em o.saida (transformações), para ficarem presas ao desenho. */
import { W, H, clamp, lerp, suave, linear, radial, massa, curva } from '../motor2d.js';
import { animal } from './animal.js';
import { tingido } from './extras.js';

export const GORDURA = { luz: '#FFF6B0', base: '#F6D24A', sombra: '#CFA022', contorno: '#8A6410', fibra: 'rgba(255,255,255,0)', brilho: 'rgba(255,255,240,.55)', traco: 3 };
const PELE = { luz: '#E7C084', base: '#CF9E5C', sombra: '#A9783F', contorno: '#6E4A22', fibra: 'rgba(110,70,30,.16)', brilho: 'rgba(255,240,210,.25)', traco: 3 };
/* A capa (em volta do tronco) e a corcova (em cima das costas) têm o mesmo número de pontos: uma vira a outra. Medidas do corpo. */
const CAPA = [[-372, 10], [-350, -80], [-290, -168], [-100, -190], [90, -190], [270, -168], [338, -70], [326, 60], [265, 152], [120, 204], [-60, 216], [-240, 184], [-340, 110]];
const CORCOVA = [[-196, -112], [-178, -150], [-140, -214], [-84, -280], [-14, -318], [56, -306], [112, -252], [150, -180], [176, -116], [96, -98], [0, -94], [-100, -98], [-160, -102]];
/* Massa amarela: k = 0 é a capa em volta do corpo, k = 1 é a corcova. cresce de 0 a 1 = a capa nascendo da barriga. */
export function gorduraNoCorpo(ctx, saida, k, cresce = 1, t = 0, pal = GORDURA) {
  if (cresce <= 0 || !saida.corpo) return;
  const pts = CAPA.map((p, i) => { const q = CORCOVA[i], mexe = (1 - k) * 5; return [lerp(p[0], q[0], k) + Math.sin(t * 3 + i * 1.7) * mexe, lerp(p[1], q[1], k) + Math.cos(t * 2.6 + i * 2.3) * mexe]; });
  ctx.save(); ctx.setTransform(saida.corpo); ctx.translate(0, lerp(120, 0, k)); ctx.scale(lerp(.25, 1, cresce), lerp(.2, 1, cresce)); ctx.translate(0, -lerp(120, 0, k));
  ctx.globalAlpha *= clamp(cresce * 3); massa(ctx, pts, pal, { brilho: false });
  { let x0 = 1e9, y0 = 1e9, x1 = -1e9; for (const [x, y] of pts) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); }   // brilho macio por dentro, sem risco (o brilho oval da massa saía com contorno e parecia uma tampa)
    const bx = lerp(x0, x1, .38), by = y0 + (x1 - x0) * .2, br = (x1 - x0) * .3; ctx.save(); curva(ctx, pts); ctx.clip(); ctx.fillStyle = radial(ctx, bx, by, 0, br, [[0, 'rgba(255,255,236,.6)'], [1, 'rgba(255,255,236,0)']]); ctx.fillRect(bx - br, by - br, br * 2, br * 2); ctx.restore(); }
  if (k < .6) { ctx.globalAlpha *= 1 - k / .6; ctx.strokeStyle = 'rgba(170,120,20,.55)'; ctx.lineWidth = 4; ctx.lineCap = 'round';                // dobras da capa
    for (const [x, y, r] of [[-200, 40, 70], [-20, 90, 90], [170, 30, 70], [-110, -90, 60], [80, -100, 64]]) { ctx.beginPath(); ctx.arc(x, y, r, .5, 2.3); ctx.stroke(); } }
  ctx.restore();
}
/* O bicho com tinta por cima (ex.: gordura cobrindo pernas e pescoço). */
export function bichoPintado(ctx, o, cor, chave = 'bicho') {
  o.saida = o.saida || {}; let r;
  tingido(ctx, c => { r = animal(c, o); }, cor ? c => { c.fillStyle = cor; c.fillRect(-400, -400, W + 800, H + 800); } : null, 1, chave);
  return r;
}
/* O camelo: o mesmo bicho, com corcova, coberto de pele. pele de 0 a 1 = a pele avançando de trás (rabo) para a frente (cabeça). */
export function camelo(ctx, o, pele = 1, t = 0) {
  o.saida = o.saida || {}; let r; o.espinhas = 1 - suave(pele, .05, .55);              // as espinhas das costas se recolhem enquanto a pele passa
  const xa = o.x - 330 * o.s, xb = o.x + 900 * o.s, corte = lerp(xa, xb, pele);
  tingido(ctx, c => { r = animal(c, o); gorduraNoCorpo(c, o.saida, 1, 1, t); },
    c => { if (pele <= 0) return; c.beginPath(); c.rect(-400, -400, corte + 400, H + 800); c.clip();
      c.fillStyle = linear(c, 0, o.y - 700 * o.s, 0, o.y, [[0, '#DDB272'], [.45, '#C08C4C'], [1, '#9A6B36']]); c.globalAlpha = .96; c.fillRect(-400, -400, W + 800, H + 800);
      if (o.saida.corpo) { c.globalAlpha = 1; c.setTransform(o.saida.corpo);                                   // volume: luz no lombo e na corcova, sombra na barriga e atrás
        c.fillStyle = radial(c, -30, -150, 10, 330, [[0, 'rgba(255,236,190,.42)'], [1, 'rgba(255,236,190,0)']]); c.fillRect(-600, -600, 1500, 1100);
        c.fillStyle = radial(c, 0, 190, 20, 330, [[0, 'rgba(84,46,12,.46)'], [.7, 'rgba(84,46,12,.2)'], [1, 'rgba(84,46,12,0)']]); c.save(); c.translate(0, 150); c.scale(1.25, .5); c.translate(0, -190); c.fillRect(-600, -300, 1200, 900); c.restore();
        c.fillStyle = linear(c, -380, 0, -200, 0, [[0, 'rgba(84,46,12,.34)'], [1, 'rgba(84,46,12,0)']]); c.fillRect(-600, -300, 420, 1100); } }, 1, 'camelo', pele > .8 ? { cor: `rgba(66,38,12,${suave(pele, .8, 1)})`, px: 5 } : null);
  if (pele > 0 && pele < 1) { ctx.save(); ctx.fillStyle = linear(ctx, corte - 40, 0, corte + 40, 0, [[0, 'rgba(255,255,255,0)'], [.5, 'rgba(255,250,220,.9)'], [1, 'rgba(255,255,255,0)']]); ctx.fillRect(corte - 40, o.y - 760 * o.s, 80, 800 * o.s); ctx.restore(); }
  const feito = suave(pele, .82, .97);
  if (feito > 0 && o.saida.cabeca) { ctx.save(); ctx.setTransform(o.saida.cabeca); ctx.globalAlpha *= feito;                       // rosto: olho, cílio, narina, boca, orelha
    massa(ctx, [[-34, -52], [-16, -84], [8, -70], [6, -44], [-14, -38]], PELE, { brilho: false });
    ctx.fillStyle = '#2A1810'; ctx.beginPath(); ctx.ellipse(68, -20, 12, o.olhoFechado > .5 ? 3 : 11, 0, 0, 7); ctx.fill(); ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(72, -24, 3.6, 0, 7); ctx.fill();
    ctx.strokeStyle = '#5A3A1A'; ctx.lineWidth = 5; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(50, -32); ctx.quadraticCurveTo(68, -42, 88, -30); ctx.stroke();
    ctx.fillStyle = '#4A2C16'; ctx.beginPath(); ctx.ellipse(196, -4, 9, 5, .35, 0, 7); ctx.fill();
    ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(120, 36); ctx.quadraticCurveTo(170, 40, 208, 28); ctx.stroke(); ctx.restore(); }
  if (feito > 0 && o.saida.corpo) { ctx.save(); ctx.setTransform(o.saida.corpo); ctx.globalAlpha *= feito * .55; ctx.strokeStyle = '#8A5F30'; ctx.lineWidth = 4; ctx.lineCap = 'round';   // riscos de pelo
    for (const [x, y] of [[-240, -40], [-150, 60], [-40, -20], [60, 80], [170, -30], [230, 60], [-60, -230], [20, -200], [-300, 40]]) { ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x + 12, y + 10, x + 6, y + 24); ctx.moveTo(x + 20, y + 4); ctx.quadraticCurveTo(x + 32, y + 14, x + 26, y + 28); ctx.stroke(); } ctx.restore(); }
  return r;
}

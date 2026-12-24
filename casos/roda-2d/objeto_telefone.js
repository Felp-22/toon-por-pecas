// Telefone antigo de disco, para a mesa da escolha. Base em (0,0), cerca de 300 x 300, mesmo tamanho dos outros objetos.
// telefone(t, toca, giro): toca 0..1 = quanto o gancho pula e solta ondas; giro = rotação do disco em radianos.
import { COR } from '../enterrado-vivo-2d/estilo.js';
import { S, P, f, lin, em, dentro, grav, li, ra, poli, elip, rect, lerp, clamp, ss } from '../enterrado-vivo-2d/traco.js';
import * as K from '../enterrado-vivo-2d/pecas.js';
const PRETO = '#2b2630', LUZ = '#6d6476', T = COR.tinta;
const CORPO = 'M-136,-22 C-132,-56 -112,-74 -100,-108 C-90,-138 -88,-160 -66,-172 L66,-172 C88,-160 90,-138 100,-108 C112,-74 132,-56 136,-22Z';
const FONE = 'M-150,-22 C-156,-52 -132,-66 -104,-62 C-88,-60 -82,-50 -66,-52 C-30,-60 30,-60 66,-52 C82,-50 88,-60 104,-62 C132,-66 156,-52 150,-22 C148,-8 78,-8 74,-22 C70,-34 40,-30 0,-31 C-40,-30 -70,-34 -74,-22 C-78,-8 -148,-8 -150,-22Z';
function gancho() { // o fone, (0,0) = apoio no berço
  f(FONE, PRETO, 5.4); grav(FONE, [-156, -68, 156, -4], .75, 8, li(0, -4, 0, -40, .8)); S.X.globalAlpha = .85; lin('M-134,-44 C-128,-54 -112,-56 -98,-52 M-56,-46 C-24,-52 24,-52 56,-46 M98,-52 C112,-56 128,-52 136,-44', 4.4, LUZ); S.X.globalAlpha = 1;
  for (const d of [-1, 1]) { const p = P(`M${d * 152},-20 C${d * 150},2 ${d * 74},2 ${d * 72},-20 C${d * 88},-10 ${d * 136},-10 ${d * 152},-20Z`); f(p, COR.ouro, 4.4); for (let i = 0; i < 4; i++) f(elip(d * (92 + i * 13), -8, 2.4), T, 0); }
}
export function telefone(t, toca = 0, giro = 0) { const X = S.X, pulo = toca * Math.abs(Math.sin(t * 31)), treme = toca * Math.sin(t * 63);
  X.globalAlpha = .4; f(elip(-12, 4, 176, 16), '#2a120c', 0); X.globalAlpha = 1;
  em(treme * 2.4, 0, treme * .01, 1, () => {
    // fio enrolado, atrás
    const fio = []; for (let i = 0; i <= 90; i++) { const u = i / 90, x = 118 + 58 * Math.sin(u * 3.14) + 6 * Math.sin(t * 24) * toca * Math.sin(u * 3.14), y = lerp(-226, -26, u); fio.push([x + 9 * Math.cos(u * 88), y + 7 * Math.sin(u * 88)]); } lin(poli(fio, false), 9.5); lin(poli(fio, false), 4.4, LUZ);
    f(rect(-146, -24, 292, 26, 9), PRETO, 5); f(CORPO, PRETO, 5.6); grav(CORPO, [-138, -174, 138, -20], .75, 9, li(-128, 0, -44, 0, .8)); X.globalAlpha = .8; dentro(CORPO, () => { f('M74,-160 C92,-120 104,-84 124,-40 L108,-40 C92,-80 80,-118 62,-160Z', LUZ, 0); }); X.globalAlpha = 1; lin('M-138,-16 H138', 3.2, COR.ouro);
    // berço
    for (const d of [-1, 1]) f(P(`M${d * 34},-170 L${d * 40},-196 L${d * 64},-206 L${d * 68},-232 L${d * 84},-232 L${d * 84},-196 L${d * 60},-170Z`), COR.ouro, 4.6); f(rect(-46, -192, 92, 24, 6), PRETO, 4.6);
    // disco
    const cy = -94; f(elip(0, cy, 70), COR.ouro, 5); grav(elip(0, cy, 70), [-70, cy - 70, 70, cy + 70], .75, 7.5, li(-54, cy + 50, 14, cy - 14, .8), '#6f4a10'); f(elip(0, cy, 60), COR.creme, 4);
    for (let i = 0; i < 10; i++) { const a = -2.35 - i * .53; K.txt(String((i + 1) % 10), Math.cos(a) * 44, cy + Math.sin(a) * 44 + 1, 17, { fonte: 'Poppins', peso: 800 }); }
    em(0, cy, giro, 1, () => { const p = new Path2D(); p.arc(0, 0, 60, 0, 7); for (let i = 0; i < 10; i++) { const a = -2.35 - i * .53; p.moveTo(Math.cos(a) * 44 + 10.5, Math.sin(a) * 44); p.arc(Math.cos(a) * 44, Math.sin(a) * 44, 10.5, 0, 7); } X.fillStyle = '#3f3846'; X.fill(p, 'evenodd'); for (let i = 0; i < 10; i++) { const a = -2.35 - i * .53; lin(elip(Math.cos(a) * 44, Math.sin(a) * 44, 10.5), 3); } lin(elip(0, 0, 60), 4); });
    f(P(`M36,${cy + 34} L62,${cy + 46} L56,${cy + 56} L32,${cy + 40}Z`), COR.metal, 3.4); f(elip(0, cy, 24), COR.creme, 4.4); f(elip(0, cy, 12), COR.vermelho, 3); for (const d of [-1, 1]) f(rect(d * 108 - 15, -4, 30, 12, 4), T, 0);
    // fone por cima
    em(0, -226 - 26 * pulo, treme * .07, 1, gancho);
  });
  if (toca > .05) for (const d of [-1, 1]) for (let i = 0; i < 3; i++) { const R = 24 + i * 22 + 10 * pulo, x = d * 168; X.globalAlpha = clamp(toca * 1.4); for (const [q, c] of [[8, T], [4, COR.amarelo]]) lin(P(`M${x + d * R * .4},${-252 - R} Q${x + d * R},-252 ${x + d * R * .4},${-252 + R}`), q, c); X.globalAlpha = 1; } }

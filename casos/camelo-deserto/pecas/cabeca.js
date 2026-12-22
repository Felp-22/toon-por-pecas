/* Cabeça GRANDE de perfil (olhando para a direita), no mesmo estilo do bicho: crânio cor de marfim, músculo vermelho na bochecha,
   no focinho e no pescoço, olho grande com brilho, narina e boca. Serve para o plano da cabeça (s perto de 1), do focinho (s perto de 3)
   e do olho (s perto de 3,6): o plano de perto é a mesma cabeça desenhada grande.
   É o mesmo bicho do plano aberto (pescocoLongo de animal.js), visto de perto: focinho comprido e baixo, músculo ao longo do focinho,
   sem orelha (como lá). Medidas locais: a cabeça vai de x -453 a 452 e de y -226 a 204. OLHO e NARINA dizem onde ficam o olho e a narina. */
import { clamp, lerp, suave, acaso, linear, radial, curva, osso, musculo, massa } from '../motor2d.js';
import { MUSCULO, OSSO } from '../estilo.js';

export const OLHO = [-40, -78], R_OLHO = 54, NARINA = [372, 2], R_NARINA = 46, GIRO_NARINA = -.35;
const PIVO = [-350, 20];                       // a cabeça gira (sacode) em volta da nuca

/* Leva um ponto local da cabeça para a tela, com a mesma conta do desenho (o = as mesmas opções passadas a cabeca()). */
export function naTela(o, p) {
  const s = o.s || 1, g = o.giro || 0, dx = p[0] - PIVO[0], dy = p[1] - PIVO[1], c = Math.cos(g), sn = Math.sin(g);
  return [o.x + s * (PIVO[0] + dx * c - dy * sn), o.y + s * (PIVO[1] + dx * sn + dy * c)];
}

/* Um grão de areia: bolinha clara com contorno, para ser vista por cima da tempestade. */
export function grao(ctx, x, y, r, alfa = 1) {
  if (alfa <= 0 || r <= .3) return;
  ctx.save(); ctx.globalAlpha *= alfa;
  ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fillStyle = '#EDCB84'; ctx.fill(); ctx.lineWidth = Math.max(1.2, r * .26); ctx.strokeStyle = '#74501F'; ctx.stroke();
  ctx.fillStyle = 'rgba(255,251,228,.9)'; ctx.beginPath(); ctx.arc(x - r * .3, y - r * .32, r * .3, 0, 7); ctx.fill();
  ctx.restore();
}

/* Grãos grudados no olho: posição (em raios do olho) e tamanho. */
const GRUDADOS = [[-.42, -.12, .13], [.22, -.24, .14], [.52, .12, .11], [.04, .16, .12], [-.14, -.36, .1], [.7, -.1, .09], [.36, .34, .1], [-.62, .1, .09], [-.2, .34, .1], [.44, -.42, .08]];

/* Olho. r = meia largura da abertura. Opções: fechado (0 aberto, 1 fechado e apertado), palpebra3 (0 a 1: película clara que vem do canto
   da direita e passa de lado por cima do olho), graos (0 a 1: quantos grãos grudados), saem (0 a 1: os grãos saem voando para a esquerda). */
export function olho(ctx, x, y, r, o = {}) {
  const f = clamp(o.fechado || 0), p3 = clamp(o.palpebra3 || 0), lw = o.lw || 2, g = clamp(o.graos || 0), sai = clamp(o.saem || 0);
  ctx.save(); ctx.translate(x, y); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  // cova escura da órbita
  ctx.fillStyle = radial(ctx, 0, r * .12, r * .7, r * 1.8, [[0, 'rgba(72,24,18,.9)'], [.55, 'rgba(112,58,36,.5)'], [1, 'rgba(112,58,36,0)']]);
  ctx.beginPath(); ctx.ellipse(0, r * .12, r * 1.8, r * 1.5, 0, 0, 7); ctx.fill();
  // anel de músculo em volta do olho (as pálpebras)
  ctx.beginPath(); ctx.ellipse(0, 0, r * 1.33, r * 1.03, 0, 0, 7);
  ctx.fillStyle = linear(ctx, 0, -r, 0, r, [[0, MUSCULO.luz], [.5, MUSCULO.base], [1, MUSCULO.sombra]]); ctx.fill();
  ctx.save(); ctx.clip(); ctx.lineWidth = lw; ctx.strokeStyle = MUSCULO.fibra;
  for (const k of [.72, .82, .92]) { ctx.beginPath(); ctx.ellipse(0, 0, r * 1.33 * k, r * 1.03 * k, 0, 0, 7); ctx.stroke(); }
  ctx.strokeStyle = MUSCULO.brilho; ctx.lineWidth = lw * 2.2; ctx.beginPath(); ctx.ellipse(0, 0, r * 1.2, r * .9, 0, Math.PI * 1.12, Math.PI * 1.62); ctx.stroke();
  ctx.restore();
  ctx.beginPath(); ctx.ellipse(0, 0, r * 1.33, r * 1.03, 0, 0, 7); ctx.lineWidth = lw; ctx.strokeStyle = MUSCULO.contorno; ctx.stroke();
  // abertura entre a pálpebra de cima e a de baixo
  const cu = lerp(-r * 1.02, r * .4, f), cl = lerp(r * .8, r * .4, f), X0 = r * 1.06;
  const abertura = () => { ctx.beginPath(); ctx.moveTo(-X0, 0); ctx.bezierCurveTo(-r * .5, cu, r * .5, cu, X0, 0); ctx.bezierCurveTo(r * .5, cl, -r * .5, cl, -X0, 0); ctx.closePath(); };
  const xe = lerp(r * 1.12, -r * .5, p3);                                // frente da película
  const graos = GRUDADOS.map(([gx, gy, gr], i) => {
    const k = clamp(g * GRUDADOS.length - i); if (k <= 0) return null;
    const frente = xe - .15 * r * (1 - (gy / 1.2) * (gy / 1.2)) - gr * r * (1.15 + (i % 3) * .55);      // a película empurra o grão
    const px = Math.max(-r * .93, Math.min(gx * r, frente)), emp = clamp((gx * r - px) / (r * .7)), py = gy * r * lerp(1, .3, emp);
    return [px, py, gr * r * k, i];
  }).filter(Boolean);
  if (f < .97) {
    ctx.save(); abertura(); ctx.clip();
    ctx.fillStyle = '#F4EBD9'; ctx.fillRect(-r * 1.2, -r * 1.2, r * 2.4, r * 2.4);
    ctx.fillStyle = radial(ctx, r * .1, 0, r * .1, r * .84, [[0, '#C27A30'], [.55, '#8E4A1A'], [.9, '#4A220C'], [1, '#2B1206']]); ctx.beginPath(); ctx.arc(r * .1, 0, r * .84, 0, 7); ctx.fill();
    ctx.strokeStyle = 'rgba(255,200,130,.22)'; ctx.lineWidth = lw * .8; for (let i = 0; i < 22; i++) { const a = i / 22 * 6.283; ctx.beginPath(); ctx.moveTo(r * .1 + Math.cos(a) * r * .4, Math.sin(a) * r * .3); ctx.lineTo(r * .1 + Math.cos(a) * r * .74, Math.sin(a) * r * .74); ctx.stroke(); }
    ctx.fillStyle = '#140805'; ctx.beginPath(); ctx.ellipse(r * .12, 0, r * .4, r * .27, 0, 0, 7); ctx.fill();
    ctx.fillStyle = linear(ctx, 0, cu * .75, 0, cu * .75 + r * .5, [[0, 'rgba(35,8,4,.6)'], [1, 'rgba(35,8,4,0)']]); ctx.fillRect(-r * 1.2, cu * .75 - 2, r * 2.4, r * .5 + 2);
    ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(r * .4, -r * .3, r * .15, 0, 7); ctx.fill(); ctx.beginPath(); ctx.arc(-r * .14, r * .26, r * .06, 0, 7); ctx.fill();
    if (sai <= 0) for (const [px, py, gr] of graos) grao(ctx, px, py, gr);
    if (p3 > 0) {                                                        // terceira pálpebra: película clara e fina, com a borda da frente mais branca
      const borda = () => { ctx.moveTo(xe, -r * 1.2); ctx.quadraticCurveTo(xe - r * .3, 0, xe, r * 1.2); };
      ctx.beginPath(); borda(); ctx.lineTo(r * 1.4, r * 1.2); ctx.lineTo(r * 1.4, -r * 1.2); ctx.closePath();
      ctx.fillStyle = linear(ctx, xe - r * .15, 0, r * 1.1, 0, [[0, 'rgba(246,251,247,.92)'], [.35, 'rgba(228,241,241,.8)'], [1, 'rgba(212,229,235,.72)']]); ctx.fill();
      ctx.strokeStyle = 'rgba(150,185,200,.5)'; ctx.lineWidth = lw * .8;
      for (const dy of [-.3, .05, .34]) { ctx.beginPath(); ctx.moveTo(r * 1.1, dy * r * .6); ctx.quadraticCurveTo(lerp(r * 1.1, xe, .5), dy * r + r * .08, xe - r * .1, dy * r); ctx.stroke(); }
      ctx.strokeStyle = 'rgba(255,255,255,.96)'; ctx.lineWidth = lw * 2.6; ctx.beginPath(); borda(); ctx.stroke();
      ctx.strokeStyle = 'rgba(120,160,180,.55)'; ctx.lineWidth = lw * .9; ctx.beginPath(); ctx.moveTo(xe + lw * 2, -r * 1.2); ctx.quadraticCurveTo(xe - r * .3 + lw * 2, 0, xe + lw * 2, r * 1.2); ctx.stroke();
    }
    ctx.restore();
  }
  abertura(); ctx.lineWidth = lw * 1.7; ctx.strokeStyle = '#3A0D12'; ctx.stroke();
  // cílios: caem da pálpebra de cima
  ctx.strokeStyle = '#2A0E0A'; ctx.lineWidth = lw * 1.15;
  for (let i = 0; i < 11; i++) { const u = .14 + i * .07, v = 1 - u, bx = v * v * v * -X0 + 3 * v * v * u * -r * .5 + 3 * v * u * u * r * .5 + u * u * u * X0, by = 3 * v * u * cu;
    ctx.beginPath(); ctx.moveTo(bx, by); ctx.quadraticCurveTo(bx + r * .03, by + r * .14, bx + r * (.1 + .02 * (i % 3)), by + r * (.2 + .05 * ((i * 7) % 3))); ctx.stroke(); }
  if (f > .45) { const k = suave(f, .45, 1); ctx.strokeStyle = `rgba(110,10,23,${.85 * k})`; ctx.lineWidth = lw * 1.2;          // ruguinhas de quem aperta o olho
    for (const [sx, a] of [[1, -.5], [1, .05], [1, .6], [-1, -.5], [-1, .05], [-1, .6]]) { ctx.beginPath(); ctx.moveTo(sx * r * 1.1, r * .06 + a * r * .12); ctx.lineTo(sx * r * 1.28, r * .06 + a * r * .42); ctx.stroke(); } }
  if (sai > 0) graos.forEach(([px, py, gr, i]) => { const k = clamp(sai * 1.35 - i * .035), a1 = acaso(i * 3.3 + 1), a2 = acaso(i * 5.9 + 2);       // os grãos saem voando com o vento
    grao(ctx, px - k * r * (1.8 + 2.6 * a1), py - r * k * (.7 + 1.2 * a2) + r * 1.7 * k * k, gr * (1 + 1.1 * Math.min(1, k * 3)), 1 - suave(k, .78, 1)); });
  ctx.restore();
}

/* Narina: um rasgo inclinado. fechada de 0 (aberta, buraco escuro) a 1 (duas abas rosadas que se encostam e viram uma fenda).
   graos de 0 a 1: areia lá dentro. */
export function narina(ctx, x, y, r, o = {}) {
  const f = clamp(o.fechada || 0), lw = o.lw || 2, g = clamp(o.graos || 0), A = r * .8;
  ctx.save(); ctx.translate(x, y); ctx.rotate(o.giro ?? GIRO_NARINA); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  ctx.fillStyle = radial(ctx, 0, 0, r * .5, r * 1.6, [[0, 'rgba(110,8,22,.6)'], [1, 'rgba(110,8,22,0)']]); ctx.save(); ctx.scale(1, .68); ctx.beginPath(); ctx.arc(0, 0, r * 1.6, 0, 7); ctx.fill(); ctx.restore();
  const forma = (L, a) => { ctx.beginPath(); ctx.moveTo(-L, 0); ctx.bezierCurveTo(-L * .5, -a, L * .5, -a, L, 0); ctx.bezierCurveTo(L * .5, a, -L * .5, a, -L, 0); ctx.closePath(); };
  // as duas abas (a forma inteira, rosada); o buraco escuro é pintado por cima e some quando elas se encostam
  forma(r, A); ctx.fillStyle = linear(ctx, 0, -A, 0, A, [[0, '#F9B4AC'], [.5, '#EC8384'], [1, '#CC4E5A']]); ctx.fill(); ctx.lineWidth = lw; ctx.strokeStyle = MUSCULO.contorno; ctx.stroke();
  if (f > .05) { ctx.save(); forma(r, A); ctx.clip(); ctx.strokeStyle = `rgba(255,236,232,${.55 * f})`; ctx.lineWidth = lw * 2; ctx.beginPath(); ctx.moveTo(-r * .6, -A * .4); ctx.quadraticCurveTo(0, -A * .62, r * .6, -A * .4); ctx.stroke();
    ctx.strokeStyle = `rgba(140,15,31,${.4 * f})`; ctx.lineWidth = lw; for (let i = -4; i <= 4; i++) { ctx.beginPath(); ctx.moveTo(i * r * .2, -A * .7); ctx.lineTo(i * r * .17, A * .7); ctx.stroke(); } ctx.restore(); }
  const a = A * .93 * (1 - f);
  if (f < .985) { forma(r * .95, a); ctx.fillStyle = radial(ctx, 0, 0, 0, r, [[0, '#1E0306'], [.7, '#4A0B14'], [1, '#6E1320']]); ctx.fill();
    if (g > 0) { ctx.save(); ctx.clip(); for (let i = 0; i < 9; i++) { const k = clamp(g * 9 - i); if (k <= 0) continue; grao(ctx, (acaso(i * 2.7 + 4) - .5) * r * 1.3, (acaso(i * 6.1 + 2) - .5) * A * .8, r * (.11 + .06 * acaso(i * 1.3)) * k); } ctx.restore(); }
    forma(r * .95, a); ctx.lineWidth = lw; ctx.strokeStyle = '#3A0D12'; ctx.stroke(); }
  if (f > .5) { const k = suave(f, .5, 1); ctx.strokeStyle = `rgba(58,13,18,${k})`; ctx.lineWidth = lw * 1.8; ctx.beginPath(); ctx.moveTo(-r * .95, 0); ctx.quadraticCurveTo(0, r * .05, r * .95, 0); ctx.stroke(); }   // a fenda
  ctx.restore();
}

/* Grãos que voam da direita (com o vento) até um alvo. Cada grão ENTRA no alvo (some lá dentro) ou, se chega depois de o.fechaEm,
   BATE, solta uma faísca branca e cai. o: n, vel (voltas por segundo), de/ate (só nascem nesse intervalo de tempo), raio, dist, abre,
   alvoLarg, alvoAlt, semente, fechaEm. A viagem dura .6 / vel segundos. */
export function jato(ctx, t, alvo, o = {}) {
  const n = o.n || 10, vel = o.vel || 1.5, de = o.de ?? -1e9, ate = o.ate ?? 1e9, fecha = o.fechaEm ?? 1e9, raio = o.raio || 8, dist = o.dist || 520, abre = o.abre ?? 220, sem = o.semente || 0, esc = raio / 8;
  ctx.save(); ctx.lineCap = 'round';
  for (let i = 0; i < n; i++) {
    const off = acaso(i * 3.7 + sem), u = t * vel + off, nc = Math.floor(u), f = u - nc, nasce = (nc - off) / vel, chega = nasce + .6 / vel;
    if (nasce < de || nasce > ate) continue;
    const sd = nc * 7.1 + i * 13.3 + sem, r = raio * (.7 + .6 * acaso(sd + 6));
    const x0 = alvo[0] + dist * (.8 + .45 * acaso(sd)), y0 = alvo[1] - dist * .1 + (acaso(sd + 1) - .5) * abre;
    const tx = alvo[0] + (acaso(sd + 2) - .5) * (o.alvoLarg || 0), ty = alvo[1] + (acaso(sd + 3) - .5) * (o.alvoAlt || 0);
    if (f < .6) { const k = f / .6, x = lerp(x0, tx, k), y = lerp(y0, ty, k) - Math.sin(k * Math.PI) * 18 * esc;
      ctx.strokeStyle = 'rgba(255,246,222,.75)'; ctx.lineWidth = r * .7; ctx.beginPath(); ctx.moveTo(x + r, y); ctx.lineTo(x + r + (x0 - tx) * .09, y + (y0 - ty) * .09); ctx.stroke();
      grao(ctx, x, y, r, Math.min(1, k * 6)); }
    else { const k = (f - .6) / .4;
      if (chega >= fecha) { const lado = acaso(sd + 4), x = tx + (150 * k - 110 * k * k) * esc * (.5 + lado), y = ty - 150 * k * esc * (.3 + acaso(sd + 5)) + 560 * k * k * esc;
        if (k < .3) { const q = k / .3; ctx.strokeStyle = `rgba(255,255,255,${1 - q})`; ctx.lineWidth = 3.2 * esc; for (let j = 0; j < 6; j++) { const an = j * 1.047 + lado * 2; ctx.beginPath(); ctx.moveTo(tx + Math.cos(an) * (8 + 22 * q) * esc, ty + Math.sin(an) * (8 + 22 * q) * esc); ctx.lineTo(tx + Math.cos(an) * (16 + 42 * q) * esc, ty + Math.sin(an) * (16 + 42 * q) * esc); ctx.stroke(); } }
        grao(ctx, x, y, r, 1 - suave(k, .7, 1)); }
      else grao(ctx, tx - 14 * k * esc, ty, r * (1 - k * 2.6), 1); }
  }
  ctx.restore();
}

function pescoco(ctx, PM, PO) {
  const forma = [[-1080, 120], [-640, -30], [-300, -150], [-170, -10], [-200, 180], [-560, 340], [-1080, 600]];
  massa(ctx, forma, PM, { brilho: false });
  ctx.save(); curva(ctx, forma); ctx.clip(); ctx.lineCap = 'round';                // fibras ao comprido do pescoço
  for (let i = 0; i < 7; i++) { ctx.strokeStyle = i === 1 ? MUSCULO.brilho : MUSCULO.fibra; ctx.lineWidth = i === 1 ? 9 : 3; ctx.beginPath(); ctx.moveTo(-1080, 170 + i * 62); ctx.quadraticCurveTo(-620, 10 + i * 50, -180, -130 + i * 46); ctx.stroke(); }
  ctx.restore();
  const q = (u, a, b, c) => { const v = 1 - u; return [v * v * a[0] + 2 * v * u * b[0] + u * u * c[0], v * v * a[1] + 2 * v * u * b[1] + u * u * c[1]]; };
  ctx.lineCap = 'butt';                                                   // traqueia: tubo claro com anéis, por baixo
  for (let i = 0; i < 16; i++) { const p0 = q(i / 16, [-1080, 540], [-600, 318], [-215, 150]), p1 = q((i + 1.06) / 16, [-1080, 540], [-600, 318], [-215, 150]);
    ctx.strokeStyle = i % 2 ? '#D9CDB4' : '#A99C82'; ctx.lineWidth = 48; ctx.beginPath(); ctx.moveTo(p0[0], p0[1]); ctx.lineTo(p1[0], p1[1]); ctx.stroke(); }
  for (let i = 0; i < 6; i++) { const [x, y] = q(i / 5.4, [-1000, 262], [-640, 80], [-330, -40]), [x2, y2] = q(i / 5.4 + .02, [-1000, 262], [-640, 80], [-330, -40]), L = Math.hypot(x2 - x, y2 - y), tx = (x2 - x) / L, ty = (y2 - y) / L;
    osso(ctx, x - tx * 36, y - ty * 36, x + tx * 36, y + ty * 36, 25, 25, PO); }
}

/* Músculo ao longo do focinho: começa depois do olho e dá a volta na ponta; a narina fica nele. */
const FOCINHO = [[66, -124], [180, -112], [310, -78], [400, -40], [440, 10], [412, 60], [335, 58], [250, 14], [130, -48], [58, -84]];

/* A cabeça. o: x, y (onde fica o ponto 0,0 local), s (tamanho), giro (tombo e sacudida, em radianos, em volta da nuca), boca (0 fechada a 1 aberta),
   olhoFechado, palpebra3, graosOlho, graosSaem (ver olho), narinaFechada, graosNarina (ver narina), narinaPulso (a narina cresce um pouco), pescoco (false = sem). */
export function cabeca(ctx, o) {
  const s = o.s || 1, lw = (1.6 + s) / s, boca = clamp(o.boca || 0), ab = boca * .15;
  const PM = { ...MUSCULO, traco: lw }, PO = { ...OSSO, traco: lw }, PO2 = { ...OSSO, luz: '#F6EDD6', base: '#E4D7B6', sombra: '#AC9870', traco: lw * 1.2 };
  ctx.save(); ctx.translate(o.x, o.y); ctx.scale(s, s); ctx.lineJoin = 'round';
  if (o.pescoco !== false) { ctx.save(); ctx.translate(-100, 4); pescoco(ctx, PM, PO); ctx.restore(); }
  ctx.translate(PIVO[0], PIVO[1]); ctx.rotate(o.giro || 0); ctx.translate(-PIVO[0], -PIVO[1]);
  const QX = -300, QY = 125, gira = (x, y) => { const c = Math.cos(ab), sn = Math.sin(ab); return [QX + (x - QX) * c - (y - QY) * sn, QY + (x - QX) * sn + (y - QY) * c]; };
  if (boca > .01) { const a = gira(424, 148), b = gira(-220, 140);                                                    // dentro da boca e dentes de cima
    ctx.beginPath(); ctx.moveTo(-220, 112); ctx.lineTo(400, 92); ctx.lineTo(438, 64); ctx.lineTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.closePath(); ctx.fillStyle = '#3A070E'; ctx.fill();
    ctx.fillStyle = OSSO.luz; ctx.strokeStyle = OSSO.contorno; ctx.lineWidth = lw; for (let i = 0; i < 8; i++) { ctx.beginPath(); ctx.roundRect(40 + i * 40, 100, 29, 30, 7); ctx.fill(); ctx.stroke(); } }
  ctx.save(); ctx.translate(QX, QY); ctx.rotate(ab); ctx.translate(-QX, -QY);                                         // queixo (abre girando perto da bochecha)
  massa(ctx, [[-307, 102], [-52, 122], [254, 120], [392, 124], [428, 148], [392, 176], [227, 190], [-86, 204], [-290, 204], [-365, 150]], PO2, { brilho: false });
  ctx.restore();
  massa(ctx, [[-392, -163], [-154, -204], [91, -143], [300, -92], [410, -50], [452, 6], [432, 70], [380, 96], [220, 109], [-86, 122], [-290, 136], [-433, 27]], PO, { brilho: false });   // crânio comprido e baixo
  ctx.lineCap = 'round'; ctx.strokeStyle = '#6B5A3C'; ctx.lineWidth = lw * 1.7;                                        // linha do lábio
  ctx.beginPath(); ctx.moveTo(-70, 122); ctx.quadraticCurveTo(200, 112, 382, 97); ctx.quadraticCurveTo(424, 86, 440, 58); ctx.stroke();
  osso(ctx, -110, 4, 150, 18, 15, 12, PO);                                                                              // osso da maçã do rosto
  ctx.fillStyle = 'rgba(133,114,80,.75)'; ctx.beginPath(); ctx.ellipse(196, 56, 9, 6, .2, 0, 7); ctx.fill();
  massa(ctx, [[-440, -143], [-263, -218], [-113, -177], [-147, -75], [-324, -34], [-453, -54]], PM, { fibras: 4, angulo: .35 });         // músculo de trás da cabeça
  massa(ctx, [[-365, 7], [-263, -82], [-140, -54], [-100, 75], [-168, 184], [-290, 197], [-372, 116]], PM, { fibras: 6, angulo: 1.5 });   // bochecha
  massa(ctx, FOCINHO, PM, { brilho: false });                                                                           // músculo do focinho, com fibras ao comprido
  ctx.save(); curva(ctx, FOCINHO); ctx.clip();
  for (let i = 0; i < 7; i++) { ctx.strokeStyle = i === 1 ? MUSCULO.brilho : MUSCULO.fibra; ctx.lineWidth = i === 1 ? lw * 3.6 : lw * 1.1; ctx.beginPath(); ctx.moveTo(56, -122 + i * 8); ctx.quadraticCurveTo(250, -100 + i * 19, 446, -44 + i * 19); ctx.stroke(); }
  ctx.restore();
  narina(ctx, NARINA[0], NARINA[1], R_NARINA * (1 + .1 * (o.narinaPulso || 0)), { fechada: o.narinaFechada, graos: o.graosNarina, lw });
  olho(ctx, OLHO[0], OLHO[1], R_OLHO, { fechado: o.olhoFechado, palpebra3: o.palpebra3, graos: o.graosOlho, saem: o.graosSaem, lw });
  ctx.restore();
}

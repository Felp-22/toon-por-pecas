/* Gráficos de tela do caso: legenda palavra a palavra, selos (pílula com ícone), rótulos com seta, "?" e régua de medida.
   Tudo desenhado no canvas 2D, por cima do quadro 3D. Coordenadas pensadas em 1080x1920 e escaladas por W/1080. */
import { clamp, back, easeOut } from '../../nucleo/core.js';
import { PALETA as P, LEGENDA, SELO } from './estilo.js';

export function palavrasDe(lista) { /* [{w,a,b}] -> cada palavra fica até a próxima começar (no máx. 0,6 s depois do fim) */
  return lista.map((p, i) => ({ txt: p.w.replace(/[.,:!?]/g, '').toUpperCase(), a: p.a, b: Math.min(i + 1 < lista.length ? lista[i + 1].a : p.b + 0.4, p.b + 0.6) }));
}
export function desenharPalavra(ctx, W, H, palavras, t) {
  const p = palavras.find(k => t >= k.a - 0.01 && t < k.b); if (!p) return;
  const k = W / 1080; const age = t - p.a; const s = age < 0.08 ? 0.82 + 0.18 * easeOut(age / 0.08) : 1;
  const fs = Math.round(W * LEGENDA.tamanho);
  ctx.save(); ctx.translate(W / 2, H * LEGENDA.altura); ctx.scale(s, s);
  ctx.font = `${LEGENDA.peso} ${fs}px ${LEGENDA.fonte}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  const m = ctx.measureText(p.txt).width; const max = 640 * k; /* centro em 540: meia-largura com contorno <= 347 px, para não passar de x=887 (faixa direita da área segura) */ if (m > max) ctx.scale(max / m, max / m);
  ctx.lineJoin = 'round'; ctx.lineWidth = fs * 0.2; ctx.strokeStyle = LEGENDA.contorno;
  ctx.shadowColor = 'rgba(0,0,0,0.35)'; ctx.shadowBlur = fs * 0.15; ctx.shadowOffsetY = fs * 0.05;
  ctx.strokeText(p.txt, 0, 0); ctx.shadowColor = 'transparent'; ctx.fillStyle = LEGENDA.cor; ctx.fillText(p.txt, 0, 0); ctx.restore();
}

function icone(ctx, tipo, r) {
  ctx.save();
  if (tipo === 'certo') { ctx.fillStyle = P.certo; ctx.beginPath(); ctx.arc(0, 0, r, 0, 7); ctx.fill(); ctx.strokeStyle = '#fff'; ctx.lineWidth = r * 0.28; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.beginPath(); ctx.moveTo(-r * 0.45, 0.02 * r); ctx.lineTo(-r * 0.1, r * 0.36); ctx.lineTo(r * 0.5, -r * 0.34); ctx.stroke(); }
  if (tipo === 'gelo') { ctx.strokeStyle = P.alertaCor; ctx.lineWidth = r * 0.16; ctx.lineCap = 'round'; for (let i = 0; i < 6; i++) { ctx.save(); ctx.rotate(i * Math.PI / 3); ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -r); ctx.moveTo(0, -r * 0.55); ctx.lineTo(-r * 0.28, -r * 0.8); ctx.moveTo(0, -r * 0.55); ctx.lineTo(r * 0.28, -r * 0.8); ctx.stroke(); ctx.restore(); } }
  if (tipo === 'alerta') { ctx.fillStyle = P.alertaCor; ctx.beginPath(); ctx.moveTo(0, -r); ctx.lineTo(r * 1.02, r * 0.8); ctx.lineTo(-r * 1.02, r * 0.8); ctx.closePath(); ctx.lineJoin = 'round'; ctx.lineWidth = r * 0.2; ctx.strokeStyle = P.alertaCor; ctx.stroke(); ctx.fill(); ctx.fillStyle = '#1d1d21'; ctx.fillRect(-r * 0.09, -r * 0.4, r * 0.18, r * 0.62); ctx.beginPath(); ctx.arc(0, r * 0.47, r * 0.11, 0, 7); ctx.fill(); }
  if (tipo === 'erro') { ctx.fillStyle = P.erro; ctx.beginPath(); ctx.arc(0, 0, r, 0, 7); ctx.fill(); ctx.strokeStyle = '#fff'; ctx.lineWidth = r * 0.28; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(-r * 0.4, -r * 0.4); ctx.lineTo(r * 0.4, r * 0.4); ctx.moveTo(r * 0.4, -r * 0.4); ctx.lineTo(-r * 0.4, r * 0.4); ctx.stroke(); }
  ctx.restore();
}
/* Selo no alto: {a, b, tipo ('certo'|'gelo'|'alerta'|'erro'|null), txt} */
export function desenharSelos(ctx, W, H, selos, t) {
  const k = W / 1080;
  for (const s of selos) {
    if (t < s.a || t > s.b + 0.12) continue;
    const ent = back((t - s.a) / 0.16); const sai = 1 - clamp((t - s.b) / 0.12); const esc = ent * sai; if (esc <= 0.01) continue;
    const fs = Math.round(SELO.fonte * W); const h = SELO.altura * H; ctx.font = `800 ${fs}px Poppins`;
    const tw = s.txt ? ctx.measureText(s.txt).width : 0; const ic = s.tipo ? h * 0.66 : 0;
    const w = (s.txt ? tw + h * 0.75 : 0) + (ic ? ic + h * (s.txt ? 0.32 : 0.34) : 0) + (s.txt ? 0 : h * 0.0);
    ctx.save(); ctx.translate(W / 2, SELO.y * H); ctx.scale(esc, esc);
    ctx.shadowColor = 'rgba(0,0,0,0.35)'; ctx.shadowBlur = 14 * k; ctx.shadowOffsetY = 5 * k;
    ctx.fillStyle = P.selo; ctx.strokeStyle = P.seloBorda; ctx.lineWidth = 6 * k;
    ctx.beginPath(); ctx.roundRect(-w / 2, -h / 2, w, h, h / 2); ctx.fill(); ctx.shadowColor = 'transparent'; ctx.stroke();
    let x = -w / 2 + h * 0.36;
    if (ic) { ctx.save(); ctx.translate(x + ic / 2, 0); icone(ctx, s.tipo, ic / 2); ctx.restore(); x += ic + h * 0.2; }
    if (s.txt) { ctx.fillStyle = P.seloTexto; ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.fillText(s.txt, x, fs * 0.06); }
    ctx.restore();
  }
}
/* Rótulo branco com contorno e seta até um ponto da tela (alvo em pixels). */
export function desenharRotulo(ctx, W, H, txt, x, y, alvo, u) {
  const k = W / 1080; const esc = back(u); if (esc <= 0.01) return;
  ctx.save(); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  if (alvo) { const ex = x + (alvo[0] - x) * clamp(u * 1.4), ey = y + 40 * k + (alvo[1] - y - 40 * k) * clamp(u * 1.4);
    ctx.strokeStyle = '#17171b'; ctx.lineWidth = 16 * k; ctx.beginPath(); ctx.moveTo(x, y + 40 * k); ctx.lineTo(ex, ey); ctx.stroke();
    ctx.strokeStyle = '#fff'; ctx.lineWidth = 8 * k; ctx.stroke();
    const ang = Math.atan2(ey - y - 40 * k, ex - x); ctx.fillStyle = '#fff'; ctx.strokeStyle = '#17171b'; ctx.lineWidth = 5 * k;
    ctx.beginPath(); ctx.moveTo(ex + Math.cos(ang) * 18 * k, ey + Math.sin(ang) * 18 * k); ctx.lineTo(ex + Math.cos(ang + 2.4) * 26 * k, ey + Math.sin(ang + 2.4) * 26 * k); ctx.lineTo(ex + Math.cos(ang - 2.4) * 26 * k, ey + Math.sin(ang - 2.4) * 26 * k); ctx.closePath(); ctx.stroke(); ctx.fill(); }
  ctx.translate(x, y); ctx.scale(esc, esc); const fs = 58 * k; ctx.font = `900 ${fs}px Poppins`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.lineWidth = fs * 0.22; ctx.strokeStyle = '#17171b'; ctx.strokeText(txt, 0, 0); ctx.fillStyle = '#fff'; ctx.fillText(txt, 0, 0); ctx.restore();
}
/* "?" grande flutuando (posição em pixels). */
export function desenharInterrogacao(ctx, W, x, y, u, t) {
  const k = W / 1080; const esc = back(u); if (esc <= 0.01) return;
  ctx.save(); ctx.translate(x, y + Math.sin(t * 6) * 6 * k); ctx.rotate(Math.sin(t * 4) * 0.08); ctx.scale(esc, esc);
  const fs = 150 * k; ctx.font = `900 ${fs}px Poppins`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
  ctx.lineWidth = fs * 0.2; ctx.strokeStyle = '#17171b'; ctx.strokeText('?', 0, 0); ctx.fillStyle = '#fff'; ctx.fillText('?', 0, 0); ctx.restore();
}
/* Desfoque de chicote: repete o quadro deslocado na horizontal (u de 0 a 1 = força). */
export function chicote(ctx, W, H, forca, dir = 1) {
  if (forca < 0.02) return; const c = document.createElement('canvas'); c.width = W; c.height = H; c.getContext('2d').drawImage(ctx.canvas, 0, 0);
  const n = 7; ctx.save(); for (let i = 1; i <= n; i++) { ctx.globalAlpha = 0.22; ctx.drawImage(c, dir * forca * W * 0.05 * i, 0); } ctx.restore();
}

/* Janela de raio-X redonda presa a um ponto do corpo (cx, cy em pixels; r em pixels).
   tipo 'pulmao': traqueia e dois pulmões; cristais de gelo descem e os pulmões ficam brancos de geada (prog 0..1).
   tipo 'nariz': corte do focinho com as conchas em espiral; o ar entra azul e sai laranja, a cavidade brilha quente (prog 0..1). */
export function desenharRaioX(ctx, W, tipo, cx, cy, r, u, prog, t) {
  const esc = back(clamp(u)); if (esc <= 0.01) return; const k = W / 1080;
  ctx.save(); ctx.translate(cx, cy); ctx.scale(esc, esc);
  ctx.shadowColor = 'rgba(0,0,0,0.45)'; ctx.shadowBlur = 30 * k;
  const fundo = ctx.createRadialGradient(0, 0, r * 0.1, 0, 0, r); fundo.addColorStop(0, '#163a6b'); fundo.addColorStop(1, '#07142c');
  ctx.fillStyle = fundo; ctx.beginPath(); ctx.arc(0, 0, r, 0, 7); ctx.fill(); ctx.shadowColor = 'transparent';
  ctx.save(); ctx.beginPath(); ctx.arc(0, 0, r - 2 * k, 0, 7); ctx.clip();
  /* linhas de varredura */
  ctx.globalAlpha = 0.1; ctx.fillStyle = '#9fdcff'; for (let y = -r; y < r; y += 9 * k) ctx.fillRect(-r, y + ((t * 60) % 9) * k, 2 * r, 2 * k); ctx.globalAlpha = 1;
  const azul = '#a9e4ff';
  if (tipo === 'pulmao') {
    ctx.lineWidth = 7 * k; ctx.strokeStyle = azul; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    ctx.beginPath(); ctx.moveTo(0, -r * 0.95); ctx.lineTo(0, -r * 0.3); ctx.moveTo(0, -r * 0.3); ctx.quadraticCurveTo(-r * 0.08, -r * 0.15, -r * 0.22, -r * 0.08); ctx.moveTo(0, -r * 0.3); ctx.quadraticCurveTo(r * 0.08, -r * 0.15, r * 0.22, -r * 0.08); ctx.stroke();
    for (const s of [-1, 1]) {
      ctx.save(); ctx.scale(s, 1);
      const lob = new Path2D(); lob.moveTo(r * 0.12, -r * 0.42); lob.bezierCurveTo(r * 0.5, -r * 0.62, r * 0.72, -r * 0.05, r * 0.66, r * 0.5); lob.bezierCurveTo(r * 0.6, r * 0.74, r * 0.22, r * 0.72, r * 0.14, r * 0.45); lob.bezierCurveTo(r * 0.08, r * 0.1, r * 0.06, -r * 0.2, r * 0.12, -r * 0.42); lob.closePath();
      const gf = ctx.createLinearGradient(0, -r * 0.5, 0, r * 0.7); gf.addColorStop(0, `rgba(120,200,255,${0.18 + prog * 0.3})`); gf.addColorStop(1, `rgba(235,248,255,${0.15 + prog * 0.6})`);
      ctx.fillStyle = gf; ctx.fill(lob); ctx.strokeStyle = azul; ctx.lineWidth = 6 * k; ctx.stroke(lob);
      /* galhinhos dos brônquios */
      ctx.lineWidth = 3 * k; ctx.globalAlpha = 0.7; for (let i = 0; i < 5; i++) { const y = -r * 0.05 + i * r * 0.13; ctx.beginPath(); ctx.moveTo(r * 0.22, -r * 0.08); ctx.quadraticCurveTo(r * 0.3, y, r * (0.42 + i * 0.03), y + r * 0.05); ctx.stroke(); } ctx.globalAlpha = 1;
      /* geada se espalhando */
      ctx.save(); ctx.clip(lob); for (let i = 0; i < 40; i++) { const a = (i * 2.399) % 6.283, d = ((i * 0.618) % 1) * r * 0.6; const px = r * 0.4 + Math.cos(a) * d * 0.6, py = r * 0.15 + Math.sin(a) * d; if (d / (r * 0.6) > prog * 1.2) continue; floco(ctx, px, py, 7 * k, 0.9); } ctx.restore();
      ctx.restore();
    }
    /* cristais descendo pela traqueia */
    for (let i = 0; i < 6; i++) { const f = ((t * 0.9 + i / 6) % 1); const y = -r * 0.95 + f * r * 0.85; const x = Math.sin(f * 9 + i) * r * 0.04 + (f > 0.75 ? (i % 2 ? 1 : -1) * (f - 0.75) * r * 1.2 : 0); floco(ctx, x, y, 11 * k, 1); }
  } else {
    /* corte do focinho de lado: nariz à direita, garganta à esquerda */
    const cav = new Path2D(); cav.moveTo(-r * 0.85, r * 0.15); cav.bezierCurveTo(-r * 0.6, -r * 0.55, r * 0.3, -r * 0.6, r * 0.78, -r * 0.12); cav.bezierCurveTo(r * 0.86, r * 0.05, r * 0.7, r * 0.3, r * 0.4, r * 0.32); cav.bezierCurveTo(0, r * 0.38, -r * 0.5, r * 0.45, -r * 0.85, r * 0.15); cav.closePath();
    const q = ctx.createRadialGradient(0, -r * 0.05, r * 0.05, 0, 0, r * 0.8); q.addColorStop(0, `rgba(255,150,40,${0.15 + prog * 0.6})`); q.addColorStop(1, `rgba(255,90,20,${prog * 0.25})`);
    ctx.fillStyle = 'rgba(120,200,255,0.12)'; ctx.fill(cav); ctx.fillStyle = q; ctx.fill(cav); ctx.strokeStyle = azul; ctx.lineWidth = 6 * k; ctx.stroke(cav);
    /* conchas nasais: espirais */
    for (let j = 0; j < 3; j++) { const ox = -r * 0.35 + j * r * 0.33, oy = -r * 0.05 + (j % 2) * r * 0.06; ctx.beginPath(); for (let a = 0; a < 12; a += 0.2) { const rr = r * 0.13 * (1 - a / 13); const x = ox + Math.cos(a) * rr, y = oy + Math.sin(a) * rr * 0.8; a ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }
      ctx.strokeStyle = prog > 0.3 ? `rgb(255,${Math.round(200 - prog * 80)},${Math.round(150 - prog * 110)})` : azul; ctx.lineWidth = 4 * k; ctx.stroke(); }
    /* bolinhas de ar: entram pela narina (direita) azuis e esquentam até laranja */
    for (let i = 0; i < 14; i++) { const f = ((t * 0.7 + i / 14) % 1); const x = r * 0.8 - f * r * 1.65, y = -r * 0.05 + Math.sin(f * 12 + i) * r * 0.18; const q2 = clamp(f * 1.6 * (0.3 + prog));
      ctx.fillStyle = `rgb(${Math.round(150 + 105 * q2)},${Math.round(215 - 75 * q2)},${Math.round(255 - 215 * q2)})`; ctx.beginPath(); ctx.arc(x, y, 9 * k, 0, 7); ctx.fill(); }
  }
  ctx.restore();
  ctx.lineWidth = 10 * k; ctx.strokeStyle = '#7fd4ff'; ctx.shadowColor = '#7fd4ff'; ctx.shadowBlur = 24 * k; ctx.beginPath(); ctx.arc(0, 0, r, 0, 7); ctx.stroke();
  ctx.restore();
}
function floco(ctx, x, y, r, a) { ctx.save(); ctx.translate(x, y); ctx.globalAlpha = a; ctx.strokeStyle = '#ffffff'; ctx.lineWidth = r * 0.28; ctx.lineCap = 'round';
  for (let i = 0; i < 3; i++) { ctx.rotate(Math.PI / 3); ctx.beginPath(); ctx.moveTo(-r, 0); ctx.lineTo(r, 0); ctx.stroke(); } ctx.restore(); }

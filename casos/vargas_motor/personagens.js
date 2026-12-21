'use strict';
// Bonecos de cabeça grande. Coordenadas locais: pés em (0,0), cabeça centrada em (0,-440), raio ~125. s=1 => ~560 px de altura.
const PELE = { clara: '#F5CFA8', media: '#EBB98B', morena: '#C98F60', escura: '#7A4B32' };
const CABELO = '#1F1814';

function braco(lado, ang, cor, pele, lw, extra) {
  const sx = lado * 90, sy = -296;
  ctx.save(); ctx.translate(sx, sy); ctx.rotate(-lado * ang);
  forma(() => rr(-25, -16, 50, 150, 24), cor, lw, tom(cor, .82), () => ctx.rect(lado > 0 ? 8 : -25, -20, 18, 170));
  if (extra) extra();
  P(); ell(-lado * 19, 132, 11, 15, lado * .5); fs(pele, lw * .8);
  P(); ell(0, 146, 25, 29); fs(pele, lw);
  P(); ctx.moveTo(-12, 160); ctx.lineTo(10, 162); contorno(lw * .45, tom(pele, .7));
  ctx.restore();
  return [sx + lado * Math.sin(ang) * 144, sy + Math.cos(ang) * 144];
}

function rosto(o, lw) {
  const t = o.t || 0, ex = o.expr || 'neutro', pele = o.pele || PELE.clara;
  const pisca = !o.semPiscar && ((t + (o.fase || 0) * 1.7) % 3.4) < .11;
  const lx = (o.olhar || [0, 0])[0], ly = (o.olhar || [0, 0])[1];
  const grande = ex === 'assustado' ? 1.15 : 1;
  // bochechas
  if (['feliz', 'sorriso', 'alegre'].includes(ex)) { ctx.save(); ctx.globalAlpha = .45; P(); ell(-80, -392, 22, 13); ell(80, -392, 22, 13); encher('#F07A6A'); ctx.restore(); }
  // olhos
  for (const lado of [-1, 1]) {
    const x = lado * 46, y = -446;
    if (ex === 'feliz' || (ex === 'alegre')) { P(); ctx.arc(x, y + 8, 22, Math.PI * 1.1, Math.PI * 1.9); contorno(lw * 1.1); continue; }
    if (ex === 'dormindo') { P(); ctx.arc(x, y - 4, 22, Math.PI * .15, Math.PI * .85); contorno(lw); continue; }
    if (pisca) { P(); ctx.moveTo(x - 24, y + 2); ctx.quadraticCurveTo(x, y + 12, x + 24, y + 2); contorno(lw); continue; }
    const ry = ex === 'bravo' || ex === 'mal' ? 27 : 33;
    P(); ell(x, y, 30 * grande, ry * grande); fs('#fff', lw * .8);
    if (o.olhosVermelhos) {
      brilho(x, y, 70, 'rgba(255,40,20,1)', .55 * o.olhosVermelhos);
      P(); ell(x, y, 22, 22); encher('#FF3B1F'); P(); ell(x, y, 11, 11); encher('#FFE7A0');
    } else {
      const pr = ex === 'assustado' ? 10 : 14;
      P(); ell(x + lx * 9, y + 3 + ly * 7, pr, pr + 1); encher('#1D1410');
      P(); ell(x + lx * 9 - 5, y - 3 + ly * 7, pr * .35, pr * .35); encher('#fff');
    }
    if (ex === 'bravo' || ex === 'mal') { // pálpebra pesada
      ctx.save(); P(); ell(x, y, 31, ry + 1); ctx.clip(); P(); poly([[x - 40, y - 40], [x + 40, y - 40], [x + 40, y - 16 + lado * 6], [x - 40, y - 16 - lado * 6]]); encher(pele); ctx.restore();
      P(); ctx.moveTo(x - 30, y - 15 - lado * 6); ctx.lineTo(x + 30, y - 15 + lado * 6); contorno(lw * .8);
    }
  }
  // sobrancelhas
  ctx.lineWidth = o.sobrGrossa ? 17 : 11; ctx.strokeStyle = o.corSobr || CABELO; ctx.lineCap = 'round';
  for (const lado of [-1, 1]) {
    let a, b; // [x,y] interno e externo
    switch (ex) {
      case 'bravo': case 'mal': a = [lado * 16, -478]; b = [lado * 78, -500]; break;
      case 'triste': a = [lado * 22, -502]; b = [lado * 76, -484]; break;
      case 'assustado': a = [lado * 22, -512]; b = [lado * 76, -506]; break;
      default: a = [lado * 22, -495]; b = [lado * 74, -497];
    }
    if (o.semSobr) continue;
    P(); ctx.moveTo(a[0], a[1]); ctx.quadraticCurveTo((a[0] + b[0]) / 2, Math.min(a[1], b[1]) - 8, b[0], b[1]); ctx.stroke();
  }
  // barba (antes da boca, que fica por cima)
  if (o.barba) { P(); ctx.moveTo(-128, -440); ctx.quadraticCurveTo(-112, -380, -70, -376); ctx.quadraticCurveTo(0, -396, 70, -376); ctx.quadraticCurveTo(112, -380, 128, -440); ctx.bezierCurveTo(140, -300, 70, -268, 0, -262); ctx.bezierCurveTo(-70, -268, -140, -300, -128, -440); ctx.closePath(); fs(o.barba, lw * .8); ctx.strokeStyle = tom(o.barba, 1.35); ctx.lineWidth = 3; for (let i = 0; i < 9; i++) { const x = -90 + i * 22; P(); ctx.moveTo(x, -350 + Math.abs(x) * .3); ctx.lineTo(x + 6, -312 + Math.abs(x) * .2); ctx.stroke(); } }
  // nariz
  P(); ctx.moveTo(-9, -404); ctx.quadraticCurveTo(0, -392, 9, -404); contorno(lw * .7);
  // boca
  const fala = o.fala ? Math.abs(Math.sin(t * 15 + (o.fase || 0))) : 0;
  switch (ex) {
    case 'feliz': case 'alegre': P(); ctx.moveTo(-40, -378); ctx.quadraticCurveTo(0, -378 - 6, 40, -378); ctx.quadraticCurveTo(36, -320, 0, -320); ctx.quadraticCurveTo(-36, -320, -40, -378); ctx.closePath(); fs('#7A2620', lw * .8);
      ctx.save(); P(); ctx.moveTo(-40, -378); ctx.quadraticCurveTo(36, -320 + 0, 40, -378); ctx.closePath(); ctx.restore();
      P(); ell(0, -332, 20, 10); encher('#E86B6B'); break;
    case 'sorriso': P(); ctx.moveTo(-34, -376); ctx.quadraticCurveTo(0, -346, 34, -376); contorno(lw); break;
    case 'mal': P(); ctx.moveTo(-42, -372); ctx.quadraticCurveTo(-5, -350, 44, -386); ctx.quadraticCurveTo(10, -336, -42, -372); ctx.closePath(); fs('#fff', lw * .8); break;
    case 'triste': P(); ctx.moveTo(-26, -352); ctx.quadraticCurveTo(0, -378, 26, -352); contorno(lw); break;
    case 'assustado': P(); ell(0, -360, 17 + fala * 4, 22 + fala * 6); fs('#5E1E1A', lw * .8); break;
    case 'bravo': if (fala) { P(); ell(0, -364, 26, 6 + fala * 18); fs('#5E1E1A', lw * .8); } else { P(); ctx.moveTo(-30, -360); ctx.quadraticCurveTo(0, -370, 30, -360); contorno(lw); } break;
    case 'grito': P(); ell(0, -360, 30, 22 + fala * 10); fs('#5E1E1A', lw * .8); P(); ell(0, -347 + fala * 8, 15, 7); encher('#E86B6B'); break;
    case 'dormindo': P(); ctx.moveTo(-18, -362); ctx.lineTo(18, -362); contorno(lw * .8); break;
    default: if (fala) { P(); ell(0, -364, 22, 5 + fala * 14); fs('#5E1E1A', lw * .8); } else { P(); ctx.moveTo(-22, -364); ctx.quadraticCurveTo(0, -356, 22, -364); contorno(lw); }
  }
  if (o.cachimbo) { // cachimbo no canto da boca (embaixo do bigode)
    P(); ctx.moveTo(18, -366); ctx.quadraticCurveTo(70, -352, 96, -330); contorno(13, '#3A2418'); P(); ctx.moveTo(18, -366); ctx.quadraticCurveTo(70, -352, 96, -330); contorno(6, '#6A4428');
    P(); rr(84, -362, 40, 50, [6, 6, 14, 14]); fs('#5A3420', lw * .7); P(); ell(104, -362, 20, 6); encher('#1A0E08');
    if (typeof fumaca === 'function' && !o.semFumaca) fumaca(104, -372, t, .55, '#E2E2E2', .45);
  }
  if (o.bigode === 'stalin') { // bigode largo e grosso, pontas caídas
    const c = o.corBigode || CABELO; P(); ctx.moveTo(-92, -360); ctx.quadraticCurveTo(-100, -404, -40, -414); ctx.quadraticCurveTo(-10, -420, 0, -406); ctx.quadraticCurveTo(10, -420, 40, -414); ctx.quadraticCurveTo(100, -404, 92, -360); ctx.quadraticCurveTo(70, -378, 40, -378); ctx.quadraticCurveTo(0, -370, -40, -378); ctx.quadraticCurveTo(-70, -378, -92, -360); ctx.closePath(); fs(c, lw * .7);
    ctx.strokeStyle = tom(c, 1.4); ctx.lineWidth = 3; for (let i = -3; i <= 3; i++) { if (!i) continue; P(); ctx.moveTo(i * 22, -406 + Math.abs(i) * 2); ctx.lineTo(i * 25, -384 + Math.abs(i) * 2); ctx.stroke(); }
  } else if (o.bigode) { P(); const bw = o.bigode === 'grosso' ? 64 : 50; ctx.moveTo(-bw, -380); ctx.quadraticCurveTo(-bw * .6, -414, 0, -402); ctx.quadraticCurveTo(bw * .6, -414, bw, -380); ctx.quadraticCurveTo(0, -386, -bw, -380); ctx.closePath(); fs(o.corBigode || CABELO, lw * .7); }
  if (o.papada) { P(); ctx.moveTo(-74, -334); ctx.quadraticCurveTo(0, -298, 74, -334); contorno(lw * .55, tom(pele, .72)); }
  if (o.pinta) { P(); ell(26, -340, 7, 7); encher('#4A2E22'); }
  if (o.oculos) { for (const lado of [-1, 1]) { P(); ell(lado * 46, -446, 40, 38); contorno(lw * .9, '#222'); } P(); ctx.moveTo(-6, -450); ctx.lineTo(6, -450); contorno(lw * .9, '#222'); }
  if (o.oculosEscuros) { for (const lado of [-1, 1]) { P(); rr(lado * 46 - 42, -476, 84, 62, 24); fs('#151515', lw * .8); P(); ell(lado * 46 - 18, -458, 10, 7); encher('rgba(255,255,255,.35)'); } P(); ctx.moveTo(-8, -455); ctx.lineTo(8, -455); contorno(lw); }
}

function cabeloAtras(tipo, cor, lw) {
  switch (tipo) {
    case 'mulher': P(); rr(-146, -575, 292, 245, [140, 140, 40, 40]); fs(cor, lw); break;
    case 'longo': P(); rr(-148, -575, 296, 400, [140, 140, 50, 50]); fs(cor, lw); break;
    case 'mao': P(); ctx.moveTo(-136, -430); ctx.bezierCurveTo(-156, -580, -90, -632, 0, -628); ctx.bezierCurveTo(90, -632, 156, -580, 136, -430); ctx.closePath(); fs(cor, lw); break;
    case 'tras': P(); ell(0, -490, 146, 104); fs(cor, lw); break;
    case 'polpot': P(); ell(0, -500, 144, 100); fs(cor, lw); break;
    case 'ceausescu': P(); ell(0, -515, 152, 122); fs(cor, lw); break; // volume grisalho atrás
    case 'coque': P(); ell(0, -500, 140, 100); fs(cor, lw); P(); ell(0, -610, 74, 58); fs(cor, lw); P(); ctx.moveTo(-50, -616); ctx.quadraticCurveTo(0, -650, 50, -616); contorno(lw * .5, tom(cor, 1.5)); break;
    case 'imelda': P(); ctx.moveTo(-150, -400); ctx.bezierCurveTo(-210, -560, -170, -730, 0, -736); ctx.bezierCurveTo(170, -730, 210, -560, 150, -400); ctx.quadraticCurveTo(170, -350, 140, -330); ctx.lineTo(-140, -330); ctx.quadraticCurveTo(-170, -350, -150, -400); ctx.closePath(); fs(cor, lw); break; // bufante alto, volume atrás
    case 'lenco': P(); ctx.moveTo(-150, -420); ctx.bezierCurveTo(-170, -640, 170, -640, 150, -420); ctx.lineTo(170, -250); ctx.quadraticCurveTo(0, -230, -170, -250); ctx.closePath(); fs(cor, lw); break;
  }
}
function cabeloFrente(tipo, cor, lw) {
  const topo = () => ell(0, -440, 128, 120);
  switch (tipo) {
    case 'careca': // cabeça raspada: só o brilho no alto e uma sombra fina de cabelo dos lados
      ctx.save(); ctx.globalAlpha = .28; P(); ell(-40, -520, 46, 20, -.3); encher('#fff'); ctx.restore();
      ctx.save(); ctx.globalAlpha = .35; for (const l of [-1, 1]) { P(); ell(l * 112, -470, 16, 40, l * .2); encher(cor); } ctx.restore(); break;
    case 'curto':
      P(); ctx.moveTo(-130, -432); ctx.bezierCurveTo(-140, -600, 140, -600, 130, -432); ctx.quadraticCurveTo(118, -480, 70, -488); ctx.quadraticCurveTo(30, -470, 8, -500); ctx.quadraticCurveTo(-40, -470, -90, -488); ctx.quadraticCurveTo(-120, -478, -130, -432); ctx.closePath(); fs(cor, lw); break;
    case 'mulher': case 'longo':
      P(); ctx.moveTo(-134, -400); ctx.bezierCurveTo(-150, -610, 150, -610, 134, -400); ctx.lineTo(118, -400); ctx.quadraticCurveTo(110, -470, 96, -486); ctx.lineTo(-96, -486); ctx.quadraticCurveTo(-110, -470, -118, -400); ctx.closePath(); fs(cor, lw); break;
    case 'mao': case 'tras': {
      const linha = tipo === 'mao' ? -552 : -505;
      ctx.save(); P(); topo(); ctx.clip(); P(); ctx.moveTo(-200, linha + 18); ctx.quadraticCurveTo(0, linha - 26, 200, linha + 18); ctx.lineTo(200, -700); ctx.lineTo(-200, -700); ctx.closePath(); encher(cor);
      for (const l of [-1, 1]) { P(); ctx.moveTo(l * 140, -425); ctx.lineTo(l * 140, -545); ctx.quadraticCurveTo(l * 112, -520, l * 112, -475); ctx.quadraticCurveTo(l * 114, -445, l * 122, -425); ctx.closePath(); encher(cor); }
      ctx.restore(); P(); topo(); contorno(lw);
      P(); ctx.moveTo(-100, linha + 30); ctx.quadraticCurveTo(0, linha - 16, 100, linha + 30); contorno(lw * .6, tom(cor, 1.4)); break;
    }
    case 'kim': { // laterais raspadas bem rentes (cinza claro sobre a pele) + topete alto penteado para trás
      ctx.save(); P(); topo(); ctx.clip();
      for (const l of [-1, 1]) { P(); poly([[l * 150, -660], [l * 74, -660], [l * 80, -530], [l * 104, -478], [l * 150, -462]]); encher('rgba(96,92,100,.42)');
        ctx.fillStyle = 'rgba(60,56,62,.35)'; for (let i = 0; i < 18; i++) { const yy = -520 + (i % 6) * 9, xx = l * (96 + Math.floor(i / 6) * 12); ctx.fillRect(xx, yy, 3, 3); } }
      ctx.restore();
      P(); ctx.moveTo(-86, -522); ctx.bezierCurveTo(-112, -600, -92, -690, 6, -694); ctx.bezierCurveTo(100, -690, 116, -604, 88, -522); ctx.quadraticCurveTo(40, -548, -4, -530); ctx.quadraticCurveTo(-50, -514, -86, -522); ctx.closePath(); fs(cor, lw);
      ctx.strokeStyle = tom(cor, 2.2); ctx.lineWidth = 4; ctx.lineCap = 'round';
      for (const [a, b] of [[-50, -585], [-12, -615], [30, -620], [62, -592]]) { P(); ctx.moveTo(a - 16, b + 32); ctx.quadraticCurveTo(a, b - 26, a + 34, b - 50); ctx.stroke(); }
      for (const l of [-1, 1]) { P(); ctx.moveTo(l * 80, -530); ctx.lineTo(l * 104, -478); contorno(3, 'rgba(60,50,50,.5)'); }
      break;
    }
    case 'polpot': { // Pol Pot: curto, penteado para trás, testa alta, leve onda no topo, entradas nas têmporas
      ctx.save(); P(); topo(); ctx.clip(); P(); ctx.moveTo(-200, -500); ctx.quadraticCurveTo(-120, -548, -60, -540); ctx.quadraticCurveTo(0, -560, 60, -540); ctx.quadraticCurveTo(120, -548, 200, -500); ctx.lineTo(200, -700); ctx.lineTo(-200, -700); ctx.closePath(); encher(cor);
      for (const l of [-1, 1]) { P(); ctx.moveTo(l * 140, -420); ctx.lineTo(l * 140, -520); ctx.quadraticCurveTo(l * 116, -500, l * 114, -462); ctx.quadraticCurveTo(l * 116, -438, l * 124, -420); ctx.closePath(); encher(cor); }
      ctx.restore(); P(); topo(); contorno(lw);
      P(); ctx.moveTo(-130, -470); ctx.bezierCurveTo(-140, -600, 140, -600, 130, -470); ctx.quadraticCurveTo(116, -540, 60, -540); ctx.quadraticCurveTo(0, -562, -60, -540); ctx.quadraticCurveTo(-116, -540, -130, -470); ctx.closePath(); fs(cor, lw);
      ctx.strokeStyle = tom(cor, 1.7); ctx.lineWidth = 4; ctx.lineCap = 'round';
      for (const x of [-70, -25, 20, 65]) { P(); ctx.moveTo(x - 4, -548); ctx.quadraticCurveTo(x + 10, -566, x + 26, -572); ctx.stroke(); }
      break;
    }
    case 'ceausescu': { // Ceaușescu: grisalho, cheio, ondulado, penteado para trás, testa visível, laterais cobrindo as têmporas
      P(); ctx.moveTo(-136, -430); ctx.bezierCurveTo(-170, -560, -120, -668, 0, -670); ctx.bezierCurveTo(120, -668, 170, -560, 136, -430);
      ctx.quadraticCurveTo(122, -476, 112, -505); ctx.quadraticCurveTo(80, -548, 30, -540); ctx.quadraticCurveTo(0, -560, -36, -546); ctx.quadraticCurveTo(-86, -552, -112, -505); ctx.quadraticCurveTo(-122, -476, -136, -430); ctx.closePath(); fs(cor, lw);
      ctx.strokeStyle = tom(cor, .72); ctx.lineWidth = 5; ctx.lineCap = 'round';
      for (const [y0, a] of [[-570, 16], [-606, 14], [-638, 10]]) { P(); for (let x = -118; x <= 118; x += 4) { const y = y0 + Math.sin(x / 26) * a * .5 + Math.pow(x / 130, 2) * 46; x === -118 ? ctx.moveTo(x, y) : ctx.lineTo(x, y); } ctx.stroke(); }
      ctx.strokeStyle = tom(cor, 1.25); ctx.lineWidth = 4; for (const [x, y] of [[-70, -585], [10, -622], [70, -590]]) { P(); ctx.arc(x, y, 22, Math.PI * 1.15, Math.PI * 1.85); ctx.stroke(); }
      for (const l of [-1, 1]) { P(); ctx.moveTo(l * 126, -470); ctx.quadraticCurveTo(l * 140, -520, l * 128, -556); contorno(4, tom(cor, .72)); }
      break;
    }
    case 'coque': // Elena: cabelo puxado para trás num coque
      P(); ctx.moveTo(-132, -432); ctx.bezierCurveTo(-146, -604, 146, -604, 132, -432); ctx.quadraticCurveTo(120, -492, 60, -514); ctx.quadraticCurveTo(0, -532, -60, -514); ctx.quadraticCurveTo(-120, -492, -132, -432); ctx.closePath(); fs(cor, lw);
      ctx.strokeStyle = tom(cor, 1.5); ctx.lineWidth = 4; for (const x of [-60, 0, 60]) { P(); ctx.moveTo(x * 1.2, -522 + Math.abs(x) * .2); ctx.quadraticCurveTo(x * .7, -560, x * .3, -585); ctx.stroke(); }
      break;
    case 'armado': // Kim Jong-il: cabelo alto e fofo
      P(); ctx.moveTo(-134, -440); ctx.bezierCurveTo(-178, -560, -150, -700, 0, -700); ctx.bezierCurveTo(150, -700, 178, -560, 134, -440); ctx.quadraticCurveTo(116, -514, 40, -520); ctx.quadraticCurveTo(-20, -500, -70, -522); ctx.quadraticCurveTo(-118, -510, -134, -440); ctx.closePath(); fs(cor, lw);
      ctx.strokeStyle = tom(cor, 1.6); ctx.lineWidth = 4; for (const [x, y] of [[-80, -620], [-10, -650], [60, -620], [-110, -560], [100, -560]]) { P(); ctx.arc(x, y, 26, Math.PI * 1.1, Math.PI * 1.9); ctx.stroke(); }
      break;
    case 'lenco': P(); ctx.moveTo(-140, -400); ctx.bezierCurveTo(-152, -624, 152, -624, 140, -400); ctx.quadraticCurveTo(120, -506, 0, -512); ctx.quadraticCurveTo(-120, -506, -140, -400); ctx.closePath(); fs(cor, lw); P(); ctx.moveTo(-110, -500); ctx.quadraticCurveTo(0, -540, 110, -500); contorno(lw * .5, tom(cor, 1.3)); break;
    case 'baguncado':
      cabeloFrente('curto', cor, lw); for (const [x, y, a] of [[-120, -500, -.9], [-80, -560, -.5], [-20, -580, -.1], [40, -575, .3], [100, -540, .7], [130, -470, 1.1]]) { ctx.save(); ctx.translate(x, y); ctx.rotate(a); P(); poly([[-22, 10], [0, -46], [22, 10]]); fs(cor, lw * .8); ctx.restore(); } break;
    case 'niyazov': { // Niyazov: preto (tingido), liso e volumoso, risca do lado e penteado para o lado
      P(); ctx.moveTo(-136, -428); ctx.bezierCurveTo(-158, -590, -70, -662, 20, -656); ctx.bezierCurveTo(124, -650, 168, -566, 136, -428);
      ctx.quadraticCurveTo(126, -488, 100, -514); ctx.quadraticCurveTo(30, -556, -48, -536); ctx.quadraticCurveTo(-104, -526, -120, -486); ctx.quadraticCurveTo(-130, -458, -136, -428); ctx.closePath(); fs(cor, lw);
      P(); ctx.moveTo(-64, -540); ctx.quadraticCurveTo(-74, -596, -56, -648); contorno(3, 'rgba(90,80,76,.7)');
      ctx.strokeStyle = 'rgba(80,70,66,.55)'; ctx.lineWidth = 3; ctx.lineCap = 'round';
      for (let i = 0; i < 2; i++) { P(); ctx.moveTo(-40, -574 - i * 30); ctx.quadraticCurveTo(30, -612 - i * 16, 112, -556 - i * 20); ctx.stroke(); }
      ctx.save(); ctx.globalAlpha = .12; P(); ell(30, -618, 60, 11, -.12); encher('#fff'); ctx.restore();
      break;
    }
    case 'marcos': { // Marcos: preto, liso, risca do lado esquerdo, penteado para trás com brilantina
      P(); ctx.moveTo(-134, -430); ctx.bezierCurveTo(-150, -600, -60, -646, 10, -642); ctx.bezierCurveTo(110, -638, 160, -570, 134, -430);
      ctx.quadraticCurveTo(124, -486, 104, -512); ctx.quadraticCurveTo(40, -540, -30, -530); ctx.lineTo(-58, -536); ctx.quadraticCurveTo(-108, -520, -122, -484); ctx.quadraticCurveTo(-130, -458, -134, -430); ctx.closePath(); fs(cor, lw);
      P(); ctx.moveTo(-58, -536); ctx.quadraticCurveTo(-66, -590, -50, -640); contorno(3.5, 'rgba(110,100,96,.8)');
      ctx.strokeStyle = 'rgba(120,110,110,.5)'; ctx.lineWidth = 3; ctx.lineCap = 'round';
      for (let i = 0; i < 3; i++) { P(); ctx.moveTo(-40, -560 - i * 26); ctx.quadraticCurveTo(40, -596 - i * 12, 120, -540 - i * 22); ctx.stroke(); }
      ctx.save(); ctx.globalAlpha = .16; P(); ell(30, -610, 64, 12, -.1); encher('#fff'); ctx.restore();
      break;
    }
    case 'imelda': { // Imelda: bufante armado bem alto, franja varrida para o lado, pontas viradas na altura da orelha
      P(); ctx.moveTo(-140, -410); ctx.bezierCurveTo(-200, -560, -160, -720, 0, -726); ctx.bezierCurveTo(160, -720, 200, -560, 140, -410);
      ctx.quadraticCurveTo(128, -470, 108, -500); ctx.quadraticCurveTo(40, -470, -30, -526); ctx.quadraticCurveTo(-90, -540, -116, -500); ctx.quadraticCurveTo(-130, -460, -140, -410); ctx.closePath(); fs(cor, lw);
      for (const l of [-1, 1]) { P(); ctx.moveTo(l * 136, -420); ctx.quadraticCurveTo(l * 176, -380, l * 150, -350); ctx.quadraticCurveTo(l * 140, -380, l * 126, -400); ctx.closePath(); fs(cor, lw * .8); }
      ctx.strokeStyle = tom(cor, 1.9); ctx.lineWidth = 4; ctx.lineCap = 'round';
      for (const [x, y] of [[-70, -640], [0, -676], [70, -640], [-120, -570], [116, -570]]) { P(); ctx.arc(x, y, 30, Math.PI * 1.1, Math.PI * 1.9); ctx.stroke(); }
      P(); ctx.moveTo(-104, -506); ctx.quadraticCurveTo(-20, -560, 100, -506); contorno(4, tom(cor, 1.9));
      break;
    }
    case 'crespo':
      for (let i = 0; i < 9; i++) { const a = Math.PI * (1.02 + i * .12); P(); ell(Math.cos(a) * 118, -446 + Math.sin(a) * 112, 40, 40); fs(cor, lw * .8); } break;
  }
}
function chapeu(tipo, cor, lw) {
  switch (tipo) {
    case 'palha': {
      forma(() => { ctx.moveTo(-196, -512); ctx.lineTo(0, -660); ctx.lineTo(196, -512); ctx.ellipse(0, -512, 196, 36, 0, 0, Math.PI); ctx.closePath(); }, '#EBC56C', lw, '#D2A650', () => poly([[0, -680], [260, -480], [0, -470]]));
      ctx.strokeStyle = '#B88A3E'; ctx.lineWidth = 3.5; for (const k of [-.66, -.33, .33, .66]) { P(); ctx.moveTo(0, -652); ctx.lineTo(k * 190, -500 + Math.abs(k) * 4); ctx.stroke(); }
      P(); ctx.moveTo(-150, -520); ctx.quadraticCurveTo(0, -500, 150, -520); contorno(3.5, '#B88A3E'); break;
    }
    case 'bone': case 'boneVerde': case 'boneOperario': {
      forma(() => rr(-130, -600, 260, 100, [70, 70, 10, 10]), cor, lw, tom(cor, .85), () => ctx.rect(50, -620, 120, 140));
      P(); rr(-134, -516, 268, 30, 8); fs(tom(cor, .8), lw);
      P(); ctx.moveTo(-118, -490); ctx.quadraticCurveTo(0, -458, 118, -490); ctx.lineTo(118, -488); ctx.closePath(); fs(tom(cor, .6), lw * .8);
      if (tipo !== 'boneOperario') estrela(0, -548, 22, '#E0322B', lw * .55);
      break;
    }
    case 'quepe': {
      P(); ell(0, -566, 170, 54); fs(cor, lw); P(); rr(-122, -560, 244, 52, 10); fs(tom(cor, .8), lw); P(); rr(-122, -536, 244, 14, 4); encher('#C23B2B');
      P(); ctx.moveTo(-124, -510); ctx.quadraticCurveTo(0, -470, 124, -510); ctx.closePath(); fs('#1C1C1C', lw * .8); P(); ell(0, -566, 24, 18); fs(OURO, lw * .6); break;
    }
    case 'capacete': { forma(() => { ctx.moveTo(-158, -462); ctx.bezierCurveTo(-160, -660, 160, -660, 158, -462); ctx.closePath(); }, cor, lw, tom(cor, .85), () => ctx.rect(60, -680, 140, 240)); P(); rr(-176, -480, 352, 30, 14); fs(tom(cor, .82), lw); ctx.strokeStyle = tom(cor, .7); ctx.lineWidth = 4; for (const [x, y] of [[-80, -560], [10, -600], [70, -530], [-30, -520]]) { P(); ell(x, y, 16, 9); ctx.stroke(); } P(); ctx.moveTo(-128, -452); ctx.quadraticCurveTo(-120, -360, -90, -340); contorno(lw * .6, '#3A3226'); P(); ctx.moveTo(128, -452); ctx.quadraticCurveTo(120, -360, 90, -340); contorno(lw * .6, '#3A3226'); break; }
    case 'ushanka': { // gorro de pele com abas
      for (const l of [-1, 1]) { P(); rr(l * 140 - 34, -500, 68, 150, 30); fs(tom(cor, 1.1), lw); }
      forma(() => rr(-140, -640, 280, 140, [70, 70, 12, 12]), cor, lw, tom(cor, .84), () => ctx.rect(50, -660, 120, 180));
      P(); rr(-156, -540, 312, 56, 26); fs(tom(cor, 1.18), lw); ctx.strokeStyle = tom(cor, .9); ctx.lineWidth = 3; for (let x = -130; x <= 130; x += 26) { P(); ctx.moveTo(x, -532); ctx.lineTo(x + 8, -494); ctx.stroke(); }
      break;
    }
    case 'astraca': { // gorro de astracã (pele encaracolada), alto e arredondado
      forma(() => rr(-130, -660, 260, 160, [46, 46, 10, 10]), cor, lw, tom(cor, .8), () => ctx.rect(50, -680, 120, 200));
      ctx.strokeStyle = tom(cor, 1.45); ctx.lineWidth = 4; ctx.lineCap = 'round';
      for (let r = 0; r < 5; r++) for (let i = 0; i < 7; i++) { const x = -105 + i * 35 + (r % 2) * 17, y = -640 + r * 30; if (x > 115) continue; P(); ctx.arc(x, y, 11, Math.PI * .2, Math.PI * 1.6); ctx.stroke(); }
      P(); rr(-138, -522, 276, 26, 10); fs(tom(cor, .85), lw * .8); break;
    }
    case 'capaceteSov': chapeu('capacete', cor, lw); estrela(0, -585, 26, '#D8342A', lw * .5); break;
    case 'capaceteAlemao': {
      forma(() => { ctx.moveTo(-182, -438); ctx.lineTo(-150, -470); ctx.bezierCurveTo(-160, -660, 160, -660, 150, -470); ctx.lineTo(182, -438); ctx.lineTo(120, -452); ctx.lineTo(-120, -452); ctx.closePath(); }, cor, lw, tom(cor, .84), () => ctx.rect(60, -680, 140, 260));
      P(); ctx.moveTo(-140, -490); ctx.quadraticCurveTo(0, -510, 140, -490); contorno(lw * .6, tom(cor, .7)); break;
    }
    case 'quepeMarechal': { // quepe de marechal: copa larga verde-oliva, faixa, aba preta com bordado de ouro, distintivo
      P(); ell(0, -584, 186, 64); fs(cor, lw); P(); rr(-130, -580, 260, 66, 14); fs(tom(cor, .8), lw); P(); rr(-130, -548, 260, 14, 4); encher(OURO);
      P(); ctx.moveTo(-136, -516); ctx.quadraticCurveTo(0, -458, 136, -516); ctx.quadraticCurveTo(0, -494, -136, -516); ctx.closePath(); fs('#1C1C1C', lw * .8);
      ctx.strokeStyle = OURO; ctx.lineWidth = 7; ctx.lineCap = 'round'; for (let i = -4; i <= 4; i++) { if (!i) continue; const x = i * 26, y = -500 + Math.abs(i) * Math.abs(i) * .9; P(); ctx.moveTo(x - 9, y + 4); ctx.lineTo(x + 9, y - 4); ctx.stroke(); }
      P(); ell(0, -586, 34, 30); fs(OURO, lw * .6); P(); ell(0, -586, 16, 14); encher('#C23B2B'); estrela(0, -586, 9, OURO, 0); break;
    }
    case 'turbante': { // turbante sikh, com dobras
      forma(() => { ctx.moveTo(-142, -462); ctx.bezierCurveTo(-158, -650, 158, -650, 142, -462); ctx.quadraticCurveTo(0, -500, -142, -462); ctx.closePath(); }, cor, lw, tom(cor, .84), () => ctx.rect(40, -670, 130, 220));
      P(); ctx.moveTo(-132, -500); ctx.quadraticCurveTo(-10, -600, 132, -566); contorno(lw * .55, tom(cor, .72)); P(); ctx.moveTo(-126, -566); ctx.quadraticCurveTo(10, -606, 134, -500); contorno(lw * .55, tom(cor, .72)); break;
    }
    case 'boina': P(); ell(-24, -548, 156, 58, -.12); fs(cor, lw); P(); rr(-128, -528, 256, 22, 8); fs(tom(cor, .8), lw); estrela(-70, -556, 16, OURO, 0); break;
  }
}

function tronco(o, lw) {
  const r = o.roupa || {}, cor = r.cor || '#3E6FA8', tipo = r.tipo || 'jaqueta';
  const corpo = () => rr(-100, -320, 200, 212, [48, 48, 20, 20]);
  forma(corpo, cor, lw, tom(cor, .84), () => ctx.rect(46, -330, 70, 240));
  // pescoço
  P(); rr(-28, -338, 56, 30, 10); fs(tom(o.pele || PELE.clara, .9), 0);
  ctx.strokeStyle = tom(cor, .6); ctx.lineWidth = lw * .7;
  if (tipo === 'jaqueta') {
    P(); poly([[-44, -320], [0, -262], [44, -320]]); fs(tom(o.pele || PELE.clara, .95), lw * .8);
    for (const y of [-240, -196, -152]) { P(); ctx.moveTo(-16, y); ctx.lineTo(16, y); contorno(5, tom(cor, .55)); P(); ell(0, y, 6, 6); encher(tom(cor, .5)); }
  } else if (tipo === 'tunica' || tipo === 'farda') {
    P(); rr(-50, -336, 100, 34, 12); fs(tom(cor, .9), lw * .8);
    P(); ctx.moveTo(0, -302); ctx.lineTo(0, -112); contorno(lw * .6, tom(cor, .6));
    for (const y of [-280, -240, -200, -160]) { P(); ell(0, y, 6.5, 6.5); fs(tom(cor, .55), 0); }
    const bolsos = r.bolsos ?? 2;
    for (const l of [-1, 1]) { P(); rr(l * 52 - 26, -290, 52, 44, 6); contorno(lw * .55, tom(cor, .6)); P(); ctx.moveTo(l * 52 - 26, -278); ctx.lineTo(l * 52 + 26, -278); contorno(lw * .55, tom(cor, .6));
      if (bolsos >= 4) { P(); rr(l * 52 - 30, -210, 60, 56, 6); contorno(lw * .55, tom(cor, .6)); P(); ctx.moveTo(l * 52 - 30, -196); ctx.lineTo(l * 52 + 30, -196); contorno(lw * .55, tom(cor, .6)); } }
    if (r.golaVermelha) for (const l of [-1, 1]) { P(); rr(l * 30 - 14, -334, 28, 22, 4); fs('#D8342A', 0); }
    if (tipo === 'farda' || r.cinto) { P(); ctx.rect(-100, -168, 200, 24); fs('#5B3A22', lw * .6); P(); rr(-16, -172, 32, 32, 4); fs(OURO, lw * .6); }
    if (r.estrela) estrela(-52, -306, 15, OURO, lw * .4);
    if (r.dragonas) for (const l of [-1, 1]) { P(); rr(l * 84 - 26, -326, 52, 22, 8); fs(OURO, lw * .5); }
    if (r.medalhas) for (let i = 0; i < 6; i++) { P(); rr(-86 + (i % 3) * 22, -300 + Math.floor(i / 3) * 18, 18, 14, 2); encher(['#D8342A', OURO, '#3D7BD9'][i % 3]); }
    if (r.semCinto) { }
  }
  if (r.medalhasMuitas) { // peito coberto: fitas em fileiras dos dois lados + medalhas penduradas (r.medalhasN limita quantas aparecem)
    const N = r.medalhasN ?? 99, cores = ['#D8342A', OURO, '#3D7BD9', '#2E8A4A', '#7A2A7A', '#F4F4F0']; let k = 0;
    for (let row = 0; row < 5; row++) for (const l of [-1, 1]) for (let c = 0; c < 3; c++) { if (k++ >= N) continue; const x = l > 0 ? 18 + c * 25 : -40 - c * 25, y = -306 + row * 17; P(); rr(x, y, 22, 13, 2); encher(cores[(row * 3 + c + (l > 0 ? 2 : 0)) % 6]); P(); ctx.rect(x + 8, y, 6, 13); encher('rgba(255,255,255,.4)'); }
    for (const l of [-1, 1]) for (let c = 0; c < 3; c++) { if (k++ >= N) continue; const x = l * (30 + c * 25), y = -206; P(); ctx.rect(x - 6, y - 16, 12, 18); encher(cores[(c + 2) % 6]); P(); ell(x, y + 10, 11, 11); fs(OURO, 2.5); estrela(x, y + 10, 6, '#fff', 0); }
    if (k++ < N) estrela(-58, -146, 17, OURO, 2.5); if (k++ < N) estrela(58, -146, 17, '#E8E8E8', 2.5);
  }
  if (r.flores) { const rr2 = aleat(7); for (let i = 0; i < 9; i++) { const x = -80 + rr2() * 160, y = -300 + rr2() * 170; P(); ell(x, y, 9, 9); encher(r.flores); P(); ell(x, y, 3.5, 3.5); encher('#FFE07A'); } }
  if (r.colarinho) { P(); rr(-22, -340, 44, 16, 4); fs('#fff', lw * .4); }
  if (r.cruz) { P(); ctx.moveTo(-30, -330); ctx.quadraticCurveTo(0, -250, 30, -330); contorno(3, OURO); P(); ctx.rect(-6, -262, 12, 56); ctx.rect(-20, -248, 40, 12); fs(OURO, 2.5); }
  if (r.faixa) { ctx.save(); const cam = () => { ctx.moveTo(-100, -316); ctx.lineTo(-62, -322); ctx.lineTo(100, -140); ctx.lineTo(62, -122); ctx.closePath(); }; P(); cam(); encher(r.faixa); ctx.clip(); if (r.xadrez) { ctx.fillStyle = 'rgba(20,40,30,.45)'; for (let x = -110; x < 110; x += 22) ctx.fillRect(x, -340, 9, 240); ctx.fillStyle = 'rgba(240,200,60,.5)'; for (let y = -340; y < -100; y += 22) ctx.fillRect(-110, y, 220, 4); } ctx.restore(); P(); cam(); contorno(lw * .6); }
  if (false) {
  } else if (tipo === 'blusa') {
    P(); ctx.moveTo(-40, -322); ctx.quadraticCurveTo(10, -300, 44, -250); contorno(lw * .7, tom(cor, .6));
    for (const k of [0, 1, 2]) { P(); ell(-14 + k * 26, -306 + k * 24, 6, 6); encher(tom(cor, .55)); }
    P(); rr(-46, -340, 92, 24, 10); fs(tom(cor, .9), lw * .7);
  } else if (tipo === 'macacao') {
    P(); rr(-70, -270, 140, 160, 10); fs(tom(cor, 1.12), lw * .7);
    for (const l of [-1, 1]) { P(); ctx.rect(l * 52 - 9, -320, 18, 56); fs(tom(cor, 1.12), lw * .6); P(); ell(l * 52, -264, 7, 7); encher(OURO); }
    P(); rr(-34, -240, 68, 40, 6); contorno(lw * .6, tom(cor, .6));
  } else if (tipo === 'jaleco') {
    P(); poly([[-40, -322], [0, -230], [40, -322]]); fs('#BFD7EA', lw * .7);
    P(); poly([[-10, -300], [10, -300], [14, -220], [0, -200], [-14, -220]]); fs('#D8342A', lw * .5);
    P(); ctx.moveTo(-40, -322); ctx.lineTo(-6, -112); contorno(lw * .6, '#9AA6B2'); P(); ctx.moveTo(40, -322); ctx.lineTo(6, -112); contorno(lw * .6, '#9AA6B2');
  } else if (tipo === 'barong') { // barong tagalog: camisa creme translúcida bordada, por fora da calça, camiseta branca por baixo
    ctx.save(); ctx.globalAlpha = .35; P(); rr(-70, -300, 140, 180, 30); encher('#FFFFFF'); ctx.restore();
    P(); rr(-34, -340, 68, 26, 8); fs(tom(cor, .95), lw * .6);
    ctx.strokeStyle = tom(cor, .72); ctx.lineWidth = 3.2;
    for (const l of [-1, 1]) { P(); ctx.moveTo(l * 22, -316); ctx.lineTo(l * 22, -116); ctx.stroke(); P(); ctx.moveTo(l * 62, -316); ctx.lineTo(l * 62, -120); ctx.stroke();
      for (let y = -300; y < -124; y += 26) { P(); ctx.moveTo(l * 42, y); ctx.lineTo(l * 34, y + 12); ctx.lineTo(l * 42, y + 22); ctx.lineTo(l * 50, y + 12); ctx.closePath(); ctx.stroke(); } }
    for (const y of [-290, -250, -210, -170]) { P(); ell(0, y, 5, 5); encher(tom(cor, .6)); }
    P(); ctx.rect(-100, -122, 200, 12); encher(tom(cor, .86));
  } else if (tipo === 'terno') {
    P(); poly([[-40, -322], [0, -250], [40, -322]]); fs(r.camisa || '#EEE', lw * .7); P(); poly([[-8, -300], [8, -300], [10, -240], [0, -228], [-10, -240]]); fs(r.gravata || '#B02A2A', 0);
  }
}

function krama(o, lw) { if (!o.krama) return; const c = o.krama === true ? '#C8282A' : o.krama;
  const caminho = () => { ctx.moveTo(-96, -336); ctx.quadraticCurveTo(0, -300, 96, -336); ctx.lineTo(92, -296); ctx.quadraticCurveTo(0, -262, -92, -296); ctx.closePath(); };
  const ponta = () => { ctx.moveTo(30, -300); ctx.lineTo(74, -300); ctx.lineTo(84, -190); ctx.lineTo(44, -184); ctx.closePath(); };
  for (const f of [ponta, caminho]) { ctx.save(); P(); f(); encher('#F4F0E6'); ctx.clip(); ctx.fillStyle = c; for (let x = -110; x < 110; x += 28) ctx.fillRect(x, -340, 12, 170); ctx.globalAlpha = .85; for (let y = -340; y < -170; y += 28) ctx.fillRect(-110, y, 220, 12); ctx.restore(); P(); f(); contorno(lw * .7); }
  P(); ctx.moveTo(44, -186); ctx.lineTo(40, -170); ctx.moveTo(60, -186); ctx.lineTo(60, -168); ctx.moveTo(78, -188); ctx.lineTo(82, -172); contorno(3.5, tom(c, .8));
}
function broche(o, lw) { if (!o.broche) return; P(); rr(-74, -312, 40, 26, 7); fs('#D8342A', lw * .45); P(); rr(-70, -308, 32, 18, 5); contorno(2.5, OURO); P(); ell(-62, -299, 5, 6); ell(-46, -299, 5, 6); encher('#F5CFA8'); }
function pernas(o, lw, t) {
  const r = o.roupa || {}, cal = r.calca || '#2C3E66', fino = r.justa ? 10 : 0;
  const ph = o.anda ? t * o.anda * Math.PI * 2 : 0;
  for (const l of [-1, 1]) {
    const lift = o.anda ? Math.max(0, Math.sin(ph + (l > 0 ? Math.PI : 0))) * 16 : 0, sx = o.anda ? Math.sin(ph + (l > 0 ? Math.PI : 0)) * 6 : 0;
    if (o.danca) { }
    ctx.save(); ctx.translate(sx, -lift);
    P(); rr(l * 40 - 30 + l * fino * .5 + (l < 0 ? fino : -fino) * 0, -134, 60 - fino, 108, [4, 4, 10, 10]); fs(l > 0 ? tom(cal, .88) : cal, lw);
    P(); ell(l * 42, -24, 48, 23); fs(r.sapato || '#232020', lw * .9);
    ctx.restore();
  }
}

function pessoa(o) {
  const s = o.s || 1, t = o.t || 0, pele = o.pele || PELE.clara, lw = Math.max(7, 2.6 / s);
  const resp = Math.sin(t * 2.6 + (o.fase || 0)) * 3.5, pul = o.anda ? Math.abs(Math.sin(t * o.anda * Math.PI * 2)) * 8 : 0;
  ctx.save(); ctx.translate(o.x, o.y);
  if (!o.semSombra) sombraChao(0, 0, 120 * s);
  ctx.scale(s * (o.vira || 1), s); if (o.rot) ctx.rotate(o.rot);
  const LG = o.largo || 1;
  const RP = o.roupa || {};
  if (RP.saiaLonga) { ctx.save(); ctx.scale(LG, 1); for (const l of [-1, 1]) { P(); ell(l * 46, -14, 40, 18); fs(RP.sapato || '#C8282A', lw * .8); } P(); ctx.moveTo(-96, -150); ctx.lineTo(96, -150); ctx.quadraticCurveTo(130, -60, 150, -14); ctx.quadraticCurveTo(0, 6, -150, -14); ctx.quadraticCurveTo(-130, -60, -96, -150); ctx.closePath(); fs(RP.saia || RP.cor || '#F2EDE4', lw); ctx.strokeStyle = tom(RP.saia || RP.cor || '#F2EDE4', .8); ctx.lineWidth = 3.5; for (const x of [-50, 0, 50]) { P(); ctx.moveTo(x * .8, -140); ctx.lineTo(x * 1.3, -18); ctx.stroke(); } ctx.restore(); }
  else if (!o.semPernas) { ctx.save(); ctx.scale(LG, 1); pernas(o, lw, t); ctx.restore(); }
  ctx.translate(0, -pul + (o.dy || 0));
  if (o.cabelo === 'longo' || o.cabelo === 'mulher' || o.cabelo === 'lenco') { ctx.save(); ctx.translate(0, resp * .6); cabeloAtras(o.cabelo, o.corCabelo || CABELO, lw); ctx.restore(); }
  ctx.save(); ctx.translate(0, resp * .4); ctx.scale(LG, 1); tronco(o, lw); broche(o, lw); krama(o, lw);
  // braços
  const r = o.roupa || {}, mang = r.manga || r.cor || '#3E6FA8';
  const bE = typeof o.bracoE === 'function' ? o.bracoE(t) : (o.bracoE ?? .12), bD = typeof o.bracoD === 'function' ? o.bracoD(t) : (o.bracoD ?? .12);
  const braE = o.bracadeira ? () => { P(); ctx.rect(-25, 22, 50, 26); fs(o.bracadeira, lw * .5); } : null;
  const hE = braco(-1, bE, mang, pele, lw, braE), hD = braco(1, bD, mang, pele, lw);
  if (r.borboleta) for (const l of [-1, 1]) { // mangas borboleta do terno filipino: armadas e pontudas nos ombros
    P(); ctx.moveTo(l * 50, -322); ctx.quadraticCurveTo(l * 80, -392, l * 150, -402); ctx.quadraticCurveTo(l * 140, -350, l * 134, -276); ctx.quadraticCurveTo(l * 100, -262, l * 66, -292); ctx.closePath();
    ctx.save(); ctx.globalAlpha = .9; fs(tom(r.cor || '#F2EDE4', 1.04), lw * .8); ctx.restore(); P(); ctx.moveTo(l * 70, -320); ctx.quadraticCurveTo(l * 100, -370, l * 146, -396); contorno(3, tom(r.cor || '#F2EDE4', .75)); }
  ctx.restore();
  // cabeça
  ctx.save(); ctx.translate(0, resp);
  if (o.inclina) { ctx.translate(0, -340); ctx.rotate(o.inclina); ctx.translate(0, 340); }
  if (o.cabecaX || o.cabecaY) { ctx.translate(0, -440); ctx.scale(o.cabecaX || 1, o.cabecaY || 1); ctx.translate(0, 440); }
  if (['mao', 'tras', 'polpot', 'ceausescu', 'coque', 'imelda'].includes(o.cabelo)) cabeloAtras(o.cabelo, o.corCabelo || CABELO, lw);
  for (const l of [-1, 1]) { P(); ell(l * 124, -432, 25, 30); fs(pele, lw); }
  forma(() => ell(0, -440, 128, 120), pele, lw, 'rgba(160,80,40,.10)', () => ell(70, -420, 90, 140));
  if (o.rostoFundo) { ctx.save(); ctx.globalAlpha = .25; P(); ell(-50, -410, 26, 10); ell(50, -410, 26, 10); encher('#7A4B3A'); ctx.restore(); }
  rosto({ ...o, pele }, lw * .75);
  cabeloFrente(o.cabelo, o.corCabelo || CABELO, lw);
  if (o.chapeu) chapeu(o.chapeu, o.corChapeu || (o.roupa && o.roupa.cor) || '#556', lw);
  if (o.naCabeca) o.naCabeca(t, lw); // coroa, louros etc. (centro da cabeça em 0,-440; topo em -560)
  ctx.restore();
  // objetos nas mãos (coordenadas locais da mão)
  if (o.naMaoD) { ctx.save(); ctx.translate(hD[0] * LG, hD[1] + resp * .4); o.naMaoD(t); ctx.restore(); }
  if (o.naMaoE) { ctx.save(); ctx.translate(hE[0] * LG, hE[1] + resp * .4); o.naMaoE(t); ctx.restore(); }
  ctx.restore();
}


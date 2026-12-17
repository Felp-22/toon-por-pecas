/* Tomadas do vídeo (ver docs/PLANO.md). Cada tomada: { id, a, b, cam: teclas, desenhar(ctx, t, u, cam) }.
   t = tempo global (s), u = tempo dentro da tomada. Os textos usam os tempos reais das palavras (narracao/palavras_pt.json). */
import * as B from './base.js';
const { W, H, COR, F, camera, camada, img, cobrir, imgPixelada, texto, falado, etiqueta, mira, bandeiraChina, prog, sai, suave, lerp, clamp, volta } = B;

const IMAGENS = {
  jensen_abertura: 'imagens/prontas/jensen_abertura.png',
  brinde: 'imagens/originais/alice_jensen_bar_taipei_2024_brinde.jpg',
  evento: 'imagens/originais/alice_jensen_abraco_computex_2024.jpg',
  senado_pe: 'imagens/originais/jensen_terno_senado_de_pe.jpg',
  juramento_mt: 'imagens/prontas/jensen_juramento_mt.png',
  logo_nvidia: 'imagens/prontas/logo_nvidia.png',
  jantar: 'imagens/originais/alice_jensen_jantar_taipei_2025.jpg',
  alice_verm: 'imagens/prontas/alice_retrato_verm.png',
  alice_jensen_card: 'imagens/originais/alice_jensen_computex_2024_2.jpg',
};
const FONTES = [
  [F.titulo, 'inter-tight_inter-tight-latin-900-normal.woff2', 900], [F.titulo, 'inter-tight_inter-tight-latin-800-normal.woff2', 800],
  [F.titulo, 'inter-tight_inter-tight-latin-500-normal.woff2', 500], [F.cond, 'anton_anton-latin-400-normal.woff2', 400],
  [F.mono, 'ibm-plex-mono_ibm-plex-mono-latin-500-normal.woff2', 500], [F.maquina, 'courier-prime_courier-prime-latin-700-normal.woff2', 700],
  [F.maquina, 'courier-prime_courier-prime-latin-400-normal.woff2', 400], [F.gotica, 'unifrakturmaguntia_unifrakturmaguntia-latin-400-normal.woff2', 400],
  [F.serifa, 'instrument-serif_instrument-serif-latin-400-italic.woff2', 400, 'italic'], [F.serifa, 'instrument-serif_instrument-serif-latin-400-normal.woff2', 400],
];
/* Ajustes que dependem das fotos (rosto dentro do recorte, em fração da imagem) */
const ROSTO = { jensen_abertura: [0.53, 0.31, 0.30, 0.34] };

export async function montar(ctx) {
  await Promise.all(FONTES.map(async ([fam, arq, peso, estilo]) => { const f = new FontFace(fam, `url(fontes/${arq})`, { weight: String(peso), style: estilo || 'normal' }); await f.load(); document.fonts.add(f); }));
  const I = {};
  await Promise.all(Object.entries(IMAGENS).map(async ([k, url]) => { const im = new Image(); im.src = url; try { await im.decode(); I[k] = im; } catch { console.warn('sem imagem', k); I[k] = null; } }));
  const PAL = await (await fetch('narracao/palavras_pt.json')).json();
  const frase = (n, de = 0, ate = 999) => PAL.filter(p => p.f === n).slice(de, ate);
  const TOMADAS = tomadas(I, frase);
  TOMADAS.forEach(tm => tm.camf = camera(tm.cam || [[0, 0, 0, 1, 0]]));

  /* efeitos globais (instantes dos efeitos sonoros correspondentes) */
  const GLITCH = [[0.00, 0.40, 1.0], [2.38, 2.60, 0.8], [3.86, 4.10, 0.9], [11.85, 12.05, 0.5], [18.62, 18.85, 1.0], [31.40, 31.60, 0.8], [36.55, 36.75, 0.8], [51.30, 51.50, 0.8]];
  const TREMOR = [[8.77, 9.35, 26], [37.90, 38.70, 40]];
  const quanto = (lista, t) => { for (const [a, b, f] of lista) if (t >= a && t < b) return f * (1 - (t - a) / (b - a)); return 0; };

  return function desenhar(t) {
    ctx.save(); ctx.fillStyle = COR.preto; ctx.fillRect(0, 0, W, H);
    const tm = TOMADAS.find(x => t >= x.a && t < x.b) || TOMADAS[TOMADAS.length - 1]; const u = t - tm.a;
    const cam = tm.camf(u); const tr = quanto(TREMOR, t);
    if (tr) { cam.x += (B.ruido(t * 61) - 0.5) * tr; cam.y += (B.ruido(t * 67 + 5) - 0.5) * tr; cam.r += (B.ruido(t * 53 + 9) - 0.5) * tr * 0.0012; }
    tm.desenhar(ctx, t, u, cam);
    ctx.restore();
    B.vinheta(ctx, tm.vinheta ?? 0.5);
    const g = quanto(GLITCH, t); if (g > 0.02) B.glitch(ctx, g, Math.floor(t * 30) + 7);
    if (t >= 18.62 && t < 18.80) B.inverte(ctx);
    // flash branco da tomada T03 -> T04
    if (t >= 4.90 && t < 5.25) B.flash(ctx, B.entra(prog(t, 4.90, 5.22))); else if (t >= 5.25 && t < 5.50) B.flash(ctx, 1 - sai(prog(t, 5.25, 5.50)));
    B.grao(ctx, t, 0.08);
  };
}

function tomadas(I, frase) {
  return [
  /* T01 — 0 a 2,38: preto, Jensen surge em pixels, mira trava no rosto, título */
  { id: 'T01', a: 0, b: 2.38, cam: [[0, 0, 40, 1.0], [2.38, 0, -10, 1.07]], desenhar(ctx, t, u, cam) {
    camada(ctx, cam, 0.4, () => { ctx.fillStyle = '#111'; for (let i = 0; i < 14; i++) ctx.fillRect(0, 120 + i * 130, W, 1); });
    camada(ctx, cam, 1, () => {
      const im = I.jensen_abertura; const alt = 980; const larg = im ? alt * im.width / im.height : 800; const cx = W / 2, cy = 1450 - alt / 2;
      if (im) imgPixelada(ctx, im, cx, cy, larg, prog(t, 0.0, 0.45));
      const r = ROSTO.jensen_abertura; if (im) mira(ctx, cx - larg / 2 + r[0] * larg, cy - alt / 2 + r[1] * alt, r[2] * larg, r[3] * alt, t, 1.15, { rotulo: 'ALVO IDENTIFICADO' });
    });
    camada(ctx, cam, 1.25, () => {
      falado(ctx, frase(1, 0, 3), t, W / 2, 300, { tam: 92, caixa: 'alta', espaco: -3 });
      const ut = prog(t, 0.80, 1.05); if (ut > 0) {
        const k = volta(ut); const y = 1640;
        const T = 124; const l1 = B.medir(ctx, 'Jensen', F.titulo, T, 900, -5), l2 = B.medir(ctx, 'Huang', F.titulo, T, 900, -5); const q = 54, gap = 22;
        const x0 = W / 2 - (l1 + l2 + q + gap * 2) / 2;
        ctx.save(); ctx.globalAlpha = clamp(ut * 2); ctx.translate(0, (1 - k) * 60);
        texto(ctx, 'Jensen', x0, y, { tam: T, espaco: -5, alin: 'left' }); ctx.fillStyle = COR.verde; ctx.fillRect(x0 + l1 + gap, y - q - 14, q, q);
        texto(ctx, 'Huang', x0 + l1 + q + gap * 2, y, { tam: T, espaco: -5, alin: 'left' });
        texto(ctx, 'PRESIDENTE E CEO DA NVIDIA', W / 2, y + 78, { fam: F.mono, tam: 34, peso: 500, espaco: 6, cor: '#CFCFCF', alpha: clamp((t - 1.1) * 4) });
        ctx.restore();
      }
    });
  } },
  /* T02 — 2,38 a 3,88: brinde Jensen + Alice em P&B na metade de cima; "sedução" enorme */
  { id: 'T02', a: 2.38, b: 3.88, cam: [[0, -30, 0, 1.04], [1.5, 30, 0, 1.12]], desenhar(ctx, t, u, cam) {
    camada(ctx, cam, 1, () => { cobrir(ctx, I.brinde, -60, -40, W + 120, 1260, { foco: [0.5, 0.36], filtro: 'grayscale(1) contrast(1.25) brightness(0.95)' });
      const gr = ctx.createLinearGradient(0, 900, 0, 1220); gr.addColorStop(0, 'rgba(11,11,11,0)'); gr.addColorStop(1, COR.preto); ctx.fillStyle = gr; ctx.fillRect(-100, 900, W + 200, 330); ctx.fillStyle = COR.preto; ctx.fillRect(-100, 1218, W + 200, 900); });
    camada(ctx, cam, 1.3, () => {
      const k = volta(prog(t, 2.38, 2.56));
      texto(ctx, 'golpe de', W / 2, 1150, { fam: F.mono, tam: 46, peso: 500, espaco: 8, cor: '#D8D8D8', alpha: clamp(u * 6) });
      texto(ctx, 'sedução', W / 2, 1400, { fam: F.serifa, estilo: 'italic', peso: 400, tam: 290, espaco: -6, escala: lerp(1.25, 1, k), alpha: clamp(u * 8), sombra: 30 });
      texto(ctx, 'COMUM', W / 2, 1530, { fam: F.titulo, tam: 64, peso: 900, espaco: 18, cor: COR.verde, alpha: clamp((t - 2.5) * 6) });
    });
  } },
  /* T03 — 3,88 a 5,25: preto, "mas é muito mais profundo que isso." e flash */
  { id: 'T03', a: 3.88, b: 5.25, cam: [[0, 0, 0, 1.0], [1.37, 0, 0, 1.1]], desenhar(ctx, t, u, cam) {
    camada(ctx, cam, 1, () => {
      falado(ctx, frase(2), t, W / 2, H / 2, { tam: 120, linhas: [3, 2, 2], espaco: -4, adianta: 0.3,
        estilos: { 4: { fam: F.serifa, estilo: 'italic', peso: 400, tam: 190, cor: COR.verde } } });
    });
  } },
  /* T04 — 5,25 a 6,85: foto do evento (Jensen e Alice), aproximação lenta */
  { id: 'T04', a: 5.25, b: 6.85, cam: [[0, 0, 0, 1.0], [1.6, 40, -60, 1.14]], desenhar(ctx, t, u, cam) {
    camada(ctx, cam, 1, () => cobrir(ctx, I.evento, -40, -40, W + 80, H + 80, { foco: [0.47, 0.35], filtro: 'saturate(0.45) contrast(1.15) brightness(0.85)' }));
    camada(ctx, cam, 0, () => { const gr = ctx.createLinearGradient(0, 1250, 0, H); gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(1, 'rgba(0,0,0,0.85)'); ctx.fillStyle = gr; ctx.fillRect(0, 1250, W, H - 1250);
      falado(ctx, frase(3), t, W / 2, 1560, { tam: 118, linhas: [3, 2], espaco: -4, sombra: 24, estilos: { 4: { cor: COR.verde } } }); });
  } },
  /* T05 — 6,85 a 8,77: Jensen no Senado, etiquetas espalhadas */
  { id: 'T05', a: 6.85, b: 8.77, cam: [[0, 0, 30, 1.06], [1.92, 0, -30, 1.16]], desenhar(ctx, t, u, cam) {
    camada(ctx, cam, 1, () => cobrir(ctx, I.senado_pe, -40, -40, W + 80, H + 80, { foco: [0.43, 0.4], filtro: 'grayscale(1) contrast(1.2) brightness(0.8) blur(1px)' }));
    camada(ctx, cam, 1.2, () => { const p = frase(4);
      etiqueta(ctx, 'ele', 260, 520, t, p[0].a - 0.04, { tam: 90, giro: -0.05 });
      etiqueta(ctx, 'jogava', 700, 700, t, p[1].a - 0.04, { tam: 110, giro: 0.04 });
      etiqueta(ctx, 'um jogo', 360, 1320, t, p[2].a - 0.04, { tam: 110, giro: 0.03 });
      etiqueta(ctx, 'MAIOR.', 560, 1530, t, p[4].a - 0.04, { tam: 170, giro: -0.04, fundo: COR.verde, cor: '#000' });
    });
  } },
  /* T06 — 8,77 a 10,08: gótica vermelha, Jensen em meio-tom com a mão erguida, ficha */
  { id: 'T06', a: 8.77, b: 10.08, cam: [[0, 0, 0, 1.08, 0.01], [1.31, 0, 20, 1.0, -0.005]], desenhar(ctx, t, u, cam) {
    camada(ctx, cam, 0.6, () => texto(ctx, 'Jensen Huang', W / 2, 250, { fam: F.gotica, tam: 150, peso: 400, cor: COR.vermelho, sombra: 40, sombraCor: 'rgba(226,59,46,0.5)' }));
    camada(ctx, cam, 1, () => img(ctx, I.juramento_mt, W / 2, 1060, 800, { escala: lerp(1.12, 1, sai(u / 0.4)) }));
    camada(ctx, cam, 1.15, () => {
      const L = ['Jen-Hsun "Jensen" Huang', 'Nascimento: 17 fev. 1963, Tainan (Taiwan)', 'Cofundador da NVIDIA (1993)', 'Presidente e CEO'];
      ctx.fillStyle = 'rgba(0,0,0,0.75)'; ctx.fillRect(90, 1480, W - 180, 300); ctx.strokeStyle = '#3a3a3a'; ctx.lineWidth = 2; ctx.strokeRect(90, 1480, W - 180, 300);
      L.forEach((s, i) => { const vis = Math.floor(clamp((u - 0.15 - i * 0.18) / 0.4) * s.length);
        texto(ctx, s.slice(0, vis), 125, 1545 + i * 62, { fam: F.mono, tam: i ? 31 : 38, peso: 500, alin: 'left', cor: i ? '#BDBDBD' : '#fff' }); });
    });
  } },
  /* T07 — 10,08 a 11,00: logo verde com brilho */
  { id: 'T07', a: 10.08, b: 11.00, cam: [[0, 0, 0, 0.92], [0.92, 0, 0, 1.06]], desenhar(ctx, t, u, cam) {
    camada(ctx, cam, 1, () => { const g = ctx.createRadialGradient(W / 2, H / 2, 10, W / 2, H / 2, 700); g.addColorStop(0, 'rgba(118,185,0,0.28)'); g.addColorStop(1, 'rgba(118,185,0,0)'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
      if (I.logo_nvidia) { img(ctx, I.logo_nvidia, W / 2, H / 2, 820, { filtro: 'drop-shadow(0 0 40px rgba(118,185,0,0.9))' }); }
      else texto(ctx, 'NVIDIA', W / 2, H / 2 + 60, { tam: 200, cor: COR.verde, espaco: 8, sombra: 60, sombraCor: 'rgba(118,185,0,0.9)' }); });
  } },
  /* T08 — 11,00 a 12,50: "Todo mundo focou no caso" em etiquetas, caixa de glitch */
  { id: 'T08', a: 11.0, b: 12.5, cam: [[0, 0, 0, 1.0], [1.5, 0, 0, 1.08]], desenhar(ctx, t, u, cam) {
    camada(ctx, cam, 0.7, () => { ctx.strokeStyle = COR.verde; ctx.lineWidth = 6; const j = (B.ruido(Math.floor(t * 12)) - 0.5) * 18; ctx.strokeRect(120 + j, 640, W - 240, 640);
      ctx.fillStyle = 'rgba(118,185,0,0.10)'; ctx.fillRect(120 + j, 640, W - 240, 640); });
    camada(ctx, cam, 1, () => { const p = frase(5);
      etiqueta(ctx, 'Todo mundo', W / 2, 800, t, p[0].a - 0.04, { tam: 120 });
      etiqueta(ctx, 'focou', W / 2, 960, t, p[2].a - 0.04, { tam: 120, giro: -0.03 });
      etiqueta(ctx, 'no caso', W / 2, 1120, t, p[4].a - 0.04, { tam: 120, giro: 0.03, fundo: COR.vermelho, cor: '#fff' });
    });
  } },
  /* T09 — 12,50 a 14,87: mural de provas; câmera desce */
  { id: 'T09', a: 12.5, b: 14.87, cam: [[0, 0, -140, 1.06], [2.37, 0, 150, 1.0]], desenhar(ctx, t, u, cam) {
    camada(ctx, cam, 0.5, () => { ctx.fillStyle = '#1b1a18'; ctx.fillRect(-200, -300, W + 400, H + 600); ctx.strokeStyle = 'rgba(255,255,255,0.05)'; ctx.lineWidth = 2;
      for (let x = -200; x < W + 200; x += 60) { ctx.beginPath(); ctx.moveTo(x, -300); ctx.lineTo(x, H + 300); ctx.stroke(); } });
    const cai = (t0) => { const k = volta(prog(t, t0, t0 + 0.22)); return { e: lerp(1.35, 1, k), a: clamp((t - t0) * 7) }; };
    camada(ctx, cam, 1, () => {
      let k = cai(12.55); ctx.save(); ctx.globalAlpha = k.a; ctx.translate(540, 470); ctx.rotate(-0.05); ctx.scale(k.e, k.e);
      ctx.fillStyle = '#f4f1ea'; ctx.shadowColor = 'rgba(0,0,0,0.6)'; ctx.shadowBlur = 30; ctx.fillRect(-430, -330, 860, 680); ctx.shadowBlur = 0;
      cobrir(ctx, I.jantar, -400, -300, 800, 560, { foco: [0.55, 0.4], filtro: 'grayscale(0.7) contrast(1.1)' }); ctx.restore();
      k = cai(12.70); ctx.save(); ctx.globalAlpha = k.a; ctx.translate(300, 1120); ctx.scale(k.e, k.e); bandeiraChina(ctx, 0, 0, 420, 0.07); ctx.restore();
      k = cai(12.56); ctx.save(); ctx.globalAlpha = k.a; ctx.translate(760, 1180); ctx.scale(k.e, k.e); img(ctx, I.alice_verm, 0, 0, 560, { sombra: 18 }); ctx.restore();
    });
    camada(ctx, cam, 1.2, () => { const p = frase(5);
      etiqueta(ctx, 'ALICE HUANG', 540, 1560, t, p[7].a - 0.04, { tam: 96, fundo: COR.vermelho, cor: '#fff', giro: -0.02 });
      etiqueta(ctx, 'acusações de espionagem', 540, 1720, t, p[11].a - 0.04, { tam: 64, fam: F.mono, peso: 500, espaco: 0 });
    });
  } },
  /* T10 — 14,87 a 17,29: manchete recriada e card com mira */
  { id: 'T10', a: 14.87, b: 17.29, cam: [[0, 0, 0, 1.0], [1.0, 0, 40, 1.05], [2.42, 0, 90, 1.12]], desenhar(ctx, t, u, cam) {
    camada(ctx, cam, 1, () => {
      ctx.save(); ctx.translate(W / 2, 760); ctx.rotate(-0.025); const k = volta(prog(t, 14.87, 15.1)); ctx.translate((1 - k) * 700, 0);
      ctx.fillStyle = COR.creme; ctx.shadowColor = 'rgba(0,0,0,0.6)'; ctx.shadowBlur = 40; ctx.fillRect(-470, -420, 940, 840); ctx.shadowBlur = 0;
      ctx.fillStyle = '#111'; ctx.fillRect(-430, -370, 860, 6);
      texto(ctx, 'MUNDO  ·  TECNOLOGIA', -430, -320, { fam: F.mono, tam: 26, peso: 500, alin: 'left', cor: '#555', espaco: 4 });
      const linhas = ['Quem é Alice Huang,', 'a executiva chinesa', 'acusada de espionar', 'o CEO da Nvidia?'];
      const hl = clamp((t - 15.2) / 0.5);
      ctx.fillStyle = 'rgba(242,140,40,0.75)'; ctx.fillRect(-440, -235, 760 * sai(hl), 92);
      linhas.forEach((s, i) => texto(ctx, s, -430, -160 + i * 108, { fam: F.serifa, tam: 96, peso: 400, alin: 'left', cor: '#111', espaco: -1 }));
      texto(ctx, 'Recriação em português de manchete publicada na imprensa', -430, 330, { fam: F.mono, tam: 22, peso: 500, alin: 'left', cor: '#777' });
      ctx.restore();
    });
    camada(ctx, cam, 1.2, () => { const p6 = frase(6), p7 = frase(7);
      etiqueta(ctx, 'Manchete fácil,', W / 2, 1380, t, p6[0].a - 0.04, { tam: 96, giro: -0.02 });
      etiqueta(ctx, 'vilã perfeita.', W / 2, 1560, t, p7[0].a - 0.04, { tam: 110, giro: 0.02, fundo: COR.vermelho, cor: '#fff' });
      if (t > 16.0) mira(ctx, W / 2, 1560, 760, 230, t, 16.0, { rotulo: 'ALVO' });
    });
  } },
  ];
}

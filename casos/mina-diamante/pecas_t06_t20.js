/* Cenários, objetos e gráficos de tela dos takes 6 a 20 do caso mina-diamante (papel Elementos).
   Personagens NÃO moram aqui (são de pecas_personagens.js). Peças já aprovadas dos takes 1 a 5 são reaproveitadas
   (pecas.js e pecas_cenarios.js); aqui só o que é novo e os ambientes montados destes takes.
   Unidades: 1 = 1 m; o ladrão tem cerca de 2,1 de altura com o capacete.
   Toda peça nasce com a base em y = 0 e a frente virada para +z, salvo quando dito.
   Cores: chaves t06_* de PALETA (estilo.js), medidas nos quadros da referência.
   IMPORTANTE: placas, telas e rótulos desenham texto em canvas; chame as funções DEPOIS de carregar a fonte do caso
   (FONTE em estilo.js), senão o texto sai na fonte padrão do navegador.
   Textos de cena em português [CASO.md]. */
import { THREE, T, B, RAMP, addOutline, box, cyl, sph, cone, lathe, torus, grp, plane, ctex, fitText, FONT, rnd, setSeed, speckle } from '../../nucleo/core.js';
import { PALETA as C } from './estilo.js';
import * as A from './pecas.js';
import * as S from './pecas_cenarios.js';

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const at = (scene, o, x, y, z, ry = 0, s = 1) => { o.position.set(x, y, z); o.rotation.y = ry; o.scale.setScalar(s); scene.add(o); return o; };
/* material toon PRÓPRIO (não vem do cache de T): para peças que mudam de cor (envelhecer, luz) sem afetar as outras */
const Tn = (cor, o = {}) => new THREE.MeshToonMaterial({ color: cor, gradientMap: RAMP, ...o });
const tubo = (pts, r, mat, o = {}) => { const c = new THREE.CatmullRomCurve3(pts.map(p => (p.isVector3 ? p : V(...p)))); const m = new THREE.Mesh(new THREE.TubeGeometry(c, o.seg || 16, r, o.radial || 8, false), mat.isMaterial ? mat : T(mat)); m.castShadow = true; if (o.out !== false) addOutline(m); if (o.parent) o.parent.add(m); return m; };
const refazTubo = (m, pts, r, seg = 16, radial = 8) => { const c = new THREE.CatmullRomCurve3(pts.map(p => (p.isVector3 ? p : V(...p)))); const g = new THREE.TubeGeometry(c, seg, r, radial, false); m.geometry.dispose(); m.geometry = g; m.children.forEach(ch => { if (ch.name === 'outline') ch.geometry = g; }); };

/* ============================== PLACA GENÉRICA DO CASO ============================== */
/* Placa de chapa com espessura e linhas de texto (Poppins 800). linhas = [{ t, cor, k }] (k = peso relativo da
   altura da linha) ou string com '\n'. o.bg fundo, o.borda cor da borda, o.bordaW espessura da borda em fração da
   altura (0 = sem borda), o.filete = filete fino por dentro da borda, o.fg cor padrão das letras.
   Face em +z; a placa encosta na parede (ou nos postes) pela face de trás (z = 0). Centro da placa na origem. */
export function placa(linhas, w = 1.6, h = 0.6, o = {}) {
  const g = new THREE.Group(); const e = o.e ?? 0.05; const bg = o.bg || '#ffffff', fg = o.fg || '#ffffff';
  const L = (typeof linhas === 'string' ? linhas.split('\n').map(t => ({ t })) : linhas);
  box(w, h, e, o.costas || bg, { parent: g, pos: [0, 0, e / 2], r: o.r ?? 0.008 });
  const W = 2048, H = Math.max(64, Math.round(2048 * h / w));
  const tex = ctex(W, H, (x) => {
    x.fillStyle = bg; x.fillRect(0, 0, W, H);
    const bw = (o.bordaW ?? 0) * H; if (bw > 0) { x.strokeStyle = o.borda || fg; x.lineWidth = bw; x.strokeRect(bw / 2, bw / 2, W - bw, H - bw); }
    if (o.filete) { const f = H * 0.07; x.strokeStyle = o.filete; x.lineWidth = f * 0.5; x.strokeRect(f, f, W - 2 * f, H - 2 * f); }
    const pad = bw + H * (o.pad ?? 0.1); const tot = L.reduce((s, l) => s + (l.k ?? 1), 0); let y = pad; const hu = (H - 2 * pad) / tot;
    x.textAlign = 'center'; x.textBaseline = 'middle';
    let fsMin = Infinity; for (const l of L) { const fs = fitText(x, l.t, W - 2 * bw - W * (o.margem ?? 0.08), hu * (l.k ?? 1) * (o.fs ?? 0.86)); fsMin = Math.min(fsMin, fs / (l.k ?? 1)); }
    for (const l of L) { const fs = o.mesmoTamanho === false ? fitText(x, l.t, W - 2 * bw - W * 0.08, hu * (l.k ?? 1) * (o.fs ?? 0.86)) : fsMin * (l.k ?? 1); x.font = `800 ${fs}px ${FONT}`; x.fillStyle = l.cor || fg; x.fillText(l.t, W / 2, y + hu * (l.k ?? 1) / 2 + fs * 0.05); y += hu * (l.k ?? 1); }
  });
  plane(w * 0.998, h * 0.995, T('#ffffff', { map: tex }), { parent: g, pos: [0, 0, e + 0.002], recv: false });
  g.userData.largura = w; g.userData.altura = h; return g;
}

/* ============================== TAKES 6, 7, 9 e 10: posto de segurança (saída) ============================== */

/* Porta da mina (take 6): vão de porta escuro, quase preto, recortado na parede, com moldura fina cinza-escura.
   w × h (altura ~1,5 vez a do ladrão). Face em +z, encostada na parede em z = 0. */
export function portaMina(w = 1.85, h = 3.1) {
  const g = new THREE.Group(); const f = 0.07;
  box(w + 2 * f, h + f, 0.05, C.t06_portaMinaMoldura, { parent: g, pos: [0, (h + f) / 2, 0.025], r: 0.006 });
  box(w, h, 0.04, B(C.t06_portaMina), { parent: g, pos: [0, h / 2, 0.06], r: 0, out: false });
  g.userData.largura = w; g.userData.altura = h; return g;
}
/* Placa "MINA" (take 6): placa pequena marrom-avermelhada, borda clara, letras brancas; vai acima da porta da mina. */
export function placaMina(texto = 'MINA', w = 0.95, h = 0.27) {
  return placa([{ t: texto, cor: C.t06_placaMinaLetra }], w, h, { bg: C.t06_placaMina, borda: C.t06_placaMinaLetra, bordaW: 0.1, pad: 0.1, e: 0.04 });
}
/* Parede lisa de uma cor só (take 6: parede cinza-azulada da porta da mina). Face em z = 0, espessura para -z. */
export function paredeLisa(w = 14, h = 4.8, cor = C.t06_paredeMina) { const g = new THREE.Group(); box(w, h, 0.12, cor, { parent: g, pos: [0, h / 2, -0.06], r: 0, cast: false }); return g; }

/* Luminária de teto (take 7): placa retangular branca comprida, chapada (acesa), com moldura cinza fina.
   Pendura para baixo a partir de y = 0 (prenda no teto). Comprimento ao longo de x. */
export function luminariaTeto(w = 1.7, d = 0.34) {
  const g = new THREE.Group();
  box(w + 0.06, 0.05, d + 0.06, C.t06_luminariaMoldura, { parent: g, pos: [0, -0.025, 0], r: 0.008 });
  box(w, 0.02, d, B(C.t06_luminaria), { parent: g, pos: [0, -0.06, 0], r: 0, out: false });
  return g;
}
/* Placa "DIAMANTES ALÉM DESTE PONTO" (take 7): placa branca com borda vermelha, primeira linha vermelha, outras pretas. */
export function placaDiamantes(w = 1.05, h = 0.82) {
  return placa([{ t: 'DIAMANTES', cor: C.t06_detectado, k: 1.15 }, { t: 'ALÉM DESTE', cor: '#1a1a1e' }, { t: 'PONTO', cor: '#1a1a1e' }], w, h, { bg: C.placaBranca, borda: '#d42a2a', bordaW: 0.045, pad: 0.06, e: 0.03, mesmoTamanho: false, fs: 0.8 });
}

/* Balcão do guarda (takes 7 e 10): balcão cinza em L visto de frente: coluna mais alta à esquerda (-x) com tubo
   vertical vermelho e cinza na frente, e tampo comprido à direita na altura da cintura, com tampo escuro saliente.
   Frente em +z (o guarda fica atrás, em -z). Origem no chão, no canto de trás da coluna.
   userData.topo = altura do tampo; userData.pontoMonitor = onde o monitor fica (local, no tampo);
   userData.pontoMao = onde a mão do guarda apoia (local, no tampo, perto da coluna);
   userData.guarda = onde o guarda fica em pé (local, atrás da coluna). */
export function balcaoGuarda(o = {}) {
  const g = new THREE.Group(); const hc = o.hColuna ?? 1.32, h = o.h ?? 1.0, lc = 0.72, d = 0.72, len = o.len ?? 2.3;
  box(lc, hc, d, C.t06_balcao, { parent: g, pos: [lc / 2, hc / 2, 0], r: 0.02 });
  box(lc + 0.06, 0.05, d + 0.06, C.t06_balcaoTampo, { parent: g, pos: [lc / 2, hc + 0.025, 0], r: 0.01 });
  /* tubo vertical na frente da coluna (vermelho em cima, cinza embaixo) */
  cyl(0.035, 0.035, hc * 0.72, '#c7ccd3', { parent: g, pos: [0.14, hc * 0.42, d / 2 + 0.05], seg: 14 });
  cyl(0.037, 0.037, 0.12, C.t06_balcaoTubo, { parent: g, pos: [0.14, hc * 0.8, d / 2 + 0.05], seg: 14 });
  box(len, h - 0.05, d * 0.92, C.t06_balcao, { parent: g, pos: [lc + len / 2, (h - 0.05) / 2, -0.02], r: 0.02 });
  box(len + 0.08, 0.06, d + 0.08, C.t06_balcaoTampo, { parent: g, pos: [lc + len / 2 + 0.02, h - 0.03, 0], r: 0.01 });
  g.userData.topo = h; g.userData.pontoMonitor = V(lc + len * 0.55, h, -0.1); g.userData.pontoMao = V(lc + 0.25, h, 0.1);
  g.userData.guarda = V(lc * 0.5, 0, -0.75); return g;
}

/* Monitor do raio-X (takes 7 e 10): tela preta em haste com base, tela desenhada por desenharTelaRaioX (modo monitor:
   "RAIO-X  PORTÃO 2" no canto, grade azul e o esqueleto). Frente em +z, base em y = 0.
   Interface: userData.tela(estado) redesenha a tela (mesmo estado de desenharTelaRaioX, com monitor: true).
   userData.centroTela = centro da tela (local). */
export function monitorRaioX(w = 0.78, h = 0.52, haste = 0.42) {
  const g = new THREE.Group();
  box(0.36, 0.03, 0.24, C.t06_monitor, { parent: g, pos: [0, 0.015, 0], r: 0.008 });
  box(0.06, haste, 0.05, C.t06_monitor, { parent: g, pos: [0, haste / 2, -0.02], r: 0.006 });
  const cy = haste + h / 2 - 0.04;
  box(w + 0.06, h + 0.06, 0.05, C.t06_monitor, { parent: g, pos: [0, cy, 0], r: 0.01 });
  const cv = document.createElement('canvas'); cv.width = 768; cv.height = Math.round(768 * h / w); const ctx = cv.getContext('2d');
  const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
  plane(w, h, new THREE.MeshBasicMaterial({ map: tex }), { parent: g, pos: [0, cy, 0.027], recv: false });
  g.userData.tela = (e = {}) => { desenharTelaRaioX(ctx, cv.width, cv.height, { monitor: true, ...e }); tex.needsUpdate = true; };
  g.userData.tela({ pessoas: [] }); g.userData.centroTela = V(0, cy, 0.03); return g;
}

/* Pórtico de raio-X (takes 7, 9 e 10): pórtico branco alto e grosso, painel de vidro azulado na face de dentro das
   colunas, faixa listrada preta e amarela na frente da viga, placa preta "RAIO-X" inclinada em cima e luz redonda no
   topo. A passagem é ao longo de z. Origem no chão, no centro da passagem.
   userData.vao = { largura, altura } da passagem; userData.luz(cor) troca a cor da luz do topo;
   userData.coluna = [esq, dir] (grupos das colunas, para colisão da câmera). */
export function porticoRaioX(o = {}) {
  const g = new THREE.Group(); const vl = o.vao ?? 1.15, va = o.altura ?? 2.35, c = 0.38, d = o.prof ?? 0.72, vg = 0.36;
  const W = vl + 2 * c, H = va + vg; const col = [];
  for (const s of [-1, 1]) { const k = grp(g, [s * (vl / 2 + c / 2), 0, 0]); col.push(k); box(c, va, d, C.t06_portico, { parent: k, pos: [0, va / 2, 0], r: 0.025 });
    box(0.02, va - 0.1, d - 0.12, Tn(C.t06_porticoVidro), { parent: k, pos: [-s * (c / 2 + 0.006), va / 2, 0], r: 0, out: false }); }
  box(W, vg, d, C.t06_portico, { parent: g, pos: [0, va + vg / 2, 0], r: 0.025 });
  /* faixa listrada na frente da viga, logo acima da passagem */
  const lst = ctex(1024, 128, (x, w, h) => { x.fillStyle = C.t06_listraAmarela; x.fillRect(0, 0, w, h); x.fillStyle = C.t06_listraPreta; for (let i = -4; i < 24; i++) { x.beginPath(); x.moveTo(i * 64, h); x.lineTo(i * 64 + 32, h); x.lineTo(i * 64 + 32 + h * 0.6, 0); x.lineTo(i * 64 + h * 0.6, 0); x.fill(); } });
  for (const sz of [1, -1]) plane(W - 0.02, vg * 0.55, T('#ffffff', { map: lst }), { parent: g, pos: [0, va + vg * 0.4, sz * (d / 2 + 0.003)], rot: [0, sz > 0 ? 0 : Math.PI, 0], recv: false });
  /* placa "RAIO-X" preta inclinada, apoiada no topo, virada para +z */
  const pl = placa([{ t: o.texto || 'RAIO-X', cor: '#ffffff' }], 0.9, 0.26, { bg: '#1b1d22', borda: '#e9e9e9', bordaW: 0.08, e: 0.03 });
  pl.position.set(0, H + 0.16, d * 0.1); pl.rotation.x = -0.32; g.add(pl);
  box(0.06, 0.18, 0.06, '#2a2d33', { parent: g, pos: [0, H + 0.06, d * 0.0], r: 0.01 });
  /* luz redonda no topo */
  const luzMat = new THREE.MeshBasicMaterial({ color: o.luz || C.t06_luzVerde }); const luz = sph(0.07, luzMat, { parent: g, pos: [0, H + 0.36, -0.1], out: true, seg: 16, seg2: 10 });
  g.userData.vao = { largura: vl, altura: va }; g.userData.luz = (cor) => luzMat.color.set(cor); g.userData.coluna = col;
  g.userData.largura = W; g.userData.altura = H; g.userData.prof = d; return g;
}

/* Poeira (takes 7, 14 e 20): nuvenzinhas bege arredondadas no chão, que crescem e somem.
   Interface: userData.t(tempo) — tempo em s desde o impacto (< 0 esconde): cada bolha cresce de 30% a 100% e
   some em o.dura (0,45 s), se afastando do centro. Raio do grupo ~ o.raio. Base em y = 0. */
export function poeira(o = {}) {
  const g = new THREE.Group(); const n = o.n ?? 7, R = o.raio ?? 0.6, dura = o.dura ?? 0.45; setSeed(o.semente ?? 5);
  const mat = new THREE.MeshToonMaterial({ color: o.cor || C.t06_poeira, gradientMap: RAMP, transparent: true, opacity: 0.85, depthWrite: false });
  const b = []; for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2 + rnd() * 0.5, r = 0.25 + rnd() * 0.25; const m = new THREE.Mesh(new THREE.SphereGeometry(1, 16, 10), mat); m.castShadow = false; g.add(m); b.push({ m, a, r, s: R * (0.35 + rnd() * 0.3) }); }
  g.userData.t = (t) => { g.visible = t >= 0 && t < dura; if (!g.visible) return; const u = t / dura; const cres = 0.3 + 0.7 * Math.min(1, u * 2.2);
    for (const k of b) { const d = R * (k.r + u * 0.55); k.m.position.set(Math.cos(k.a) * d, k.s * cres * 0.6, Math.sin(k.a) * d); k.m.scale.setScalar(k.s * cres); }
    mat.opacity = 0.85 * (1 - Math.max(0, (u - 0.5) / 0.5)); };
  g.userData.t(o.tempo ?? 0.18); return g;
}

/* Portas de vidro da saída (take 9): duas folhas de vidro fosco translúcido na altura do quadril, borda de cima
   vermelha e laterais cinza, que deslizam das laterais (de dentro de duas caixas cinza) e se encontram no meio.
   Vão total w ao longo de x, centrado; folhas em z = 0. Base em y = 0.
   Interface: userData.fechar(u) — u = 0 abertas (folhas dentro das caixas), u = 1 fechadas (encontram-se no meio). */
export function portasVidro(w = 2.3, h = 1.12, o = {}) {
  const g = new THREE.Group(); const lw = w / 2, e = 0.04;
  const vidro = new THREE.MeshToonMaterial({ color: C.t06_vidroPorta, gradientMap: RAMP, transparent: true, opacity: o.opacidade ?? 0.42, depthWrite: false, side: THREE.DoubleSide });
  const folhas = [-1, 1].map(s => { const f = grp(g); const m = new THREE.Mesh(new THREE.BoxGeometry(lw - 0.04, h - 0.08, e), vidro); m.position.y = (h - 0.08) / 2 + 0.02; m.renderOrder = 5; f.add(m); /* sem contorno: o casco invertido taparia o vidro */
    box(lw, 0.07, e + 0.02, C.t06_bordaPorta, { parent: f, pos: [0, h - 0.035, 0], r: 0.008 });
    box(0.045, h - 0.07, e + 0.02, '#9aa0a8', { parent: f, pos: [s * (lw / 2 - 0.022), (h - 0.07) / 2, 0], r: 0.006 }); return f; });
  for (const s of [-1, 1]) box(0.32, h + 0.12, 0.18, '#7e848c', { parent: g, pos: [s * (w / 2 + 0.16), (h + 0.12) / 2, 0], r: 0.015 });
  g.userData.fechar = (u) => { u = Math.min(1, Math.max(0, u)); folhas.forEach((f, i) => { const s = i ? 1 : -1; f.position.x = s * (lw / 2 + (1 - u) * (lw + 0.05)); f.visible = u > 0.002; }); };
  g.userData.fechar(o.fechada ?? 1); g.userData.folhas = folhas; return g;
}

/* ============================== GRÁFICOS DE TELA (2D, por cima do quadro ou na textura) ============================== */

/* Esqueleto de raio-X em perfil, andando para a esquerda (take 8; também no monitor do take 7).
   ctx 2D; (x, yPe) = ponto no chão entre os pés, em px; alt = altura do corpo (pés ao topo do crânio) em px;
   fase = ciclo do passo (0..1, um passo de cada pé); o.capacete = arco do capacete acima do crânio;
   o.diamante = losango branco na barriga; o.cor = cor do osso.
   Devolve a posição do diamante { x, y, r } (px), para a marcação de detecção. */
export function desenharEsqueleto(ctx, x, yPe, alt, fase = 0, o = {}) {
  const k = alt / 100, cor = o.cor || C.t06_osso; const P = (dx, dy) => [x + dx * k, yPe - dy * k];
  const sw = Math.sin(fase * Math.PI * 2), cw = Math.cos(fase * Math.PI * 2);
  const quadril = P(0, 50 + 1.5 * Math.abs(cw)), ombro = P(-1.5, 78), cabeca = P(-2, 90);
  /* corpo translúcido em volta */
  ctx.save(); ctx.fillStyle = 'rgba(120,200,255,0.16)'; ctx.beginPath(); const [bx, by] = P(-1.5, 47); ctx.ellipse(bx, by - 18 * k, 11 * k, 34 * k, 0, 0, 7); ctx.fill(); ctx.restore();
  ctx.save(); ctx.strokeStyle = cor; ctx.fillStyle = cor; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.shadowColor = C.t06_ossoBrilho; ctx.shadowBlur = 6 * k;
  const linha = (pts, lw) => { ctx.lineWidth = lw * k; ctx.beginPath(); ctx.moveTo(...pts[0]); for (const p of pts.slice(1)) ctx.lineTo(...p); ctx.stroke(); };
  /* pernas: coxa e canela com joelho dobrado; o pé de trás sobe no balanço */
  const perna = (s) => { const a = 0.42 * s * sw, dobra = 0.15 + 0.35 * Math.max(0, -s * cw); const jx = quadril[0] + Math.sin(-a) * 25 * k, jy = quadril[1] + Math.cos(a) * 25 * k;
    const b = -a + dobra; const tx = jx + Math.sin(b) * 24 * k, ty = jy + Math.cos(b) * 24 * k; linha([quadril, [jx, jy], [tx, ty], [tx - 6 * k, ty + 1 * k]], 2.6); };
  const braco = (s) => { const a = 0.35 * s * sw; const cx = ombro[0] + Math.sin(a) * 15 * k, cy = ombro[1] + Math.cos(a) * 15 * k; const b = a - 0.35; linha([ombro, [cx, cy], [cx + Math.sin(b) * 14 * k, cy + Math.cos(b) * 14 * k]], 2.3); };
  braco(-1); perna(-1);
  linha([quadril, P(-1, 62), ombro, P(-2, 83)], 2.6); /* coluna */
  for (let i = 0; i < 5; i++) { const [rx, ry] = P(-2, 75 - i * 4); linha([[rx, ry], [rx - 5 * k, ry + 1.2 * k]], 1.6); } /* costelas curtas para a frente */
  const [qx, qy] = quadril; linha([[qx - 5 * k, qy], [qx + 4 * k, qy]], 2.4); /* bacia */
  perna(1); braco(1);
  ctx.lineWidth = 2.4 * k; ctx.beginPath(); ctx.arc(cabeca[0], cabeca[1], 6 * k, 0, 7); ctx.stroke();
  ctx.shadowBlur = 0; ctx.fillStyle = '#0b2238'; for (const dx of [-2.3, 2.3]) { ctx.beginPath(); ctx.arc(cabeca[0] + dx * k, cabeca[1] - 0.3 * k, 1.5 * k, 0, 7); ctx.fill(); }
  ctx.shadowBlur = 6 * k;
  if (o.capacete) { ctx.lineWidth = 2.2 * k; ctx.beginPath(); ctx.arc(cabeca[0], cabeca[1] - 1 * k, 9.5 * k, Math.PI * 1.08, Math.PI * 1.92); ctx.stroke(); ctx.beginPath(); ctx.moveTo(cabeca[0] - 10.5 * k, cabeca[1] - 1.5 * k); ctx.lineTo(cabeca[0] + 10.5 * k, cabeca[1] - 1.5 * k); ctx.stroke(); }
  let dia = null;
  if (o.diamante) { const [dx, dy] = P(-3, 58); const r = 2.6 * k; ctx.shadowColor = '#ffffff'; ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.moveTo(dx, dy - r * 1.2); ctx.lineTo(dx + r, dy); ctx.lineTo(dx, dy + r * 1.2); ctx.lineTo(dx - r, dy); ctx.closePath(); ctx.fill(); dia = { x: dx, y: dy, r }; }
  ctx.restore(); return dia;
}

/* Tela do raio-X (take 8 em tela cheia; take 7 dentro do monitor, com monitor: true).
   e = { pessoas: [{ x, fase, capacete, diamante }],   x = centro em fração da largura (no enquadramento sem zoom)
         zoom: { s, cx, cy },                         s = aproximação; (cx, cy) = ponto fixo da aproximação (frações)
         alarme: 0..1,                                 fundo passa de azul-marinho para vinho
         detectado: 0..1,                              marcação "DIAMANTE DETECTADO" (entra crescendo)
         monitor: bool }                               layout do monitor: só "RAIO-X  PORTÃO 2" no canto, sem cantoneiras
   Medidas (referência, take 8): pés a 80% da altura, corpo com 52% da altura sem zoom; cantoneiras em L nos quatro
   cantos; "RAIO-X" e "PORTÃO 2" a 7,6% do topo, dentro das cantoneiras de cima; cantoneiras e textos fixos (não
   acompanham o zoom). */
export function desenharTelaRaioX(ctx, W, H, e = {}) {
  const al = e.alarme ?? 0; const mix = (a, b, u) => { const A = new THREE.Color(a), Bc = new THREE.Color(b); return '#' + A.lerp(Bc, u).getHexString(); };
  ctx.save(); ctx.fillStyle = mix(C.t06_tela, C.t06_telaAlarme, al); ctx.fillRect(0, 0, W, H);
  const z = e.zoom || { s: 1, cx: 0.5, cy: 0.5 }; const s = z.s ?? 1, zx = (z.cx ?? 0.5) * W, zy = (z.cy ?? 0.5) * H;
  ctx.save(); ctx.translate(zx, zy); ctx.scale(s, s); ctx.translate(-zx, -zy);
  /* grade fina */
  const passo = W / (e.monitor ? 14 : 12); ctx.strokeStyle = e.monitor ? C.t06_telaGrade : 'rgba(60,110,160,0.35)'; ctx.lineWidth = Math.max(1, W / 700);
  for (let gx = -W; gx < 2 * W; gx += passo) { ctx.beginPath(); ctx.moveTo(gx, -H); ctx.lineTo(gx, 2 * H); ctx.stroke(); }
  for (let gy = -H; gy < 2 * H; gy += passo) { ctx.beginPath(); ctx.moveTo(-W, gy); ctx.lineTo(2 * W, gy); ctx.stroke(); }
  if (!e.monitor) { ctx.strokeStyle = 'rgba(140,210,255,0.55)'; ctx.lineWidth = W / 500; for (const fx of [0.085, 0.52, 0.86]) { ctx.beginPath(); ctx.moveTo(fx * W, -H); ctx.lineTo(fx * W, 2 * H); ctx.stroke(); } }
  const alt = H * (e.monitor ? 0.62 : 0.52), yPe = H * (e.monitor ? 0.9 : 0.8);
  const marcas = [];
  for (const p of (e.pessoas || [])) { const d = desenharEsqueleto(ctx, p.x * W, yPe, alt, p.fase ?? 0, p); if (d) marcas.push(d); }
  const det = Math.min(1, e.detectado ?? 0);
  if (det > 0) for (const d of marcas) {
    const k = 0.6 + 0.4 * det; const q = d.r * 6 * k; ctx.strokeStyle = C.t06_detectado; ctx.lineWidth = d.r * 0.45; ctx.strokeRect(d.x - q, d.y - q * 1.05, 2 * q, 2.1 * q);
    ctx.fillStyle = C.t06_detectado; ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic'; const fs = d.r * 2.1 * k; ctx.font = `800 ${fs}px ${FONT}`;
    ctx.fillText('DIAMANTE', d.x, d.y - q * 1.05 - fs * 1.25); ctx.fillText('DETECTADO', d.x, d.y - q * 1.05 - fs * 0.25);
  }
  ctx.restore();
  /* moldura fixa: cantoneiras e textos do topo */
  ctx.fillStyle = C.t06_telaTexto; ctx.strokeStyle = e.monitor ? C.t06_telaTexto : '#e8f4ff'; ctx.textBaseline = 'middle';
  if (e.monitor) { const fs = H * 0.075; ctx.font = `800 ${fs}px ${FONT}`; ctx.textAlign = 'left'; ctx.fillText('RAIO-X   PORTÃO 2', W * 0.05, H * 0.09); }
  else {
    /* medidas da referência (quadro 720 × 1280 do take 8): canto das cantoneiras a 6,25% da largura e 3,5% da altura
       da borda, braços de 10,4% da largura, traço de 0,55%; textos com o centro a 7,6% da altura, letras de 5,8% da
       largura, "RAIO-X" começando a 9,3% e "PORTÃO 2" terminando a 90,6% da largura (sempre dentro das cantoneiras) */
    const mx = W * 0.0625, my = H * 0.035, L = W * 0.104, lw = W * 0.0055; ctx.lineWidth = lw; ctx.lineCap = 'square';
    const cant = (cx, cy, sx, sy) => { ctx.beginPath(); ctx.moveTo(cx, cy + sy * L); ctx.lineTo(cx, cy); ctx.lineTo(cx + sx * L, cy); ctx.stroke(); };
    cant(mx, my, 1, 1); cant(W - mx, my, -1, 1); cant(mx, H - my, 1, -1); cant(W - mx, H - my, -1, -1);
    const xE = W * 0.093, xD = W * 0.906, yT = H * 0.076; let fs = W * 0.058; ctx.font = `800 ${fs}px ${FONT}`;
    /* os dois textos cabem entre as cantoneiras com folga: se não couberem, a fonte diminui */
    const larg = ctx.measureText('RAIO-X').width + ctx.measureText('PORTÃO 2').width, livre = (xD - xE) * 0.86;
    if (larg > livre) { fs *= livre / larg; ctx.font = `800 ${fs}px ${FONT}`; }
    ctx.textAlign = 'left'; ctx.fillText('RAIO-X', xE, yT); ctx.textAlign = 'right'; ctx.fillText('PORTÃO 2', xD, yT);
  }
  ctx.restore();
}

/* Alarme (take 9): o quadro inteiro fica vermelho. a = 0..1 (intensidade). Desenhe por cima do quadro 3D. */
export function desenharAlarme(ctx, W, H, a = 1) { if (a <= 0) return; ctx.save(); ctx.globalCompositeOperation = 'multiply'; ctx.fillStyle = `rgba(255,${Math.round(255 - 85 * a)},${Math.round(255 - 95 * a)},1)`; ctx.fillRect(0, 0, W, H); ctx.globalCompositeOperation = 'source-over'; ctx.fillStyle = `rgba(255,110,95,${0.16 * a})`; ctx.fillRect(0, 0, W, H); ctx.restore(); }

/* Contador de anos (take 20): "ANO N" amarelo com contorno escuro grosso, no topo. Medidas da referência: centro a 50%
   da largura e 13% da altura; altura das letras ~4,5% da altura do quadro. */
export function desenharContadorAnos(ctx, W, H, n = 1, o = {}) {
  const fs = H * (o.altura ?? 0.045) / 0.72, cx = W * (o.x ?? 0.5), cy = H * (o.y ?? 0.13); const txt = `${o.prefixo ?? 'ANO'} ${n}`;
  ctx.save(); ctx.font = `800 ${fs}px ${o.fonte || FONT}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
  ctx.lineWidth = fs * 0.22; ctx.strokeStyle = C.t06_anoBorda; ctx.strokeText(txt, cx, cy); ctx.fillStyle = C.t06_ano; ctx.fillText(txt, cx, cy); ctx.restore();
}
/* Rótulos vermelhos dos takes 6 a 20 (mesma caixa do rótulo REVISTA: S.desenharRotulo). Posição medida na referência
   (fração do quadro). 'mundo' = o rótulo acompanha um ponto da cena (projete o ponto e passe x, y em o). */
export const ROTULOS_T06_T20 = {
  t07: { texto: 'SCANNER DE RAIO-X', x: 0.61, y: 0.175, de: 1.6, nota: 'fixo na tela de 1,7 s ao fim' },
  t13_cerca: { texto: 'SEGUNDA CERCA', x: 0.48, y: 0.42, de: 0.9, ate: 3.05, nota: 'mundo: fica entre as cercas, no ponto onde a segunda cerca começa (a caixa anda com a câmera)' },
  t13_faixa: { texto: 'FAIXA DE AREIA', x: 0.5, y: 0.45, de: 3.85, nota: 'mundo: em cima do veículo de rastelar' },
  t20: { texto: 'CAMINHÕES FICAM', x: 0.5, y: 0.365, de: 0.05, nota: 'fixo na tela' },
};
export const desenharRotulo = S.desenharRotulo;

/* ============================== TAKES 12 a 15: deserto e cercas ============================== */

/* Chão de areia laranja com pintas mais escuras (deserto). w × d, centrado na origem. */
export function chaoAreia(w = 300, d = 300, o = {}) {
  const g = new THREE.Group(); setSeed(o.semente ?? 3);
  const tex = ctex(512, 512, speckle(o.cor || C.t06_areia, [o.pinta || C.t06_areiaPinta], o.pintas ?? 140, 512, 5), { rep: [w / (o.ladrilho ?? 9), d / (o.ladrilho ?? 9)] });
  const m = plane(w, d, T('#ffffff', { map: tex }), { parent: g, rot: [-Math.PI / 2, 0, 0] }); m.receiveShadow = true; return g;
}

/* Estilingue (takes 12 e 14): forquilha de madeira marrom em Y e tira vermelha com bolsa.
   Origem = ponto de pega do cabo (onde fica a mão que segura a forquilha), cabo para -y, forquilha para +y, tira
   para -z quando puxada (o atirador fica em -z). Interface:
   userData.puxar(p) — p = ponto local da bolsa (Vector3) ou null para a tira em repouso; a tira se refaz.
   userData.bolsa = grupo da bolsa (o diamante vira filho dela); userData.pontas = [esq, dir] (pontas da forquilha). */
export function estilingue(o = {}) {
  const g = new THREE.Group(); const k = o.escala ?? 1; const mad = C.t06_madeira;
  tubo([[0, -0.15 * k, 0], [0, 0.0, 0], [0, 0.05 * k, 0]], 0.024 * k, mad, { parent: g, radial: 10 });
  const pontas = [-1, 1].map(s => V(s * 0.085 * k, 0.2 * k, 0));
  for (const [i, s] of [-1, 1].entries()) tubo([[0, 0.04 * k, 0], [s * 0.04 * k, 0.11 * k, 0], pontas[i]], 0.019 * k, mad, { parent: g, radial: 10 });
  sph(0.03 * k, mad, { parent: g, pos: [0, 0.045 * k, 0], seg: 12, seg2: 8 });
  const tiraMat = T(C.t06_tira); const tiras = pontas.map(p => tubo([p, p.clone().add(V(0, -0.01, -0.02)), p.clone().add(V(0, -0.02, -0.04))], 0.009 * k, tiraMat, { parent: g, seg: 8, radial: 6 }));
  const bolsa = grp(g); box(0.07 * k, 0.045 * k, 0.025 * k, '#7a2a20', { parent: bolsa, r: 0.008 * k });
  const repouso = V(0, 0.175 * k, -0.05 * k);
  g.userData.puxar = (p) => { const q = p || repouso; bolsa.position.copy(q);
    tiras.forEach((t, i) => { const a = pontas[i], b = q.clone().add(V((i ? 1 : -1) * 0.03 * k, 0, 0)); refazTubo(t, [a, a.clone().lerp(b, 0.5), b], 0.009 * k, 8, 6); }); };
  g.userData.puxar(null); g.userData.bolsa = bolsa; g.userData.pontas = pontas; g.userData.repouso = repouso; return g;
}

/* Carrinho de mão azul (takes 12 e 14): caçamba azul em caixa, roda preta grande na frente (+z), cabos e pés atrás. */
export function carrinhoDeMao() {
  const g = new THREE.Group(); const az = C.t06_carrinho;
  const cac = grp(g, [0, 0.62, 0.05], [0.12, 0, 0]);
  box(0.66, 0.08, 0.9, az, { parent: cac, pos: [0, -0.18, 0], r: 0.02 });
  for (const s of [-1, 1]) box(0.06, 0.4, 1.02, az, { parent: cac, pos: [s * 0.36, 0, 0], r: 0.02 });
  box(0.78, 0.4, 0.06, az, { parent: cac, pos: [0, 0, 0.52], r: 0.02 }); box(0.78, 0.4, 0.06, az, { parent: cac, pos: [0, 0, -0.5], r: 0.02 });
  const roda = grp(g, [0, 0.3, 0.75]); cyl(0.3, 0.3, 0.14, C.t06_pneu, { parent: roda, rot: [0, 0, Math.PI / 2], seg: 10 }); cyl(0.1, 0.1, 0.16, '#5a5e66', { parent: roda, rot: [0, 0, Math.PI / 2], seg: 10, out: false });
  for (const s of [-1, 1]) { tubo([[s * 0.1, 0.3, 0.75], [s * 0.28, 0.42, 0.1], [s * 0.3, 0.6, -0.9]], 0.025, '#3c4048', { parent: g }); box(0.04, 0.4, 0.04, '#3c4048', { parent: g, pos: [s * 0.28, 0.2, -0.45], r: 0.005 }); }
  g.userData.roda = roda; return g;
}

/* Guarita alta de madeira (takes 12 e 14): cabine de madeira marrom sobre quatro pernas finas altas, faixa de janela
   escura, telhado escuro plano com beiral. h = altura do piso da cabine. */
export function guaritaAlta(h = 4.2) {
  const g = new THREE.Group(); const L = 1.5, ch = 1.25;
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) box(0.1, h, 0.1, C.t06_madeiraEsc, { parent: g, pos: [sx * (L / 2 - 0.08), h / 2, sz * (L / 2 - 0.08)], r: 0.01 });
  for (const y of [h * 0.35, h * 0.7]) for (const [w, d, x, z] of [[L, 0.06, 0, L / 2 - 0.08], [L, 0.06, 0, -(L / 2 - 0.08)], [0.06, L, L / 2 - 0.08, 0], [0.06, L, -(L / 2 - 0.08), 0]]) box(w, 0.06, d, C.t06_madeiraEsc, { parent: g, pos: [x, y, z], r: 0.005 });
  box(L + 0.1, 0.12, L + 0.1, C.t06_madeiraEsc, { parent: g, pos: [0, h + 0.06, 0], r: 0.01 });
  box(L, ch * 0.45, L, C.t06_madeira, { parent: g, pos: [0, h + 0.12 + ch * 0.225, 0], r: 0.01 });
  box(L * 0.94, ch * 0.42, L * 0.94, '#2a1d14', { parent: g, pos: [0, h + 0.12 + ch * 0.66, 0], r: 0, out: false });
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) box(0.09, ch * 0.45, 0.09, C.t06_madeira, { parent: g, pos: [sx * (L / 2 - 0.045), h + 0.12 + ch * 0.675, sz * (L / 2 - 0.045)], r: 0.005 });
  box(L + 0.35, 0.1, L + 0.35, C.t06_tetoGuarita, { parent: g, pos: [0, h + 0.12 + ch + 0.05, 0], r: 0.01 });
  return g;
}

/* textura de tela de arame (losangos), fundo transparente */
const TELA = ctex(256, 256, (x, w, h) => { x.clearRect(0, 0, w, h); x.strokeStyle = 'rgba(85,90,100,1)'; x.lineWidth = 3; for (let i = -8; i < 16; i++) { x.beginPath(); x.moveTo(i * 32, 0); x.lineTo(i * 32 + 256, 256); x.stroke(); x.beginPath(); x.moveTo(i * 32, 256); x.lineTo(i * 32 + 256, 0); x.stroke(); } });
TELA.wrapS = TELA.wrapT = THREE.RepeatWrapping;
/* Cerca de tela com fios por cima (takes 12 a 15; a segunda cerca do take 13 é a mesma peça): postes cinza
   quadrados a cada `vao`, tela de arame até h, barra no topo da tela e dois fios acima, na ponta dos postes.
   Corre ao longo de +x a partir da origem (do poste 0 ao poste n). Interface (montagem do take 13):
   userData.postes = grupos dos postes (origem no pé de cada um; mova em y para a queda);
   userData.vaos = grupos de tela e fios entre o poste i e i+1; userData.mostrar(n) mostra os n primeiros postes e
   os vãos entre postes já mostrados (n = Infinity: tudo). */
export function cercaTela(len = 30, o = {}) {
  const g = new THREE.Group(); const vao = o.vao ?? 3, h = o.h ?? 2.4, ext = o.ext ?? 0.75, n = Math.max(1, Math.round(len / vao)), dv = len / n; const cor = o.cor || C.t06_cercaPoste;
  const postes = [], vaos = [];
  for (let i = 0; i <= n; i++) { const p = grp(g, [i * dv, 0, 0]); box(0.11, h + ext, 0.11, cor, { parent: p, pos: [0, (h + ext) / 2, 0], r: 0.01 }); postes.push(p); }
  for (let i = 0; i < n; i++) { const v = grp(g, [i * dv + dv / 2, 0, 0]);
    const t = TELA.clone(); t.needsUpdate = true; t.repeat.set(dv / 0.6, h / 0.6);
    const m = new THREE.Mesh(new THREE.PlaneGeometry(dv, h), new THREE.MeshBasicMaterial({ map: t, transparent: true, alphaTest: 0.3, side: THREE.DoubleSide })); m.position.y = h / 2; v.add(m);
    box(dv, 0.07, 0.07, cor, { parent: v, pos: [0, h, 0], r: 0.008 }); box(dv, 0.05, 0.05, cor, { parent: v, pos: [0, 0.05, 0], r: 0.006, out: false });
    for (const y of [h + ext * 0.45, h + ext * 0.92]) { const f = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, dv, 5), B('#3a3d45')); f.rotation.z = Math.PI / 2; f.position.y = y; v.add(f); }
    vaos.push(v); }
  g.userData.postes = postes; g.userData.vaos = vaos; g.userData.comprimento = len; g.userData.altura = h + ext;
  g.userData.mostrar = (k) => { postes.forEach((p, i) => p.visible = i < k); vaos.forEach((v, i) => v.visible = i + 1 < k); };
  return g;
}
/* Placa "ENTRADA PROIBIDA" (takes 12 e 14): placa vermelha retangular pequena com letras brancas, presa na cerca. */
export function placaProibida(w = 1.0, h = 0.5) { return placa([{ t: 'ENTRADA' }, { t: 'PROIBIDA' }], w, h, { bg: C.t06_placaProibida, borda: '#ffffff', bordaW: 0.05, e: 0.03, pad: 0.08 }); }

/* Veículo de rastelar (take 13): veículo amarelo pequeno e quadrado, cabine em caixa com janela azul, rodas pretas
   grandes e barra cinza arrastada rente ao chão atrás (-z). Frente em +z.
   Interface: userData.rodar(ang) gira as rodas; userData.rastelo = { centro (local, no chão), largura }. */
export function veiculoRastelo() {
  const g = new THREE.Group(); const Y = C.t06_rastelo;
  box(1.3, 0.55, 1.9, Y, { parent: g, pos: [0, 0.75, 0], r: 0.04 });
  box(1.05, 0.85, 1.0, Y, { parent: g, pos: [0, 1.45, -0.3], r: 0.04 });
  box(0.85, 0.4, 0.02, C.t06_janela, { parent: g, pos: [0, 1.58, 0.21], r: 0, out: false }); for (const s of [-1, 1]) box(0.02, 0.4, 0.7, C.t06_janela, { parent: g, pos: [s * 0.53, 1.58, -0.3], r: 0, out: false });
  const rodas = []; for (const [x, z] of [[-0.72, 0.6], [0.72, 0.6], [-0.72, -0.6], [0.72, -0.6]]) { const w = grp(g, [x, 0.42, z]); cyl(0.42, 0.42, 0.32, C.t06_pneu, { parent: w, rot: [0, 0, Math.PI / 2], seg: 14 }); cyl(0.16, 0.16, 0.34, '#2c2c30', { parent: w, rot: [0, 0, Math.PI / 2], seg: 10, out: false }); box(0.34, 0.06, 0.3, '#2c2c30', { parent: w, r: 0, out: false }); rodas.push(w); }
  const larg = 2.3; box(larg, 0.12, 0.14, C.t06_rasteloBarra, { parent: g, pos: [0, 0.07, -1.45], r: 0.02 });
  for (const s of [-1, 1]) tubo([[s * 0.4, 0.6, -0.9], [s * 0.45, 0.2, -1.35]], 0.04, C.t06_rasteloBarra, { parent: g });
  g.userData.rodar = (a) => rodas.forEach(w => w.rotation.x = a); g.userData.rastelo = { centro: V(0, 0, -1.45), largura: larg }; return g;
}
/* Faixa de areia rastelada (takes 13 a 15): fita creme-clara com sulcos finos paralelos ao comprimento e borda cinza,
   rente ao chão. Interface: userData.caminho(pts) — pts = [[x, z], ...] (polilinha do eixo da faixa, em coordenadas
   do grupo); a faixa se refaz ao longo dela (o take 13 passa o rastro do veículo; os takes 14 e 15, a faixa inteira).
   largura em m. */
export function faixaRastelada(largura = 8, pts = [[0, 0], [0, 40]]) {
  const g = new THREE.Group();
  const tex = ctex(1024, 64, (x, w, h) => { x.fillStyle = C.t06_faixaRastelada; x.fillRect(0, 0, w, h); x.fillStyle = C.t06_faixaSulco; for (let i = 0; i < w; i += 9) x.fillRect(i, 0, 2.5, h); x.fillStyle = C.t06_faixaBorda; x.fillRect(0, 0, 10, h); x.fillRect(w - 10, 0, 10, h); });
  tex.wrapT = THREE.RepeatWrapping;
  const mesh = new THREE.Mesh(new THREE.BufferGeometry(), T('#ffffff', { map: tex })); mesh.receiveShadow = true; mesh.position.y = 0.012; g.add(mesh);
  g.userData.caminho = (p) => {
    if (!p || p.length < 2) { mesh.visible = false; return; } mesh.visible = true;
    const pos = [], uv = [], idx = []; let acc = 0;
    for (let i = 0; i < p.length; i++) { const a = p[Math.max(0, i - 1)], b = p[Math.min(p.length - 1, i + 1)]; let tx = b[0] - a[0], tz = b[1] - a[1]; const L = Math.hypot(tx, tz) || 1; tx /= L; tz /= L; const nx = -tz, nz = tx;
      if (i) acc += Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]);
      pos.push(p[i][0] - nx * largura / 2, 0, p[i][1] - nz * largura / 2, p[i][0] + nx * largura / 2, 0, p[i][1] + nz * largura / 2); uv.push(0, acc / 2, 1, acc / 2);
      if (i) { const k = i * 2; idx.push(k - 2, k - 1, k, k - 1, k + 1, k); } }
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); geo.setIndex(idx); geo.computeVertexNormals();
    mesh.geometry.dispose(); mesh.geometry = geo; };
  g.userData.caminho(pts); g.userData.largura = largura; return g;
}

/* Luva de beisebol (take 12): luva marrom arredondada, gorda, com dedos em gomos e polegar; o bolso fica na face +z.
   Origem = centro da mão dentro da luva (a luva é filha do grupo da mão do amigo); dedos para +y.
   userData.bolso = ponto local onde o diamante entra (no meio do bolso). */
export function luvaBeisebol(k = 1) {
  const g = new THREE.Group(); const c = C.t06_luva, e = C.t06_luvaEsc;
  /* na referência a luva lê como uma almofada oval gorda, sem dedos separados, com dois pespontos claros */
  const palma = sph(0.16 * k, c, { parent: g, pos: [0, 0.07 * k, 0], seg: 24, seg2: 16 }); palma.scale.set(1.0, 0.82, 0.42);
  const pol = sph(0.05 * k, c, { parent: g, pos: [0.15 * k, 0.0, 0.01 * k], seg: 12, seg2: 8 }); pol.scale.set(0.9, 1.4, 0.8); pol.rotation.z = -0.6;
  const bol = sph(0.09 * k, e, { parent: g, pos: [-0.01 * k, 0.07 * k, 0.045 * k], seg: 16, seg2: 10, out: false }); bol.scale.set(1, 0.85, 0.3);
  for (const x of [-0.07, 0.07]) sph(0.012 * k, '#e3c79a', { parent: g, pos: [x * k, 0.16 * k, 0.03 * k], seg: 8, seg2: 6, out: false });
  /* costas (como no recorte do take 12): dois pespontos claros e um tracejado entre eles, no alto do dorso */
  for (const x of [-0.06, 0.06]) sph(0.013 * k, '#e3c79a', { parent: g, pos: [x * k, 0.11 * k, -0.058 * k], seg: 8, seg2: 6, out: false });
  for (const x of [-0.025, 0, 0.025]) sph(0.005 * k, '#e3c79a', { parent: g, pos: [x * k, 0.11 * k, -0.064 * k], seg: 6, seg2: 4, out: false });
  g.userData.bolso = V(-0.01 * k, 0.07 * k, 0.07 * k); return g;
}

/* Picape vermelha (take 13): a picape da biblioteca (A.pickup2) com a carroceria vermelha, sem mudar a peça original. */
export function picapeVermelha() { const g = A.pickup2(); const ver = T(C.t06_picape); g.traverse(m => { if (m.isMesh && m.material && m.material.color && m.material.color.getHexString() === 'f4f4f2') m.material = ver; }); return g; }

/* ============================== TAKES 16 a 20: caminhões ============================== */

/* Caminhão basculante gigante de mina (takes 16 a 19). Frente em +z, largura ao longo de x, ~7 de largura,
   ~12 de comprimento, topo da caçamba a ~6,3. Rodas pretas enormes (raio 1,75) com aro amarelo e furos
   quadrados, grade do radiador articulada pela borda de cima, motor atrás da grade (fundo cinza-escuro,
   ventilador de 6 pás, mangueira preta em arco, faixa vermelha, cilindros), faróis creme acima da grade,
   plataforma preta, cabine com janela azul à direita (+x), escada preta à esquerda, escapamento atrás da cabine.
   Interface:
     userData.grade(u)       0 = grade fechada, 1 = aberta (gira para cima pela borda de cima, ~85 graus)
     userData.ventilador     grupo do ventilador (gire em rotation.z)
     userData.pontoDiamante  ponto local na saliência do bloco do motor, embaixo do arco da mangueira (take 17)
     userData.pontoEscape    ponto local da boca do escapamento (fumaça, takes 18 e 19)
     userData.rodar(ang)     gira as quatro rodas
     userData.envelhecer(u)  0 = amarelo, 1 = marrom-ferrugem (só as partes amarelas)
     userData.frenteGrade    z local da face da grade; userData.raioRoda; userData.rodas */
export function caminhaoMina(o = {}) {
  const g = new THREE.Group(); const am = Tn(C.t06_caminhao), fr = Tn(C.t06_caminhaoFriso); const P = C.t06_caminhaoPreto; const R = o.raioRoda ?? 1.75;
  /* chassi */
  box(3.0, 0.8, 9.4, P, { parent: g, pos: [0, 1.5, -0.3], r: 0.05 });
  /* rodas: dianteiras simples, traseiras largas (duplas) */
  const rodas = [];
  for (const [x, z, lw] of [[-2.85, 3.0, 1.15], [2.85, 3.0, 1.15], [-2.75, -3.6, 1.55], [2.75, -3.6, 1.55]]) {
    const w = grp(g, [x, R, z]); const s = Math.sign(x); rodas.push(w);
    cyl(R, R, lw, P, { parent: w, rot: [0, 0, Math.PI / 2], seg: 14 });
    const aro = grp(w, [s * (lw / 2 + 0.005), 0, 0]); cyl(R * 0.45, R * 0.45, 0.04, am, { parent: aro, rot: [0, 0, Math.PI / 2], seg: 24 });
    for (let k = 0; k < 6; k++) { const a = k / 6 * Math.PI * 2 + 0.3; box(0.045, 0.17, 0.17, P, { parent: aro, pos: [s * 0.02, Math.cos(a) * R * 0.3, Math.sin(a) * R * 0.3], r: 0.01, out: false }); }
    box(0.045, 0.16, 0.16, P, { parent: aro, pos: [s * 0.02, 0, 0], r: 0.01, out: false });
  }
  /* capô: laterais, topo e moldura da abertura da grade; motor dentro */
  const zf = 4.35, hy0 = 1.75, hy1 = 4.0, hw = 3.7, hd = 2.5, zc = zf - hd / 2;
  for (const s of [-1, 1]) box(0.25, hy1 - hy0, hd, am, { parent: g, pos: [s * (hw / 2 - 0.125), (hy0 + hy1) / 2, zc], r: 0.03 });
  box(hw, 0.25, hd, am, { parent: g, pos: [0, hy0 + 0.125, zc], r: 0.03 });
  const gw = 2.7, gh = 1.75, gy = 2.95; /* abertura da grade */
  box((hw - gw) / 2, gh + 0.3, 0.2, am, { parent: g, pos: [-(gw / 2 + (hw - gw) / 4), gy, zf - 0.1], r: 0.02 }); box((hw - gw) / 2, gh + 0.3, 0.2, am, { parent: g, pos: [gw / 2 + (hw - gw) / 4, gy, zf - 0.1], r: 0.02 });
  box(hw, hy1 - (gy + gh / 2), 0.2, am, { parent: g, pos: [0, (hy1 + gy + gh / 2) / 2, zf - 0.1], r: 0.02 }); box(hw, gy - gh / 2 - hy0, 0.2, am, { parent: g, pos: [0, (hy0 + gy - gh / 2) / 2, zf - 0.1], r: 0.02 });
  /* motor: fundo, faixa vermelha, cilindros, saliência, mangueira e ventilador */
  const mz = zf - 1.15; const mot = grp(g, [0, 0, 0]);
  box(gw + 0.1, gh + 0.2, 0.1, C.t06_motorFundo, { parent: mot, pos: [0, gy, mz], r: 0, out: false });
  for (const s of [-1, 1]) box(0.08, gh + 0.2, 1.05, C.t06_motorFundo, { parent: mot, pos: [s * (gw / 2 + 0.04), gy, mz + 0.55], r: 0, out: false });
  box(gw + 0.1, 0.08, 1.05, '#30333b', { parent: mot, pos: [0, gy + gh / 2 + 0.06, mz + 0.55], r: 0, out: false });
  box(gw, 0.16, 0.06, C.t06_motorFaixa, { parent: mot, pos: [0, gy + 0.5, mz + 0.08], r: 0.01 });
  for (const [x, y] of [[-1.05, 2.55], [-0.75, 2.3], [1.0, 2.45]]) cyl(0.16, 0.16, 0.5, C.t06_cilindro, { parent: mot, pos: [x, y, mz + 0.3], rot: [Math.PI / 2, 0, 0], seg: 16 });
  box(1.3, 0.12, 0.42, '#4a4f5a', { parent: mot, pos: [0.2, 2.28, mz + 0.26], r: 0.015 }); /* saliência do bloco */
  tubo([[-0.55, 2.12, mz + 0.45], [-0.45, 2.75, mz + 0.5], [0.2, 2.95, mz + 0.5], [0.8, 2.7, mz + 0.48], [0.9, 2.12, mz + 0.45]], 0.11, C.t06_mangueira, { parent: mot, seg: 24, radial: 10 });
  const vent = grp(mot, [0.05, gy + 0.35, mz + 0.62]);
  cyl(0.16, 0.16, 0.1, C.t06_mangueira, { parent: vent, rot: [Math.PI / 2, 0, 0], seg: 8 });
  for (let k = 0; k < 6; k++) { const p = grp(vent, null, [0, 0, k / 6 * Math.PI * 2]); box(0.2, 0.62, 0.03, C.t06_ventilador, { parent: p, pos: [0, 0.42, 0], rot: [0, 0.35, 0], r: 0.01 }); }
  /* grade do radiador articulada pela borda de cima: frisos horizontais pretos sobre painel amarelo */
  const dob = grp(g, [0, gy + gh / 2, zf + 0.02]);
  const grTex = ctex(256, 256, (x, w, h) => { x.fillStyle = '#ffffff'; x.fillRect(0, 0, w, h); x.fillStyle = '#1a1a1e'; for (let i = 0; i < 8; i++) x.fillRect(w * 0.08, h * (0.12 + i * 0.1), w * 0.84, h * 0.045); });
  const pg = new THREE.Mesh(new THREE.BoxGeometry(gw - 0.04, gh - 0.04, 0.08), [am, am, am, am, Tn(C.t06_caminhao, { map: grTex }), am]); pg.position.set(0, -gh / 2, 0.04); pg.castShadow = true; addOutline(pg); dob.add(pg);
  for (const s of [-1, 1]) box(0.22, 0.28, 0.1, C.t06_farol, { parent: g, pos: [s * (gw / 2 - 0.2), gy + gh / 2 + 0.35, zf + 0.04], r: 0.02 });
  /* faróis grandes na quina da plataforma */
  for (const s of [-1, 1]) box(0.5, 0.22, 0.12, C.t06_farol, { parent: g, pos: [s * 1.55, hy1 - 0.12, zf + 0.12], r: 0.02 });
  /* plataforma preta e cabine */
  box(7.2, 0.14, 2.9, P, { parent: g, pos: [0, hy1 + 0.07, zc + 0.1], r: 0.02 });
  for (const s of [-1, 1]) box(0.05, 0.6, 2.6, P, { parent: g, pos: [s * 3.55, hy1 + 0.45, zc + 0.1], r: 0.005, out: false });
  const cab = grp(g, [1.9, hy1 + 0.14, zc - 0.05]);
  box(2.0, 1.75, 1.9, am, { parent: cab, pos: [0, 0.875, 0], r: 0.05 });
  box(1.5, 0.75, 0.03, C.t06_janela, { parent: cab, pos: [0, 1.15, 0.96], r: 0, out: false }); box(0.03, 0.75, 1.2, C.t06_janela, { parent: cab, pos: [1.01, 1.15, 0], r: 0, out: false }); box(0.03, 0.75, 1.2, C.t06_janela, { parent: cab, pos: [-1.01, 1.15, 0], r: 0, out: false });
  /* escada preta à esquerda da grade */
  const esc = grp(g, [-2.2, 0, zf + 0.25], [-0.12, 0, 0]);
  for (const s of [-1, 1]) box(0.05, hy1 + 0.1, 0.06, P, { parent: esc, pos: [s * 0.25, (hy1 + 0.1) / 2, 0], r: 0.005 });
  for (let i = 0; i < 9; i++) box(0.5, 0.04, 0.05, P, { parent: esc, pos: [0, 0.5 + i * 0.42, 0], r: 0.004, out: false });
  /* caçamba gigante com pala sobre a cabine */
  const cz0 = -6.4, cz1 = 1.6, cy0 = 3.3, cy1 = 6.0, cw = 6.6;
  const cac = grp(g);
  box(cw, 0.25, cz1 - cz0, am, { parent: cac, pos: [0, cy0, (cz0 + cz1) / 2], r: 0.04 });
  for (const s of [-1, 1]) { box(0.22, cy1 - cy0, cz1 - cz0, am, { parent: cac, pos: [s * (cw / 2 - 0.11), (cy0 + cy1) / 2, (cz0 + cz1) / 2], r: 0.04 });
    for (let i = 0; i < 5; i++) box(0.08, cy1 - cy0 - 0.2, 0.16, fr, { parent: cac, pos: [s * (cw / 2 + 0.02), (cy0 + cy1) / 2, cz0 + 0.8 + i * 1.9], r: 0.01, out: false });
    box(0.1, 0.18, cz1 - cz0, fr, { parent: cac, pos: [s * (cw / 2 + 0.03), cy1 - 0.1, (cz0 + cz1) / 2], r: 0.01, out: false }); }
  box(cw, cy1 - cy0 + 0.3, 0.25, am, { parent: cac, pos: [0, (cy0 + cy1) / 2 + 0.15, cz1], r: 0.04 });
  box(cw, (cy1 - cy0) * 0.6, 0.22, am, { parent: cac, pos: [0, cy0 + (cy1 - cy0) * 0.3, cz0], r: 0.04 });
  box(cw + 0.2, 0.18, 3.2, am, { parent: cac, pos: [0, cy1 + 0.25, cz1 + 1.5], r: 0.03 }); /* pala */
  box(cw + 0.22, 0.06, 3.22, fr, { parent: cac, pos: [0, cy1 + 0.14, cz1 + 1.5], r: 0, out: false });
  /* escapamento atrás da cabine, à esquerda */
  const ex = -3.4, ez = cz1 + 0.75; cyl(0.12, 0.12, cy1 + 0.9 - hy1, P, { parent: g, pos: [ex, (hy1 + cy1 + 0.9) / 2, ez], seg: 12 });
  const amarelos = [am], frisos = [fr];
  g.userData.grade = (u) => { dob.rotation.x = -1.48 * Math.min(1, Math.max(0, u)); };
  g.userData.ventilador = vent; g.userData.pontoDiamante = V(0.05, 2.34 + 0.02, mz + 0.4); g.userData.pontoEscape = V(ex, cy1 + 0.9, ez);
  g.userData.rodar = (a) => rodas.forEach(w => w.rotation.x = a); g.userData.rodas = rodas; g.userData.raioRoda = R; g.userData.frenteGrade = zf;
  g.userData.envelhecer = (u) => { const k = Math.min(1, Math.max(0, u)); amarelos.forEach(m => m.color.set(C.t06_caminhao).lerp(new THREE.Color(C.t06_ferrugem), k)); frisos.forEach(m => m.color.set(C.t06_caminhaoFriso).lerp(new THREE.Color(C.t06_ferrugemEsc), k)); };
  g.userData.grade(o.grade ?? 0); return g;
}

/* Caminhão basculante aposentado (take 20): variação menor sem detalhe de mina: caçamba amarela com carga de terra
   marrom em pedaços, cabine em caixa com janela azul, rodas pretas com aro amarelo. Frente em +z, ~2,6 × 5 × 2,8.
   Materiais próprios (não compartilha cor com os outros caminhões). Interface:
   userData.envelhecer(u) 0 = amarelo, 1 = marrom-ferrugem (caçamba, cabine e aros); userData.mato = tufos embaixo
   das rodas (userData.matoCrescer(u), 0 = sem mato, 1 = mato cheio). o.semente muda as pedras da carga. */
export function caminhaoAposentado(o = {}) {
  const g = new THREE.Group(); const am = Tn(C.t06_caminhao), fr = Tn(C.t06_caminhaoFriso), aroM = Tn(C.t06_caminhao); const P = C.t06_caminhaoPreto;
  box(1.9, 0.3, 4.4, P, { parent: g, pos: [0, 0.75, 0], r: 0.04 });
  const bed = grp(g, [0, 1.05, -0.55]);
  box(2.5, 0.14, 3.3, am, { parent: bed, r: 0.03 });
  for (const s of [-1, 1]) { box(0.12, 0.9, 3.3, am, { parent: bed, pos: [s * 1.19, 0.5, 0], r: 0.03 }); for (let i = 0; i < 4; i++) box(0.05, 0.84, 0.1, fr, { parent: bed, pos: [s * 1.27, 0.48, -1.2 + i * 0.8], r: 0.01, out: false }); }
  box(2.5, 0.9, 0.12, am, { parent: bed, pos: [0, 0.5, -1.6], r: 0.03 }); box(2.5, 1.1, 0.14, am, { parent: bed, pos: [0, 0.6, 1.6], r: 0.03 });
  box(2.6, 0.1, 0.9, am, { parent: bed, pos: [0, 1.3, 2.05], r: 0.03 });
  setSeed(o.semente ?? 1); const carga = sph(1, C.t06_carga, { parent: bed, pos: [0, 0.55, 0], seg: 18, seg2: 8, theta: Math.PI / 2 }); carga.scale.set(1.12, 0.45, 1.55); carga.material = T(C.t06_carga, { flatShading: true });
  for (let i = 0; i < 6; i++) { const r = A.rock(0.16 + rnd() * 0.08, '#8e5232', i + 20 + (o.semente ?? 1) * 7); r.position.set((rnd() - 0.5) * 1.4, 0.82 + rnd() * 0.1, (rnd() - 0.5) * 2.2); bed.add(r); }
  const cab = grp(g, [0.2, 1.25, 1.75]); box(1.5, 1.0, 1.0, am, { parent: cab, pos: [0, 0.5, 0], r: 0.05 });
  box(1.15, 0.4, 0.02, C.t06_janela, { parent: cab, pos: [0, 0.62, 0.51], r: 0, out: false }); for (const s of [-1, 1]) box(0.02, 0.4, 0.7, C.t06_janela, { parent: cab, pos: [s * 0.76, 0.62, 0], r: 0, out: false });
  box(1.9, 0.5, 0.4, P, { parent: g, pos: [0, 0.85, 2.4], r: 0.04 });
  const mato = [];
  for (const [x, z] of [[-1.05, 1.5], [1.05, 1.5], [-1.05, -1.3], [1.05, -1.3]]) {
    const w = grp(g, [x, 0.62, z]); cyl(0.62, 0.62, 0.48, P, { parent: w, rot: [0, 0, Math.PI / 2], seg: 16 });
    cyl(0.3, 0.3, 0.5, aroM, { parent: w, rot: [0, 0, Math.PI / 2], seg: 16, out: false }); cyl(0.1, 0.1, 0.52, P, { parent: w, rot: [0, 0, Math.PI / 2], seg: 8, out: false });
    const m = tufoMato(); m.position.set(x + Math.sign(x) * 0.15, 0, z + 0.35); g.add(m); mato.push(m);
  }
  const arr = [am, aroM];
  g.userData.envelhecer = (u) => { const k = Math.min(1, Math.max(0, u)); arr.forEach(m => m.color.set(C.t06_caminhao).lerp(new THREE.Color(C.t06_ferrugem), k)); fr.color.set(C.t06_caminhaoFriso).lerp(new THREE.Color(C.t06_ferrugemEsc), k); };
  g.userData.matoCrescer = (u) => mato.forEach(m => { m.visible = u > 0.01; m.scale.setScalar(Math.max(0.01, u)); });
  g.userData.mato = mato; g.userData.envelhecer(o.idade ?? 0); g.userData.matoCrescer(o.mato ?? 0); return g;
}

/* Tufo de mato (take 20): folhas verdes baixas em cone, em volta de um centro. Base em y = 0, ~0,5 de largura. */
export function tufoMato(n = 7, k = 1) {
  const g = new THREE.Group(); setSeed(n * 13 + 1);
  for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2 + rnd() * 0.4, h = (0.22 + rnd() * 0.16) * k; const f = cone(0.07 * k, h, C.t06_mato, { parent: g, pos: [Math.cos(a) * 0.12 * k, h / 2, Math.sin(a) * 0.12 * k], seg: 5 }); f.rotation.set(Math.sin(a) * 0.4, 0, -Math.cos(a) * 0.4); }
  return g;
}

/* Tambor verde (takes 16 e 18): tambor cilíndrico verde-escuro, dois frisos, borda em cima. h ~ joelho do ladrão. */
export function tamborVerde(r = 0.32, h = 0.9) {
  const g = new THREE.Group(); cyl(r, r, h, C.t06_tambor, { parent: g, pos: [0, h / 2, 0], seg: 28 });
  for (const y of [h * 0.33, h * 0.66]) torus(r + 0.005, 0.013, C.t06_tambor, { parent: g, pos: [0, y, 0], rot: [Math.PI / 2, 0, 0], seg: 32 });
  torus(r - 0.01, 0.018, '#234a2c', { parent: g, pos: [0, h, 0], rot: [Math.PI / 2, 0, 0], seg: 32 });
  g.userData.topo = h; return g;
}

/* Fumaça do escapamento (takes 18 e 19): bolas cinza-escuras semitransparentes que saem em sequência, sobem e crescem.
   Origem = boca do escapamento. Interface: userData.t(tempo) — tempo em s desde que a fumaça começou (< 0 esconde).
   Regra única: uma bola a cada o.intervalo (0,22 s), sobe a o.sobe (1,9 m/s), cresce de 0,3 a 0,65 m de raio em
   o.vida (1,3 s) e some no fim da vida. */
export function fumacaEscape(o = {}) {
  const g = new THREE.Group(); const iv = o.intervalo ?? 0.22, sobe = o.sobe ?? 1.9, vida = o.vida ?? 1.3, n = Math.ceil(vida / iv) + 1;
  const bolas = []; for (let i = 0; i < n; i++) { const mat = new THREE.MeshToonMaterial({ color: o.cor || C.t06_fumaca, gradientMap: RAMP, transparent: true, opacity: 0.7, depthWrite: false }); const m = new THREE.Mesh(new THREE.SphereGeometry(1, 18, 12), mat); m.castShadow = false; m.renderOrder = 4; g.add(m); bolas.push(m); }
  g.userData.t = (t) => { bolas.forEach((m, i) => { if (t < 0) { m.visible = false; return; } const ult = Math.floor(t / iv); const k = i + n * Math.floor((ult - i) / n); const ida = t - k * iv; /* bola i = a emissão k mais recente com k % n = i */
      if (k < 0 || ult < i || ida > vida) { m.visible = false; return; } m.visible = true; const u = ida / vida; m.position.set(Math.sin(k * 1.7) * 0.15 * u, sobe * ida, Math.cos(k * 2.3) * 0.1 * u); m.scale.setScalar(0.3 + 0.35 * u); m.material.opacity = 0.75 * (1 - u * u); }); };
  g.userData.t(o.tempo ?? 0.9); return g;
}

/* Placa da saída de veículos (take 19): placa verde comprida, letras cinza-claras, num pórtico de dois postes escuros.
   Largura w ao longo de x, centro no meio; base dos postes em y = 0; placa com o centro em altura alt. */
export function porticoSaidaVeiculos(texto = 'SAÍDA DE VEÍCULOS', w = 7, h = 1.0, alt = 5.4) {
  const g = new THREE.Group(); const p = placa([{ t: texto, cor: C.t06_placaVerdeLetra }], w, h, { bg: C.t06_placaVerde, e: 0.08, pad: 0.12, margem: 0.1 }); p.position.y = alt; g.add(p);
  for (const s of [-1, 1]) box(0.22, alt + h / 2, 0.22, '#3a3d44', { parent: g, pos: [s * (w / 2 + 0.4), (alt + h / 2) / 2, -0.12], r: 0.02 });
  box(w + 1.0, 0.18, 0.18, '#3a3d44', { parent: g, pos: [0, alt + h / 2 + 0.05, -0.12], r: 0.02 });
  return g;
}
/* Placa "NENHUM VEÍCULO / JAMAIS SAI" (take 19): branca, borda vermelha grossa, letras vermelhas em duas linhas, em dois
   postes pretos. Interface: userData.subir(u) — u = 0 escondida abaixo do chão, 1 de pé (aceita u > 1 para o repique). */
export function placaNenhumVeiculo(w = 3.2, h = 1.6, alt = 2.9) {
  const g = new THREE.Group(); const corpo = grp(g);
  const p = placa([{ t: 'NENHUM VEÍCULO' }, { t: 'JAMAIS SAI' }], w, h, { bg: C.placaBranca, fg: C.t06_cancela, borda: C.t06_cancela, bordaW: 0.075, e: 0.05, pad: 0.07 }); p.position.y = alt + h / 2; corpo.add(p);
  for (const s of [-1, 1]) box(0.09, alt + h * 0.9, 0.09, '#1d1d22', { parent: corpo, pos: [s * w * 0.4, (alt + h * 0.9) / 2, -0.07], r: 0.01 });
  const total = alt + h; g.userData.subir = (u) => { corpo.position.y = -total * (1 - u) - 0.05 * (u < 0.999 ? 1 : 0); corpo.visible = u > 0.001; };
  g.userData.subir(1); g.userData.altura = total; return g;
}
/* Cancela (take 19): coluna cinza com barra horizontal listrada vermelha e branca na altura da cintura, ao longo de +x.
   userData.abrir(u) levanta a barra (0 = baixada). */
export function cancela(len = 5) {
  const g = new THREE.Group(); box(0.32, 1.05, 0.32, '#d9d9d6', { parent: g, pos: [0, 0.525, 0], r: 0.02 }); box(0.36, 0.08, 0.36, '#3a3d44', { parent: g, pos: [0, 1.08, 0], r: 0.01 });
  const piv = grp(g, [0.16, 0.95, 0]); const n = 10;
  const tex = ctex(512, 32, (x, w, h) => { for (let i = 0; i < n; i++) { x.fillStyle = i % 2 ? '#f4f2ec' : C.t06_cancela; x.fillRect(i * w / n, 0, w / n + 1, h); } });
  const mat = T('#ffffff', { map: tex }); const m = new THREE.Mesh(new THREE.BoxGeometry(len, 0.1, 0.08), mat); m.position.x = len / 2; m.castShadow = true; addOutline(m); piv.add(m);
  g.userData.abrir = (u) => piv.rotation.z = 1.45 * u; return g;
}
/* Placa "CAMINHÃO APOSENTADO" (take 19): placa pequena escura com letras claras em dois postes, ao fundo. */
export function placaAposentado(w = 1.7, h = 0.38, alt = 0.9) { const g = new THREE.Group(); const p = placa([{ t: 'CAMINHÃO APOSENTADO', cor: '#e8e3da' }], w, h, { bg: C.t06_placaAposentado, e: 0.04, pad: 0.15 }); p.position.y = alt + h / 2; g.add(p); for (const s of [-1, 1]) box(0.06, alt + h * 0.8, 0.06, '#2a2a2e', { parent: g, pos: [s * w * 0.4, (alt + h * 0.8) / 2, -0.05], r: 0.005 }); return g; }

/* ============================== AMBIENTES MONTADOS ============================== */
/* Cada função monta o cenário do take na cena e devolve { pecas, marcas }: pecas = referências às peças (para animar
   ou consultar), marcas = posições de referência para Câmera e Atuação. o.luzes = false não cria as luzes.
   As câmeras das marcas são aproximações de um quadro da referência, só para a galeria; quem decide a câmera é o
   papel Câmera. */
function luzesInterior(scene, alvo, ext = 10) {
  scene.add(new THREE.HemisphereLight('#ffffff', '#9aa3ad', 1.55));
  const sol = new THREE.DirectionalLight('#ffffff', 1.5); sol.position.set(alvo.x + 3, 7.5, alvo.z + 7); sol.target.position.copy(alvo); sol.castShadow = true; sol.shadow.mapSize.set(2048, 2048);
  Object.assign(sol.shadow.camera, { left: -ext, right: ext, top: ext, bottom: -ext, near: 1, far: 34 }); sol.shadow.bias = -0.0005; scene.add(sol, sol.target); return sol;
}
function luzesExterior(scene, alvo, ext = 30, o = {}) {
  scene.add(new THREE.HemisphereLight(o.ceu || '#ffffff', o.chao || '#c9a27e', 1.55)); const sun = new THREE.DirectionalLight(o.sol || '#fff4e2', 2.1); sun.position.set(alvo.x + 12, 24, alvo.z + 14); sun.target.position.copy(alvo); sun.castShadow = true; sun.shadow.mapSize.set(4096, 4096);
  Object.assign(sun.shadow.camera, { left: -ext, right: ext, top: ext, bottom: -ext, near: 1, far: 100 }); sun.shadow.bias = -0.0006; scene.add(sun, sun.target); return sun;
}

/* Saída do posto de segurança (takes 6, 7, 9 e 10). Sala de x = -8 a 8, z = 0 a 13, pé-direito 4,8; mesmo piso,
   parede em dois tons, faixas amarelas e postes de fila do posto dos takes 3 e 4.
   Fluxo: quem sai da mina entra pela porta "MINA" na parede da frente (z = 13), passa pela mesa e pela fila e
   atravessa o pórtico de raio-X (centro em (0,5; 0; 4,2), passagem ao longo de z) rumo à porta de saída "SAÍDA" na
   parede do fundo (z = 0). O balcão do guarda com o monitor fica à esquerda do pórtico, encostado no fundo.
   o.portico = false: sala antes da queda do pórtico (take 7 até 1,2 s). o.portas = 0..1: portas de vidro (take 9).
   o.arranjo = 't10': o balcão do guarda (com o monitor e a marca `guarda`) fica à DIREITA do pórtico, visto da fila,
   logo atrás da coluna, como no take 10 da referência. A referência troca o balcão de lado entre os takes 7 e 10 (no
   take 7 o pórtico cai à direita do balcão; no 10 o guarda e o balcão estão à direita do pórtico, vistos do mesmo lado),
   e não há uma posição única que sirva aos dois; o resto da sala não muda.
   Corredor da porta MINA (takes 6 e 10): duas cordas de fila saem da porta para dentro da sala, uma de cada lado de
   quem sai (x de -0,05 a -0,25 e x = 1,05); no take 10 o banco do ladrão fica dentro dele, de frente para o pórtico.
   Fundo do take 9 (parede da frente, à direita da porta MINA, vista do pórtico): fileira de armários e placa SORRIA,
   fora do campo do take 6. */
export function ambienteSaidaPosto(scene, o = {}) {
  if (o.luzes !== false) luzesInterior(scene, V(0, 0, 5), 11);
  scene.background = new THREE.Color(C.paredeClara);
  const p = {}; const PD = 4.8, ZF = 13;
  p.piso = at(scene, S.pisoLadrilho(16, ZF, 0.5), 0, 0, ZF / 2);
  p.parede = at(scene, S.paredeDoisTons(16, PD, 1.15), 0, 0, 0);
  p.paredeEsq = at(scene, S.paredeDoisTons(ZF, PD, 1.15), -8, 0, ZF / 2, Math.PI / 2);
  p.paredeDir = at(scene, S.paredeDoisTons(ZF, PD, 1.15), 8, 0, ZF / 2, -Math.PI / 2);
  p.paredeFrente = at(scene, paredeLisa(16, PD), 0, 0, ZF, Math.PI);
  p.teto = at(scene, S.teto(16, ZF), 0, PD, ZF / 2);
  p.luminarias = [[-3, 3], [2.5, 3], [-3, 7.5], [2.5, 7.5], [-0.5, 11]].map(([x, z]) => at(scene, luminariaTeto(1.7, 0.34), x, PD, z, 0.0));
  /* fundo (z = 0): placa do posto alta, placa DIAMANTES à esquerda, balcão do guarda e porta de saída com placa SAÍDA */
  p.placa = at(scene, S.placaParede('POSTO DE SEGURANÇA', 5.45, 0.65), -2.4, 4.0, 0);
  p.placaDiamantes = at(scene, placaDiamantes(1.05, 0.82), -6.0, 2.15, 0);
  p.balcao = o.arranjo === 't10' ? at(scene, balcaoGuarda(), 2.3, 0, 4.2) : at(scene, balcaoGuarda(), -4.6, 0, 1.15);
  p.monitor = at(scene, monitorRaioX(), 0, 0, 0); p.monitor.position.copy(p.balcao.userData.pontoMonitor).add(p.balcao.position);
  p.portaSaida = at(scene, S.portaAzul(1.1, 2.3), 2.6, 0, 0);
  p.placaSaida = at(scene, placa([{ t: 'SAÍDA' }], 0.75, 0.24, { bg: C.green, borda: '#ffffff', bordaW: 0.09, e: 0.03 }), 2.6, 2.65, 0);
  p.faixas = [2.2, 6.3].map(z => at(scene, S.faixaChao(16, 0.1), 0, 0, z));
  /* pórtico (cai do teto no take 7: a Atuação anima position.y; aqui já no chão) */
  p.portico = at(scene, porticoRaioX(), 0.5, 0, 4.2); p.portico.visible = o.portico !== false;
  p.portas = at(scene, portasVidro(2.1, 1.12, { fechada: o.portas ?? 0 }), 0.5, 0, 4.78); p.portas.visible = (o.portas ?? 0) > 0;
  /* antes do pórtico: mesa com bandeja (à direita do pórtico vista da fila, takes 9 e 10; fora do campo dos takes 6
     e 7) e fila; frente (z = 13): porta MINA com a placa e o corredor de cordas dos takes 6 e 10 */
  p.mesa = at(scene, S.mesaAco(), 2.9, 0, 5.6); p.bandeja = S.bandejaAzul(); p.bandeja.position.copy(p.mesa.userData.pontoBandeja).add(p.mesa.position); scene.add(p.bandeja);
  p.fila = at(scene, S.filaComCorda([[-3.4, 7.6], [-3.4, 9.0], [-3.4, 10.4], [-2.2, 11.4]], { h: 1.0 }), 0, 0, 0);
  p.filaMina = at(scene, S.filaComCorda([[-0.05, 12.4], [-0.25, 10.5]], { h: 1.0 }), 0, 0, 0);
  p.filaMinaEsq = at(scene, S.filaComCorda([[1.05, 12.4], [1.05, 11.4]], { h: 1.0 }), 0, 0, 0);
  p.portaMina = at(scene, portaMina(), 0.3, 0, ZF, Math.PI);
  p.placaMina = at(scene, placaMina(), 0.3, 3.6, ZF, Math.PI);
  p.armarios = at(scene, S.fileiraArmarios(9), -2.45, 0, ZF - 0.26, Math.PI);
  p.sorria = at(scene, S.placaSorria(), -1.27, 2.95, ZF - 0.02, Math.PI);
  p.placaFrente = at(scene, S.placaParede('POSTO DE SEGURANÇA', 5.45, 0.65), 4.3, 4.0, ZF, Math.PI);
  return { pecas: p, marcas: {
    porticoCentro: { pos: V(0.5, 0, 4.2), nota: 'passagem ao longo de z, de +z (fila) para -z (saída); vão 1,15 × 2,35' },
    porticoQueda: { de: V(0.5, PD + 0.1, 4.2), ate: V(0.5, 0, 4.2), nota: 'take 7: cai de 1,2 a 1,45 s; poeira (poeira()) no pé das colunas' },
    guarda: { pos: p.balcao.userData.guarda.clone().add(p.balcao.position), olha: '+z', mao: p.balcao.userData.pontoMao.clone().add(p.balcao.position) },
    ladraoT06: { pos: V(0.35, 0, 11.0), olha: '-z (de frente para o guarda; câmera atrás do guarda olhando +z)' }, guardaT06: { pos: V(0.3, 0, 8.4), olha: '+z' },
    ladraoT09: { pos: V(0.5, 0, 5.2), olha: '-z (andando para o pórtico, na direção da câmera)', portas: 'portas de vidro em z = 4,78, na boca do pórtico do lado da fila, entre a câmera (do lado da saída) e o ladrão, que para logo atrás do vidro' },
    ladraoSentadoT10: { pos: V(0.8, 0, 9.8), olha: '-z (de frente para o pórtico, dentro do corredor de cordas)', banco: 'S.banco(1.5) com o centro 0,12 atrás do quadril: (0,8; 0; 9,92)' },
    camT06: { pos: V(-0.31, 1.92, 7.6), alvo: V(0.29, 1.7, 11.0), fov: 30, nota: 'tecla de 0,6 s de takes/t06_camera.js (papel Câmera): por cima do ombro do guarda; cordas do corredor dos dois lados do ladrão' },
    camT07: { pos: V(2.8, 1.65, 9.6), alvo: V(-3.2, 1.6, 0.5), fov: 52, nota: 'aprox. o quadro de 0,3 s do take 7 (sem o pórtico)' },
    camT09: { pos: V(0.35, 1.25, 1.2), alvo: V(0.2, 1.15, 8.0), fov: 40, nota: 'aprox. o quadro de 0,2 s do take 9: do lado da saída, olhando a fila pelo pórtico; ladrão inteiro logo atrás do vidro; placa do posto no alto à esquerda, armários e SORRIA à direita dele' },
    camT10: { pos: V(0.2, 1.9, 12.2), alvo: V(0.85, 1.25, 4.2), fov: 54, nota: 'aprox. o quadro de 0,3 s do take 10, com { arranjo: "t10" } (atrás e à esquerda do ladrão sentado; guarda, balcão e placa SAÍDA à direita do pórtico; mesa com a bandeja à direita)' },
  } };
}

/* Deserto com as cercas (takes 12 a 15). A primeira cerca corre ao longo de x em z = 0 (lado de dentro: z > 0);
   a segunda cerca, paralela, em z = -o.vao (8,5). Entre as duas, a faixa rastelada (o.faixa = 'nenhuma' | 'cheia').
   Guarita alta e torre de luz do lado de dentro, perto da cerca; carrinho de mão azul onde o ladrão atira;
   picape vermelha e o amigo do lado de fora, longe; morros oliva e laranja ao fundo (-z).
   o.segunda = false: sem a segunda cerca (take 12). o.manha = true: céu e luz de manhã (take 15). */
export function ambienteCercas(scene, o = {}) {
  const manha = !!o.manha; scene.background = new THREE.Color(manha ? C.t06_ceuManha : C.sky);
  if (o.luzes !== false) luzesExterior(scene, V(0, 0, -6), 40, manha ? { sol: '#ffd6b0', ceu: '#ffe0c0' } : {});
  const p = {}; const vao = o.vao ?? 8.5;
  p.chao = at(scene, chaoAreia(400, 400), 0, 0, 0);
  p.cerca1 = at(scene, cercaTela(120, {}), -60, 0, 0);
  p.placaProibida = at(scene, placaProibida(), -2.0, 1.5, 0.07); /* à esquerda do quadro do take 14, presa na cerca */
  p.segunda = o.segunda === false ? null : at(scene, cercaTela(120, {}), -60, 0, -vao);
  p.faixa = (o.faixa ?? (o.segunda === false ? 'nenhuma' : 'cheia')) === 'cheia' ? at(scene, faixaRastelada(vao - 0.6, [[-60, 0], [60, 0]]), 0, 0, -vao / 2) : null;
  p.guarita = at(scene, guaritaAlta(4.2), 4.6, 0, 2.6); /* fora do quadro de 0 s do take 14; entra na virada da câmera */
  p.torreLuz = at(scene, A.lightTower2(6.5), 1.6, 0, 1.4, Math.PI);
  /* carrinho junto do ladrão, à +x dele: em primeiro plano embaixo à esquerda no take 12 e atrás dele à direita no
     take 14 (roda virada para a cerca, a 1 m do ladrão, sem encostar nele) */
  p.carrinho = at(scene, carrinhoDeMao(), -1.2, 0, 8.8, 2.84);
  p.picape = at(scene, picapeVermelha(), 9, 0, -26, -0.5);
  const oliva = manha ? C.t06_morroManha : C.t06_morroOliva, lar = manha ? C.t06_morroManha : C.t06_morroLaranja;
  /* morros dos dois lados: atrás da segunda cerca (-z, takes 13 a 15) e do lado de dentro (+z, fundo do take 12:
     morro marrom grande à direita do ladrão e oliva menor à esquerda) */
  p.morros = [at(scene, A.hill2(60, 8, oliva), -28, 0, -70), at(scene, A.hill2(50, 6, lar), 30, 0, -85), at(scene, A.hill2(40, 5, lar), -5, 0, -110), at(scene, A.hill2(60, 6, oliva), 10, 0, 90, Math.PI),
    at(scene, A.hill2(70, 8, lar), -46, 0, 66, 2.69), at(scene, A.hill2(50, 6, oliva), -10, 0, 84, 2.69), at(scene, A.hill2(60, 7, lar), -85, 0, 20, Math.PI / 2)];
  return { pecas: p, marcas: {
    ladraoAtira: { pos: V(-2.0, 0, 8.2), olha: '-z (para a cerca)' }, amigo: { pos: V(-1, 0, -30), olha: '+z' },
    quedaT14: { pos: V(1.5, 0, -vao * 0.62), nota: 'onde o diamante cai na faixa (take 14); rola até a borda em z ~ -vao + 0,6' },
    guardaT15: { de: V(11, 0, -vao * 0.55), ate: V(4.0, 0, -vao * 0.62), nota: 'guarda patrulha pela faixa até o diamante' },
    rasteloT13: { de: V(-1.0, 0, -vao / 2 + 0.0), nota: 'o veículo anda pela faixa; take 13: a faixa cresce atrás dele (faixaRastelada.caminho)' },
    camT12: { pos: V(-0.3, 1.4, 5.6), alvo: V(-1.78, 1.35, 8.6), fov: 40, nota: 'aprox. o quadro de 0 s do take 12: ladrão de três-quartos à direita do centro, carrinho em primeiro plano embaixo à esquerda, morros do lado de dentro no horizonte (a tecla de 0 s de takes/t12_camera.js põe o ladrão no centro e o carrinho fica fora, embaixo à esquerda)' },
    camT13: { pos: V(6, 0.6, 22), alvo: V(4, 0.8, -20), fov: 45, nota: 'aprox. o início do take 13 (plano baixo; ajustar com a segunda cerca vindo para a câmera)' },
    camT14: { pos: V(-3.9, 1.45, 13.3), alvo: V(0.6, 1.45, 0), fov: 46, nota: 'aprox. o quadro de 0 s do take 14 (atrás e à esquerda do ladrão, olhando a cerca: placa à esquerda, torre de luz à direita, carrinho atrás dele à direita, ladrão do capacete aos pés)' },
    camT15: { pos: V(-1.08, 0.86, -7.62), alvo: V(4.92, 0.55, -7.58), fov: 46, nota: 'tecla de ~0,2 s de takes/t15_camera.js (papel Câmera): na faixa, ao longo da segunda cerca; o diamante fica onde o take 14 o deixa (fimDoVooT14 da Atuação)' },
  } };
}

/* Pátio do caminhão gigante (takes 16 a 18). Chão cinza-claro de terra batida; caminhão com a frente para +z na
   origem; tambor verde na frente da roda dianteira esquerda (+x, lado do quadro da referência); caixote na frente da
   grade (take 17); cerca de três fios e morros ao fundo. o.caixote = false tira o caixote. */
export function ambientePatioCaminhao(scene, o = {}) {
  scene.background = new THREE.Color(C.sky); if (o.luzes !== false) luzesExterior(scene, V(0, 0, 2), 22);
  const p = {};
  p.chao = at(scene, (() => { const g = new THREE.Group(); const m = plane(400, 400, T(C.t06_chaoTerra), { parent: g, rot: [-Math.PI / 2, 0, 0] }); m.receiveShadow = true; return g; })(), 0, 0, 0);
  p.areia = at(scene, chaoAreia(400, 300), 0, -0.02, -175);
  p.caminhao = at(scene, caminhaoMina(), 0, 0, 0);
  p.tambor = at(scene, tamborVerde(), 3.0, 0, 5.2);
  p.caixote = o.caixote === false ? null : at(scene, S.caixoteTexto(0.62, ''), 0.4, 0, 5.05, 0.15);
  p.cercas = [-40, -28, -16, -4, 8, 20].map(x => at(scene, A.wireFence(12, 1.4, 3), x, 0, -22));
  p.morros = [at(scene, A.hill2(60, 7, C.t06_morroOliva), -25, 0, -80), at(scene, A.hill2(50, 6, C.t06_morroLaranja), 30, 0, -90), at(scene, A.hill2(60, 6, C.t06_morroOliva), 0, 0, 90, Math.PI)];
  return { pecas: p, marcas: {
    ladraoSentado: { pos: V(3.0, 0, 5.2), assento: 0.9, olha: '+z' }, ladraoNoCaixote: { pos: V(0.4, 0.42, 5.05), olha: '-z (de costas para a câmera, diante da grade)' },
    diamanteNoMotor: { pos: p.caminhao.userData.pontoDiamante.clone(), nota: 'local do caminhão (na origem, sem giro = mundo)' },
    escapamento: { pos: p.caminhao.userData.pontoEscape.clone() },
    camT16: { pos: V(10.5, 1.0, 17.0), alvo: V(1.0, 2.8, 2.0), fov: 50, nota: 'aprox. o quadro de 0 s do take 16' },
    camT17: { pos: V(-1.6, 2.0, 8.8), alvo: V(0.3, 2.6, 4.2), fov: 50, nota: 'aprox. o quadro de 0 s do take 17 (grade fechada)' },
    ladraoT18: { pos: V(4.6, 0, -1.0), olha: '-z (de costas para a câmera)' }, tamborT18: { pos: V(5.5, 0, -1.4), nota: 'take 18: o tambor fica à direita do ladrão' },
    camT18: { pos: V(4.4, 1.1, 3.6), alvo: V(4.4, 1.35, -20), fov: 52, nota: 'aprox. o quadro de 0 s do take 18 (atrás do ladrão, roda traseira à esquerda)' },
  } };
}

/* Saída de veículos (take 19). Câmera olhando para -z (para dentro da mina). Areia laranja na frente, faixa de asfalto
   em z = -3 a -9, cancela listrada em z = -4, pórtico "SAÍDA DE VEÍCULOS" em z = -3, caminhão gigante atrás da
   cancela (frente para +z), placa "CAMINHÃO APOSENTADO" ao fundo, nuvens. A placa "NENHUM VEÍCULO" sobe do chão em
   z = -1 (o.placa = 0..1, padrão 1). */
export function ambienteSaidaVeiculos(scene, o = {}) {
  scene.background = new THREE.Color(C.sky); if (o.luzes !== false) luzesExterior(scene, V(0, 0, -8), 26);
  const p = {};
  p.chao = at(scene, chaoAreia(400, 400), 0, 0, 0);
  p.asfalto = at(scene, (() => { const g = new THREE.Group(); const m = plane(200, 6, T(C.t06_asfalto), { parent: g, rot: [-Math.PI / 2, 0, 0] }); m.receiveShadow = true; m.position.y = 0.01; return g; })(), 0, 0, -6);
  /* duas cancelas que se encontram no meio da pista (barra fechada atravessa o quadro atrás do guarda) */
  p.cancelas = [at(scene, cancela(9.35), -9.5, 0, -4.2), at(scene, cancela(9.35), 9.5, 0, -4.2, Math.PI)];
  p.portico = at(scene, porticoSaidaVeiculos(), 0, 0, -3.2);
  p.caminhao = at(scene, caminhaoMina(), -3.5, 0, -14, 0.08);
  p.placaNenhum = at(scene, placaNenhumVeiculo(), -0.6, 0, -1.0); p.placaNenhum.userData.subir(o.placa ?? 1);
  p.placaAposentado = at(scene, placaAposentado(), 9, 0, -24);
  p.nuvens = [[-1, 10.5, -30, 3.2], [5, 13, -40, 3.8], [-9, 12, -45, 3]].map(([x, y, z, s]) => at(scene, S.nuvem(), x, y, z, 0, s));
  p.morros = [at(scene, A.hill2(60, 6, C.t06_morroLaranja), -20, 0, -90), at(scene, A.hill2(60, 7, C.t06_morroLaranja), 35, 0, -100)];
  return { pecas: p, marcas: {
    guardaDe: { pos: V(4.0, 0, 3.0), anda: '-x até o centro' }, guardaAte: { pos: V(0.1, 0, 0.3), olha: '+z (embaixo da placa nova)' },
    escapamento: { pos: (p.caminhao.updateMatrixWorld(true), p.caminhao.userData.pontoEscape.clone().applyMatrix4(p.caminhao.matrixWorld)) },
    camT19: { pos: V(0.4, 0.95, 8.6), alvo: V(0.0, 2.7, -6), fov: 52, nota: 'aprox. o quadro de 2,6 s do take 19' },
  } };
}

/* Pátio dos caminhões aposentados (take 20). Areia laranja; fileiras de caminhões aposentados paralelos, todos de
   frente para +z, em o.fileiras × o.porFileira vagas, a partir da origem para -z e +x. Os caminhões ficam em
   pecas.caminhoes na ORDEM em que caem (o sistema do take os mostra um a um); cada um tem userData.vaga (posição
   final). o.n = quantos estão estacionados (padrão: todos); o.idade = 0..1 (envelhecimento de todos, os mais antigos
   mais escuros). */
export function ambientePatioAposentados(scene, o = {}) {
  scene.background = new THREE.Color(C.sky); if (o.luzes !== false) luzesExterior(scene, V(4, 0, -10), 30);
  const p = {}; const nf = o.fileiras ?? 4, pf = o.porFileira ?? 6, dx = o.dx ?? 4.2, dz = o.dz ?? 7.0;
  p.chao = at(scene, chaoAreia(400, 400), 0, 0, 0);
  p.morros = [at(scene, A.hill2(70, 7, C.t06_morroLaranja), 0, 0, -110), at(scene, A.hill2(50, 5, C.t06_morroLaranja), -45, 0, -95)];
  p.caminhoes = []; let i = 0; const tot = nf * pf, n = o.n ?? tot, idade = o.idade ?? 0;
  for (let f = 0; f < nf; f++) for (let k = 0; k < pf; k++) { const c = caminhaoAposentado({ semente: i + 1 }); const vaga = V(k * dx, 0, -f * dz); c.userData.vaga = vaga; c.position.copy(vaga); c.rotation.y = (i % 3 - 1) * 0.03;
    c.visible = i < n; const ordem = i / Math.max(1, tot - 1); c.userData.envelhecer(Math.min(1, idade * (1.25 - 0.5 * ordem))); c.userData.matoCrescer(idade > 0.7 ? (idade - 0.7) / 0.3 : 0); scene.add(c); p.caminhoes.push(c); i++; }
  return { pecas: p, marcas: {
    queda: { altura: 9, nota: 'cada caminhão cai de y = 9 até a vaga (poeira() no pouso); um a cada ~0,1 s' },
    camT20Inicio: { pos: V(2.0, 1.0, 9.0), alvo: V(2.0, 1.6, -30), fov: 52, nota: 'aprox. o quadro de 0 s do take 20 (pátio vazio)' },
    camT20Fim: { pos: V(-2.0, 8.5, 9.5), alvo: V(7, 0, -9), fov: 52, nota: 'aprox. o quadro de 1,2 s do take 20 (vista alta, pátio cheio)' },
  } };
}

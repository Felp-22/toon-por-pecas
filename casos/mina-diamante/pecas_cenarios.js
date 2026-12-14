/* Cenários e objetos dos takes 2 a 5 do caso mina-diamante (papel Elementos).
   Unidades: 1 = 1 m; o personagem worker2 tem cerca de 2,1 de altura com o capacete.
   Toda peça nasce com a base em y = 0 e a frente virada para +z, salvo quando dito.
   IMPORTANTE: as placas e o caixote desenham texto em canvas; chame as funções DEPOIS de carregar a fonte
   do caso (FONTE em estilo.js), senão o texto sai na fonte padrão do navegador. */
import { THREE, T, B, addOutline, box, cyl, sph, lathe, grp, plane, ctex, fitText, FONT, rnd, setSeed } from '../../nucleo/core.js';
import { PALETA as C } from './estilo.js';
import * as A from './pecas.js';

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const at = (scene, o, x, y, z, ry = 0, s = 1) => { o.position.set(x, y, z); o.rotation.y = ry; o.scale.setScalar(s); scene.add(o); return o; };

/* ============================== TAKE 2: pátio ============================== */

/* Nuvem cartoon: dois "gomos" empilhados (o de cima menor e um pouco à frente), cada gomo feito de bolhas
   achatadas. Branco chapado (sem sombreamento, como na referência), contorno preto; o gomo de cima fica à
   frente para que o contorno dele cruze o de baixo, como no desenho da referência.
   largura ~ 1 unidade antes da escala; use scale para o tamanho no céu. */
export function nuvem(o = {}) {
  const g = new THREE.Group(); const mat = B(C.nuvem);
  const bolha = (x, y, z, rx, ry, rz) => { const m = new THREE.Mesh(new THREE.SphereGeometry(1, 32, 20), mat); m.scale.set(rx, ry, rz); m.position.set(x, y, z); addOutline(m, true); g.add(m); return m; };
  /* Branco chapado: a profundidade não aparece. Gomo de baixo todo no mesmo plano (borda de bolhas, sem
     linhas por dentro); gomo de cima à frente (z), para o contorno dele cruzar o gomo de baixo, como na
     referência; dois vincos curtos desenhados no gomo de baixo. */
  bolha(0.0, 0.2, 0, 0.46, 0.19, 0.12); bolha(-0.3, 0.17, 0, 0.21, 0.16, 0.1); bolha(0.32, 0.22, 0, 0.18, 0.16, 0.1);
  bolha(-0.08, 0.1, 0, 0.3, 0.1, 0.1); bolha(0.2, 0.31, 0, 0.22, 0.12, 0.1);
  /* gomo de cima: forma de pão, mais estreito, sobre a metade direita, com cintura embaixo */
  bolha(0.1, 0.6, 0.45, 0.3, 0.2, 0.08); bolha(-0.08, 0.66, 0.45, 0.14, 0.13, 0.08); bolha(0.28, 0.58, 0.45, 0.13, 0.16, 0.08);
  bolha(0.12, 0.43, 0.45, 0.27, 0.075, 0.08);
  const vinco = (pts) => { const c = new THREE.CatmullRomCurve3(pts.map(p => V(...p))); const m = new THREE.Mesh(new THREE.TubeGeometry(c, 12, 0.0035, 5, false), B("#15151c")); g.add(m); };
  vinco([[-0.02, 0.33, 0.3], [0.0, 0.26, 0.3], [0.05, 0.2, 0.3]]); vinco([[0.1, 0.3, 0.3], [0.14, 0.25, 0.3], [0.13, 0.19, 0.3]]);
  g.traverse(m => { if (m.isMesh) { m.castShadow = false; m.receiveShadow = false; } });
  if (o.semGomo) g.children.slice(5, 9).forEach(m => m.visible = false);
  return g;
}

/* Cone de trânsito: corpo laranja de 10 faces, ponta arredondada, base quadrada preta mais larga.
   altura total ~0,7 (altura do joelho do personagem). Sem faixa branca (não aparece na referência). */
export function coneTransito(h = 0.7) {
  const g = new THREE.Group();
  box(h * 0.86, 0.05, h * 0.86, C.coneBase, { parent: g, pos: [0, 0.025, 0], r: 0.012 });
  /* lathe de baixo para cima [I-06] */
  lathe([[h * 0.32, 0.045], [h * 0.31, 0.075], [h * 0.035, h - 0.025], [h * 0.015, h], [0, h]], C.cone, { parent: g, seg: 10 });
  return g;
}

/* textura de chapa ondulada: frisos verticais finos e escuros sobre cinza quente */
function chapaTex(w, h, passo = 0.12) {
  return ctex(256, 64, (x, W, H) => { x.fillStyle = C.chapa; x.fillRect(0, 0, W, H); for (let i = 0; i < 8; i++) { x.fillStyle = C.chapaFriso; x.fillRect(i * 32 + 22, 0, 3, H); x.fillStyle = 'rgba(255,255,255,0.10)'; x.fillRect(i * 32 + 4, 0, 6, H); } }, { rep: [w / (passo * 8), 1] });
}
/* Prédio alto de chapa ondulada: bloco cinza com frisos verticais em todas as faces, colunas de aço escuras nos
   cantos, beiral escuro no topo, bloco recuado mais alto em cima e janela de moldura branca na face -x.
   w (x), h (y), d (z). Base em y = 0, centro no meio da planta. */
export function predioChapa(w = 7, h = 8, d = 8, o = {}) {
  const g = new THREE.Group();
  const geo = new THREE.BoxGeometry(w, h, d);
  const side = (L) => T('#ffffff', { map: chapaTex(L, h) });
  const corpo = new THREE.Mesh(geo, [side(d), side(d), T(C.chapaBeiral), T(C.chapaBeiral), side(w), side(w)]); corpo.position.y = h / 2; corpo.castShadow = corpo.receiveShadow = true; addOutline(corpo, true); g.add(corpo);
  /* colunas nos cantos */
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) box(0.22, h + 0.05, 0.22, C.chapaColuna, { parent: g, pos: [sx * w / 2, (h + 0.05) / 2, sz * d / 2], r: 0.02 });
  /* beiral */
  box(w + 0.35, 0.32, d + 0.35, C.chapaBeiral, { parent: g, pos: [0, h + 0.1, 0], r: 0.03 });
  /* bloco recuado em cima */
  if (o.topo !== false) { const h2 = o.h2 ?? h * 0.35; const c2 = new THREE.Mesh(new THREE.BoxGeometry(w * 0.7, h2, d * 0.7), [side(d * 0.7), side(d * 0.7), T(C.chapaBeiral), T(C.chapaBeiral), side(w * 0.7), side(w * 0.7)]); c2.position.set(-w * 0.1, h + 0.26 + h2 / 2, -d * 0.1); c2.castShadow = true; addOutline(c2, true); g.add(c2); box(w * 0.7 + 0.25, 0.22, d * 0.7 + 0.25, C.chapaBeiral, { parent: g, pos: [-w * 0.1, h + 0.26 + h2, -d * 0.1], r: 0.02 }); }
  /* janelas de moldura branca na face -x */
  for (const zz of (o.janelas ?? [-d * 0.2, d * 0.25])) { box(0.06, 0.95, 1.25, C.white, { parent: g, pos: [-w / 2 - 0.03, 2.1, zz], r: 0.01 }); box(0.04, 0.78, 1.08, C.window, { parent: g, pos: [-w / 2 - 0.06, 2.1, zz], r: 0, out: false }); box(0.03, 0.05, 1.08, C.white, { parent: g, pos: [-w / 2 - 0.08, 2.1, zz], r: 0, out: false }); }
  /* faixa de base (rodapé de concreto) */
  box(w + 0.04, 0.25, d + 0.04, '#b9b2a8', { parent: g, pos: [0, 0.125, 0], r: 0, out: false });
  return g;
}
/* silo/tanque cilíndrico cinza-claro que aparece colado ao prédio na referência */
export function silo(r = 1.3, h = 7) { const g = new THREE.Group(); cyl(r, r, h, '#d9dad6', { parent: g, pos: [0, h / 2, 0], seg: 36 }); lathe([[r + 0.05, 0], [r * 0.6, 0.45], [0, 0.6]], '#bfc1bd', { parent: g, pos: [0, h, 0], seg: 36 }); return g; }

/* Caixote com texto estêncil: tampo de 4 tábuas (frisos escuros), laterais de 3 tábuas horizontais, quinas com
   friso escuro, texto no tampo (ao longo das tábuas) e numa lateral (+x). s = aresta. */
export function caixoteTexto(s = 0.62, texto = 'AMOSTRAS', o = {}) {
  const g = new THREE.Group(); const k = s * (o.h ?? 0.68);
  const tab = (n, vertical, txt, rot) => ctex(512, 512, (x, W, H) => {
    x.fillStyle = C.caixote; x.fillRect(0, 0, W, H);
    x.fillStyle = C.caixoteFriso; for (let i = 1; i < n; i++) { const p = i * W / n; if (vertical) x.fillRect(p - 4, 0, 8, H); else x.fillRect(0, p - 4, W, 8); }
    x.lineWidth = 14; x.strokeStyle = C.caixoteFriso; x.strokeRect(7, 7, W - 14, H - 14);
    if (txt) { x.save(); x.translate(W / 2, H / 2); x.rotate(rot || 0); x.fillStyle = C.caixoteTexto; x.globalAlpha = 0.9; x.textAlign = 'center'; x.textBaseline = 'middle'; const fs = fitText(x, txt, W * 0.6, 74); x.font = `800 ${fs}px ${FONT}`; x.fillText(txt, 0, 4); x.restore(); }
  });
  const topo = T('#ffffff', { map: tab(4, true, texto, Math.PI / 2) }), lado = T('#ffffff', { map: tab(2, false, null) }), ladoTxt = T('#ffffff', { map: tab(2, false, texto, 0) });
  /* texto no tampo e nas quatro laterais (a referência mostra o estêncil em mais de um lado) */
  const m = new THREE.Mesh(new THREE.BoxGeometry(s, k, s), [ladoTxt, ladoTxt, topo, lado, ladoTxt, ladoTxt]); m.position.y = k / 2; m.castShadow = m.receiveShadow = true; addOutline(m, true); g.add(m);
  g.userData.topo = k; return g;
}

/* ======================= TAKES 3 e 4: posto de segurança ======================= */

/* textura de ladrilho: um ladrilho por repetição, rejunte em duas bordas */
function ladrilhoTex(w, d, lado = 0.5) {
  return ctex(256, 256, (x, W, H) => { x.fillStyle = C.ladrilho; x.fillRect(0, 0, W, H); x.fillStyle = C.rejunte; x.fillRect(0, 0, W, 13); x.fillRect(0, 0, 13, H); }, { rep: [w / lado, d / lado] });
}
/* Piso de ladrilho cinza-claro com rejunte cinza. w (x) × d (z), centrado na origem. */
export function pisoLadrilho(w = 18, d = 12, lado = 0.5) {
  const g = new THREE.Group(); const m = plane(w, d, T('#ffffff', { map: ladrilhoTex(w, d, lado) }), { parent: g, rot: [-Math.PI / 2, 0, 0] }); m.receiveShadow = true; return g;
}
/* Faixa amarela pintada no chão (com contorno escuro nas bordas, como na referência), ao longo de x. */
export function faixaChao(len = 10, larg = 0.1) { const g = new THREE.Group(); box(len, 0.008, larg, C.faixaChao, { parent: g, pos: [0, 0.004, 0], r: 0, cast: false }); return g; }
/* Parede em dois tons: cinza-claro em cima, faixa azul-petróleo embaixo (altura `faixa`), linha escura entre as
   duas (o contorno). Plano da face em z = 0, espessura para trás (-z). */
export function paredeDoisTons(w = 18, h = 3.6, faixa = 1.15, o = {}) {
  const g = new THREE.Group(); const e = 0.12;
  box(w, faixa, e, o.corFaixa || C.paredeFaixa, { parent: g, pos: [0, faixa / 2, -e / 2], r: 0, cast: false });
  if (faixa < h) box(w, h - faixa, e, o.corAlta || C.paredeClara, { parent: g, pos: [0, faixa + (h - faixa) / 2, -e / 2], r: 0, cast: false });
  return g;
}
/* Teto liso cinza (aparece só no canto de cima nos planos altos). */
export function teto(w = 18, d = 12, cor = C.teto) { const g = new THREE.Group(); plane(w, d, T(cor, { side: THREE.DoubleSide }), { parent: g, rot: [Math.PI / 2, 0, 0] }); return g; }

/* Placa de parede: painel azul-marinho com espessura, filete branco por dentro da borda e letras brancas em
   negrito. Face em +z; o painel encosta na parede pela face de trás (z = 0). */
export function placaParede(texto = 'POSTO DE SEGURANÇA', w = 5.6, h = 0.62, o = {}) {
  const g = new THREE.Group(); const e = 0.06; const bg = o.bg || C.marinho, fg = o.fg || '#ffffff';
  box(w, h, e, bg, { parent: g, pos: [0, 0, e / 2], r: 0.008 });
  const W = 2048, H = Math.round(2048 * h / w);
  const tex = ctex(W, H, (x) => { x.fillStyle = bg; x.fillRect(0, 0, W, H); const b = H * 0.07; x.strokeStyle = fg; x.lineWidth = b * 0.55; x.strokeRect(b, b, W - 2 * b, H - 2 * b); x.fillStyle = fg; x.textAlign = 'center'; x.textBaseline = 'middle'; const fs = fitText(x, texto, W * 0.9, H * 0.68); x.font = `800 ${fs}px ${FONT}`; x.fillText(texto, W / 2, H * 0.53); });
  plane(w * 0.995, h * 0.99, T('#ffffff', { map: tex }), { parent: g, pos: [0, 0, e + 0.002], recv: false });
  return g;
}

/* Par de botas soltas do ladrão (take 4: em cima da mesa de inspeção, ao fundo). A bota é a MESMA do personagem
   (A.botaSolta de pecas.js, dona: Elementos/personagens), na mesma escala do ladrão dos takes 2 a 5 (worker2 com
   botaAlta e pernaExtra 0,4), então qualquer correção da bota vale aqui também. Em pé, bico para +x (como na
   referência, vista de frente), uma ao lado da outra ao longo de z. Origem no centro do par, sola em y = 0.
   o = opções da bota (padrão: { largo: true, k: escala do ladrão }). */
export function parDeBotas(o) {
  const op = o || { largo: true, k: A.worker2({ botaAlta: true, pernaExtra: 0.4, diamond: false }).userData.escala };
  const g = new THREE.Group(); g.userData.botas = [];
  for (const [dz, ry] of [[-0.12, -0.1], [0.12, 0.05]]) { const b = A.botaSolta(op); b.position.set(0, 0, dz); b.rotation.y = Math.PI / 2 + ry; g.add(b); g.userData.botas.push(b); }
  return g;
}

/* Meia branca do ladrão (take 4), com as proporções medidas no recorte meia_mao.png: cano alto e fino
   (comprimento ~3,3 x a largura, ~ o antebraço do guarda), ponta arredondada, faixa vermelha na boca.
   A estrutura é A.meia de pecas.js (origem na boca = ponto de pega, pendurada para -y); aqui só os parâmetros. */
export function meiaBranca(o = {}) { return A.meia({ comp: 0.54, raio: 0.082, ...o }); }

/* Mesa de aço de inspeção: tampo fino cinza-claro com aba frontal um pouco mais escura, quatro pernas finas
   quadradas cinza-escuras e travessa baixa. w (x) × d (z), altura h (topo do tampo).
   userData.topo = altura do tampo; userData.pontoBotas = posição local (no tampo) onde o par de botas fica;
   userData.pontoBandeja = posição local da bandeja. */
export function mesaAco(w = 1.5, d = 0.75, h = 0.92) {
  const g = new THREE.Group(); const t = 0.045;
  box(w, t, d, C.aco, { parent: g, pos: [0, h - t / 2, 0], r: 0.008 });
  box(w - 0.06, 0.08, d - 0.06, '#8e959f', { parent: g, pos: [0, h - t - 0.04, 0], r: 0.005 });
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) box(0.055, h - t, 0.055, C.acoPerna, { parent: g, pos: [sx * (w / 2 - 0.07), (h - t) / 2, sz * (d / 2 - 0.07)], r: 0.006 });
  g.userData.topo = h; g.userData.pontoBotas = V(w * 0.22, h, -d * 0.12); g.userData.pontoBandeja = V(-w * 0.05, h, 0);
  return g;
}
/* Bandeja rasa azul (fundo + quatro bordas). Base em y = 0. */
export function bandejaAzul(w = 0.55, d = 0.4, h = 0.035) {
  const g = new THREE.Group(); const e = 0.022;
  box(w, 0.015, d, C.bandeja, { parent: g, pos: [0, 0.0075, 0], r: 0.004 });
  for (const s of [-1, 1]) { box(w, h, e, C.bandeja, { parent: g, pos: [0, h / 2, s * (d / 2 - e / 2)], r: 0.006 }); box(e, h, d, C.bandeja, { parent: g, pos: [s * (w / 2 - e / 2), h / 2, 0], r: 0.006 }); }
  return g;
}
/* Poste de fila: base em disco, haste cinza metálica, topo arredondado. h = altura do topo. */
export function posteFila(h = 1.0) {
  const g = new THREE.Group();
  /* base baixa (quase não aparece na referência), haste grossa e topo arredondado */
  lathe([[0.085, 0], [0.085, 0.02], [0.05, 0.035], [0, 0.035]], C.poste, { parent: g, seg: 28 });
  cyl(0.046, 0.046, h - 0.06, C.poste, { parent: g, pos: [0, 0.03 + (h - 0.06) / 2, 0], seg: 20 });
  sph(0.046, C.poste, { parent: g, pos: [0, h - 0.03, 0], seg: 20, seg2: 10, theta: Math.PI / 2 });
  g.userData.topo = h; return g;
}
/* Fila: postes nos pontos [[x, z], ...] e corda/fita vermelha grossa ligando cada par vizinho, presa logo abaixo
   do topo (quase reta, como na referência). ramos = [[i, j], ...] liga pares extras. */
export function filaComCorda(pontos, o = {}) {
  const g = new THREE.Group(); const h = o.h ?? 1.0, yc = h - 0.07;
  pontos.forEach(([x, z]) => { const p = posteFila(h); p.position.set(x, 0, z); g.add(p); });
  const pares = []; for (let i = 0; i + 1 < pontos.length; i++) pares.push([i, i + 1]); (o.ramos || []).forEach(r => pares.push(r));
  for (const [i, j] of pares) { const a = V(pontos[i][0], yc, pontos[i][1]), b = V(pontos[j][0], yc, pontos[j][1]); const m = a.clone().lerp(b, 0.5); m.y -= 0.008 * a.distanceTo(b);
    const c = new THREE.CatmullRomCurve3([a, m, b]); const t = new THREE.Mesh(new THREE.TubeGeometry(c, 16, 0.032, 10, false), T(C.corda)); t.castShadow = true; addOutline(t); g.add(t); }
  return g;
}
/* Porta de moldura azul na parede (face em +z, encostada em z = 0). */
export function portaAzul(w = 1.1, h = 2.3) {
  const g = new THREE.Group(); const f = 0.09;
  box(w + 2 * f, h + f, 0.08, C.porta, { parent: g, pos: [0, (h + f) / 2, 0.04], r: 0.01 });
  box(w, h, 0.05, '#6b93b5', { parent: g, pos: [0, h / 2, 0.085], r: 0.008 });
  box(0.05, 0.22, 0.05, '#c9ced6', { parent: g, pos: [w / 2 - 0.12, h * 0.46, 0.13], r: 0.01 });
  return g;
}
/* Banco: tampo de tábuas sobre pernas de metal escuras e saia de madeira. ao longo de x.
   o.tampo / o.faixa / o.saia mudam as cores (o vestiário tem um banco de tampo claro e outro de madeira com faixa vermelha). */
export function banco(len = 1.6, o = {}) {
  const g = new THREE.Group(); const h = o.h ?? 0.48, d = o.d ?? 0.4;
  const tampo = o.tampo || C.madeira, faixa = o.faixa || null, saia = o.saia || C.madeiraEsc;
  if (faixa) { box(len, 0.055, d * 0.45, tampo, { parent: g, pos: [0, h - 0.0275, -d * 0.27], r: 0.01 }); box(len, 0.055, d * 0.12, faixa, { parent: g, pos: [0, h - 0.0275, d * 0.03], r: 0.005 }); box(len, 0.055, d * 0.36, tampo, { parent: g, pos: [0, h - 0.0275, d * 0.3], r: 0.01 }); }
  else box(len, 0.06, d, tampo, { parent: g, pos: [0, h - 0.03, 0], r: 0.01 });
  /* saia de tábua rente à frente do tampo (aparece como faixa grossa embaixo do tampo) */
  box(len - 0.02, 0.13, d - 0.01, saia, { parent: g, pos: [0, h - 0.06 - 0.065, 0], r: 0.008 });
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) box(0.045, h - 0.06, 0.045, '#4a4f58', { parent: g, pos: [sx * (len / 2 - 0.08), (h - 0.06) / 2, sz * (d / 2 - 0.06)], r: 0.006 });
  return g;
}

/* Rótulo de tela (REVISTA e os outros rótulos do vídeo): NÃO é objeto da cena. Na referência ele fica parado na
   tela enquanto a câmera anda (mesma posição e tamanho, sem perspectiva), então é desenho 2D por cima do quadro.
   Chame dentro do `depois` de quadro(): desenharRotulo(ctx, W, H, 'REVISTA', u), u de 0 a 1 = entrada
   (cresce de 35% a 100% com leve passada de 106%; u <= 0 não desenha).
   Visual [decisão do caso, medido em quadro cheio 720 × 1280 aos 7,5, 59,0, 60,8, 74,0 e 95,5 s]: SEM caixa;
   letras brancas Poppins 800 com contorno vermelho grosso de cantos redondos (cerca de 1% da largura do quadro de
   cada lado), uma borda vermelho-escura fina por fora do contorno e um fio vermelho-escuro fino na beira das letras.
   Altura das letras (maiúsculas) cerca de 2,8% da altura do quadro; altura total com o contorno cerca de 4%.
   o.x, o.y = centro em fração do quadro (padrão 45,6% e 17,5%: o REVISTA do take 3); o.altura = tamanho da fonte
   em fração da altura do quadro, dividido por 0,98 (padrão 0,041, o mesmo de antes: os takes que já passavam
   altura continuam com letras do mesmo tamanho); o.cor = vermelho do contorno; o.borda = vermelho-escuro. */
export function desenharRotulo(ctx, W, H, texto = 'REVISTA', u = 1, o = {}) {
  if (u <= 0) return; u = Math.min(1, u);
  const s = u < 0.7 ? 0.35 + (1.06 - 0.35) * (u / 0.7) : 1.06 - 0.06 * ((u - 0.7) / 0.3);
  const cx = W * (o.x ?? 0.456), cy = H * (o.y ?? 0.175), fs = H * (o.altura ?? 0.041) * 0.98;
  const cont = fs * 0.13, borda = Math.max(1, fs * 0.03), fio = Math.max(0.6, fs * 0.022);
  ctx.save(); ctx.translate(cx, cy); ctx.scale(s, s);
  ctx.font = `800 ${fs}px ${o.fonte || 'Poppins'}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round'; ctx.lineCap = 'round';
  const y = fs * 0.05;
  ctx.lineWidth = 2 * (cont + borda); ctx.strokeStyle = o.borda || C.rotuloBorda; ctx.strokeText(texto, 0, y);
  ctx.lineWidth = 2 * cont; ctx.strokeStyle = o.cor || C.rotulo; ctx.strokeText(texto, 0, y);
  ctx.lineWidth = 2 * fio; ctx.strokeStyle = o.borda || C.rotuloBorda; ctx.strokeText(texto, 0, y);
  ctx.fillStyle = '#ffffff'; ctx.fillText(texto, 0, y);
  ctx.restore();
}

/* Linhas de mau cheiro: traços verdes ondulados, chapados, sem contorno, que sobem e ondulam. Desenham POR CIMA
   de tudo (depthTest desligado), como na referência, onde passam na frente do rosto do guarda.
   Ficam no plano XY local do grupo: a cada quadro copie o quaternion da câmera no grupo (billboard) [I-06].
   Interface: userData.t(tempo) — tempo em s desde que o cheiro começou (< 0 esconde). Cada linha cresce de
   baixo para cima em ~0,35 s e a onda corre para cima sem parar. userData.alpha(a) muda a opacidade (0 a 1).
   Base do grupo = de onde o cheiro sai (a meia); as linhas sobem até ~1 unidade acima. */
export function linhasCheiro(o = {}) {
  const g = new THREE.Group(); const mat = new THREE.MeshBasicMaterial({ color: o.cor || C.cheiro, depthTest: false, depthWrite: false, transparent: true });
  const L = o.linhas || [ /* x0, y0, comprimento, amplitude, comprimento de onda, fase, atraso */
    [-0.34, 0.45, 0.62, 0.075, 0.36, 0.0, 0.08], [0.02, 0.0, 0.95, 0.06, 0.4, 1.6, 0.0], [0.24, 0.5, 0.55, 0.07, 0.34, 3.1, 0.15]];
  const raio = o.raio ?? 0.022;
  const linhas = L.map(p => { const m = new THREE.Mesh(new THREE.BufferGeometry(), mat); m.renderOrder = 60; m.frustumCulled = false; g.add(m); return { m, p }; });
  const fazer = (tempo) => {
    for (const { m, p } of linhas) { const [x0, y0, comp, amp, lam, fase, atraso] = p; const tt = tempo - atraso; m.visible = tt > 0; if (!m.visible) continue;
      const cres = Math.min(1, tt / 0.35), sobe = Math.min(0.18, tt * 0.12); const n = 28, pts = [];
      for (let i = 0; i <= n; i++) { const u = i / n * cres, y = y0 + sobe + u * comp; pts.push(V(x0 + amp * Math.sin((y / lam) * Math.PI * 2 - tt * 7 + fase) * (0.6 + 0.4 * u), y, 0)); }
      m.geometry.dispose(); m.geometry = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 40, raio, 6, false); }
  };
  g.userData.t = fazer; g.userData.alpha = (a) => { mat.opacity = a; }; fazer(o.tempo ?? 1.0);
  return g;
}

/* ============================== TAKE 5: vestiário ============================== */

/* textura da porta do armário: frisos de ventilação em cima e embaixo, puxador vertical claro */
const ARM_TEX = () => ctex(256, 1024, (x, W, H) => {
  x.fillStyle = C.armario; x.fillRect(0, 0, W, H);
  x.fillStyle = '#2f5677'; for (let i = 0; i < 6; i++) { x.fillRect(W * 0.18, H * (0.07 + i * 0.036), W * 0.6, H * 0.018); x.fillRect(W * 0.18, H * (0.75 + i * 0.036), W * 0.6, H * 0.017); }
  x.fillStyle = C.puxador; x.fillRect(W * 0.78, H * 0.44, W * 0.07, H * 0.075);
});
/* Armário metálico individual: corpo azul-médio, porta com frisos (textura), contorno azul-escuro.
   w (x), h (y), d (z); frente em +z. */
export function armario(w = 0.37, h = 2.3, d = 0.5) {
  const g = new THREE.Group(); const porta = T('#ffffff', { map: ARM_TEX() }), corpo = T(C.armario);
  const m = new THREE.Mesh(new THREE.BoxGeometry(w - 0.02, h, d), [corpo, corpo, T('#4a6f8c'), corpo, porta, corpo]); m.position.y = h / 2; m.castShadow = m.receiveShadow = true; addOutline(m, true); g.add(m);
  return g;
}
/* Fileira de n armários lado a lado ao longo de x (centrada), com rodapé escuro. */
export function fileiraArmarios(n = 12, o = {}) {
  const g = new THREE.Group(); const w = o.w ?? 0.37, h = o.h ?? 2.3, d = o.d ?? 0.5;
  for (let i = 0; i < n; i++) { const a = armario(w, h, d); a.position.x = (i - (n - 1) / 2) * w; g.add(a); }
  box(n * w, 0.025, d + 0.02, C.armarioEsc, { parent: g, pos: [0, h + 0.0125, 0], r: 0, out: false });
  g.userData.largura = n * w; g.userData.altura = h; return g;
}
/* Placa "SORRIA!": placa branca com borda azul-marinho, título grande e linha menor embaixo, levemente torta.
   Face em +z; encosta na parede pela face de trás. */
export function placaSorria(titulo = 'SORRIA!', linha = 'VOCÊ ESTÁ SENDO FILMADO', w = 0.95, h = 0.77, o = {}) {
  const g = new THREE.Group(); const e = 0.03;
  box(w, h, e, C.placaBranca, { parent: g, pos: [0, 0, e / 2], r: 0.006 });
  const W = 1024, H = Math.round(1024 * h / w);
  const tex = ctex(W, H, (x) => { x.fillStyle = C.placaBranca; x.fillRect(0, 0, W, H); const b = W * 0.034; x.strokeStyle = C.placaBorda; x.lineWidth = W * 0.032; x.strokeRect(b, b, W - 2 * b, H - 2 * b);
    x.fillStyle = C.placaBorda; x.textAlign = 'center'; x.textBaseline = 'middle';
    let fs = fitText(x, titulo, W * 0.7, H * 0.32); x.font = `800 ${fs}px ${FONT}`; x.fillText(titulo, W / 2, H * 0.28);
    fs = fitText(x, linha, W * 0.88, H * 0.13, 800); x.font = `800 ${fs}px ${FONT}`; x.fillText(linha, W / 2, H * 0.68); });
  plane(w * 0.998, h * 0.998, T('#ffffff', { map: tex }), { parent: g, pos: [0, 0, e + 0.002], recv: false });
  g.rotation.z = o.inclinacao ?? -0.06; return g;
}

/* ============================== AMBIENTES MONTADOS ============================== */
/* Cada função monta o cenário completo do take na cena e devolve { pecas, marcas }:
   pecas = referências às peças (para animar ou consultar), marcas = posições de referência para Câmera e
   Atuação (onde cada personagem fica, para onde olha). o.luzes = false não cria as luzes. */

function luzesInterior(scene, alvo = V(0, 0, 2)) {
  scene.add(new THREE.HemisphereLight('#ffffff', '#9aa3ad', 1.55));
  const sol = new THREE.DirectionalLight('#ffffff', 1.5); sol.position.set(alvo.x + 3, 6.5, alvo.z + 9); sol.target.position.copy(alvo); sol.castShadow = true; sol.shadow.mapSize.set(2048, 2048);
  Object.assign(sol.shadow.camera, { left: -9, right: 9, top: 9, bottom: -9, near: 1, far: 30 }); sol.shadow.bias = -0.0005; scene.add(sol, sol.target); return sol;
}

/* Posto de segurança (takes 3 e 4). Parede do fundo em z = 0 (face para +z), sala de x = -9 a 9 e z = 0 a 12,
   pé-direito PD (4,8). A referência usa lente aberta (campo de visão vertical ~58 a 62 graus) nos interiores. Fila parada ao longo de x, de frente para a parede (todos olham para -z), menos o ladrão,
   que fica de frente para a câmera (+z) com o guarda à frente dele. */
export function ambientePostoSeguranca(scene, o = {}) {
  if (o.luzes !== false) luzesInterior(scene, V(-1, 0, 2));
  scene.background = new THREE.Color(C.paredeClara);
  const p = {}; const PD = o.peDireito ?? 4.8, PY = o.placaY ?? 4.2;
  p.piso = at(scene, pisoLadrilho(18, 12, 0.5), 0, 0, 6);
  p.parede = at(scene, paredeDoisTons(18, PD, 1.15), 0, 0, 0);
  p.paredeEsq = at(scene, paredeDoisTons(12, PD, 1.15), -9, 0, 6, Math.PI / 2);
  p.paredeDir = at(scene, paredeDoisTons(12, PD, 1.15), 9, 0, 6, -Math.PI / 2);
  p.teto = at(scene, teto(18, 12), 0, PD, 6);
  /* placa alta (centro em PY; base em PY - 0,325): na referência, no plano aberto do take 4 (1,2 s), com o ladrão
     do capacete aos pés, só a borda de baixo da placa entra pelo topo; no take 3 (0 s) ela fica no alto, cortada
     na lateral [CASO.md: placas em português, cortadas onde a referência corta] */
  p.placa = at(scene, placaParede('POSTO DE SEGURANÇA', 5.45, 0.65), -1.97, PY, 0);
  p.porta = at(scene, portaAzul(1.0, 2.3), 1.5, 0, 0);
  p.banco = at(scene, banco(1.3, { h: 0.5 }), 3.1, 0, 0.3);
  p.faixas = [1.85, 3.2].map(z => at(scene, faixaChao(18, 0.1), 0, 0, z));
  p.mesaRevista = at(scene, mesaAco(), -0.95, 0, 0.75);   /* fica vazia no take 3; recebe as botas no take 4 */
  p.mesaBandeja = at(scene, mesaAco(), 0.2, 0, 1.5);
  p.bandeja = bandejaAzul(); p.bandeja.position.copy(p.mesaBandeja.userData.pontoBandeja).add(p.mesaBandeja.position); p.bandeja.rotation.y = 0.06; scene.add(p.bandeja);
  p.filaFrente = at(scene, filaComCorda([[-0.7, 3.35], [0.5, 3.35], [1.7, 3.35], [2.9, 3.35]], { h: 1.0 }), 0, 0, 0);
  p.filaFundo = at(scene, filaComCorda([[1.05, 1.75], [2.3, 1.75], [3.55, 1.75]], { h: 1.0 }), 0, 0, 0);
  const botas = p.mesaRevista.userData.pontoBotas.clone().add(p.mesaRevista.position);
  /* o.botas = true: par de botas soltas do ladrão em cima da mesaRevista (estado do mundo no take 4; no take 3 a
     mesa está vazia). */
  p.botas = null;
  if (o.botas) { p.botas = parDeBotas(o.opBota); p.botas.position.copy(botas); scene.add(p.botas); }
  return { pecas: p, marcas: {
    ladrao: { pos: V(-3.2, 0, 3.7), olha: '+z' }, guarda: { pos: V(-2.5, 0, 4.25), olha: '-x e um pouco -z (de perfil, virado para o ladrão; rotation.y ~ -PI/2 - 0,6)', notaT03: 'no take 3 fica à frente dele, em (-3,15; 0; 4,45), olhando -z' },
    camisaMarrom: { pos: V(0.75, 0, 2.45), olha: '-z (mãos no tampo da mesaBandeja, y = 0,92)' },
    capaceteBranco: { pos: V(-0.3, 0, 2.55), olha: '-z' },
    botasNaMesa: { pos: botas, nota: 'sola das botas em y = 0,92 (tampo da mesaRevista); par lado a lado ao longo de x' },
    camT03: { pos: V(2.2, 2.1, 5.6), alvo: V(-0.5, 1.5, 0.9), fov: 58, nota: 'aprox. o quadro de 0 s do take 3: placa inteira no alto, cortada só na lateral esquerda' },
    camT04: { pos: V(-3.4, 1.2, 7.0), alvo: V(-2.85, 1.0, 3.6), fov: 54, nota: 'aprox. o quadro de 1,2 s do take 4: ladrão do capacete aos pés, guarda à direita e mais perto, só a borda de baixo da placa no topo, botas na mesa à direita do guarda' },
  } };
}

/* Vestiário (take 5). Parede do fundo em z = 0, fileira de 22 armários de 0,37 (frente em z = 0,51) de x = -4,1 a 4,1,
   dois bancos à frente, placa no alto acima do ladrão, pé-direito 4,4. */
export function ambienteVestiario(scene, o = {}) {
  if (o.luzes !== false) luzesInterior(scene, V(0, 0, 1.5));
  scene.background = new THREE.Color(C.paredeClara);
  const p = {};
  p.piso = at(scene, pisoLadrilho(14, 10, 0.5), 0, 0, 5);
  p.parede = at(scene, paredeDoisTons(14, 4.4, 4.4, { corFaixa: C.paredeClara }), 0, 0, 0);
  p.teto = at(scene, teto(14, 10), 0, 4.4, 5);
  p.armarios = at(scene, fileiraArmarios(22), 0, 0, 0.26);
  p.placa = at(scene, placaSorria('SORRIA!', 'VOCÊ ESTÁ SENDO FILMADO', 1.25, 1.02), 0.0, 3.53, 0); p.placa.rotation.z = -0.06;
  p.bancoEsq = at(scene, banco(1.8, { tampo: C.bancoClaro, saia: C.madeira }), -1.9, 0, 1.0);
  p.bancoDir = at(scene, banco(1.8, { tampo: C.madeira, faixa: C.bancoFaixa, saia: C.madeiraEsc }), 1.9, 0, 1.0);
  return { pecas: p, marcas: {
    ladrao: { pos: V(0, 0, 1.75), olha: '+z' },
    camT05: { pos: V(0.05, 1.5, 4.3), alvo: V(0.0, 1.45, 0), fov: 62, nota: 'aprox. o quadro de 0,6 s do take 5; o empurrão vai até z ~ 2,7' },
  } };
}

/* Pátio do take 2 (montado com as peças já aprovadas de pecas.js + as novas). Caixote "AMOSTRAS" na origem.
   O ladrão vem de -z andando para +z (na direção da câmera), apoia a bota no caixote e depois continua para +z,
   saindo pelo pórtico "SAÍDA" (a câmera passa para trás dele). No quadro de 0 s (câmera olhando para -z):
   esteira com corrimão amarelo à esquerda, em diagonal para o fundo; prédio de chapa ao fundo à direita, com
   silo e torre de luz; cones e o segundo trabalhador em frente ao prédio; oficina pequena ao fundo à esquerda.
   o.pedras = false não põe pedras na esteira (elas ficam em pecas.pedras para o sistema da esteira). */
export function ambientePatio(scene, o = {}) {
  scene.background = new THREE.Color(A.C.sky);
  if (o.luzes !== false) { scene.add(new THREE.HemisphereLight('#ffffff', '#c9a27e', 1.55)); const sun = new THREE.DirectionalLight('#fff4e2', 2.1); sun.position.set(10, 22, 12); sun.target.position.set(0, 0, -3); sun.castShadow = true; sun.shadow.mapSize.set(4096, 4096); Object.assign(sun.shadow.camera, { left: -24, right: 24, top: 24, bottom: -24, near: 1, far: 80 }); sun.shadow.bias = -0.0006; scene.add(sun, sun.target); }
  const p = {};
  const gnd = new THREE.Mesh(new THREE.PlaneGeometry(400, 400), T(A.C.sand)); gnd.rotation.x = -Math.PI / 2; gnd.receiveShadow = true; scene.add(gnd); p.chao = gnd;
  p.caixote = at(scene, caixoteTexto(0.62, 'AMOSTRAS'), 0, 0, 0, 0.35);
  /* esteira (sem corrimão alto, como na referência): de (-1,75; 3,2) até (-0,35; -12), em diagonal para o fundo à direita */
  const e0 = V(-1.75, 0, 3.2), e1 = V(-0.35, 0, -12), ec = e0.clone().lerp(e1, 0.5), elen = e0.distanceTo(e1);
  p.esteira = at(scene, A.conveyor2(elen, false), ec.x, 0, ec.z, Math.atan2(-(e1.z - e0.z), e1.x - e0.x));
  p.pedras = [];
  if (o.pedras !== false) { setSeed(11); for (let i = 0; i < 48; i++) { const u = 0.4 + rnd() * 0.6, r = 0.06 + rnd() * 0.05; const k = A.rock(r, A.C.rock, i + 90); const q = e0.clone().lerp(e1, u); const lat = (rnd() - 0.5) * 0.6; k.position.set(q.x + lat * 0.98, 1.08 + r * 0.7, q.z + lat * 0.15); k.rotation.set(rnd() * 3, rnd() * 3, 0); scene.add(k); p.pedras.push(k); } }
  p.predio = at(scene, predioChapa(7, 8, 8), 4.0, 0, -14.5);
  p.silo = at(scene, silo(1.0, 5.2), 1.0, 0, -19.6);
  p.torreLuz = at(scene, A.lightTower2(5), 1.0, 8.26, -10.9);
  p.oficina = at(scene, A.office2(4, 2.4, 2.6, 2), -8.5, 0, -17, 0.15);
  p.placaOficina = at(scene, placaParede('OFICINA', 1.3, 0.32, { bg: '#2c3340' }), -8.3, 2.0, -15.7, 0.15);
  p.cones = [[0.85, -3.6], [1.45, -4.8], [-1.3, 4.6], [-0.9, 5.6]].map(([x, z], i) => at(scene, coneTransito(0.7), x, 0, z, i * 0.4));
  p.nuvens = [[-5.4, 8.0, -30, 4], [-10.8, 7.0, -32, 3.2], [3, 12, 34, 4.5], [-8, 11, 36, 3.5]].map(([x, y, z, s]) => at(scene, nuvem(), x, y, z, z > 0 ? Math.PI : 0, s));
  /* saída, atrás da câmera do início */
  p.cerca = [4.5, 8.5].map(z => at(scene, A.meshFence2(4, 2.6), 2.3, 0, z, Math.PI / 2));
  p.portico = at(scene, A.portal(3.4, 3.6), 0.3, 0, 11, Math.PI);
  p.placaSaida = at(scene, A.postSign('SAÍDA', 1.8, 0.5, { h: 3.15 }), 0.3, 0, 10.9, Math.PI);
  p.guarita = at(scene, A.guardhouse2(), -3.2, 0, 8.2, Math.PI + 0.2);
  p.escritorio = at(scene, A.office2(9, 2.6, 3, 6), -0.5, 0, 17.5, Math.PI);
  /* morros só do lado da saída (+z): no quadro de 0 s a referência mostra céu até o horizonte */
  p.morros = [at(scene, A.hill2(70, 9), -25, 0, 85, Math.PI), at(scene, A.hill2(60, 7), 30, 0, 95, Math.PI)];
  return { pecas: p, marcas: {
    ladraoInicio: { pos: V(-0.1, 0, -3.2), olha: '+z' }, botaNoCaixote: { pos: V(0, p.caixote.userData.topo, 0), nota: 'tampo do caixote em y = 0,42' },
    ladraoFim: { pos: V(0.3, 0, 6.5), olha: '+z (de costas para a câmera)' },
    segundoTrabalhador: { pos: V(1.5, 0, -8.6), anda: '+x, sai pela direita' },
    camT02: { pos: V(0.3, 1.25, 2.7), alvo: V(-0.1, 1.15, -6), fov: 40, nota: 'aprox. o quadro de 0 s do take 2' },
  } };
}

/* Cenários, objetos e gráficos de tela dos takes 37 a 52 do caso mina-diamante (papel Elementos).
   Unidades: 1 = 1 m; o ladrão (worker2) tem cerca de 2,1 de altura com o capacete. Toda peça nasce com a base
   em y = 0 e a frente virada para +z, salvo quando dito. Cores em t37_PALETA (estilo.js).
   Personagens (comprador idoso, comprador de chapéu-coco, ladrão disfarçado com a lupa, guarda, gota de suor) são
   do papel Elementos (personagens). O carro-forte e a lâmpada de ideia nascem nos takes 36 e 22 e são do papel
   Elementos (takes 21 a 36): os ambientes daqui recebem esses construtores por parâmetro, sem substituto.
   IMPORTANTE: placas, etiqueta, monitor, gravação e balão desenham texto em canvas; chame as funções DEPOIS de
   carregar a fonte do caso (FONTE em estilo.js).
   Peças com plano voltado para a câmera (etiqueta, sinal de conferido) vêm com userData.billboard = true: a cena
   copia o quaternion da câmera nelas a cada quadro [I-06]. */
import { THREE, T, B, RAMP, addOutline, box, cyl, sph, lathe, torus, grp, plane, ctex, fitText, FONT, sign, rnd, setSeed } from '../../nucleo/core.js';
import { PALETA as C0, t37_PALETA as C } from './estilo.js';
import * as A from './pecas.js';

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const at = (parent, o, x, y, z, ry = 0, s = 1) => { o.position.set(x, y, z); o.rotation.y = ry; o.scale.setScalar(s); parent.add(o); return o; };
/* barra cilíndrica entre dois pontos */
function barra(a, b, r, cor, o = {}) {
  const pa = V(...a), pb = V(...b), L = pa.distanceTo(pb);
  const m = cyl(r, r, L, cor, { seg: o.seg || 8, out: o.out });
  m.position.copy(pa).lerp(pb, 0.5); m.quaternion.setFromUnitVectors(V(0, 1, 0), pb.clone().sub(pa).normalize());
  if (o.parent) o.parent.add(m); return m;
}
/* placa de texto do núcleo sem receber sombra na face (a moldura logo atrás fazia pintas de sombra) */
const placa = (...a) => { const p = sign(...a); p.face.receiveShadow = false; return p; };
const rr = (x, X, Y, W, H, R) => { x.beginPath(); x.moveTo(X + R, Y); x.arcTo(X + W, Y, X + W, Y + H, R); x.arcTo(X + W, Y + H, X, Y + H, R); x.arcTo(X, Y + H, X, Y, R); x.arcTo(X, Y, X + W, Y, R); x.closePath(); };

/* Textos de cena em português [decisão do caso]. Os rótulos de tela usam desenharRotulo de pecas_cenarios.js. */
export const TEXTOS = {
  sede: 'SEDE', lapidacao: 'LAPIDAÇÃO', joalheria: 'JOALHERIA', id: 'ID 2194731', numero: '2194731',
  gravado: ['Nº', '2194731'], scan: 'SCANNER 3D', laser: 'SÉRIE A LASER', telaSerie: 'SÉRIE', telaConfere: 'CONFERE ✓',
  telaSemSerie: ['SEM', 'SÉRIE'], balao: 'Boa tentativa.',
};
/* posição dos rótulos de tela (desenharRotulo: x, y = centro em fração do quadro), medidas nas grades */
export const ROTULOS = {
  t37: { texto: TEXTOS.sede, x: 0.5, y: 0.176, entra: 0.1, sai: 1.45 },
  t47: { texto: TEXTOS.scan, x: 0.48, y: 0.172, entra: 2.2, sai: 3.5 },
  t48: { texto: TEXTOS.laser, x: 0.5, y: 0.175, entra: 0.5, sai: 1.8 },
};

/* =============================== MAPA (takes 37 e 51) =============================== */

/* Faixa ao longo de um caminho no chão (estrada, rota amarela, rastro azul-ciano).
   pts = [[x, z], ...]; largura em m; textura repetida a cada `rep` m ao longo do caminho.
   userData: comprimento; ate(s) mostra só os primeiros s metros (o sistema de rota pinta a partir da traseira do
   veículo); ponto(s) -> { pos, dir, ang } no eixo do caminho (ang = rotation.y para quem olha +z andar na faixa). */
export function faixaCaminho(pts, largura, textura, o = {}) {
  const P = pts.map(p => new THREE.Vector2(p[0], p[1])); const passo = o.passo ?? 0.4, rep = o.rep ?? 6, y = o.y ?? 0.02;
  const nrm = i => { const t = P[i + 1].clone().sub(P[i]).normalize(); return new THREE.Vector2(-t.y, t.x); };
  const S = []; let d = 0;
  for (let i = 0; i < P.length - 1; i++) {
    const a = P[i], b = P[i + 1], L = a.distanceTo(b), n = nrm(i), k = Math.max(1, Math.ceil(L / passo));
    for (let j = 0; j < k; j++) { let nn = n, m = 1; if (j === 0 && i > 0) { nn = nrm(i - 1).add(n).normalize(); m = 1 / Math.max(0.35, nn.dot(n)); } S.push({ p: a.clone().lerp(b, j / k), n: nn, m, d: d + L * j / k }); }
    d += L;
  }
  S.push({ p: P[P.length - 1].clone(), n: nrm(P.length - 2), m: 1, d });
  const pos = [], uv = [], nor = [], idx = [];
  S.forEach((s, i) => { const h = largura / 2 * s.m; pos.push(s.p.x + s.n.x * h, y, s.p.y + s.n.y * h, s.p.x - s.n.x * h, y, s.p.y - s.n.y * h); uv.push(0, s.d / rep, 1, s.d / rep); nor.push(0, 1, 0, 0, 1, 0); if (i < S.length - 1) { const a = 2 * i; idx.push(a, a + 2, a + 1, a + 1, a + 2, a + 3); } });
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setIndex(idx);
  const mat = textura.isMaterial ? textura : new THREE.MeshToonMaterial({ map: textura, gradientMap: RAMP, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -(o.camada ?? 1), polygonOffsetUnits: -(o.camada ?? 1) });
  const m = new THREE.Mesh(g, mat); m.receiveShadow = true;
  m.userData.comprimento = d;
  m.userData.ate = (s) => { let k = 0; while (k < S.length - 1 && S[k + 1].d <= s + 1e-6) k++; g.setDrawRange(0, k * 6); };
  m.userData.ponto = (s) => { s = Math.max(0, Math.min(d, s)); let acc = 0; for (let i = 0; i < P.length - 1; i++) { const L = P[i].distanceTo(P[i + 1]); if (s <= acc + L || i === P.length - 2) { const u = (s - acc) / L, q = P[i].clone().lerp(P[i + 1], u), t = P[i + 1].clone().sub(P[i]).normalize(); return { pos: V(q.x, 0, q.y), dir: V(t.x, 0, t.y), ang: Math.atan2(t.x, t.y) }; } acc += L; } };
  return m;
}
/* texturas das faixas: borda escura, miolo e tracejado central (u = largura, v = comprimento) */
function texFaixa(miolo, traco, borda, o = {}) {
  const t = ctex(128, 256, (x, w, h) => { x.fillStyle = borda; x.fillRect(0, 0, w, h); const b = w * (o.borda ?? 0.07); x.fillStyle = miolo; x.fillRect(b, 0, w - 2 * b, h); if (traco) { x.fillStyle = traco; x.fillRect(w / 2 - w * 0.035, 0, w * 0.07, h * 0.45); } });
  t.wrapS = THREE.ClampToEdgeWrapping; t.wrapT = THREE.RepeatWrapping; return t;
}
/* Estrada: asfalto cinza com tracejado branco e borda escura. */
export function estrada(pts, o = {}) { return faixaCaminho(pts, o.largura ?? 3.2, texFaixa(C.asfalto, C.tracejado, C.asfaltoBorda), { camada: 1, y: 0.06, ...o }); }
/* Rota amarela (take 37): faixa amarela DENTRO da estrada percorrida, mais estreita que ela (0,62 da largura da
   estrada, como na referência: asfalto cinza à vista dos dois lados), sem borda, com traços escuros por dentro.
   Siga os mesmos pts da estrada que ela pinta. Use ate(s). */
export function rotaAmarela(pts, o = {}) { const m = faixaCaminho(pts, o.largura ?? 2.0, texFaixa(C.rota, C.rotaTraco, C.rota, { borda: 0 }), { camada: 2, y: 0.12, ...o }); m.userData.ate(0); return m; }
/* Rastro azul-ciano (take 51): mesma largura da rota amarela, por cima dela onde houver, dentro da estrada. Use ate(s). */
export function rastroCiano(pts, o = {}) { const m = faixaCaminho(pts, o.largura ?? 2.05, texFaixa(C.rastro, C.rastroTraco, C.rastroBorda, { borda: 0.05 }), { camada: 3, y: 0.18, ...o }); m.userData.ate(0); return m; }

/* Chão do mapa: areia com pintas que vira grama perto da cidade, com buraco redondo para a cava.
   o.tam = lado (m); o.centro = [x, z]; o.buraco = { x, z, r }; o.transicao = [[x, z] areia, [x, z] grama]. */
export function chaoMapa(o = {}) {
  const S = o.tam ?? 320, [cx, cz] = o.centro ?? [40, -50], N = 2048, x0 = cx - S / 2, z0 = cz - S / 2;
  const cv = (x, z) => [(x - x0) / S * N, (z - z0) / S * N];
  const [a, b] = o.transicao ?? [[30, -38], [44, -58]];
  const tex = ctex(N, N, (x) => {
    const [ax, ay] = cv(...a), [bx, by] = cv(...b); const g = x.createLinearGradient(ax, ay, bx, by); g.addColorStop(0, C.areia); g.addColorStop(0.55, C.areiaGrama); g.addColorStop(1, C.grama); x.fillStyle = g; x.fillRect(0, 0, N, N);
    setSeed(37); for (let i = 0; i < 2600; i++) { const px = rnd() * N, py = rnd() * N, r = 3 + rnd() * 9; x.fillStyle = i % 2 ? 'rgba(255,255,255,0.07)' : 'rgba(120,70,20,0.06)'; x.beginPath(); x.ellipse(px, py, r, r * 0.7, rnd() * 3, 0, 7); x.fill(); }
  });
  const sh = new THREE.Shape(); sh.moveTo(x0, -z0); sh.lineTo(x0 + S, -z0); sh.lineTo(x0 + S, -(z0 + S)); sh.lineTo(x0, -(z0 + S)); sh.closePath();
  if (o.buraco) { const h = new THREE.Path(); h.absarc(o.buraco.x, -o.buraco.z, o.buraco.r, 0, Math.PI * 2, true); sh.holes.push(h); }
  const g = new THREE.ShapeGeometry(sh, 96); g.rotateX(-Math.PI / 2);
  const p = g.attributes.position, uv = new Float32Array(p.count * 2); for (let i = 0; i < p.count; i++) { uv[i * 2] = (p.getX(i) - x0) / S; uv[i * 2 + 1] = 1 - (p.getZ(i) - z0) / S; } g.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
  const m = new THREE.Mesh(g, T('#ffffff', { map: tex })); m.receiveShadow = true; return m;
}

/* Cava em degraus parametrizada (anéis concêntricos; mesma estrutura de pit2, com cores e escala por parâmetro).
   o: R (raio da borda), degraus, dh (altura de cada parede), plano (fração do degrau que é piso), piso, parede, fundo,
   pedras (n), rachaduras (false = parede lisa, como no mapa), guardaCorpo (true = postes e corrimão na borda), borda (true = linha escura nas quinas).
   Anel interno de cada degrau = r - largura × plano; a parede liga esse anel ao raio do degrau seguinte [I-05].
   userData: R, raioFundo, yFundo, degrau(i) -> { r (meio do piso), y } para pôr gente e máquinas nos degraus. */
export function cava(o = {}) {
  const R = o.R ?? 30, n = o.degraus ?? 6, dh = o.dh ?? 3, fl = o.plano ?? 0.5, fw = R / (n + 1.3);
  const piso = o.piso ?? C.cavaPiso, parede = o.parede ?? C.cavaParede, g = new THREE.Group(); const lip = o.borda !== false ? Math.max(0.03, dh * 0.012) : 0;
  for (let i = 0; i < n; i++) {
    const r = R - i * fw, ri = r - fw * fl, y = -i * dh;
    const f = new THREE.Mesh(new THREE.RingGeometry(ri, r, 160), T(Array.isArray(piso) ? piso[i % piso.length] : piso, { side: THREE.DoubleSide })); f.rotation.x = -Math.PI / 2; f.position.y = y; f.receiveShadow = true; g.add(f);
    const pc = Array.isArray(parede) ? parede[i % parede.length] : parede; let wm;
    if (o.rachaduras === false) wm = T(pc, { side: THREE.BackSide }); else { const tx = A.cracksTex2(pc).clone(); tx.needsUpdate = true; tx.repeat.set(Math.max(3, Math.round(2 * Math.PI * ri / (dh * 8))), 1); wm = T('#ffffff', { map: tx, side: THREE.BackSide, noCache: true }); }
    const w = new THREE.Mesh(new THREE.CylinderGeometry(ri, r - fw, dh, 160, 1, true), wm); w.position.y = y - dh / 2; w.receiveShadow = true; g.add(w);
    if (lip) for (const [q, yy] of [[ri, y], [r - fw, y - dh]]) { const l = new THREE.Mesh(new THREE.TorusGeometry(q, lip, 4, 200), B(C0.black)); l.rotation.x = Math.PI / 2; l.position.y = yy + 0.01; g.add(l); }
  }
  const rb = R - n * fw, yb = -n * dh; const bot = new THREE.Mesh(new THREE.CircleGeometry(rb + 0.02, 120), T(o.fundo ?? C.cavaFundo)); bot.rotation.x = -Math.PI / 2; bot.position.y = yb; bot.receiveShadow = true; g.add(bot);
  setSeed(5); for (let i = 0; i < (o.pedras ?? 14); i++) { const a = rnd() * 6.28, q = rnd() * rb * 0.8, s = fw * (0.05 + rnd() * 0.05); const k = A.rock(s, C.cavaPedra, i + 70); k.position.set(Math.cos(a) * q, yb + s * 0.5, Math.sin(a) * q); g.add(k); }
  if (o.guardaCorpo) g.add(guardaCorpo(R + (o.folgaGuarda ?? fw * 0.25), o.alturaGuarda ?? 1.1, o.vaoGuarda, o.estiloGuarda || {}));
  g.userData = { R, raioFundo: rb, yFundo: yb, largura: fw, degrau: (i) => ({ r: R - i * fw - fw * fl / 2, y: -i * dh }) };
  return g;
}
/* Guarda-corpo circular: postes finos cinza e corrimão em cima. vao = [ângulo inicial, final] sem guarda (entrada). */
/* o: poste (raio do poste, padrão 0,05), corrimao (raio do corrimão de cima, padrão 0,07), passo (distância entre
   postes, padrão 3), meio (false tira o corrimão do meio). No mapa (maquete vista de longe) os postes são grossos e
   espaçados, como na referência do take 51, onde cada poste se vê. */
export function guardaCorpo(r, h = 1.1, vao, o = {}) {
  const g = new THREE.Group(); const n = Math.max(12, Math.round(2 * Math.PI * r / (o.passo ?? 3))), ok = (a) => !vao || a < vao[0] || a > vao[1];
  for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2; if (ok(a)) cyl(o.poste ?? 0.05, o.poste ?? 0.05, h, C.guarda, { parent: g, pos: [Math.cos(a) * r, h / 2, Math.sin(a) * r], seg: 8 }); }
  const a0 = vao ? vao[1] : 0, a1 = vao ? vao[0] + Math.PI * 2 : Math.PI * 2;
  for (const yy of (o.meio === false ? [h] : [h, h * 0.55])) { const t = new THREE.Mesh(new THREE.TorusGeometry(r, yy === h ? (o.corrimao ?? 0.07) : (o.corrimao ?? 0.07) * 0.6, 8, 200, a1 - a0), T(C.guarda)); t.rotation.set(Math.PI / 2, 0, 0); t.rotation.z = a0; t.position.y = yy; addOutline(t, true); g.add(t); }
  return g;
}
/* Prédio baixo da mina (vistos de cima no mapa): bloco branco/creme com laje. */
export function predioBaixo(w = 4, h = 3, d = 4, cor = C.predioMina) { const g = new THREE.Group(); box(w, h, d, cor, { parent: g, pos: [0, h / 2, 0], r: 0.08 }); box(w * 1.02, 0.18, d * 1.02, C.predioMinaLaje, { parent: g, pos: [0, h + 0.09, 0], r: 0.05 }); return g; }
/* Arbusto redondo: 1 a 3 esferas verdes (o toon dá os dois tons). cor: C.arbustoDeserto ou C.arbustoCidade. */
export function arbusto(r = 1.6, cor = C.arbustoDeserto, n = 2, semente = 1) {
  const g = new THREE.Group(); setSeed(semente * 13 + 3);
  sph(r, cor, { parent: g, pos: [0, r * 0.9, 0], seg: 20, seg2: 14 });
  for (let i = 1; i < n; i++) { const a = rnd() * 6.28, s = r * (0.55 + rnd() * 0.2); sph(s, cor, { parent: g, pos: [Math.cos(a) * r * 0.9, s * 0.9, Math.sin(a) * r * 0.9], seg: 18, seg2: 12 }); }
  return g;
}
/* textura de janelas: faixas horizontais (fileiras) numa coluna ou em todo o lado */
function texJanelas(base, jan, o = {}) {
  return ctex(256, 512, (x, w, h) => { x.fillStyle = base; x.fillRect(0, 0, w, h); x.fillStyle = jan; const n = o.fileiras ?? 12, x1 = w * (o.x0 ?? 0.15), x2 = w * (o.x1 ?? 0.85);
    for (let i = 0; i < n; i++) { const y = h * (0.06 + 0.9 * i / n); x.fillRect(x1, y, x2 - x1, h * 0.9 / n * (o.cheio ?? 0.45)); } });
}
/* Prédio da cidade: bloco com cor e, se janelas, fileiras de janelas claras nos lados. */
export function predioCidade(w = 6, h = 12, d = 6, cor = C.cidade[0], o = {}) {
  const g = new THREE.Group();
  if (o.janelas) { const t = texJanelas(cor, o.corJanela ?? C.cidadeJanela, { fileiras: Math.max(3, Math.round(h / 2.2)), x0: 0.18, x1: 0.82, cheio: 0.35 }); const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), [T('#ffffff', { map: t, noCache: true }), T('#ffffff', { map: t, noCache: true }), T(cor), T(cor), T('#ffffff', { map: t, noCache: true }), T('#ffffff', { map: t, noCache: true })]); m.position.y = h / 2; m.castShadow = m.receiveShadow = true; addOutline(m); g.add(m); }
  else box(w, h, d, cor, { parent: g, pos: [0, h / 2, 0], r: 0.06 });
  return g;
}
/* Sede (HEAD OFFICE): torre azul-marinho com fileiras de janelas azul-claro e placa vermelha com letras brancas no
   topo, em dois postes, um pouco inclinada para trás. userData.placa = grupo da placa. */
export function torreSede(o = {}) {
  const w = o.w ?? 11, h = o.h ?? 26, d = o.d ?? 11, g = new THREE.Group();
  const t = texJanelas(C.sede, C.sedeJanela, { fileiras: 11, x0: 0.42, x1: 0.88, cheio: 0.4 });
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), [T('#ffffff', { map: t, noCache: true }), T('#ffffff', { map: t, noCache: true }), T(C.sede), T(C.sede), T('#ffffff', { map: t, noCache: true }), T('#ffffff', { map: t, noCache: true })]);
  m.position.y = h / 2; m.castShadow = m.receiveShadow = true; addOutline(m); g.add(m);
  box(w * 1.02, 0.4, d * 1.02, C.sedeLaje, { parent: g, pos: [0, h + 0.2, 0], r: 0.05 });
  const pl = grp(g, [0, h + 0.4, d * 0.1], [-0.2, 0, 0]);
  placa(o.texto ?? TEXTOS.sede, w * 1.0, w * 0.3, { parent: pl, pos: [0, 2.0, 0], bg: C.placaVermelha, fg: '#ffffff', border: '#ffffff', borderW: 18, frame: C.placaVermelhaBorda, fs: 0.62 });
  for (const s of [-1, 1]) cyl(0.12, 0.12, 1.6, C.guarda, { parent: pl, pos: [s * w * 0.3, 0.3, -0.08] });
  g.userData.placa = pl; return g;
}
/* Prédio do lapidador (CUTTER): caixa creme, telhado marrom com beiral e placa preta no telhado. */
export function predioLapidacao(o = {}) {
  const w = o.w ?? 7, h = o.h ?? 3.6, d = o.d ?? 6, g = new THREE.Group();
  box(w, h, d, C.lapidacaoParede, { parent: g, pos: [0, h / 2, 0], r: 0.05 });
  box(w + 0.8, 0.45, d + 0.8, C.lapidacaoTelhado, { parent: g, pos: [0, h + 0.22, 0], r: 0.06 });
  const pl = grp(g, [0, h + 0.45, 0], [-0.25, 0, 0]);
  placa(o.texto ?? TEXTOS.lapidacao, w * 0.82, w * 0.18, { parent: pl, pos: [0, 0.95, 0], bg: C.placaPreta, fg: '#ffffff', border: C.placaPretaBorda, borderW: 14, frame: C.placaPretaBorda, fs: 0.62 });
  for (const s of [-1, 1]) cyl(0.08, 0.08, 0.9, C.placaPreta, { parent: pl, pos: [s * w * 0.25, 0.3, -0.06] });
  g.userData.placa = pl; return g;
}
/* Loja JEWELLER: paredes lilás-claro, faixa magenta com listras brancas em cima, toldo magenta e branco sobre a
   porta, vitrine azul-clara e placa magenta com letras brancas no telhado. Frente = +z. */
export function lojaJoalheria(o = {}) {
  const w = o.w ?? 7, h = o.h ?? 3.4, d = o.d ?? 6, g = new THREE.Group(); const M = C.joalheria;
  box(w, h, d, C.joalheriaParede, { parent: g, pos: [0, h / 2, 0], r: 0.05 });
  box(w + 0.5, 0.6, d + 0.5, M, { parent: g, pos: [0, h + 0.3, 0], r: 0.05 });
  box(w + 0.54, 0.12, d + 0.54, '#ffffff', { parent: g, pos: [0, h + 0.12, 0], r: 0, out: false });
  const toldo = grp(g, [0, h * 0.82, d / 2 + 0.45], [0.5, 0, 0]); box(w * 0.95, 0.12, 0.95, M, { parent: toldo, r: 0.03 }); for (let i = 0; i < 2; i++) box(w * 0.95 + 0.02, 0.13, 0.14, '#ffffff', { parent: toldo, pos: [0, 0, -0.15 + i * 0.3], r: 0, out: false });
  box(w * 0.45, h * 0.4, 0.06, C.vitrine, { parent: g, pos: [-w * 0.18, h * 0.38, d / 2 + 0.02], r: 0.02 });
  box(0.9, h * 0.6, 0.06, C.joalheriaPorta, { parent: g, pos: [w * 0.27, h * 0.3, d / 2 + 0.02], r: 0.02 }); torus(0.11, 0.03, C.dourado, { parent: g, pos: [w * 0.27, h * 0.33, d / 2 + 0.08] });
  const pl = grp(g, [0, h + 0.6, 0], [-0.3, 0, 0]);
  placa(o.texto ?? TEXTOS.joalheria, w * 0.8, w * 0.17, { parent: pl, pos: [0, 0.9, 0], bg: M, fg: '#ffffff', border: '#ffffff', borderW: 14, frame: '#ffffff', fs: 0.62 });
  for (const s of [-1, 1]) cyl(0.08, 0.08, 0.9, M, { parent: pl, pos: [s * w * 0.3, 0.3, -0.06] });
  g.userData.placa = pl; return g;
}
/* Marcador do diamante (take 51): bolinha azul-ciano brilhante, anel azul-ciano no chão e etiqueta 'ID 2194731'.
   userData.pulso(u): u de 0 a 1 = fase do pulso do anel (cresce e encolhe); userData.etiqueta (billboard). */
export function marcadorDiamante(o = {}) {
  const g = new THREE.Group(), r = o.r ?? 0.9;
  const b = sph(r, B(C.marcador), { parent: g, pos: [0, r, 0], seg: 28 }); b.castShadow = false;
  sph(r * 0.45, B(C.marcadorBrilho), { parent: g, pos: [-r * 0.35, r * 1.4, r * 0.55], seg: 16, out: false });
  const anel = new THREE.Mesh(new THREE.TorusGeometry(r * 1.5, r * 0.12, 10, 48), B(C.marcador)); anel.rotation.x = Math.PI / 2; anel.position.y = r * 0.45; addOutline(anel, true); g.add(anel);
  const tex = ctex(512, 128, (x, w, h) => { rr(x, 6, 6, w - 12, h - 12, 10); x.fillStyle = C.etiqueta; x.fill(); x.lineWidth = 8; x.strokeStyle = C.marcador; x.stroke(); x.fillStyle = C.marcador; x.textAlign = 'center'; x.textBaseline = 'middle'; const fs = fitText(x, o.texto ?? TEXTOS.id, w * 0.84, h * 0.62); x.font = `800 ${fs}px ${FONT}`; x.fillText(o.texto ?? TEXTOS.id, w / 2, h / 2 + fs * 0.06); });
  const et = new THREE.Mesh(new THREE.PlaneGeometry(r * 4.2, r * 1.05), new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthTest: false })); et.renderOrder = 40; et.position.y = r * 4.2; et.userData.billboard = true; g.add(et);
  g.userData = { etiqueta: et, anel, raio: r, pulso: (u) => { const s = 1 + 0.18 * Math.sin(u * Math.PI * 2); anel.scale.set(s, s, 1); } };
  return g;
}
/* Sinal de conferido: círculo verde com visto branco e borda branca (billboard). Escala para aparecer. */
export function sinalConferido(r = 1.3) {
  const tex = ctex(256, 256, (x, w) => { x.beginPath(); x.arc(w / 2, w / 2, w * 0.47, 0, 7); x.fillStyle = '#ffffff'; x.fill(); x.beginPath(); x.arc(w / 2, w / 2, w * 0.41, 0, 7); x.fillStyle = C.conferido; x.fill(); x.strokeStyle = '#ffffff'; x.lineWidth = w * 0.09; x.lineCap = 'round'; x.lineJoin = 'round'; x.beginPath(); x.moveTo(w * 0.3, w * 0.52); x.lineTo(w * 0.44, w * 0.66); x.lineTo(w * 0.71, w * 0.37); x.stroke(); });
  const m = new THREE.Mesh(new THREE.PlaneGeometry(r * 2, r * 2), new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthTest: false })); m.renderOrder = 41; m.userData.billboard = true;
  const g = new THREE.Group(); g.add(m); g.userData.billboard = false; g.userData.placa = m; return g;
}

/* Mapa dos takes 37 e 51: cava (vista de cima) com guarda-corpo, prédios baixos da mina, estrada em zigue-zague com
   bifurcações, chão de areia que vira grama, arbustos, cidade com a sede, lapidação e joalheria.
   o.carroForte = construtor do carro-forte (papel Elementos t21 a t36); sem ele, nenhum carro entra. O mapa é uma
   maquete: o carro entra com escala o.escalaCarro (0,75), medida contra a largura da estrada na referência.
   o.lojas = false tira lapidação e joalheria (a referência só mostra os dois no take 51).
   Caminhos (pts [[x, z]]): rotaCarro (da beira da cava até entre os prédios da cidade, take 37) e rotaMarcador
   (mesmo começo, depois lapidação e joalheria, take 51). Os sistemas pintam rota e rastro com ate(s). */
export function ambienteMapa(scene, o = {}) {
  scene.background = new THREE.Color(C0.sky);
  if (o.luzes !== false) { scene.add(new THREE.HemisphereLight('#ffffff', '#c9a27e', 1.5)); const sun = new THREE.DirectionalLight('#fff4e2', 2.1); sun.position.set(40, 80, 30); sun.target.position.set(30, 0, -40); sun.castShadow = true; sun.shadow.mapSize.set(4096, 4096); Object.assign(sun.shadow.camera, { left: -110, right: 110, top: 110, bottom: -110, near: 1, far: 260 }); sun.shadow.bias = -0.0008; scene.add(sun, sun.target); }
  const p = {}; const RC = 16;
  p.chao = chaoMapa({ buraco: { x: 0, z: 0, r: RC } }); scene.add(p.chao);
  p.cava = cava({ R: RC, degraus: 5, dh: 1.3, plano: 0.66, piso: C.mapaCavaPiso, parede: C.mapaCavaParede, fundo: C.mapaCavaFundo, pedras: 0, rachaduras: false, guardaCorpo: true, folgaGuarda: 1.0, alturaGuarda: 1.0, vaoGuarda: [5.35, 5.55], estiloGuarda: { poste: 0.16, corrimao: 0.15, passo: 3.2, meio: false } }); scene.add(p.cava);
  const ROTA0 = [[11.5, -12.6], [26, -12.6], [19, -30], [38, -46]];
  const rotaCarro = [...ROTA0, [34, -70], [62, -72]]; /* último trecho atravessa o quadro da esquerda para a direita no fim do take 37 */
  const rotaMarcador = [...ROTA0, [48, -58], [58, -60], [86, -60], [92, -66]];
  p.estradas = [estrada(rotaCarro), estrada([[38, -46], [48, -58], [58, -60], [92, -60]]), estrada([[26, -12.6], [48, -12.6], [62, -20]]), estrada([[19, -30], [4, -40], [-10, -44]]), estrada([[62, -72], [80, -88]]), estrada([[86, -60], [92, -66], [96, -80]])];
  p.estradas.forEach(e => scene.add(e));
  p.rotaAmarela = rotaAmarela(rotaCarro); scene.add(p.rotaAmarela);
  p.rastro = rastroCiano(rotaMarcador); scene.add(p.rastro);
  p.prediosMina = [[3.4, -17.8, 2.6, 4.4, 2.6], [6.4, -16.4, 3.6, 2.8, 3.6], [9.6, -18.4, 3, 2.4, 3]] /* um alto e estreito atrás, como na referência */.map(([x, z, w, h, d], i) => at(scene, predioBaixo(w, h, d, i === 1 ? C.predioMina2 : C.predioMina), x, 0, z, 0.1));
  setSeed(41); p.arbustos = [];
  const arbs = [[-14, -24], [-6, -30], [2, -26], [10, -36], [28, -22], [33, -6], [16, -44], [-4, -50], [24, -56], [46, -36], [56, -40], [64, -52], [46, -64], [26, -76], [70, -70], [78, -50], [96, -54], [100, -72], [34, 2], [40, -26], [-20, -14], [72, -84]];
  arbs.forEach(([x, z], i) => { const nearCity = z < -50; p.arbustos.push(at(scene, arbusto(1.4 + rnd() * 1.1, nearCity ? C.arbustoCidade : C.arbustoDeserto, 1 + (i % 3), i + 1), x, 0, z)); });
  /* cidade: blocos baixos e médios em volta do fim da rota do carro, sede alta à direita */
  setSeed(77); p.cidade = [];
  const bl = [[56, -82, 6, 10], [64, -84, 5, 14], [70, -78, 6, 8], [62, -92, 7, 18], [72, -94, 5, 12], [54, -94, 6, 9], [78, -86, 5, 7], [48, -86, 4, 6], [68, -102, 7, 16], [58, -104, 5, 11], [80, -98, 6, 10], [50, -78, 4, 5]];
  bl.forEach(([x, z, w, h], i) => p.cidade.push(at(scene, predioCidade(w, h, w * (0.8 + rnd() * 0.4), C.cidade[i % C.cidade.length], { janelas: i % 3 === 1 }), x, 0, z, (rnd() - 0.5) * 0.2)));
  p.sede = at(scene, torreSede(), 76, 0, -74, -0.15);
  if (o.lojas !== false) { p.lapidacao = at(scene, predioLapidacao(), 44, 0, -56.5, 0.85); p.joalheria = at(scene, lojaJoalheria(), 92, 0, -71.5, -0.25); }
  p.morros = [at(scene, A.hill2(140, 10, C.mapaMorro), -60, 0, -190), at(scene, A.hill2(120, 8, C.mapaMorro), 120, 0, -200)];
  if (o.carroForte) { try { p.carroForte = o.carroForte(); const q = p.rotaAmarela.userData.ponto(0); at(scene, p.carroForte, q.pos.x, 0, q.pos.z, q.ang, o.escalaCarro ?? 0.75); } catch (e) { console.error('carro-forte indisponível', e.message); } }
  p.marcador = marcadorDiamante({ r: 1.3 }); const q0 = p.rastro.userData.ponto(0); at(scene, p.marcador, q0.pos.x, 0.05, q0.pos.z);
  p.sinais = { saida: at(scene, sinalConferido(), q0.pos.x - 3.5, 4.2, q0.pos.z - 0.5), lapidacao: at(scene, sinalConferido(1.6), 44, 7.6, -56.5), joalheria: at(scene, sinalConferido(1.6), 92, 8.4, -71.5) };
  const c37 = p.rotaAmarela.userData.ponto(0).pos;
  return { pecas: p, caminhos: { rotaCarro, rotaMarcador }, marcas: {
    carroInicio: { pos: c37, nota: 'traseira do carro-forte em s = 0 da rota amarela; pinta ate(s - comprimento do carro)' },
    cidade: { pos: V(62, 0, -72), nota: 'fim da rota do carro, entre os prédios' },
    camT37: { pos: V(15.4, 19.5, 38.8), alvo: V(11.3, 0, -10.7), fov: 60, rolo: -0.28, nota: 'aprox. o quadro de 0 s do take 37: atrás e acima do carro-forte (no centro), horizonte inclinado (23% à esquerda, 7% à direita), cava embaixo à esquerda, estrada em zigue-zague para cima à direita, cidade fora do quadro' },
    camT37fim: { pos: V(80.4, 19.5, -20.5), alvo: V(47.7, 3.0, -120.8), fov: 60, rolo: -0.16, nota: 'aprox. o quadro de 1,5 s do take 37: sede (placa vermelha) no canto de cima à direita, prédios claros no centro-direita, rota amarela entrando pela esquerda até os prédios, horizonte a 41% e 32%' },
    camT51: { pos: V(22.35, 13.9, 16.4), alvo: V(15.96, 0, -19.9), fov: 60, rolo: -0.16, nota: 'aprox. o quadro de 0,7 s do take 51 (presa ao marcador, de perto): marcador e etiqueta no centro, prédios da mina à esquerda, guarda-corpo embaixo à esquerda, rota em zigue-zague à direita' },
    camT51fim: { pos: V(80, 16, -40), alvo: V(90, 0, -66), fov: 40, nota: 'aprox. o quadro de 4,5 s do take 51 (marcador na porta da joalheria)' },
  } };
}

/* =============================== CAVA POR DENTRO (takes 38 a 41 e 52) =============================== */

/* Escavadeira: esteiras escuras, corpo amarelo giratório com cabine, lança, braço e caçamba escura.
   userData.pose({ giro, lanca, braco, cacamba }) em radianos (0 = descanso); frente = +z. */
export function escavadeira(o = {}) {
  const g = new THREE.Group(), Y = C0.yellow, D = C.maquinaEscura;
  for (const s of [-1, 1]) { box(0.9, 0.8, 4.4, D, { parent: g, pos: [s * 1.25, 0.4, 0], r: 0.3 }); for (let i = 0; i < 4; i++) cyl(0.22, 0.22, 0.92, '#4a4b52', { parent: g, pos: [s * 1.25, 0.32, -1.5 + i], rot: [0, 0, Math.PI / 2], out: false }); }
  box(1.6, 0.35, 2.6, D, { parent: g, pos: [0, 0.9, 0], r: 0.05 });
  const corpo = grp(g, [0, 1.1, 0]);
  box(2.9, 1.1, 3.2, Y, { parent: corpo, pos: [0, 0.6, -0.3], r: 0.12 });
  box(2.6, 0.9, 0.8, Y, { parent: corpo, pos: [0, 0.7, -1.9], r: 0.18 });
  const cab = grp(corpo, [-0.75, 1.15, 0.6]); box(1.2, 1.4, 1.3, Y, { parent: cab, pos: [0, 0.7, 0], r: 0.1 }); box(1.0, 0.7, 0.02, C.vidroMaquina, { parent: cab, pos: [0, 0.95, 0.66], r: 0, out: false }); box(0.02, 0.7, 0.9, C.vidroMaquina, { parent: cab, pos: [-0.61, 0.95, 0.05], r: 0, out: false });
  const lanca = grp(corpo, [0.55, 1.0, 0.9]); box(0.5, 0.55, 4.6, Y, { parent: lanca, pos: [0, 0, 2.2], r: 0.1 });
  const braco = grp(lanca, [0, 0, 4.4]); box(0.4, 0.45, 3.0, Y, { parent: braco, pos: [0, 0, 1.4], r: 0.08 });
  const cac = grp(braco, [0, 0, 2.9]); box(1.1, 0.9, 0.9, D, { parent: cac, pos: [0, -0.4, 0.3], r: 0.12 }); for (let i = 0; i < 4; i++) box(0.12, 0.25, 0.12, '#55565e', { parent: cac, pos: [-0.4 + i * 0.27, -0.9, 0.6], r: 0.02, out: false });
  const pose = (p = {}) => { corpo.rotation.y = p.giro ?? 0; lanca.rotation.x = -0.45 + (p.lanca ?? 0); braco.rotation.x = 1.25 + (p.braco ?? 0); cac.rotation.x = 0.4 + (p.cacamba ?? 0); };
  pose(); g.userData = { pose, corpo, lanca, braco, cacamba: cac }; return g;
}
/* Torre de vigia (take 40): baixa e larga (altura total ~2,8 vezes a largura da cabine, como na referência). Quatro
   pernas escuras retas com travessas; em cima, a cabine é uma caixa MAIS LARGA que as pernas: piso, meia parede nos
   quatro lados, postes nos cantos, uma janela (painel escuro) na lateral -x e telhado chato que passa um pouco da
   cabine; escada na frente (+z). h = altura do piso da cabine. userData.cabine = { y, largura }. */
export function torreVigia(h = 4.6) {
  const g = new THREE.Group(), c = C.torreVigia, b = 0.8, L = 2.4, hc = 1.8;
  const cs = [[-1, -1], [1, -1], [1, 1], [-1, 1]];
  for (const [sx, sz] of cs) box(0.14, h, 0.14, c, { parent: g, pos: [sx * b, h / 2, sz * b], r: 0.02 });
  for (const y of [h * 0.45, h - 0.2]) { for (const s of [-1, 1]) { box(2 * b, 0.08, 0.08, c, { parent: g, pos: [0, y, s * b], r: 0.01 }); box(0.08, 0.08, 2 * b, c, { parent: g, pos: [s * b, y, 0], r: 0.01 }); } }
  box(L, 0.14, L, c, { parent: g, pos: [0, h + 0.07, 0], r: 0.02 });
  for (const [sx, sz] of cs) box(0.1, hc, 0.1, c, { parent: g, pos: [sx * (L / 2 - 0.05), h + hc / 2, sz * (L / 2 - 0.05)], r: 0.01 });
  const mp = 0.7; for (const s of [-1, 1]) { box(L, mp, 0.06, c, { parent: g, pos: [0, h + 0.14 + mp / 2, s * (L / 2 - 0.03)], r: 0.01 }); box(0.06, mp, L, c, { parent: g, pos: [s * (L / 2 - 0.03), h + 0.14 + mp / 2, 0], r: 0.01 }); }
  for (const s of [-1, 1]) { box(L, 0.08, 0.08, c, { parent: g, pos: [0, h + 0.14 + mp, s * (L / 2 - 0.03)], r: 0.01, out: false }); box(0.08, 0.08, L, c, { parent: g, pos: [s * (L / 2 - 0.03), h + 0.14 + mp, 0], r: 0.01, out: false }); }
  box(0.06, hc - mp - 0.35, L * 0.42, '#23262d', { parent: g, pos: [-(L / 2 - 0.03), h + 0.14 + mp + (hc - mp - 0.35) / 2 + 0.05, -L * 0.18], r: 0.01 }); /* janela/painel escuro na lateral */
  box(L + 0.3, 0.14, L + 0.3, c, { parent: g, pos: [0, h + hc + 0.07, 0], r: 0.02 });
  for (const dx of [-0.25, 0.25]) box(0.05, h, 0.05, c, { parent: g, pos: [dx, h / 2, b + 0.12], r: 0, out: false });
  for (let i = 0; i < Math.floor(h / 0.45); i++) box(0.5, 0.04, 0.04, c, { parent: g, pos: [0, 0.4 + i * 0.45, b + 0.12], r: 0, out: false });
  g.userData.cabine = { y: h, largura: L }; return g;
}
/* Tremonha (take 41): funil largo de boca para baixo, cor de terra, sentado em cima de um prédio bege baixo (como na
   referência: o funil é mais largo que o prédio e o prédio tem laje um pouco mais escura). o.h = altura do prédio;
   o.largura = largura da boca de cima do funil. */
export function tremonha(o = {}) {
  const g = new THREE.Group(), h = o.h ?? 2.4, W = o.largura ?? 3.8, c = C.tremonha, e = C.tremonhaEscura, pw = W * 0.82;
  box(pw, h, pw * 0.85, C.predioMina2, { parent: g, pos: [0, h / 2, 0], r: 0.05 });
  box(pw + 0.25, 0.18, pw * 0.85 + 0.25, C.predioMinaLaje, { parent: g, pos: [0, h + 0.09, 0], r: 0.03 });
  box(0.7, 0.35, 0.7, e, { parent: g, pos: [0, h + 0.35, 0], r: 0.03 });
  const f = cyl(W * 0.71, 0.45, 1.9, c, { parent: g, pos: [0, h + 0.5 + 0.95, 0], seg: 4 }); f.rotation.y = Math.PI / 4;
  box(W + 0.05, 0.16, W + 0.05, e, { parent: g, pos: [0, h + 2.45, 0], r: 0.03 });
  return g;
}
/* Nuvem de chuva (take 39): cinza-arroxeada, três lóbulos facetados, base achatada, contorno e vincos finos.
   largura ~2,4 antes da escala; userData.baseY = altura onde nascem as gotas; userData.largura. */
export function nuvemChuva() {
  const g = new THREE.Group(); const mat = T(C.nuvemChuva, { flatShading: true });
  const lob = (x, y, r, sx = 1) => { const geo = new THREE.IcosahedronGeometry(1, 1); const m = new THREE.Mesh(geo, mat); m.scale.set(r * sx, r, r * 0.55); m.position.set(x, y, 0); m.castShadow = true; addOutline(m); m.add(new THREE.LineSegments(new THREE.EdgesGeometry(geo, 25), new THREE.LineBasicMaterial({ color: C.nuvemVinco, transparent: true, opacity: 0.55 }))); g.add(m); return m; };
  lob(0, 0.28, 0.72); lob(-0.78, 0.02, 0.5, 1.05); lob(0.78, 0.02, 0.5, 1.05); lob(-0.34, -0.16, 0.42, 1.2); lob(0.34, -0.16, 0.42, 1.2);
  g.userData = { baseY: -0.45, largura: 2.0 }; return g;
}
/* Gota de chuva: bastão fino azul-claro com contorno (vertical, base em y = 0). */
export function gotaChuva(len = 0.2) { const g = new THREE.Group(); const m = new THREE.Mesh(new THREE.CapsuleGeometry(len * 0.13, len, 4, 8), T(C.gota)); m.position.y = len / 2; addOutline(m, true); g.add(m); return g; }
/* Bandeira branca (take 52): pau marrom fino e pano branco retangular preso perto do topo.
   Base do pau em y = 0, pau ao longo de +y. userData.pega = [y da mão de baixo, y da mão de cima] no pau;
   userData.pano = grupo do pano (gira em y para balançar). */
export function bandeiraBranca(o = {}) {
  const g = new THREE.Group(), L = o.comprimento ?? 1.75, w = o.largura ?? 0.3, h = o.altura ?? 0.7;
  cyl(0.016, 0.018, L, C.bandeiraPau, { parent: g, pos: [0, L / 2, 0], seg: 10 });
  const pano = grp(g, [0, L - h / 2 - 0.04, 0]); box(w, h, 0.008, C.bandeiraPano, { parent: pano, pos: [w / 2 + 0.016, 0, 0], r: 0 });
  g.userData = { pega: [L * 0.32, L * 0.48], pano, comprimento: L }; return g;
}
/* Cava por dentro (takes 38 a 41 e 52): cava grande em escala real, chão de areia em volta com buraco, morros,
   e instalações na borda (esteira, tremonhas, caixa-d'água, torres de luz, escritório, cerca, torre de vigia,
   picape), escavadeira no fundo e caminhões basculantes nos degraus.
   o.ceu = cor do céu (C.ceuLaranja nos takes 38 a 41, azul no 52). */
export function ambienteCava(scene, o = {}) {
  const laranja = (o.ceu ?? C.ceuLaranja) === C.ceuLaranja; scene.background = new THREE.Color(o.ceu ?? C.ceuLaranja);
  if (o.luzes !== false) { scene.add(new THREE.HemisphereLight(laranja ? C.luzCeuLaranja : '#ffffff', '#b07a50', 1.5)); const sun = new THREE.DirectionalLight(laranja ? C.solLaranja : '#fff4e2', 2.0); sun.position.set(30, 70, 40); sun.castShadow = true; sun.shadow.mapSize.set(4096, 4096); Object.assign(sun.shadow.camera, { left: -60, right: 60, top: 60, bottom: -60, near: 1, far: 200 }); sun.shadow.bias = -0.0008; scene.add(sun); }
  const p = {}, R = 40;
  p.cava = cava({ R, degraus: 6, dh: 3.0, plano: 0.6, pedras: 16 }); scene.add(p.cava);
  const gnd = new THREE.Mesh(new THREE.RingGeometry(R, 400, 160), T(C.cavaPiso, { side: THREE.DoubleSide })); gnd.rotation.x = -Math.PI / 2; gnd.receiveShadow = true; scene.add(gnd); p.chao = gnd;
  const u = p.cava.userData;
  p.escavadeira = at(scene, escavadeira(), -5, u.yFundo, -5, 0.9);
  p.caminhoes = [[2, 1.3], [4, -0.9], [3, 2.6]].map(([i, a], k) => { const d = u.degrau(i); return at(scene, A.dumpTruck2(true), Math.cos(a) * d.r, d.y, Math.sin(a) * d.r, -a + (k % 2 ? 0 : Math.PI), 1.25); });
  /* instalações na borda, do lado -z (fundo dos takes 38 e 41) */
  const zb = -R - 6;
  p.esteira = at(scene, A.conveyor2(26), -8, 0, zb, 0);
  p.tremonhas = [at(scene, tremonha(), 8, 0, zb - 1.5), at(scene, tremonha({ h: 2.8, largura: 3.4 }), 13, 0, zb - 2)];
  p.caixaDagua = at(scene, A.waterTank2(), 5, 0, zb - 7, 0, 1.2);
  p.escritorio = at(scene, A.office2(10, 2.6, 3, 6), -20, 0, zb - 4);
  p.torresLuz = [at(scene, A.lightTower2(7), -30, 0, zb + 1), at(scene, A.lightTower2(7), 18, 0, zb + 1)];
  p.cercaFundo = [-24, -16, -8, 0, 8, 16, 24].map(x => at(scene, A.meshFence2(8, 2.6), x, 0, zb - 12));
  /* lado -x (fundo do take 40): cerca, torre de vigia, picape vermelha, poste de luz */
  const xb = -R - 8;
  p.cercaLado = [-4, 4, 12, 20, 28, 36].map(z => at(scene, A.meshFence2(8, 2.6), xb, 0, z, Math.PI / 2));
  p.torreVigia = at(scene, torreVigia(), xb - 3, 0, 22);
  p.picape = at(scene, A.pickup2(), xb - 6, 0, 12, Math.PI / 2); p.picape.traverse(m => { if (m.isMesh && m.material?.color?.getHexString?.() === 'f4f4f2') m.material = T(C.picapeVermelha); });
  p.poste = at(scene, A.lightTower2(8), xb - 2, 0, 30);
  p.caminhaoBorda = at(scene, A.dumpTruck2(true), 18, 0, zb + 3, Math.PI / 2, 1.25);
  p.morros = [at(scene, A.hill2(120, 14, laranja ? C.morroLaranja : C.morroAzul), -40, 0, -140), at(scene, A.hill2(110, 11, laranja ? C.morroLaranja2 : C.morroAzul), 60, 0, -150), at(scene, A.hill2(130, 9, laranja ? C.morroOliva : C.morroAzul), 150, 0, 0, Math.PI / 2)];
  p.nuvens = [];
  const d1 = u.degrau(1), d3 = u.degrau(3), d5 = u.degrau(5);
  return { pecas: p, marcas: {
    ladraoSentado38: { pos: V(0, d5.y, d5.r), olha: '-z (de costas para a câmera, olhando o fundo da cava)', nota: 'sentado na beira do degrau 5, o mais fundo' },
    ladraoDegrau40: { pos: V(-1.5, d1.y, d1.r), olha: '-x, ao longo da rampa (curva para a direita, cava à direita)', nota: 'degrau 1, lado +z; cerca e torre de vigia ao fundo, no lado -x' },
    camT38: { pos: V(0, 6.5, 43.4), alvo: V(0, -29.9, -41.3), fov: 50, nota: 'aprox. o quadro de 0 s do take 38: alta, na borda de cá da cava, atrás do ladrão, olhando por cima dele; borda de lá (instalações e morros) a ~14% do topo, céu só na faixa de cima, ladrão pequeno sentado no centro a ~68%' },
    camT40: { pos: V(2.5, d1.y + 1.5, d1.r + 0.6), alvo: V(-14, d1.y + 0.6, d1.r - 3.5), fov: 46, nota: 'aprox. o quadro de 0,3 s do take 40 (cerca e torre de vigia ao fundo)' },
    camT52fim: { pos: V(0, 148, -103), alvo: V(0, -10, 16), fov: 42, nota: 'cava inteira vista de cima e de leve na diagonal, fim do take 52: borda de lá a ~35%, de cá a ~79%, cava de borda a borda na largura; as instalações (lado -z) entram por baixo' },
  } };
}

/* =============================== SALA DE COMPRA E CORREDOR (takes 42 a 50) =============================== */

/* Piso de tábuas marrom-alaranjadas com juntas escuras desencontradas (plano em y = 0). */
export function pisoTabuas(w = 12, d = 12) {
  const t = ctex(512, 512, (x, W, H) => { x.fillStyle = C.piso; x.fillRect(0, 0, W, H); x.strokeStyle = C.pisoJunta; x.lineWidth = 3; const n = 8; for (let i = 0; i <= n; i++) { const y = i * H / n; x.beginPath(); x.moveTo(0, y); x.lineTo(W, y); x.stroke(); for (let k = 0; k < 3; k++) { const xx = ((i * 0.37 + k / 3) % 1) * W; x.beginPath(); x.moveTo(xx, y); x.lineTo(xx, y + H / n); x.stroke(); } } }, { rep: [w / 3, d / 3] });
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d), T('#ffffff', { map: t, noCache: true })); m.rotation.x = -Math.PI / 2; m.receiveShadow = true; return m;
}
/* setor de anel extrudado (tampo e corpo da mesa curva): raio interno e externo, ângulos (em volta de -z), altura */
function setorAnel(r0, r1, a0, a1, h, cor, o = {}) {
  const s = new THREE.Shape(); s.absarc(0, 0, r1, a0, a1, false); s.absarc(0, 0, r0, a1, a0, true); s.closePath();
  const g = new THREE.ExtrudeGeometry(s, { depth: h, bevelEnabled: false, curveSegments: 64 }); g.rotateX(-Math.PI / 2);
  const m = new THREE.Mesh(g, T(cor)); m.castShadow = m.receiveShadow = true; if (o.out !== false) addOutline(m); if (o.y) m.position.y = o.y; return m;
}
/* Mesa de compra: grande e curva, tampo verde com borda de madeira e frente de madeira em degraus.
   O centro da curva fica atrás (-z); o meio da mesa fica em x = 0, z = 0, com a borda de fora (lado de cá) virada
   para +z. userData: alturaTampo; noTampo(fracAngulo -1..1, fracLargura 0 = borda de cá .. 1 = borda de lá) -> Vector3. */
export function mesaCompra(o = {}) {
  const R = o.raio ?? 9, L = o.largura ?? 1.5, ang = o.angulo ?? 0.9, h = o.altura ?? 0.8, g = new THREE.Group();
  const arco = grp(g, [0, 0, -R]); const a0 = Math.PI / 2 - ang / 2, a1 = Math.PI / 2 + ang / 2;
  /* o setor está em volta de +y da forma, que vira -z do mundo; giramos 180° para ficar em volta de +z */
  arco.rotation.y = Math.PI;
  arco.add(setorAnel(R - L / 2 + 0.12, R + L / 2 - 0.18, a0 + 0.01, a1 - 0.01, h - 0.2, C.mesaMadeiraEsc));
  arco.add(setorAnel(R - L / 2 + 0.05, R + L / 2 - 0.08, a0 + 0.005, a1 - 0.005, 0.1, C.mesaMadeira, { y: h - 0.24 }));
  arco.add(setorAnel(R - L / 2, R + L / 2, a0, a1, 0.08, C.mesaMadeira, { y: h - 0.14 }));
  arco.add(setorAnel(R - L / 2 + 0.07, R + L / 2 - 0.07, a0 + 0.006, a1 - 0.006, 0.02, C.mesaTampo, { y: h - 0.06, out: false }));
  g.userData = { alturaTampo: h - 0.04, noTampo: (fa = 0, fl = 0.5) => { const a = fa * (ang / 2 - 0.05), r = R + L / 2 - 0.1 - fl * (L - 0.2); return V(Math.sin(a) * r, h - 0.04, -R + Math.cos(a) * r); }, raio: R, largura: L };
  return g;
}
/* Cadeira vermelha de encosto largo e baixo (referência 18_..., t42 e t45): encosto em placa grossa mais largo que os
   ombros de quem senta (0,9 m) e baixo (topo a ~1,16 m do chão, na altura dos ombros de quem está sentado), assento
   largo, pés pretos curtos. Assento (topo) em y = 0,54; frente = +z; encosto atrás (z = -0,27).
   userData.assento = altura do topo do assento; userData.encostoZ = z da face da frente do encosto (para pôr quem
   senta: o quadril fica ~0,12 à frente dela). */
export function cadeiraVermelha() {
  const g = new THREE.Group(), c = C.cadeira;
  box(0.8, 0.12, 0.56, c, { parent: g, pos: [0, 0.48, 0.02], r: 0.04 });
  box(0.9, 0.66, 0.15, c, { parent: g, pos: [0, 0.54 + 0.29, -0.27], r: 0.05 });
  for (const [x, z] of [[-0.33, -0.22], [0.33, -0.22], [-0.33, 0.24], [0.33, 0.24]]) box(0.06, 0.43, 0.06, C.cadeiraPe, { parent: g, pos: [x, 0.21, z], r: 0.01 });
  g.userData.assento = 0.54; g.userData.encostoZ = -0.195; return g;
}
/* Luminária de banqueiro: base redonda e haste fina douradas, cúpula verde em calha. Base em y = 0. */
export function luminariaBanqueiro(o = {}) {
  const g = new THREE.Group(), h = o.altura ?? 0.5;
  lathe([[0.12, 0], [0.12, 0.015], [0.1, 0.03], [0.035, 0.04], [0, 0.045]], C.dourado, { parent: g, seg: 24 });
  cyl(0.011, 0.011, h, C.dourado, { parent: g, pos: [0, h / 2, 0], seg: 10 });
  const s = new THREE.Shape(); s.moveTo(-0.13, 0); s.lineTo(0.13, 0); s.lineTo(0.05, 0.1); s.lineTo(-0.05, 0.1); s.closePath();
  const geo = new THREE.ExtrudeGeometry(s, { depth: 0.32, bevelEnabled: false }); geo.translate(0, 0, -0.16);
  const cup = new THREE.Mesh(geo, T(C.cupulaVerde)); cup.position.set(0, h - 0.02, 0.02); cup.rotation.y = Math.PI / 2; cup.castShadow = true; addOutline(cup); g.add(cup);
  return g;
}
/* Suporte de diamante: pedestal branco-creme pequeno em degraus redondos, com taça rasa em cima.
   userData.topo = altura onde a ponta do diamante assenta. */
export function suporteDiamante(k = 1) {
  const g = new THREE.Group(); const s = (v) => v * k;
  lathe([[s(0.085), 0], [s(0.085), s(0.016)], [s(0.07), s(0.022)], [s(0.07), s(0.036)], [s(0.056), s(0.042)], [s(0.056), s(0.056)], [s(0.046), s(0.062)], [s(0.03), s(0.058)], [0, s(0.05)]], C.suporte, { parent: g, seg: 28 });
  for (const [r, y] of [[0.0705, 0.022], [0.0565, 0.042]]) torus(s(r), s(0.002), C.suporteFriso, { parent: g, pos: [0, s(y), 0], rot: [Math.PI / 2, 0, 0], out: false, seg: 40 });
  g.userData.topo = s(0.052); return g;
}
/* Folha de papel branca solta (deitada, centro em y = 0,002). */
export function folhaPapel(w = 0.21, d = 0.29) { const g = new THREE.Group(); box(w, 0.003, d, C.papel, { parent: g, pos: [0, 0.0015, 0], r: 0 }); return g; }
/* Bandeja branca com três diamantes pequenos. */
export function bandejaDiamantes() {
  const g = new THREE.Group(); box(0.4, 0.025, 0.24, C.papel, { parent: g, pos: [0, 0.0125, 0], r: 0.008 });
  for (let i = 0; i < 3; i++) { const d = diamanteOito(0.018); d.position.set(-0.12 + i * 0.12, 0.025 + 0.018 * 0.8, 0); g.add(d); }
  return g;
}
/* Diamante de oito faces (takes 42 a 49): mesa octogonal, coroa curta, cinta fina, pavilhão fundo até a ponta.
   tamanho = raio da cinta. tipo: 'verdadeiro' (coroa branca, pavilhão azulado, leve brilho), 'copia' (vidro: azul-claro
   mais frio, sem brilho), 'escaneado' (cinza-claro dos closes 47 e 48). Ponta em y = -0,8 × tamanho; mesa em
   y = 0,36 × tamanho. userData: mesaY, raioMesa, gravacao (ver diamanteGravado). */
export function diamanteOito(tamanho = 0.05, tipo = 'verdadeiro', o = {}) {
  const s = tamanho, cores = { verdadeiro: [C.diamanteCoroa, C.diamantePavilhao], copia: [C.copia, C.copiaPavilhao], escaneado: [C.diamanteClose, C.diamanteCloseFaceta] }[tipo];
  const brilho = tipo === 'verdadeiro' ? 0.12 : 0;
  const g = new THREE.Group(); g.rotation.y = Math.PI / 8;
  const mat = (c) => T(c, { flatShading: true, emissive: new THREE.Color('#ffffff').multiplyScalar(brilho), noCache: true });
  const pav = new THREE.Mesh(new THREE.LatheGeometry([new THREE.Vector2(0, -0.8 * s), new THREE.Vector2(s, 0)], 8), mat(cores[1]));
  const cor = new THREE.Mesh(new THREE.LatheGeometry([[s, 0], [s, 0.05 * s], [0.62 * s, 0.36 * s], [0, 0.36 * s]].map(p => new THREE.Vector2(...p)), 8), mat(cores[0]));
  for (const m of [pav, cor]) { m.castShadow = true; addOutline(m, true); m.add(new THREE.LineSegments(new THREE.EdgesGeometry(m.geometry, 10), new THREE.LineBasicMaterial({ color: C.diamanteAresta, transparent: true, opacity: 0.5 }))); g.add(m); }
  g.userData = { mesaY: 0.36 * s, raioMesa: 0.62 * s, tipo };
  if (o.gravado) { const d = gravacao(s); g.add(d); g.userData.gravacao = d; }
  return g;
}
/* Gravação do número de série na mesa do diamante: plano rente à mesa, texto azul-acinzentado escuro em duas linhas
   ('Nº' e o número), inclinado como na referência. userData.nitidez(u): u de 0 (sem número) a 1 (nítido). */
function gravacao(s) {
  const [l1, l2] = TEXTOS.gravado;
  const t = ctex(512, 512, (x, w, h) => { x.clearRect(0, 0, w, h); x.translate(w / 2, h / 2); x.rotate(0.42); x.fillStyle = C.gravado; x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = `800 ${h * 0.17}px ${FONT}`; x.fillText(l1, w * 0.06, -h * 0.12); const fs = fitText(x, l2, w * 0.86, h * 0.2); x.font = `800 ${fs}px ${FONT}`; x.fillText(l2, 0, h * 0.08); });
  const m = new THREE.Mesh(new THREE.CircleGeometry(0.6 * s, 8), new THREE.MeshBasicMaterial({ map: t, transparent: true, opacity: 0, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }));
  m.rotation.x = -Math.PI / 2; m.rotation.z = Math.PI / 8; m.position.y = 0.36 * s + 0.0004 * s; m.renderOrder = 5;
  m.userData.nitidez = (u) => { m.material.opacity = Math.max(0, Math.min(1, u)); m.visible = u > 0; }; m.userData.nitidez(0); return m;
}
/* Diamante com o número gravado (takes 47 e 48): diamanteOito 'escaneado' com a gravação. gravado(u) = nitidez. */
export function diamanteGravado(tamanho = 0.05) { const d = diamanteOito(tamanho, 'escaneado', { gravado: true }); d.userData.gravar = (u) => d.userData.gravacao.userData.nitidez(u); return d; }
/* Feixe de laser verde (take 48): faixa verde-menta translúcida e larga. Base (ponta que toca o diamante) em y = 0,
   feixe ao longo de +y com comprimento 1 (use scale.y). Oriente com quaternion. */
export function laserVerde(espessura = 0.006) { const g = new THREE.Group(); const m = new THREE.Mesh(new THREE.CylinderGeometry(espessura, espessura, 1, 10), new THREE.MeshBasicMaterial({ color: C.laser, transparent: true, opacity: 0.72, depthWrite: false })); m.position.y = 0.5; m.renderOrder = 30; g.add(m); return g; }

/* Scanner de diamante (takes 47 a 49): base branca larga em degrau, aro cinza, pedestal redondo cinza-azulado, cúpula
   de vidro transparente e feixe vermelho (o emissor fica fora do quadro na referência). Centro do pedestal em x = z = 0.
   userData: topoPedestal (y onde o diamante assenta pela ponta + ~0,8 × tamanho), feixe (grupo), varrer(altura, giro):
   põe o feixe vermelho atravessando a cúpula na altura dada (0 = pedestal, 1 = topo da cúpula) e girado em y. */
export function scannerDiamante(o = {}) {
  const g = new THREE.Group(), Rd = o.raioCupula ?? 0.3;
  box(Rd * 3.4, 0.07, Rd * 2.9, C.scannerBase, { parent: g, pos: [0, 0.035, 0], r: 0.03 });
  box(Rd * 2.6, 0.05, Rd * 2.3, C.scannerBase, { parent: g, pos: [0, 0.095, 0], r: 0.02 });
  torus(Rd * 1.02, Rd * 0.07, C.scannerAro, { parent: g, pos: [0, 0.13, 0], rot: [Math.PI / 2, 0, 0], seg: 56 });
  const y0 = 0.12; cyl(Rd * 0.5, Rd * 0.52, Rd * 0.3, C.pedestal, { parent: g, pos: [0, y0 + Rd * 0.15, 0], seg: 12 });
  const dome = new THREE.Mesh(new THREE.LatheGeometry([[Rd, 0], [Rd, Rd * 0.7], [Rd * 0.92, Rd * 1.05], [Rd * 0.7, Rd * 1.32], [Rd * 0.38, Rd * 1.5], [0, Rd * 1.56]].map(p => new THREE.Vector2(...p)), 48), new THREE.MeshToonMaterial({ color: C.cupula, transparent: true, opacity: 0.32, depthWrite: false, gradientMap: RAMP }));
  dome.position.y = y0; dome.renderOrder = 20; g.add(dome);
  const hor = new THREE.Mesh(new THREE.TorusGeometry(Rd, 0.004, 4, 64), B(C.cupulaAresta)); hor.rotation.x = Math.PI / 2; hor.position.y = y0 + Rd * 0.7; g.add(hor);
  const feixe = grp(g, [0, 0, 0]); const fx = new THREE.Mesh(new THREE.CylinderGeometry(0.0028, 0.0028, Rd * 3.2, 6), B(C.feixeVermelho)); fx.rotation.z = Math.PI / 2; feixe.add(fx);
  const topo = y0 + Rd * 0.3;
  g.userData = { topoPedestal: topo, raioCupula: Rd, cupula: dome, feixe, varrer: (alt = 0.5, giro = 0.3, incl = 0.12) => { feixe.position.y = topo + alt * Rd * 1.2; feixe.rotation.set(0, giro, incl); } };
  g.userData.varrer(); return g;
}
/* desenho do diamante em arame na tela: vértices de um octógono (mesa e cinta) e a ponta, girando em y */
function arameDiamante(x, cx, cy, R, giro, cor, lw) {
  const P = (r, y, a) => { const xx = Math.cos(a + giro) * r, zz = Math.sin(a + giro) * r; return [cx + xx * R, cy + (y + zz * 0.18) * R]; };
  const t = [], c = []; for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; t.push(P(0.62, -0.42, a)); c.push(P(1, -0.05, a + Math.PI / 8)); }
  const pt = [cx, cy + 1.05 * R]; x.strokeStyle = cor; x.lineWidth = lw; x.lineJoin = 'round'; x.beginPath();
  for (let i = 0; i < 8; i++) { const a = t[i], b = t[(i + 1) % 8], q = c[i], q2 = c[(i + 1) % 8]; x.moveTo(...a); x.lineTo(...b); x.moveTo(...q); x.lineTo(...q2); x.moveTo(...a); x.lineTo(...q); x.moveTo(...b); x.lineTo(...q); x.moveTo(...q); x.lineTo(...pt); }
  x.stroke();
}
/* Monitor do scanner (takes 47 a 49): tela com listras verticais finas, diamante em arame girando e textos.
   Frente = +z; centro da tela em y = altura. userData.tela({ modo, progresso, giro }) redesenha:
   modo 'scan' (azul: título, barra e porcentagem), 'confere' (azul: SÉRIE, número e CONFERE ✓ em verde),
   'reprovado' (vinho: arame vermelho-rosado, SÉRIE, SEM SÉRIE e X vermelho). progresso 0..1; giro em rad. */
export function monitorScanner(o = {}) {
  const g = new THREE.Group(), w = o.largura ?? 1.2, h = w * 0.58, alt = o.altura ?? 1.0;
  box(0.05, alt - h / 2, 0.05, C.monitorMoldura, { parent: g, pos: [0, (alt - h / 2) / 2, -0.06], r: 0.01 }); box(0.4, 0.03, 0.25, C.monitorMoldura, { parent: g, pos: [0, 0.015, -0.06], r: 0.01 });
  box(w + 0.06, h + 0.06, 0.05, C.monitorMoldura, { parent: g, pos: [0, alt, -0.03], r: 0.012 });
  const cv = document.createElement('canvas'); cv.width = 1024; cv.height = Math.round(1024 * h / w); const x = cv.getContext('2d');
  const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
  const tela = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: tex })); tela.position.set(0, alt, 0.0); g.add(tela);
  const desenhar = ({ modo = 'scan', progresso = 0.79, giro = 0 } = {}) => {
    const W = cv.width, H = cv.height, verm = modo === 'reprovado';
    x.fillStyle = verm ? C.telaVinho : C.telaAzul; x.fillRect(0, 0, W, H); x.fillStyle = verm ? C.telaVinhoListra : C.telaAzulListra; for (let i = 0; i < W; i += 14) x.fillRect(i, 0, 3, H);
    arameDiamante(x, W * 0.3, H * 0.46, H * 0.3, giro, verm ? C.arameVermelho : C.arameCiano, H * 0.012);
    x.textAlign = 'left'; x.textBaseline = 'middle'; const X0 = W * 0.58;
    if (modo === 'scan') { x.fillStyle = '#ffffff'; x.font = `800 ${H * 0.1}px ${FONT}`; x.fillText(TEXTOS.scan, X0, H * 0.27); x.fillStyle = C.barraFundo; x.fillRect(X0, H * 0.38, W * 0.34, H * 0.07); x.fillStyle = C.arameCiano; x.fillRect(X0, H * 0.38, W * 0.34 * Math.max(0, Math.min(1, progresso)), H * 0.07); x.fillStyle = '#ffffff'; x.font = `800 ${H * 0.09}px ${FONT}`; x.fillText(`${Math.round(progresso * 100)}%`, X0, H * 0.54); }
    else if (modo === 'confere') { x.fillStyle = '#ffffff'; x.font = `800 ${H * 0.07}px ${FONT}`; x.fillText(TEXTOS.telaSerie, X0, H * 0.3); x.fillStyle = C.telaVerde; x.font = `800 ${H * 0.11}px ${FONT}`; x.fillText(TEXTOS.numero, X0, H * 0.45); x.font = `800 ${H * 0.08}px ${FONT}`; x.fillText(TEXTOS.telaConfere, X0, H * 0.59); }
    else { x.fillStyle = '#ffffff'; x.font = `800 ${H * 0.07}px ${FONT}`; x.fillText(TEXTOS.telaSerie, X0, H * 0.25); x.fillStyle = C.telaVermelho; x.font = `800 ${H * 0.11}px ${FONT}`; TEXTOS.telaSemSerie.forEach((l, i) => x.fillText(l, X0, H * (0.42 + i * 0.13))); x.strokeStyle = C.telaVermelho; x.lineWidth = H * 0.02; x.lineCap = 'round'; const cx = W * 0.86, cy = H * 0.8, s = H * 0.08; x.beginPath(); x.moveTo(cx - s * 0.7, cy - s); x.lineTo(cx + s * 0.7, cy + s); x.moveTo(cx + s * 0.7, cy - s); x.lineTo(cx - s * 0.7, cy + s); x.stroke(); }
    tex.needsUpdate = true;
  };
  desenhar(o.tela); g.userData = { tela: desenhar, alturaTela: alt, larguraTela: w, alturaDaTela: h }; return g;
}

/* Porta de madeira lisa com maçaneta dourada e batente. Dobradiça à direita (x = +largura/2), abre para o lado de cá (+z),
   como na referência (folha aberta à direita do vão, de frente para a câmera).
   userData.abrir(u): u de 0 (fechada) a 1 (aberta ~ 95°). */
export function portaMadeira(o = {}) {
  const w = o.largura ?? 0.95, h = o.altura ?? 2.15, g = new THREE.Group();
  box(0.1, h + 0.1, 0.16, C.batente, { parent: g, pos: [-w / 2 - 0.05, (h + 0.1) / 2, 0], r: 0.01 }); box(0.1, h + 0.1, 0.16, C.batente, { parent: g, pos: [w / 2 + 0.05, (h + 0.1) / 2, 0], r: 0.01 }); box(w + 0.3, 0.12, 0.18, C.batente, { parent: g, pos: [0, h + 0.06, 0], r: 0.01 });
  const pv = grp(g, [w / 2, 0, 0.02]); box(w, h, 0.05, C.porta, { parent: pv, pos: [-w / 2, h / 2, 0], r: 0.01 });
  for (const s of [1, -1]) sph(0.035, C.dourado, { parent: pv, pos: [-w + 0.09, h * 0.47, s * 0.045], seg: 14 });
  g.userData.abrir = (u) => { pv.rotation.y = u * 1.65; }; g.userData.folha = pv; return g;
}
/* Parede com lambri: verde-escura em cima, lambri de madeira marrom embaixo com friso, moldura no alto.
   o.vao = { x, largura, altura } deixa o vão de uma porta. Frente = +z, base em y = 0. */
export function paredeLambri(w = 6, h = 3.2, o = {}) {
  const g = new THREE.Group(), lb = o.alturaLambri ?? 1.05, e = 0.12;
  const parte = (x0, x1, y0, y1, cor, dz = 0, ee = e) => { if (x1 - x0 < 0.01 || y1 - y0 < 0.01) return; box(x1 - x0, y1 - y0, ee, cor, { parent: g, pos: [(x0 + x1) / 2, (y0 + y1) / 2, dz], r: 0.005 }); };
  const faixas = o.vao ? [[-w / 2, o.vao.x - o.vao.largura / 2], [o.vao.x + o.vao.largura / 2, w / 2]] : [[-w / 2, w / 2]];
  for (const [a, b] of faixas) { parte(a, b, 0, lb, C.lambri, 0.03, e + 0.06); parte(a, b, lb, h, C.paredeVerde); parte(a, b, lb - 0.02, lb + 0.06, C.lambriFriso, 0.07, 0.04); parte(a, b, h - 0.62, h - 0.5, C.lambriFriso, 0.05, 0.05); }
  if (o.vao) { parte(o.vao.x - o.vao.largura / 2, o.vao.x + o.vao.largura / 2, o.vao.altura, h, C.paredeVerde); parte(o.vao.x - o.vao.largura / 2, o.vao.x + o.vao.largura / 2, h - 0.62, h - 0.5, C.lambriFriso, 0.05, 0.05); }
  return g;
}
/* Quadro marrom pendurado: retângulo marrom liso com contorno (centro em y = 0, frente = +z). */
export function quadroMarrom(w = 1.3, h = 0.95) { const g = new THREE.Group(); box(w, h, 0.05, C.quadro, { parent: g, pos: [0, 0, 0.025], r: 0.01 }); return g; }

/* Sala de compra (takes 42, 45, 46, 50): paredes e teto azul-marinho escuros, piso de tábuas, mesa curva verde,
   cadeiras vermelhas dos dois lados, luminárias, suporte com diamante, papéis e bandeja; canto azul-marinho.
   Lado de cá (+z) = onde fica o comprador idoso de costas (t42) e a câmera dos takes 45 e 50; lado de lá (-z) = onde
   se senta o comprador de chapéu-coco (t42) e o ladrão disfarçado (t45, t46, t50). */
export function ambienteSalaCompra(scene, o = {}) {
  scene.background = new THREE.Color(C.salaParede);
  if (o.luzes !== false) { scene.add(new THREE.HemisphereLight('#ffffff', '#6a4a30', 1.45)); const sun = new THREE.DirectionalLight('#fff4e2', 1.9); sun.position.set(4, 9, 6); sun.castShadow = true; sun.shadow.mapSize.set(4096, 4096); Object.assign(sun.shadow.camera, { left: -8, right: 8, top: 8, bottom: -8, near: 0.5, far: 30 }); sun.shadow.bias = -0.0005; scene.add(sun); }
  const p = {};
  p.piso = pisoTabuas(20, 20); scene.add(p.piso);
  box(20, 5, 0.2, C.salaParede, { parent: scene, pos: [0, 2.5, -3.5], r: 0 }); box(0.2, 5, 20, C.salaParede, { parent: scene, pos: [-6, 2.5, 0], r: 0 }); box(0.2, 5, 20, C.salaParede, { parent: scene, pos: [6, 2.5, 0], r: 0 });
  p.mesa = at(scene, mesaCompra(), 0, 0, 0); const M = p.mesa.userData;
  const lado = (fa, fl, dz) => { const q = M.noTampo(fa, fl); return V(q.x, 0, q.z + dz); };
  p.cadeirasLa = [-0.8, -0.47, -0.15, 0.17, 0.5, 0.82].map(fa => { const q = lado(fa, 1, -0.55); const c = at(scene, cadeiraVermelha(), q.x, 0, q.z, fa * 0.4); return c; }); /* viradas para a mesa: normal da curva no ângulo 0,4 × fa */
  p.cadeirasCa = [-0.3, 0.7].map(fa => { const q = lado(fa, 0, 0.55); return at(scene, cadeiraVermelha(), q.x, 0, q.z, Math.PI + fa * 0.4); });
  const tampo = (fa, fl) => M.noTampo(fa, fl);
  let q = tampo(-0.11, 0.57); p.luminaria = at(scene, luminariaBanqueiro(), q.x, q.y, q.z, 0.3);
  q = tampo(0.6, 0.5); p.luminaria2 = at(scene, luminariaBanqueiro(), q.x, q.y, q.z, -0.2);
  q = tampo(-0.2, 0.85); p.suporte = at(scene, suporteDiamante(), q.x, q.y, q.z); p.diamante = diamanteOito(0.03); p.diamante.position.set(q.x, q.y + p.suporte.userData.topo + 0.8 * 0.03, q.z); scene.add(p.diamante);
  q = tampo(0.17, 0.5); p.suporteLadrao = at(scene, suporteDiamante(), q.x, q.y, q.z);
  p.papeis = [[-0.06, 0.78, 0.4], [-0.38, 0.45, -0.3], [0.3, 0.75, 0.2], [-0.6, 0.55, 0.6]].map(([fa, fl, r]) => { const k = tampo(fa, fl); return at(scene, folhaPapel(), k.x, k.y, k.z, r); });
  q = tampo(0.07, 0.62); p.bandeja = at(scene, bandejaDiamantes(), q.x, q.y, q.z, 0.15);
  p.brilho = A.sparkle2(0.12); p.brilho.position.copy(p.diamante.position).add(V(0, 0.05, 0)); p.brilho.userData.billboard = true; scene.add(p.brilho);
  const cl = lado(0.17, 1, -0.55), cc = lado(-0.3, 0, 0.55);
  return { pecas: p, marcas: {
    ladraoSentado: { pos: cl, olha: '+z', giro: 0.068, nota: 'centro da cadeira do lado de lá em fa = 0,17 (takes 45, 46, 50), virada para +z girada 0,068 rad (giro); o quadril fica 0,07 atrás da marca, no sentido da cadeira; sentar(m, 0,54) de pecas_personagens.js; suporte vazio à frente em pecas.suporteLadrao' },
    guardaEmPe: { pos: V(cl.x - 0.75, 0, cl.z - 0.45), olha: '+z, virado para o ladrão' },
    compradorIdoso: { pos: cc, olha: '-z (de costas para a câmera do take 42)' },
    compradorChapeu: { pos: lado(0.17, 1, -0.55), olha: '+z', nota: 'take 42: na mesma cadeira em que o ladrão senta depois (takes 45 a 50)' },
    camT42: { pos: V(-0.3, 2.25, 1.75), alvo: V(-0.3, 0.59, -1.25), fov: 50, nota: 'aprox. o quadro de 0 s do take 42: por cima da mesa, olhando o lado de lá; borda de trás da mesa a ~55%, pé da parede a ~39%, luminária no centro-esquerda, suporte com diamante à esquerda dela, bandeja à direita, comprador de chapéu-coco cortado à direita; o comprador idoso fica à esquerda, fora do quadro (entra quando a câmera desliza para a esquerda)' },
    camT45: { pos: V(cl.x - 0.15, 1.15, M.noTampo(0, 0).z + 2.2), alvo: V(cl.x - 0.15, 1.05, cl.z), fov: 40, nota: 'aprox. o quadro de 0 s do take 45' },
  } };
}
/* Corredor de entrada (take 44): parede com lambri e porta de madeira aberta no fundo, piso de tábuas,
   canto de parede azul-marinho à esquerda (a sala de compra). */
export function ambienteCorredor(scene, o = {}) {
  scene.background = new THREE.Color(C.paredeVerde);
  if (o.luzes !== false) { scene.add(new THREE.HemisphereLight('#ffffff', '#6a4a30', 1.45)); const sun = new THREE.DirectionalLight('#fff4e2', 1.9); sun.position.set(-3, 8, 6); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -6, right: 6, top: 6, bottom: -6, near: 0.5, far: 30 }); scene.add(sun); }
  const p = {};
  p.piso = pisoTabuas(14, 14); scene.add(p.piso);
  p.parede = at(scene, paredeLambri(8, 3.4, { vao: { x: 0.4, largura: 1.0, altura: 2.2 } }), 0, 0, -3);
  p.porta = at(scene, portaMadeira(), 0.4, 0, -3); p.porta.userData.abrir(o.abertura ?? 0.62);
  p.paredeLado = at(scene, paredeLambri(8, 3.4), 3.2, 0, 0, -Math.PI / 2);
  box(0.2, 3.4, 4, C.salaParede, { parent: scene, pos: [-2.4, 1.7, 1.2], r: 0 });
  box(8, 3.4, 0.2, C.paredeVerde, { parent: scene, pos: [0, 1.7, -3.5], r: 0 });
  return { pecas: p, marcas: {
    ladraoNaPorta: { pos: V(0.4, 0, -3.3), olha: '+z', nota: 'no vão da porta (0 s)' },
    ladraoParado: { pos: V(-0.2, 0, 0.6), olha: '+z', nota: 'perto da câmera (0,8 s)' },
    camT44: { pos: V(-0.1, 1.35, 4.2), alvo: V(0.2, 1.25, -3), fov: 40, nota: 'aprox. o quadro de 0 s do take 44' },
  } };
}
/* Canto do scanner (takes 47 a 49): parede verde-escura com lambri e quadro marrom, tampo verde da mesa, scanner com
   diamante e monitor atrás da cúpula. */
export function ambienteScanner(scene, o = {}) {
  scene.background = new THREE.Color(C.paredeVerde);
  if (o.luzes !== false) { scene.add(new THREE.HemisphereLight('#ffffff', '#6a4a30', 1.5)); const sun = new THREE.DirectionalLight('#fff4e2', 1.8); sun.position.set(3, 8, 5); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -4, right: 4, top: 4, bottom: -4, near: 0.5, far: 30 }); scene.add(sun); }
  const p = {};
  p.piso = pisoTabuas(12, 12); scene.add(p.piso);
  p.parede = at(scene, paredeLambri(8, 3.6), 0, 0, -1.6);
  p.quadro = at(scene, quadroMarrom(1.3, 0.95), 0.45, 2.55, -1.52);
  p.mesa = at(scene, mesaCompra({ raio: 12, angulo: 0.5, largura: 1.6 }), 0, 0, 0.2);
  const tz = p.mesa.userData.noTampo(0, 0.5), ty = p.mesa.userData.alturaTampo;
  p.scanner = at(scene, scannerDiamante(), 0, ty, tz.z + 0.1);
  p.monitor = at(scene, monitorScanner({ largura: 1.25, altura: 1.05 }), 0, ty, tz.z - 0.55);
  p.diamante = diamanteGravado(0.07); p.diamante.position.set(0, ty + p.scanner.userData.topoPedestal + 0.8 * 0.07, tz.z + 0.1); scene.add(p.diamante);
  const dp = p.diamante.position;
  return { pecas: p, marcas: {
    diamante: { pos: dp.clone(), nota: 'ponta do diamante no pedestal' },
    compradorIdoso: { pos: V(-0.9, 0, tz.z - 0.9), olha: '+z, olhando o scanner' },
    camT47: { pos: V(dp.x + 0.02, dp.y + 0.16, dp.z + 0.62), alvo: V(dp.x, dp.y - 0.02, dp.z), fov: 40, nota: 'aprox. o quadro de 0 s do take 47 (close da cúpula)' },
    camT47fim: { pos: V(0, ty + 1.3, tz.z + 2.7), alvo: V(0, ty + 0.8, tz.z - 0.5), fov: 40, nota: 'aprox. o quadro de 3,7 s do take 47 e de 0 s do take 49' },
  } };
}

/* =============================== GRÁFICOS DE TELA (2D, por cima do quadro) =============================== */

/* Balão de fala (take 50): oval branco com contorno preto e ponta para baixo, texto preto grosso.
   Chame dentro do `depois` de quadro(): desenharBalao(ctx, W, H, texto, u, { x, y }), x e y = centro em fração do
   quadro; u de 0 a 1 = entrada (cresce de 30% a 100% com leve passada); u <= 0 não desenha. Medida da referência:
   centro em 30,5% da largura e 10,5% da altura, largura 24% do quadro. */
export function desenharBalao(ctx, W, H, texto = TEXTOS.balao, u = 1, o = {}) {
  if (u <= 0) return; u = Math.min(1, u); const s = u < 0.7 ? 0.3 + (1.06 - 0.3) * (u / 0.7) : 1.06 - 0.06 * ((u - 0.7) / 0.3);
  const cx = W * (o.x ?? 0.305), cy = H * (o.y ?? 0.105); let fs = H * (o.fonte ?? 0.027);
  ctx.save(); ctx.translate(cx, cy); ctx.scale(s, s); ctx.font = `800 ${fs}px ${o.nomeFonte || 'Poppins'}`;
  const tw = ctx.measureText(texto).width, rx = Math.max(W * (o.largura ?? 0.24) / 2, tw / 2 + fs * 0.9), ry = fs * 1.35, lw = Math.max(2, W * 0.004);
  ctx.beginPath(); ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2); ctx.fillStyle = '#ffffff'; ctx.fill(); ctx.lineWidth = lw; ctx.strokeStyle = C0.black; ctx.stroke();
  const P = (t) => [rx * Math.cos(t), ry * Math.sin(t)], b1 = P(0.33 * Math.PI), b2 = P(0.43 * Math.PI), tip = [rx * 0.2, ry + fs * 1.0];
  ctx.beginPath(); ctx.moveTo(...b1); ctx.lineTo(...tip); ctx.lineTo(...b2); ctx.closePath(); ctx.fillStyle = '#ffffff'; ctx.fill();
  ctx.beginPath(); ctx.moveTo(...b1); ctx.lineTo(...tip); ctx.lineTo(...b2); ctx.lineWidth = lw; ctx.strokeStyle = C0.black; ctx.stroke();
  ctx.beginPath(); ctx.ellipse(0, 0, rx, ry, 0, 0.345 * Math.PI, 0.415 * Math.PI); ctx.lineWidth = lw * 1.3; ctx.strokeStyle = '#ffffff'; ctx.stroke();
  ctx.fillStyle = C0.black; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(texto, 0, fs * 0.05);
  ctx.restore();
}

/* Peças do caso sifão. Unidade: metro. Um mundo só: a casa em corte no plano z = 0, vista de frente.
   Da esquerda para a direita: vitrine 1775 (fora da casa, x -1,5) | banheiro: pia com sifão em U (x 0), vaso com o
   sifão escondido na louça (x 1,45), ralo sifonado no piso (x 2,4) | poço com o tubo de queda (x 3,6), que desce até a
   caixa de inspeção com esgoto (y -2,4) e sobe pelo telhado (ventilação). Sob o piso, o ramal leva tudo ao tubo de queda.
   Camadas em profundidade (afastamento mínimo de 1 cm entre superfícies que se cobrem):
     z 0 ........ frente dos cortes (paredes dos canos, louça, laje, paredes da casa)
     z -0,01 .... frente da água (fica atrás da parede cortada; não briga com ela)
     z -0,035 ... miolo escuro do cano (o fundo da metade de trás)
     z -0,06 .... corpo de trás da louça (o que sobra do vaso atrás do corte)
     z -0,25 .... terra sob a casa; z -0,6 parede de azulejo e piso. */
import { THREE, RAMP, addOutline, cyl, sph, box, grp, ctex, rnd, setSeed, lathe } from '../../../nucleo/core.js';
import { PALETA as P } from '../estilo.js';
import * as C from './caminhos.js';

const V2 = (p) => new THREE.Vector2(p[0], p[1]);
const ret = (x0, y0, x1, y1) => [[x0, y0], [x1, y0], [x1, y1], [x0, y1]];
export const toon = (cor, o = {}) => new THREE.MeshToonMaterial({ color: cor, gradientMap: RAMP, ...o });

/* hachura diagonal do corte; dens = repetições por metro */
const hachCache = new Map();
export function hach(cor, risco, dens = 40) {
  const k = cor + risco + dens; if (hachCache.has(k)) return hachCache.get(k);
  const t = ctex(64, 64, (x, w, h) => { x.fillStyle = cor; x.fillRect(0, 0, w, h); x.strokeStyle = risco; x.lineWidth = 7;
    for (let c = -w; c <= 2 * w; c += w / 2) { x.beginPath(); x.moveTo(c, h); x.lineTo(c + h, 0); x.stroke(); } });
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(dens, dens);
  const m = toon('#ffffff', { map: t }); hachCache.set(k, m); return m;
}
/* seção extrudada: frente em z = zf, espessura prof para trás. o.lado = material das laterais (ex.: topo da laje = piso) */
export function secao(pts, prof, mat, o = {}) {
  const s = new THREE.Shape(pts.map(V2)); for (const f of o.furos || []) s.holes.push(new THREE.Path(f.map(V2)));
  const g = new THREE.ExtrudeGeometry(s, { depth: prof, bevelEnabled: false, curveSegments: 8 }); g.translate(0, 0, (o.zf ?? 0) - prof);
  const mm = mat.isMaterial ? mat : toon(mat); const m = new THREE.Mesh(g, o.lado ? [mm, o.lado] : mm); m.castShadow = o.sombra !== false; m.receiveShadow = true;
  if (o.out !== false) addOutline(m, true); if (o.parent) o.parent.add(m); return m;
}
/* polígono que muda a cada quadro (água, esgoto, golfada, vácuo): refaz a geometria só quando a chave muda */
export class Poligono {
  constructor(parent, mat, { zf = -0.01, prof = 0.012, contorno = true } = {}) { this.g = grp(parent); this.mat = mat; this.zf = zf; this.prof = prof; this.contorno = contorno; this.m = null; this.chave = null; }
  set(poly, chave) {
    if (chave !== undefined && chave === this.chave) return; this.chave = chave;
    if (this.m) { this.g.remove(this.m); this.m.geometry.dispose(); for (const c of this.m.children) c.geometry.dispose(); this.m = null; }
    if (!poly || poly.length < 3) return;
    this.m = secao(poly, this.prof, this.mat, { zf: this.zf, out: this.contorno, sombra: false, parent: this.g });
  }
}

/* paredes de um cano de raio fixo, com lacunas (onde outro cano entra): lacunas[lado] = [[s0, s1], ...] em metros */
function paredesCano(parent, c, r, parede, mat, { lacunas = {}, prof = 0.04, fundo = null } = {}) {
  const S = C.acumulado(c), tot = S[S.length - 1]; const pecas = [];
  for (const lado of [1, -1]) {
    const gaps = (lacunas[lado] || []).slice().sort((a, b) => a[0] - b[0]); let a = 0; const tre = [];
    for (const [g0, g1] of gaps) { if (g0 > a) tre.push([a, g0]); a = Math.max(a, g1); } if (a < tot) tre.push([a, tot]);
    for (const [s0, s1] of tre) if (s1 - s0 > 0.002) pecas.push(secao(C.faixa(C.corta(c, s0, s1), lado * r, lado * (r + parede)), prof, mat, { parent }));
  }
  if (fundo) pecas.push(secao(C.faixa(c, -r, r), 0.005, fundo, { zf: -0.035, out: false, sombra: false, parent }));
  return pecas;
}
/* paredes de raio variável (cuba, bacia do vaso): grossura por ponto */
function paredesVar(parent, c, r, grossura, mat, prof = 0.05) {
  for (const lado of [1, -1]) secao(C.faixa(c, (i) => lado * r[i], (i) => lado * (r[i] + grossura(i, lado))), prof, mat, { parent });
}
const sDe = (c, y, x = null) => { const S = C.acumulado(c); let b = 0, d = 1e9; c.forEach(([px, py], i) => { const e = Math.abs(py - y) + (x == null ? 0 : Math.abs(px - x)); if (e < d) { d = e; b = i; } }); return S[b]; };

/* ---------- casa ---------- */
function casa(scene) {
  const g = grp(scene); setSeed(9);
  const tij = hach(P.tijolo, P.tijoloRisco, 9), conc = hach(P.concreto, P.concretoRisco, 9);
  const piso = toon(P.piso);
  /* laje do piso com furos para os canos (cada furo 1 cm maior que o cano) */
  const furos = [[C.PIA.xDesce - 0.04, C.PIA.xDesce + 0.04], [C.VASO.xSaida - 0.065, C.VASO.xSaida + 0.065], [C.RALO.x0 - 0.01, C.RALO.xDesce + 0.04], [C.X_QUEDA - 0.075, C.X_QUEDA + 0.075]];
  /* furos só na frente (6 cm): atrás a laje é inteira, e pelo furo se vê concreto, não o céu */
  let x = -2.6; for (const [a, b] of furos) { secao(ret(x, -0.15, a, 0), 0.06, conc, { parent: g, lado: piso }); x = b; } secao(ret(x, -0.15, 7.2, 0), 0.06, conc, { parent: g, lado: piso });
  secao(ret(-2.6, -0.15, 7.2, 0), 0.54, conc, { parent: g, lado: piso, zf: -0.06 });
  secao(ret(C.RALO.x1 + 0.01, -0.06, C.RALO.xDesce + 0.04, 0), 0.06, conc, { parent: g, lado: piso }); /* tampa a laje sobre o cano do ralo */
  /* grama do lado de fora */
  for (const [a, b] of [[-2.6, -0.65], [3.95, 7.2]]) secao(ret(a, 0, b, 0.025), 0.6, toon(P.grama), { parent: g });
  /* paredes cortadas: esquerda, direita do banheiro, fundo do poço; teto e telhado */
  secao(ret(-0.65, 0, -0.5, 2.75), 0.6, tij, { parent: g }); secao(ret(3.25, 0, 3.40, 2.50), 0.6, tij, { parent: g }); secao(ret(3.80, 0, 3.95, 2.75), 0.6, tij, { parent: g });
  secao(ret(-0.65, 2.75, C.X_QUEDA - 0.075, 2.90), 0.06, conc, { parent: g }); secao(ret(C.X_QUEDA + 0.075, 2.75, 3.95, 2.90), 0.06, conc, { parent: g });
  secao(ret(-0.65, 2.75, 3.95, 2.90), 0.54, conc, { parent: g, zf: -0.06 });
  const telha = hach(P.telha, P.telhaRisco, 14);
  secao(ret(-0.75, 2.90, C.X_QUEDA - 0.075, 2.96), 0.6, telha, { parent: g }); secao(ret(C.X_QUEDA + 0.075, 2.90, 4.05, 2.96), 0.6, telha, { parent: g });
  /* parede do fundo: azulejo no banheiro, reboco no poço e no forro */
  const azul = ctex(256, 256, (c, w, h) => { c.fillStyle = P.azulejo; c.fillRect(0, 0, w, h); c.strokeStyle = P.azulejoJunta; c.lineWidth = 6; c.strokeRect(0, 0, w, h); }, { rep: [3.75 / 0.2, 2.75 / 0.2] });
  const fundo = new THREE.Mesh(new THREE.PlaneGeometry(3.75, 2.75), toon('#ffffff', { map: azul })); fundo.position.set(1.375, 1.375, -0.6); fundo.receiveShadow = true; g.add(fundo);
  const poco = new THREE.Mesh(new THREE.PlaneGeometry(0.4, 2.75), toon(P.poco)); poco.position.set(3.6, 1.375, -0.6); poco.receiveShadow = true; g.add(poco);
  /* terra sob a casa (fundo do corte do chão), com pedrinhas */
  const terra = ctex(256, 256, (c, w, h) => { c.fillStyle = P.terra; c.fillRect(0, 0, w, h); for (let i = 0; i < 70; i++) { c.fillStyle = i % 3 ? P.terraPedra : '#b08a62'; c.beginPath(); c.ellipse(rnd() * w, rnd() * h, 3 + rnd() * 7, 2 + rnd() * 5, rnd() * 3, 0, 7); c.fill(); } }, { rep: [9.8 / 0.8, 3.2 / 0.8] });
  const chao = new THREE.Mesh(new THREE.PlaneGeometry(9.8, 3.2), toon('#ffffff', { map: terra })); chao.position.set(2.3, -1.75, -0.25); chao.receiveShadow = true; g.add(chao);
  /* espelho e bancada da pia */
  box(0.56, 0.62, 0.02, P.cromoEsc, { parent: g, pos: [0, 1.48, -0.585], r: 0.008 });
  const esp = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.56), toon(P.espelho)); esp.position.set(0, 1.48, -0.57); g.add(esp);
  const ped = hach(P.pedra, P.pedraRisco, 25);
  secao(ret(-0.5, 0.90, -C.PIA.rBorda, 0.94), 0.55, ped, { parent: g }); secao(ret(C.PIA.rBorda, 0.90, 0.46, 0.94), 0.55, ped, { parent: g });
  /* torneira (cortada ao meio, cromada) */
  const torn = C.arredonda([[0.30, 0.94], [0.30, 1.08], [0.09, 1.08], [0.09, 1.03]], [0.05, 0.03]);
  secao(C.faixa(torn, -0.012, 0.012), 0.024, hach(P.cromo, P.cromoEsc, 120), { parent: g, zf: 0 });
  return g;
}

/* ---------- pia: cuba de louça + sifão em U de PVC + cano que desce ao ramal ---------- */
function pia(parent, lacunaVent) {
  const g = grp(parent); const { c, r, iBacia } = C.PIA;
  const louca = hach(P.louca, P.loucaRisco, 60), pvc = hach(P.pvc, P.pvcRisco, 120), miolo = toon(P.miolo);
  /* cuba: borda grossa embaixo (perfil de fora = perfil de dentro abaixado 2 cm) */
  const cb = c.slice(0, iBacia + 1), rb = r.slice(0, iBacia + 1);
  const rFora = (y) => 0.02 + 0.21 * Math.pow(C.cl((y + 0.02 - 0.76) / 0.14), 0.55) + 0.016;
  paredesVar(g, cb, rb, (i) => Math.max(0.012, rFora(cb[i][1]) - rb[i]), louca);
  secao(C.faixa(cb, (i) => -rb[i], (i) => rb[i]), 0.005, miolo, { zf: -0.035, out: false, sombra: false, parent: g });
  /* PVC: do ralo da cuba até o ramal; lacuna do lado direito do cano que desce, onde a ventilação entra */
  const cp = c.slice(iBacia);
  const sTe = sDe(cp, C.PIA.yTe, C.PIA.xDesce);
  paredesCano(g, cp, 0.02, 0.008, pvc, { fundo: miolo, lacunas: { 1: [[sTe - 0.028, sTe + 0.028]] } });
  /* tampão da lacuna: some quando a ventilação aparece */
  const tampa = secao(C.faixa(C.corta(cp, sTe - 0.028, sTe + 0.028), 0.02, 0.028), 0.04, pvc, { parent: g });
  /* válvula do ralo da cuba (anel cromado) e tampão de borracha que sobe para a pia esvaziar */
  const crom = hach(P.cromo, P.cromoEsc, 120);
  for (const s of [-1, 1]) secao(ret(s > 0 ? 0.028 : -0.045, 0.745, s > 0 ? 0.045 : -0.028, 0.765), 0.05, crom, { parent: g });
  const plug = grp(g); secao(ret(-0.026, 0.0, 0.026, 0.016), 0.04, hach('#3b3f46', '#25282d', 150), { parent: plug, zf: 0.0 });
  secao(ret(-0.004, 0.016, 0.004, 0.05), 0.03, toon(P.cromoEsc), { parent: plug, zf: -0.005 }); plug.position.set(0, 0.758, 0);
  /* porca de união do sifão (anéis cromados na entrada e na saída) */
  for (const [x0, y0, x1, y1] of [[-0.034, 0.60, -0.026, 0.63], [0.026, 0.60, 0.034, 0.63]]) secao(ret(x0, y0, x1, y1), 0.045, crom, { parent: g });
  return { g, tampa, plug };
}

/* ---------- vaso sanitário em corte ---------- */
function vaso(parent) {
  const g = grp(parent); const { c, r } = C.VASO; const X = C.X_VASO;
  const louca = hach(P.louca, P.loucaRisco, 60), miolo = toon(P.miolo);
  /* corpo de trás (o que sobra da louça atrás do corte) */
  secao([[X - 0.25, 0.42], [X + 0.22, 0.42], [X + 0.30, 0.30], [X + 0.31, 0.0], [X - 0.05, 0.0], [X - 0.11, 0.17], [X - 0.25, 0.36]], 0.30, toon(P.loucaCorpo), { zf: -0.06, parent: g });
  /* paredes cortadas da louça: na bacia a parede da frente é grossa e a de trás encontra o tanque */
  paredesVar(g, c, r, (i, lado) => (c[i][1] > 0.3 ? 0.03 : 0.022), louca);
  secao(C.faixa(c, (i) => -r[i], (i) => r[i]), 0.005, miolo, { zf: -0.035, out: false, sombra: false, parent: g });
  /* borda e assento */
  secao(ret(X - 0.265, 0.415, X - 0.17, 0.445), 0.05, louca, { parent: g }); secao(ret(X + 0.09, 0.415, X + 0.19, 0.445), 0.05, louca, { parent: g });
  secao(ret(X - 0.27, 0.447, X + 0.17, 0.472), 0.38, toon('#f2f4f6'), { parent: g, zf: -0.005 });
  /* caixa acoplada cortada, com água */
  const cx0 = X + 0.17, cx1 = X + 0.42, cy0 = 0.48, cy1 = 0.84;
  secao(ret(cx0, cy0, cx1, cy1), 0.05, louca, { parent: g, furos: [ret(cx0 + 0.015, cy0 + 0.015, cx1 - 0.015, cy1 - 0.015)] });
  secao(ret(cx0 + 0.015, cy0 + 0.015, cx1 - 0.015, cy1 - 0.015), 0.005, toon('#cfdbe3'), { zf: -0.035, out: false, parent: g });
  secao(ret(cx1 - 0.07, cy1, cx1 - 0.03, cy1 + 0.015), 0.03, toon(P.cromo), { parent: g });
  /* saída de PVC sob o piso até o ramal */
  paredesCano(g, C.VASO_DESCE.c, C.VASO_DESCE.r, 0.01, hach(P.pvc, P.pvcRisco, 120), { fundo: miolo });
  return { g, caixa: [cx0 + 0.015, cy0 + 0.015, cx1 - 0.015, cy1 - 0.015] };
}

/* ---------- ralo de chão sifonado ---------- */
function ralo(parent) {
  const g = grp(parent); const R = C.RALO; const pvc = hach(P.pvc, P.pvcRisco, 120), miolo = toon(P.miolo), w = 0.01;
  secao(ret(R.x0 - w, R.fundo - w, R.x0, R.topo), 0.05, pvc, { parent: g });                   // lado esquerdo
  secao(ret(R.x0 - w, R.fundo - w, R.x1 + w, R.fundo), 0.05, pvc, { parent: g });              // fundo
  secao(ret(R.x1, R.fundo - w, R.x1 + w, R.saidaY - R.rSaida - 0.008), 0.05, pvc, { parent: g }); // direito, abaixo da saída
  secao(ret(R.x1, R.saidaY + R.rSaida + 0.008, R.x1 + w, 0), 0.05, pvc, { parent: g });          // direito, acima da saída
  secao(ret(R.lam0, R.lamBase, R.lam1, 0), 0.05, pvc, { parent: g });                          // lâmina (sobe até o piso)
  secao(ret(R.lam1, R.topo, R.x1 + w, 0), 0.05, pvc, { parent: g });                           // tampa fechada do lado da saída
  /* grelha só sobre a entrada: barrinhas */
  for (let i = 0; i < 5; i++) { const x0 = R.x0 + 0.004 + i * 0.018; secao(ret(x0, R.topo, x0 + 0.01, 0), 0.05, toon(P.cromo), { parent: g }); }
  secao(ret(R.x0, R.fundo, R.x1, R.topo), 0.005, miolo, { zf: -0.035, out: false, sombra: false, parent: g });
  paredesCano(g, R.c, R.rSaida, 0.008, pvc, { fundo: miolo });
  return { g };
}

/* ---------- ramal, tubo de queda, ventilação, caixa de inspeção ---------- */
function rede(parent) {
  const g = grp(parent); const pvc = hach(P.pvc, P.pvcRisco, 80), miolo = toon(P.miolo);
  const xs = (x) => (x - 0.32) * C.acumulado(C.RAMAL.c).at(-1) / (C.X_QUEDA - C.R_QUEDA - 0.32);
  const lac = (x, rr) => [xs(x) - rr, xs(x) + rr];
  paredesCano(g, C.RAMAL.c, C.R_RAMAL, 0.01, pvc, { fundo: miolo, lacunas: { 1: [lac(C.PIA.xDesce, 0.028), lac(C.VASO.xSaida, 0.055), lac(C.RALO.xDesce, 0.028)] } });
  secao(ret(0.31, C.RAMAL_Y(0.32) - 0.06, 0.32, C.RAMAL_Y(0.32) + 0.06), 0.04, pvc, { parent: g });   // tampa da ponta do ramal
  const yb = C.RAMAL_Y(C.X_QUEDA - C.R_QUEDA), sQ = (y) => C.QUEDA.topo - y;
  const lacVent = [sQ(C.QUEDA.yVent) - 0.028, sQ(C.QUEDA.yVent) + 0.028];
  paredesCano(g, C.QUEDA.c, C.R_QUEDA, 0.01, pvc, { fundo: miolo, lacunas: { [-1]: [[sQ(yb) - 0.06, sQ(yb) + 0.06], lacVent] } });
  const tampaQ = secao(C.faixa(C.corta(C.QUEDA.c, lacVent[0], lacVent[1]), -C.R_QUEDA, -C.R_QUEDA - 0.01), 0.04, pvc, { parent: g });
  /* chapéu da ventilação no topo */
  const chapeu = grp(g); secao([[C.X_QUEDA - 0.11, 3.37], [C.X_QUEDA + 0.11, 3.37], [C.X_QUEDA, 3.45]], 0.04, pvc, { parent: chapeu });
  for (const s of [-1, 1]) secao(ret(C.X_QUEDA + s * 0.055 - 0.004, 3.30, C.X_QUEDA + s * 0.055 + 0.004, 3.37), 0.02, toon(P.cromoEsc), { parent: chapeu, zf: -0.01 });
  /* caixa de inspeção (concreto) com o esgoto e a saída para a rede */
  const K = C.CAIXA, conc = hach(P.concreto, P.concretoRisco, 12), w = 0.08;
  secao(ret(K.x0, K.y0, K.x0 + w, K.y1), 0.5, conc, { parent: g });
  secao(ret(K.x0, K.y0, K.x1, K.y0 + w), 0.5, conc, { parent: g });
  secao(ret(K.x1 - w, K.y0, K.x1, K.saidaY - K.rSaida - 0.012), 0.5, conc, { parent: g }); secao(ret(K.x1 - w, K.saidaY + K.rSaida + 0.012, K.x1, K.y1), 0.5, conc, { parent: g });
  secao(ret(K.x0, K.y1 - w, C.X_QUEDA - 0.075, K.y1), 0.5, conc, { parent: g }); secao(ret(C.X_QUEDA + 0.075, K.y1 - w, K.x1, K.y1), 0.5, conc, { parent: g });
  secao(ret(K.x0 + w, K.y0 + w, K.x1 - w, K.y1 - w), 0.005, toon('#4a4038'), { zf: -0.06, out: false, sombra: false, parent: g });
  const redeC = C.reamostra([[K.x1 - w, K.saidaY], [7.2, K.saidaY - 0.05]], 0.05);
  paredesCano(g, redeC, K.rSaida, 0.012, hach('#c9c3b8', '#a59d90', 30), { fundo: toon('#4a4038') });
  return { g, tampaQ, chapeu, redeC };
}

/* ventilação: pedaços de ~8 cm que aparecem em ordem (o cano "cresce" da pia até o tubo de queda) */
function ventilacao(parent) {
  const g = grp(parent); const pvc = hach(P.pvc, P.pvcRisco, 120), miolo = toon(P.miolo);
  const c = C.VENT.c, tot = C.acumulado(c).at(-1), n = Math.ceil(tot / 0.08), pedacos = [];
  for (let i = 0; i < n; i++) { const pg = grp(g); const s0 = tot * i / n, s1 = Math.min(tot, tot * (i + 1) / n + 0.001);
    paredesCano(pg, C.corta(c, s0, s1), C.VENT.r, 0.008, pvc, { fundo: miolo }); pg.visible = false; pedacos.push(pg); }
  return { g, pedacos };
}

/* ---------- vitrine 1775: pergaminho da patente e cano em S de latão ---------- */
function vitrine(parent) {
  const g = grp(parent); const X = C.S1775.x;
  box(0.95, 1.75, 0.06, P.painel, { parent: g, pos: [X, 1.05, -0.2], r: 0.03 });
  const tex = ctex(512, 640, (x, w, h) => {
    x.fillStyle = P.pergaminho; x.fillRect(0, 0, w, h); x.strokeStyle = '#d8c393'; x.lineWidth = 10; x.strokeRect(14, 14, w - 28, h - 28);
    x.fillStyle = P.tinta; x.textAlign = 'center'; x.font = '800 54px Poppins'; x.fillText('PATENTE', w / 2, 100); x.font = '800 40px Poppins'; x.fillText('Nº 1105', w / 2, 152);
    x.font = '800 120px Poppins'; x.fillText('1775', w / 2, 290);
    x.strokeStyle = P.tinta; x.lineWidth = 16; x.lineCap = 'round'; x.beginPath(); x.moveTo(170, 330); x.lineTo(170, 430); x.quadraticCurveTo(170, 480, 220, 480); x.quadraticCurveTo(262, 480, 262, 430);
    x.lineTo(262, 400); x.quadraticCurveTo(262, 360, 302, 360); x.quadraticCurveTo(342, 360, 342, 400); x.lineTo(342, 520); x.stroke();
    x.fillStyle = '#3aa8f5'; x.beginPath(); x.ellipse(216, 462, 30, 14, 0, 0, 7); x.fill();
    x.strokeStyle = P.tinta; x.lineWidth = 4; for (let i = 0; i < 3; i++) { x.beginPath(); x.moveTo(90, 560 + i * 22); x.bezierCurveTo(180, 548 + i * 22, 300, 575 + i * 22, 420, 556 + i * 22); x.stroke(); }
  });
  const pg = grp(g, [X, 1.92, -0.16]);
  const folha = new THREE.Mesh(new THREE.PlaneGeometry(0.62, 0.78), toon('#ffffff', { map: tex })); folha.geometry.translate(0, -0.39, 0); pg.add(folha);
  const rolo1 = cyl(0.025, 0.025, 0.7, P.pergaminho, { parent: pg, rot: [0, 0, Math.PI / 2] }); const rolo2 = cyl(0.025, 0.025, 0.7, P.pergaminho, { parent: pg, rot: [0, 0, Math.PI / 2] });
  /* cano em S de latão em corte, com água */
  const lat = hach(P.latao, P.lataoRisco, 120);
  paredesCano(g, C.S1775.c, C.S1775.r, 0.01, lat, { fundo: toon(P.lataoMiolo) });
  return { g, folha, tex, rolo1, rolo2, pg };
}

/* ---------- calendário de arrancar (semanas passando) ---------- */
function calendario(parent) {
  const g = grp(parent, [0.85, 1.35, -0.575]);
  box(0.30, 0.40, 0.02, P.calendarioTopo, { parent: g, r: 0.01 });
  const folhas = [];
  for (let i = 0; i < 4; i++) {
    const t = ctex(256, 300, (x, w, h) => { x.fillStyle = P.calendario; x.fillRect(0, 0, w, h); x.fillStyle = P.calendarioTopo; x.fillRect(0, 0, w, 60);
      x.fillStyle = '#ffffff'; x.font = '800 40px Poppins'; x.textAlign = 'center'; x.fillText('SEMANA', w / 2, 45); x.fillStyle = '#1c1a22'; x.font = '800 170px Poppins'; x.fillText(String(i + 1), w / 2, 230); });
    const piv = grp(g, [0, 0.16, 0.02 + (3 - i) * 0.01]);
    const f = new THREE.Mesh(new THREE.PlaneGeometry(0.26, 0.32), toon('#ffffff', { map: t })); f.position.y = -0.16; piv.add(f); folhas.push(piv);
  }
  return { g, folhas };
}

/* ---------- jarra que despeja água no ralo ---------- */
function jarra(parent) {
  const g = grp(parent); const corpo = grp(g);
  lathe([[0.001, 0], [0.07, 0], [0.08, 0.04], [0.075, 0.16], [0.06, 0.2], [0.065, 0.22], [0.001, 0.22]], P.jarra, { parent: corpo, seg: 28 });
  cyl(0.012, 0.02, 0.09, P.jarra, { parent: corpo, pos: [0.075, 0.19, 0], rot: [0, 0, -1.0] });
  g.visible = false; return { g, corpo };
}

/* bolinhas com contorno (gás, gotas, vapor, ar): um estoque por tipo, posicionadas a cada quadro */
export class Bolhas {
  constructor(parent, n, raio, cor) { this.lista = []; for (let i = 0; i < n; i++) { const b = sph(raio, cor, { parent, seg: 14, seg2: 10 }); b.castShadow = false; b.visible = false; this.lista.push(b); } this.k = 0; }
  comeca() { this.k = 0; }
  poe(x, y, z, esc = 1) { const b = this.lista[this.k++]; if (!b) return; b.visible = esc > 0.02; b.position.set(x, y, z); b.scale.setScalar(Math.max(0.001, esc)); }
  fim() { for (let i = this.k; i < this.lista.length; i++) this.lista[i].visible = false; }
}

function luzes(scene) {
  scene.background = new THREE.Color(P.ceu);
  scene.add(new THREE.HemisphereLight('#fffaf0', '#c9c0b0', 1.3));
  const sol = new THREE.DirectionalLight('#ffffff', 1.7); sol.castShadow = true; sol.shadow.mapSize.set(2048, 2048);
  Object.assign(sol.shadow.camera, { left: -2, right: 2, top: 2, bottom: -2, near: 0.1, far: 30 }); sol.shadow.bias = -0.0004; sol.shadow.normalBias = 0.003;
  scene.add(sol, sol.target); return sol;
}

export function montarMundo() {
  const scene = new THREE.Scene(); const sol = luzes(scene);
  casa(scene);
  const M = { scene, sol };
  M.pia = pia(scene); M.vaso = vaso(scene); M.ralo = ralo(scene); M.rede = rede(scene); M.vent = ventilacao(scene);
  M.vitrine = vitrine(scene); M.cal = calendario(scene); M.jarra = jarra(scene);
  const agua = toon(P.agua), esgoto = toon(P.esgoto); M.Poligono = Poligono; M.matAgua = agua;
  M.aguaPia = new Poligono(scene, agua); M.aguaVaso = new Poligono(scene, agua); M.aguaRalo = new Poligono(scene, agua); M.aguaS = new Poligono(scene, agua);
  M.aguaCaixa = new Poligono(scene, agua, { zf: -0.01 }); M.esgotoCaixa = new Poligono(scene, esgoto, { zf: -0.01 }); M.esgotoRede = new Poligono(scene, esgoto, { zf: -0.01 });
  M.golfada = new Poligono(scene, agua); M.vacuo = new Poligono(scene, toon(P.vacuo, { transparent: true, opacity: 0.55 }), { zf: -0.02, prof: 0.004, contorno: false });
  M.gas = new Bolhas(scene, 70, 0.011, P.gas); M.gasGrande = new Bolhas(scene, 18, 0.024, P.gas);
  M.gotas = new Bolhas(scene, 60, 0.008, P.agua); M.vapor = new Bolhas(scene, 24, 0.007, P.vapor); M.ar = new Bolhas(scene, 30, 0.012, P.ar);
  /* pontos de referência para a checagem (assuntos) */
  M.sifaoPia = new THREE.Object3D(); M.sifaoPia.position.set(0.055, 0.47, 0); scene.add(M.sifaoPia);
  return M;
}

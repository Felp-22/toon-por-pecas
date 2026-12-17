/* Peças do caso panela. Unidade: metro. Um mundo só: a panela de pressão na boca do fogão, cortada no plano z = 0.
   Cada peça redonda = face cortada (fatia fina com hachura, frente em z = 0) + meia volta de torno atrás (z < 0) + meia
   volta na frente (z > 0), que só existe antes do corte e sai deslizando para a direita em "cortar ela ao meio".
   As laterais da fatia usam o mesmo material da meia volta: onde as duas se encostam não há briga de cor (z-fighting).
   A tampa é um grupo: borracha, pino central, peso, válvula de segurança, trava e alça vão com ela quando gira e sobe.
   Fundo: parede de azulejo (z -0,45) e o tampo do fogão (y -0,04). */
import { THREE, RAMP, addOutline, cyl, sph, box, cone, grp, ctex } from '../../../nucleo/core.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { PALETA as P } from '../estilo.js';
import * as G from './geo.js';

const V2 = (p) => new THREE.Vector2(p[0], p[1]);
const ret = (x0, y0, x1, y1) => [[x0, y0], [x1, y0], [x1, y1], [x0, y1]];
const toonCache = new Map();
export const toon = (cor, o = {}) => { const k = cor + JSON.stringify(o); if (!o.map && toonCache.has(k)) return toonCache.get(k);
  const m = new THREE.MeshToonMaterial({ color: cor, gradientMap: RAMP, ...o }); if (!o.map) toonCache.set(k, m); return m; };

/* hachura diagonal do corte; dens = repetições por metro */
const hachCache = new Map();
export function hach(cor, risco, dens = 120) {
  const k = cor + risco + dens; if (hachCache.has(k)) return hachCache.get(k);
  const t = ctex(64, 64, (x, w, h) => { x.fillStyle = cor; x.fillRect(0, 0, w, h); x.strokeStyle = risco; x.lineWidth = 7;
    for (let c = -w; c <= 2 * w; c += w / 2) { x.beginPath(); x.moveTo(c, h); x.lineTo(c + h, 0); x.stroke(); } });
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(dens, dens);
  const m = toon('#ffffff', { map: t }); hachCache.set(k, m); return m;
}
/* fatia extrudada: frente em z = zf, espessura prof para trás; o.lado = material das laterais */
export function secao(pts, prof, mat, o = {}) {
  const s = new THREE.Shape(pts.map(V2));
  const g = new THREE.ExtrudeGeometry(s, { depth: prof, bevelEnabled: false, curveSegments: 8 }); g.translate(0, 0, (o.zf ?? 0) - prof);
  const m = new THREE.Mesh(g, o.lado ? [mat, o.lado] : mat); m.castShadow = o.sombra !== false; m.receiveShadow = true;
  if (o.out !== false) addOutline(m, true); if (o.parent) o.parent.add(m); return m;
}
/* meia volta de torno de um perfil fechado (r, y): um torno por aresta (sombreado reto ao longo do perfil, liso na volta) */
function meiaVolta(parent, perfil, mat, frente, voltas = 40) {
  const geos = []; const n = perfil.length;
  for (let i = 0; i < n; i++) { const a = perfil[i], b = perfil[(i + 1) % n];
    if ((a[0] === 0 && b[0] === 0) || (a[0] === b[0] && a[1] === b[1])) continue;
    geos.push(new THREE.LatheGeometry([V2(a), V2(b)], voltas, frente ? -Math.PI / 2 : Math.PI / 2, Math.PI)); }
  const m = new THREE.Mesh(mergeGeometries(geos), mat); m.castShadow = m.receiveShadow = true; addOutline(m, true); parent.add(m); return m;
}
/* peça redonda: face cortada + meia volta atrás + meia volta da frente (vai para FRENTE) */
const FRENTE = [];
function peca(parent, perfil, cor, risco, o = {}) {
  const g = grp(parent), lado = toon(cor), h = hach(cor, risco, o.dens || 120);
  for (const p of o.cortes || G.espelhado(perfil)) secao(p, 0.0015, h, { parent: g, lado });
  meiaVolta(g, perfil, lado, false); if (o.frente !== false) FRENTE.push(meiaVolta(g, perfil, lado, true));
  return g;
}
/* peça reta (alças): fatia atrás do corte (prof) + a da frente antes do corte */
function reta(parent, pts, cor, risco, prof) {
  const lado = toon(cor), h = hach(cor, risco, 120);
  secao(pts, prof, h, { parent, lado }); const f = secao(pts, prof, lado, { parent, zf: prof }); FRENTE.push(f);
}
/* polígono que muda (borracha saindo): refaz a geometria só quando a chave muda */
export class Poligono {
  constructor(parent, mat, lado, prof = 0.0015) { this.g = grp(parent); this.mat = mat; this.lado = lado; this.prof = prof; this.m = null; this.chave = null; }
  set(poly, chave) {
    if (chave !== undefined && chave === this.chave) return; this.chave = chave;
    if (this.m) { this.g.remove(this.m); this.m.geometry.dispose(); for (const c of this.m.children) c.geometry.dispose(); this.m = null; }
    if (poly && poly.length > 2) this.m = secao(poly, this.prof, this.mat, { parent: this.g, lado: this.lado });
  }
}
/* bolinhas com contorno (vapor, bolhas, espuma): um estoque por tipo, posicionadas a cada quadro */
export class Bolhas {
  constructor(parent, n, raio, cor) { this.lista = []; for (let i = 0; i < n; i++) { const b = sph(raio, cor, { parent, seg: 14, seg2: 10 }); b.castShadow = false; b.visible = false; this.lista.push(b); } this.k = 0; }
  comeca() { this.k = 0; }
  poe(x, y, z, esc = 1) { const b = this.lista[this.k++]; if (!b) return; b.visible = esc > 0.02; b.position.set(x, y, z); b.scale.setScalar(Math.max(0.001, esc)); }
  fim() { for (let i = this.k; i < this.lista.length; i++) this.lista[i].visible = false; }
}

/* ---------- cozinha: parede de azulejo, tampo do fogão, queimador, grade, chamas ---------- */
function cozinha(scene) {
  const g = grp(scene);
  const azul = ctex(256, 256, (c, w, h) => { c.fillStyle = P.azulejo; c.fillRect(0, 0, w, h); c.strokeStyle = P.azulejoJunta; c.lineWidth = 8; c.strokeRect(0, 0, w, h); }, { rep: [3.2 / 0.1, 2.0 / 0.1] });
  const fundo = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 2.0), toon('#ffffff', { map: azul })); fundo.position.set(0, 0.6, -0.45); fundo.receiveShadow = true; g.add(fundo);
  box(1.6, 0.06, 0.9, P.fogao, { parent: g, pos: [0, -0.07, -0.0], r: 0.012 });
  cyl(0.058, 0.062, 0.012, P.queimador, { parent: g, pos: [0, -0.034, 0] });
  cyl(0.036, 0.036, 0.006, P.baquelite, { parent: g, pos: [0, -0.025, 0] });
  /* grade: quatro dedos com pés (o topo fica 0,5 mm abaixo do fundo da panela) */
  for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2 + Math.PI / 4, c = Math.cos(a), s = Math.sin(a);
    const d = grp(g, [0.125 * c, 0, 0.125 * s], [0, -a, 0]);
    box(0.11, 0.008, 0.009, P.grade, { parent: d, pos: [0, -0.0045, 0], r: 0.002 }); box(0.009, 0.036, 0.009, P.grade, { parent: d, pos: [0.05, -0.022, 0], r: 0.002 }); }
  /* chamas: cones azuis em volta do queimador */
  const chamas = [];
  for (let i = 0; i < 18; i++) { const a = i / 18 * Math.PI * 2; const piv = grp(g, [0.05 * Math.cos(a), -0.026, 0.05 * Math.sin(a)], [0, 0, 0]);
    piv.rotation.set(0.35 * Math.sin(a), 0, -0.35 * Math.cos(a));
    const c = cone(0.0055, 0.02, P.chama, { parent: piv, pos: [0, 0.01, 0], cast: false }); cone(0.0028, 0.011, P.chamaMiolo, { parent: piv, pos: [0, 0.006, 0], out: false, cast: false });
    chamas.push(piv); }
  return { g, chamas };
}

/* ---------- corpo da panela + alça do corpo ---------- */
function corpo(scene) {
  const g = grp(scene);
  peca(g, G.CORPO, P.aluminio, P.aluminioRisco);
  reta(g, G.ALCA_CORPO, P.baquelite, P.baqueliteRisco, 0.016);
  return { g };
}

/* ---------- tampa e tudo que vai com ela ---------- */
function tampa(scene) {
  const g = grp(scene); const lado = toon(P.aluminio);
  peca(g, G.TAMPA, P.aluminio, P.aluminioRisco, { cortes: G.TAMPA_CORTE });
  const ganchos = G.GANCHOS.map(p => { const gg = grp(g); secao(p, 0.012, hach(P.aluminio, P.aluminioRisco), { parent: gg, lado }); return gg; });
  /* borracha: atrás inteira; face cortada da esquerda fixa, da direita muda (sai pela janela) */
  const lb = toon(P.borracha), hb = hach(P.borracha, P.borrachaRisco, 160);
  meiaVolta(g, G.BORRACHA, lb, false); FRENTE.push(meiaVolta(g, G.BORRACHA, lb, true));
  secao(G.espelhado(G.BORRACHA)[1], 0.0015, hb, { parent: g, lado: lb });
  const borDir = new Poligono(g, hb, lb); borDir.set(G.BORRACHA, 0);
  /* pino central (preso por porca) e o peso, que balança em cima da ponta do pino */
  peca(g, G.PINO, P.aluminio, P.aluminioRisco, { dens: 200 });
  const pesoPiv = grp(g, [0, 0.2002, 0]), pesoIn = grp(pesoPiv, [0, -0.2002, 0]);
  peca(pesoIn, G.PESO, P.peso, P.pesoRisco, { dens: 200 });
  /* espuma entupindo o furo do pino central e o da segurança (aparecem por escala) */
  const tampaoC = grp(g, [0, 0.1605, 0]); secao(ret(-0.0028, 0, 0.0028, 0.03), 0.002, toon(P.espuma), { parent: tampaoC, zf: 0.0006, out: false });
  /* válvula de segurança: bucha (alumínio) + pino vermelho */
  const segG = grp(g, [G.XS, 0, 0]);
  peca(segG, G.BUCHA, P.aluminio, P.aluminioRisco, { dens: 200 });
  const pinoS = grp(segG); peca(pinoS, G.PINO_SEG, P.pino, P.pinoRisco, { dens: 200 });
  const tampaoS = grp(segG, [0, 0.160, 0]); secao(ret(-0.0040, 0, 0.0040, 0.0165), 0.002, toon(P.espuma), { parent: tampaoS, zf: 0.0006, out: false });
  /* trava amarela */
  const travaG = grp(g, [G.XT, 0, 0]), pinoT = grp(travaG); peca(pinoT, G.PINO_TRAVA, P.trava, P.travaRisco, { dens: 200 });
  /* alça da tampa */
  reta(g, G.ALCA_TAMPA, P.baquelite, P.baqueliteRisco, 0.016);
  /* âncoras dos nomes (seguem a tampa quando ela gira e sobe) */
  const anc = (par, p) => { const o = new THREE.Object3D(); o.position.set(...p); par.add(o); return o; };
  const ancoras = { peso: anc(pesoIn, [0, 0.214, 0]), furo: anc(g, [0, 0.172, 0]), seg: anc(pinoS, [0, 0.188, 0]), borracha: anc(g, [0.12, 0.163, 0]),
    janela: anc(g, [0.133, 0.1575, 0]), trava: anc(pinoT, [0, 0.183, 0]), tampa: anc(g, [-0.03, 0.18, 0]) };
  return { g, ganchos, borDir, pesoPiv, pesoIn, tampaoC, segG, pinoS, tampaoS, pinoT, ancoras };
}

function luzes(scene) {
  scene.background = new THREE.Color(P.ceu);
  scene.add(new THREE.HemisphereLight('#fffaf0', '#c9c0b0', 1.3));
  const sol = new THREE.DirectionalLight('#ffffff', 1.7); sol.castShadow = true; sol.shadow.mapSize.set(2048, 2048);
  Object.assign(sol.shadow.camera, { left: -0.5, right: 0.5, top: 0.5, bottom: -0.5, near: 0.1, far: 30 }); sol.shadow.bias = -0.0004; sol.shadow.normalBias = 0.002;
  scene.add(sol, sol.target); return sol;
}

export function montarMundo() {
  const scene = new THREE.Scene(); const sol = luzes(scene);
  const M = { scene, sol };
  M.cozinha = cozinha(scene); M.corpo = corpo(scene); M.tampa = tampa(scene);
  /* água: meia volta e face cortada de altura 1, esticadas até o nível (a face cortada é lisa: água não tem hachura) */
  M.agua = grp(scene, [0, G.FUNDO + 0.0002, 0]); const ra = G.RI - 0.0004, la = toon(P.agua);
  meiaVolta(M.agua, [[0, 0], [ra, 0], [ra, 1], [0, 1]], la, false); secao(ret(-ra, 0, ra, 1), 0.0015, la, { parent: M.agua });
  /* feijões: metade para fora da face da água */
  M.feijoes = [];
  const FJ = [[-0.085, 0.02, 0.3], [-0.062, 0.018, -0.4], [-0.04, 0.021, 0.9], [-0.018, 0.019, 0.1], [0.004, 0.022, -0.7], [0.027, 0.018, 0.5], [0.05, 0.02, -0.2], [0.073, 0.019, 0.8], [0.092, 0.021, -0.5],
    [-0.072, 0.033, 1.2], [-0.03, 0.034, -1.0], [0.012, 0.035, 0.6], [0.06, 0.033, -0.9], [0.038, 0.046, 0.2], [-0.052, 0.047, -0.3]];
  for (const [x, y, r] of FJ) { const f = sph(0.0085, P.feijao, { parent: scene, seg: 16, seg2: 10 }); f.scale.set(1.45, 0.85, 0.95); f.position.set(x, y, 0.0); f.rotation.z = r; f.userData.base = [x, y, r]; M.feijoes.push(f); }
  M.fervura = new Bolhas(scene, 40, 0.0035, '#e6f6ff');
  M.vaporDentro = new Bolhas(scene, 64, 0.003, P.vapor);
  M.jatos = new Bolhas(scene, 70, 0.0042, P.vapor);
  M.espuma = new Bolhas(scene, 70, 0.0085, P.espuma);
  M.FRENTE = FRENTE; for (const f of FRENTE) f.userData.base = f.position.toArray();
  M.Poligono = Poligono;
  return M;
}

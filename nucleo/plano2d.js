/* Peças 2D planas para vídeos em corte lateral (use com criarPalco({ orto })).
   Formas com cor chapada (ou degradê vertical) e contorno de espessura constante na tela (em px para 1920 de altura).
   Ordem de desenho = coordenada z (maior z fica na frente). */
import { THREE } from './core.js';
import { Line2 } from 'three/addons/lines/Line2.js';
import { LineMaterial } from 'three/addons/lines/LineMaterial.js';
import { LineGeometry } from 'three/addons/lines/LineGeometry.js';
const TRACOS = []; let ESCALA = 1;
export const CONTORNO = { cor: '#15151c', largura: 6 };
/* chame a cada quadro: W, H da tela e um fator extra (ex.: afinar o traço quando a câmera se afasta) */
export function ajustarTracos(W, H, fator = 1) { ESCALA = H / 1920 * fator; for (const m of TRACOS) { m.resolution.set(W, H); m.linewidth = m.userData.base * ESCALA; } }
export function traco(pts, { cor = CONTORNO.cor, largura = CONTORNO.largura, fechado = false, z = 0.002, opacidade = 1 } = {}) {
  const p = fechado ? [...pts, pts[0]] : pts; const g = new LineGeometry(); g.setPositions(p.flatMap(([x, y]) => [x, y, 0]));
  const m = new LineMaterial({ color: cor, linewidth: largura * ESCALA, transparent: opacidade < 1, opacity: opacidade, worldUnits: false }); m.userData.base = largura; TRACOS.push(m);
  const l = new Line2(g, m); l.position.z = z; return l;
}
function matPlano(cor, o) {
  if (o.degrade) return new THREE.MeshBasicMaterial({ vertexColors: true, transparent: (o.opacidade ?? 1) < 1, opacity: o.opacidade ?? 1, depthWrite: (o.opacidade ?? 1) >= 1 });
  return new THREE.MeshBasicMaterial({ color: cor, transparent: (o.opacidade ?? 1) < 1 || !!o.aditivo, opacity: o.opacidade ?? 1, depthWrite: (o.opacidade ?? 1) >= 1 && !o.aditivo, blending: o.aditivo ? THREE.AdditiveBlending : THREE.NormalBlending, side: THREE.DoubleSide });
}
/* forma por pontos [[x,y],...]. o: { contorno: false|{cor,largura}, degrade: [[y, cor], ...], opacidade, aditivo, furos: [[pts]] } */
export function forma(pts, cor, o = {}) {
  const s = new THREE.Shape(pts.map(([x, y]) => new THREE.Vector2(x, y)));
  for (const f of o.furos || []) s.holes.push(new THREE.Path(f.map(([x, y]) => new THREE.Vector2(x, y))));
  const g = new THREE.ShapeGeometry(s, o.curva || 12);
  if (o.degrade) { const pos = g.attributes.position, cs = []; const ks = o.degrade.map(([y, c]) => [y, new THREE.Color(c)]);
    for (let i = 0; i < pos.count; i++) { const y = pos.getY(i); let c = ks[0][1].clone(); for (let k = 0; k < ks.length - 1; k++) { const [ya, ca] = ks[k], [yb, cb] = ks[k + 1]; if ((y - ya) * (y - yb) <= 0) { c = ca.clone().lerp(cb, (y - ya) / (yb - ya || 1)); break; } if (k === ks.length - 2 && Math.abs(y - yb) < Math.abs(y - ks[0][0])) c = cb.clone(); } cs.push(c.r, c.g, c.b); }
    g.setAttribute('color', new THREE.Float32BufferAttribute(cs, 3)); }
  const grupo = new THREE.Group(); const m = new THREE.Mesh(g, matPlano(cor, o)); grupo.add(m); grupo.userData.malha = m;
  if (o.contorno !== false) { const c = o.contorno || {}; grupo.add(traco(pts, { ...c, fechado: true })); for (const f of o.furos || []) grupo.add(traco(f, { ...c, fechado: true })); }
  return grupo;
}
export const pontosCirculo = (rx, ry = rx, n = 40, cx = 0, cy = 0) => Array.from({ length: n }, (_, i) => [cx + Math.cos(i / n * Math.PI * 2) * rx, cy + Math.sin(i / n * Math.PI * 2) * ry]);
export const circulo = (r, cor, o = {}) => forma(pontosCirculo(r, o.ry ?? r, o.n || 40), cor, o);
export function pontosRet(w, h, r = 0, cx = 0, cy = 0) {
  if (!r) return [[cx - w / 2, cy - h / 2], [cx + w / 2, cy - h / 2], [cx + w / 2, cy + h / 2], [cx - w / 2, cy + h / 2]];
  r = Math.min(r, w / 2, h / 2); const p = []; const cs = [[w / 2 - r, h / 2 - r, 0], [-w / 2 + r, h / 2 - r, 1], [-w / 2 + r, -h / 2 + r, 2], [w / 2 - r, -h / 2 + r, 3]];
  for (const [x, y, q] of cs) for (let i = 0; i <= 6; i++) { const a = (q + i / 6) * Math.PI / 2; p.push([cx + x + Math.cos(a) * r, cy + y + Math.sin(a) * r]); } return p;
}
export const retangulo = (w, h, cor, o = {}) => forma(pontosRet(w, h, o.r || 0), cor, o);
/* curva suave fechada (ou aberta) passando pelos pontos */
export function suavizar(pts, n = 8, fechado = true) {
  const c = new THREE.CatmullRomCurve3(pts.map(([x, y]) => new THREE.Vector3(x, y, 0)), fechado, 'centripetal');
  return c.getPoints(pts.length * n).slice(0, fechado ? -1 : undefined).map(v => [v.x, v.y]);
}
/* corta um polígono por uma linha horizontal y; manter = 'acima' | 'abaixo' */
export function recortarY(pts, y, manter = 'abaixo') {
  const dentro = p => manter === 'abaixo' ? p[1] <= y : p[1] >= y; const out = [];
  for (let i = 0; i < pts.length; i++) { const a = pts[i], b = pts[(i + 1) % pts.length];
    if (dentro(a)) out.push(a); if (dentro(a) !== dentro(b)) { const u = (y - a[1]) / (b[1] - a[1]); out.push([a[0] + (b[0] - a[0]) * u, y]); } }
  return out;
}
/* caminho no tempo: teclas [[t, x, y], ...] -> posição e direção suaves */
export function caminho(teclas) {
  const c = new THREE.CatmullRomCurve3(teclas.map(k => new THREE.Vector3(k[1], k[2], 0)), false, 'centripetal'); const n = teclas.length;
  const u = t => { if (t <= teclas[0][0]) return 0; if (t >= teclas[n - 1][0]) return 1; let i = 0; while (t > teclas[i + 1][0]) i++; return (i + (t - teclas[i][0]) / (teclas[i + 1][0] - teclas[i][0])) / (n - 1); };
  const pos = t => { const p = c.getPoint(u(t)); return [p.x, p.y]; };
  const vel = t => { const a = pos(t - 0.04), b = pos(t + 0.04); return [(b[0] - a[0]) / 0.08, (b[1] - a[1]) / 0.08]; };
  return { pos, vel };
}

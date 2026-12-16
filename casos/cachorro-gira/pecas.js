/* Peças do caso cachorro-gira: tudo visto de cima, em camadas planas com textura desenhada em código.
   Mundo no plano XY (metros), câmera olhando reto para baixo. Ordem de desenho controlada por renderOrder (sem teste de profundidade). */
import { THREE, ctex, rnd, setSeed, clamp, lerp, ease } from '../../nucleo/core.js';
import { desenharContorno } from '../../nucleo/legenda.js';
import { PALETA as C, LEGENDA, DESTAQUES } from './estilo.js';
export { C };

/* ---------- utilidades ---------- */
export function mat(map, o = {}) { return new THREE.MeshBasicMaterial({ map, transparent: true, depthTest: false, depthWrite: false, side: THREE.DoubleSide, ...o }); }
export function camada(mesh, ordem, parent) { mesh.renderOrder = ordem; if (parent) parent.add(mesh); return mesh; }
export function quad(w, h, material, ordem, parent) { return camada(new THREE.Mesh(new THREE.PlaneGeometry(w, h), material), ordem, parent); }
export function cameraDeCima(camera, x, y, h) { camera.position.set(x, y, h); camera.up.set(0, 1, 0); camera.lookAt(x, y, 0); }
export const passo = (t, a, b) => ease((t - a) / (b - a));
const TAU = Math.PI * 2;
function canvas(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; }
function texDe(c) { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; }
function mistura(a, b, u) { const A = new THREE.Color(a), B = new THREE.Color(b); return '#' + A.lerp(B, u).getHexString(); }

/* ---------- piso de madeira (tábuas) ---------- */
export function texPiso() {
  setSeed(11);
  return ctex(1024, 1024, (x, w, h) => {
    const n = 7, ph = h / n;
    for (let i = 0; i < n; i++) {
      let px = -rnd() * 300;
      while (px < w) {
        const len = 380 + rnd() * 420; const tom = mistura(C.piso, rnd() < 0.5 ? C.pisoClaro : C.pisoEsc, rnd() * 0.7);
        x.fillStyle = tom; x.fillRect(px, i * ph, len, ph);
        for (let k = 0; k < 9; k++) { // veios
          x.strokeStyle = `rgba(30,18,10,${0.12 + rnd() * 0.16})`; x.lineWidth = 1 + rnd() * 2.5; x.beginPath();
          const y0 = i * ph + rnd() * ph, amp = 2 + rnd() * 6, fq = 0.004 + rnd() * 0.01, f0 = rnd() * 6;
          for (let s = 0; s <= len; s += 12) x.lineTo(px + s, y0 + Math.sin(f0 + s * fq) * amp);
          x.stroke();
        }
        const g = x.createLinearGradient(0, i * ph, 0, (i + 1) * ph); g.addColorStop(0, 'rgba(255,230,200,0.10)'); g.addColorStop(1, 'rgba(0,0,0,0.18)');
        x.fillStyle = g; x.fillRect(px, i * ph, len, ph);
        x.fillStyle = C.pisoVeio; x.fillRect(px + len - 3, i * ph, 4, ph);
        px += len;
      }
      x.fillStyle = C.pisoVeio; x.fillRect(0, i * ph - 2, w, 4);
    }
  }, { rep: [1, 1] });
}
export function piso(tamanho, ordem, parent, angulo = 0.5) {
  const t = texPiso(); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(tamanho / 1.6, tamanho / 1.6);
  const m = quad(tamanho, tamanho, mat(t, { transparent: false }), ordem, parent); m.rotation.z = angulo; return m;
}

/* ---------- sombra macia (elipse borrada) ---------- */
let _texSombra;
export function texSombra() {
  if (_texSombra) return _texSombra;
  const c = canvas(256, 256), x = c.getContext('2d'); const g = x.createRadialGradient(128, 128, 0, 128, 128, 128);
  g.addColorStop(0, 'rgba(0,0,0,1)'); g.addColorStop(0.55, 'rgba(0,0,0,0.6)'); g.addColorStop(1, 'rgba(0,0,0,0)');
  x.fillStyle = g; x.fillRect(0, 0, 256, 256); return (_texSombra = texDe(c));
}
export function brilho(cor, ordem, parent, tam = 1) {
  const c = canvas(256, 256), x = c.getContext('2d'); const g = x.createRadialGradient(128, 128, 0, 128, 128, 128);
  const k = new THREE.Color(cor); const rgb = `${k.r * 255 | 0},${k.g * 255 | 0},${k.b * 255 | 0}`;
  g.addColorStop(0, `rgba(${rgb},0.95)`); g.addColorStop(0.45, `rgba(${rgb},0.45)`); g.addColorStop(1, `rgba(${rgb},0)`);
  x.fillStyle = g; x.fillRect(0, 0, 256, 256);
  return quad(tam, tam, mat(texDe(c), { blending: THREE.AdditiveBlending }), ordem, parent);
}

/* ---------- caminha redonda ---------- */
export function caminha(ordem, parent) {
  setSeed(21);
  const g = new THREE.Group(); if (parent) parent.add(g);
  const sombra = quad(1.42, 1.42, mat(texSombra(), { opacity: 0.55 }), ordem, g); sombra.position.set(0.035, -0.05, 0);
  const t = ctex(1024, 1024, (x, w) => {
    const c = w / 2, R = 470, r = 318;
    // almofada (borda): degradê radial para parecer roliça
    const gr = x.createRadialGradient(c, c, r - 10, c, c, R);
    gr.addColorStop(0, C.feltroEsc); gr.addColorStop(0.25, C.feltro); gr.addColorStop(0.55, C.feltroClaro); gr.addColorStop(0.85, C.feltro); gr.addColorStop(1, C.feltroEsc);
    x.fillStyle = gr; x.beginPath(); x.arc(c, c, R, 0, TAU); x.fill();
    for (let i = 0; i < 5000; i++) { const a = rnd() * TAU, rr = r + rnd() * (R - r); x.fillStyle = rnd() < 0.5 ? 'rgba(255,255,255,0.07)' : 'rgba(0,0,40,0.08)'; x.fillRect(c + Math.cos(a) * rr, c + Math.sin(a) * rr, 2, 2); }
    // costura tracejada no meio da almofada
    x.strokeStyle = C.costura; x.lineWidth = 5; x.setLineDash([18, 14]); x.globalAlpha = 0.85; x.beginPath(); x.arc(c, c, (R + r) / 2 + 6, 0, TAU); x.stroke();
    x.setLineDash([]); x.globalAlpha = 1;
    // miolo de lã
    x.fillStyle = C.la; x.beginPath(); x.arc(c, c, r, 0, TAU); x.fill();
    for (let i = 0; i < 2600; i++) { const a = rnd() * TAU, rr = Math.sqrt(rnd()) * (r - 8); const px = c + Math.cos(a) * rr, py = c + Math.sin(a) * rr;
      x.strokeStyle = rnd() < 0.5 ? C.laClaro : C.laEsc; x.globalAlpha = 0.55; x.lineWidth = 2.2; x.beginPath(); x.arc(px, py, 3 + rnd() * 4, rnd() * 6, rnd() * 6 + 3.5); x.stroke(); }
    x.globalAlpha = 1;
    // sombra interna: a almofada faz sombra no miolo, que é mais fundo
    const gs = x.createRadialGradient(c, c, r * 0.55, c, c, r);
    gs.addColorStop(0, 'rgba(60,40,20,0.0)'); gs.addColorStop(0.8, 'rgba(60,40,20,0.18)'); gs.addColorStop(1, 'rgba(40,25,10,0.5)');
    x.fillStyle = gs; x.beginPath(); x.arc(c, c, r, 0, TAU); x.fill();
  });
  quad(1.15, 1.15, mat(t), ordem + 1, g);
  // afundado: sombra extra no miolo que cresce quando o cachorro deita
  const fundo = quad(0.62, 0.62, mat(texSombra(), { opacity: 0 }), ordem + 2, g);
  g.userData = { fundo };
  return g;
}

/* ---------- cachorro visto de cima ----------
   Espinha: curva que parte da cabeça para trás, com curvatura k (1/raio). k=0 é reto.
   pose = { x, y, th (para onde a cabeça aponta), k, anda (0..1, mostra patas), fase (passo), olhos (0 fechado..1 aberto), respira } */
export const CORPO = 0.62, RABO = 0.26, LARG = 0.3;
function perfilLargura(v) { // largura relativa do corpo ao longo da espinha (0 pescoço .. 1 traseira)
  const pts = [[0, 0.5], [0.12, 0.74], [0.3, 0.84], [0.55, 0.76], [0.78, 0.84], [0.92, 0.7], [1, 0.3]];
  for (let i = 0; i < pts.length - 1; i++) if (v <= pts[i + 1][0]) { const u = (v - pts[i][0]) / (pts[i + 1][0] - pts[i][0]); return lerp(pts[i][1], pts[i + 1][1], ease(u)); }
  return 0.3;
}
function texCorpo(p, semente) {
  setSeed(semente);
  const W = 256, H = 640, c = canvas(W, H), x = c.getContext('2d');
  const borda = v => perfilLargura(v) * W / 2;
  // silhueta
  x.beginPath(); for (let i = 0; i <= 64; i++) { const v = i / 64; x.lineTo(W / 2 - borda(v), v * H); } for (let i = 64; i >= 0; i--) { const v = i / 64; x.lineTo(W / 2 + borda(v), v * H); } x.closePath();
  const g = x.createLinearGradient(0, 0, W, 0); g.addColorStop(0, p.escuro); g.addColorStop(0.18, p.base); g.addColorStop(0.5, p.sela); g.addColorStop(0.82, p.base); g.addColorStop(1, p.escuro);
  x.fillStyle = g; x.fill();
  // pelo: fiapos para trás, saindo um pouco da silhueta nas bordas
  for (let i = 0; i < 4200; i++) {
    const v = rnd(), b = borda(v), lado = rnd() * 2 - 1, px = W / 2 + lado * b * 1.05, py = v * H;
    const comp = 10 + rnd() * 16, ang = Math.PI / 2 + lado * 0.55 + (rnd() - 0.5) * 0.3;
    const cor = [p.claro, p.base, p.escuro, p.sela][(rnd() * 4) | 0];
    x.strokeStyle = cor; x.globalAlpha = 0.5 + rnd() * 0.4; x.lineWidth = 1.6 + rnd() * 2; x.lineCap = 'round';
    x.beginPath(); x.moveTo(px, py); x.quadraticCurveTo(px + Math.cos(ang) * comp * 0.5 + lado * 3, py + Math.sin(ang) * comp * 0.5, px + Math.cos(ang) * comp, py + Math.sin(ang) * comp); x.stroke();
  }
  x.globalAlpha = 1; return texDe(c);
}
function texSilhuetaBorrada() {
  const W = 256, H = 640, c = canvas(W, H), x = c.getContext('2d'); x.filter = 'blur(14px)';
  x.beginPath(); for (let i = 0; i <= 64; i++) { const v = i / 64; x.lineTo(W / 2 - perfilLargura(v) * W / 2 * 0.95, 20 + v * (H - 40)); } for (let i = 64; i >= 0; i--) { const v = i / 64; x.lineTo(W / 2 + perfilLargura(v) * W / 2 * 0.95, 20 + v * (H - 40)); } x.closePath();
  x.fillStyle = '#000'; x.fill(); return texDe(c);
}
function texRabo(p, semente) {
  setSeed(semente);
  const W = 128, H = 400, c = canvas(W, H), x = c.getContext('2d');
  for (let i = 0; i < 1500; i++) {
    const v = rnd(), b = (1 - v * 0.55) * W * 0.38 * Math.sin(Math.min(1, v * 6 + 0.25) * Math.PI / 2), lado = rnd() * 2 - 1;
    const px = W / 2 + lado * b, py = v * H * 0.92, comp = 12 + rnd() * 20, ang = Math.PI / 2 + lado * 0.7;
    x.strokeStyle = [p.claro, p.base, p.escuro][(rnd() * 3) | 0]; x.globalAlpha = 0.55 + rnd() * 0.4; x.lineWidth = 2 + rnd() * 2; x.lineCap = 'round';
    x.beginPath(); x.moveTo(px, py); x.lineTo(px + Math.cos(ang) * comp, py + Math.sin(ang) * comp); x.stroke();
  }
  x.globalAlpha = 1; return texDe(c);
}
function texCabeca(p, lobo, olhos) {
  const S = 512, c = canvas(S, S), x = c.getContext('2d'); const cx = S / 2;
  // frente da cabeça = topo do canvas (y pequeno)
  const fiapos = (fx, fy, rx, ry, cores, n) => { for (let i = 0; i < n; i++) { const a = rnd() * TAU, r = Math.sqrt(rnd()); const px = fx + Math.cos(a) * rx * r, py = fy + Math.sin(a) * ry * r;
    x.strokeStyle = cores[(rnd() * cores.length) | 0]; x.globalAlpha = 0.45; x.lineWidth = 2; x.beginPath(); x.moveTo(px, py); x.lineTo(px + Math.cos(a) * 6, py + 8); x.stroke(); } x.globalAlpha = 1; };
  setSeed(lobo ? 77 : 33);
  if (lobo) { // orelhas em pé, triangulares
    for (const s of [-1, 1]) { x.fillStyle = p.escuro; x.beginPath(); x.moveTo(cx + s * 50, 250); x.lineTo(cx + s * 150, 300); x.lineTo(cx + s * 70, 330); x.closePath(); x.fill();
      x.fillStyle = p.claro; x.beginPath(); x.moveTo(cx + s * 62, 262); x.lineTo(cx + s * 125, 296); x.lineTo(cx + s * 76, 314); x.closePath(); x.fill(); }
  } else { // orelhas caídas, mais escuras, pendendo para os lados
    for (const s of [-1, 1]) { x.save(); x.translate(cx + s * 92, 300); x.rotate(s * 0.5); x.fillStyle = p.escuro; x.beginPath(); x.ellipse(0, 0, 44, 86, 0, 0, TAU); x.fill();
      x.fillStyle = p.base; x.globalAlpha = 0.5; x.beginPath(); x.ellipse(-s * 8, -10, 26, 60, 0, 0, TAU); x.fill(); x.globalAlpha = 1; x.restore(); }
  }
  // crânio
  const gr = x.createRadialGradient(cx, 270, 10, cx, 290, 120); gr.addColorStop(0, p.claro); gr.addColorStop(0.6, p.base); gr.addColorStop(1, p.escuro);
  x.fillStyle = gr; x.beginPath(); x.ellipse(cx, 290, 96, 112, 0, 0, TAU); x.fill();
  fiapos(cx, 300, 90, 100, [p.claro, p.base, p.escuro], 500);
  // focinho
  const fy = lobo ? 150 : 170, fl = lobo ? 90 : 70;
  x.fillStyle = p.focinho; x.beginPath(); x.ellipse(cx, fy + 20, 52, fl, 0, 0, TAU); x.fill();
  fiapos(cx, fy + 20, 45, fl * 0.9, [p.focinho, p.claro], 180);
  x.fillStyle = 'rgba(0,0,0,0.12)'; x.beginPath(); x.ellipse(cx, fy + 70, 50, 18, 0, 0, TAU); x.fill();
  // nariz
  x.fillStyle = C.nariz; x.beginPath(); x.ellipse(cx, fy - fl + 30, 26, 20, 0, 0, TAU); x.fill();
  x.fillStyle = 'rgba(255,255,255,0.35)'; x.beginPath(); x.ellipse(cx - 7, fy - fl + 24, 8, 5, 0, 0, TAU); x.fill();
  // olhos (abertos: bolinha com brilho; fechados: risquinho curvo)
  for (const s of [-1, 1]) {
    const ex = cx + s * 46, ey = 232;
    if (olhos) { x.fillStyle = C.olho; x.beginPath(); x.ellipse(ex, ey, 15, 17, 0, 0, TAU); x.fill(); x.fillStyle = '#fff'; x.beginPath(); x.arc(ex - 4, ey - 6, 5, 0, TAU); x.fill(); }
    else { x.strokeStyle = C.olho; x.lineWidth = 6; x.lineCap = 'round'; x.beginPath(); x.arc(ex, ey - 8, 15, 0.25 * Math.PI, 0.75 * Math.PI); x.stroke(); }
  }
  return texDe(c);
}
function faixa(n) { // malha em fita com (n+1)*2 vértices
  const g = new THREE.BufferGeometry(); const pos = new Float32Array((n + 1) * 2 * 3), uv = new Float32Array((n + 1) * 2 * 2), idx = [];
  for (let i = 0; i <= n; i++) { uv.set([0, 1 - i / n, 1, 1 - i / n], i * 4); if (i < n) { const a = i * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); } }
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); g.setIndex(idx); return g;
}
export function paletaCao(tipo) {
  return tipo === 'lobo' ? { base: C.cinza, escuro: C.cinzaEsc, claro: C.cinzaClaro, sela: C.cinzaEsc, focinho: C.cinzaCreme }
    : { base: C.pelo, escuro: C.peloEsc, claro: C.peloClaro, sela: mistura(C.pelo, C.peloEsc, 0.6), focinho: C.creme };
}
export class Cao {
  constructor({ tipo = 'cao', ordem = 100, parent, escala = 1, semente = 5, coleira = false } = {}) {
    this.tipo = tipo; this.escala = escala; const p = paletaCao(tipo); this.g = new THREE.Group(); if (parent) parent.add(this.g);
    this.N = 48; this.NR = 16;
    this.sombra = camada(new THREE.Mesh(faixa(this.N), mat(texSilhuetaBorrada(), { opacity: 0.42 })), ordem, this.g);
    this.patas = [0, 1, 2, 3].map(() => { const m = quad(0.06 * escala, 0.075 * escala, mat(this.texPata(p)), ordem + 1, this.g); return m; });
    this.rabo = camada(new THREE.Mesh(faixa(this.NR), mat(texRabo(p, semente + 1))), ordem + 2, this.g);
    this.corpo = camada(new THREE.Mesh(faixa(this.N), mat(texCorpo(p, semente))), ordem + 3, this.g);
    this.texOlhos = [texCabeca(p, tipo === 'lobo', false), texCabeca(p, tipo === 'lobo', true)];
    this.cabeca = quad(0.45 * escala, 0.45 * escala, mat(this.texOlhos[1]), ordem + 5, this.g);
    if (coleira) { this.coleira = quad(0.2 * escala, 0.2 * escala, mat(this.texColeira()), ordem + 4, this.g); }
    this.ordemRabo = ordem + 2;
  }
  texPata(p) { const c = canvas(64, 80), x = c.getContext('2d'); x.fillStyle = p.base; x.beginPath(); x.ellipse(32, 40, 26, 34, 0, 0, TAU); x.fill(); x.strokeStyle = p.escuro; x.lineWidth = 2; for (const d of [-10, 0, 10]) { x.beginPath(); x.moveTo(32 + d, 8); x.lineTo(32 + d, 20); x.stroke(); } return texDe(c); }
  texColeira() { const c = canvas(128, 128), x = c.getContext('2d'); x.strokeStyle = C.coleira; x.lineWidth = 16; x.beginPath(); x.ellipse(64, 64, 46, 22, 0, Math.PI * 0.05, Math.PI * 0.95); x.stroke();
    x.fillStyle = C.plaquinha; x.beginPath(); x.ellipse(64, 92, 13, 9, 0, 0, TAU); x.fill(); return texDe(c); }
  /* espinha: pontos e direções de s=-0.02 (pescoço) até CORPO+RABO */
  espinha(p) {
    const e = this.escala, n = 90, s0 = -0.02 * e, s1 = (CORPO + RABO) * e, ds = (s1 - s0) / n; const out = [];
    let x = p.x, y = p.y, th = p.th; // anda para trás a partir do pescoço
    for (let i = 0; i <= n; i++) { const s = s0 + i * ds; out.push({ s, x, y, th });
      const k = (p.k || 0) + (s > CORPO * e ? (p.kRabo || 0) : 0) + (p.onda ? p.onda(s / e) : 0);
      x -= Math.cos(th) * ds; y -= Math.sin(th) * ds; th -= k * ds; }
    return out;
  }
  ponto(esp, s) { const i = clamp(Math.round((s - esp[0].s) / (esp[1].s - esp[0].s)), 0, esp.length - 1); return esp[i]; }
  pose(p) {
    const e = this.escala, esp = p.esp || this.espinha(p), resp = 1 + 0.025 * Math.sin((p.respira || 0) * TAU);
    const fita = (mesh, sa, sb, n, largura, dx = 0, dy = 0) => { const a = mesh.geometry.attributes.position.array;
      for (let i = 0; i <= n; i++) { const q = this.ponto(esp, lerp(sa, sb, i / n)); const nx = -Math.sin(q.th), ny = Math.cos(q.th); const w = largura(i / n) / 2;
        a.set([q.x + nx * w + dx, q.y + ny * w + dy, 0, q.x - nx * w + dx, q.y - ny * w + dy, 0], i * 6); }
      mesh.geometry.attributes.position.needsUpdate = true; mesh.geometry.computeBoundingSphere(); };
    fita(this.corpo, 0, CORPO * e, this.N, () => LARG * e * resp);
    fita(this.sombra, -0.04 * e, CORPO * e * 1.04, this.N, () => LARG * e * 1.25, 0.03 * e, -0.045 * e);
    fita(this.rabo, CORPO * e * 0.9, (CORPO + RABO) * e, this.NR, () => 0.15 * e);
    const pesc = esp[0]; const th = pesc.th; const fx = Math.cos(th), fy = Math.sin(th);
    this.cabeca.position.set(pesc.x + fx * 0.095 * e, pesc.y + fy * 0.095 * e, 0); this.cabeca.rotation.z = th - Math.PI / 2 + (p.vira || 0);
    this.cabeca.material.map = this.texOlhos[(p.olhos ?? 1) > 0.5 ? 1 : 0];
    if (this.coleira) { this.coleira.position.set(pesc.x - fx * 0.0 * e, pesc.y - fy * 0.0 * e, 0); this.coleira.rotation.z = th - Math.PI / 2; }
    // patas: aparecem nas laterais quando anda
    const anda = p.anda || 0, fase = p.fase || 0;
    [[0.05, 1, 0], [0.05, -1, 0.5], [0.5, 1, 0.5], [0.5, -1, 0]].forEach(([sv, lado, off], i) => {
      const q = this.ponto(esp, sv * CORPO * e); const nx = -Math.sin(q.th), ny = Math.cos(q.th); const sw = Math.sin((fase + off) * TAU) * 0.045 * e;
      const m = this.patas[i]; m.visible = anda > 0.02; m.material.opacity = anda;
      m.position.set(q.x + nx * lado * 0.112 * e + Math.cos(q.th) * sw, q.y + ny * lado * 0.112 * e + Math.sin(q.th) * sw, 0); m.rotation.z = q.th - Math.PI / 2;
    });
    this.esp = esp; return esp;
  }
  set opacidade(a) { for (const m of [this.corpo, this.rabo, this.cabeca, ...this.patas]) m.material.opacity = a; this.sombra.material.opacity = 0.42 * a; if (this.coleira) this.coleira.material.opacity = a; }
}
/* espinha de quem segue um caminho: caminho(u) -> {x, y, th}, com u em metros; a cabeça está em uh e o corpo vem atrás pelo mesmo rastro */
export function espDeCaminho(caminho, uh, escala = 1) {
  const n = 90, s0 = -0.02 * escala, s1 = (CORPO + RABO) * escala, ds = (s1 - s0) / n, out = [];
  for (let i = 0; i <= n; i++) { const s = s0 + i * ds; const q = caminho(uh - s); out.push({ s, x: q.x, y: q.y, th: q.th }); }
  return out;
}
export function espDeCirculo(cx, cy, R, phi, sentido, escala = 1, extraRabo = 0) {
  return espDeCaminho(u => { const sR = u > 0 ? 0 : 0; const a = phi + sentido * u / R; return { x: cx + Math.cos(a) * R, y: cy + Math.sin(a) * R, th: a + sentido * Math.PI / 2 }; }, 0, escala);
}
const difAng = (a, b) => { let d = b - a; while (d > Math.PI) d -= TAU; while (d < -Math.PI) d += TAU; return d; };
export function misturaEsp(a, b, u) { return a.map((p, i) => ({ s: p.s, x: lerp(p.x, b[i].x, u), y: lerp(p.y, b[i].y, u), th: p.th + difAng(p.th, b[i].th) * u })); }
/* pose de quem anda em círculo: centro (cx, cy), raio R, ângulo da cabeça phi (anti-horário quando phi cresce) */
export function poseCirculo(cx, cy, R, phi, extra = {}) {
  return { x: cx + Math.cos(phi) * R, y: cy + Math.sin(phi) * R, th: phi + Math.PI / 2, k: 1 / R, ...extra };
}

/* ---------- mato alto visto de cima ---------- */
export function texMato(semente = 3, tam = 1024) {
  setSeed(semente);
  return ctex(tam, tam, (x, w, h) => {
    x.fillStyle = C.matoEsc; x.fillRect(0, 0, w, h);
    const cores = [C.mato, C.matoClaro, C.mato, C.matoAmarelo, mistura(C.mato, C.matoEsc, 0.4)];
    for (let i = 0; i < 520; i++) { // touceiras
      const cx = rnd() * w, cy = rnd() * h, n = 10 + (rnd() * 12 | 0);
      for (let k = 0; k < n; k++) { const a = rnd() * TAU, L = 30 + rnd() * 60, curva = (rnd() - 0.5) * 0.8;
        for (const [ox, oy] of [[0, 0], [w, 0], [-w, 0], [0, h], [0, -h]]) { // costura da repetição
          const x0 = cx + ox, y0 = cy + oy; if (x0 < -100 || x0 > w + 100 || y0 < -100 || y0 > h + 100) continue;
          x.strokeStyle = cores[(rnd() * cores.length) | 0]; x.lineWidth = 3 + rnd() * 3; x.lineCap = 'round'; x.globalAlpha = 0.9;
          x.beginPath(); x.moveTo(x0, y0); x.quadraticCurveTo(x0 + Math.cos(a + curva) * L * 0.6, y0 + Math.sin(a + curva) * L * 0.6, x0 + Math.cos(a) * L, y0 + Math.sin(a) * L); x.stroke(); }
      }
    }
    x.globalAlpha = 1;
  });
}
export function mato(tamanho, ordem, parent) {
  const t = texMato(); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(tamanho / 1.3, tamanho / 1.3);
  return quad(tamanho, tamanho, mat(t, { transparent: false }), ordem, parent);
}

/* ---------- ninho: capim deitado em espiral, revelado só onde o corpo passou ---------- */
export class Ninho {
  constructor({ tam = 1.7, ordem = 20, parent, semente = 9 } = {}) {
    this.tam = tam; const S = 1024; this.S = S; setSeed(semente);
    this.espiral = canvas(S, S); const x = this.espiral.getContext('2d'); const c = S / 2;
    x.fillStyle = C.capimDeitadoEsc; x.fillRect(0, 0, S, S);
    for (let i = 0; i < 5200; i++) { const r = Math.sqrt(rnd()) * S * 0.5, a = rnd() * TAU, L = 30 + rnd() * 50; // fios deitados em volta do centro
      const da = L / Math.max(r, 40); x.strokeStyle = [C.capimDeitado, C.capimDeitadoEsc, C.matoAmarelo, mistura(C.capimDeitado, '#ffffff', 0.25)][(rnd() * 4) | 0];
      x.lineWidth = 2.5 + rnd() * 2.5; x.lineCap = 'round'; x.globalAlpha = 0.85; x.beginPath(); x.arc(c, c, r, a, a + da); x.stroke(); }
    x.globalAlpha = 1;
    this.mascara = canvas(S / 2, S / 2); this.saida = canvas(S, S); this.sombraC = canvas(S, S);
    this.tex = texDe(this.saida); this.texS = texDe(this.sombraC);
    this.g = new THREE.Group(); if (parent) parent.add(this.g);
    quad(tam * 1.06, tam * 1.06, mat(this.texS, { opacity: 0.55 }), ordem, this.g);
    quad(tam, tam, mat(this.tex), ordem + 1, this.g);
  }
  /* pegadas: lista de [x, y, raio] em metros, relativos ao centro do ninho */
  desenhar(pegadas) {
    const m = this.mascara.getContext('2d'), s = this.S / 2 / this.tam; m.clearRect(0, 0, this.S / 2, this.S / 2); m.fillStyle = '#fff';
    for (const [px, py, r] of pegadas) { m.beginPath(); m.arc(this.S / 4 + px * s, this.S / 4 - py * s, r * s, 0, TAU); m.fill(); }
    const o = this.saida.getContext('2d'); o.clearRect(0, 0, this.S, this.S); o.globalCompositeOperation = 'source-over'; o.drawImage(this.espiral, 0, 0);
    o.globalCompositeOperation = 'destination-in'; o.filter = 'blur(6px)'; o.drawImage(this.mascara, 0, 0, this.S, this.S); o.filter = 'none'; o.globalCompositeOperation = 'source-over';
    const sh = this.sombraC.getContext('2d'); sh.clearRect(0, 0, this.S, this.S); sh.filter = 'blur(18px)'; sh.drawImage(this.mascara, 0, 0, this.S, this.S); sh.globalCompositeOperation = 'source-in'; sh.filter = 'none'; sh.fillStyle = '#0b1f1a'; sh.fillRect(0, 0, this.S, this.S); sh.globalCompositeOperation = 'source-over';
    this.tex.needsUpdate = true; this.texS.needsUpdate = true;
  }
}

/* ---------- gafanhoto visto de cima ---------- */
export function gafanhoto(ordem, parent) {
  const c = canvas(128, 128), x = c.getContext('2d');
  x.strokeStyle = C.insetoEsc; x.lineWidth = 5; x.lineCap = 'round';
  for (const s of [-1, 1]) { x.beginPath(); x.moveTo(64 + s * 8, 70); x.lineTo(64 + s * 34, 60); x.lineTo(64 + s * 20, 110); x.stroke(); // pernas de trás
    x.lineWidth = 3; x.beginPath(); x.moveTo(64 + s * 6, 50); x.lineTo(64 + s * 22, 40); x.stroke(); x.beginPath(); x.moveTo(64 + s * 4, 34); x.lineTo(64 + s * 18, 6); x.stroke(); x.lineWidth = 5; }
  x.fillStyle = C.inseto; x.strokeStyle = '#14240a'; x.lineWidth = 4; x.beginPath(); x.ellipse(64, 66, 13, 40, 0, 0, TAU); x.fill(); x.stroke();
  x.fillStyle = C.insetoEsc; x.beginPath(); x.ellipse(64, 34, 10, 10, 0, 0, TAU); x.fill();
  x.fillStyle = 'rgba(255,255,255,0.35)'; x.beginPath(); x.ellipse(60, 70, 4, 22, 0, 0, TAU); x.fill();
  const g = new THREE.Group(); if (parent) parent.add(g);
  const sombra = quad(0.1, 0.14, mat(texSombra(), { opacity: 0.4 }), ordem, g);
  const corpo = quad(0.22, 0.22, mat(texDe(c)), ordem + 1, g); g.userData = { sombra, corpo }; return g;
}

/* ---------- linha de vento (traço com cauda) ---------- */
export function texVento() {
  const c = canvas(512, 64), x = c.getContext('2d'); const g = x.createLinearGradient(0, 0, 512, 0);
  g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(0.7, 'rgba(255,255,255,0.85)'); g.addColorStop(1, 'rgba(255,255,255,0)');
  x.strokeStyle = g; x.lineWidth = 9; x.lineCap = 'round'; x.beginPath(); x.moveTo(10, 40); x.bezierCurveTo(170, 10, 330, 56, 500, 26); x.stroke(); return texDe(c);
}

/* ---------- transição em leque (abre no sentido horário a partir do meio-dia) ---------- */
export function leque(ctx, W, H, u, cx = W / 2, cy = H / 2) {
  const R = Math.hypot(W, H); ctx.beginPath(); ctx.moveTo(cx, cy); ctx.arc(cx, cy, R, -Math.PI / 2, -Math.PI / 2 + u * TAU); ctx.closePath();
}

/* ---------- vinheta: escurece as bordas e puxa o olho para o meio ---------- */
export function vinheta(ctx, W, H, forca = 0.55, cor = '10,6,4') {
  const g = ctx.createRadialGradient(W / 2, H * 0.47, W * 0.32, W / 2, H * 0.47, H * 0.62);
  g.addColorStop(0, `rgba(${cor},0)`); g.addColorStop(1, `rgba(${cor},${forca})`); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
}
/* ---------- legenda karaokê com contorno ---------- */
export function palavrasParaTexto(palavras) { return palavras.map(p => `${p.palavra}|${p.ini}|${p.fim}`).join(';'); }
export function legendaKaraoke(ctx, W, H, blocos, palavras, t, E = LEGENDA) {
  const lista = palavras.filter(p => !p.palavra.startsWith('['));
  let k = 0, bloco = null, k0 = 0; for (const b of blocos) { if (t >= b.a - 0.02 && t < b.next) { bloco = b; k0 = k; } k += b.words.length; }
  if (!bloco || t > bloco.b + 0.6) return;
  const fs = Math.round(W * E.tamanho); ctx.save(); ctx.font = `${E.peso} ${fs}px ${E.fonte}`; ctx.textBaseline = 'middle'; ctx.textAlign = 'left';
  const esp = fs * 0.36, larg = bloco.words.map(w => ctx.measureText(w.toUpperCase()).width); const total = larg.reduce((a, b) => a + b, 0) + esp * (larg.length - 1);
  const escala = Math.min(1, W * 0.88 / total); const idade = t - bloco.a, pop = idade < 0.12 ? 0.88 + 0.12 * ease(idade / 0.12) : 1;
  ctx.translate(W / 2, H * E.altura); ctx.scale(escala * pop, escala * pop); let px = -total / 2;
  bloco.words.forEach((w, i) => {
    const info = lista[k0 + i], txt = w.toUpperCase(), falada = info && t >= info.ini - 0.03, atual = info && t >= info.ini - 0.03 && t < (lista[k0 + i + 1]?.ini ?? 99);
    const chave = DESTAQUES.includes(w.toLowerCase()) && falada;
    ctx.save(); ctx.translate(px + larg[i] / 2, 0); const s = atual ? 1 + 0.08 * Math.max(0, 1 - (t - info.ini) / 0.15) : 1; ctx.scale(s, s);
    if (chave) { const bw = larg[i] + fs * 0.36, bh = fs * 1.34; ctx.fillStyle = C.destaque; ctx.strokeStyle = E.contorno; ctx.lineWidth = fs * 0.09;
      ctx.beginPath(); ctx.roundRect(-bw / 2, -bh / 2 - fs * 0.07, bw, bh, fs * 0.2); ctx.fill(); ctx.stroke(); }
    ctx.textAlign = 'center';
    if (!chave) { ctx.shadowColor = E.sombra; ctx.shadowBlur = fs * 0.2; ctx.shadowOffsetY = fs * 0.06; if (E.contorno) desenharContorno(ctx, txt, 0, 0, fs, E); ctx.shadowColor = 'transparent'; }
    ctx.fillStyle = chave ? C.destaqueTexto : (falada ? E.cor : E.apagada); ctx.fillText(txt, 0, 0); ctx.restore();
    px += larg[i] + esp;
  });
  ctx.restore();
}

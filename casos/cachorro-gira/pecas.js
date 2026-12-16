/* Peças do caso cachorro-gira: tudo visto de cima, em camadas planas com textura desenhada em código.
   Mundo no plano XY (metros), câmera olhando reto para baixo. Ordem de desenho controlada por renderOrder (sem teste de profundidade).
   Volume: o corpo dos bichos usa um sombreador próprio que calcula a normal da seção (tubo) e acende com uma luz fixa do mundo
   (vem de cima à esquerda); as sombras caem para baixo à direita, do lado oposto da luz. */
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
function rgb(c) { const k = new THREE.Color(c); return [k.r * 255, k.g * 255, k.b * 255]; }
function tom(c, k) { const [r, g, b] = rgb(c); return `rgb(${Math.min(255, r * k) | 0},${Math.min(255, g * k) | 0},${Math.min(255, b * k) | 0})`; }
export const LUZ = new THREE.Vector3(-0.45, 0.55, 0.78).normalize(); // de cima à esquerda
const MEIO = new THREE.Vector3(LUZ.x, LUZ.y, LUZ.z + 1).normalize();
const sombreia = (nx, ny, nz) => { const d = Math.max(0, nx * LUZ.x + ny * LUZ.y + nz * LUZ.z), h = Math.max(0, nx * MEIO.x + ny * MEIO.y + nz * MEIO.z); return { d, h }; };

/* ---------- material com luz (tubo ao longo da espinha, ou cabeça como dois elipsoides) ---------- */
const VS = `attribute vec2 lado; varying vec2 vUv; varying vec2 vLado;
void main(){ vUv = uv; vLado = lado; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`;
const FS = `uniform sampler2D map; uniform float opacity; uniform vec3 luz; uniform float modo; uniform float perfil[17]; uniform float forca;
uniform float rot; uniform vec4 cranio; uniform vec4 focinho; uniform float brilhoPelo; uniform vec3 tinta;
varying vec2 vUv; varying vec2 vLado;
void main(){
  vec4 c = texture2D(map, vUv); if (c.a < 0.004) discard; vec3 N;
  if (modo < 1.5) {
    float v = 1.0 - vUv.y; float w;
    if (modo < 0.5) { float f = clamp(v, 0.0, 1.0) * 16.0; float fi = min(floor(f), 15.0); int i = int(fi); float fr = f - fi; float a0 = 0.0, a1 = 0.0;
      for (int k = 0; k < 17; k++) { if (k == i) a0 = perfil[k]; if (k == i + 1) a1 = perfil[k]; } w = mix(a0, a1, fr); }
    else { w = 0.76 * (1.0 - 0.55 * v) * sin(min(1.0, v * 6.0 + 0.25) * 1.5708); }
    float a = clamp((0.5 - vUv.x) * 2.0 / max(w, 0.05), -1.0, 1.0);
    N = normalize(vec3(vLado * a, sqrt(max(0.0, 1.0 - a * a)) + 0.06));
  } else {
    vec2 d1 = (vUv - cranio.xy) / cranio.zw, d2 = (vUv - focinho.xy) / focinho.zw; float h1 = 1.0 - dot(d1, d1), h2 = 1.0 - dot(d2, d2);
    vec3 nl = h1 >= h2 ? vec3(d1 * 0.85, sqrt(max(h1, 0.0))) : vec3(d2 * 0.75, sqrt(max(h2, 0.0)) + 0.15);
    if (max(h1, h2) < 0.0) nl = vec3(0.0, 0.0, 0.55);
    float cs = cos(rot), sn = sin(rot); N = normalize(vec3(cs * nl.x - sn * nl.y, sn * nl.x + cs * nl.y, nl.z));
  }
  float d = max(dot(N, luz), 0.0); float k = 0.52 + 0.16 * N.z + 0.62 * d;
  vec3 H = normalize(luz + vec3(0.0, 0.0, 1.0)); float sp = pow(max(dot(N, H), 0.0), 16.0) * brilhoPelo;
  vec3 col = c.rgb * tinta * mix(1.0, k, forca) + vec3(sp);
  gl_FragColor = vec4(col, c.a * opacity);
  #include <colorspace_fragment>
}`;
let PERFIL;
function matLuz(map, modo, o = {}) {
  return new THREE.ShaderMaterial({ uniforms: { map: { value: map }, opacity: { value: 1 }, luz: { value: LUZ }, modo: { value: modo }, perfil: { value: PERFIL },
    forca: { value: 1 }, rot: { value: 0 }, cranio: { value: o.cranio || new THREE.Vector4(0.5, 0.43, 0.21, 0.23) }, focinho: { value: o.focinho || new THREE.Vector4(0.5, 0.65, 0.11, 0.15) },
    brilhoPelo: { value: o.brilho ?? 0.1 }, tinta: { value: new THREE.Color(1, 1, 1) } }, vertexShader: VS, fragmentShader: FS, transparent: true, depthTest: false, depthWrite: false, side: THREE.DoubleSide });
}
function setOpac(m, a) { if (m.uniforms) m.uniforms.opacity.value = a; else m.opacity = a; }

/* ---------- piso de madeira (tábuas) ---------- */
export function texPiso() {
  setSeed(11);
  return ctex(1024, 1024, (x, w, h) => {
    const n = 6, ph = h / n;
    for (let i = 0; i < n; i++) {
      let px = -rnd() * 300;
      while (px < w) {
        const len = 420 + rnd() * 460; const cor = mistura(C.piso, rnd() < 0.5 ? C.pisoClaro : C.pisoEsc, rnd() * 0.6);
        x.fillStyle = cor; x.fillRect(px, i * ph, len, ph);
        for (let k = 0; k < 14; k++) { // veios
          x.strokeStyle = `rgba(25,14,8,${0.08 + rnd() * 0.14})`; x.lineWidth = 1 + rnd() * 2.5; x.beginPath();
          const y0 = i * ph + rnd() * ph, amp = 2 + rnd() * 7, fq = 0.003 + rnd() * 0.01, f0 = rnd() * 6;
          for (let s = 0; s <= len; s += 10) x.lineTo(px + s, y0 + Math.sin(f0 + s * fq) * amp);
          x.stroke();
        }
        const g = x.createLinearGradient(0, i * ph, 0, (i + 1) * ph); g.addColorStop(0, 'rgba(255,225,190,0.13)'); g.addColorStop(0.5, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,0.25)');
        x.fillStyle = g; x.fillRect(px, i * ph, len, ph);
        x.fillStyle = C.pisoVeio; x.fillRect(px + len - 3, i * ph, 4, ph);
        px += len;
      }
      x.fillStyle = 'rgba(20,10,5,0.9)'; x.fillRect(0, i * ph - 2, w, 4);
      x.fillStyle = 'rgba(255,220,180,0.10)'; x.fillRect(0, i * ph + 2, w, 2);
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
  g.addColorStop(0, 'rgba(0,0,0,1)'); g.addColorStop(0.5, 'rgba(0,0,0,0.6)'); g.addColorStop(1, 'rgba(0,0,0,0)');
  x.fillStyle = g; x.fillRect(0, 0, 256, 256); return (_texSombra = texDe(c));
}
export function brilho(cor, ordem, parent, tam = 1) {
  const c = canvas(256, 256), x = c.getContext('2d'); const g = x.createRadialGradient(128, 128, 0, 128, 128, 128);
  const [r, gg, b] = rgb(cor); const s = `${r | 0},${gg | 0},${b | 0}`;
  g.addColorStop(0, `rgba(${s},0.95)`); g.addColorStop(0.18, `rgba(${s},0.55)`); g.addColorStop(0.5, `rgba(${s},0.14)`); g.addColorStop(1, `rgba(${s},0)`);
  x.fillStyle = g; x.fillRect(0, 0, 256, 256);
  return quad(tam, tam, mat(texDe(c), { blending: THREE.AdditiveBlending }), ordem, parent);
}

/* ---------- caminha redonda (almofada roliça acesa pela mesma luz; miolo fundo como uma tigela) ---------- */
export function caminha(ordem, parent, tam = 1.85) {
  setSeed(21);
  const g = new THREE.Group(); if (parent) parent.add(g);
  const sombra = quad(tam * 1.22, tam * 1.22, mat(texSombra(), { opacity: 0.7 }), ordem, g); sombra.position.set(0.05 * tam, -0.07 * tam, 0);
  const S = 1024, cv = canvas(S, S), x = cv.getContext('2d'), c0 = S / 2, R = 500, r = 318;
  const img = x.createImageData(S, S), d = img.data;
  const fe = rgb(C.feltro), la = rgb(C.la);
  for (let py = 0; py < S; py++) for (let px = 0; px < S; px++) {
    const dx = px - c0 + 0.5, dy = py - c0 + 0.5, rr = Math.hypot(dx, dy), o = (py * S + px) * 4; if (rr > R + 1) { d[o + 3] = 0; continue; }
    const ux = dx / (rr || 1), uy = -dy / (rr || 1); let col, k, sp = 0; const ruido = (rnd() - 0.5) * 0.07;
    if (rr >= r - 4) { // almofada: tubo em volta
      const t = clamp(((rr - r) / (R - r)) * 2 - 1, -1, 1), nz = Math.sqrt(1 - t * t); const s = sombreia(ux * t, uy * t, nz);
      k = 0.56 + 0.12 * nz + 0.58 * s.d; sp = Math.pow(s.h, 22) * 0.22; col = fe;
      k *= 1 - 0.35 * Math.pow(Math.max(0, -t), 6); // dobra escura onde encosta no miolo
    } else { // miolo: tigela rasa, mais funda no meio; sombra da almofada perto da borda
      const u = rr / r, sl = 0.5 * u * u * u; const n = Math.hypot(sl, 1); const s = sombreia(-ux * sl / n, -uy * sl / n, 1 / n);
      const ao = 1 - 0.45 * Math.pow(clamp((u - 0.72) / 0.28), 2); k = (0.62 + 0.45 * s.d) * ao; col = la;
    }
    k += ruido; d[o] = Math.min(255, col[0] * k + sp * 255); d[o + 1] = Math.min(255, col[1] * k + sp * 255); d[o + 2] = Math.min(255, col[2] * k + sp * 255);
    d[o + 3] = 255 * clamp(R + 1 - rr);
  }
  x.putImageData(img, 0, 0);
  // fibras de feltro e de lã (fiapos curtos, bem leves)
  x.save(); x.beginPath(); x.arc(c0, c0, R, 0, TAU); x.clip();
  for (let i = 0; i < 26000; i++) { const a = rnd() * TAU, rr = Math.sqrt(rnd()) * R; const px = c0 + Math.cos(a) * rr, py = c0 + Math.sin(a) * rr; const miolo = rr < r;
    x.strokeStyle = rnd() < 0.5 ? (miolo ? 'rgba(255,250,240,0.22)' : 'rgba(220,235,255,0.16)') : (miolo ? 'rgba(90,70,50,0.12)' : 'rgba(20,50,110,0.07)');
    x.lineWidth = 1.2 + rnd(); x.beginPath(); const L = 3 + rnd() * 6, b = rnd() * TAU; x.moveTo(px, py); x.quadraticCurveTo(px + Math.cos(b + 1) * L, py + Math.sin(b + 1) * L, px + Math.cos(b) * L * 1.6, py + Math.sin(b) * L * 1.6); x.stroke(); }
  x.restore();
  // costura tracejada no alto da almofada (acompanha a luz: some um pouco no lado da sombra)
  const rc = (R + r) / 2 + 10; x.lineWidth = 5; x.setLineDash([18, 14]); x.lineCap = 'round';
  for (let a = 0; a < TAU; a += 0.02) { const s = sombreia(Math.cos(a) * 0.1, -Math.sin(a) * 0.1, 0.99); x.strokeStyle = `rgba(235,244,255,${0.35 + 0.5 * s.d})`; x.beginPath(); x.arc(c0, c0, rc, a, a + 0.021); x.stroke(); }
  x.setLineDash([]);
  quad(tam, tam, mat(texDe(cv)), ordem + 1, g);
  // afundado: sombra extra no miolo que cresce quando o cachorro deita
  const fundo = quad(tam * 0.5, tam * 0.5, mat(texSombra(), { opacity: 0 }), ordem + 2, g);
  g.userData = { fundo, raioMiolo: tam * r / S };
  return g;
}

/* ---------- cachorro visto de cima ----------
   Espinha: curva que parte do pescoço para trás. pose = { esp | (x, y, th, k), anda (0..1, patas), fase (passo), olhos (0..1), respira, vira, ergue, abana } */
export const CORPO = 0.56, RABO = 0.3, LARG = 0.28;
function perfilLargura(v) { // largura relativa do corpo ao longo da espinha (0 pescoço .. 1 traseira)
  const pts = [[0, 0.56], [0.12, 0.82], [0.32, 0.92], [0.55, 0.84], [0.78, 0.93], [0.92, 0.76], [1, 0.36]];
  for (let i = 0; i < pts.length - 1; i++) if (v <= pts[i + 1][0]) { const u = (v - pts[i][0]) / (pts[i + 1][0] - pts[i][0]); return lerp(pts[i][1], pts[i + 1][1], ease(u)); }
  return 0.36;
}
PERFIL = Array.from({ length: 17 }, (_, i) => perfilLargura(i / 16));
function texCorpo(p, semente) {
  setSeed(semente);
  const W = 320, H = 760, c = canvas(W, H), x = c.getContext('2d');
  const borda = v => perfilLargura(v) * W / 2 * 0.94;
  x.beginPath(); for (let i = 0; i <= 64; i++) { const v = i / 64; x.lineTo(W / 2 - borda(v), v * H); } for (let i = 64; i >= 0; i--) { const v = i / 64; x.lineTo(W / 2 + borda(v), v * H); } x.closePath();
  const g = x.createLinearGradient(0, 0, W, 0); g.addColorStop(0, p.escuro); g.addColorStop(0.22, p.base); g.addColorStop(0.5, p.sela); g.addColorStop(0.78, p.base); g.addColorStop(1, p.escuro);
  x.fillStyle = g; x.fill();
  // tufos: manchas suaves de tom para o pelo não ficar liso
  x.save(); x.clip(); for (let i = 0; i < 60; i++) { const px = rnd() * W, py = rnd() * H, rr = 20 + rnd() * 40; const gg = x.createRadialGradient(px, py, 0, px, py, rr);
    gg.addColorStop(0, rnd() < 0.5 ? 'rgba(255,240,220,0.12)' : 'rgba(60,30,10,0.10)'); gg.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = gg; x.fillRect(px - rr, py - rr, rr * 2, rr * 2); } x.restore();
  // mechas: tufos largos que afinam, com lado aceso e lado na sombra, e um vão escuro entre elas
  for (let i = 0; i < 380; i++) { const v = rnd() * 0.97, lado = (rnd() * 2 - 1) * 0.92, px = W / 2 + lado * borda(v), py = v * H - 10;
    folha(x, px, py, 46 + rnd() * 56, Math.PI / 2 + lado * 0.55 + (rnd() - 0.5) * 0.3, (rnd() - 0.5) * 0.35, 13 + rnd() * 12, [p.base, p.claro, p.sela, p.escuro, p.base][(rnd() * 5) | 0], 0.6); }
  x.globalAlpha = 1; x.lineCap = 'round';
  for (let i = 0; i < 260; i++) { const v = rnd(), lado = (rnd() * 2 - 1) * 0.85, px = W / 2 + lado * borda(v), py = v * H, L = 22 + rnd() * 30, a = Math.PI / 2 + lado * 0.5;
    x.strokeStyle = mistura(p.escuro, '#000', 0.35); x.globalAlpha = 0.3; x.lineWidth = 2; x.beginPath(); x.moveTo(px, py); x.quadraticCurveTo(px + Math.cos(a) * L * 0.5 + 3, py + Math.sin(a) * L * 0.5, px + Math.cos(a) * L, py + Math.sin(a) * L); x.stroke(); }
  // pelo: fiapos para trás; nas bordas eles saem da silhueta (contorno peludo)
  x.lineCap = 'round';
  for (let i = 0; i < 7000; i++) {
    const v = rnd(), b = borda(v), lado = Math.sign(rnd() - 0.5) * Math.pow(rnd(), 0.6), px = W / 2 + lado * b * 1.02, py = v * H;
    const borde = Math.abs(lado) > 0.85; const comp = (borde ? 16 : 9) + rnd() * (borde ? 20 : 12), ang = Math.PI / 2 + lado * (borde ? 0.9 : 0.4) + (rnd() - 0.5) * 0.35;
    const cor = [p.claro, p.base, p.escuro, p.sela, p.claro][(rnd() * 5) | 0];
    x.strokeStyle = cor; x.globalAlpha = 0.35 + rnd() * 0.45; x.lineWidth = 1.2 + rnd() * 2.2;
    x.beginPath(); x.moveTo(px, py); x.quadraticCurveTo(px + Math.cos(ang) * comp * 0.5 + lado * 3, py + Math.sin(ang) * comp * 0.5, px + Math.cos(ang) * comp, py + Math.sin(ang) * comp); x.stroke();
  }
  x.globalAlpha = 1; return texDe(c);
}
function texSilhuetaBorrada(blur = 14) {
  const W = 256, H = 640, c = canvas(W, H), x = c.getContext('2d'); x.filter = `blur(${blur}px)`;
  x.beginPath(); for (let i = 0; i <= 64; i++) { const v = i / 64; x.lineTo(W / 2 - perfilLargura(v) * W / 2 * 0.9, 24 + v * (H - 48)); } for (let i = 64; i >= 0; i--) { const v = i / 64; x.lineTo(W / 2 + perfilLargura(v) * W / 2 * 0.9, 24 + v * (H - 48)); } x.closePath();
  x.fillStyle = '#000'; x.fill(); return texDe(c);
}
function texRabo(p, semente) {
  setSeed(semente);
  const W = 160, H = 420, c = canvas(W, H), x = c.getContext('2d'); x.lineCap = 'round';
  for (let i = 0; i < 2600; i++) {
    const v = rnd(), b = (1 - v * 0.55) * W * 0.38 * Math.sin(Math.min(1, v * 6 + 0.25) * Math.PI / 2), lado = rnd() * 2 - 1;
    const px = W / 2 + lado * b, py = v * H * 0.9, comp = 12 + rnd() * 22, ang = Math.PI / 2 + lado * 0.8;
    x.strokeStyle = [p.claro, p.base, p.escuro, p.claro][(rnd() * 4) | 0]; x.globalAlpha = 0.5 + rnd() * 0.45; x.lineWidth = 1.6 + rnd() * 2.2;
    x.beginPath(); x.moveTo(px, py); x.quadraticCurveTo(px + Math.cos(ang) * comp * 0.5, py + Math.sin(ang) * comp * 0.6, px + Math.cos(ang) * comp, py + Math.sin(ang) * comp); x.stroke();
  }
  x.globalAlpha = 1; return texDe(c);
}
const CAB = { S: 512, cy: 308, rx: 100, ry: 116 };
/* cabeça VISTA DE CIMA: topo do desenho = frente (nariz), base = nuca. my = centro do focinho, fl = meio comprimento, fw = meia largura na base */
function focinhoDe(lobo) { return lobo ? { my: 142, fl: 94, fw: 58 } : { my: 194, fl: 56, fw: 66 }; }
function texCabeca(p, lobo, olhos) {
  const S = CAB.S, c = canvas(S, S), x = c.getContext('2d'); const cx = S / 2;
  const fiapos = (fx, fy, rx, ry, cores, n, comp = 7, sai = 1) => { x.lineCap = 'round'; for (let i = 0; i < n; i++) { const a = rnd() * TAU, r = Math.pow(rnd(), 0.5) * sai; const px = fx + Math.cos(a) * rx * r, py = fy + Math.sin(a) * ry * r;
    x.strokeStyle = cores[(rnd() * cores.length) | 0]; x.globalAlpha = 0.4 + rnd() * 0.3; x.lineWidth = 1.5 + rnd() * 1.5; const b = Math.PI / 2 + (a - Math.PI / 2) * 0.35 + (rnd() - 0.5) * 0.4; x.beginPath(); x.moveTo(px, py); x.lineTo(px + Math.cos(b) * comp, py + Math.sin(b) * comp); x.stroke(); } x.globalAlpha = 1; };
  setSeed(lobo ? 77 : 33);
  const { my, fl, fw } = focinhoDe(lobo); const topo = my - fl, base = my + fl;
  // orelhas: cão = caídas para trás e para os lados; lobo = triângulos deitados para trás
  for (const s of [-1, 1]) {
    x.save();
    if (lobo) {
      x.translate(cx + s * 80, 300); x.rotate(-s * 0.75);
      const gr = x.createLinearGradient(-s * 30, 0, s * 30, 0); gr.addColorStop(0, p.claro); gr.addColorStop(1, p.escuro);
      x.fillStyle = gr; x.beginPath(); x.moveTo(-34, -6); x.quadraticCurveTo(-8, 40, 0, 86); x.quadraticCurveTo(10, 40, 34, -6); x.closePath(); x.fill();
      x.fillStyle = mistura(p.escuro, '#000', 0.25); x.globalAlpha = 0.7; x.beginPath(); x.moveTo(-18, 4); x.quadraticCurveTo(-4, 36, 0, 66); x.quadraticCurveTo(6, 36, 18, 4); x.closePath(); x.fill(); x.globalAlpha = 1;
      fiapos(0, 30, 26, 46, [p.escuro, p.base, p.claro], 140, 7, 1);
    } else {
      x.translate(cx + s * 96, 352); x.rotate(-s * 0.38);
      const gr = x.createRadialGradient(-s * 12, -30, 4, 0, 0, 88); gr.addColorStop(0, p.base); gr.addColorStop(0.65, p.escuro); gr.addColorStop(1, mistura(p.escuro, '#000', 0.35));
      x.fillStyle = gr; x.beginPath(); x.moveTo(-26, -70); x.bezierCurveTo(-52, -20, -48, 60, 0, 84); x.bezierCurveTo(48, 60, 50, -20, 26, -70); x.closePath(); x.fill();
      fiapos(0, 6, 40, 74, [p.escuro, p.base, mistura(p.escuro, '#000', 0.2)], 320, 10, 1.03);
    }
    x.restore();
  }
  // sombra do crânio sobre as orelhas
  x.fillStyle = 'rgba(0,0,0,0.25)'; x.filter = 'blur(10px)'; x.beginPath(); x.ellipse(cx + 8, CAB.cy + 12, CAB.rx + 4, CAB.ry, 0, 0, TAU); x.fill(); x.filter = 'none';
  // crânio alongado (de cima)
  const gr = x.createRadialGradient(cx - 22, CAB.cy - 24, 10, cx, CAB.cy, CAB.ry * 1.05); gr.addColorStop(0, p.claro); gr.addColorStop(0.55, p.base); gr.addColorStop(1, p.escuro);
  x.fillStyle = gr; x.beginPath(); x.ellipse(cx, CAB.cy, CAB.rx, CAB.ry, 0, 0, TAU); x.fill();
  // focinho: afina para a frente; dorso com a cor do corpo, laterais e ponta claras
  const forma = (k) => { x.beginPath();
    if (!lobo) {
      x.moveTo(cx - fw*k, base);
      x.bezierCurveTo(cx-fw*1.08*k,topo+32,cx-fw*.86*k,topo,cx,topo);
      x.bezierCurveTo(cx+fw*.86*k,topo,cx+fw*1.08*k,topo+32,cx+fw*k,base); x.closePath(); return;
    } x.moveTo(cx - fw * k, base + 10); x.bezierCurveTo(cx - fw * k, my, cx - fw * 0.62 * k, topo + 26, cx - fw * 0.45 * k, topo + 8);
    x.quadraticCurveTo(cx, topo - 14 * k, cx + fw * 0.45 * k, topo + 8); x.bezierCurveTo(cx + fw * 0.62 * k, topo + 26, cx + fw * k, my, cx + fw * k, base + 10); x.closePath(); };
  x.fillStyle = 'rgba(0,0,0,0.2)'; x.filter = 'blur(8px)'; x.save(); x.translate(7, 10); forma(1); x.fill(); x.restore(); x.filter = 'none';
  const fc = mistura(p.focinho, p.base, 0.3); const gl = x.createLinearGradient(cx - fw, 0, cx + fw, 0); gl.addColorStop(0, mistura(fc, p.escuro, 0.3)); gl.addColorStop(0.3, fc); gl.addColorStop(0.7, fc); gl.addColorStop(1, mistura(fc, p.escuro, 0.5));
  x.fillStyle = gl; forma(1); x.fill();
  // dorso do focinho na cor do pelo, entrando no crânio (testa)
  const gd = x.createLinearGradient(0, base + 20, 0, topo + 20); gd.addColorStop(0, p.base); gd.addColorStop(0.55, mistura(p.base, p.focinho, 0.35)); { const [r, g, b] = rgb(p.focinho); gd.addColorStop(1, `rgba(${r | 0},${g | 0},${b | 0},0)`); }
  x.save(); forma(1); x.clip(); x.fillStyle = gd; x.beginPath(); x.ellipse(cx, my + 30, fw * 0.62, fl * 1.1, 0, 0, TAU); x.fill(); x.restore();
  // a base do focinho se funde no crânio (sem emenda)
  const gb = x.createRadialGradient(cx, base + 6, 4, cx, base + 6, fw * 1.15); gb.addColorStop(0, p.base); gb.addColorStop(0.6, mistura(p.base, p.claro, 0.2)); { const [r, g, b] = rgb(p.base); gb.addColorStop(1, `rgba(${r | 0},${g | 0},${b | 0},0)`); } x.fillStyle = gb; x.beginPath(); x.ellipse(cx, base + 6, fw * 1.15, fw * 1.15, 0, 0, TAU); x.fill();
  fiapos(cx, CAB.cy, CAB.rx, CAB.ry, [p.claro, p.base, p.escuro, p.claro], 900, 10, 1.05);
  fiapos(cx, my + 10, fw * 0.8, fl * 0.95, [p.focinho, mistura(p.focinho, '#fff', 0.3), mistura(p.focinho, p.escuro, 0.3)], 360, 6, 1);
  // nariz visto de cima, na ponta, com brilho
  const ny = topo + 12; const gn = x.createRadialGradient(cx - 6, ny - 4, 2, cx, ny, 24); gn.addColorStop(0, '#5a4a44'); gn.addColorStop(0.6, C.nariz); gn.addColorStop(1, '#0d0806');
  x.fillStyle = gn; x.beginPath(); x.ellipse(cx, ny, fw * 0.5, lobo ? 18 : 24, 0, 0, TAU); x.fill();
  x.fillStyle = 'rgba(255,255,255,0.7)'; x.beginPath(); x.ellipse(cx - 8, ny - 6, 8, 4, -0.2, 0, TAU); x.fill();
  // olhos nos LADOS da cabeça, na junção crânio-focinho: só a lateral aparece de cima
  for (const s of [-1, 1]) {
    const ey = CAB.cy - 78, ex = cx + s * (CAB.rx * Math.sqrt(1 - Math.pow(78 / CAB.ry, 2)) - 8);
    x.fillStyle = 'rgba(0,0,0,0.28)'; x.beginPath(); x.ellipse(ex - s * 4, ey + 2, 14, 19, s * 0.35, 0, TAU); x.fill(); // cavidade
    if (olhos) {
      const ge = x.createRadialGradient(ex, ey - 4, 1, ex, ey, 15); ge.addColorStop(0, '#3b2a22'); ge.addColorStop(1, C.olho);
      x.fillStyle = ge; x.beginPath(); x.ellipse(ex, ey, lobo ? 11 : 14, 16, s * 0.35, 0, TAU); x.fill();
      x.fillStyle = '#ffffff'; x.beginPath(); x.arc(ex - 3, ey - 6, 4.2, 0, TAU); x.fill();
      x.fillStyle = 'rgba(255,255,255,0.6)'; x.beginPath(); x.arc(ex + 2, ey + 5, 2, 0, TAU); x.fill();
    } else { x.strokeStyle = C.olho; x.lineWidth = 5; x.lineCap = 'round'; x.beginPath(); x.ellipse(ex - s * 3, ey, 6, 14, s * 0.35, -Math.PI / 2, Math.PI / 2, s < 0); x.stroke(); }
    // sobrancelha: pelo claro por cima do olho
    x.strokeStyle = p.claro; x.globalAlpha = 0.6; x.lineWidth = 5; x.beginPath(); x.ellipse(ex - s * 10, ey - 2, 10, 17, s * 0.35, s > 0 ? Math.PI * 0.6 : -Math.PI * 0.4, s > 0 ? Math.PI * 1.4 : Math.PI * 0.4); x.stroke(); x.globalAlpha = 1;
  }
  return texDe(c);
}
function faixa(n) { // malha em fita com (n+1)*2 vértices; "lado" guarda a direção da largura no mundo (para a luz)
  const g = new THREE.BufferGeometry(); const pos = new Float32Array((n + 1) * 2 * 3), uv = new Float32Array((n + 1) * 2 * 2), lado = new Float32Array((n + 1) * 2 * 2), idx = [];
  for (let i = 0; i <= n; i++) { uv.set([0, 1 - i / n, 1, 1 - i / n], i * 4); if (i < n) { const a = i * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); } }
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); g.setAttribute('lado', new THREE.BufferAttribute(lado, 2)); g.setIndex(idx); return g;
}
function texPerna(p) {
  const c = canvas(96, 220), x = c.getContext('2d'); const g = x.createLinearGradient(0, 0, 96, 0); g.addColorStop(0, p.escuro); g.addColorStop(0.45, p.base); g.addColorStop(1, p.escuro);
  x.fillStyle = g; x.beginPath(); x.roundRect(22, 0, 52, 170, 24); x.fill();
  const gp = x.createRadialGradient(40, 168, 4, 48, 176, 40); gp.addColorStop(0, p.base); gp.addColorStop(1, p.escuro); x.fillStyle = gp; x.beginPath(); x.ellipse(48, 178, 34, 38, 0, 0, TAU); x.fill();
  x.strokeStyle = mistura(p.escuro, '#000', 0.3); x.lineWidth = 3; for (const d of [-12, 0, 12]) { x.beginPath(); x.moveTo(48 + d, 204); x.lineTo(48 + d, 214); x.stroke(); }
  return texDe(c);
}
export function paletaCao(tipo) {
  return tipo === 'lobo' ? { base: C.cinza, escuro: C.cinzaEsc, claro: C.cinzaClaro, sela: mistura(C.cinza, C.cinzaClaro, 0.35), focinho: C.cinzaCreme }
    : { base: C.pelo, escuro: C.peloEsc, claro: C.peloClaro, sela: mistura(C.pelo, C.peloClaro, 0.3), focinho: C.creme };
}
export class Cao {
  constructor({ tipo = 'cao', ordem = 100, parent, escala = 1, semente = 5, coleira = false } = {}) {
    this.tipo = tipo; this.escala = escala; const p = paletaCao(tipo); this.g = new THREE.Group(); if (parent) parent.add(this.g); const e = escala, lobo = tipo === 'lobo';
    this.N = 48; this.NR = 18; this.lg = lobo ? 1.15 : 1.13; // o lobo é um pouco mais encorpado
    this.sombra = camada(new THREE.Mesh(faixa(this.N), mat(texSilhuetaBorrada(16), { opacity: 0.5 })), ordem, this.g);
    this.contato = camada(new THREE.Mesh(faixa(this.N), mat(texSilhuetaBorrada(6), { opacity: 0.55 })), ordem + 1, this.g);
    const tp = texPerna(p); this.patas = [0, 1, 2, 3].map(() => { const geo = new THREE.PlaneGeometry(0.08 * e, 0.16 * e); geo.translate(0, -0.08 * e, 0); return camada(new THREE.Mesh(geo, mat(tp)), ordem + 2, this.g); });
    this.raboSombra = camada(new THREE.Mesh(faixa(this.NR), mat(texSilhuetaBorrada(12), { opacity: 0.35 })), ordem + 2, this.g);
    this.rabo = camada(new THREE.Mesh(faixa(this.NR), matLuz(texRabo(p, semente + 1), 1, { brilho: 0.08 })), ordem + 3, this.g);
    this.corpo = camada(new THREE.Mesh(faixa(this.N), matLuz(texCorpo(p, semente), 0, { brilho: 0.1 })), ordem + 4, this.g);
    const f = focinhoDe(lobo), S = CAB.S; const opc = { brilho: 0.07, cranio: new THREE.Vector4(0.5, 1 - CAB.cy / S, CAB.rx / S, CAB.ry / S), focinho: new THREE.Vector4(0.5, 1 - f.my / S, f.fw / S, f.fl / S) };
    this.texOlhos = [texCabeca(p, lobo, false), texCabeca(p, lobo, true)];
    this.TCAB = (lobo ? 0.55 : 0.66) * e;
    this.cabSombra = quad(this.TCAB * 0.6, this.TCAB * 0.7, mat(texSombra(), { opacity: 0.35 }), ordem + 5, this.g);
    this.cabeca = quad(this.TCAB, this.TCAB, matLuz(this.texOlhos[1], 2, opc), ordem + 7, this.g);
    if (coleira) { this.coleira = quad(0.3 * e, 0.3 * e, mat(this.texColeira()), ordem + 6, this.g); }
  }
  texColeira() { const c = canvas(160, 160), x = c.getContext('2d'); x.lineCap = 'round';
    x.strokeStyle = mistura(C.coleira, '#000', 0.35); x.lineWidth = 20; x.beginPath(); x.ellipse(80, 72, 62, 30, 0, Math.PI * 0.08, Math.PI * 0.92); x.stroke();
    x.strokeStyle = C.coleira; x.lineWidth = 14; x.beginPath(); x.ellipse(80, 70, 62, 30, 0, Math.PI * 0.08, Math.PI * 0.92); x.stroke();
    x.strokeStyle = 'rgba(255,255,255,0.35)'; x.lineWidth = 3; x.beginPath(); x.ellipse(80, 66, 60, 28, 0, Math.PI * 0.2, Math.PI * 0.8); x.stroke();
    const gp = x.createRadialGradient(74, 104, 2, 80, 110, 18); gp.addColorStop(0, '#fff1b8'); gp.addColorStop(0.5, C.plaquinha); gp.addColorStop(1, C.plaquinhaEsc);
    x.fillStyle = gp; x.beginPath(); x.ellipse(80, 110, 15, 11, 0, 0, TAU); x.fill(); return texDe(c); }
  ponto(esp, s) { const f = (s - esp[0].s) / (esp[1].s - esp[0].s), i = clamp(Math.floor(f), 0, esp.length - 2), u = clamp(f - i, 0, 1); const a = esp[i], b = esp[i + 1];
    return { s, x: lerp(a.x, b.x, u), y: lerp(a.y, b.y, u), th: a.th + difAng(a.th, b.th) * u }; }
  pose(p) {
    const e = this.escala; let esp = p.esp || espDeCaminho(u => ({ x: p.x + Math.cos(p.th) * u, y: p.y + Math.sin(p.th) * u, th: p.th }), 0, e);
    // balanço do corpo ao andar e abanar do rabo: deslocamento de lado que cresce para a traseira
    const bal = p.balanco || 0, ab = p.abana || 0, fase = p.fase || 0;
    if (bal || ab) esp = esp.map(q => { const v = q.s / e; let off = bal * 0.018 * e * Math.sin(fase * TAU - v * 4.5);
      if (v > CORPO) { const w = (v - CORPO) / RABO; off += ab * 0.09 * e * w * w; } return { ...q, x: q.x - Math.sin(q.th) * off, y: q.y + Math.cos(q.th) * off }; });
    const resp = 1 + (p.forcaResp ?? 0.035) * Math.sin((p.respira || 0) * TAU);
    const fita = (mesh, sa, sb, n, largura, dx = 0, dy = 0) => { const a = mesh.geometry.attributes.position.array, l = mesh.geometry.attributes.lado.array;
      for (let i = 0; i <= n; i++) { const s = lerp(sa, sb, i / n), q = this.ponto(esp, s); const nx = -Math.sin(q.th), ny = Math.cos(q.th);
        // na curva fechada a fita não pode passar do centro da curva (senão dobra e escurece)
        const q1 = this.ponto(esp, s + 0.03), q0 = this.ponto(esp, s - 0.03); const curv = Math.abs(difAng(q0.th, q1.th)) / 0.06; const w = Math.min(largura(i / n) / 2, curv > 0.01 ? 0.97 / curv : 9);
        a.set([q.x + nx * w + dx, q.y + ny * w + dy, 0, q.x - nx * w + dx, q.y - ny * w + dy, 0], i * 6); l.set([nx, ny, nx, ny], i * 4); }
      mesh.geometry.attributes.position.needsUpdate = true; mesh.geometry.attributes.lado.needsUpdate = true; mesh.geometry.computeBoundingSphere(); };
    fita(this.corpo, 0, CORPO * e, this.N, () => LARG * e * this.lg * resp);
    fita(this.sombra, -0.05 * e, CORPO * e * 1.06, this.N, () => LARG * e * this.lg * 1.3, 0.045 * e, -0.06 * e);
    fita(this.contato, -0.02 * e, CORPO * e * 1.02, this.N, () => LARG * e * this.lg * 1.08, 0.012 * e, -0.016 * e);
    fita(this.rabo, CORPO * e * 0.86, (CORPO + RABO) * e, this.NR, () => 0.16 * e);
    fita(this.raboSombra, CORPO * e * 0.86, (CORPO + RABO) * e, this.NR, () => 0.17 * e, 0.035 * e, -0.045 * e);
    const pesc = esp[0]; const th = pesc.th + (p.vira || 0) * 0.35; const fx = Math.cos(th), fy = Math.sin(th);
    const ergue = p.ergue || 0, sob = 1 + 0.1 * ergue;
    const avanco = (this.tipo === 'lobo' ? 0.106 : 0.099) - 0.035 * (p.recolhe || 0);
    const hx = pesc.x + fx * avanco * e, hy = pesc.y + fy * avanco * e;
    this.cabeca.position.set(hx, hy, 0); this.cabeca.scale.setScalar(sob - 0.08 * (p.recolhe || 0)); const rotc = pesc.th - Math.PI / 2 + (p.vira || 0); this.cabeca.rotation.z = rotc;
    this.cabeca.material.uniforms.rot.value = rotc; this.cabeca.material.uniforms.map.value = this.texOlhos[(p.olhos ?? 1) > 0.5 ? 1 : 0];
    this.cabSombra.position.set(hx + (0.03 + 0.05 * ergue) * e, hy - (0.04 + 0.06 * ergue) * e, 0); this.cabSombra.rotation.z = rotc; this.cabSombra.material.opacity = 0.2 - 0.05 * ergue;
    if (this.coleira) { this.coleira.position.set(pesc.x + fx * 0.01 * e, pesc.y + fy * 0.01 * e, 0); this.coleira.rotation.z = pesc.th - Math.PI / 2; }
    // patas: saem de baixo do corpo e remam para frente e para trás quando anda
    const anda = p.anda || 0;
    [[0.12, 1, 0, 1], [0.12, -1, 0.5, 1], [0.8, 1, 0.5, -1], [0.8, -1, 0, -1]].forEach(([sv, lado, off, frente], i) => {
      const q = this.ponto(esp, sv * CORPO * e); const nx = -Math.sin(q.th), ny = Math.cos(q.th); const ph = (fase + off) * TAU, sw = Math.sin(ph);
      const m = this.patas[i]; m.visible = anda > 0.02; m.material.opacity = Math.min(1, anda * 1.4);
      m.position.set(q.x + nx * lado * 0.075 * e, q.y + ny * lado * 0.075 * e, 0);
      const base = frente > 0 ? q.th : q.th + Math.PI; m.rotation.z = base + Math.PI / 2 + frente * lado * 0.12 + sw * 0.5 * frente * anda;
      m.scale.set(1, 0.75 + 0.25 * anda + 0.12 * Math.max(0, Math.cos(ph)) * anda, 1);
    });
    this.esp = esp; return esp;
  }
  set opacidade(a) { for (const m of [this.corpo, this.rabo, this.cabeca, ...this.patas]) setOpac(m.material, a); this.sombra.material.opacity = 0.5 * a; this.contato.material.opacity = 0.55 * a; this.raboSombra.material.opacity = 0.35 * a; this.cabSombra.material.opacity = 0.4 * a; if (this.coleira) this.coleira.material.opacity = a; }
}
/* espinha de quem segue um caminho: caminho(u) -> {x, y, th}, com u em metros; a cabeça está em uh e o corpo vem atrás pelo mesmo rastro */
export function espDeCaminho(caminho, uh, escala = 1) {
  const n = 90, s0 = -0.02 * escala, s1 = (CORPO + RABO) * escala, ds = (s1 - s0) / n, out = [];
  for (let i = 0; i <= n; i++) { const s = s0 + i * ds; const q = caminho(uh - s); out.push({ s, x: q.x, y: q.y, th: q.th }); }
  return out;
}
export function espDeCirculo(cx, cy, R, phi, sentido, escala = 1) {
  return espDeCaminho(u => { const a = phi + sentido * u / R; return { x: cx + Math.cos(a) * R, y: cy + Math.sin(a) * R, th: a + sentido * Math.PI / 2 }; }, 0, escala);
}
/* caminho de quem chega em linha reta (u < 0) e depois gira no sentido horário em volta de (cx, cy) */
export function caminhoEntraGira(cx, cy, R, dirAng) {
  const a0 = dirAng + Math.PI / 2, px = cx + Math.cos(a0) * R, py = cy + Math.sin(a0) * R;
  return u => { if (u < 0) return { x: px + Math.cos(dirAng) * u, y: py + Math.sin(dirAng) * u, th: dirAng };
    const a = a0 - u / R; return { x: cx + Math.cos(a) * R, y: cy + Math.sin(a) * R, th: a - Math.PI / 2 }; };
}
const difAng = (a, b) => { let d = b - a; while (d > Math.PI) d -= TAU; while (d < -Math.PI) d += TAU; return d; };
export function misturaEsp(a, b, u) { return a.map((p, i) => ({ s: p.s, x: lerp(p.x, b[i].x, u), y: lerp(p.y, b[i].y, u), th: p.th + difAng(p.th, b[i].th) * u })); }

/* ---------- mato alto à noite, visto de cima: três camadas de fios (fundo borrado, meio, perto) ---------- */
function fio(x, x0, y0, L, a, curva, larg, cor, alfa) {
  x.strokeStyle = cor; x.globalAlpha = alfa; x.lineWidth = larg; x.lineCap = 'round'; x.beginPath(); x.moveTo(x0, y0);
  const a1 = a + curva, a2 = a + curva * 2.2; x.bezierCurveTo(x0 + Math.cos(a) * L * 0.35, y0 + Math.sin(a) * L * 0.35, x0 + Math.cos(a1) * L * 0.7, y0 + Math.sin(a1) * L * 0.7, x0 + Math.cos(a2) * L, y0 + Math.sin(a2) * L); x.stroke();
}
/* folha de capim: forma afinando até a ponta, com um lado aceso e o outro na sombra (volume) e nervura clara */
function folha(x, x0, y0, L, a, curva, larg, cor, alfa) {
  const a1 = a + curva, a2 = a + curva * 2.2; const P = [[x0, y0], [x0 + Math.cos(a) * L * 0.35, y0 + Math.sin(a) * L * 0.35], [x0 + Math.cos(a1) * L * 0.7, y0 + Math.sin(a1) * L * 0.7], [x0 + Math.cos(a2) * L, y0 + Math.sin(a2) * L]];
  const bz = (t, k) => { const u = 1 - t; return u * u * u * P[0][k] + 3 * u * u * t * P[1][k] + 3 * u * t * t * P[2][k] + t * t * t * P[3][k]; };
  const n = 12, pts = []; for (let i = 0; i <= n; i++) { const t = i / n; pts.push([bz(t, 0), bz(t, 1), t]); }
  const esq = [], dir = [], meio = [];
  for (let i = 0; i <= n; i++) { const [px, py, t] = pts[i]; const q = pts[Math.min(n, i + 1)], p0 = pts[Math.max(0, i - 1)]; const dx = q[0] - p0[0], dy = q[1] - p0[1], m = Math.hypot(dx, dy) || 1;
    const nx = -dy / m, ny = dx / m, w = larg * 0.5 * Math.pow(1 - t, 0.8) * (0.7 + 0.3 * Math.sin(Math.min(1, t * 5 + 0.3) * Math.PI / 2)); esq.push([px + nx * w, py + ny * w]); dir.push([px - nx * w, py - ny * w]); meio.push([px, py, nx, ny]); }
  // lado aceso: o que aponta para a luz (no canvas, y cresce para baixo)
  const nm = meio[n >> 1], aceso = (nm[2] * LUZ.x - nm[3] * LUZ.y) > 0 ? 1 : -1;
  x.globalAlpha = alfa;
  const meia = (borda, k) => { x.fillStyle = tom(cor, k); x.beginPath(); x.moveTo(meio[0][0], meio[0][1]); for (const p of borda) x.lineTo(p[0], p[1]); for (let i = n; i >= 0; i--) x.lineTo(meio[i][0], meio[i][1]); x.closePath(); x.fill(); };
  meia(esq, aceso > 0 ? 1.18 : 0.72); meia(dir, aceso > 0 ? 0.72 : 1.18);
  x.strokeStyle = tom(cor, 1.45); x.globalAlpha = alfa * 0.45; x.lineWidth = Math.max(1, larg * 0.08); x.beginPath(); for (let i = 0; i <= n - 2; i++) x.lineTo(meio[i][0], meio[i][1]); x.stroke();
}
export function texMato(semente = 3, tam = 1536) {
  setSeed(semente);
  return ctex(tam, tam, (x, w, h) => {
    x.fillStyle = C.matoEsc; x.fillRect(0, 0, w, h);
    const rep = (fn) => { for (const [ox, oy] of [[0, 0], [w, 0], [-w, 0], [0, h], [0, -h], [w, h], [-w, -h], [w, -h], [-w, h]]) fn(ox, oy); };
    // touceiras: várias folhas saindo de um ponto
    const camadaFolhas = (n, cores, larg, Lm, alfa, escuro) => { for (let i = 0; i < n; i++) { const cx = rnd() * w, cy = rnd() * h, k = 5 + (rnd() * 7 | 0), cor0 = cores[(rnd() * cores.length) | 0], a0 = rnd() * TAU;
      for (let j = 0; j < k; j++) { const a = a0 + (rnd() - 0.5) * 3.6, L = Lm * (0.55 + rnd() * 0.8), cv = (rnd() - 0.5) * 0.7, lw = larg * (0.6 + rnd() * 0.8), cor = rnd() < 0.7 ? cor0 : cores[(rnd() * cores.length) | 0];
        rep((ox, oy) => { const x0 = cx + ox, y0 = cy + oy; if (x0 < -Lm * 1.5 || x0 > w + Lm * 1.5 || y0 < -Lm * 1.5 || y0 > h + Lm * 1.5) return; folha(x, x0, y0, L, a, cv, lw, escuro ? tom(cor, escuro) : cor, alfa); }); } } };
    // fundo: folhas escuras e borradas (longe, lá embaixo)
    camadaFolhas(170, [C.matoFundo, C.mato, mistura(C.matoAmarelo, C.matoEsc, 0.5)], 26, 260, 0.9, 0.5);
    x.globalAlpha = 1; x.filter = 'blur(6px)'; x.drawImage(x.canvas, 0, 0); x.filter = 'none';
    // sombra entre as camadas (profundidade)
    x.globalAlpha = 0.35; x.fillStyle = '#02101a'; x.fillRect(0, 0, w, h);
    // névoa azul clara entre o fundo e o meio (dá ar e distância)
    for (let i = 0; i < 16; i++) { const px = rnd() * w, py = rnd() * h, rr = 170 + rnd() * 260;
      rep((ox, oy) => { const g = x.createRadialGradient(px + ox, py + oy, 0, px + ox, py + oy, rr); g.addColorStop(0, 'rgba(130,180,225,0.2)'); g.addColorStop(0.6, 'rgba(110,160,210,0.07)'); g.addColorStop(1, 'rgba(0,0,0,0)'); x.globalAlpha = 1; x.fillStyle = g; x.fillRect(px + ox - rr, py + oy - rr, rr * 2, rr * 2); }); }
    // manchas de luz e sombra largas (luar irregular)
    for (let i = 0; i < 20; i++) { const px = rnd() * w, py = rnd() * h, rr = 160 + rnd() * 300; const claro = rnd() < 0.5;
      rep((ox, oy) => { const g = x.createRadialGradient(px + ox, py + oy, 0, px + ox, py + oy, rr); g.addColorStop(0, claro ? 'rgba(120,200,190,0.14)' : 'rgba(0,10,20,0.3)'); g.addColorStop(1, 'rgba(0,0,0,0)'); x.globalAlpha = 1; x.fillStyle = g; x.fillRect(px + ox - rr, py + oy - rr, rr * 2, rr * 2); }); }
    // meio
    camadaFolhas(190, [C.mato, C.matoClaro, C.matoFundo, C.matoAmarelo, C.mato], 20, 230, 0.95, 0.8);
    x.globalAlpha = 1; x.filter = 'blur(1.5px)'; x.drawImage(x.canvas, 0, 0); x.filter = 'none';
    // perto: folhas mais claras, nítidas
    camadaFolhas(150, [C.matoClaro, C.matoAmarelo, mistura(C.matoClaro, '#ffffff', 0.15), C.mato], 15, 200, 1, 0);
    x.globalAlpha = 1;
  });
}
export function mato(tamanho, ordem, parent) {
  const t = texMato(); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(tamanho / 1.6, tamanho / 1.6);
  return quad(tamanho, tamanho, mat(t, { transparent: false }), ordem, parent);
}
/* plantas de primeiro plano, perto da câmera e desfocadas: dão profundidade (desenhadas por cima da cena, na tela) */
export function primeiroPlano(W, H, semente = 4) {
  setSeed(semente); const c = canvas(W, H), x = c.getContext('2d'); x.filter = `blur(${Math.round(W * 0.012)}px)`;
  const cantos = [[0, 0], [W, 0], [0, H], [W, H], [0, H * 0.5], [W, H * 0.4]];
  for (const [cx, cy] of cantos) for (let i = 0; i < 9; i++) { const a = Math.atan2(H / 2 - cy, W / 2 - cx) + (rnd() - 0.5) * 1.4;
    fio(x, cx + (rnd() - 0.5) * W * 0.1, cy + (rnd() - 0.5) * H * 0.06, W * (0.1 + rnd() * 0.14), a, (rnd() - 0.5) * 0.6, W * (0.012 + rnd() * 0.014), rnd() < 0.5 ? '#0a2a2e' : '#1d4c4a', 0.85); }
  x.filter = 'none'; x.globalAlpha = 1; return c;
}

/* ---------- ninho: capim trançado em volta (anel com volume), revelado só onde o corpo passou ---------- */
export class Ninho {
  constructor({ tam = 1.6, ordem = 20, parent, semente = 9, rMeio = 0.33, meiaLarg = 0.21 } = {}) {
    this.tam = tam; const S = 1024; this.S = S; setSeed(semente);
    this.espiral = canvas(S, S); const x = this.espiral.getContext('2d'); const c = S / 2, m = S / tam; // pixels por metro
    const rm = rMeio * m, hw = meiaLarg * m;
    x.fillStyle = tom(C.capimDeitadoEsc, 0.55); x.fillRect(0, 0, S, S);
    x.lineCap = 'round';
    const cores = [C.capimDeitado, C.capimDeitadoEsc, C.capimClaro, C.capimDeitado, C.capimPalha, C.mato];
    for (let i = 0; i < 9000; i++) {
      const r = clamp(rm + (rnd() * 2 - 1) * hw * 1.35 + (rnd() < 0.25 ? -hw * rnd() * 1.6 : 0), 6, S * 0.5), a = rnd() * TAU, L = 40 + rnd() * 90, da = L / Math.max(r, 30);
      const t = clamp((r - rm) / hw, -1, 1), nz = Math.sqrt(1 - t * t); const am = a + da / 2;
      const s = sombreia(Math.cos(am) * t, -Math.sin(am) * t, nz); const dentro = r < rm - hw ? 0.55 + 0.45 * (r / (rm - hw)) : 1;
      const k = (0.4 + 0.15 * nz + 0.75 * s.d) * dentro;
      x.strokeStyle = tom(cores[(rnd() * cores.length) | 0], k); x.globalAlpha = 0.9; x.lineWidth = 2.2 + rnd() * 2.8;
      x.beginPath(); x.arc(c, c, r, a, a + da); x.stroke();
      if (rnd() < 0.08) { x.strokeStyle = `rgba(255,255,230,${0.25 * s.d})`; x.lineWidth = 1.2; x.beginPath(); x.arc(c, c, r - 1, a, a + da * 0.7); x.stroke(); }
    }
    x.globalAlpha = 1;
    // fundo do ninho mais escuro (onde o corpo afunda)
    const gi = x.createRadialGradient(c, c, 0, c, c, (rm - hw * 0.4)); gi.addColorStop(0, 'rgba(5,20,15,0.55)'); gi.addColorStop(1, 'rgba(5,20,15,0)'); x.fillStyle = gi; x.fillRect(0, 0, S, S);
    // fios soltos que ficam POR CIMA do bicho (poucos e finos, para não esconder o corpo)
    this.soltos = canvas(S, S); const xs = this.soltos.getContext('2d'); xs.lineCap = 'round';
    for (let i = 0; i < 60; i++) { const r = rm + (rnd() * 2 - 1) * hw * 1.1, a = rnd() * TAU, L = 40 + rnd() * 80, da = L / Math.max(r, 30), t = clamp((r - rm) / hw, -1, 1), am = a + da / 2;
      const sd = sombreia(Math.cos(am) * t, -Math.sin(am) * t, Math.sqrt(1 - t * t)); xs.strokeStyle = tom([C.capimClaro, C.capimPalha, C.capimDeitado][(rnd() * 3) | 0], 0.6 + 0.7 * sd.d); xs.globalAlpha = 0.7; xs.lineWidth = 1.6 + rnd() * 1.4;
      xs.beginPath(); xs.arc(c, c, r, a, a + da); xs.stroke(); }
    xs.globalAlpha = 1;
    this.mascara = canvas(S / 2, S / 2); this.saida = canvas(S, S); this.sombraC = canvas(S, S); this.saidaSoltos = canvas(S, S);
    this.tex = texDe(this.saida); this.texS = texDe(this.sombraC); this.texSoltos = texDe(this.saidaSoltos);
    this.g = new THREE.Group(); if (parent) parent.add(this.g);
    const sh = quad(tam * 1.06, tam * 1.06, mat(this.texS, { opacity: 0.75 }), ordem, this.g); sh.position.set(0.03, -0.04, 0);
    quad(tam, tam, mat(this.tex), ordem + 1, this.g);
    quad(tam, tam, mat(this.texSoltos), ordem + 200, this.g);
  }
  /* pegadas: lista de [x, y, raio] em metros, relativos ao centro do ninho */
  desenhar(pegadas) {
    const m = this.mascara.getContext('2d'), s = this.S / 2 / this.tam; m.clearRect(0, 0, this.S / 2, this.S / 2); m.fillStyle = '#fff';
    for (const [px, py, r] of pegadas) { m.beginPath(); m.arc(this.S / 4 + px * s, this.S / 4 - py * s, r * s, 0, TAU); m.fill(); }
    const o = this.saida.getContext('2d'); o.clearRect(0, 0, this.S, this.S); o.globalCompositeOperation = 'source-over'; o.drawImage(this.espiral, 0, 0);
    o.globalCompositeOperation = 'destination-in'; o.filter = 'blur(7px)'; o.drawImage(this.mascara, 0, 0, this.S, this.S); o.filter = 'none'; o.globalCompositeOperation = 'source-over';
    const sh = this.sombraC.getContext('2d'); sh.clearRect(0, 0, this.S, this.S); sh.filter = 'blur(16px)'; sh.drawImage(this.mascara, 0, 0, this.S, this.S); sh.globalCompositeOperation = 'source-in'; sh.filter = 'none'; sh.fillStyle = '#020c0e'; sh.fillRect(0, 0, this.S, this.S); sh.globalCompositeOperation = 'source-over';
    const os = this.saidaSoltos.getContext('2d'); os.clearRect(0, 0, this.S, this.S); os.globalCompositeOperation = 'source-over'; os.drawImage(this.soltos, 0, 0);
    os.globalCompositeOperation = 'destination-in'; os.filter = 'blur(7px)'; os.drawImage(this.mascara, 0, 0, this.S, this.S); os.filter = 'none'; os.globalCompositeOperation = 'source-over';
    this.tex.needsUpdate = true; this.texS.needsUpdate = true; this.texSoltos.needsUpdate = true;
  }
}

/* ---------- gafanhoto visto de cima ---------- */
export function gafanhoto(ordem, parent) {
  const c = canvas(128, 128), x = c.getContext('2d');
  x.strokeStyle = C.insetoEsc; x.lineWidth = 5; x.lineCap = 'round';
  for (const s of [-1, 1]) { x.beginPath(); x.moveTo(64 + s * 8, 70); x.lineTo(64 + s * 34, 60); x.lineTo(64 + s * 20, 110); x.stroke();
    x.lineWidth = 3; x.beginPath(); x.moveTo(64 + s * 6, 50); x.lineTo(64 + s * 22, 40); x.stroke(); x.beginPath(); x.moveTo(64 + s * 4, 34); x.lineTo(64 + s * 18, 6); x.stroke(); x.lineWidth = 5; }
  const g0 = x.createLinearGradient(50, 0, 78, 0); g0.addColorStop(0, C.insetoEsc); g0.addColorStop(0.4, C.inseto); g0.addColorStop(1, C.insetoEsc);
  x.fillStyle = g0; x.strokeStyle = '#14240a'; x.lineWidth = 3; x.beginPath(); x.ellipse(64, 66, 13, 40, 0, 0, TAU); x.fill(); x.stroke();
  x.fillStyle = C.insetoEsc; x.beginPath(); x.ellipse(64, 34, 10, 10, 0, 0, TAU); x.fill();
  x.fillStyle = 'rgba(255,255,255,0.45)'; x.beginPath(); x.ellipse(60, 64, 3.5, 20, 0, 0, TAU); x.fill();
  const g = new THREE.Group(); if (parent) parent.add(g);
  const sombra = quad(0.1, 0.14, mat(texSombra(), { opacity: 0.4 }), ordem, g);
  const corpo = quad(0.2, 0.2, mat(texDe(c)), ordem + 1, g); g.userData = { sombra, corpo }; return g;
}

/* ---------- vaga-lumes: pontos de luz que vagam e piscam ---------- */
export function vagalumes(n, ordem, parent, area = 1.6, semente = 12) {
  setSeed(semente); const lista = [];
  for (let i = 0; i < n; i++) { const m = brilho(C.vagalume, ordem, parent, 0.09); lista.push({ m, x: (rnd() - 0.5) * area * 2, y: (rnd() - 0.5) * area * 2.6, f: rnd() * 10, v: 0.3 + rnd() * 0.5 }); }
  return t => lista.forEach(k => { k.m.position.set(k.x + Math.sin(t * k.v + k.f) * 0.08, k.y + Math.cos(t * k.v * 0.8 + k.f) * 0.06, 0); const pis = 0.5 + 0.5 * Math.sin(t * 2.2 + k.f * 3); k.m.material.opacity = 0.25 + 0.75 * pis * pis; });
}

/* ---------- transição em leque (abre no sentido horário a partir do meio-dia) ---------- */
export function leque(ctx, W, H, u, cx = W / 2, cy = H / 2) {
  const R = Math.hypot(W, H); ctx.beginPath(); ctx.moveTo(cx, cy); ctx.arc(cx, cy, R, -Math.PI / 2, -Math.PI / 2 + u * TAU); ctx.closePath();
}

/* ---------- vinheta e luz suave ---------- */
export function vinheta(ctx, W, H, forca = 0.55, cor = '10,6,4') {
  const g = ctx.createRadialGradient(W / 2, H * 0.47, W * 0.3, W / 2, H * 0.47, H * 0.62);
  g.addColorStop(0, `rgba(${cor},0)`); g.addColorStop(1, `rgba(${cor},${forca})`); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
}
export function luzSuave(ctx, W, H, cor = '255,236,200', forca = 0.12, cx = 0.38, cy = 0.36) {
  ctx.save(); ctx.globalCompositeOperation = 'screen'; const g = ctx.createRadialGradient(W * cx, H * cy, 0, W * cx, H * cy, H * 0.55);
  g.addColorStop(0, `rgba(${cor},${forca})`); g.addColorStop(1, `rgba(${cor},0)`); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); ctx.restore();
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

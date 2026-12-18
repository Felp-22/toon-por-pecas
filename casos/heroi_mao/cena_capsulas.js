/* S1 e S2: galeria de cápsulas de vidro com os ditadores (caricaturas nossas), adaptada do ditador-luz.
   S1: travelling lateral que desacelera e para no Mao; no fim as luzes ficam vermelhas.
   S2: clarão branco, fundo de raios vermelhos e o título MAO; sem legenda. A tarja do gancho é global (luz.js/legenda.js).
   v6: só ditadores do século 20 na roleta; S1 dura a fala 1 inteira. */
import * as THREE from 'three';
import * as T from './texturas.js';
import { recorte } from './recortes.js';
import { plano, suave, lente } from './luz.js';
import { DITADORES } from './elenco.js';

const tela = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
const ESP = 1.6, IDX = DITADORES.findIndex(([n]) => n === 'MAO'), XS = IDX * ESP;

function placa(texto) {
  const cv = tela(512, 128), c = cv.getContext('2d');
  c.fillStyle = '#111114'; c.fillRect(0, 0, 512, 128); c.strokeStyle = '#6a6a70'; c.lineWidth = 6; c.strokeRect(3, 3, 506, 122);
  c.fillStyle = '#f2efe8'; c.font = '900 62px Poppins'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(texto, 256, 68, 470);
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; return t;
}
function neon(texto) {
  const cv = tela(1024, 192), c = cv.getContext('2d');
  c.font = '900 120px Poppins'; c.textAlign = 'center'; c.textBaseline = 'middle';
  c.shadowColor = '#ff2020'; c.shadowBlur = 30; c.fillStyle = '#ff5a4a'; c.fillText(texto, 512, 100); c.shadowBlur = 0; c.fillStyle = '#ffd8cc'; c.fillText(texto, 512, 100);
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; return t;
}
function raios() {
  const cv = tela(1024, 1024), c = cv.getContext('2d'), r = T.rng(91);
  c.fillStyle = '#1a0203'; c.fillRect(0, 0, 1024, 1024);
  for (let i = 0; i < 70; i++) { const a = r() * Math.PI * 2, w = 0.01 + r() * 0.03; c.fillStyle = `rgba(${200 + r() * 55},${10 + r() * 30},${20 + r() * 20},${0.5 + r() * 0.5})`;
    c.beginPath(); c.moveTo(512 + Math.cos(a) * (120 + r() * 120), 512 + Math.sin(a) * (120 + r() * 120)); c.lineTo(512 + Math.cos(a - w) * 900, 512 + Math.sin(a - w) * 900); c.lineTo(512 + Math.cos(a + w) * 900, 512 + Math.sin(a + w) * 900); c.fill(); }
  const g = c.createRadialGradient(512, 512, 60, 512, 512, 520); g.addColorStop(0, 'rgba(0,0,0,0.85)'); g.addColorStop(0.4, 'rgba(0,0,0,0.2)'); g.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = g; c.fillRect(0, 0, 1024, 1024);
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; return t;
}
function faixaPerigo() {
  const cv = tela(512, 64), c = cv.getContext('2d'); c.fillStyle = '#16130c'; c.fillRect(0, 0, 512, 64); c.fillStyle = '#c9a21a';
  for (let x = -64; x < 576; x += 48) { c.beginPath(); c.moveTo(x, 64); c.lineTo(x + 24, 64); c.lineTo(x + 56, 0); c.lineTo(x + 32, 0); c.fill(); }
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = THREE.RepeatWrapping; t.repeat.set(12, 1); return t;
}

let G = null;
function montarGaleria() {
  if (G) return G;
  const scene = new THREE.Scene(); scene.background = new THREE.Color('#060204'); scene.fog = new THREE.FogExp2('#0c0408', 0.02);
  const caixa = (w, h, d, mat, x, y, z) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat); m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; scene.add(m); return m; };
  const L = DITADORES.length * ESP + 12, cx = (DITADORES.length - 1) * ESP / 2;
  const chao = new THREE.Mesh(new THREE.PlaneGeometry(L, 14), new THREE.MeshStandardMaterial({ color: '#141216', roughness: 0.28, metalness: 0.3 })); chao.rotation.x = -Math.PI / 2; chao.position.set(cx, 0, 2); chao.receiveShadow = true; scene.add(chao);
  const perigo = new THREE.Mesh(new THREE.PlaneGeometry(L, 0.18), new THREE.MeshStandardMaterial({ map: faixaPerigo(), roughness: 0.6 })); perigo.rotation.x = -Math.PI / 2; perigo.position.set(cx, 0.005, 0.85); scene.add(perigo);
  const painel = T.material(T.repetir(T.veludo(61, [70, 8, 12], 40), 8, 1), { roughness: 0.8 });
  caixa(L, 6, 0.2, painel, cx, 3, -1.4);
  for (let i = -1; i <= DITADORES.length; i++) caixa(0.12, 6, 0.1, new THREE.MeshStandardMaterial({ color: '#2a0507', roughness: 0.5, metalness: 0.4 }), i * ESP + ESP / 2, 3, -1.25);
  caixa(L, 0.2, 14, new THREE.MeshStandardMaterial({ color: '#0a0a0c', roughness: 1 }), cx, 4.4, 2);
  const tn = neon('DITADORES');
  for (let i = 0; i < DITADORES.length; i += 3) { const s = new THREE.Mesh(new THREE.PlaneGeometry(1.7, 0.32), new THREE.MeshBasicMaterial({ map: tn, transparent: true, color: new THREE.Color(2.2, 2.2, 2.2) })); s.position.set(i * ESP + ESP * 0.5, 3.55, -1.25); scene.add(s); }
  const vidro = new THREE.MeshPhysicalMaterial({ color: '#cfe3ee', roughness: 0.05, metalness: 0, transparent: true, opacity: 0.14, side: THREE.DoubleSide, depthWrite: false, clearcoat: 1 });
  const metal = new THREE.MeshStandardMaterial({ color: '#2a2a30', roughness: 0.35, metalness: 0.8 });
  const luzes = [], tampas = [], figuras = [], placas = [];
  DITADORES.forEach(([nome, o], i) => {
    const x = i * ESP;
    const base = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.66, 0.16, 40), metal); base.position.set(x, 0.08, 0); base.receiveShadow = true; scene.add(base);
    const anel = new THREE.Mesh(new THREE.TorusGeometry(0.6, 0.02, 8, 48), new THREE.MeshBasicMaterial({ color: new THREE.Color('#cfe4ff').multiplyScalar(0.9) })); anel.rotation.x = Math.PI / 2; anel.position.set(x, 0.17, 0); scene.add(anel); tampas.push(anel);
    const cil = new THREE.Mesh(new THREE.CylinderGeometry(0.58, 0.58, 2.4, 48, 1, true), vidro); cil.position.set(x, 1.36, 0); cil.renderOrder = 2; scene.add(cil);
    for (const a of [-0.5, 0.35]) { const brilho = new THREE.Mesh(new THREE.PlaneGeometry(0.05, 2.3), new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.22, depthWrite: false })); brilho.position.set(x + Math.sin(a) * 0.57, 1.36, Math.cos(a) * 0.57); brilho.lookAt(x + Math.sin(a) * 3, 1.36, Math.cos(a) * 3); scene.add(brilho); }
    const topo = new THREE.Mesh(new THREE.CylinderGeometry(0.64, 0.62, 0.2, 40), metal); topo.position.set(x, 2.66, 0); scene.add(topo);
    const disco = new THREE.Mesh(new THREE.CircleGeometry(0.42, 32), new THREE.MeshBasicMaterial({ color: new THREE.Color('#fff6e6').multiplyScalar(1.2) })); disco.rotation.x = Math.PI / 2; disco.position.set(x, 2.555, 0); scene.add(disco); tampas.push(disco);
    const sp = new THREE.SpotLight('#fff1dc', 14, 4, 0.55, 0.6, 1.5); sp.position.set(x, 2.5, 0.15); sp.target.position.set(x, 0, 0.1); if (i === IDX) { sp.castShadow = true; sp.shadow.mapSize.set(1024, 1024); sp.shadow.bias = -0.001; } scene.add(sp, sp.target); luzes.push(sp);
    const pl = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 0.22), new THREE.MeshBasicMaterial({ map: placa(nome) })); pl.position.set(x, 2.98, 0.2); scene.add(pl); placas.push(pl);
    const f = recorte(o, { altura: 1.72, res: i === IDX ? 1.4 : 0.8 }); f.mesh.position.set(x, 0.16, -0.05); scene.add(f.mesh); figuras.push(f);
  });
  const fundo = new THREE.Mesh(new THREE.PlaneGeometry(9, 9), new THREE.MeshBasicMaterial({ map: raios(), color: new THREE.Color(1.4, 1.4, 1.4) })); fundo.position.set(XS, 1.9, -1.2); fundo.visible = false; scene.add(fundo);
  const verm = new THREE.PointLight('#ff1a1a', 0, 12, 1.4); verm.position.set(XS, 3.6, 2.5); scene.add(verm);
  const hemi = new THREE.HemisphereLight('#6a5a70', '#200608', 0.5); scene.add(hemi);
  const geral = new THREE.SpotLight('#ffd8d0', 30, 30, 1.0, 1, 1.3); geral.position.set(XS, 4.2, 6); geral.target.position.set(XS, 1, 0); scene.add(geral, geral.target);
  G = { scene, luzes, tampas, figuras, placas, fundo, verm, hemi, geral, visual: { bloom: { forca: 0.55, raio: 0.5, limiar: 1.0 }, vinheta: 0.6 } };
  return G;
}

function clima(G, v) {
  G.luzes.forEach(l => { l.intensity = 9 * (1 - 0.8 * v); l.color.setRGB(1, 0.94 - 0.7 * v, 0.86 - 0.7 * v); });
  G.luzes[IDX].intensity = 14 * (1 - 0.3 * v);
  G.tampas.forEach(m => m.material.color.setRGB(1, 1 - 0.8 * v, 1 - 0.8 * v).multiplyScalar(0.55 - 0.35 * v));
  G.verm.intensity = 40 * v; G.hemi.intensity = 0.5 * (1 - 0.6 * v); G.geral.intensity = 30 * (1 - 0.7 * v);
}
/* linha amarela da roleta, fixa no centro */
function ponteiro(ctx, a = 1) { ctx.save(); ctx.globalAlpha = a; ctx.shadowColor = 'rgba(255,210,60,0.9)'; ctx.shadowBlur = 18; ctx.fillStyle = '#e8b82a'; ctx.fillRect(501, 360, 8, 640); ctx.fillRect(481, 352, 48, 10); ctx.fillRect(481, 1000, 48, 10); ctx.restore(); }

export const S1_FIM = 4.25, S2_FIM = 5.751; /* S2 vai até a fala 3 (4,05 da v1 + DESL) */
const D0 = 4.0, YC = 1.55, PAN = 11 * ESP; /* começa 11 cápsulas antes e desacelera até o Mao */
export const capsulasPlanos = [
  /* v6: a roleta corre durante a fala 1 inteira e para no instante da fala 2 ("Mao Tsé-Tung.", 4,33 s) */
  plano('S1', 0, S1_FIM, montarGaleria, (c, tl, D) => {
    const u = Math.min(1, tl / D), w = 1 - Math.pow(1 - u, 1.7); /* desacelera e só assenta no fim */
    const X = XS - PAN * (1 - w), d = D0 - 0.3 * suave(u); /* aproxima pouco: as placas não sobem até a tarja */
    c.fov = lente(28); c.clearViewOffset(); c.position.set(X, YC, d); c.lookAt(X, YC, 0);
  }, (G, t, tl) => { clima(G, suave((tl - (S1_FIM - 0.5)) / 0.5)); G.fundo.visible = false; G.placas.forEach(p => p.visible = true); },
  { depois: (ctx) => ponteiro(ctx) }),
  plano('S2', S1_FIM, S2_FIM, montarGaleria, { pos: [XS, YC, D0 - 0.8], alvo: [XS, YC, 0], mm: 28, molde: 2, zoom: 6 }, (G, t, tl) => {
    const v = 1 - suave((tl - 0.25) / 0.3); G.fundo.visible = tl > 0.35; clima(G, 0); G.placas.forEach(p => p.visible = false); /* o título MAO já diz o nome; a placa ficaria sob a tarja */
    G.luzes.forEach(l => l.intensity = 14 + 400 * v); G.geral.intensity = 30 + 600 * v; G.hemi.intensity = 0.5 + 6 * v;
  }, { semLegenda: true, depois: (ctx, tl) => {
    const fl = 1 - suave(tl / 0.45); if (fl > 0) { ctx.fillStyle = `rgba(255,255,255,${0.9 * fl})`; ctx.fillRect(0, 0, 1080, 1920); }
    if (tl < 0.15) ponteiro(ctx, 1 - tl / 0.15);
    if (tl > 0.3) { const a = suave((tl - 0.3) / 0.25), s = 0.9 + 0.1 * a; ctx.save(); ctx.globalAlpha = a; ctx.translate(478, 1235); ctx.scale(s, s);
      ctx.font = '900 190px Poppins'; ctx.textBaseline = 'middle'; const w1 = ctx.measureText('MA').width, w2 = ctx.measureText('O').width, x0 = -(w1 + w2) / 2;
      ctx.lineJoin = 'round'; ctx.lineWidth = 16; ctx.strokeStyle = '#120406'; ctx.strokeText('MA', x0, 0); ctx.strokeText('O', x0 + w1, 0);
      ctx.shadowColor = 'rgba(255,40,40,0.6)'; ctx.shadowBlur = 30; ctx.fillStyle = '#ffffff'; ctx.fillText('MA', x0, 0); ctx.fillStyle = '#ff2a2f'; ctx.fillText('O', x0 + w1, 0); ctx.shadowBlur = 0;
      ctx.font = '700 46px Poppins'; ctx.textAlign = 'center'; ctx.fillStyle = '#ffffff'; ctx.lineWidth = 8; ctx.strokeText('GUERRA AOS PARDAIS', 0, 132); ctx.fillText('GUERRA AOS PARDAIS', 0, 132); ctx.restore(); }
  } }),
];

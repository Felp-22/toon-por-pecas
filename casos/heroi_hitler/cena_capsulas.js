/* P1 e P2 — galeria de cápsulas de vidro com os ditadores (caricaturas nossas).
   P1: travelling lateral que desacelera e para no Hitler (pan, avanço e subida medidos); no fim as luzes ficam vermelhas e baixas.
   P2: clarão branco, fundo de raios vermelhos e o título; sem legenda. */
import * as THREE from 'three';
import * as T from './texturas.js';
import { recorte } from './recortes.js';
import { plano, suave, acumulado, lente } from './luz.js';
import { DITADORES } from './elenco.js';
import { desenharTarja } from './legenda.js';

const tela = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
const ESP = 1.6, IDX = DITADORES.findIndex(([n]) => n === 'HITLER'), XS = IDX * ESP;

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
  /* chão escuro polido, parede de painéis vermelho-escuros, teto preto */
  const chao = new THREE.Mesh(new THREE.PlaneGeometry(L, 14), new THREE.MeshStandardMaterial({ color: '#141216', roughness: 0.28, metalness: 0.3 })); chao.rotation.x = -Math.PI / 2; chao.position.set(cx, 0, 2); chao.receiveShadow = true; scene.add(chao);
  const perigo = new THREE.Mesh(new THREE.PlaneGeometry(L, 0.18), new THREE.MeshStandardMaterial({ map: faixaPerigo(), roughness: 0.6 })); perigo.rotation.x = -Math.PI / 2; perigo.position.set(cx, 0.005, 0.85); scene.add(perigo);
  const painel = T.material(T.repetir(T.veludo(61, [70, 8, 12], 40), 8, 1), { roughness: 0.8 });
  caixa(L, 6, 0.2, painel, cx, 3, -1.4);
  for (let i = -1; i <= DITADORES.length; i++) caixa(0.12, 6, 0.1, new THREE.MeshStandardMaterial({ color: '#2a0507', roughness: 0.5, metalness: 0.4 }), i * ESP + ESP / 2, 3, -1.25);
  caixa(L, 0.2, 14, new THREE.MeshStandardMaterial({ color: '#0a0a0c', roughness: 1 }), cx, 4.4, 2);
  /* letreiro de neon vermelho acima das cápsulas, repetido ao longo da galeria */
  const tn = neon('DITADORES');
  for (let i = 0; i < DITADORES.length; i += 3) { const s = new THREE.Mesh(new THREE.PlaneGeometry(1.7, 0.32), new THREE.MeshBasicMaterial({ map: tn, transparent: true, color: new THREE.Color(2.2, 2.2, 2.2) })); s.position.set(i * ESP + ESP * 0.5, 3.55, -1.25); scene.add(s); }
  const vidro = new THREE.MeshPhysicalMaterial({ color: '#cfe3ee', roughness: 0.05, metalness: 0, transparent: true, opacity: 0.14, side: THREE.DoubleSide, depthWrite: false, clearcoat: 1 });
  const metal = new THREE.MeshStandardMaterial({ color: '#2a2a30', roughness: 0.35, metalness: 0.8 });
  const luzes = [], tampas = [], figuras = [], vidros = [];
  DITADORES.forEach(([nome, o], i) => {
    const x = i * ESP;
    const base = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.66, 0.16, 40), metal); base.position.set(x, 0.08, 0); base.receiveShadow = true; scene.add(base);
    const anel = new THREE.Mesh(new THREE.TorusGeometry(0.6, 0.02, 8, 48), new THREE.MeshBasicMaterial({ color: new THREE.Color('#cfe4ff').multiplyScalar(0.9) })); anel.rotation.x = Math.PI / 2; anel.position.set(x, 0.17, 0); scene.add(anel); tampas.push(anel);
    const cil = new THREE.Mesh(new THREE.CylinderGeometry(0.58, 0.58, 2.4, 48, 1, true), vidro); cil.position.set(x, 1.36, 0); cil.renderOrder = 2; scene.add(cil); vidros.push(cil);
    for (const a of [-0.5, 0.35]) { const brilho = new THREE.Mesh(new THREE.PlaneGeometry(0.05, 2.3), new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.22, depthWrite: false })); brilho.position.set(x + Math.sin(a) * 0.57, 1.36, Math.cos(a) * 0.57); brilho.lookAt(x + Math.sin(a) * 3, 1.36, Math.cos(a) * 3); scene.add(brilho); }
    const topo = new THREE.Mesh(new THREE.CylinderGeometry(0.64, 0.62, 0.2, 40), metal); topo.position.set(x, 2.66, 0); scene.add(topo);
    const disco = new THREE.Mesh(new THREE.CircleGeometry(0.42, 32), new THREE.MeshBasicMaterial({ color: new THREE.Color('#fff6e6').multiplyScalar(1.2) })); disco.rotation.x = Math.PI / 2; disco.position.set(x, 2.555, 0); scene.add(disco); tampas.push(disco);
    const sp = new THREE.SpotLight('#fff1dc', 14, 4, 0.55, 0.6, 1.5); sp.position.set(x, 2.5, 0.15); sp.target.position.set(x, 0, 0.1); if (i === IDX) { sp.castShadow = true; sp.shadow.mapSize.set(1024, 1024); sp.shadow.bias = -0.001; } scene.add(sp, sp.target); luzes.push(sp);
    const pl = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 0.22), new THREE.MeshBasicMaterial({ map: placa(nome) })); pl.position.set(x, 2.98, 0.2); scene.add(pl);
    const f = recorte(o, { altura: 1.72, res: i === IDX ? 1.4 : 0.8 }); f.mesh.position.set(x, 0.16, -0.05); scene.add(f.mesh); figuras.push(f);
  });
  /* fundo de raios do título (P2) atrás do Hitler */
  const fundo = new THREE.Mesh(new THREE.PlaneGeometry(9, 9), new THREE.MeshBasicMaterial({ map: raios(), color: new THREE.Color(1.4, 1.4, 1.4) })); fundo.position.set(XS, 1.9, -1.2); fundo.visible = false; scene.add(fundo);
  const verm = new THREE.PointLight('#ff1a1a', 0, 12, 1.4); verm.position.set(XS, 3.6, 2.5); scene.add(verm);
  const hemi = new THREE.HemisphereLight('#6a5a70', '#200608', 0.5); scene.add(hemi);
  const geral = new THREE.SpotLight('#ffd8d0', 30, 30, 1.0, 1, 1.3); geral.position.set(XS, 4.2, 6); geral.target.position.set(XS, 1, 0); scene.add(geral, geral.target);
  G = { scene, luzes, tampas, figuras, vidros, fundo, verm, hemi, geral, visual: { ao: 0.5, aoRaio: 0.4, bloom: { forca: 0.55, raio: 0.5, limiar: 1.0 }, vinheta: 0.6 } };
  return G;
}

/* 0 = normal; 1 = vermelho e escuro (fim do P1) */
function clima(G, v, exposicaoClarão = 0) {
  G.luzes.forEach(l => { l.intensity = 9 * (1 - 0.8 * v); l.color.setRGB(1, 0.94 - 0.7 * v, 0.86 - 0.7 * v); });
  G.tampas.forEach(m => m.material.color.setRGB(1, 1 - 0.8 * v, 1 - 0.8 * v).multiplyScalar(0.55 - 0.35 * v));
  G.verm.intensity = 40 * v; G.hemi.intensity = 0.5 * (1 - 0.6 * v); G.geral.intensity = 30 * (1 - 0.7 * v);
}

/* linha amarela de seleção (o "ponteiro" da roleta), fixa no centro da tela */
function ponteiro(ctx, a = 1) { ctx.save(); ctx.globalAlpha = a; ctx.shadowColor = 'rgba(255,210,60,0.9)'; ctx.shadowBlur = 18; ctx.fillStyle = '#e8b82a'; ctx.fillRect(536, 360, 8, 640); ctx.fillRect(516, 352, 48, 10); ctx.fillRect(516, 1000, 48, 10); ctx.restore(); }

const D0 = 4.0, YC = 1.6; /* distância inicial da câmera às cápsulas */
/* calibração medida: o pan saiu -5278 px contra -6219 px no original (o fundo fica mais longe que as cápsulas) */
const CAL_PAN = 1.283; /* rodada 1: 1,178 deu -5708 px; rodada 2 corrige pela razão de novo */
export const capsulasPlanos = [
  plano(1, () => montarGaleria(), { mm: 28 }, (G, t) => { clima(G, suave((t - 3.35) / 0.85)); /* v6: P1 vai até 4,40 (era 2,97) */ G.fundo.visible = false;
    /* a roleta para na cápsula do Hitler, com ele dentro (esta narração não fala em fuga) */
    G.figuras[IDX].mesh.visible = true; G.vidros[IDX].visible = true; }, {
    plano: { depois: (ctx, tl, t) => { ponteiro(ctx); desenharTarja(ctx, t); /* v6: sem "O CARRO QUE NUNCA CHEGOU" aqui; nos primeiros 4 s só o que a fala 1 diz */ } },
    /* pan, avanço e subida medidos: dx -6219 px, dy +595 px, zoom +23,7%, cada um com o perfil por terço medido */
    mover(c, tl, t, M) {
      const u = Math.min(1, tl / (M.fim - M.ini)), fov = lente(28), f = 960 / Math.tan(fov * Math.PI / 360);
      /* v6: com o P1 mais longo, o começo do pan mostrava 0,4 s de galeria vazia; o pan começa 6% adiante (já na 1ª cápsula) */
      const wx = acumulado(M.vel_ter, 0.06 + 0.94 * u), wy = acumulado(M.dy_ter, u), wz = acumulado(M.zoom_ter, u);
      const d = D0 / Math.exp(Math.log(1 + M.zoom / 100) * wz * 1.14); /* calibrado no render final: saiu +20,6% contra +23,7% */
      const X = XS + M.dx * CAL_PAN * D0 / f * (1 - wx), Y = YC; /* dy medido (+595 px) não aparece nos quadros (placas e piso ficam na mesma altura): é paralaxe das luzes; fica na tabela */
      c.fov = fov; c.position.set(X, Y, d); c.lookAt(X, Y, 0);
    } }),
  plano(2, () => montarGaleria(), { pos: [XS, YC, D0 / 1.237], alvo: [XS, YC, 0], mm: 28 }, (G, t, tl) => {
    const v = 1 - suave((tl - 0.12) / 0.25); G.fundo.visible = tl > 0.25; clima(G, 0); G.figuras[IDX].mesh.visible = true; G.vidros[IDX].visible = true;
    G.luzes.forEach(l => l.intensity = 14 + 400 * v); G.geral.intensity = 30 + 600 * v; G.hemi.intensity = 0.5 + 6 * v;
  }, { plano: { semLegenda: true, depois: (ctx, tl, t) => {
    /* clarão branco no corte */
    const fl = 1 - suave(tl / 0.3); if (fl > 0) { ctx.fillStyle = `rgba(255,255,255,${0.85 * fl})`; ctx.fillRect(0, 0, 1080, 1920); }
    if (tl < 0.15) ponteiro(ctx, 1 - tl / 0.15);
    /* v6: o título entra junto com a voz dizendo "Hitler." (4,45–4,90) */
    if (tl > 0.08) { const a = suave((tl - 0.08) / 0.2), s = 0.9 + 0.1 * a; ctx.save(); ctx.globalAlpha = a; ctx.translate(478, 1235); ctx.scale(s, s);
      ctx.font = '900 190px Poppins'; ctx.textBaseline = 'middle'; const w1 = ctx.measureText('HIT').width, w2 = ctx.measureText('LER').width, x0 = -(w1 + w2) / 2;
      ctx.lineJoin = 'round'; ctx.lineWidth = 16; ctx.strokeStyle = '#120406'; ctx.strokeText('HIT', x0, 0); ctx.strokeText('LER', x0 + w1, 0);
      ctx.shadowColor = 'rgba(255,40,40,0.6)'; ctx.shadowBlur = 30; ctx.fillStyle = '#ffffff'; ctx.fillText('HIT', x0, 0); ctx.fillStyle = '#ff2a2f'; ctx.fillText('LER', x0 + w1, 0); ctx.shadowBlur = 0;
      ctx.font = '700 46px Poppins'; ctx.textAlign = 'center'; ctx.fillStyle = '#ffffff'; ctx.lineWidth = 8; ctx.strokeText('O CARRO QUE NUNCA CHEGOU', 0, 132); ctx.fillText('O CARRO QUE NUNCA CHEGOU', 0, 132); ctx.restore(); }
    desenharTarja(ctx, t);
  } } }),
];

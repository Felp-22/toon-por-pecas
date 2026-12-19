/* Filme do caso menino-errado-po: uma página só, planos trocados por tempo (PLANO.md, seção 3).
   Lê só arquivos do repositório (núcleo, peças deste caso, narracao/falas.json). Nada da pasta da referência. */
import { THREE, T, B, box, sph, cyl, grp, plane, lerp, clamp, ease, seg, aplicarEstilo } from '../../nucleo/core.js';
import { criarPalco } from '../../nucleo/palco.js';
import { carregarFonte } from '../../nucleo/legenda.js';
import * as A from './pecas.js';
import { C, TOON, LEG, TARJA, FONTE } from './estilo.js';
aplicarEstilo(TOON);
const PRM = new URLSearchParams(location.search);
const { W, H, ctx, camera, renderer, quadro } = criarPalco({ fov: 50 });
const S = W / 1080; // coordenadas de tela pensadas em 1080x1920

/* ================= cenas ================= */
/* dentro de casa */
const dentro = new THREE.Scene(); dentro.background = new THREE.Color('#141a18');
dentro.add(new THREE.HemisphereLight('#a9b8c8', '#4a3420', 1.0));
const luzLamp = new THREE.PointLight('#ffd9a0', 9, 12, 1.4); luzLamp.position.set(0.15, 2.18, 1.9); luzLamp.castShadow = true; luzLamp.shadow.mapSize.set(1024, 1024); luzLamp.shadow.bias = -0.002; luzLamp.shadow.normalBias = 0.03; dentro.add(luzLamp);
const luzJan = new THREE.PointLight('#ff9a40', 1.6, 4, 1.5); luzJan.position.set(2.2, 1.5, 0.5); dentro.add(luzJan);
const luzPorta = new THREE.PointLight('#ffe2a0', 0.9, 3, 1.5); luzPorta.position.set(0.85, 1.6, 0.45); dentro.add(luzPorta);
const casa = A.corredor(dentro);
const tim = A.timmy(); tim.position.set(-0.45, 0, 2.35); tim.rotation.y = 0.2; dentro.add(tim);

/* lado de fora */
const fora = new THREE.Scene(); fora.background = new THREE.Color(C.ceu); fora.fog = new THREE.Fog(C.ceu, 9, 30);
fora.add(new THREE.HemisphereLight('#5d78b0', '#1a2030', 1.1));
const lua = new THREE.DirectionalLight('#9db4ff', 1.1); lua.position.set(-6, 9, -8); lua.target.position.set(0.8, 0, 0); lua.castShadow = true; lua.shadow.mapSize.set(2048, 2048);
Object.assign(lua.shadow.camera, { left: -6, right: 6, top: 6, bottom: -6, near: 1, far: 30 }); lua.shadow.bias = -0.001; lua.shadow.normalBias = 0.02; fora.add(lua, lua.target);
const luzLant = new THREE.PointLight('#ffc060', 3.2, 7, 1.3); luzLant.position.set(-0.05, 1.9, -0.4); luzLant.castShadow = true; luzLant.shadow.mapSize.set(1024, 1024); luzLant.shadow.bias = -0.002; luzLant.shadow.normalBias = 0.03; fora.add(luzLant);
const luzJanFora = new THREE.PointLight('#ff9a40', 1.5, 4, 1.5); luzJanFora.position.set(2.27, 1.5, -0.6); fora.add(luzJanFora);
const fach = A.fachada(fora);
const chao = plane(60, 60, T(C.grama), { rot: [-Math.PI / 2, 0, 0], pos: [0, -0.7, -10] }); fora.add(chao);
const luaDisco = new THREE.Mesh(new THREE.CircleGeometry(0.9, 40), B(C.lua, { fog: false })); luaDisco.position.set(-5, 9, -25); luaDisco.lookAt(0, 1, 0); fora.add(luaDisco);
const mul = A.mulher(); fora.add(mul);

/* ================= falas e legenda ================= */
let FALAS = [];
const TEXTOS_TIRO = [[39.2, 39.7, 'PÁ!', true], [40.1, 40.6, 'PO!', false], [41.0, 41.5, 'PÁ!', true], [41.9, 42.4, 'PO!', false], [42.9, 43.5, 'PÁ!', true], [43.95, 44.45, 'PO!', false]];
let BLOCOS = [];
function montarBlocos() {
  const out = [];
  for (const f of FALAS) {
    let cur = null;
    for (const p of f.palavras) {
      if (!cur) cur = { pal: [], a: p.a, b: p.b };
      const txt = [...cur.pal.map(q => q.w), p.w].join(' ');
      if (cur.pal.length && txt.length > 24) { out.push(cur); cur = { pal: [], a: p.a, b: p.b }; }
      cur.pal.push(p); cur.b = p.b;
      if (/[.?!]$/.test(p.w) || (/,$/.test(p.w) && cur.pal.map(q => q.w).join(' ').length > 12)) { out.push(cur); cur = null; }
    }
    if (cur) out.push(cur);
  }
  for (const [a, b, w, v] of TEXTOS_TIRO) out.push({ pal: [{ w, v }], a, b, grande: true });
  out.sort((x, y) => x.a - y.a);
  for (let i = 0; i < out.length; i++) out[i].fim = Math.min(out[i].b + 0.6, i + 1 < out.length ? out[i + 1].a : 99);
  BLOCOS = out;
}
function linhasDe(pal, fs) {
  ctx.font = `${LEG.peso} ${fs}px ${LEG.fonte}`; const sp = ctx.measureText(' ').width;
  const larg = (ps) => ps.reduce((s, p) => s + ctx.measureText(p.w).width, 0) + sp * (ps.length - 1);
  if (larg(pal) <= LEG.larg * S) return [pal];
  let melhor = null; for (let k = 1; k < pal.length; k++) { const a = pal.slice(0, k), b = pal.slice(k); const m = Math.max(larg(a), larg(b)); if (!melhor || m < melhor.m) melhor = { m, l: [a, b] }; }
  return melhor.l;
}
function desenharLegenda(t) {
  const c = BLOCOS.find(k => t >= k.a - 0.03 && t < k.fim); if (!c) return;
  let fs = (c.grande ? 110 : LEG.tamanho) * S; const idade = t - c.a; const esc = idade < 0.09 ? 0.82 + 0.18 * idade / 0.09 : 1;
  let L = linhasDe(c.pal, fs);
  ctx.save(); ctx.translate(LEG.x * S, LEG.y * S); ctx.scale(esc, esc); ctx.font = `${LEG.peso} ${fs}px ${LEG.fonte}`; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
  const sp = ctx.measureText(' ').width; const alt = fs * 1.08;
  L.forEach((ln, i) => {
    const wTot = ln.reduce((s, p) => s + ctx.measureText(p.w).width, 0) + sp * (ln.length - 1);
    let x = -wTot / 2; const y = (i - (L.length - 1) / 2) * alt - (L.length - 1) * alt * 0.0;
    for (const p of ln) { ctx.lineWidth = fs * 0.16; ctx.strokeStyle = LEG.contorno; ctx.strokeText(p.w, x, y); ctx.fillStyle = p.v ? LEG.destaque : LEG.cor; ctx.fillText(p.w, x, y); x += ctx.measureText(p.w).width + sp; }
  });
  ctx.restore();
}
/* tarjas do topo: [início, fim, partes [texto, vermelho?]] */
const TARJAS = [[0.0, 2.63, [['ELA FEZ PO PO PO... ', false], ['PRO MENINO ERRADO', true]]], [3.0, 7.9, [['UMA LENDA ', false], ['JAPONESA', true], [' DA INTERNET', false]]], [63.4, 67.6, [['HASSHAKU-SAMA', true]], 96]];
function desenharTarja(t) {
  const tj = TARJAS.find(k => t >= k[0] && t < k[1]); if (!tj) return;
  const fade = clamp((t - tj[0]) / 0.15) * clamp((tj[1] - t) / 0.15);
  let fs = (tj[3] || TARJA.tamanho) * S; ctx.font = `800 ${fs}px ${LEG.fonte}`;
  const txt = tj[2].map(p => p[0]).join(''); let w = ctx.measureText(txt).width; if (w > TARJA.larg * S) { fs *= TARJA.larg * S / w; ctx.font = `800 ${fs}px ${LEG.fonte}`; w = ctx.measureText(txt).width; }
  ctx.save(); ctx.globalAlpha = fade; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round'; let x = LEG.x * S - w / 2; const y = TARJA.y * S;
  for (const [s, v] of tj[2]) { ctx.lineWidth = fs * 0.18; ctx.strokeStyle = '#000'; ctx.strokeText(s, x, y); ctx.fillStyle = v ? LEG.destaque : '#fff'; ctx.fillText(s, x, y); x += ctx.measureText(s).width; }
  ctx.restore();
}

/* ================= atuação (mundo no instante t) ================= */
const PO = [0.1, 0.95, 1.75]; // batidas do "Po" (arquivo 01, já mais lento)
function mundo(t) {
  /* Timmy no corredor: braços cruzados; olhos vão para a porta a cada "Po"; cabeça vira na voz da "mãe" */
  let olhar = [0.15, 0], cabeca = [0, 0, 0], palp = 0.52;
  for (const p of PO) { const u = clamp((t - p) / 0.5); if (t > p && t < p + 0.9) olhar = [lerp(0.15, 0.85, Math.sin(Math.PI * Math.min(1, (t - p) / 0.9))), 0.15]; }
  if (t > 11.97) { const u = seg(t, 12.25, 12.7); cabeca = [0.05 * u, 0.55 * u, -0.04 * u]; olhar = [lerp(0.15, 0.7, u), 0.2 * u]; }
  if (t > 13.5 && t < 13.75) palp = 0.95; // pisca
  if (t > 2.0 && t < 2.18) palp = 0.95;
  A.poseTimmy(tim, { olhar, palp, cabeca, bracos: 'cruzados' });
  tim.P.tronco.rotation.x = Math.sin(t * 1.3) * 0.012; // respiração
  /* cortina: sombra passa da janela para a porta (2,63 a 7,9) */
  const cs = clamp((t - 2.9) / 4.6); casa.cortina.desenhar(t > 2.63 && t < 7.9 ? { x: lerp(0.95, -0.25, cs), y: 0.46, s: 0.62, bob: Math.abs(Math.sin(t * 4.2)) * -0.012, incl: 0.03, vis: 1 } : null);
  /* vidro da porta: sombra do chapéu a partir do plano 4 (ela já está na porta) */
  const fala = (a, b) => t > a && t < b ? Math.sin((t - a) / (b - a) * Math.PI) : 0;
  const inclV = 0.12 * fala(12.24, 13.3) - 0.1 * fala(13.5, 14.2) + 0.08 * fala(14.6, 15.3);
  casa.vidro.desenhar(t > 11.97 ? { x: 0.5, y: 0.5, s: 0.62, incl: inclV, vis: 1 } : null);
  /* a mulher na varanda (plano 3): chega à porta, curva-se e bate duas vezes (8,40 e 8,85) */
  const chega = seg(t, 7.6, 8.25); mul.position.set(lerp(1.75, 1.08, chega), 0, -0.62); mul.rotation.y = lerp(-0.5, 0, chega);
  const curva = 0.3 + 0.12 * seg(t, 8.0, 8.3);
  const bate = (tb) => { const u = (t - tb + 0.18) / 0.36; return u > 0 && u < 1 ? Math.sin(u * Math.PI) : 0; };
  const k = bate(8.40) + bate(8.85); const ergue = seg(t, 8.0, 8.22) * (1 - seg(t, 9.3, 9.8));
  A.poseMulher(mul, { curva, cabeca: [0.15, 0, 0.04 * Math.sin(t * 0.8)],
    bracos: { d: [[0.24, -0.38, 0.12 + 0.1 * ergue], [lerp(0.22, 0.12, ergue), lerp(-0.95, -0.2, ergue), lerp(0.05, 0.42 + 0.08 * k, ergue)], -0.6 * ergue], e: [[-0.2, -0.45, 0.06], [-0.14, -0.82, 0.16], 0.3] } });
  fach.vidro.desenhar(null); fach.jan.desenhar(null);
}

/* ================= planos ================= */
const cam = (p, l, fov) => { camera.position.set(...p); camera.lookAt(...l); if (camera.fov !== fov) { camera.fov = fov; camera.updateProjectionMatrix(); } };
const mix = (a, b, u) => a.map((v, i) => lerp(v, b[i], u));
const PLANOS = [
  { a: 0.0, b: 2.63, cena: dentro, cam: t => cam(mix([0.1, 1.25, 6.4], [0.1, 1.24, 6.2], t / 2.63), [0.1, 0.7, 0.6], 58) },
  { a: 2.63, b: 7.9, cena: dentro, cam: t => cam(mix([1.05, 1.45, 2.05], [1.25, 1.48, 1.75], ease((t - 2.63) / 5.27)), [2.15, 1.5, 0.0], 46) },
  { a: 7.9, b: 11.97, cena: fora, cam: t => cam(mix([4.9, 1.35, -2.3], [4.7, 1.35, -2.2], (t - 7.9) / 4.07), [0.95, 0.8, -0.4], 50) },
  { a: 11.97, b: 15.9, cena: dentro, cam: t => cam(mix([0.1, 1.25, 6.4], [0.1, 1.24, 6.1], (t - 11.97) / 3.93), [0.1, 0.7, 0.6], 58) },
];
const DUR = +(PRM.get('dur') || 15.9);
function frame(t) {
  const p = PLANOS.find(k => t >= k.a && t < k.b) || PLANOS[PLANOS.length - 1];
  mundo(t); p.cam(t); let cena = p.cena;
  if (PRM.get('cam')) { const v = PRM.get('cam').split(',').map(Number); cam([v[0], v[1], v[2]], [v[3], v[4], v[5]], v[6]); cena = v[7] ? fora : dentro; }
  return quadro(cena, () => {
    desenharTarja(t); desenharLegenda(t);
    if (PRM.get('guia')) { ctx.strokeStyle = 'rgba(0,255,0,.8)'; ctx.lineWidth = 2; ctx.strokeRect(70 * S, 250 * S, 955 * S, 860 * S); ctx.strokeRect(70 * S, 1110 * S, 817 * S, 390 * S); }
    const fi = clamp(t / 0.12); if (fi < 1) { ctx.fillStyle = `rgba(0,0,0,${1 - fi})`; ctx.fillRect(0, 0, W, H); }
  });
}
(async () => {
  await carregarFonte(FONTE.nome, FONTE.url, FONTE.peso);
  FALAS = await (await fetch('./narracao/falas.json')).json(); montarBlocos();
  window.frame = frame; window.READY = true;
})();

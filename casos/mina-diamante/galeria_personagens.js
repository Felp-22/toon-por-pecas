/* Galeria dos personagens dos takes 2 a 5: cada par = recorte da referência (esquerda) × nosso (direita).
   Rodar: PORTA=8767 node nucleo/quadro.mjs pagina=casos/mina-diamante/galeria_personagens.html w=1 h=1 t=0 saida=/tmp/galp */
import { THREE, aplicarEstilo, box } from '../../nucleo/core.js';
import * as A from './pecas.js';
import * as P from './pecas_personagens.js';
import { TOON } from './estilo.js';
aplicarEstilo(TOON);
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
/* close: pagina=...galeria_personagens.html?close15.13.14x2.4 (quadros 15, 13, 14 em escala 2,4) */
const CL = location.search.match(/close([\d.]+)x([\d.]+)/); const ESC = CL ? +CL[2] : 1; const PAIRS = 3, TW = 300 * ESC, TH = 450 * ESC, LH = 44;

/* Folha de personagem [I-16]: só personagens (frente, três quartos, costas), poses-chave paradas e expressões.
   Nenhuma ação: nada de objeto sendo usado nem contato entre personagens (isso é da Atuação). */
const MAO_BAIXO = [0, 0, Math.PI];
const ladrao = (o = {}) => { const m = A.worker2({ botaAlta: true, diamond: false, ...o }); const u = m.userData; u.calcado('bota'); u.legs([0.155, 0.122, 0], [-0.155, 0.122, 0]); u.arms([0.37, 0.96, 0.06], [-0.36, 0.96, 0.06], MAO_BAIXO, [0, 0, Math.PI]); return m; };
const corpo = (alvoY = 1.05, d = 4.3, fov = 34) => [[0.0, 1.2, d], [0, alvoY, 0], fov];
const rosto = (y = 1.8) => [[0.0, y + 0.02, 1.3], [0, y - 0.04, 0], 36];
const vista = (obj, ry, s) => { obj.rotation.y = ry; s.add(obj); return obj; };
/* pose de contato do passo: pés no máximo da passada, braços opostos (balanço medido na referência) */
function passo(m) { const u = m.userData; const p = P.passada(0, { passo: 0.27, balanco: 1.25, tornozelo: 0.122, quadrilX: 0.13, ombroX: 0.28, ombro: 1.46, braco: 0.56 });
  u.legs(p.pe, p.pd, [-0.25, 0, 0], [0.3, 0, 0]); u.root.position.y = -0.03; u.arms(p.pulsoE, p.pulsoD, MAO_BAIXO, [0, 0, Math.PI]); }
/* pé +x apoiado num caixote de 0,40 (altura do joelho): coxa horizontal, canela vertical, joelho bem à frente do colete; mãos livres */
function peNoCaixote(m, s) { const u = m.userData; const c = A.crate(0.4); c.position.set(0.14, 0, 0.5); s.add(c);
  u.legs([0.14, 0.4 + 0.122, 0.41], [-0.14, 0.122, -0.05]); u.tronco(0.1, -0.1, 0.02); u.cabeca(0.2, -0.1, 0);
  u.arms([0.42, 1.0, 0.18], [-0.4, 0.98, 0.16], [0.3, 0, Math.PI], [0.3, 0, Math.PI]); }

const SEM = ' (ref.: só de costas)';
const items = [
  ['ladrão: frente', 'ladrao_frente', (s) => { vista(ladrao(), 0, s); return { cam: corpo() }; }],
  ['ladrão: três quartos', 'ladrao_34', (s) => { vista(ladrao(), 0.75, s); return { cam: corpo() }; }],
  ['ladrão: costas', 'ladrao_costas', (s) => { vista(ladrao(), Math.PI, s); return { cam: corpo() }; }],
  ['guarda: frente', 'guarda_rosto', (s) => { vista(P.guarda(), 0, s); return { cam: corpo(1.2, 4.8) }; }],
  ['guarda: três quartos', 'guarda_corpo', (s) => { vista(P.guarda(), -0.9, s); return { cam: corpo(1.2, 4.8) }; }],
  ['guarda: costas', 'guarda_costas', (s) => { vista(P.guarda(), Math.PI, s); return { cam: corpo(1.2, 4.8) }; }],
  ['trab. marrom: frente' + SEM, 'marrom', (s) => { vista(P.trabalhadorMarrom(), 0, s); return { cam: corpo() }; }],
  ['trab. marrom: três quartos', 'marrom', (s) => { vista(P.trabalhadorMarrom(), Math.PI - 0.75, s); return { cam: corpo() }; }],
  ['trab. marrom: costas', 'marrom_costas', (s) => { vista(P.trabalhadorMarrom(), Math.PI, s); return { cam: corpo() }; }],
  ['trab. branco: frente' + SEM, 'branco', (s) => { vista(P.trabalhadorBranco(), 0, s); return { cam: corpo() }; }],
  ['trab. branco: três quartos', 'branco', (s) => { vista(P.trabalhadorBranco(), Math.PI - 0.6, s); return { cam: corpo() }; }],
  ['trab. branco: costas', 'branco_costas', (s) => { vista(P.trabalhadorBranco(), Math.PI, s); return { cam: corpo() }; }],
  ['pose: em pé', 'ladrao_frente', (s) => { vista(ladrao(), 0, s); return { cam: [[0.4, 0.75, 4.0], [0, 1.05, 0], 34] }; }],
  ['pose: passo (contato)', 'andando_costas', (s) => { const m = vista(ladrao(), Math.PI, s); passo(m); return { cam: [[0.45, 1.05, 3.6], [0, 1.0, 0], 36] }; }],
  ['pose: pé no caixote', 'pe_caixote', (s) => { const m = ladrao(); s.add(m); peNoCaixote(m, s); return { cam: [[1.25, 1.3, 2.6], [0.1, 0.9, 0.25], 40] }; }],
  ['pose: braços em T', 'bracos_t', (s) => { const m = vista(ladrao(), 0, s); m.userData.arms([0.9, 1.48, 0.03], [-0.9, 1.48, 0.03], [0, 0, -Math.PI / 2], [0, 0, Math.PI / 2]); return { cam: [[0.5, 1.55, 3.6], [0, 1.25, 0], 40] }; }],
  ['pose: descalço em pé', 'descalco_corpo', (s) => { const m = ladrao(); m.userData.calcado('descalco'); m.userData.legs([0.13, 0.122, 0], [-0.13, 0.122, 0]); s.add(m); return { cam: [[0.3, 1.25, 3.8], [0, 1.0, 0], 36] }; }],
  ['ladrão: neutro', 'ladrao_neutro', (s) => { const m = vista(ladrao(), 0, s); m.userData.boca(0, -0.6, 0); return { cam: rosto() }; }],
  ['ladrão: sorriso', 'ladrao_sorriso', (s) => { const m = vista(ladrao(), 0, s); m.userData.boca(0, 1, 0); return { cam: rosto() }; }],
  ['ladrão: sorriso de canto', 'sorriso', (s) => { const m = vista(ladrao(), 0, s); m.userData.boca(0, 1, 1); m.userData.cabeca(0, 0.06, 0.03); return { cam: rosto() }; }],
  ['ladrão: boca aberta', 'boca_aberta', (s) => { const m = vista(ladrao(), 0, s); m.userData.boca(0.85, 0, 0); m.userData.olhar(0, 0.2); return { cam: rosto() }; }],
  ['guarda: neutro', 'guarda_rosto', (s) => { vista(P.guarda(), 0, s); return { cam: rosto(2.0) }; }],
  ['guarda: olhos fechados', 'guarda_olhos_fechados', (s) => { const g = vista(P.guarda(), -0.9, s); g.userData.olhos(1); g.userData.cabeca(0.12, 0, 0); return { cam: [[0.0, 2.05, 1.5], [0, 1.95, 0], 36] }; }],
];

/* ---------- render ---------- */
const SO = CL ? CL[1].split('.').map(Number) : []; if (SO.length) { const keep = SO.map(i => items[i - 1]); items.length = 0; items.push(...keep); }
const N = items.length, ROWS = Math.ceil(N / PAIRS), W = PAIRS * TW * 2, H = ROWS * (TH + LH);
const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true }); renderer.setPixelRatio(1); renderer.setSize(W, H);
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap; renderer.outputColorSpace = THREE.SRGBColorSpace; renderer.setScissorTest(true);
const out = document.createElement('canvas'); out.width = W; out.height = H; document.body.appendChild(out); const ctx = out.getContext('2d');
const carregar = (n) => new Promise((ok) => { const im = new Image(); im.onload = () => ok(im); im.onerror = () => ok(null); im.src = `./referencia/recortes/${n}.png`; });
(async () => {
  const f = new FontFace('Poppins', 'url(/node_modules/@fontsource/poppins/files/poppins-latin-800-normal.woff2)', { weight: '800' }); await f.load(); document.fonts.add(f);
  const refs = await Promise.all(items.map(it => carregar(it[1])));
  const tiles = items.map(([name, , mk]) => {
    const scene = new THREE.Scene(); scene.background = new THREE.Color('#e9eef2');
    scene.add(new THREE.HemisphereLight('#ffffff', '#b9a48e', 1.5));
    const sun = new THREE.DirectionalLight('#fff4e2', 2.0); sun.position.set(4, 9, 7); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -4, right: 4, top: 4, bottom: -4 }); sun.shadow.bias = -0.0005; scene.add(sun);
    const gnd = new THREE.Mesh(new THREE.PlaneGeometry(60, 60), new THREE.ShadowMaterial({ opacity: 0.2 })); gnd.rotation.x = -Math.PI / 2; gnd.receiveShadow = true; scene.add(gnd);
    const r = mk(scene); const [p, a, fov] = r.cam; const cam = new THREE.PerspectiveCamera(fov, TW / TH, 0.02, 200); cam.position.set(...p); cam.lookAt(...a);
    return { name, scene, cam };
  });
  window.frame = () => {
    ctx.fillStyle = '#16161a'; ctx.fillRect(0, 0, W, H);
    tiles.forEach((t, i) => { const cx = (i % PAIRS) * TW * 2 + TW, cy = Math.floor(i / PAIRS) * (TH + LH); const y = H - cy - TH; renderer.setViewport(cx, y, TW, TH); renderer.setScissor(cx, y, TW, TH); renderer.render(t.scene, t.cam); });
    ctx.drawImage(renderer.domElement, 0, 0);
    tiles.forEach((t, i) => { const x0 = (i % PAIRS) * TW * 2, y0 = Math.floor(i / PAIRS) * (TH + LH);
      ctx.fillStyle = '#2a2a30'; ctx.fillRect(x0, y0, TW, TH); const im = refs[i];
      if (im) { const k = Math.min(TW / im.width, TH / im.height); const w = im.width * k, h = im.height * k; ctx.drawImage(im, x0 + (TW - w) / 2, y0 + (TH - h) / 2, w, h); }
      ctx.fillStyle = '#16161a'; ctx.fillRect(x0, y0 + TH, TW * 2, LH); ctx.fillStyle = '#fff'; ctx.font = '800 19px Poppins'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(`${i + 1}. ${t.name}`, x0 + TW, y0 + TH + LH / 2); ctx.font = '800 13px Poppins'; ctx.fillStyle = '#ffd34d'; ctx.fillText('REFERÊNCIA', x0 + 52, y0 + 14); ctx.fillText('NOSSO', x0 + TW + 34, y0 + 14);
      ctx.strokeStyle = '#16161a'; ctx.lineWidth = 4; ctx.strokeRect(x0, y0, TW * 2, TH); ctx.beginPath(); ctx.moveTo(x0 + TW, y0); ctx.lineTo(x0 + TW, y0 + TH); ctx.stroke(); });
    return out.toDataURL('image/jpeg', 0.92);
  };
  window.READY = true;
})();

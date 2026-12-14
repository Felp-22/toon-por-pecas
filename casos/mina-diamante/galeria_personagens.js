/* Galeria dos personagens dos takes 2 a 5: cada par = recorte da referência (esquerda) × nosso (direita).
   Rodar: PORTA=8767 node nucleo/quadro.mjs pagina=casos/mina-diamante/galeria_personagens.html w=1 h=1 t=0 saida=/tmp/galp */
import { THREE, aplicarEstilo, box } from '../../nucleo/core.js';
import * as A from './pecas.js';
import * as P from './pecas_personagens.js';
import { TOON } from './estilo.js';
aplicarEstilo(TOON);
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const PAIRS = 3, TW = 300, TH = 450, LH = 44;

/* ---------- poses do ladrão ---------- */
const MAO_BAIXO = [0, 0, Math.PI];          /* mão H apontando para baixo, palma para a frente */
function ladraoParado(m) { m.userData.arms([0.36, 0.96, 0.06], [-0.36, 0.96, 0.06], MAO_BAIXO, [0, 0, Math.PI]); }
function ladraoAndando(m, fase, comDiamante) {
  const p = P.passada(fase, { passo: 0.2 }); m.userData.legs(p.pe, p.pd); m.userData.root.position.y = p.dy;
  if (comDiamante) m.userData.arms([0.2, 1.36, 0.36], p.pulsoD, [0, -0.4, 0.15], [0, 0, Math.PI]);
  else m.userData.arms(p.pulsoE, p.pulsoD, MAO_BAIXO, [0, 0, Math.PI]);
}
/* pé +x (esquerdo) no caixote de 0,5 m; tronco inclinado a partir do quadril; diamante entrando no cano */
function ladraoPeNoCaixote(m, fundo) {
  const u = m.userData; u.legs([0.15, 0.5 + 0.122, 0.34], [-0.14, 0.122, -0.06], [0.05, 0, 0]); u.tronco(0.42, -0.12, 0.04); u.cabeca(0.35, -0.1, 0);
  m.updateMatrixWorld(true);
  const HROT = [1.6, 0.6, 0];
  if (fundo == null) { /* ainda na mão, logo acima da boca do cano */
    const bc = u.botas[1].userData.boca.getWorldPosition(V()); const alvo = m.worldToLocal(bc.add(V(0, 0.12, 0.06)));
    u.arms(u.pulsoPara([alvo.x, alvo.y, alvo.z], HROT), [-0.42, 1.02, 0.32], HROT, [0.4, 0, -0.3]);
  } else {
    u.diamanteNaMao(); const bc = u.botas[1].userData.boca.getWorldPosition(V()); const alvo = m.worldToLocal(bc.add(V(0, 0.1, 0.06)));
    u.arms(u.pulsoPara([alvo.x, alvo.y, alvo.z], HROT), [-0.42, 1.02, 0.32], HROT, [0.4, 0, -0.3]);
    m.updateMatrixWorld(true); u.diamanteNaBota(1, 0);
    u.diamanteNaBota(1, fundo); /* a mão solta e fica parada logo acima da boca do cano; o diamante desce sozinho */
  }
}

/* ---------- itens: [rótulo, recorte, montar(scene) -> {cam:[pos, alvo, fov]}] ---------- */
const items = [
  ['guarda (corpo inteiro)', 'guarda_corpo', (s) => { const g = P.guarda(); g.rotation.y = -0.55; s.add(g); return { cam: [[0.6, 1.5, 4.6], [0, 1.2, 0], 34] }; }],
  ['guarda (rosto)', 'guarda_rosto', (s) => { const g = P.guarda(); s.add(g); g.userData.olhar(0.1, 0); return { cam: [[0.3, 1.95, 2.4], [0, 1.85, 0], 34] }; }],
  ['trab. camisa marrom', 'marrom', (s) => { const w = P.trabalhadorMarrom(); w.rotation.y = -0.75; s.add(w); box(1.3, 0.04, 0.55, '#c9cdd3', { parent: w, pos: [-0.25, 0.95, 0.68], r: 0.01 });
      const u = w.userData; u.arms([0.33, 0.9, 0.08], [-0.2, 1.025, 0.5], null, [0, -1, 0]); u.mao('D', 0.15); u.cabeca(0.1, 0, 0);
      return { cam: [[1.7, 1.75, -3.4], [-0.1, 1.1, 0.1], 36] }; }],
  ['trab. capacete branco', 'branco', (s) => { const w = P.trabalhadorBranco(); w.rotation.y = -0.35; s.add(w); w.userData.cabeca(0, 0.3, 0); return { cam: [[2.0, 1.7, -3.3], [0, 1.05, 0], 36] }; }],
  ['ladrão andando (frente)', 'andando', (s) => { const m = A.worker2({ botaAlta: true }); s.add(m); ladraoAndando(m, 0.15, true); return { cam: [[0.5, 0.75, 4.0], [0, 1.1, 0], 34] }; }],
  ['ladrão andando (costas)', 'andando_costas', (s) => { const m = A.worker2({ botaAlta: true, diamond: false }); s.add(m); ladraoAndando(m, 0.62, false); return { cam: [[0.35, 1.15, -3.4], [0, 1.0, 0], 36] }; }],
  ['pé no caixote', 'pe_caixote', (s) => { const m = A.worker2({ botaAlta: true }); s.add(m); const c = A.crate(0.5); c.position.set(0.12, 0, 0.36); s.add(c); ladraoPeNoCaixote(m, null); return { cam: [[0.9, 1.25, 1.9], [0.08, 1.0, 0.25], 44] }; }],
  ['diamante entra na bota', 'diamante_bota', (s) => { const m = A.worker2({ botaAlta: true }); s.add(m); const c = A.crate(0.5); c.position.set(0.12, 0, 0.36); s.add(c); ladraoPeNoCaixote(m, 0.2); return { cam: [[0.8, 1.2, 1.45], [0.16, 0.88, 0.38], 38] }; }],
  ['braços em T', 'bracos_t', (s) => { const m = A.worker2({ botaAlta: true, diamond: false }); s.add(m); m.userData.arms([0.9, 1.48, 0.03], [-0.9, 1.48, 0.03], [0, 0, -Math.PI / 2], [0, 0, Math.PI / 2]); return { cam: [[0.5, 1.55, 3.6], [0, 1.25, 0], 40] }; }],
  ['descalço (pés)', 'descalco_pes', (s) => { const m = A.worker2({ botaAlta: true, diamond: false }); s.add(m); m.userData.calcado('descalco'); ladraoParado(m); return { cam: [[0.0, 0.24, 0.95], [0, 0.17, 0], 48] }; }],
  ['descalço (corpo)', 'descalco_corpo', (s) => { const m = A.worker2({ botaAlta: true, diamond: false }); s.add(m); m.userData.calcado('descalco'); ladraoParado(m); return { cam: [[0.3, 1.25, 3.8], [0, 1.0, 0], 36] }; }],
  ['guarda cheira a meia', 'guarda_corpo', (s) => guardaMeia(s, 'geral')],
  ['mão × meia (close)', 'meia_mao', (s) => guardaMeia(s, 'meia')],
  ['mão no ombro (close)', 'mao_ombro', (s) => guardaMeia(s, 'ombro')],
  ['boca aberta (engolir)', 'boca_aberta', (s) => { const m = A.worker2({ botaAlta: true, diamond: false }); s.add(m); const u = m.userData; u.boca(0.85, 0, 0); u.olhar(0, 0.2);
      const HR = [-1.25, 0.25, 0.25]; u.arms(u.pulsoPara([0.03, 1.6, 0.27], HR, 'mao'), [-0.36, 0.96, 0.06], HR, [0, 0, Math.PI]); return { cam: [[0.05, 1.8, 1.3], [0, 1.74, 0], 36] }; }],
  ['sorriso de canto', 'sorriso', (s) => { const m = A.worker2({ botaAlta: true, diamond: false }); s.add(m); const u = m.userData; u.boca(0, 1, 1); u.cabeca(0, 0.06, 0.03); ladraoParado(m); return { cam: [[0.05, 1.8, 1.3], [0, 1.74, 0], 36] }; }],
];

/* ladrão descalço + guarda: mão do guarda no ombro +x do ladrão; a outra mão segura a meia pela boca, perto do rosto */
function guardaMeia(s, vista) {
  const m = A.worker2({ botaAlta: true, diamond: false }); s.add(m); m.userData.calcado('descalco'); ladraoParado(m); m.userData.boca(0, 0.5, 0);
  const g = P.guarda(); g.position.set(0.95, 0, 0.12); g.rotation.y = -Math.PI / 2 + 0.25; s.add(g); const u = g.userData;
  u.olhos(1); u.cabeca(0.12, 0.1, 0); u.boca(0.3, 0, 0);
  s.updateMatrixWorld(true);
  const L = (v) => { const p = g.worldToLocal(m.localToWorld(v.clone())); return [p.x, p.y, p.z]; };
  const D = (d) => { const o = g.worldToLocal(V(0, 0, 0)); const p = g.worldToLocal(V(...d)); return [p.x - o.x, p.y - o.y, p.z - o.z]; };
  /* mão direita do guarda em cima do ombro +x do ladrão: palma para baixo apoiada na manga, dedos para dentro */
  const wO = L(V(0.425, 1.47, 0.005));
  /* mão esquerda: palma para baixo em cima da boca da meia, dedos dobrados por cima da faixa vermelha */
  const meia = A.meia(); u.segurar('E', meia, [0, -0.075, -0.012], [0, 0, 0], true); u.mao('E', 0.62);
  u.arms(u.paraTronco([0.12, 1.62, 0.5]), u.paraTronco(wO), u.paraTronco(D([0, -1, 0])), u.paraTronco(D([-1, -0.5, 0]))); u.mao('D', 0.5);
  s.updateMatrixWorld(true);
  const pm = meia.getWorldPosition(V()), po = m.localToWorld(V(0.33, 1.53, 0.03));
  const cams = { geral: [[-0.3, 1.35, 4.4], [0.45, 1.15, 0], 36], meia: [[pm.x - 0.9, pm.y + 0.15, pm.z + 1.5], [pm.x, pm.y - 0.15, pm.z], 30], ombro: [[po.x - 0.35, po.y + 0.25, po.z + 1.0], [po.x, po.y, po.z], 30] };
  return { cam: cams[vista] };
}

/* ---------- render ---------- */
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
      ctx.fillStyle = '#16161a'; ctx.fillRect(x0, y0 + TH, TW * 2, LH); ctx.fillStyle = '#fff'; ctx.font = '800 21px Poppins'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(`${i + 1}. ${t.name}`, x0 + TW, y0 + TH + LH / 2); ctx.font = '800 13px Poppins'; ctx.fillStyle = '#ffd34d'; ctx.fillText('REFERÊNCIA', x0 + 52, y0 + 14); ctx.fillText('NOSSO', x0 + TW + 34, y0 + 14);
      ctx.strokeStyle = '#16161a'; ctx.lineWidth = 4; ctx.strokeRect(x0, y0, TW * 2, TH); ctx.beginPath(); ctx.moveTo(x0 + TW, y0); ctx.lineTo(x0 + TW, y0 + TH); ctx.stroke(); });
    return out.toDataURL('image/jpeg', 0.92);
  };
  window.READY = true;
})();

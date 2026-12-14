import { THREE } from '../../nucleo/core.js';
import * as A from './pecas.js';
import { aplicarEstilo } from '../../nucleo/core.js';
import { TOON } from './estilo.js';
aplicarEstilo(TOON);
const P = new URLSearchParams(location.search);
const COLS = 4, TW = 420, TH = 420, LH = 50;
const items = [
  ['1 céu chapado', () => A.skyTile(), 'sky'], ['2 morro arredondado', () => A.hill2()], ['3 pilha cônica', () => A.pile2()], ['4 chão liso', () => A.groundTile()],
  ['5 cava em degraus', () => A.pit2(), 'pit'], ['6 caminhão basculante', () => A.dumpTruck2()], ['7 picape', () => A.pickup2()], ['8 carrinho-gerador', () => A.genCart2()],
  ['9 prédio de escritório', () => A.office2()], ['10 guarita', () => A.guardhouse2(), 'small'], ['11 galpão aberto', () => A.shed2()], ['12 caixa-d\'água', () => A.waterTank2()],
  ['13 torre de iluminação', () => A.lightTower2()], ['14 placa em dois postes', () => A.postSign('SAÍDA')], ['14b placa de aviso', () => A.postSign('PERIGO: DETONAÇÃO', 1.6, 0.45, { bg: '#f6c21a', fg: '#1c1c22', border: '#1c1c22', h: 1.2, post: '#2c3038' })], ['15 pórtico de aço', () => A.portal()],
  ['16 cerca de 3 fios', () => A.wireFence()], ['17 cerca de tela', () => A.meshFence2()], ['18 esteira', () => A.conveyor2()], ['19 pedra low-poly', () => { const g = new THREE.Group(); [[0, 0.22, 0, 0.25, 1], [0.45, 0.16, 0.1, 0.18, 2], [-0.4, 0.14, 0.15, 0.16, 3]].forEach(([x, y, z, r, s]) => { const k = A.rock(r, A.C.rock, s); k.position.set(x, y, z); g.add(k); }); return g; }],
  ['20 caixote', () => A.crate(), 'small'], ['21 diamante', () => { const d = A.diamond(0.3); d.rotation.set(0.12, 0.3, 0.1); const g = new THREE.Group(); d.position.y = 0.3; g.add(d); return g; }], ['22 brilho em estrela', () => { const g = new THREE.Group(); const sp = A.sparkle2(1.2); sp.position.y = 1; g.add(sp); g.userData.bg = '#2f3746'; return g; }, 'spark'], ['23 personagem base', () => A.worker2(), 'char'], ['23b rosto (close)', () => A.worker2(), 'face'], ['24 legenda', () => { const g = new THREE.Group(); g.userData.bg = '#7b8a99'; g.userData.caption = true; return g; }, 'cap'],
];
const ROWS = Math.ceil(items.length / COLS);
const W = COLS * TW, H = ROWS * (TH + LH);
const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true }); renderer.setPixelRatio(1); renderer.setSize(W, H);
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap; renderer.outputColorSpace = THREE.SRGBColorSpace; renderer.setScissorTest(true);
const out = document.createElement('canvas'); out.width = W; out.height = H; document.body.appendChild(out); const ctx = out.getContext('2d');
(async () => {
  const f = new FontFace('Poppins', 'url(/node_modules/@fontsource/poppins/files/poppins-latin-800-normal.woff2)', { weight: '800' }); await f.load(); document.fonts.add(f);
  const tiles = items.map(([name, mk, kind]) => {
    const scene = new THREE.Scene(); const obj = mk(); scene.add(obj);
    scene.background = new THREE.Color(obj.userData.bg || '#e9eef2');
    scene.add(new THREE.HemisphereLight('#ffffff', '#b9a48e', 1.5));
    const sun = new THREE.DirectionalLight('#fff4e2', 2.0); sun.position.set(5, 9, 6); sun.castShadow = true; sun.shadow.mapSize.set(1024, 1024); Object.assign(sun.shadow.camera, { left: -8, right: 8, top: 8, bottom: -8 }); scene.add(sun);
    if (kind !== 'sky' && kind !== 'pit') { const gnd = new THREE.Mesh(new THREE.PlaneGeometry(60, 60), new THREE.ShadowMaterial({ opacity: 0.18 })); gnd.rotation.x = -Math.PI / 2; gnd.receiveShadow = true; scene.add(gnd); }
    const bb = new THREE.Box3().setFromObject(obj); const c = bb.getCenter(new THREE.Vector3()), s = bb.getSize(new THREE.Vector3());
    const cam = new THREE.PerspectiveCamera(30, TW / TH, 0.05, 500); const R = Math.max(s.x, s.y, s.z, s.length() * 0.62, 0.5);
    if (kind === 'face') { cam.position.set(0.42, 1.76, 1.45); cam.lookAt(0.12, 1.72, 0); return { name, scene, cam }; }
    const dir = kind === 'pit' ? new THREE.Vector3(0.2, 1.1, 1).normalize() : new THREE.Vector3(0.75, 0.45, 1).normalize();
    cam.position.copy(c).add(dir.multiplyScalar(R * (kind === 'char' ? 1.7 : kind === 'pit' ? 1.9 : kind === 'small' ? 4.2 : 2.5))); cam.lookAt(c);
    if (kind === 'spark') obj.children[0].lookAt(cam.position);
    return { name, scene, cam };
  });
  window.frame = () => {
    tiles.forEach((t, i) => { const cx = (i % COLS) * TW, cy = Math.floor(i / COLS) * (TH + LH); const y = H - cy - TH; renderer.setViewport(cx, y, TW, TH); renderer.setScissor(cx, y, TW, TH); renderer.render(t.scene, t.cam); });
    ctx.fillStyle = '#16161a'; ctx.fillRect(0, 0, W, H); ctx.drawImage(renderer.domElement, 0, 0);
    tiles.forEach((t, i) => { const cx = (i % COLS) * TW, cy = Math.floor(i / COLS) * (TH + LH) + TH; ctx.fillStyle = '#16161a'; ctx.fillRect(cx, cy, TW, LH); ctx.fillStyle = '#fff'; ctx.font = '800 24px Poppins'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(t.name, cx + TW / 2, cy + LH / 2); if (t.scene.children[0].userData.caption) { const x0 = (i % COLS) * TW + TW / 2, y0 = Math.floor(i / COLS) * (TH + LH) + TH * 0.5; ctx.save(); ctx.font = '800 38px Poppins'; ctx.lineJoin = 'round'; ctx.shadowColor = 'rgba(0,0,0,0.55)'; ctx.shadowBlur = 12; ctx.shadowOffsetY = 3; ctx.fillStyle = '#fff'; ctx.fillText('achou um diamante', x0, y0); ctx.restore(); } ctx.strokeStyle = '#16161a'; ctx.lineWidth = 4; ctx.strokeRect(i % COLS * TW, Math.floor(i / COLS) * (TH + LH), TW, TH); });
    return out.toDataURL('image/jpeg', 0.92);
  };
  window.READY = true;
})();

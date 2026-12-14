import { THREE, T, B, box, cyl, sph, grp, plane, ctex, lerp } from './core.js';
import * as A from './assets.js';
const P = new URLSearchParams(location.search);
const W = +(P.get('w') || 1080), H = +(P.get('h') || 1920);
const DUR = 2.5667;
const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
renderer.setPixelRatio(1); renderer.setSize(W, H); renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace; renderer.toneMapping = THREE.NoToneMapping;
const out = document.createElement('canvas'); out.width = W; out.height = H; document.body.appendChild(out); const ctx = out.getContext('2d');
const camera = new THREE.PerspectiveCamera(42, W / H, 0.05, 900);
const scene = new THREE.Scene(); scene.background = new THREE.Color(A.C.sky);
scene.add(new THREE.HemisphereLight('#ffffff', '#c9a27e', 1.55));
const sun = new THREE.DirectionalLight('#fff4e2', 2.1); sun.position.set(14, 26, 16); sun.target.position.set(0, 0, -4); sun.castShadow = true; sun.shadow.mapSize.set(4096, 4096);
Object.assign(sun.shadow.camera, { left: -26, right: 26, top: 26, bottom: -26, near: 1, far: 90 }); sun.shadow.bias = -0.0006; scene.add(sun, sun.target);
const at = (o, x, y, z, ry = 0, s = 1) => { o.position.set(x, y, z); o.rotation.y = ry; o.scale.setScalar(s); scene.add(o); return o; };

/* chão com furo da cava */
const PC = new THREE.Vector3(0, 0, 7.5), PR = 15;
const gnd = new THREE.Mesh(new THREE.RingGeometry(PR, 400, 160, 1), T(A.C.sand, { side: THREE.DoubleSide })); gnd.rotation.x = -Math.PI / 2; gnd.position.copy(PC); gnd.receiveShadow = true; scene.add(gnd);
const lip = new THREE.Mesh(new THREE.TorusGeometry(PR, 0.035, 4, 200), B('#1c1c22')); lip.rotation.x = Math.PI / 2; lip.position.copy(PC).y += 0.01; scene.add(lip);
const STEPS = 4, DH = 1.5, FLAT = 0.78; at(A.pit2(PR, STEPS, DH, FLAT), PC.x, 0, PC.z);
const fw = PR / (STEPS + 1.3);
/* caminhões nas bancadas */
const trucks = [[1, 3.75, 0.35], [2, 4.75, -0.3], [3, 5.55, 0.32], [1, 5.9, -0.3]].map(([i, a, v]) => { const t = A.dumpTruck2(); t.scale.setScalar(0.82); scene.add(t); return { t, r: PR - i * fw - fw * FLAT * 0.5, y: -i * DH, a, v: v / (PR - i * fw) }; });
function placeTrucks(tt) { for (const k of trucks) { const a = k.a + k.v * tt; k.t.position.set(PC.x + Math.cos(a) * k.r, k.y, PC.z + Math.sin(a) * k.r); k.t.rotation.y = -a + (k.v > 0 ? Math.PI : 0); } }

/* esteira com pedras */
const CZ = -9.2; at(A.conveyor2(16, false), 0, 0, CZ);
/* esteira: TUDO anda na mesma velocidade VB (pedras, cascalho e diamante) */
const VB = 1.0, BLEN = 16, MX = 0.75, MZ = CZ - 0.72, BTOP = 1.08;
const wrapX = (x) => ((x + 8) % BLEN + BLEN) % BLEN - 8;
const belt = []; { let s = 7; const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < 70; i++) { const rr = 0.09 + r() * 0.08; const k = A.rock(rr, A.C.rock, i + 3); scene.add(k); belt.push({ m: k, x0: -8 + i * (BLEN / 70) + r() * 0.15, z: CZ + (r() - 0.5) * 0.7, y: BTOP + rr * 0.75, big: true, rot: r() * 6 }); }
  for (let i = 0; i < 190; i++) { const rr = 0.035 + r() * 0.035; const k = A.rock(rr, i % 2 ? '#8f5a33' : '#b07a4a', i + 200); k.children.forEach(c => c.visible = false); scene.add(k); belt.push({ m: k, x0: -8 + r() * BLEN, z: CZ + (r() - 0.5) * 0.82, y: BTOP + rr * 0.6, big: false, rot: r() * 6 }); } }
const bx = (it, tt) => wrapX(it.x0 + VB * tt);
/* pedras que ele tira da esteira: escolhe a pedra grande mais perto da mão direita no instante da pega */
const GRABS = [0.3, 0.95].map(tg => { let best = null, bd = 9; for (const it of belt) { if (!it.big || it.z > CZ + 0.05 || it.z < CZ - 0.32) continue; const d = Math.abs(bx(it, tg) - (MX + 0.32)); if (d < bd) { bd = d; best = it; } } best.gone = tg; return { tg, it: best }; });
const held = A.rock(0.13, A.C.rock, 77); scene.add(held);
function placeBelt(tt) { for (const it of belt) { const x = bx(it, tt); it.m.position.set(x, it.y, it.z); it.m.rotation.set(it.rot, it.rot * 2, 0); it.m.visible = !(it.gone !== undefined && tt >= it.gone && tt < it.gone + 3) && Math.abs(x) < 7.9; } }
at(A.crate(0.55), -3.2, 0, CZ + 1.1, 0.3); at(A.crate(0.5), MX + 0.85, 0, MZ + 0.1, 0.2);
/* ladrão atrás da esteira */
const man = at(A.worker2(), MX, 0, MZ, 0);
const spk = A.sparkle2(1.0); scene.add(spk);
const bdia = A.diamond(0.11); scene.add(bdia);

/* pátio */
for (let i = -5; i <= 5; i++) at(A.meshFence2(4, 2.6), i * 4, 0, CZ - 3.4);
at(A.portal(3.4, 3.6), 3.5, 0, CZ - 3.3);
at(A.office2(9, 2.6, 3, 6), -1.5, 0, -19);
at(A.postSign('SAÍDA', 1.8, 0.5, { h: 2.7 }), 0.4, 0, -16.6);
at(A.guardhouse2(), -8, 0, -16.5, 0.2);
at(A.pickup2(), 6.5, 0, -16, -1.3);
at(A.genCart2(), -6.5, 0, CZ + 1.8, 0.6);
at(A.postSign('PERIGO: DETONAÇÃO', 1.7, 0.45, { bg: '#f6c21a', fg: '#1c1c22', border: '#1c1c22', h: 1.2 }), 5.6, 0, CZ + 1.9, -0.2);
at(A.lightTower2(6.5), -10, 0, -14); at(A.lightTower2(6.5), 9.5, 0, -14.5);
at(A.waterTank2(), 13, 0, -21, 0.4); at(A.shed2(6, 2.6, 2.4), -14, 0, -21);
at(A.wireFence(10, 1.3), -15, 0, -6.5, 0.3); at(A.wireFence(10, 1.3), 15, 0, -6.5, -0.3);
at(A.pile2(4, 3.2), -11, 0, -28); at(A.pile2(3.4, 2.6), 7, 0, -27); at(A.pile2(2.6, 2), 15, 0, -24);
at(A.hill2(70, 9), -30, 0, -85); at(A.hill2(60, 8), 34, 0, -78); at(A.hill2(90, 6), 4, 0, -120);

/* câmera: voo próprio — desce em diagonal pela esquerda da cava e pousa no rosto */
const KEYS = [
  [0.00, [-4.5, 7.5, 18], [1, -1.2, -8]],
  [0.95, [-1.4, 4.6, 4], [0.8, 1.0, -11]],
  [1.70, [0.5, 2.7, -4.6], [0.75, 1.35, -10.2]],
  [2.5667, [0.85, 2.05, -7.35], [0.75, 1.62, -10.15]],
];
const pc = new THREE.CatmullRomCurve3(KEYS.map(k => new THREE.Vector3(...k[1])), false, 'centripetal');
const tc = new THREE.CatmullRomCurve3(KEYS.map(k => new THREE.Vector3(...k[2])), false, 'centripetal');
const sm = (x) => x * x * (3 - 2 * x);
function camAt(t) { let i = 0; while (i < KEYS.length - 2 && t > KEYS[i + 1][0]) i++; const a = KEYS[i][0], b = KEYS[i + 1][0]; let u = Math.min(1, Math.max(0, (t - a) / (b - a)));
  const g = Math.pow(t / DUR, 0.82); /* velocidade contínua */ const v = (i + (i === 0 ? u : i === KEYS.length - 2 ? 1 - Math.pow(1 - u, 2) : u)) / (KEYS.length - 1);
  camera.position.copy(pc.getPoint(v)); camera.lookAt(tc.getPoint(v)); camera.fov = lerp(48, 36, sm(Math.min(1, t / DUR))); camera.updateProjectionMatrix(); }

/* legendas */
let CHUNKS = [];
function buildChunks(txt) {
  const words = txt.trim().split(';').map(s => { const [w, a, b] = s.split('|'); return { w, a: +a.replace(',', '.'), b: +b.replace(',', '.') }; }).filter(x => x.a < DUR);
  const out = []; let cur = null;
  for (const x of words) { const clean = x.w.replace(/[.,:!?]/g, ''); if (!cur) cur = { words: [], a: x.a, b: x.b };
    if (cur.words.length && ([...cur.words, clean].join(' ').length > 16 || cur.words.length >= 3)) { const carry = []; while (cur.words.length > 1 && ['de', 'do', 'um', 'a', 'o'].includes(cur.words[cur.words.length - 1])) carry.unshift(cur.words.pop()); out.push(cur); cur = { words: carry, a: x.a, b: x.b }; }
    cur.words.push(clean); cur.b = x.b; if (/[.,:!?]$/.test(x.w)) { out.push(cur); cur = null; } }
  if (cur) out.push(cur);
  let k = 0; for (const c of out) { c.a = words[k].a; k += c.words.length; c.b = words[k - 1].b; }
  for (let i = 0; i < out.length; i++) { out[i].text = out[i].words.join(' '); out[i].next = i + 1 < out.length ? out[i + 1].a : 99; }
  return out;
}
function drawCaption(t) { const c = CHUNKS.find(k => t >= k.a - 0.02 && t < k.next); if (!c) return; const age = t - c.a; const s = age < 0.1 ? 0.85 + 0.15 * age / 0.1 : 1; const fs = Math.round(W * 0.082);
  ctx.save(); ctx.translate(W / 2, H * 0.715); ctx.scale(s, s); ctx.font = `800 ${fs}px Poppins`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  const m = ctx.measureText(c.text).width; if (m > W * 0.9) ctx.scale(W * 0.9 / m, W * 0.9 / m);
  ctx.shadowColor = 'rgba(0,0,0,0.6)'; ctx.shadowBlur = fs * 0.22; ctx.shadowOffsetY = fs * 0.07; ctx.fillStyle = '#ffffff'; ctx.fillText(c.text, 0, 0); ctx.restore(); }

const ease = (x) => x < 0 ? 0 : x > 1 ? 1 : 1 - Math.pow(1 - x, 3);
const back = (x) => { x = Math.min(1, Math.max(0, x)); const c = 1.5; return 1 + (c + 1) * Math.pow(x - 1, 3) + c * Math.pow(x - 1, 2); };
const dpos = new THREE.Vector3();
window.frame = (t) => {
  placeTrucks(t); placeBelt(t); camAt(t);
  /* atuação: mexe nas pedras, acha, ergue até o rosto, sorri e olha */
  /* trabalho: mão direita tira pedras da esteira e joga no caixote; mão esquerda espalha o cascalho */
  const hd = man.userData.head, rt = man.userData.root;
  const loc = (x, y, z) => [x - MX, y, z - MZ];
  const REST = [0.3, 1.38, 0.48], BIN = [0.68, 1.12, 0.2];
  const DG = 1.7, dX = (tt) => MX + 0.2 - VB * (DG - tt); /* diamante anda com a esteira e chega na mão em DG */
  const diaP = (tt) => [dX(tt), BTOP + 0.09, CZ - 0.14];
  let R = REST.slice(), hold = null;
  for (const g of GRABS) { const rp = (tt) => [bx(g.it, tt), g.it.y, g.it.z];
    if (t >= g.tg - 0.28 && t < g.tg) { const k = ease((t - (g.tg - 0.28)) / 0.28); const p = loc(...rp(t)); R = [lerp(REST[0], p[0], k), lerp(REST[1], p[1] + 0.1, k), lerp(REST[2], p[2] - 0.08, k)]; }
    else if (t >= g.tg && t < g.tg + 0.34) { const k = ease((t - g.tg) / 0.34); const p = loc(...rp(g.tg)); R = [lerp(p[0], BIN[0], k), lerp(p[1] + 0.1, BIN[1], k) + Math.sin(k * Math.PI) * 0.12, lerp(p[2] - 0.08, BIN[2], k)]; hold = g; }
    else if (t >= g.tg + 0.34 && t < g.tg + 0.55) { const k = ease((t - g.tg - 0.34) / 0.21); R = [lerp(BIN[0], REST[0], k), lerp(BIN[1], REST[1], k), lerp(BIN[2], REST[2], k)]; } }
  if (t >= DG - 0.3 && t < DG) { const k = ease((t - (DG - 0.3)) / 0.3); const p = loc(...diaP(t)); R = [lerp(REST[0], p[0], k), lerp(REST[1], p[1] + 0.06, k), lerp(REST[2], p[2] - 0.08, k)]; }
  const lift = back((t - DG - 0.05) / 0.5);
  if (t >= DG) { const p = loc(...diaP(DG)); const g0 = [p[0], p[1] + 0.06, p[2] - 0.08]; R = [lerp(g0[0], 0.29, lift), lerp(g0[1], 1.53, lift), lerp(g0[2], 0.33, lift)]; }
  const sw = Math.sin(t * 6.5), up = Math.max(0, Math.cos(t * 6.5));
  const Lw = [-0.22 + 0.16 * sw, 1.35 + 0.06 * up, 0.62];
  const lk = ease((t - 1.6) / 0.4); const L = [lerp(Lw[0], -0.3, lk), lerp(Lw[1], 1.0, lk), lerp(Lw[2], 0.36, lk)];
  man.userData.arms(R, L, [lerp(-0.6, 0, lift), lerp(0, -0.35, lift), lerp(0, 0.12, lift)]);
  man.userData.dia.visible = t >= DG;
  const work = 1 - ease((t - 1.75) / 0.35);
  rt.rotation.x = 0.05 * work; rt.rotation.y = (R[0] - 0.3) * 0.5 * work; rt.position.y = 0;
  hd.rotation.x = lerp(-0.05, 0.32, work); hd.rotation.y = lerp(0.35 * ease((t - 2.05) / 0.35), (R[0] - 0.1) * 0.6, work) + Math.sin(t * 3) * 0.02; hd.rotation.z = lerp(0, -0.08, ease((t - 2.1) / 0.35));
  man.updateMatrixWorld(true);
  held.visible = !!hold; if (hold) { man.userData.H.getWorldPosition(held.position); held.position.y += 0.02; held.position.z += 0.05; }
  man.updateMatrixWorld(true);
  man.userData.dia.getWorldPosition(dpos);
  const DGx = 1.7; const dxx = MX + 0.2 - VB * (DGx - t); bdia.visible = t < DGx; bdia.position.set(dxx, BTOP + 0.09, CZ - 0.14); bdia.rotation.set(0.25, 0.4, 0.15);
  const s1 = t > 0.35 && t < 1.7 ? Math.min(1, (t - 0.35) / 0.15) * (0.8 + 0.2 * Math.sin(t * 22)) : 0, s2 = Math.max(0, 1 - Math.abs(t - 2.3) / 0.3);
  const sv = Math.max(s1, s2); spk.visible = sv > 0.01; if (s2 > s1) spk.position.copy(dpos).add(new THREE.Vector3(0.09, 0.08, 0.12)); else spk.position.set(dxx + 0.04, BTOP + 0.2, CZ - 0.05);
  spk.scale.setScalar(sv * (s2 > s1 ? 0.7 : 0.85)); spk.quaternion.copy(camera.quaternion); spk.rotateZ(t * 1.5);
  renderer.render(scene, camera); ctx.drawImage(renderer.domElement, 0, 0); drawCaption(t);
  return out.toDataURL('image/jpeg', 0.92);
};
(async () => { const f = new FontFace('Poppins', 'url(./node_modules/@fontsource/poppins/files/poppins-latin-800-normal.woff2)', { weight: '800' }); await f.load(); document.fonts.add(f);
  CHUNKS = buildChunks(await (await fetch('./audio/take1_words.txt')).text()); window.READY = true; })();

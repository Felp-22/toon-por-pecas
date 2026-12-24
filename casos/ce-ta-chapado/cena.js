/* Cê tá chapado: 22 planos sobre a narração. window.frame(t) desenha o instante t. */
import { THREE, clamp, lerp, ease, easeOut, back, seg, K } from '../../nucleo/core.js';
import { Reflector } from 'three/addons/objects/Reflector.js';
import * as Q from './pecas.js';
const U = new URLSearchParams(location.search), W = +(U.get('w') || 1080), H = +(U.get('h') || 1920), k = W / 1080;
const T = await (await fetch('narracao/tempos.json')).json(); const L = Object.fromEntries(T.linhas.map(l => [l.id, l]));
await Promise.all([document.fonts.load('900 80px Poppins'), document.fonts.load('800 40px Poppins')]);
const R = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true }); R.setPixelRatio(1); R.setSize(W, H); R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFSoftShadowMap; R.outputColorSpace = THREE.SRGBColorSpace; R.toneMapping = THREE.NoToneMapping; R.setClearColor(0, 0);
const out = document.createElement('canvas'); out.width = W; out.height = H; document.body.appendChild(out); const X = out.getContext('2d');
const mini = document.createElement('canvas'); mini.width = W >> 2; mini.height = H >> 2; const XM = mini.getContext('2d');
const cam = new THREE.PerspectiveCamera(34, W / H, .05, 60); cam.setViewOffset(W, H, 35 * k, 0, W, H);

const S = new THREE.Scene();
const ceu = new THREE.HemisphereLight('#a9b8ff', '#5a3f63', 1.35); S.add(ceu);
const sol = new THREE.DirectionalLight('#ffe2c0', 2.3); sol.position.set(2.6, 5, 5.2); sol.castShadow = true; sol.shadow.mapSize.set(2048, 2048); Object.assign(sol.shadow.camera, { left: -3.4, right: 3.4, top: 3.6, bottom: -3, near: .5, far: 13 }); sol.shadow.bias = -.0006; sol.shadow.normalBias = .02; sol.shadow.radius = 4; S.add(sol, sol.target); sol.target.position.set(0, 1.3, 0);
const contra = new THREE.DirectionalLight('#5b8cff', 1.1); contra.position.set(-3, 3.2, -2.6); S.add(contra, contra.target); contra.target.position.set(0, 1.8, 0);
const qA = Q.quarto(Q.AZUL), qR = Q.quarto(Q.ROXO), coz = Q.cozinha(); const fundos = { azul: qA, roxo: qR, coz }; S.add(qA, qR, coz);
const leo = Q.personagem(Q.LEO), cadu = Q.personagem(Q.CADU); S.add(leo, cadu);
const gel = Q.geladeira(), vao = Q.vaoCama(), com = Q.fundoComoda(); S.add(gel, vao, com); vao.traverse(m => m.castShadow = false);
const mol = Q.molduraEspelho(); mol.position.set(0, 1.72, 4.9); mol.rotation.y = Math.PI; qA.add(mol);
const esp = new Reflector(new THREE.PlaneGeometry(mol.w, mol.h), { textureWidth: Math.round(1200 * k), textureHeight: Math.round(2080 * k), color: 0xb8bcc4, multisample: 4 }); esp.position.set(0, 1.72, 4.84); esp.rotation.y = Math.PI; qA.add(esp);
const refl = new THREE.Mesh(new THREE.PlaneGeometry(.2, 2.2), new THREE.MeshBasicMaterial({ color: '#dfe9ff', transparent: true, opacity: .1 })); refl.position.set(.45, 2.35, 4.82); refl.rotation.set(0, Math.PI, .75); refl.scale.y = .5; qA.add(refl);
const luzGel = new THREE.PointLight('#e8f3ff', 0, 5, 1.2); luzGel.position.set(0, 2.7, .8); S.add(luzGel);

/* ---- vida: balanço lento, piscada, fala ---- */
const sn = (t, f, a = 1, p = 0) => Math.sin(t * f * 6.283 + p) * a;
const env = t => { const f = t * 30, i = Math.floor(f), e = T.env; const v = j => e[clamp(j, 0, e.length - 1)] || 0; return clamp((lerp(v(i), v(i + 1), f - i) - .012) * 8.5); };
const pisca = (t, p) => { const c = (t + p + .9) % 2.7; return c < .22 ? Math.sin(c / .22 * Math.PI) : 0; };
const N = (a, b, t) => clamp((t - a) / (b - a));
function base(t, o = {}) { const v = o.vida ?? 1; const pb = o.semPisca ? 0 : pisca(t, o.fase || 0);
  return { ...o, cai: (o.cai || 0) + sn(t, .27, .035 * v), torce: (o.torce || 0) + sn(t, .19, .05 * v, 1), sobe: sn(t, .5, .008 * v), cab: [(o.cab?.[0] || 0) + sn(t, .31, .035 * v, 2), (o.cab?.[1] || 0) + sn(t, .23, .06 * v), (o.cab?.[2] || 0) + sn(t, .27, .055 * v, .6)], palp: lerp(o.palp ?? -.02, .95, pb), olhar: o.olhar || [sn(t, .4, .14), sn(t, .31, .06)] };
}
const fala = (t, l, forte = 1) => { const on = t > l.ini - .03 && t < l.fim + .03; const e = on ? env(t) : 0; return { boca: e * forte, dy: e * .02 * forte }; };
const tpal = (l, n) => { let c = 0; for (const g of l.telas) for (const w of g) { if (c++ === n) return w[1]; } return l.ini; };
/* câmera: aproximação + respiro de mão */
function olhe(p, a, fov, t, tr = 1, rolo = 0, afasta = 1.26, sobe = .27) { p = p.map((v, i) => a[i] + (v - a[i]) * afasta); p[1] += sobe; a = [a[0], a[1] + sobe, a[2]]; cam.fov = fov; cam.position.set(p[0] + sn(t, .21, .022 * tr), p[1] + sn(t, .29, .018 * tr, 1), p[2]); cam.lookAt(a[0] + sn(t, .17, .012 * tr), a[1], a[2]); cam.rotateZ(rolo + sn(t, .16, .014 * tr)); cam.updateProjectionMatrix(); }
const mix3 = (a, b, u) => a.map((v, i) => lerp(v, b[i], u));

const busca = (t, f = .62, a = 1) => ({ p: [-.16 + sn(t, f, .26 * a), .62 + sn(t, f * 1.7, .06 * a, 1), .56], r: [.05 + sn(t, f, .06), sn(t, f, .18 * a), .08 - sn(t, f, .16 * a)] });
const olhaCel = c => [clamp(c.p[0] * .9, -.45, .45), -.18];
const ASSUST = { palp: -.85, palpB: .75, olho: 1.09, sob: [.03, -.2], pupila: .82 };
const BRAVO = { sob: [-.02, .3], palp: -.12 };
const P2t = L.N2.ini + 1.35, P4 = tpal(L.N3, 3), FOTO = tpal(L.N8, 4) - .08;
const corte = (a, b) => (L[a].fim + L[b].ini) / 2;
/* planos: [início, cenário, função(t, u, dt)] */
const PL = [
  [0, 'azul', (t, u) => { const c = busca(t + .35, .5, .55); c.p[1] += lerp(.17, 0, ease(u)); c.p[0] -= .06; leo.pose(base(t, { z: .5, cel: c, olhar: olhaCel(c), cab: [.02, c.p[0] * .8 + .1, -.03], ...BRAVO })); const e = ease(u); olhe(mix3([0, 1.98, 3.75], [0, 1.72, 6.3], e), mix3([0, 2.0, .5], [0, 1.45, .5], e), 34, t, 1, .02); }],
  [corte('N1', 'N2'), 'azul', (t, u, d) => { const c = busca(t, .7, .6); leo.pose(base(t, { x: .22, z: 1.05, ry: lerp(.1, -.35, ease(u)), cel: c, olhar: [sn(t, .8, .4), 0], cab: [0, sn(t, .55, .3), 0], y: Math.abs(sn(t, 1.6, .035)), ...BRAVO })); olhe([-1.35 + u * .12, 2.35, -2.05], [.05, 1.62, 3.4], 47, t, .6, 0, 1, 0); return { espelho: true }; }],
  [P2t, 'azul', (t, u, d) => { const c = busca(t, .85, 1.1); const an = sn(t, .55, .32); leo.pose(base(t, { x: an, z: .5, ry: Math.cos(t * .55 * 6.283) * .4, cel: c, olhar: olhaCel(c), cab: [.12, sn(t, .85, .35), 0], y: Math.abs(sn(t, 1.7, .04)), lean: .06, mao: { p: [.6, .1 + sn(t, 1.7, .08), .15 + sn(t, .85, .14)], f: .5 }, ...BRAVO })); olhe([0, 1.75, 6.9 - u * .35], [0, 1.42, .5], 34, t, 1.2, -.015); }],
  [corte('N2', 'N3'), 'azul', (t, u, d) => { const w = sn(t, .8, .12); leo.pose(base(t, { x: 0, y: .3, rx: Math.PI / 2, cel: { p: [-.24 + w, 1.0, .02 + sn(t, 1.1, .02)], r: [-Math.PI / 2, 0, .22 + w] }, mao: { p: [.56, .96, .2], r: [.2, 0, -.3], f: .15 }, cab: [-Math.PI / 2 + .1, .1 + w, .1], olhar: [.3 * Math.sin(t * 5), -.05], vida: .5, ...BRAVO, z: -3.35 + easeOut(clamp(d / .3)) * .22 })); vao.position.set(0, 0, .62); olhe([0, .82, 3.0 - u * .12], [0, .72, 0], 38, t, .5, 0, 1, 0); return { frente: [vao], cama: false, luz: .8 }; }],
  [P4 - .1, 'azul', (t, u, d) => { const e = easeOut(clamp(d / .35)); const c = { p: [-.42, .62 + sn(t, .9, .05), .52], r: [.05, -.2, .12] }; leo.pose(base(t, { x: lerp(.95, .3, e), z: .5, cai: .12, cel: c, olhar: [-.35 + sn(t, .7, .15), -.05], cab: [.03, -.22, .16], ...BRAVO })); com.position.set(-1.0, 0, 1.75); com.rotation.y = .1; olhe([0, 1.9, 4.75 - u * .15], [0, 1.82, .5], 34, t); return { frente: [com], luz: 1.5 }; }],
  [corte('N3', 'N4'), 'coz', (t, u, d) => { const c = busca(t, .6, .7); c.p[0] += .1; leo.pose(base(t, { z: -.95, lean: .1, cel: c, olhar: [sn(t, .75, .45), -.12], cab: [.08, sn(t, .6, .22), .05], ...BRAVO })); gel.position.set(0, 0, 0); olhe([0, 1.9, 3.2 - u * .3], [0, 1.88, 0], 41, t, .6, 0, 1.12, .12); return { frente: [gel], gel: true }; }],
  [corte('N4', 'N5'), 'azul', (t, u, d) => { const f = seg(t, tpal(L.N5, 7) - .2, tpal(L.N5, 7) + .5), g = seg(t, tpal(L.N5, 11), tpal(L.N5, 11) + .45); const c0 = busca(t, .5), p1 = [-.14, .84, .66]; const m = f * (1 - g * .4); const c = { p: mix3(c0.p, p1, m), r: mix3(c0.r, [.0, .05, .05], m) }; leo.pose(base(t, { z: .5, cel: c, olhar: g > .5 ? [.38, .12] : olhaCel(c), cab: [.02, lerp(c.p[0] * .8, .2, g), .06], brilho: 1 + m * 1.1, luz: 1 + m * .4, ...BRAVO })); const e = ease(u); olhe(mix3([0, 1.85, 5.3], [0, 1.98, 3.95], e), mix3([0, 1.72, .5], [0, 1.95, .5], e), 34, t, 1, .015); }],
  [corte('N5', 'N6'), 'azul', (t, u, d) => { const o = seg(t, tpal(L.N6, 7) - .05, tpal(L.N6, 7) + .45); const tq = d < 1.15 ? Math.max(0, Math.sin(d * 13)) : 0; leo.pose(base(t, { z: .5, cel: { p: [-.14, .5, .5], r: [.12, .12, .08] }, ouvido: o, mao: { p: mix3([.17, .4 + tq * .03, .43 + tq * .07], [.56, .02, .06], o), r: o < .5 ? [-.2, -.9, 1.15] : null, f: lerp(.55, .45, o), polo: -.9 }, olhar: o < .5 ? [-.18, -.38] : [.1, .05], cab: [lerp(.2, 0, o), lerp(-.12, 0, o), .04], vida: .7, sob: [0, .12] })); olhe([0, 1.85, 5.2 - u * .35], [0, 1.7, .5], 34, t); }],
  [corte('N6', 'N7'), 'roxo', (t, u, d) => { const z = seg(t, tpal(L.N7, 7) - .1, tpal(L.N7, 7) + .3); cadu.pose(base(t, { z: .5, ouvido: 1, vida: 1.7, olhar: [sn(t, .33, .3), sn(t, .21, .15)], cab: [.02, sn(t, .2, .16), .05], palp: .06, vesgo: z * .16, sob: [.01, -.05], torta: .12 })); olhe([0, 1.9, lerp(5.1, 4.35, z) - u * .2], [0, lerp(1.72, 1.92, z), .5], 34, t, 1.2, 0, 1.55, .25); }],
  [corte('N7', 'P1'), 'azul', (t, u) => { const f = fala(t, L.P1); leo.pose(base(t, { z: .5, ouvido: 1, ...f, estica: f.dy, cab: [-.03 - f.boca * .07, .05, .03], olhar: [sn(t, .5, .16), .02], sob: [.015, -.12 + f.boca * .1], mao: { p: [.5, .84 + sn(t, 1.1, .06), .46], r: [-.3, -.2, -.25], f: .15 } })); olhe([0, 1.98, 4.35 - u * .3], [0, 1.95, .5], 34, t, 1.2, 0, 1.55, .25); }],
  [corte('P1', 'A1'), 'roxo', (t, u) => { const f = fala(t, L.A1); cadu.pose(base(t, { z: .5, ouvido: 1, ...f, estica: f.dy, cab: [.0, -.06, .1], olhar: [.05, .03], sob: [.04, .1], palp: .02 })); olhe([0, 2.02, 4.3 - u * .2], [0, 2.02, .5], 34, t, 1, 0, 1.55, .25); }],
  [corte('A1', 'P2'), 'azul', (t, u) => { const f = fala(t, L.P2, 1.15); leo.pose(base(t, { z: .5, ouvido: 1, ...f, estica: f.dy, cab: [.03 - f.boca * .06, .02, -.05 + sn(t, 1.2, .05)], olhar: [.03, .02], sob: [-.03, .42], palp: .0, mao: { p: [.48, .84 + sn(t, 2.1, .07), .48], r: [-.5, -.4, -.1], f: .3 } })); olhe([0, 1.98, 4.25 - u * .5], [0, 1.96, .5], 34, t, 1.4, 0, 1.55, .25); }],
  [corte('P2', 'A2'), 'roxo', (t, u) => { const l = t < L.A3.ini - .05 ? L.A2 : L.A3, f = fala(t, l), i = seg(t, tpal(L.A2, 1), tpal(L.A2, 1) + .3); cadu.pose(base(t, { z: .5, ouvido: 1, ...f, estica: f.dy, cab: [-.02, .08, .04], olhar: [lerp(.3, .02, i), lerp(.28, .02, i)], sob: [.05, .06], mao: { p: mix3([.56, .02, .06], [.5, .66, .42], i), r: [-.15, -.3, -.12], f: .85 - .15 * i }, palp: 0 })); const z = seg(t, L.A3.ini - .06, L.A3.ini + .1); olhe([0, 1.94, lerp(4.75 - u * .3, 3.95, z)], [0, lerp(1.86, 2.0, z), .5], 34, t, 1, 0, 1.55, .25); }],
  [corte('A3', 'N8'), 'azul', (t, u, d) => { const e = easeOut(clamp(d / .35)); leo.pose(base(t, { z: .5, cel: { p: mix3([-.3, .75, .4], [-.17, .72, .6], e), r: [0, .1, .04] }, olhar: [-.12, -.02], cab: [.03, -.05, -.08], vida: .5, palp: -.05 })); olhe([0, 1.9, 4.9 - u * .25], [0, 1.75, .5], 34, t); }],
  [FOTO, 'azul', (t, u, d) => { reflexo(FOTO, 0); fotoCam(0, t); return { espelho: true, foto: 1 }; }],
  [corte('N8', 'N9'), 'roxo', (t, u, d) => { const c = { p: [-.13, .46 + sn(t, .3, .015), .5], r: [.1, .1, .05] }; const e = L.N9.fim; const s = seg(t, e + .12, e + .3); cadu.pose(base(t, { z: .5, cel: c, vida: 1 - s * .7, olhar: s > .3 ? [-.08, -.2] : [-.2 + sn(t, .55, .1), -.34 + sn(t, .8, .06)], cab: [.17 - s * .1, -.12, .05 + sn(t, .2, .05)], palp: lerp(.12, -.7, s), sob: [s * .06, lerp(.2, -.2, s)], torta: .1 })); olhe([0, 1.95, 4.75 - u * .4], [0, 1.83, .5], 34, t, .5, 0, 1.26, .42); }],
  [L.A4.ini - .07, 'roxo', (t, u, d) => { const f = fala(t, L.A4, 1.2), e = back(d / .3); cadu.pose(base(t, { z: .5, ouvido: 1, ...ASSUST, ...f, estica: f.dy * 1.4 + (1 - clamp(d / .2)) * .05, cab: [-.08 - f.boca * .08, .03, sn(t, .9, .06)], olhar: [0, .03], sob: [.03, -.14], mao: { p: [.5, lerp(.2, .9, e), .42], r: [-.1, -.25, -.12], f: 0 }, semPisca: 1 })); olhe([0, 2.03, 4.0 - u * .45], [0, 2.02, .5], 34, t, 1.4, 0, 1.55, .25); }],
  [corte('A4', 'P3'), 'azul', (t, u, d) => { const f = fala(t, L.P3, 1.3); leo.pose(base(t, { z: .5, ouvido: 1, ...ASSUST, ...f, largura: .95, estica: f.dy + (1 - clamp(d / .15)) * .05, cab: [-.06, 0, .06], olhar: [0, .02], mao: { p: [.5, .9, .42], r: [-.2, -.2, -.3], f: .05 }, semPisca: 1 })); olhe([0, 2.05, 4.1 - u * .25], [0, 2.04, .5], 34, t, 1.2, 0, 1.55, .25); }],
  [corte('P3', 'A5'), 'roxo', (t, u) => { const f = fala(t, L.A5, 1.1); cadu.pose(base(t, { z: .5, ouvido: 1, ...f, estica: f.dy, cab: [.03, .04, .05], olhar: [.0, .02], palp: -.35, sob: [.02, .22], mao: { p: [.46, .84 + sn(t, 2.2, .05), .52], r: [.35, -.2, -.1], f: .75 } })); olhe([0, 2.0, 4.15 - u * .3], [0, 1.98, .5], 34, t, 1.2, 0, 1.55, .25); }],
  [corte('A5', 'N10'), 'azul', (t, u, d) => { reflexo(FOTO, 0); fotoCam(seg(t, L.N10.ini + .1, L.N10.fim + .05) * .45, t); return { espelho: true, foto: 2 }; }],
  [corte('N10', 'N11'), 'azul', (t, u, d) => { reflexo(FOTO, 0); const a = tpal(L.N11, 4); fotoCam(.45 + .2 * u + .35 * seg(t, a - .1, a + .45), t); return { espelho: true, foto: 2, alvo: seg(t, a + .2, a + .5) }; }],
  [corte('N11', 'N12'), 'azul', (t, u, d) => { leo.pose(base(d < .3 ? t : L.N12.ini, { z: .5, cel: { p: [-.32, .82, .5], r: [.1, .1, .1] }, ...ASSUST, vida: .15, palp: lerp(-.1, -.95, seg(d, .05, .3)), olhar: [0, .02], cab: [-.02, 0, 0], boca: seg(d, .1, .35) * .16, largura: .75, semPisca: 1 })); olhe([0, 2.05, 4.35 - ease(u) * .6], [0, 2.06, .5], 34, 0, 0); }],
  [L.P4.ini - .1, 'azul', (t, u, d) => { const f = fala(t, L.P4, .95), m = seg(t, tpal(L.P4, 1) - .1, tpal(L.P4, 1) + .4); const g = K([[0, 0], [.5, -.42], [1.1, -.42], [1.5, .42], [2.1, .42], [2.5, 0]])(d); leo.pose(base(t, { z: .5, cel: { p: [-.3, .68, .54], r: [.08, .12, .08] }, ...ASSUST, ...f, largura: .85, estica: f.dy, cab: [-.02, g * .45, .02], olhar: [g, .02], cai: -g * .06, mao: { p: mix3([.56, .02, .06], [.47, .86 + sn(t, 5, .012), .46], m), r: m > .3 ? [-.15, -.15, -.15] : null, f: lerp(.4, 0, m) }, semPisca: 1 })); olhe([0, 1.98, 4.3 - u * .4], [0, 1.93, .5], 34, t, 1.3); }],
  [corte('P4', 'A6'), 'roxo', (t, u, d) => { const f = fala(t, L.A6, 1.3), z = seg(t, tpal(L.A6, 4) - .1, tpal(L.A6, 4) + .5); cadu.pose(base(t, { z: .5, ouvido: 1, ...ASSUST, ...f, estica: f.dy * 1.5, cab: [-.05 - f.boca * .08, 0, .03 + sn(t, 1.4, .05)], olhar: [0, .02], sob: [.03, -.1 - z * .12], mao: { p: [.47, .9 + sn(t, 6, .015), .46], r: [-.1, -.2, -.1], f: 0 }, semPisca: 1 })); olhe([0, 2.03, lerp(4.2, 3.65, z) - u * .1], [0, lerp(2.0, 2.06, z), .5], 34, t, 1.6, 0, 1.55, .25); }],
];
/* a foto: o celular é a câmera; o que se vê é o espelho com ele segurando o aparelho aceso */
function reflexo(t) { leo.pose(base(t, { x: .02, z: 1.35, vida: 0, semPisca: 1, cel: { p: [-.34, .74, .55], r: [0, -.02, .05] }, olhar: [-.1, .0], cab: [.03, -.05, -.1], palp: -.06, sob: [0, .1], brilho: 1.15 })); }
function fotoCam(z, t) { const e = z; cam.position.set(-.05, 1.72, 2.15); const fov = 2 * Math.atan(Math.tan(33 * Math.PI / 180) / lerp(1, 3, e)) * 180 / Math.PI; cam.fov = fov; const a = mix3([0, 1.76, 4.84], [-.03, 1.94, 4.84], ease(clamp(e * 1.4))); a[0] -= lerp(.05, .03, e); cam.lookAt(...a); cam.updateProjectionMatrix(); }

/* ---- texto ---- */
const LAR = '#ff9d1c';
function caixa(x, y, w, h, r) { X.beginPath(); X.roundRect(x, y, w, h, r); }
function selo(txt, cor, d) { const s = d < .22 ? back(d / .22) : 1; X.save(); X.translate(505 * k, 282 * k); X.scale(s * k, s * k); X.font = '800 40px Poppins'; X.textAlign = 'center'; X.textBaseline = 'middle'; const w = X.measureText(txt).width + 64; X.fillStyle = 'rgba(10,14,34,.92)'; caixa(-w / 2, -40, w, 80, 20); X.fill(); X.fillStyle = cor; X.fillText(txt, 0, 4); X.restore(); }
const telas = T.linhas.flatMap(l => l.telas.map((g, i) => ({ g, l, ini: g[0][1], fim: i + 1 < l.telas.length ? l.telas[i + 1][0][1] : l.fim + .05 }))); telas.forEach((s, i) => { if (telas[i + 1]) s.fim = Math.min(s.fim, telas[i + 1].ini); });
function legenda(t) {
  const s = telas.find(s => t >= s.ini - .02 && t < s.fim - .02); if (!s) return; const d = t - s.ini + .02; X.save(); let fs = 88; X.font = `900 ${fs}px Poppins`; const txt = s.g.map(g => g[0]).join(' '); const lar = X.measureText(txt).width; if (lar > 756) fs = Math.floor(fs * 756 / lar);
  X.font = `900 ${fs}px Poppins`; const p = lerp(.86, 1, back(clamp(d / .14))); X.translate(478.5 * k, 1430 * k); X.rotate(-.022); X.scale(p * k, p * k); X.textBaseline = 'middle'; X.lineJoin = 'round'; const esp = X.measureText(' ').width, tot = X.measureText(txt).width; let x = -tot / 2; let at = 0; s.g.forEach((g, i) => { if (t >= g[1] - .02) at = i; });
  const pos = s.g.map(g => { const r = x; x += X.measureText(g[0]).width + esp; return r; }); X.strokeStyle = '#0b0b18'; X.lineWidth = fs * .3; s.g.forEach((g, i) => { X.strokeText(g[0], pos[i], 6); X.strokeText(g[0], pos[i], 0); }); s.g.forEach((g, i) => { X.fillStyle = i === at ? LAR : '#fff'; X.fillText(g[0], pos[i], 0); }); X.restore();
}
function cantos(t, z) { X.save(); X.scale(k, k); X.strokeStyle = 'rgba(255,255,255,.85)'; X.lineWidth = 7; X.lineCap = 'round'; const a = 90, b = 380, c = 990, d = 1290, m = 70; for (const [x, y, sx, sy] of [[a, b, 1, 1], [c - 70, b, -1, 1], [a, d, 1, -1], [c - 70, d, -1, -1]]) { X.beginPath(); X.moveTo(x + sx * m, y); X.lineTo(x, y); X.lineTo(x, y + sy * m); X.stroke(); } X.restore(); }

const todas = { frente: [gel, vao, com] };
let ultimo = null;
window.frame = (t) => {
  let i = PL.length - 1; while (i > 0 && t < PL[i][0]) i--; const [a, cen, fn] = PL[i], b = PL[i + 1]?.[0] ?? T.dur, d = t - a, u = clamp(d / (b - a));
  for (const n in fundos) fundos[n].visible = n === cen; todas.frente.forEach(o => o.visible = false); leo.visible = cen !== 'roxo'; cadu.visible = cen === 'roxo'; qA.cama.visible = true; luzGel.intensity = 0; esp.visible = refl.visible = mol.visible = false; for (const q of [qA, qR]) q.frenteP.visible = q.paredeF.visible = q.rodF.visible = q.ledF.visible = q.varalF.visible = false;
  sol.color.set(cen === 'roxo' ? '#ffd9cf' : '#ffe2c0'); sol.position.set(2.6, 5, 5.2);
  const o = fn(t, u, d) || {}; if (o.gel) { luzGel.intensity = 5; } if (o.cama === false) qA.cama.visible = false; (o.frente || []).forEach(f => f.visible = true); if (o.espelho) esp.visible = refl.visible = mol.visible = qA.frenteP.visible = qA.paredeF.visible = qA.rodF.visible = qA.ledF.visible = qA.varalF.visible = true;
  if (o.espelho) cam.clearViewOffset(); else cam.setViewOffset(W, H, 35 * k, 0, W, H); /* o reflexo precisa da lente centrada */ X.globalCompositeOperation = 'source-over'; X.filter = 'none'; X.fillStyle = '#0b0f22'; X.fillRect(0, 0, W, H); S.updateMatrixWorld(true);
  const bg = fundos[cen], pers = cen === 'roxo' ? cadu : leo;
  if (o.espelho) { R.render(S, cam); X.drawImage(R.domElement, 0, 0); }
  else { // fundo desfocado, depois personagem e frente nítidos
    const fr = [pers, ...(o.frente || [])]; const ms = []; fr.forEach(g => g.traverse(m => { if (m.isMesh && m.visible) { ms.push([m, m.material]); m.material = nada; } if (m.isSprite) { ms.push([m, m.material]); m.material = nadaS; } }));
    R.render(S, cam); X.filter = `blur(${2.6 * k}px)`; X.drawImage(R.domElement, -8 * k, -8 * k, W + 16 * k, H + 16 * k); X.filter = 'none'; ms.forEach(([m, x]) => m.material = x);
    const ab = qA.abajur; bg.visible = false; R.render(S, cam); X.drawImage(R.domElement, 0, 0); bg.visible = true;
  }
  // brilho suave e vinheta
  XM.globalCompositeOperation = 'copy'; XM.filter = `blur(${5 * k}px) brightness(.9) contrast(1.5)`; XM.drawImage(out, 0, 0, mini.width, mini.height); X.globalCompositeOperation = 'lighter'; X.globalAlpha = .13; X.drawImage(mini, 0, 0, W, H); X.globalAlpha = 1; X.globalCompositeOperation = 'source-over';
  const g = X.createRadialGradient(W / 2, H * .45, W * .45, W / 2, H * .48, H * .68); g.addColorStop(0, 'rgba(8,8,30,0)'); g.addColorStop(1, 'rgba(8,8,30,.62)'); X.fillStyle = g; X.fillRect(0, 0, W, H);
  // interface
  if (o.foto === 1) { const c = clamp(1 - (d - .03) / .32); if (c > 0) { X.fillStyle = `rgba(255,255,255,${c})`; X.fillRect(0, 0, W, H); } if (d > .45) selo('ENVIADO ✓', '#5dffc4', d - .45); }
  if (o.foto === 2) { cantos(t); const z = 1.732 * 0 + (Math.tan(33 * Math.PI / 180) / Math.tan(cam.fov * Math.PI / 360)); selo(z.toFixed(1).replace('.', ',') + 'x', '#ffb53a', 1); }
  if (i === 1 || i === 2) selo('20 MINUTOS DEPOIS', '#ffb53a', t - PL[1][0]); if (i === 5) selo('4°C', '#ffb53a', d); if (i === 7) selo('CHAMANDO • CADU', '#5dffc4', d); if (i === 8) selo('CADU • NA LINHA', '#5dffc4', d);
  if (i === 15) { const s = Math.min(30, 1 + Math.floor(29.99 * clamp(d / (L.N9.fim - a)))); selo('00:' + String(s).padStart(2, '0'), '#ffb53a', d); }
  legenda(t); window.PLANO = i; return out.toDataURL('image/jpeg', .93);
};
const nada = new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false }), nadaS = new THREE.SpriteMaterial({ colorWrite: false, depthWrite: false });
window.MEDE = () => { const p = cen => { const g = cen === 'roxo' ? cadu : leo; const f = (o, v) => { const q = o.localToWorld(new THREE.Vector3(...v)).project(cam); return [Math.round((q.x + 1) * 540), Math.round((1 - q.y) * 960)]; }; return { luz: f(g.cel, [-.004, .19, .04]), mao: f(g.mao, [0, .15, 0]), rosto: f(g.cab, [0, .45, .4]), cabelo: f(g.cab, [0, 1.15, .1]) }; }; return p(PL[window.PLANO][1]); };
window.PLANOS = PL.map(p => p[0]); window.READY = true;

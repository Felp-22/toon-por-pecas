/* t04–t08 (7,4–15,03 s): pátio do prédio, corredor, cozinha comunitária e os retratos.
   Mundo: o pátio dá no arco de entrada do prédio; o corredor do apartamento termina na porta da cozinha;
   o retrato A está na cozinha, o retrato B no corredor (os dois aparecem antes do close). */
import { THREE, box, cyl, sph, cone, torus, grp, plane, ctex, T, B, clamp, ease, easeOut, lerp, setSeed, rnd } from '../../../nucleo/core.js';
import { PALETA as P } from '../estilo.js';
import { boneco, FIGURINO, brilho, feixe, texParedeSuja, texTijolo, texParalelepipedo, texOctogono, texXadrez, texTabua, quadroRetrato, passo } from '../pecas.js';

const mapa = (draw, rep, w = 512, h = 512) => T('#ffffff', { map: ctex(w, h, draw, { rep }) });
/* parede bege manchada em cima e barra verde embaixo (1,1 m) */
const texParedeApto = (x, W, H) => { texParedeSuja(P.paredeBege, P.paredeMancha, 40)(x, W, H); const hb = H * 0.42; x.fillStyle = P.barraVerde; x.fillRect(0, H - hb, W, hb);
  for (let i = 0; i < 40; i++) { x.fillStyle = `rgba(200,190,150,${rnd() * 0.25})`; x.beginPath(); x.ellipse(rnd() * W, H - rnd() * hb, 4 + rnd() * 14, 3 + rnd() * 9, 0, 0, 7); x.fill(); }
  x.fillStyle = '#1a2a20'; x.fillRect(0, H - hb - 6, W, 8); };

/* ---------- t04: pátio noturno (7,4–10,03) ---------- */
export const t04 = {
  ini: 7.4, fim: 10.03, fundo: P.ceuNoite,
  montar({ W, H }) {
    setSeed(21);
    const scene = new THREE.Scene(); scene.background = new THREE.Color(P.ceuNoite); scene.fog = new THREE.Fog('#0f1626', 14, 40);
    scene.add(new THREE.HemisphereLight('#5a6c9a', '#1a1410', 0.9));
    const lua = new THREE.DirectionalLight('#9fb4e0', 0.5); lua.position.set(-6, 10, 4); scene.add(lua);
    const tij = mapa(texTijolo(), [3, 3]);
    /* prédio em L: parede do fundo com arco e parede da direita */
    const fundo = grp(scene, [0, 0, -8]);
    box(9, 9, 0.6, tij, { parent: fundo, pos: [-3.5, 4.5, 0], r: 0 }); box(9, 9, 0.6, tij, { parent: fundo, pos: [8.5, 4.5, 0], r: 0 });
    box(3, 6, 0.6, tij, { parent: fundo, pos: [2.5, 6, 0], r: 0 });
    const arco = torus(1.5, 0.25, '#5a4030', { parent: fundo, pos: [2.5, 3.0, 0.32], arc: Math.PI, seg: 24 });
    box(3, 3, 0.2, '#07080c', { parent: fundo, pos: [2.5, 1.5, -0.25], r: 0, out: false });
    const meia = new THREE.Mesh(new THREE.CircleGeometry(1.5, 24, 0, Math.PI), B('#07080c')); meia.position.set(2.5, 3.0, 0.05); fundo.add(meia);
    const lateral = grp(scene, [8.5, 0, -2], [0, -Math.PI / 2, 0]); box(14, 9, 0.6, tij, { parent: lateral, pos: [0, 4.5, 0], r: 0 });
    /* janelas: algumas acesas */
    const janela = (par, x, y, acesa) => { box(0.95, 1.25, 0.12, '#2a1f18', { parent: par, pos: [x, y, 0.33], r: 0.02 });
      const v = box(0.8, 1.1, 0.05, acesa ? T(P.janelaAcesa, { emissive: new THREE.Color('#8a5a20') }) : P.janelaApagada, { parent: par, pos: [x, y, 0.38], r: 0, out: false });
      box(0.05, 1.1, 0.06, '#2a1f18', { parent: par, pos: [x, y, 0.42], r: 0, out: false }); box(0.8, 0.05, 0.06, '#2a1f18', { parent: par, pos: [x, y + 0.1, 0.42], r: 0, out: false }); };
    for (const x of [-6.5, -4.5, -2.5, -0.5, 6, 8, 10]) for (const y of [3.0, 5.4, 7.6]) janela(fundo, x, y, rnd() < 0.3);
    for (const x of [-4, -1.5, 1, 3.5]) for (const y of [3.0, 5.4, 7.6]) janela(lateral, x, y, rnd() < 0.25);
    /* chão de paralelepípedo */
    plane(40, 40, mapa(texParalelepipedo(), [14, 14]), { parent: scene, pos: [0, 0, 0], rot: [-Math.PI / 2, 0, 0] });
    /* poste com lanterna e luz */
    const pg = grp(scene, [0.4, 0, -4]); cyl(0.06, 0.09, 3.6, P.poste, { parent: pg, pos: [0, 1.8, 0], seg: 12 }); cyl(0.16, 0.2, 0.2, P.poste, { parent: pg, pos: [0, 0.1, 0] });
    box(0.3, 0.45, 0.3, T(P.lanterna, { emissive: new THREE.Color('#d09040') }), { parent: pg, pos: [0, 3.8, 0], r: 0.04 }); cone(0.26, 0.2, P.poste, { parent: pg, pos: [0, 4.12, 0], seg: 4 });
    const luz = new THREE.PointLight('#ffc98a', 18, 12, 1.6); luz.position.set(0.4, 3.7, -3.6); scene.add(luz);
    const hal = brilho(2.2, '#ffcf8a', 0.8); hal.position.set(0.4, 3.8, -3.8); scene.add(hal);
    /* estrelas no céu */
    for (let i = 0; i < 60; i++) { const s = brilho(0.12 + rnd() * 0.12, '#cfe0ff', 0.7); s.position.set(-12 + rnd() * 26, 10 + rnd() * 8, -12); scene.add(s); }
    const cam = new THREE.PerspectiveCamera(46, W / H, 0.05, 200);
    return { scene, cam,
      camera(c, t) { const v = ease(t / 2.63); c.position.set(lerp(-0.6, -0.2, v), lerp(0.7, 2.4, v), lerp(4.5, 3.6, v)); c.lookAt(lerp(1.2, 1.5, v), lerp(2.6, 3.4, v), -8); } };
  },
};

/* ---------- corredor do apartamento (t05 e t08) ---------- */
let CORR = null;
function corredor(renderer) {
  if (CORR) return CORR; setSeed(31);
  const scene = new THREE.Scene(); scene.background = new THREE.Color('#0a0806'); scene.fog = new THREE.Fog('#120d08', 6, 16);
  scene.add(new THREE.HemisphereLight('#ffe2b0', '#2a1a10', 0.55));
  const L = 9, Wd = 1.7, Hh = 2.8;
  const par = mapa(texParedeApto, [3, 1], 1024, 512);
  for (const s of [-1, 1]) plane(L, Hh, par, { parent: scene, pos: [s * Wd / 2, Hh / 2, -L / 2 + 1], rot: [0, -s * Math.PI / 2, 0] });
  plane(Wd, Hh, par, { parent: scene, pos: [0, Hh / 2, -L + 1] });
  plane(L, Wd, mapa(texTabua(), [1, 4]), { parent: scene, pos: [0, 0, -L / 2 + 1], rot: [-Math.PI / 2, 0, Math.PI / 2] });
  plane(0.8, L - 0.4, T(P.passadeira), { parent: scene, pos: [0, 0.005, -L / 2 + 1], rot: [-Math.PI / 2, 0, 0] });
  plane(Wd, L, mapa(texParedeSuja('#8d8068', '#5a4e3c', 30), [1, 3]), { parent: scene, pos: [0, Hh, -L / 2 + 1], rot: [Math.PI / 2, 0, 0] });
  /* lâmpada pendurada */
  const lampada = (z) => { cyl(0.006, 0.006, 0.7, '#111', { parent: scene, pos: [0, Hh - 0.35, z], out: false }); const b = sph(0.06, B(P.lampada), { parent: scene, pos: [0, Hh - 0.74, z], out: false });
    const h = brilho(0.9, '#ffd890', 0.85); h.position.set(0, Hh - 0.74, z); scene.add(h); const l = new THREE.PointLight('#ffcf8a', 6, 7, 1.5); l.position.set(0, Hh - 0.8, z); scene.add(l); };
  lampada(-1.6); lampada(-5.4);
  /* portas: a verde (vizinho) à esquerda; a da cozinha no fundo, entreaberta com luz */
  const porta = (x, z, cor, lado) => { const g = grp(scene, [x, 0, z], [0, lado * Math.PI / 2, 0]); box(0.95, 2.1, 0.08, cor, { parent: g, pos: [0, 1.05, 0], r: 0.02 }); box(1.1, 2.2, 0.05, '#3a2616', { parent: g, pos: [0, 1.1, -0.03], r: 0.01 });
    sph(0.04, '#c9a24a', { parent: g, pos: [0.36, 1.0, 0.07] }); return g; };
  porta(-Wd / 2 + 0.05, -2.4, P.portaVerde, 1); porta(Wd / 2 - 0.05, -3.6, P.portaMadeira, -1); porta(-Wd / 2 + 0.05, -5.2, P.portaMadeira, 1);
  const pc = grp(scene, [0, 0, -L + 1.05]); box(1.1, 2.2, 0.05, '#3a2616', { parent: pc, pos: [0, 1.1, 0], r: 0.01 });
  const vao = plane(0.95, 2.1, B('#ffcf8a'), { parent: pc, pos: [0, 1.05, 0.03] }); vao.receiveShadow = false;
  const folha = grp(pc, [-0.47, 0, 0.06], [0, -0.7, 0]); box(0.95, 2.1, 0.06, P.portaMadeira, { parent: folha, pos: [0.475, 1.05, 0], r: 0.02 });
  /* cabide com casaco e banquinho */
  box(0.5, 0.05, 0.08, '#3a2616', { parent: scene, pos: [Wd / 2 - 0.05, 1.75, -1.2], rot: [0, Math.PI / 2, 0], r: 0.01 });
  const casaco = box(0.35, 0.7, 0.12, '#3d3a34', { parent: scene, pos: [Wd / 2 - 0.12, 1.38, -1.2], rot: [0, Math.PI / 2, 0], r: 0.05 });
  /* retrato B na parede direita */
  const rB = quadroRetrato(renderer, 0.5, 0.62); rB.position.set(Wd / 2 - 0.02, 1.75, -2.6); rB.rotation.y = -Math.PI / 2; scene.add(rB);
  /* você */
  const voce = boneco(FIGURINO.voce); scene.add(voce.g); voce.g.rotation.y = Math.PI;
  CORR = { scene, voce, rB, L }; return CORR;
}
export const t05 = {
  ini: 10.03, fim: 11.3, fundo: '#0a0806',
  montar({ W, H, renderer }) {
    const C = corredor(renderer); const cam = new THREE.PerspectiveCamera(50, W / H, 0.05, 100);
    return { scene: C.scene, cam,
      camera(c, t) {
        const z = lerp(-0.6, -2.6, t / 1.27); C.voce.g.position.set(0, 0, z); C.voce.g.rotation.y = Math.PI; C.voce.pose(passo(t * 1.6));
        c.position.set(0.1, 1.55, z + 2.4); c.lookAt(0, 1.1, z - 4);
      } };
  },
};
export const t08 = {
  ini: 13.9, fim: 15.03, fundo: '#0a0806',
  montar({ W, H, renderer }) {
    const C = corredor(renderer); const cam = new THREE.PerspectiveCamera(40, W / H, 0.05, 100);
    return { scene: C.scene, cam,
      camera(c, t) { C.voce.g.position.set(0, 0, -7.6); const v = ease(t / 1.13); c.position.set(lerp(-0.78, -0.62, v), 1.74, lerp(-2.35, -2.5, v)); c.lookAt(0.85, 1.72, -2.6); } };
  },
};

/* ---------- cozinha comunitária (t06 e t07) ---------- */
let COZ = null;
function cozinha(renderer) {
  if (COZ) return COZ; setSeed(41);
  const scene = new THREE.Scene(); scene.background = new THREE.Color('#0a0806');
  scene.add(new THREE.HemisphereLight('#ffe2b0', '#3a2414', 0.55));
  const Wd = 5, D = 5, Hh = 3.0;
  const par = mapa(texParedeApto, [2, 1], 1024, 512);
  plane(Wd, Hh, par, { parent: scene, pos: [0, Hh / 2, -D / 2] });
  plane(D, Hh, par, { parent: scene, pos: [-Wd / 2, Hh / 2, 0], rot: [0, Math.PI / 2, 0] });
  plane(D, Hh, par, { parent: scene, pos: [Wd / 2, Hh / 2, 0], rot: [0, -Math.PI / 2, 0] });
  plane(Wd, Hh, par, { parent: scene, pos: [0, Hh / 2, D / 2], rot: [0, Math.PI, 0] });
  plane(Wd, D, mapa(texOctogono(), [3, 3]), { parent: scene, pos: [0, 0, 0], rot: [-Math.PI / 2, 0, 0] });
  plane(Wd, D, mapa(texParedeSuja('#9a8b70', '#5a4e3c', 30), [1, 1]), { parent: scene, pos: [0, Hh, 0], rot: [Math.PI / 2, 0, 0] });
  /* janela no fundo com noite lá fora */
  const jg = grp(scene, [-0.9, 1.75, -D / 2 + 0.02]); box(1.3, 1.4, 0.08, '#e8e0cc', { parent: jg, r: 0.02 }); box(1.15, 1.25, 0.05, T('#1a2644', { emissive: new THREE.Color('#0a1226') }), { parent: jg, pos: [0, 0, 0.04], r: 0, out: false });
  box(0.05, 1.25, 0.08, '#e8e0cc', { parent: jg, pos: [0, 0, 0.06], r: 0 }); box(1.15, 0.05, 0.08, '#e8e0cc', { parent: jg, pos: [0, 0.15, 0.06], r: 0 }); box(1.4, 0.07, 0.25, '#e8e0cc', { parent: jg, pos: [0, -0.72, 0.1], r: 0.02 });
  for (const s of [-1, 1]) box(0.3, 1.5, 0.04, '#c9a27a', { parent: jg, pos: [s * 0.72, 0.05, 0.1], r: 0.02 });
  /* fogão de ferro com panela e a idosa */
  const fg = grp(scene, [1.6, 0, -D / 2 + 0.5]); box(1.1, 0.85, 0.7, P.fogao, { parent: fg, pos: [0, 0.425, 0], r: 0.04 }); box(1.15, 0.05, 0.75, '#3a3a40', { parent: fg, pos: [0, 0.87, 0], r: 0.01 });
  box(0.5, 0.3, 0.02, '#1a1a1e', { parent: fg, pos: [0, 0.4, 0.36], r: 0.01 }); cyl(0.08, 0.08, 1.6, '#2a2a2e', { parent: fg, pos: [0.4, 1.7, -0.2] });
  const panela = grp(fg, [-0.2, 0.9, 0.05]); cyl(0.2, 0.18, 0.24, P.panela, { parent: panela, pos: [0, 0.12, 0] }); const colher = cyl(0.012, 0.012, 0.45, '#8a6a4a', { parent: panela, pos: [0, 0.3, 0], rot: [0, 0, 0.3] });
  const vapor = []; for (let i = 0; i < 5; i++) { const s = brilho(0.35, '#ffffff', 0.12); scene.add(s); vapor.push(s); }
  const idosa = boneco(FIGURINO.idosa); idosa.g.position.set(1.35, 0, -D / 2 + 1.35); idosa.g.rotation.y = Math.PI * 0.85; scene.add(idosa.g);
  /* mesa com toalha xadrez, pão, xícaras e banquinhos; o vizinho sentado */
  const mg = grp(scene, [-0.6, 0, 0.1]);
  for (const [x, z] of [[-0.55, -0.4], [0.55, -0.4], [-0.55, 0.4], [0.55, 0.4]]) box(0.07, 0.75, 0.07, '#3a2616', { parent: mg, pos: [x, 0.375, z], r: 0.01 });
  box(1.3, 0.05, 1.0, T('#ffffff', { map: ctex(512, 512, texXadrez()) }), { parent: mg, pos: [0, 0.77, 0], r: 0.01 });
  for (const [x, z, w, d] of [[0, 0.52, 1.32, 0.02], [0, -0.52, 1.32, 0.02], [0.67, 0, 0.02, 1.04], [-0.67, 0, 0.02, 1.04]]) box(w, 0.22, d, T('#ffffff', { map: ctex(256, 64, texXadrez()) }), { parent: mg, pos: [x, 0.67, z], r: 0, out: false });
  const pao = sph(0.12, '#b0773a', { parent: mg, pos: [0.15, 0.85, 0.05] }); pao.scale.set(1.6, 0.7, 1);
  for (const [x, z] of [[-0.3, 0.25], [0.35, -0.25], [-0.35, -0.2]]) { cyl(0.05, 0.04, 0.09, '#e8e4da', { parent: mg, pos: [x, 0.84, z] }); }
  box(0.5, 0.03, 0.3, '#8a6040', { parent: mg, pos: [0.05, 0.81, 0.05], r: 0.01 });
  const banco = (x, z) => { const b = grp(scene, [x, 0, z]); cyl(0.2, 0.2, 0.05, '#5a3a25', { parent: b, pos: [0, 0.48, 0] }); for (let i = 0; i < 3; i++) { const a = i * 2.1; cyl(0.02, 0.03, 0.48, '#3a2616', { parent: b, pos: [Math.cos(a) * 0.14, 0.24, Math.sin(a) * 0.14], rot: [Math.sin(a) * 0.1, 0, -Math.cos(a) * 0.1] }); } return b; };
  banco(-0.6, -0.65); banco(-0.6, 0.95); banco(0.35, 0.1);
  const vizinho = boneco(FIGURINO.vizinho); vizinho.g.position.set(-0.6, 0, -0.68); scene.add(vizinho.g);
  vizinho.pose({ pE: [-1.45, 0], pD: [-1.45, 0], jE: -1.45, jD: -1.45, y: -0.12, bE: [-0.9, 0, 0.1], bD: [-0.9, 0, -0.1], cE: 0.6, cD: 0.6 });
  /* a vizinha de pé com uma bacia */
  const vizinha = boneco(FIGURINO.vizinha); vizinha.g.position.set(-1.25, 0, -1.55); vizinha.g.rotation.y = 0.35; scene.add(vizinha.g);
  vizinha.pose({ bE: [-0.9, 0, -0.15], bD: [-0.9, 0, 0.15], cE: 0.9, cD: 0.9 });
  const bacia = grp(vizinha.tr, [0, 0.25, 0.38]); cyl(0.26, 0.18, 0.14, '#b8bcc0', { parent: bacia, open: false });
  /* varal com roupas no teto */
  const vg = grp(scene, [0, Hh - 0.45, -0.4]); cyl(0.006, 0.006, 4.8, '#ddd', { parent: vg, rot: [0, 0, Math.PI / 2], out: false });
  [-1.9, -1.2, -0.5, 0.4, 1.1, 1.8].forEach((x, i) => { const r = box(0.34, 0.4 + (i % 2) * 0.14, 0.02, P.roupa[i % 4], { parent: vg, pos: [x, -0.3 - (i % 2) * 0.1, 0], rot: [0, 0, (rnd() - 0.5) * 0.08], r: 0.01 }); });
  const vg2 = grp(scene, [0, Hh - 0.35, -1.9]); cyl(0.006, 0.006, 4.8, '#ddd', { parent: vg2, rot: [0, 0, Math.PI / 2], out: false });
  [-1.5, -0.6, 0.6, 1.5].forEach((x, i) => box(0.55, 0.7, 0.02, ['#3a3a40', '#6a5a4a', '#2c3a4a', '#4a3a30'][i], { parent: vg2, pos: [x, -0.4, 0], r: 0.01 }));
  /* lâmpada com cúpula sobre a mesa */
  cyl(0.006, 0.006, 0.4, '#111', { parent: scene, pos: [-0.6, Hh - 0.2, 0.1], out: false });
  cone(0.3, 0.2, '#e8e0c8', { parent: scene, pos: [-0.6, Hh - 0.5, 0.1], seg: 24 });
  const h = brilho(1.0, '#ffe0a0', 0.9); h.position.set(-0.6, Hh - 0.63, 0.1); scene.add(h);
  const luz = new THREE.PointLight('#ffd49a', 9, 9, 1.4); luz.position.set(-0.6, Hh - 0.65, 0.1); scene.add(luz);
  const fx = feixe(0.28, 1.4, 1.9, '#ffd49a', 0.09); fx.position.set(-0.6, Hh - 1.55, 0.1); scene.add(fx);
  /* retrato A na parede direita, porta de entrada na parede da frente (lado da câmera) */
  const rA = quadroRetrato(renderer, 0.55, 0.68); rA.position.set(Wd / 2 - 0.02, 1.9, -0.9); rA.rotation.y = -Math.PI / 2; scene.add(rA);
  const pg = grp(scene, [Wd / 2 - 0.02, 0, 1.3], [0, -Math.PI / 2, 0]); box(1.1, 2.2, 0.05, '#3a2616', { parent: pg, pos: [0, 1.1, 0], r: 0.01 }); plane(0.95, 2.1, B('#1a120c'), { parent: pg, pos: [0, 1.05, 0.03] });
  const voce = boneco(FIGURINO.voce); scene.add(voce.g);
  COZ = { scene, vizinho, vizinha, idosa, voce, rA, panela, colher, vapor, Wd, D }; return COZ;
}
export const t06 = {
  ini: 11.3, fim: 12.8, fundo: '#0a0806',
  montar({ W, H, renderer }) {
    const C = cozinha(renderer); const cam = new THREE.PerspectiveCamera(64, W / H, 0.05, 100);
    return { scene: C.scene, cam,
      camera(c, t) {
        /* você entra pela porta da direita e anda até a mesa */
        const u = clamp(t / 1.5); C.voce.g.position.set(lerp(2.2, 0.9, u), 0, lerp(1.3, 0.55, u)); C.voce.g.rotation.y = -Math.PI / 2 - 0.5; C.voce.pose(passo(t * 1.6, 0.35));
        C.vizinho.olhar(0.8, 0); C.vizinho.hd.rotation.y = 0.5; C.vizinha.olhar(0.6, 0);
        C.colher.rotation.y = t * 5; C.idosa.pose({ bD: [-0.8, Math.sin(t * 5) * 0.2, 0.1], cD: 0.9, bE: [0, 0, 0.12] });
        C.vapor.forEach((s, i) => { const f = (t * 0.4 + i / 5) % 1; s.position.set(1.4 + Math.sin(f * 6 + i) * 0.08, 1.2 + f * 0.9, -C.D / 2 + 0.55); s.material.opacity = 0.12 * (1 - f); });
        const v = ease(t / 1.5); c.position.set(lerp(0.3, 0.15, v), lerp(2.3, 2.2, v), 2.35); c.lookAt(0.1, 0.8, -1.3);
      } };
  },
};
export const t07 = {
  ini: 12.8, fim: 13.9, fundo: '#0a0806',
  montar({ W, H, renderer }) {
    const C = cozinha(renderer); const cam = new THREE.PerspectiveCamera(40, W / H, 0.05, 100);
    return { scene: C.scene, cam,
      camera(c, t) { const v = ease(t / 1.1); c.position.set(lerp(1.0, 1.25, v), 1.85, lerp(-0.85, -0.9, v)); c.lookAt(2.5, 1.9, -0.9); } };
  },
};

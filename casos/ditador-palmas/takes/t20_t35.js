/* t20–t35 (32,83–61,03 s): a prisão do diretor, a foto recortada, o jantar, a risada e a noite no quarto.
   Mundo: o pátio da fábrica (carro preto), a mesa do escritório (foto do salão), a mesma cozinha, o seu quarto
   (cama, criado-mudo com relógio, janela para a rua, porta para o corredor, mala), a escada do prédio,
   o mesmo corredor com a porta verde do vizinho e o quarto do vizinho na manhã seguinte. */
import { THREE, box, cyl, sph, cone, torus, grp, plane, ctex, T, B, clamp, ease, lerp, setSeed, rnd } from '../../../nucleo/core.js';
import { PALETA as P } from '../estilo.js';
import { boneco, FIGURINO, brilho, feixe, texParedeSuja, texTijolo, texParalelepipedo, texTabua, quadroRetrato, passo } from '../pecas.js';
import { cozinha, corredor } from './t04_t08.js';
import { salao, estadoSalao, cozinhaMesa } from './t09_t19.js';
import { ELENCO, SENTADO, DE_PE, mix } from './comum.js';

const mapa = (draw, rep, w = 512, h = 512) => T('#ffffff', { map: ctex(w, h, draw, { rep }) });
const texParedeApto = (x, W, H) => { texParedeSuja(P.paredeBege, P.paredeMancha, 40)(x, W, H); const hb = H * 0.42; x.fillStyle = P.barraVerde; x.fillRect(0, H - hb, W, hb); x.fillStyle = '#1a2a20'; x.fillRect(0, H - hb - 6, W, 8); };
const rumo = (b, dx, dz) => { b.g.rotation.y = Math.atan2(dx, dz); };

/* ---------- carro preto ---------- */
function carro(parent) {
  const g = grp(parent, [0, 0, 0]); const preto = '#121316';
  box(3.7, 0.62, 1.62, preto, { parent: g, pos: [0, 0.62, 0], r: 0.16 });
  box(2.1, 0.62, 1.48, preto, { parent: g, pos: [-0.25, 1.2, 0], r: 0.18 });
  for (const s of [-1, 1]) { box(1.75, 0.42, 0.02, T('#2a3550', { emissive: new THREE.Color('#0a0f1c') }), { parent: g, pos: [-0.25, 1.24, s * 0.75], r: 0, out: false });
    box(0.04, 0.44, 0.03, preto, { parent: g, pos: [-0.25, 1.24, s * 0.755], r: 0, out: false }); }
  box(0.02, 0.45, 1.3, T('#2a3550'), { parent: g, pos: [0.84, 1.22, 0], r: 0, out: false });
  for (const [x, z] of [[1.15, 0.78], [-1.2, 0.78], [1.15, -0.78], [-1.2, -0.78]]) { cyl(0.34, 0.34, 0.24, '#0a0a0a', { parent: g, pos: [x, 0.34, z], rot: [Math.PI / 2, 0, 0] }); cyl(0.16, 0.16, 0.25, '#6a6a6a', { parent: g, pos: [x, 0.34, z], rot: [Math.PI / 2, 0, 0], out: false }); }
  for (const s of [-1, 1]) { box(0.06, 0.06, 1.66, '#8a8a8a', { parent: g, pos: [s * 1.86, 0.42, 0], r: 0.02 }); }
  const farois = []; for (const z of [-0.55, 0.55]) { sph(0.15, B('#fff3c8'), { parent: g, pos: [1.84, 0.74, z], out: false }); const h = brilho(1.3, '#fff0c0', 0.95); h.position.set(1.95, 0.74, z); g.add(h); farois.push(h); }
  const fx = feixe(0.2, 2.2, 8, '#fff2cc', 0.06); fx.rotation.z = -Math.PI / 2; fx.position.set(5.9, 0.6, 0); g.add(fx);
  const sp = new THREE.SpotLight('#fff0c8', 40, 18, 0.5, 0.6, 1.2); sp.position.set(1.9, 0.8, 0); sp.target.position.set(8, 0, 0); g.add(sp, sp.target);
  for (const z of [-0.6, 0.6]) sph(0.07, B('#ff2a1a'), { parent: g, pos: [-1.86, 0.74, z], out: false });
  /* porta traseira (lado da câmera) aberta */
  const porta = grp(g, [-0.8, 0.3, 0.81]); box(0.95, 1.2, 0.05, preto, { parent: porta, pos: [0.47, 0.55, 0], r: 0.03 });
  const fumaca = []; for (let i = 0; i < 6; i++) { const s = brilho(0.5, '#9aa0aa', 0.18); g.add(s); fumaca.push(s); }
  return { g, porta, fumaca };
}

/* ---------- t20: pátio da fábrica à noite, os agentes levam o diretor ---------- */
export const t20 = {
  ini: 32.83, fim: 35.4, fundo: P.ceuNoite,
  montar({ W, H }) {
    setSeed(201);
    const scene = new THREE.Scene(); scene.background = new THREE.Color(P.ceuNoite); scene.fog = new THREE.Fog('#121a2c', 12, 32);
    scene.add(new THREE.HemisphereLight('#5a6a95', '#140f0c', 0.85)); const lua = new THREE.DirectionalLight('#a9bce6', 0.5); lua.position.set(-4, 10, 6); scene.add(lua);
    plane(40, 40, mapa(texParalelepipedo(), [16, 16]), { parent: scene, rot: [-Math.PI / 2, 0, 0] });
    /* muro da fábrica com porta acesa e janelas */
    const muro = grp(scene, [0, 0, -3.2]); box(16, 7, 0.6, mapa(texTijolo(), [6, 3]), { parent: muro, pos: [0, 3.5, -0.3], r: 0 });
    for (let i = 0; i < 7; i++) for (const y of [2.6, 4.9]) { const ac = rnd() < 0.4; box(1.0, 1.4, 0.05, ac ? T(P.janelaAcesa, { emissive: new THREE.Color('#a06a28') }) : P.janelaApagada, { parent: muro, pos: [-6 + i * 2, y, 0.02], r: 0, out: false }); }
    box(1.4, 2.3, 0.05, B('#ffcf8a'), { parent: muro, pos: [-2.4, 1.15, 0.03], r: 0, out: false }); const hp = brilho(3.2, '#ffc070', 0.5); hp.position.set(-2.4, 1.3, 0.4); muro.add(hp);
    const lp = new THREE.PointLight('#ffc98a', 10, 8, 1.4); lp.position.set(-2.4, 2.0, -2.2); scene.add(lp);
    for (let i = 0; i < 60; i++) { const s = brilho(0.12 + rnd() * 0.1, '#cfe0ff', 0.7); s.position.set(-8 + rnd() * 16, 9 + rnd() * 8, -12 + rnd() * 6); scene.add(s); }
    const C = carro(scene); C.g.position.set(2.3, 0, -0.2);
    const dir = boneco({ ...ELENCO.diretor, nome: 'diretorPreso' }); const a1 = boneco(ELENCO.agente), a2 = boneco({ ...ELENCO.agente, nome: 'agente2' }); scene.add(dir.g, a1.g, a2.g);
    const cam = new THREE.PerspectiveCamera(50, W / H, 0.05, 200);
    return { scene, cam,
      camera(c, t) {
        /* o trio sai da porta da fábrica e vai até a porta aberta do carro; no fim o diretor entra */
        const A = [-2.4, -2.2], Bp = [1.55, 0.95]; const u = clamp(t / 2.05); const x = lerp(A[0], Bp[0], u), z = lerp(A[1], Bp[1], u);
        const dx = Bp[0] - A[0], dz = Bp[1] - A[1], L = Math.hypot(dx, dz), px = -dz / L * 0.48, pz = dx / L * 0.48;
        dir.g.position.set(x, 0, z); a1.g.position.set(x + px, 0, z + pz); a2.g.position.set(x - px, 0, z - pz);
        for (const b of [dir, a1, a2]) rumo(b, dx, dz);
        const pp = u < 1 ? passo(t * 1.7, 0.4) : DE_PE;
        dir.pose({ ...pp, bE: [0.35, 0, 0.18], bD: [0.35, 0, -0.18], cE: 0.4, cD: 0.4, cabeca: [0.35, 0, 0] }); dir.olhar(0, -0.6);
        a1.pose({ ...pp, bD: [-0.6, 0, -0.5], cD: 0.5 }); a2.pose({ ...pp, bE: [-0.6, 0, 0.5], cE: 0.5 });
        if (t > 2.05) { const e = ease((t - 2.05) / 0.45); rumo(dir, 0, -1); dir.g.position.set(lerp(1.55, 1.75, e), lerp(0, 0.15, e), lerp(0.95, 0.35, e)); dir.pose({ ...DE_PE, tronco: [0.5 * e, 0, 0], cabeca: [0.3, 0, 0], bE: [0.3, 0, 0.15], bD: [0.3, 0, -0.15] }); }
        C.porta.rotation.y = 1.25;
        C.fumaca.forEach((s, i) => { const f = (t * 0.7 + i / 6) % 1; s.position.set(-2.0 - f * 0.8, 0.35 + f * 0.5, -0.5 + Math.sin(i) * 0.1); s.material.opacity = 0.2 * (1 - f); s.scale.setScalar(0.3 + f * 0.8); });
        const v = ease(t / 2.57); c.position.set(lerp(-0.4, -0.1, v), lerp(1.9, 1.75, v), lerp(5.6, 5.1, v)); c.lookAt(lerp(-1.1, 0.7, v), 1.05, -0.4);
      } };
  },
};

/* ---------- t21: mesa do escritório, a foto do salão e a tesoura ---------- */
const SEPIA = (map) => new THREE.ShaderMaterial({ uniforms: { map: { value: map } }, transparent: true,
  vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }',
  fragmentShader: 'uniform sampler2D map; varying vec2 vUv; void main(){ vec3 c = texture2D(map, vUv).rgb; float l = dot(c, vec3(.3,.59,.11)); vec3 s = vec3(l)*vec3(1.12,.92,.68)+vec3(.05,.035,.0); float v = 1.-.55*length(vUv-.5); gl_FragColor = vec4(s*v,1.); \n#include <colorspace_fragment>\n }' });
export const t21 = {
  ini: 35.4, fim: 38.23, fundo: '#0c0806',
  montar({ W, H, renderer }) {
    /* foto: o salão (mesa do palco) renderizado uma vez, em sépia */
    const S = salao(renderer); estadoSalao(S, 22.0);
    const fc = new THREE.PerspectiveCamera(30, 4 / 3, 0.1, 60); fc.position.set(0, 2.15, -3.0); fc.lookAt(0, 2.05, -7.4); fc.updateMatrixWorld();
    const rt = new THREE.WebGLRenderTarget(1024, 768, { samples: 4 }); renderer.setRenderTarget(rt); renderer.render(S.scene, fc); renderer.setRenderTarget(null);
    S.diretor.hd.updateMatrixWorld(true); const cab = new THREE.Vector3(0, S.diretor.R * 0.95, 0).applyMatrix4(S.diretor.hd.matrixWorld).project(fc);
    const fu = (cab.x + 1) / 2, fv = (cab.y + 1) / 2;
    const scene = new THREE.Scene(); scene.background = new THREE.Color('#0c0806');
    scene.add(new THREE.HemisphereLight('#ffe2b0', '#2a1a10', 0.45));
    const sp = new THREE.SpotLight('#ffe0a8', 6, 4, 0.7, 0.6, 1.2); sp.position.set(-0.3, 1.2, -0.1); sp.target.position.set(0, 0, 0); scene.add(sp, sp.target);
    plane(3, 3, mapa(texTabua(), [2, 2]), { parent: scene, rot: [-Math.PI / 2, 0, 0] });
    /* papéis, carimbo e outras fotos já recortadas */
    setSeed(211); for (let i = 0; i < 5; i++) plane(0.21, 0.29, T('#e6dfcc'), { parent: scene, pos: [-0.32 + rnd() * 0.64, 0.002 + i * 0.001, -0.42 + rnd() * 0.2], rot: [-Math.PI / 2, 0, (rnd() - 0.5) * 0.6] });
    for (let i = 0; i < 3; i++) plane(0.2, 0.15, T('#8a7454'), { parent: scene, pos: [0.22 + i * 0.03, 0.004 + i * 0.001, 0.33 - i * 0.04], rot: [-Math.PI / 2, 0, 0.3 - i * 0.2] });
    const carimbo = grp(scene, [0.27, 0, -0.18]); cyl(0.04, 0.045, 0.03, '#7a1216', { parent: carimbo, pos: [0, 0.015, 0] }); cyl(0.018, 0.018, 0.08, '#3a2616', { parent: carimbo, pos: [0, 0.07, 0] }); sph(0.03, '#3a2616', { parent: carimbo, pos: [0, 0.12, 0] });
    const Fw = 0.36, Fh = 0.27; const foto = grp(scene, [0, 0.006, 0.02], [0, -0.08, 0]);
    plane(Fw + 0.03, Fh + 0.03, T('#efe8d4'), { parent: foto, pos: [0, -0.001, 0], rot: [-Math.PI / 2, 0, 0] });
    plane(Fw, Fh, SEPIA(rt.texture), { parent: foto, rot: [-Math.PI / 2, 0, 0] });
    /* ponto do rosto na foto (coordenadas do grupo da foto) */
    const px = (fu - 0.5) * Fw, pz = -(fv - 0.5) * Fh, rc = 0.026;
    const buraco = new THREE.Mesh(new THREE.CircleGeometry(rc, 40), B('#1a120c')); buraco.rotation.x = -Math.PI / 2; buraco.position.set(px, 0.001, pz); buraco.visible = false; foto.add(buraco);
    const pg = new THREE.CircleGeometry(rc, 40); const uv = pg.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, fu + (uv.getX(i) - 0.5) * 2 * rc / Fw, fv + (uv.getY(i) - 0.5) * 2 * rc / Fh);
    const peca = new THREE.Mesh(pg, SEPIA(rt.texture)); peca.rotation.x = -Math.PI / 2; peca.visible = false; foto.add(peca);
    /* tesoura: duas lâminas que giram no eixo, com argolas */
    const tes = grp(scene, [0, 0.03, 0]); const lam = [];
    for (const s of [-1, 1]) { const l = grp(tes, [0, s * 0.004, 0]); box(0.009, 0.003, 0.075, '#c8ccd2', { parent: l, pos: [0, 0, -0.037], r: 0.002 }); const ar = torus(0.014, 0.004, '#1a1a1e', { parent: l, pos: [s * 0.01, 0, 0.032], rot: [Math.PI / 2, 0, 0] }); lam.push(l); }
    sph(0.008, '#888', { parent: tes, pos: [0, 0.008, 0] });
    const cam = new THREE.PerspectiveCamera(44, W / H, 0.01, 20); cam.up.set(0, 0, -1);
    return { scene, cam,
      camera(c, t) {
        /* 0–0,35 a tesoura entra; 0,35–1,85 corta em volta do rosto; 1,9 o pedaço sai e fica o buraco */
        const ang = lerp(0, Math.PI * 2, clamp((t - 0.35) / 1.5)); const cx = px + Math.cos(ang - 0.08) * (rc + 0.004), cz = pz + Math.sin(ang - 0.08) * (rc + 0.004);
        const entra = ease(t / 0.35), sai = ease((t - 1.9) / 0.4);
        const wp = new THREE.Vector3(cx, 0.03, cz).applyMatrix4(foto.matrixWorld);
        tes.position.set(wp.x + (1 - entra) * 0.35 + sai * 0.4, 0.03, wp.z + (1 - entra) * 0.2 + sai * 0.25); tes.rotation.y = -ang - Math.PI / 2 - 0.08;
        const abre = t > 0.35 && t < 1.9 ? Math.abs(Math.sin(t * 11)) * 0.35 : 0.2; lam[0].rotation.y = abre; lam[1].rotation.y = -abre;
        const cortou = t > 1.88; buraco.visible = cortou; peca.visible = cortou;
        const tira = ease((t - 2.0) / 0.6); peca.position.set(px + tira * 0.16, 0.002 + tira * 0.03, pz - tira * 0.12); peca.rotation.z = tira * 0.9;
        const v = ease(t / 2.83); const fp = new THREE.Vector3(px, 0, pz).applyMatrix4(foto.matrixWorld);
        c.position.set(lerp(0.0, fp.x * 0.5, v), lerp(0.66, 0.52, v), lerp(0.05, fp.z * 0.5 + 0.02, v)); c.lookAt(lerp(0.0, fp.x * 0.8, v), 0, lerp(0.02, fp.z * 0.8, v));
      } };
  },
};

/* ---------- cozinha: jantar em silêncio, o sussurro, a risada ---------- */
const fala = (t, v = 1) => clamp(0.2 + 0.45 * Math.abs(Math.sin(t * 12)) * Math.abs(Math.sin(t * 4.7)) * v, 0, 1);
function jantar(C, t) {
  cozinhaMesa(C, t);
  const colher = (f) => ({ ...SENTADO, bD: [-1.15 - Math.max(0, Math.sin(f)) * 0.35, 0, -0.1], cD: 0.9 + Math.max(0, Math.sin(f)) * 0.9, bE: [-1.0, 0, 0.1], cE: 0.7, cabeca: [0.18, 0, 0] });
  C.voce.pose(colher(t * 2.2)); C.vizinho.pose(colher(t * 2.0 + 1.5)); C.vizinho.mao('D', 0.6); C.voce.mao('D', 0.6);
  C.vizinho.olhar(0, -0.5); C.voce.olhar(0, -0.5); C.voce.boca(0, 0); C.vizinho.boca(0, 0);
}
export const t22 = {
  ini: 38.23, fim: 39.73, fundo: '#0a0806',
  montar({ W, H, renderer }) {
    const C = cozinha(renderer); const cam = new THREE.PerspectiveCamera(56, W / H, 0.05, 100);
    return { scene: C.scene, cam, camera(c, t) { jantar(C, t); C.vizinha.olhar(0, -0.3); const v = ease(t / 1.5); c.position.set(lerp(2.0, 1.85, v), 2.4, lerp(2.2, 2.0, v)); c.lookAt(-0.6, 0.9, -0.2); } };
  },
};
export const t23 = {
  ini: 39.73, fim: 42.57, fundo: '#0a0806',
  montar({ W, H, renderer }) {
    const C = cozinha(renderer); const cam = new THREE.PerspectiveCamera(36, W / H, 0.05, 100);
    return { scene: C.scene, cam,
      camera(c, t) {
        jantar(C, t + 1.5); const u = ease(t / 0.4);
        /* o vizinho se inclina e cobre a boca com a mão para sussurrar */
        C.vizinho.pose({ ...SENTADO, tronco: [0.3 * u, 0, 0], bE: [-1.0, 0, 0.1], cE: 0.7, bD: [lerp(-1.0, -1.55, u), 0, lerp(-0.1, 0.38, u)], cD: lerp(0.7, 2.15, u), mD: [0, 0, 0.4 * u], cabeca: [0.08, -0.15 * u, 0] });
        C.vizinho.mao('D', 0.2); C.vizinho.olhar(t < 0.6 ? Math.sin(t * 9) * 0.6 : 0.3, 0.1); C.vizinho.boca(t > 0.5 ? fala(t, 0.5) : 0, -0.1); C.vizinho.arregalar(0.15);
        const v = ease(t / 2.84); c.position.set(lerp(0.55, 0.4, v), 1.5, lerp(1.35, 1.1, v)); c.lookAt(-0.6, 1.3, -0.6);
      } };
  },
};
export const t24 = {
  ini: 42.57, fim: 43.93, fundo: '#0a0806',
  montar({ W, H, renderer }) {
    const C = cozinha(renderer); const cam = new THREE.PerspectiveCamera(36, W / H, 0.05, 100);
    return { scene: C.scene, cam,
      camera(c, t) {
        jantar(C, t + 4.3);
        /* você ri (42,86–43,1) e para de repente em "só uma vez" */
        const ri = t > 0.25 && t < 0.85 ? 1 : 0; const sacode = ri ? Math.sin(t * 40) * 0.04 : 0;
        C.voce.pose({ ...SENTADO, bE: [-1.0, 0, 0.1], bD: [-1.0, 0, -0.1], cE: 0.7, cD: 0.7, tronco: [ri ? -0.08 : 0, 0, 0], cabeca: [ri ? -0.18 + sacode : 0.05, 0, 0] });
        C.voce.boca(ri ? 0.7 + Math.abs(sacode) * 6 : 0, ri ? 0.9 : 0.0); C.voce.olhar(0, 0); C.voce.arregalar(t > 0.95 ? 0.35 : 0); if (ri) C.voce.piscar(0.75);
        c.position.set(-0.75, 1.45, -0.05); c.lookAt(-0.6, 1.4, 0.98);
      } };
  },
};
export const t25 = {
  ini: 43.93, fim: 45.4, fundo: '#0a0806',
  montar({ W, H, renderer }) {
    const C = cozinha(renderer); const cam = new THREE.PerspectiveCamera(52, W / H, 0.05, 100);
    return { scene: C.scene, cam,
      camera(c, t) {
        jantar(C, t + 5.7); C.voce.pose({ ...SENTADO, bE: [-1.0, 0, 0.1], bD: [-1.0, 0, -0.1], cE: 0.7, cD: 0.7 }); C.voce.boca(0, -0.2);
        /* todos param e olham para você; a colher para */
        const o = ease(t / 0.3); C.idosa.pose({ bD: [-0.8, 0, 0.1], cD: 0.9, bE: [0, 0, 0.12], cabeca: [0, -0.9 * o, 0] }); C.colher.rotation.y = 0;
        C.vizinha.hd.rotation.y = 0.5 * o; C.vizinha.olhar(0.6, -0.2); C.vizinho.pose({ ...SENTADO, bE: [-1.0, 0, 0.1], bD: [-1.0, 0, -0.1], cE: 0.7, cD: 0.7 }); C.vizinho.olhar(0, 0); C.vizinho.arregalar(0.4);
        /* a câmera atravessa a cozinha até o retrato na parede */
        const v = ease((t - 0.55) / 0.9); c.position.set(lerp(-1.5, 1.6, v), lerp(2.0, 1.92, v), lerp(2.1, -0.9, v)); c.lookAt(lerp(0.2, 2.5, v), lerp(1.2, 1.9, v), lerp(-0.6, -0.9, v));
      } };
  },
};

/* ---------- quarto (seu, à noite; o do vizinho, de manhã) ---------- */
function relogioTex(h, m) { return ctex(256, 256, (x, W) => { const c = W / 2; x.fillStyle = '#f1ead8'; x.fillRect(0, 0, W, W); x.fillStyle = '#1a1310'; x.font = '700 34px Poppins'; x.textAlign = 'center'; x.textBaseline = 'middle';
  for (let i = 1; i <= 12; i++) { const a = i / 12 * Math.PI * 2; x.fillText(String(i), c + Math.sin(a) * 92, c - Math.cos(a) * 92); }
  const ponteiro = (a, L, w) => { x.lineWidth = w; x.lineCap = 'round'; x.strokeStyle = '#111'; x.beginPath(); x.moveTo(c, c); x.lineTo(c + Math.sin(a) * L, c - Math.cos(a) * L); x.stroke(); };
  ponteiro((h + m / 60) / 12 * Math.PI * 2, 58, 12); ponteiro(m / 60 * Math.PI * 2, 84, 8); x.beginPath(); x.arc(c, c, 9, 0, 7); x.fillStyle = '#111'; x.fill(); }); }
function quarto(renderer, manha = false) {
  setSeed(manha ? 331 : 261);
  const scene = new THREE.Scene(); scene.background = new THREE.Color('#05070c');
  const Wd = 3.2, D = 3.6, Hh = 2.6, X = Wd / 2, Z = D / 2;
  scene.add(new THREE.HemisphereLight(manha ? '#dfe6f2' : '#4a5a8a', manha ? '#5a4a3a' : '#0c0a10', manha ? 1.1 : 0.55));
  const par = mapa(texParedeApto, [2, 1], 1024, 512);
  plane(Wd, Hh, par, { parent: scene, pos: [0, Hh / 2, -Z] }); plane(Wd, Hh, par, { parent: scene, pos: [0, Hh / 2, Z], rot: [0, Math.PI, 0] });
  plane(D, Hh, par, { parent: scene, pos: [-X, Hh / 2, 0], rot: [0, Math.PI / 2, 0] }); plane(D, Hh, par, { parent: scene, pos: [X, Hh / 2, 0], rot: [0, -Math.PI / 2, 0] });
  plane(Wd, D, mapa(texTabua(), [2, 2]), { parent: scene, rot: [-Math.PI / 2, 0, 0] });
  const teto = plane(Wd, D, mapa(texParedeSuja('#9a9080', '#5a4e3c', 20), [1, 1]), { parent: scene, pos: [0, Hh, 0], rot: [Math.PI / 2, 0, 0] });
  /* janela na parede do fundo */
  const jg = grp(scene, [0.55, 1.5, -Z + 0.02]); box(1.0, 1.2, 0.08, '#d8ccb0', { parent: jg, r: 0.02 });
  box(0.86, 1.06, 0.05, manha ? B('#cfe0f2') : T('#16223e', { emissive: new THREE.Color('#0a1226') }), { parent: jg, pos: [0, 0, 0.04], r: 0, out: false });
  box(0.04, 1.06, 0.08, '#d8ccb0', { parent: jg, pos: [0, 0, 0.06], r: 0 }); box(0.86, 0.04, 0.08, '#d8ccb0', { parent: jg, pos: [0, 0.15, 0.06], r: 0 });
  for (const s of [-1, 1]) box(0.28, 1.4, 0.03, manha ? '#a8b4a0' : '#5a6a58', { parent: jg, pos: [s * 0.6, 0, 0.12], r: 0.02 });
  if (manha) { const sol = new THREE.DirectionalLight('#fff2d8', 1.6); sol.position.set(0.6, 2.4, -4); sol.target.position.set(-0.3, 0, 0.8); scene.add(sol, sol.target); const hj = brilho(2.4, '#ffffff', 0.4); hj.position.set(0.55, 1.5, -Z + 0.2); scene.add(hj); }
  else { const lua = new THREE.PointLight('#7f97d6', 3, 6, 1.4); lua.position.set(0.55, 1.6, -Z + 0.6); scene.add(lua); }
  /* cama encostada na parede esquerda */
  const cama = grp(scene, [-X + 0.58, 0, 0]);
  box(1.05, 0.35, 2.1, '#4a2f1e', { parent: cama, pos: [0, 0.175, 0], r: 0.03 }); box(0.95, 0.18, 2.0, '#d8d2c0', { parent: cama, pos: [0, 0.44, 0], r: 0.05 });
  box(1.05, 0.9, 0.06, '#4a2f1e', { parent: cama, pos: [0, 0.45, -1.07], r: 0.02 });
  const trav = box(0.58, 0.12, 0.34, '#ece6d6', { parent: cama, pos: [0, 0.59, -0.8], r: 0.05 });
  const coberta = box(1.02, 0.07, 0.95, '#6a2a2a', { parent: cama, pos: [0, 0.58, 0.52], r: 0.03 });
  if (manha) { coberta.position.set(0.45, 0.3, 0.6); coberta.rotation.set(0, 0.3, -1.1); trav.position.set(0.9, 0.06, -0.2); trav.rotation.y = 0.6; }
  /* criado-mudo com relógio */
  const cm = grp(scene, [-X + 1.4, 0, -1.25]); box(0.45, 0.55, 0.4, '#5a3a25', { parent: cm, pos: [0, 0.275, 0], r: 0.02 });
  const gaveta = box(0.38, 0.14, 0.36, '#6a4630', { parent: cm, pos: [0, 0.4, manha ? 0.22 : 0.03], r: 0.01 });
  const rel = grp(cm, [0.02, 0.55, 0.02], [0, 0.35, 0]); cyl(0.09, 0.09, 0.05, '#8a2a24', { parent: rel, pos: [0, 0.1, 0], rot: [Math.PI / 2, 0, 0], seg: 32 });
  const face = new THREE.Mesh(new THREE.CircleGeometry(0.075, 32), new THREE.MeshBasicMaterial({ map: relogioTex(3, 0), color: manha ? '#ffffff' : '#9aa6c8' })); face.position.set(0, 0.1, 0.026); rel.add(face);
  for (const s of [-1, 1]) { sph(0.035, '#c9a447', { parent: rel, pos: [s * 0.055, 0.2, 0] }); box(0.012, 0.06, 0.012, '#333', { parent: rel, pos: [s * 0.05, 0.03, 0], rot: [0, 0, s * 0.4], r: 0 }); }
  const seg = grp(rel, [0, 0.1, 0.028]); box(0.003, 0.065, 0.002, '#c01818', { parent: seg, pos: [0, 0.028, 0], r: 0, out: false });
  /* porta para o corredor (parede direita) com fresta de luz embaixo */
  const pg = grp(scene, [X - 0.02, 0, 0.9], [0, -Math.PI / 2, 0]); box(1.1, 2.2, 0.05, '#3a2616', { parent: pg, pos: [0, 1.1, 0], r: 0.01 });
  box(0.95, 2.08, 0.07, P.portaMadeira, { parent: pg, pos: [0, 1.07, 0.02], r: 0.02 }); sph(0.035, '#c9a24a', { parent: pg, pos: [0.36, 1.0, 0.07] });
  const fresta = plane(0.95, 0.03, B(manha ? '#c8b89a' : '#ffcf8a'), { parent: pg, pos: [0, 0.015, 0.06] });
  const sombras = [0, 1].map(() => plane(0.14, 0.032, B('#000000'), { parent: pg, pos: [9, 0.016, 0.065] }));
  /* cadeira com o casaco */
  const cad = grp(scene, [X - 0.6, 0, -1.2], [0, -0.6, 0]); box(0.44, 0.05, 0.42, '#5a3a25', { parent: cad, pos: [0, 0.46, 0], r: 0.01 }); box(0.44, 0.5, 0.04, '#5a3a25', { parent: cad, pos: [0, 0.73, -0.2], r: 0.01 });
  for (const [a, b] of [[-0.19, -0.18], [0.19, -0.18], [-0.19, 0.18], [0.19, 0.18]]) box(0.04, 0.46, 0.04, '#3a2616', { parent: cad, pos: [a, 0.23, b], r: 0 });
  if (manha) { cad.position.set(0.3, 0.22, 0.1); cad.rotation.set(0, 0.5, Math.PI / 2); }
  else box(0.42, 0.5, 0.1, '#3d3a34', { parent: cad, pos: [0, 0.72, -0.24], r: 0.04 });
  /* mala perto da porta (só no seu quarto) e papéis no chão (no do vizinho) */
  let mala = null;
  if (!manha) { mala = grp(scene, [X - 0.45, 0, 1.55], [0, 0.2, 0]); box(0.62, 0.44, 0.2, '#7a5232', { parent: mala, pos: [0, 0.22, 0], r: 0.03 }); box(0.64, 0.04, 0.22, '#4a2f1e', { parent: mala, pos: [0, 0.3, 0], r: 0.01 });
    torus(0.07, 0.012, '#2a1a10', { parent: mala, pos: [0, 0.47, 0], arc: Math.PI }); for (const s of [-1, 1]) box(0.05, 0.06, 0.22, '#c9a447', { parent: mala, pos: [s * 0.2, 0.35, 0], r: 0.01 }); }
  else for (let i = 0; i < 14; i++) plane(0.21, 0.29, T(i % 3 ? '#e6dfcc' : '#d8d0b8'), { parent: scene, pos: [-0.6 + rnd() * 1.8, 0.003 + i * 0.0006, -1.2 + rnd() * 2.6], rot: [-Math.PI / 2, 0, rnd() * 6] });
  if (manha) { const marca = plane(0.42, 0.52, T('#c9b48a'), { parent: scene, pos: [X - 0.01, 1.75, -0.6], rot: [0, -Math.PI / 2, 0] }); cyl(0.008, 0.008, 0.03, '#333', { parent: scene, pos: [X - 0.02, 2.05, -0.6], rot: [0, 0, Math.PI / 2] }); }
  /* luz dos faróis no teto (só à noite) */
  const farolTex = ctex(256, 160, (x, W, H) => { x.clearRect(0, 0, W, H); x.fillStyle = '#fff'; for (const [a, b] of [[0, 0], [1, 0], [0, 1], [1, 1]]) x.fillRect(16 + a * 116, 10 + b * 74, 108, 66); });
  const farol = new THREE.Mesh(new THREE.PlaneGeometry(1.3, 0.8), new THREE.MeshBasicMaterial({ map: farolTex, color: '#fff0c8', transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false }));
  farol.rotation.x = Math.PI / 2; farol.position.set(0, Hh - 0.01, 0); scene.add(farol);
  const luzFarol = new THREE.PointLight('#fff0c8', 0, 4, 1.5); scene.add(luzFarol);
  if (!manha) { const lf = new THREE.PointLight('#ffcf8a', 1.6, 2.2, 1.5); lf.position.set(X - 0.25, 0.15, 0.9); scene.add(lf); }
  /* você deitado de costas, vestido, cabeça no travesseiro */
  let voce = null;
  if (!manha) { voce = boneco(FIGURINO.voce); voce.g.rotation.x = -Math.PI / 2; voce.g.position.set(-X + 0.58, 0.74, 0.98); voce.pose({ bE: [0, 0, 0.06], bD: [0, 0, -0.06], cE: 0.1, cD: 0.1 }); scene.add(voce.g); }
  return { scene, voce, rel, seg, face, farol, luzFarol, fresta, sombras, mala, X, Z, Hh };
}
let QV = null, QM = null; const meuQuarto = (r) => QV || (QV = quarto(r, false)); const quartoVizinho = (r) => QM || (QM = quarto(r, true));
/* estado da noite no quarto no tempo absoluto: ponteiro dos segundos e faróis passando */
function noite(Q, T_) {
  Q.seg.rotation.z = -T_ * Math.PI * 2 / 60 * 6;
  const f = clamp((T_ - 50.05) / 1.6); const passa = Math.sin(f * Math.PI); Q.farol.position.x = lerp(-1.9, 1.9, ease(f)); Q.farol.material.opacity = passa * 0.55;
  Q.luzFarol.position.set(Q.farol.position.x, Q.Hh - 0.3, 0); Q.luzFarol.intensity = passa * 6;
  Q.voce.piscar(((T_ * 0.7) % 1) < 0.06 ? 1 : 0); Q.voce.hd.rotation.set(0.1, 0, 0);
}
const takeQuarto = (ini, fim, fov, cam) => ({ ini, fim, fundo: '#05070c',
  montar({ W, H, renderer }) { const Q = meuQuarto(renderer); const c0 = new THREE.PerspectiveCamera(fov, W / H, 0.02, 60);
    return { scene: Q.scene, cam: c0, camera(c, t) { noite(Q, ini + t); cam(c, t, Q); } }; } });
export const t26 = takeQuarto(45.4, 47.3, 40, (c, t, Q) => { const v = ease(t / 1.9); Q.voce.olhar(0, 0.9); Q.voce.boca(0, -0.15); c.up.set(0, 0, -1); c.position.set(-1.02, lerp(2.5, 2.25, v), lerp(0.1, -0.15, v)); c.lookAt(-1.02, 0.6, lerp(-0.2, -0.38, v)); });
export const t27 = takeQuarto(47.3, 49.0, 46, (c, t, Q) => { const v = ease(t / 1.7); c.up.set(0, 1, 0); c.position.set(lerp(0.3, 0.45, v), 0.65, lerp(0.55, 0.75, v)); c.lookAt(1.25, 0.3, 1.5); });
export const t28 = takeQuarto(49.0, 50.0, 30, (c, t, Q) => { const v = ease(t / 1.0); c.up.set(0, 1, 0); const p = new THREE.Vector3(); Q.face.getWorldPosition(p); c.position.set(p.x + lerp(0.25, 0.2, v), p.y + 0.06, p.z + lerp(0.58, 0.46, v)); c.lookAt(p.x, p.y, p.z); });
export const t29 = takeQuarto(50.0, 51.75, 60, (c, t, Q) => { c.up.set(0, 1, 0); const v = ease(t / 1.75); c.position.set(-1.0, 0.95, lerp(-0.1, -0.2, v)); c.lookAt(0.3, 2.6, -0.4); Q.voce.olhar(0, 1); });
export const t31 = takeQuarto(52.9, 54.23, 42, (c, t, Q) => {
  c.up.set(0, 1, 0); c.position.set(0.55, 0.13, 0.7); c.lookAt(1.6, 0.05, 0.9);
  /* sombras de dois pares de botas passando pela fresta */
  Q.sombras.forEach((s, i) => { const f = clamp((t - 0.15 - i * 0.28) / 0.9); s.position.x = lerp(0.65, -0.65, f) + Math.sin(t * 12 + i) * 0.02; s.visible = f > 0 && f < 1; });
});

/* ---------- t30: escada do prédio, botas subindo ---------- */
export const t30 = {
  ini: 51.75, fim: 52.9, fundo: '#050403',
  montar({ W, H }) {
    setSeed(301); const scene = new THREE.Scene(); scene.background = new THREE.Color('#050403'); scene.fog = new THREE.Fog('#0a0806', 3, 9);
    scene.add(new THREE.HemisphereLight('#c8b090', '#0a0806', 0.35));
    const dg = 0.18, dz = 0.3, N = 14; const par = mapa(texParedeApto, [2, 1], 1024, 512);
    for (let i = 0; i < N; i++) { box(1.3, dg, dz + 0.02, '#4a3020', { parent: scene, pos: [0, dg / 2 + i * dg, -i * dz], r: 0.01 }); box(1.32, 0.03, 0.06, '#2a1a10', { parent: scene, pos: [0, (i + 1) * dg, -i * dz + dz / 2], r: 0.005 }); }
    for (const s of [-1, 1]) plane(8, 6, par, { parent: scene, pos: [s * 0.66, 2.0, -2], rot: [0, -s * Math.PI / 2, 0] });
    for (let i = 0; i < N; i += 2) cyl(0.012, 0.012, 0.8, '#1a1a1a', { parent: scene, pos: [0.6, (i + 1) * dg + 0.4, -i * dz], out: false });
    const corr = box(0.05, 0.05, N * dz * 1.06, '#3a2616', { parent: scene, pos: [0.6, 0.8 + N * dg / 2, -N * dz / 2 + 0.1], rot: [Math.atan2(dg, dz), 0, 0], r: 0.01 });
    const l = new THREE.PointLight('#ffd49a', 5, 6, 1.4); l.position.set(0, 3.2, -2.6); scene.add(l); const h = brilho(0.6, '#ffd890', 0.8); h.position.set(0, 3.3, -2.8); scene.add(h);
    const ag = [boneco(ELENCO.agente), boneco({ ...ELENCO.agente, nome: 'ag2' })]; ag.forEach(b => { scene.add(b.g); b.g.rotation.y = Math.PI; });
    const cam = new THREE.PerspectiveCamera(58, W / H, 0.05, 50);
    return { scene, cam,
      camera(c, t) {
        /* sobem um degrau por passo; a câmera está no pé da escada, rente aos degraus */
        ag.forEach((b, i) => { const s = clamp(2 + t * 3.2 - i * 2.2, 0, N - 1); const z = -s * dz, y = Math.floor(s) * dg + dg; b.g.position.set(i ? 0.22 : -0.2, y, z); b.pose(passo(s / 2 + i * 0.5, 0.55)); });
        const v = ease(t / 1.15); c.position.set(0.1, lerp(0.45, 0.6, v), 1.2); c.lookAt(0, lerp(0.9, 1.3, v), -1.6);
      } };
  },
};

/* ---------- t32: corredor, os agentes batem na porta verde ---------- */
export function agentesCorredor(C) {
  if (C.agentes) return C.agentes;
  const g = new THREE.Group(); g.visible = false; C.scene.add(g); const ag = [boneco(ELENCO.agente), boneco({ ...ELENCO.agente, nome: 'ag3' })];
  ag[0].g.position.set(-0.25, 0, -2.25); ag[1].g.position.set(0.25, 0, -2.0); ag.forEach(b => { b.g.rotation.y = -Math.PI / 2; g.add(b.g); });
  C.agentes = { g, ag }; return C.agentes;
}
export const t32 = {
  ini: 54.23, fim: 55.53, fundo: '#0a0806',
  montar({ W, H, renderer }) {
    const C = corredor(renderer); const A = agentesCorredor(C); const cam = new THREE.PerspectiveCamera(50, W / H, 0.05, 100);
    return { scene: C.scene, cam,
      camera(c, t) {
        A.g.visible = true; C.voce.g.visible = false;
        /* batidas em 54,66: três pancadas com o punho */
        const tb = t - 0.43; const bate = tb > 0 && tb < 0.75 ? Math.max(0, Math.sin(tb / 0.25 * Math.PI)) : 0;
        A.ag[0].pose({ ...DE_PE, bD: [-1.7 + bate * 0.35, 0, 0.05], cD: 1.1 - bate * 0.4 }); A.ag[0].mao('D', 1);
        A.ag[1].pose({ ...DE_PE, bE: [-0.2, 0, 0.1] });
        const sh = tb > 0 && tb < 0.8 ? Math.sin(tb * 70) * 0.006 * (1 - tb / 0.8) : 0;
        c.position.set(0.55 + sh, 1.5, 0.1); c.lookAt(-0.6 + sh, 1.3, -2.4);
      } };
  },
};
/* depois do t32 o corredor volta ao normal (agentes somem, você volta) para quem o usa antes */
export function limparCorredor(C) { if (C.agentes) C.agentes.g.visible = false; C.voce.g.visible = true; }

/* ---------- t33: quarto do vizinho, de manhã, vazio ---------- */
export const t33 = {
  ini: 55.53, fim: 57.37, fundo: '#cfd8e0',
  montar({ W, H, renderer }) {
    const Q = quartoVizinho(renderer); const cam = new THREE.PerspectiveCamera(58, W / H, 0.05, 60);
    return { scene: Q.scene, cam, camera(c, t) { const v = ease(t / 1.84); c.position.set(lerp(1.2, 1.0, v), 1.65, lerp(1.6, 1.3, v)); c.lookAt(-0.6, 0.6, -0.6); } };
  },
};
/* ---------- t34: você deitado, acordado, olhando a parede ---------- */
export const t34 = takeQuarto(57.37, 59.17, 34, (c, t, Q) => { c.up.set(0, 1, 0); const v = ease(t / 1.8); Q.voce.hd.rotation.set(0.1, 0.6, 0); Q.voce.olhar(0, 0); Q.voce.boca(0, -0.15); Q.voce.piscar(t > 1.1 && t < 1.2 ? 1 : 0);
  c.position.set(lerp(0.75, 0.55, v), lerp(1.3, 1.22, v), lerp(-0.1, -0.2, v)); c.lookAt(-1.0, 0.8, -0.58); });

/* ---------- t35: o retrato na luz vermelha ---------- */
export const t35 = {
  ini: 59.17, fim: 61.2, fundo: '#060203',
  montar({ W, H, renderer }) {
    const scene = new THREE.Scene(); scene.background = new THREE.Color('#060203');
    scene.add(new THREE.HemisphereLight('#ff6a5a', '#100304', 0.5));
    plane(6, 5, mapa(texParedeSuja('#5a1c1a', '#2a0a0a', 40), [1, 1]), { parent: scene, pos: [0, 1.8, -0.05] });
    const q = quadroRetrato(renderer, 0.9, 1.12); q.position.set(0, 1.75, 0); scene.add(q);
    const l = new THREE.PointLight('#ff2a20', 6, 6, 1.4); l.position.set(0, 1.0, 1.4); scene.add(l);
    const h = brilho(3.5, '#ff2a20', 0.25); h.position.set(0, 1.75, -0.03); scene.add(h);
    const cam = new THREE.PerspectiveCamera(40, W / H, 0.05, 30);
    return { scene, cam,
      camera(c, t) { const v = ease(t / 1.86); l.intensity = 6 + Math.sin(t * 9) * 0.6; q.userData.tela.material.color.set('#e08a7a'); c.position.set(0, lerp(1.6, 1.85, v), lerp(4.2, 2.1, v)); c.lookAt(0, 1.85, 0); },
      depois(ctx, w, hh, t) { const a = clamp(t / 0.6); const g = ctx.createRadialGradient(540, 760, 200, 540, 760, 1100); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, `rgba(20,0,0,${0.7 * a})`); ctx.fillStyle = g; ctx.fillRect(0, 0, 1080, 1920); } };
  },
};

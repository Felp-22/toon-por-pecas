/* t09–t19 (15,03–32,83 s): a regra contada na cozinha e a reunião da fábrica.
   Mundo: a cozinha é a mesma dos takes 6 e 7. O salão da fábrica tem palco com mesa vermelha (diretor no centro),
   a tribuna do orador à esquerda, o retrato grande no fundo, o relógio na parede direita e a plateia em 5 fileiras.
   Todo o salão segue UM relógio (tempo absoluto do filme): quem levanta, aplaude e senta é igual em todos os planos. */
import { THREE, box, cyl, sph, torus, grp, plane, ctex, T, B, clamp, ease, lerp, setSeed, rnd } from '../../../nucleo/core.js';
import { PALETA as P } from '../estilo.js';
import { boneco, FIGURINO, brilho, feixe, estrelaMesh, texTabua, texParedeSuja, quadroRetrato } from '../pecas.js';
import { cozinha } from './t04_t08.js';
import { ELENCO, operario, SENTADO, DE_PE, aplauso, mix, suor } from './comum.js';

const mapa = (draw, rep, w = 512, h = 512) => T('#ffffff', { map: ctex(w, h, draw, { rep }) });

/* ---------- cozinha: você sentado à mesa com o vizinho ---------- */
export function cozinhaMesa(C, t) {
  C.voce.g.position.set(-0.6, 0, 0.98); C.voce.g.rotation.set(0, Math.PI, 0);
  C.voce.pose({ ...SENTADO, bE: [-1.0, 0, 0.1], bD: [-1.0, 0, -0.1], cE: 0.7, cD: 0.7 });
  C.vizinho.g.position.set(-0.6, 0, -0.7); C.vizinho.g.rotation.set(0, 0, 0);
  C.idosa.pose({ bD: [-0.8, Math.sin(t * 5) * 0.2, 0.1], cD: 0.9, bE: [0, 0, 0.12] }); C.colher.rotation.y = t * 5;
  C.vapor.forEach((s, i) => { const f = (t * 0.4 + i / 5) % 1; s.position.set(1.4 + Math.sin(f * 6 + i) * 0.08, 1.2 + f * 0.9, -C.D / 2 + 0.55); s.material.opacity = 0.12 * (1 - f); });
}
const fala = (t, v = 1) => clamp(0.25 + 0.5 * Math.abs(Math.sin(t * 13)) * Math.abs(Math.sin(t * 5.3)) * v, 0, 1);

export const t09 = {
  ini: 15.03, fim: 16.3, fundo: '#0a0806',
  montar({ W, H, renderer }) {
    const C = cozinha(renderer); const cam = new THREE.PerspectiveCamera(55, W / H, 0.05, 100);
    return { scene: C.scene, cam,
      camera(c, t) {
        cozinhaMesa(C, t);
        const u = ease((t - 0.25) / 0.5);
        C.vizinho.pose({ ...SENTADO, tronco: [0.28 * u, 0, 0], bE: [-1.0, 0, 0.1], cE: 0.7, bD: [lerp(-1.0, -2.3, u), 0, -0.15], cD: lerp(0.7, 1.0, u), cabeca: [0, 0, 0] });
        C.vizinho.mao('D', 0.85 * u); C.vizinho.olhar(0, 0); C.vizinho.boca(t > 0.3 ? fala(t, 0.6) : 0, 0);
        C.voce.olhar(0, 0); C.voce.hd.rotation.x = 0.05;
        const v = ease(t / 1.27); c.position.set(2.3, 1.45, lerp(0.25, 0.12, v)); c.lookAt(-0.6, 1.12, 0.14);
      } };
  },
};
export const t10 = {
  ini: 16.3, fim: 18.33, fundo: '#0a0806',
  montar({ W, H, renderer }) {
    const C = cozinha(renderer); const cam = new THREE.PerspectiveCamera(38, W / H, 0.05, 100);
    return { scene: C.scene, cam,
      camera(c, t) {
        cozinhaMesa(C, t + 1.27);
        /* olha para um lado e para o outro, depois fala baixo, inclinado */
        const olhaLado = t < 0.35 ? Math.sin(t / 0.35 * Math.PI * 2) * 0.55 : 0;
        C.vizinho.pose({ ...SENTADO, tronco: [0.32, 0, 0], bE: [-1.0, 0, 0.1], cE: 0.7, bD: [-2.3, 0, -0.15], cD: 1.0, cabeca: [0.05, olhaLado, 0] });
        C.vizinho.mao('D', 0.85); C.vizinho.olhar(t < 0.35 ? olhaLado * 1.5 : 0, 0); C.vizinho.arregalar(t > 0.35 ? 0.25 : 0);
        C.vizinho.boca(t > 0.3 ? fala(t, 0.55) : 0, -0.2);
        const v = ease(t / 2.03); c.position.set(lerp(0.25, 0.15, v), 1.45, lerp(1.05, 0.85, v)); c.lookAt(-0.6, 1.25, -0.55);
      } };
  },
};

/* ---------- salão da fábrica ---------- */
let SAL = null;
const BANDEIRA = (x, W, H) => { x.fillStyle = '#a8161c'; x.fillRect(0, 0, W, H); x.fillStyle = '#7a0e12'; for (let i = 0; i < W; i += 48) x.fillRect(i, 0, 6, H);
  x.font = `800 ${H * 0.42}px Poppins`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = '#f2d06a'; x.fillText('GLÓRIA AO CAMARADA STÁLIN', W / 2, H * 0.54); };
const CORTINA = (x, W, H) => { const gr = x.createLinearGradient(0, 0, 64, 0); gr.addColorStop(0, '#5a0a0e'); gr.addColorStop(0.5, '#b0222a'); gr.addColorStop(1, '#5a0a0e'); x.fillStyle = gr; x.fillRect(0, 0, W, H); };
export function salao(renderer) {
  if (SAL) return SAL; setSeed(91);
  const scene = new THREE.Scene(); scene.background = new THREE.Color('#0d0a08'); scene.fog = new THREE.Fog('#1a130c', 14, 30);
  scene.add(new THREE.HemisphereLight('#ffe6bf', '#2a1a10', 0.7));
  const X = 7, Z1 = -9.2, Z2 = 9, Hh = 6.5;
  const par = mapa((x, W, H) => { texParedeSuja('#b9a882', '#8a7a5a', 30)(x, W, H); x.fillStyle = '#3b4a3a'; x.fillRect(0, H * 0.7, W, H * 0.3); x.fillStyle = '#22301f'; x.fillRect(0, H * 0.7 - 6, W, 8); }, [4, 1], 1024, 512);
  for (const s of [-1, 1]) plane(Z2 - Z1, Hh, par, { parent: scene, pos: [s * X, Hh / 2, (Z1 + Z2) / 2], rot: [0, -s * Math.PI / 2, 0] });
  plane(2 * X, Hh, par, { parent: scene, pos: [0, Hh / 2, Z1] }); plane(2 * X, Hh, par, { parent: scene, pos: [0, Hh / 2, Z2], rot: [0, Math.PI, 0] });
  plane(2 * X, Z2 - Z1, mapa(texTabua(), [6, 6]), { parent: scene, pos: [0, 0, (Z1 + Z2) / 2], rot: [-Math.PI / 2, 0, 0] });
  plane(2 * X, Z2 - Z1, T('#5a5040'), { parent: scene, pos: [0, Hh, (Z1 + Z2) / 2], rot: [Math.PI / 2, 0, 0] });
  /* janelas altas nas laterais (noite) */
  for (const s of [-1, 1]) for (const z of [-3, 1, 5]) { const j = grp(scene, [s * (X - 0.02), 3.6, z], [0, -s * Math.PI / 2, 0]); box(1.3, 2.2, 0.08, '#d8ccb0', { parent: j, r: 0.02 }); box(1.1, 2.0, 0.05, T('#1a2644', { emissive: new THREE.Color('#0a1226') }), { parent: j, pos: [0, 0, 0.04], r: 0, out: false }); box(0.05, 2.0, 0.08, '#d8ccb0', { parent: j, pos: [0, 0, 0.06], r: 0 }); }
  /* palco, cortina, retrato, faixa e bandeiras */
  box(2 * X - 0.2, 0.8, 4.2, '#4a3020', { parent: scene, pos: [0, 0.4, -7.1], r: 0.02 });
  plane(2 * X - 0.2, 4.2, mapa(texTabua(), [4, 2]), { parent: scene, pos: [0, 0.805, -7.1], rot: [-Math.PI / 2, 0, 0] });
  for (let i = 0; i < 3; i++) box(3, 0.2, 0.4, '#3a2416', { parent: scene, pos: [-3.3, 0.1 + i * 0.27 - 0.07, -4.8 - i * 0.0], r: 0.01 });
  plane(2 * X, Hh - 0.8, mapa(CORTINA, [10, 1], 64, 64), { parent: scene, pos: [0, 0.8 + (Hh - 0.8) / 2, Z1 + 0.05] });
  const ret = quadroRetrato(renderer, 1.6, 2.0); ret.position.set(0, 3.55, Z1 + 0.15); scene.add(ret);
  const faixa = plane(7.5, 0.8, new THREE.MeshToonMaterial({ map: ctex(2048, 220, BANDEIRA) }), { parent: scene, pos: [0, 5.55, Z1 + 0.2] });
  for (const s of [-1, 1]) estrelaMesh(0.4, '#f2c21b', scene).position.set(s * 4.3, 5.55, Z1 + 0.22);
  for (const s of [-1, 1]) { const b = grp(scene, [s * 2.6, 0.8, Z1 + 0.6]); cyl(0.03, 0.03, 3.2, '#c9a447', { parent: b, pos: [0, 1.6, 0] }); box(0.9, 1.3, 0.02, '#b01e24', { parent: b, pos: [s * -0.47, 2.5, 0], r: 0.01 }); }
  /* mesa vermelha comprida e cadeiras dos oficiais */
  box(5.4, 0.06, 1.0, '#a8161c', { parent: scene, pos: [0, 0.8 + 0.78, -6.9], r: 0.01 });
  box(5.4, 0.74, 0.04, '#8e1418', { parent: scene, pos: [0, 0.8 + 0.4, -6.4], r: 0 });
  for (const x of [-2.2, -1.1, 1.1, 2.2]) cyl(0.04, 0.04, 0.12, '#d8d4c8', { parent: scene, pos: [x, 0.8 + 0.87, -6.8] });
  const cadeira = (x, y, z, ry) => { const g = grp(scene, [x, y, z], [0, ry, 0]); box(0.48, 0.05, 0.46, '#5a3a25', { parent: g, pos: [0, 0.46, 0], r: 0.01 });
    box(0.48, 0.55, 0.04, '#5a3a25', { parent: g, pos: [0, 0.75, -0.22], r: 0.01 });
    for (const [a, b] of [[-0.2, -0.2], [0.2, -0.2], [-0.2, 0.2], [0.2, 0.2]]) box(0.04, 0.46, 0.04, '#3a2616', { parent: g, pos: [a, 0.23, b], r: 0 }); return g; };
  const oficiais = []; const tipos = [ELENCO.oficialA, ELENCO.oficialB, ELENCO.diretor, ELENCO.oficialB, ELENCO.oficialA];
  [-2.2, -1.1, 0, 1.1, 2.2].forEach((x, i) => { cadeira(x, 0.8, -7.45, 0); const b = boneco({ ...tipos[i], nome: 'of' + i }); b.g.position.set(x, 0.8, -7.4); scene.add(b.g); b.fase = rnd(); oficiais.push(b); });
  const diretor = oficiais[2];
  /* tribuna e orador */
  const tb = grp(scene, [-3.6, 0.8, -5.7]); box(0.9, 1.15, 0.6, '#6a1216', { parent: tb, pos: [0, 0.575, 0], r: 0.03 }); box(1.0, 0.06, 0.7, '#4a0c0e', { parent: tb, pos: [0, 1.17, -0.02], r: 0.01 });
  estrelaMesh(0.18, '#f2c21b', tb).position.set(0, 0.7, 0.31); cyl(0.012, 0.012, 0.35, '#222', { parent: tb, pos: [0, 1.35, 0.1], rot: [0.4, 0, 0], out: false }); sph(0.05, '#333', { parent: tb, pos: [0, 1.5, 0.17] });
  const orador = boneco(ELENCO.orador); orador.g.position.set(-3.6, 0.8, -6.2); scene.add(orador.g);
  /* relógio de parede (lado direito) */
  const rel = grp(scene, [X - 0.04, 4.2, -4.2], [0, -Math.PI / 2, 0]);
  cyl(0.55, 0.55, 0.08, '#2a2420', { parent: rel, rot: [Math.PI / 2, 0, 0], seg: 40 }); const face = cyl(0.49, 0.49, 0.02, '#f1ead8', { parent: rel, pos: [0, 0, 0.05], rot: [Math.PI / 2, 0, 0], seg: 40, out: false });
  for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; box(0.03, i % 3 ? 0.06 : 0.11, 0.01, '#1a1a1a', { parent: rel, pos: [Math.sin(a) * 0.4, Math.cos(a) * 0.4, 0.065], rot: [0, 0, -a], r: 0, out: false }); }
  const pH = grp(rel, [0, 0, 0.075]); box(0.04, 0.24, 0.01, '#111', { parent: pH, pos: [0, 0.1, 0], r: 0, out: false });
  const pM = grp(rel, [0, 0, 0.085]); box(0.025, 0.38, 0.01, '#111', { parent: pM, pos: [0, 0.17, 0], r: 0, out: false });
  /* plateia: 5 fileiras, corredor no meio; você na fileira 3, na cadeira do corredor */
  const plateia = []; let n = 0; let voce = null;
  for (const z of [-2.6, -1.2, 0.2, 1.6, 3.0]) for (const x of [-3.9, -2.7, -1.5, 1.5, 2.7, 3.9]) {
    cadeira(x, 0, z + 0.06, Math.PI);
    const ehVoce = z === 0.2 && x === 1.5;
    const b = ehVoce ? boneco(ELENCO.voceGorro) : operario(n++); b.g.position.set(x, 0, z); b.g.rotation.y = Math.PI; scene.add(b.g);
    b.fase = rnd(); b.atraso = rnd() * 0.28; b.alivio = rnd() * 0.4; plateia.push(b); if (ehVoce) voce = b; }
  /* mãos vermelhas para a subjetiva (mesmo lugar que você, só aparece no t16) */
  const maos = boneco({ ...ELENCO.voceGorro, nome: 'maos', pele: '#e8836e' }); maos.g.position.copy(voce.g.position); maos.g.rotation.y = Math.PI; maos.hd.visible = false; maos.g.visible = false; scene.add(maos.g);
  /* luzes */
  for (const z of [-4, 1, 6]) { cyl(0.006, 0.006, 1.2, '#111', { parent: scene, pos: [0, Hh - 0.6, z], out: false }); const c = sph(0.14, B(P.lampada), { parent: scene, pos: [0, Hh - 1.25, z], out: false });
    const h = brilho(1.4, '#ffe0a0', 0.8); h.position.set(0, Hh - 1.25, z); scene.add(h); const l = new THREE.PointLight('#ffd49a', 14, 14, 1.4); l.position.set(0, Hh - 1.3, z); scene.add(l); }
  const spot = new THREE.SpotLight('#fff0d0', 60, 22, 0.55, 0.5, 1.2); spot.position.set(0, Hh - 0.3, -1.5); spot.target.position.set(0, 1.5, -7.2); scene.add(spot, spot.target);
  const fxs = feixe(0.3, 2.8, 6.5, '#fff0d0', 0.05); fxs.position.set(0, 3.1, -4.4); fxs.rotation.x = 0.62; scene.add(fxs);
  const sDir = suor(diretor, 3), sVoce = suor(voce, 3);
  SAL = { scene, oficiais, diretor, orador, plateia, voce, maos, pM, pH, sDir, sVoce, rel };
  return SAL;
}

/* relógio: minutos que passaram desde o início do aplauso, sincronizado com a narração */
export function minutosAplauso(T_) { return T_ < 24.62 ? 0 : T_ < 25.22 ? lerp(0, 1, ease((T_ - 24.62) / 0.25)) : T_ < 26.1 ? lerp(1, 5, ease((T_ - 25.22) / 0.25)) : T_ < 28 ? lerp(5, 10, ease((T_ - 26.1) / 0.25)) : 10 + (T_ - 28) * 1.6; }

/* estado de todo o salão no tempo absoluto T_ */
export function estadoSalao(S, T_) {
  const m = minutosAplauso(T_); S.pM.rotation.z = -m / 60 * Math.PI * 2; S.pH.rotation.z = -(8 + m / 60) / 12 * Math.PI * 2;
  /* orador fala; ergue o braço ao dizer o nome (21,6) e aplaude depois */
  const ergue = ease((T_ - 21.45) / 0.35) * (1 - ease((T_ - 22.6) / 0.3));
  const orBase = { ...DE_PE, bE: [-0.7, 0, 0.1], cE: 1.2, bD: [lerp(-0.7, -2.75, ergue), 0, lerp(-0.1, -0.15, ergue)], cD: lerp(1.2, 0.15, ergue), cabeca: [lerp(0, -0.15, ergue), 0, 0] };
  S.orador.pose(T_ > 22.9 && T_ < 31 ? aplauso(T_ * 2.6 + 0.3, DE_PE) : orBase); S.orador.mao('D', ergue); S.orador.boca(T_ < 22.3 ? fala(T_) : T_ < 31 ? 0.35 : 0, 0.1);
  /* oficiais: levantam em 22,35, aplaudem; o diretor senta em 30,5; os outros param e sentam logo depois */
  S.oficiais.forEach((b, i) => {
    const ehDir = b === S.diretor; const sobe = clamp((T_ - 22.35 - i * 0.04) / 0.4); const senta = ehDir ? clamp((T_ - 30.5) / 0.5) : clamp((T_ - 31.1 - i * 0.06) / 0.5);
    const bate = T_ > 22.7 && T_ < (ehDir ? 30.3 : 30.95);
    let p = bate ? aplauso(T_ * 2.6 + b.fase, DE_PE, ehDir && T_ > 27.5 ? 0.6 : 1) : DE_PE;
    if (sobe < 1) p = mix(SENTADO, p, sobe); if (senta > 0) p = mix(p, SENTADO, senta);
    if (ehDir && T_ > 27.9 && T_ < 30.3) p = { ...p, cabeca: [-0.22, 0.75, 0] };
    b.pose(p); b.boca(bate && !ehDir ? 0.3 : 0, 0.2);
  });
  S.diretor.olhar(T_ > 27.9 && T_ < 30.3 ? 0.9 : 0, T_ > 27.9 && T_ < 30.3 ? 0.4 : 0); S.diretor.arregalar(T_ > 27.5 && T_ < 31 ? 0.35 : 0); S.sDir(T_, T_ > 27.2 && T_ < 31.5);
  /* plateia: pula da cadeira em 22,9 (+atraso), aplaude até 31,0; senta aliviada a partir de 31,45 */
  S.plateia.forEach(b => {
    const sobe = clamp((T_ - 22.95 - b.atraso) / 0.32); const senta = clamp((T_ - 31.45 - b.alivio) / 0.45);
    const bate = T_ > 23.2 + b.atraso && T_ < 31.05 + b.atraso * 0.3;
    const vel = b === S.voce && T_ > 25 ? 3.2 : 2.6;
    let p = bate ? aplauso(T_ * vel + b.fase, DE_PE) : DE_PE;
    if (sobe < 1) p = mix(SENTADO, p, sobe); if (senta > 0) p = mix(p, { ...SENTADO, cabeca: [0.12, 0, 0] }, senta);
    b.pose(p);
  });
  S.voce.arregalar(T_ > 25 && T_ < 31.5 ? 0.3 : 0); S.voce.boca(T_ > 25 && T_ < 31.4 ? 0.2 : 0, T_ > 25 ? -0.3 : 0.1); S.sVoce(T_, T_ > 25 && T_ < 31.6);
  S.voce.g.visible = true; S.voce.hd.visible = true; S.maos.g.visible = false;
}

/* cria um take do salão: cam(c, t) posiciona a câmera; antes(S,t) ajustes do plano */
const takeSalao = (ini, fim, fov, cam, depois) => ({
  ini, fim, fundo: '#0d0a08',
  montar({ W, H, renderer }) {
    const S = salao(renderer); const c0 = new THREE.PerspectiveCamera(fov, W / H, 0.05, 100);
    return { scene: S.scene, cam: c0, camera(c, t) { estadoSalao(S, ini + t); cam(c, t, S); }, depois: depois ? (ctx, w, h, t, T_) => depois(ctx, t, T_, S) : undefined };
  },
});

/* relógio desenhado (canto direito, dentro da área segura) para "um minuto, cinco minutos, dez" */
function relogioTela(ctx, T_) {
  const a = clamp((T_ - 24.5) / 0.2) * (1 - clamp((T_ - 26.45) / 0.18)); if (a <= 0) return;
  const m = Math.min(10, minutosAplauso(T_)); const cx = 860, cy = 400, r = 100;
  ctx.save(); ctx.globalAlpha = a; ctx.translate(cx, cy); ctx.scale(0.85 + 0.15 * a, 0.85 + 0.15 * a);
  ctx.shadowColor = 'rgba(0,0,0,.6)'; ctx.shadowBlur = 24; ctx.fillStyle = '#f3ecd8'; ctx.beginPath(); ctx.arc(0, 0, r, 0, 7); ctx.fill(); ctx.shadowBlur = 0;
  ctx.lineWidth = 14; ctx.strokeStyle = '#1a1310'; ctx.stroke();
  ctx.fillStyle = 'rgba(224,38,43,.85)'; ctx.beginPath(); ctx.moveTo(0, 0); ctx.arc(0, 0, r - 12, -Math.PI / 2, -Math.PI / 2 + m / 60 * Math.PI * 2); ctx.closePath(); ctx.fill();
  for (let i = 0; i < 12; i++) { const ang = i / 12 * Math.PI * 2; ctx.fillStyle = '#1a1310'; ctx.fillRect(Math.sin(ang) * (r - 26) - 3, -Math.cos(ang) * (r - 26) - 9, 6, 18); }
  const ang = m / 60 * Math.PI * 2; ctx.strokeStyle = '#111'; ctx.lineWidth = 9; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.sin(ang) * (r - 24), -Math.cos(ang) * (r - 24)); ctx.stroke();
  ctx.beginPath(); ctx.arc(0, 0, 10, 0, 7); ctx.fillStyle = '#111'; ctx.fill();
  ctx.font = '900 54px Poppins'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineWidth = 10; ctx.strokeStyle = '#0b0708'; const txt = `${Math.round(m)} MIN`;
  ctx.strokeText(txt, 0, r + 52); ctx.fillStyle = '#ff2a2f'; ctx.fillText(txt, 0, r + 52); ctx.restore();
}

export const t11 = takeSalao(18.33, 20.87, 50, (c, t) => { const v = ease(t / 2.54); c.position.set(lerp(2.6, 2.0, v), lerp(4.6, 4.1, v), lerp(8.6, 6.9, v)); c.lookAt(0, 1.7, -6.5); });
export const t12 = takeSalao(20.87, 22.23, 42, (c, t) => { const v = ease(t / 1.36); c.position.set(lerp(-5.2, -5.0, v), lerp(1.55, 1.45, v), lerp(-3.0, -3.4, v)); c.lookAt(-3.6, 2.25, -6.2); });
export const t13 = takeSalao(22.23, 23.07, 46, (c, t) => { const v = ease(t / 0.84); c.position.set(0, lerp(2.0, 2.1, v), lerp(-3.2, -3.4, v)); c.lookAt(0, 2.0, -7.4); });
export const t14 = takeSalao(23.07, 24.5, 52, (c, t) => { const v = ease(t / 1.43); c.position.set(lerp(1.0, 1.2, v), lerp(2.3, 2.4, v), -4.7); c.lookAt(1.2, 1.15, 1.6); });
export const t15a = takeSalao(24.5, 25.2, 50, (c, t) => { const v = ease(t / 0.7); c.position.set(lerp(-4.6, -4.4, v), lerp(4.0, 3.9, v), lerp(6.4, 6.0, v)); c.lookAt(0.6, 1.4, -3.8); }, (ctx, t, T_) => relogioTela(ctx, T_));
export const t15b = takeSalao(25.2, 26.63, 52, (c, t, S) => { const v = ease(t / 1.43); const p = S.voce.g.position; c.position.set(p.x - 0.22, 1.62, p.z - lerp(0.98, 0.86, v)); c.lookAt(p.x + 0.1, 1.38, p.z); }, (ctx, t, T_) => relogioTela(ctx, T_));
export const t16 = takeSalao(26.63, 28.0, 60, (c, t, S) => {
  /* subjetiva: troca você pelas mãos vermelhas e põe a câmera nos seus olhos; o coração faz a imagem pulsar */
  S.voce.g.visible = false; S.maos.g.visible = true; const T_ = 26.63 + t; S.maos.pose(aplauso(T_ * 3.4 + S.voce.fase, DE_PE));
  const p = S.voce.g.position; const bat = Math.pow(Math.max(0, Math.sin(t * Math.PI * 2 * 1.4)), 8) * 0.012;
  c.position.set(p.x, 1.66 + bat, p.z - 0.05); c.lookAt(p.x, 1.05, p.z - 0.75); c.fov = 60 - bat * 200; });
export const t17 = takeSalao(28.0, 29.43, 36, (c, t, S) => { const v = ease(t / 1.43); c.position.set(lerp(0.45, 0.32, v), 2.3, lerp(-5.6, -5.85, v)); c.lookAt(0.05, 2.05, -7.4); });
export const t18 = takeSalao(29.43, 31.23, 48, (c, t) => { const v = ease(t / 1.8); c.position.set(0, lerp(2.1, 2.0, v), lerp(-2.9, -3.2, v)); c.lookAt(0, 1.85, -7.4); });
export const t19 = takeSalao(31.23, 32.83, 50, (c, t) => { const v = ease(t / 1.6); c.position.set(lerp(3.3, 3.0, v), lerp(4.5, 4.3, v), lerp(8.0, 7.4, v)); c.lookAt(0, 1.2, -4); });

/* Caso bomba-saudade, versão 3: o vídeo inteiro (26,533 s, 14 takes) no modo macio.
   Cortes nos mesmos instantes da referência; nada é lido da pasta referencia. Área segura: ajuste único do palco (PALCO). */
import { THREE, MODO, T, grp, lerp, clamp, ease, easeOut, back, setSeed, rnd, mixPose, FONT } from '../../../nucleo/core.js'; MODO.macio = true;
import { criarPalcoMacio, criarCeu, ambienteInterno, ajustarPalco } from '../../../nucleo/macio.js';
import { blocosDeLegenda, desenharLegenda, carregarFonte } from '../../../nucleo/legenda.js';
import * as Q from '../personagens.js'; import * as K from '../cenarios.js'; import * as A from '../maquina.js';
import { LEGENDA, PALCO, FONTE, FONTE_PLACA, CORTES, TEXTOS } from '../estilo.js';
await carregarFonte(FONTE_PLACA.nome, FONTE_PLACA.url, FONTE_PLACA.peso); await carregarFonte(FONTE.nome, FONTE.url, FONTE.peso);
const DUR = 26.533, V = (x, y, z) => new THREE.Vector3(x, y, z);
const S = criarPalcoMacio(); const { W, H, renderer, camera, ctx, out } = S;
const ENV = await (await fetch('../narracao/envelope.json')).json(); const voz = (t) => { const k = t * ENV.fps, i = Math.floor(k), a = ENV.env[clamp(i, 0, ENV.env.length - 1)] || 0, b = ENV.env[clamp(i + 1, 0, ENV.env.length - 1)] || 0; return lerp(a, b, k - i); };
const BLOCOS = blocosDeLegenda(await (await fetch('../narracao/legenda.txt')).text(), DUR, LEGENDA);
for (const b of BLOCOS) { b.text = b.text.replace('12000', '12.000').replace('3000', '3.000'); const i = b.words.findIndex((w) => w.includes(' ')); if (i >= 0) b.tempos.splice(i + 1, 0, b.tempos[i] + 0.3); }
const soPara = new URLSearchParams(location.search).get('so'); /* prévia de um cenário só, para foto rápida */ const quer = (n) => !soPara || soPara.split(',').includes(n);

/* ---------- luz ---------- */
function sol(cena, ceu, o) { const l = new THREE.DirectionalLight(o.cor || '#fff0d8', o.forca ?? 3.6); l.position.copy(ceu.sol).multiplyScalar(o.dist).add(V(...(o.alvo || [0, 0, 0]))); l.target.position.set(...(o.alvo || [0, 0, 0])); l.castShadow = true; l.shadow.mapSize.set(o.mapa || 3072, o.mapa || 3072); Object.assign(l.shadow.camera, { left: -o.a, right: o.a, top: o.a, bottom: -o.a, near: 1, far: o.dist * 2.2 }); l.shadow.radius = o.raio ?? 4; l.shadow.bias = -0.0004; l.shadow.normalBias = o.a * 0.003; cena.add(l, l.target); cena.environment = ceu.env; cena.environmentIntensity = o.amb ?? 0.9; return l; }
const SOL = [-0.62, 0.62, 0.55];

/* ---------- parque ---------- */
let parque, caio, foneC, cog, brilho, solP; if (quer('parque')) {
  const cN = criarCeu(renderer, { sol: SOL, janela: [-42, 42, -4, 48], cobertura: 0.5, zenite: [0.06, 0.20, 0.60], horizonte: [0.58, 0.77, 0.98] });
  parque = new THREE.Scene(); parque.add(cN.cupula); parque.fog = new THREE.Fog('#b4cfe9', 30, 480); solP = sol(parque, cN, { a: 4.6, dist: 14 });
  const cS = criarCeu(renderer, { sol: SOL, janela: [140, 180, -4, 48], res: [900, 1500], cobertura: 0.42, zenite: [0.05, 0.17, 0.55], horizonte: [0.55, 0.74, 0.97] }), cS2 = criarCeu(renderer, { sol: SOL, janela: [-180, -140, -4, 48], res: [900, 1500], cobertura: 0.42, zenite: [0.05, 0.17, 0.55], horizonte: [0.55, 0.74, 0.97] });
  parque.userData.ceuN = cN.cupula; parque.userData.ceuS = cS.cupula; cS.cupula.material.uniforms.b.value = cS2.cupula.material.uniforms.a.value; cS.cupula.material.fragmentShader = `varying vec3 vD; uniform sampler2D a,b; void main(){ vec3 d=normalize(vD); float az=degrees(atan(d.x,-d.z)), el=degrees(asin(clamp(d.y,-1.0,1.0))); float y=(el+4.0)/52.0; vec3 c=az>0.0?texture2D(a,vec2((az-140.0)/40.0,y)).rgb:texture2D(b,vec2((az+180.0)/40.0,y)).rgb; gl_FragColor=vec4(c,1.0); }`; parque.add(cS.cupula); cS.cupula.visible = false;
  parque.add(K.parque().g); const cd = K.cidadeLonge(); cd.position.set(0, -2, 620); parque.add(cd);
  caio = Q.caio(); caio.position.set(0, 0, 0.075); parque.add(caio); foneC = A.celular('#f4f1ea'); caio.add(foneC.g);
  brilho = new THREE.DirectionalLight('#ff7a22', 0); brilho.position.set(-3, 3.2, 14); parque.add(brilho); cog = A.cogumelo(); parque.add(cog.g); }
/* ---------- casa ---------- */
let casaS, bia, foneB; const coracoes = []; if (quer('casa')) {
  const c = criarCeu(renderer, { sol: [-0.45, 0.62, 0.75], janela: [-10, 10, 20, 40], res: [64, 64] }); casaS = new THREE.Scene(); casaS.add(c.cupula); sol(casaS, c, { a: 3.4, dist: 14, alvo: [0, 0.8, 0.6], forca: 3.3, amb: 0.85 }); casaS.add(K.casa());
  bia = Q.bia(); bia.position.set(0.1, 0, 1.2); bia.rotation.y = 0.12; casaS.add(bia); foneB = A.celular('#ffc531'); bia.add(foneB.g);
  setSeed(9); for (let i = 0; i < 9; i++) { const m = A.coracao(); m.visible = false; casaS.add(m); coracoes.push({ m, dx: [-0.30, 0.24, -0.08, 0.40, -0.44, 0.10, 0.52, -0.2, 0.32][i], at: i * 0.085, k: 0.085 + rnd() * 0.06, f: rnd() * 6 }); } }
/* ---------- galpão ---------- */
let galp, bomba, trena, placa8, painel, restrita; if (quer('galpao')) {
  galp = new THREE.Scene(); galp.background = new THREE.Color('#0e1114'); galp.fog = new THREE.Fog('#39424c', 12, 60); galp.environment = ambienteInterno(renderer, [[[0, 12, 6], [30, 1.6, 1], [5, 4.6, 4]], [[0, 12, -6], [30, 1.6, 1], [3.4, 3.4, 3.4]], [[24, 5, 8], [10, 10, 1], [1.0, 1.4, 2.0]], [[-20, 6, 14], [8, 8, 1], [1.7, 1.35, 1.0]]], [0.055, 0.065, 0.08], [0.09, 0.09, 0.09]); galp.environmentIntensity = 0.85;
  const foco = (c, f, p, a, ang, sombra) => { const l = new THREE.SpotLight(c, f, 45, ang, 0.7, 2); l.position.set(...p); l.target.position.set(...a); if (sombra) { l.castShadow = true; l.shadow.mapSize.set(2048, 2048); l.shadow.radius = 5; l.shadow.bias = -0.0004; l.shadow.normalBias = 0.02; } galp.add(l, l.target); return l; };
  foco('#fff0d6', 270, [-3.5, 6.8, 6], [0.3, 1, 0], 0.85, true); foco('#a9ccff', 120, [9.5, 5, 2.5], [0, 1.5, 0], 0.9); foco('#ffcf94', 95, [0.5, 6.4, -2.6], [0.2, 1.2, -6.5], 1.0);
  galp.add(A.galpao()); bomba = A.bomba({ aberta: true }); bomba.g.position.y = 1.75; galp.add(bomba.g); for (const x of [-2.15, 0.05]) { const c = A.cavalete(); c.position.x = x; galp.add(c); } for (const x of [-1.9, 0.3]) { const c = A.corrente(4.6); c.position.set(x, 2.74, 0); galp.add(c); }
  trena = A.trena(); trena.g.position.set(-4, 0, 1.75); galp.add(trena.g); placa8 = A.placa('8 m', 1.15, 0.64); galp.add(placa8); painel = A.painelPotencia(); painel.g.position.set(-1, 0, 2.7); galp.add(painel.g); restrita = A.etiqueta('PLUTÔNIO'); restrita.position.set(1.14, 1.25, 0.50); restrita.rotation.set(-0.5, 0.05, 0); galp.add(restrita); }
/* ---------- céu do bombardeiro e queda ---------- */
let ceuS, aviao, bombaC, tufosC = [], rastros = [], quedaS, bombaQ, tufosQ = [], riscos = []; if (quer('ceu')) {
  const c = criarCeu(renderer, { sol: [-0.5, 0.72, 0.5], altura: 4.6, base: 1.4, topo: 3.5, cobertura: 0.66, escala: 0.9, passos: 110, janela: [-38, 38, -48, 42], res: [1700, 1900], horizonte: [0.50, 0.71, 0.98], zenite: [0.035, 0.13, 0.46], chao: [0.30, 0.46, 0.66] });
  const nuv = A.texNuvens(renderer); ceuS = new THREE.Scene(); ceuS.add(c.cupula); ceuS.fog = new THREE.Fog('#a9c8ec', 200, 4000); solP = sol(ceuS, c, { a: 30, dist: 80, forca: 3.0, amb: 0.7, raio: 3 }); aviao = A.bombardeiro(); ceuS.add(aviao.g); bombaC = A.bomba(); bombaC.g.scale.setScalar(0.95); ceuS.add(bombaC.g);
  setSeed(41); for (let i = 0; i < 20; i++) { const s = A.tufo(nuv[i % 4], 0.95); ceuS.add(s); tufosC.push({ s, x: rnd() * 900, y: -75 - rnd() * 95, z: -60 - rnd() * 420, k: 70 + rnd() * 100 }); }
  for (let m = 0; m < 8; m++) for (let k = 0; k < 26; k++) { const s = A.tufo(A.texMacia(), 0.4); ceuS.add(s); rastros.push({ s, m, k }); }
  quedaS = new THREE.Scene(); const c2 = c.cupula.clone(); quedaS.add(c2); quedaS.fog = new THREE.FogExp2('#b9d4f0', 0.00017); sol(quedaS, c, { a: 520, dist: 1000, forca: 3.0, amb: 0.7, raio: 2, mapa: 4096 }); quedaS.add(A.cidadeDeCima()); bombaQ = A.bomba(); quedaS.add(bombaQ.g); const lb = new THREE.DirectionalLight('#fff0d8', 0); quedaS.add(lb);
  for (let i = 0; i < 26; i++) { const s = A.tufo(nuv[i % 4], 0.92); s.material.rotation = rnd() * 6; quedaS.add(s); const a = rnd() * 6.28, r = 45 + rnd() * 260; tufosQ.push({ s, x: Math.cos(a) * r + 20, y: 560 + rnd() * 1150, z: Math.sin(a) * r - 30, k: 90 + rnd() * 150 }); }
  const mr = new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.34, depthWrite: false }); for (let i = 0; i < 46; i++) { const m = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.004, 1, 5), mr); quedaS.add(m); const a = rnd() * 6.28, r = 2.2 + rnd() * 7; riscos.push({ m, x: Math.cos(a) * r, z: Math.sin(a) * r, f: rnd(), l: 2.5 + rnd() * 5 }); } }

/* ---------- atuação ---------- */
const PISCA = [0.9, 2.05, 4.9, 6.35, 24.6, 25.9]; const pisca = (t, l = PISCA) => { let k = 0; for (const p of l) k = Math.max(k, 1 - clamp(Math.abs(t - p) / 0.075)); return k; };
const NA_ORELHA = { cab: true, p: [-0.352, -0.155, 0.075], dir: [0.10, 0.98, -0.12], palma: [1, -0.04, 0.10], polo: [-0.9, -0.7, 0.15], f: [0.34, 0.3, 0.3, 0.34], pol: 0.1 };
/* encaixa o celular na mão: centro na palma, tela na direção da palma */
function foneNaMao(F, mao, o = {}) { F.g.scale.setScalar(o.k || 1); F.g.quaternion.copy(mao.g.quaternion); if (o.gira) F.g.rotateZ(o.gira); F.g.position.copy(mao.g.position).add(V(o.x || 0, o.y ?? 0.085, o.z ?? 0.034).applyQuaternion(mao.g.quaternion)); }
/* mão apontando: ponta do indicador em `alvo` */
function apontar(alvo, dir, palma, s) { const y = V(...dir).normalize(), z = V(...palma); z.addScaledVector(y, -z.dot(y)).normalize(); const x = V(0, 0, 0).crossVectors(y, z); const p = alvo.clone().addScaledVector(y, -0.147).addScaledVector(x, s * 0.03); return { p: p.toArray(), dir, palma, polo: [s * 0.7, -0.5, -0.5], f: [0.95, 0.95, 0.9, 0.06], pol: 0.9 }; }
function atuarBia(t) {
  const fala = t > 1.84 && t < 3.12 ? voz(t) : 0, k = ease((t - 2.45) / 0.35), r = Math.sin(t * 1.9);
  const base = { me: { p: [0.2, 0.60, 0.16], dir: [-0.6, 0.1, 0.8], palma: [-0.2, -1, 0], polo: [0.9, -0.3, -0.5], f: 0.35 } }, peito = { me: { p: [0.085, 0.70, 0.185], dir: [-0.95, 0.42, 0.05], palma: [-0.05, 0, -1], polo: [1, -0.6, 0.1], f: 0.12 } }; const me = mixPose(base.me, peito.me, k);
  bia.userData.pose({ quadril: [0.012 * r, 0.5, 0], tronco: [0.02 + 0.01 * Math.sin(t * 2.6), 0.06 * r * 0.5, 0.03 * r], cab: [0.10 + 0.04 * r - 0.05 * k, -0.02 + 0.03 * Math.sin(t * 3.1) * (1 - k) + 0.07 * k, 0.07 + 0.03 * r + 0.09 * k], md: NA_ORELHA, me, olhar: [lerp(0.15, 0.1, k), lerp(0.25, 0.05, k)], palp: Math.max(pisca(t), lerp(0.08, 0.92, ease((t - 2.5) / 0.22) * (1 - 0.0 * t))), palpB: 0.35 * k, sob: [0.4 + 0.4 * k, lerp(0.05, 0.35, k)], boca: [0.056 - fala * 0.012, clamp(fala * 1.15), lerp(0.75, 0.95, k)] });
  const P = bia.userData.p; P.uBal.value.set(0.03 * Math.sin(t * 1.9 - 0.7), 0.012 * Math.sin(t * 1.3)); foneNaMao(foneB, P.RA.m, { gira: 0.0 });
  coracoes.forEach((c) => { const a = t - 2.5 - c.at; c.m.visible = a > 0 && a < 1.5; if (!c.m.visible) return; const q = P.cab.getWorldPosition(V(0, 0, 0)); c.m.position.set(q.x + c.dx * (0.75 + 0.35 * a) + 0.03 * Math.sin(a * 4 + c.f), q.y + 0.2 + a * 0.30 + Math.abs(c.dx) * -0.35, q.z + 0.12 + 0.1 * Math.sin(c.f)); c.m.rotation.set(0, 0.5 * Math.sin(a * 3 + c.f), 0.22 * Math.sin(a * 2.4 + c.f)); c.m.scale.setScalar(c.k * back(a / 0.28) * (1 - ease((a - 1.15) / 0.35))); });
}
const FONE_POV = { c: V(0.0, 0.70, 0.35), n: V(0, 0.80, -0.60).normalize() }; FONE_POV.u = V(0, 0.60, 0.80).normalize();
const NO_COLO = { p: [-0.135, 0.575, 0.165], dir: [0.12, 0.30, 1], palma: [0.05, 1, -0.30], polo: [-0.9, -0.4, -0.5], f: 0.2, pol: 0.1 }; /* celular deitado na palma, tela para ele */
function atuarCaio(t, tk) {
  const r = Math.sin(t * 1.7), bal = Math.sin(t * 3.2) * 0.05; let p = { ...Q.POSE_SENTADO }; const pe = (s, k) => ({ p: [s * 0.095, 0.2 + 0.02 * Math.max(0, k), 0.235 + 0.05 * k], a: [0.12 - k * 0.45, s * 0.14] }); p.pe = pe(1, bal * 10 * 0.5); p.pd = pe(-1, -bal * 10 * 0.5); p.palp = Math.max(0.08, pisca(t)); caio.userData.p.cab.visible = tk !== 2; caio.userData.p.uBal.value.set(0, 0); foneC.g.visible = true;
  if (tk === 0) { const k = ease((t - 2.65) / 0.3); Object.assign(p, { md: NA_ORELHA, tronco: [0.02 + 0.008 * Math.sin(t * 2.4), 0.05, 0], cab: [0.14 + 0.02 * r, -0.04 + 0.035 * Math.sin(t * 2.2) - 0.05 * k, 0.07 + 0.07 * k], olhar: [0.2, 0.25 + 0.15 * k], sob: [0.2 + 0.6 * k, 0.1 + 0.25 * k], boca: [0.055 + 0.008 * k, 0, 0.7 + 0.3 * k] }); }
  if (tk === 1) { const f = t > 5.58 && t < 6.5 ? voz(t) : 0, m = ease((t - 6.5) / 0.28), k = ease((t - 5.4) / 0.25) * (1 - m); const longe = { p: [-0.25, 0.80, 0.27], dir: [0.12, 0.98, 0.06], palma: [0.55, 0.05, -0.8], polo: [-0.9, -0.5, 0], f: [0.4, 0.36, 0.36, 0.4], pol: 0.35 }; /* sai da orelha e olha para o celular, com ideia na cabeça */
    Object.assign(p, { tronco: [0.02 + 0.03 * k, 0.03 - 0.05 * m, 0], cab: [0.10 - 0.34 * m + 0.03 * r, -0.02 + 0.03 * Math.sin(t * 2.4) + 0.05 * f + 0.12 * m, 0.05 + 0.09 * k - 0.02 * m], olhar: [lerp(0.1, -0.5, m), lerp(0.15, -0.35, m)], sob: [lerp(0.35, -0.25, m), lerp(0.2, -0.75, m), 0.9 * m], boca: [0.058 - 0.01 * f + 0.006 * m, clamp(f * 1.1), 0.9, 0.014 * m], palp: Math.max(p.palp, 0.28 * m) }); p.md = m > 0 ? 'mix' : NA_ORELHA;
    if (p.md === 'mix') { caio.userData.pose({ ...p, md: NA_ORELHA }); const M = caio.userData.p.cab.matrixWorld.clone().premultiply(caio.matrixWorld.clone().invert()), n = NA_ORELHA; const a = { p: V(...n.p).applyMatrix4(M).toArray(), dir: V(...n.dir).transformDirection(M).toArray(), palma: V(...n.palma).transformDirection(M).toArray(), polo: n.polo, f: n.f, pol: n.pol }; p.md = mixPose(a, longe, m); p.md.p[0] -= 0.09 * Math.sin(m * Math.PI); } }
  if (tk === 2) { const F = FONE_POV, vai = ease((t - 7.45) / 0.42), volta = ease((t - 8.0) / 0.15); const w = F.c.clone().addScaledVector(F.u, -0.03).addScaledVector(F.n, -0.036).add(V(0.108, 0, 0)); p.me = { p: w.toArray(), dir: [-1, F.u.y * 0.28, F.u.z * 0.28], palma: F.n.toArray(), polo: [1, -0.25, -0.2], f: 0.12, pol: 0.55 };
    const bt = F.c.clone().addScaledVector(F.u, -0.060).addScaledVector(F.n, 0.014 + 0.085 * (1 - vai) + 0.05 * volta).add(V(-0.10 * (1 - vai), -0.03 * (1 - vai), 0)); p.md = apontar(bt, [0.52, 0.10, 0.80], F.n.clone().negate().toArray(), -1); }
  if (tk >= 10) p.md = NO_COLO;
  if (tk === 10) Object.assign(p, { cab: [-0.05, 0.02 - 0.10 * ease((t - 21.7) / 0.4), 0], tronco: [lerp(0.02, -0.05, ease((t - 21.64) / 0.2)), 0, 0], sob: [1, 0.6], boca: [0.03, 0.4, -0.2] });
  if (tk === 11) { const k = ease((t - 22.6) / 0.35); Object.assign(p, { tronco: [0.03 + 0.05 * k, 0, 0], cab: [0.02, 0.0 + 0.10 * k, 0.03 * k], md: { ...NO_COLO, p: [-0.135, 0.63 - 0.055 * ease((t - 22.75) / 0.25), 0.165] }, sob: [0.15, 1.0], olhar: [0, lerp(0.3, -0.1, k)], palpInc: 0.42, palp: Math.max(p.palp, 0.10 + 0.08 * k), boca: [0.045, lerp(0.35, 0, ease((t - 22.55) / 0.2)), -0.9] }); caio.userData.p.uBal.value.set(0, 0); }
  if (tk === 12) { const u = clamp((t - 23.0) / 0.767), tr = Math.sin(t * 34) * 0.004; Object.assign(p, { tronco: [0.08, 0, 0], cab: [0.0 + tr, 0.07, 0.04], sob: [0.2, 1.15], olhar: [0, 0.05], palpInc: 0.5, palp: 0.17, palpB: 0.25, boca: [0.046 + tr, 0, -1.05 + tr * 10], lagrima: 0.12 + u * 0.95 }); }
  if (tk === 13) { const k = ease((t - 23.82) / 0.42), tap = ease((t - 25.0) / 0.3) * (1 - ease((t - 25.55) / 0.3)); const c = V(-0.246, 0.868 + 0.004 * Math.sin(t * 2), 0.268), n = V(-0.06, 0.09, 1).normalize(), u = V(0.05, 1, -0.09).normalize(); const w = c.clone().addScaledVector(u, -0.118).addScaledVector(n, -0.04).add(V(-0.008, 0, 0)); const mo = { p: w.toArray(), dir: [0.17, 1, -0.09], palma: n.toArray(), polo: [-0.9, -0.6, -0.1], f: [0.3, 0.28, 0.28, 0.3], pol: 0.05 }; p.md = mixPose({ ...p.md, f: [0.2, 0.2, 0.2, 0.2] }, mo, k);
    Object.assign(p, { tronco: [0.02, -0.2 * tap, 0], cab: [lerp(0, -0.06, k) + 0.04 * Math.sin(t * 1.9), 0.05 * (1 - k) + 0.02 * Math.sin(t * 2.7) + 0.035 * voz(t) * k, lerp(0.02, 0.09, k) + 0.02 * r], sob: [lerp(0.6, 0.45, k), lerp(0.8, 0.12, k)], olhar: [lerp(0, 0.05, k) - 0.5 * tap, 0.05 - 0.25 * tap], boca: [lerp(0.045, 0.066, k), 0.42 * k * (1 - 0.5 * tap), lerp(-0.7, 1, k)], palpB: 0.2 * k });
    if (tap > 0) { const bt = c.clone().addScaledVector(u, -0.062).addScaledVector(n, 0.031 + 0.05 * (1 - ease((t - 25.12) / 0.16)) + 0.05 * ease((t - 25.42) / 0.14)); p.me = mixPose({ ...p.me, f: [0.22, 0.22, 0.22, 0.22], pol: 0.4 }, apontar(bt, [-0.93, 0.28, 0.12], [-0.06, 0.05, -1], 1), tap); } }
  caio.userData.pose(p); const P = caio.userData.p;
  if (tk === 2) { const F = FONE_POV; foneC.g.scale.setScalar(1); foneC.g.position.copy(F.c); foneC.g.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(V(0, 0, 0).crossVectors(F.u, F.n), F.u, F.n)); }
  else if (tk === 0 || tk === 1 || tk >= 10) foneNaMao(foneC, P.RA.m, tk === 13 ? { k: 1.18, y: 0.128, z: 0.042, gira: 0.12 * ease((t - 23.82) / 0.42) } : {});
  A.desenharTela(foneC, tk === 2 ? (t < 7.96 ? 'app' : 'enviado') : tk === 13 ? (t < 25.36 ? 'compartilhar' : 'mandado') : tk === 11 || tk === 12 ? 'fim' : 'ligacao', tk === 2 ? { aperto: Math.round(clamp(1 - Math.abs(t - 7.9) / 0.07) * 4) / 4 } : tk === 13 ? { aperto: t > 25.28 } : { nome: 'Bia', cor: '#ee5348' });
}

/* ---------- câmera ---------- */
const suave = (t, a, b) => ease((t - a) / (b - a));
function cam(p, l, fov, perto = 0.05, longe = 900) { camera.clearViewOffset(); camera.fov = fov; camera.near = perto; camera.far = longe; camera.aspect = W / H; camera.position.copy(p); camera.lookAt(l); camera.updateProjectionMatrix(); ajustarPalco(camera, W, H, PALCO); return p.distanceTo(l); }
const entre = (t, a, b, p0, l0, p1, l1, f0, f1 = f0) => { const k = suave(t, a, b), m = 0.004; return { p: V(...p0).lerp(V(...p1), k).add(V(Math.sin(t * 1.3) * m, Math.sin(t * 1.9) * m, 0)), l: V(...l0).lerp(V(...l1), k), f: lerp(f0, f1, k) }; };

/* ---------- textos na tela ---------- */
const fmt = (n) => Math.round(n).toLocaleString('pt-BR');
function visor(rotulo, valor, u) { if (u <= 0) return; const e = W / 1080, k = back(u); ctx.save(); ctx.translate(505 * e, 306 * e); ctx.scale(k * e, k * e); ctx.font = `800 62px ${FONT}`; const lv = ctx.measureText(valor).width; ctx.font = `800 34px ${FONT}`; const lr = ctx.measureText(rotulo).width, L = lv + lr + 96; ctx.fillStyle = 'rgba(14,17,22,0.84)'; ctx.beginPath(); ctx.roundRect(-L / 2, -52, L, 104, 26); ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = '#ffd21f'; ctx.stroke(); ctx.textBaseline = 'middle'; ctx.textAlign = 'left'; ctx.fillStyle = '#ffd21f'; ctx.fillText(rotulo, -L / 2 + 34, 3); ctx.textAlign = 'right'; ctx.fillStyle = '#fff'; ctx.font = `800 62px ${FONT}`; ctx.fillText(valor, L / 2 - 34, 5); ctx.restore(); }

/* ---------- quadro ---------- */
const take = (t) => { let k = 0; for (let i = 0; i < CORTES.length - 1; i++) if (t >= CORTES[i] - 1e-4) k = i; return k; };
const AR = { exp: 0.86, aoRaio: 0.12, brilho: 0.14, limiar: 1.6, sat: 1.12 };
function parqueLado(sul) { parque.userData.ceuN.visible = !sul; parque.userData.ceuS.visible = sul; }
let hud = null;
function desenhar(t) {
  const tk = take(t); hud = null; K.VENTO.value = t; if (cog) cog.g.visible = tk === 10;
  if (tk === 0) { const h2 = H / 2; ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H);
    const meia = (p, l, f) => { camera.clearViewOffset(); camera.fov = f; camera.near = 0.05; camera.far = 900; camera.aspect = W / h2; camera.position.copy(p); camera.lookAt(l); camera.updateProjectionMatrix(); camera.setViewOffset(W, h2, 35 * W / 1080, 0, W, h2); return p.distanceTo(l); };
    if (casaS) { atuarBia(t); const c = entre(t, 0, 3.967, [-0.62, 1.24, 3.95], [-0.03, 1.15, 1.2], [-0.5, 1.22, 3.72], [-0.02, 1.16, 1.2], 31); const d = meia(c.p, c.l, c.f); casaS.updateMatrixWorld(true); S.quadro(casaS, { ...AR, x: 0, y: 0, w: W, h: h2, abre: 20, foco: d - 0.15, exp: 0.8 }); }
    if (parque) { parqueLado(false); atuarCaio(t, 0); const c = entre(t, 0, 3.967, [-0.98, 1.14, 2.84], [0.05, 0.815, 0.05], [-0.86, 1.12, 2.66], [0.05, 0.82, 0.05], 31); const d = meia(c.p, c.l, c.f); parque.updateMatrixWorld(true); S.quadro(parque, { ...AR, x: 0, y: h2, w: W, h: h2, abre: 20, foco: d - 0.15 }); }
    ctx.fillStyle = '#fff'; ctx.fillRect(0, h2 - 4 * W / 1080, W, 8 * W / 1080);
  } else if ((tk <= 2 || tk >= 10) && parque) { atuarCaio(t, tk); parqueLado(tk === 10); const id = t - 21.62; brilho.intensity = tk === 11 || tk === 12 ? 3.4 * Math.exp(-(t - 22.5) / 1.6) : tk === 10 ? 1.5 : 0; let c, o = { ...AR, abre: 24 };
    if (tk === 1) c = entre(t, 3.967, 7.1, [-0.74, 1.16, 2.52], [0.0, 0.915, 0.08], [-0.52, 1.14, 2.40], [-0.075, 0.92, 0.08], 32);
    if (tk === 2) { c = entre(t, 7.1, 8.167, [0.0, 1.13, 0.10], [0.0, 0.70, 0.385], [0.0, 1.11, 0.11], [0.0, 0.70, 0.385], 36); o.abre = 9; }
    if (tk === 10) { const sac = 0.02 * Math.exp(-Math.max(0, id - 0.05) / 0.3) * (id > 0 ? 1 : 0); c = entre(t, 21.567, 22.533, [0.30, 1.32, -3.0], [0.12, 1.62, 8], [0.28, 1.31, -2.85], [0.12, 1.64, 8], 40); c.p.y += sac * Math.sin(t * 70); c.p.x += sac * Math.sin(t * 57); o.foco = 2.6; o.abre = 10; }
    if (tk === 11) c = entre(t, 22.533, 23.0, [0.14, 1.06, 2.52], [0.02, 0.93, 0.05], [0.12, 1.06, 2.40], [0.02, 0.94, 0.05], 33);
    if (tk === 12) c = entre(t, 23.0, 23.767, [0.06, 1.12, 1.98], [0.0, 0.985, 0.08], [0.04, 1.12, 1.80], [0.0, 1.0, 0.08], 32);
    if (tk === 13) c = entre(t, 23.767, 26.4, [-0.12, 1.08, 2.66], [-0.05, 0.895, 0.05], [-0.10, 1.07, 2.46], [-0.06, 0.905, 0.05], 33);
    const d = cam(c.p, c.l, c.f, 0.04, 2500); if (tk === 10) cog.set(id, V(40, -24, 900), 205, camera); else cog.g.visible = false;
    if (!o.foco) o.foco = tk === 2 ? d : d - 0.2; parque.updateMatrixWorld(true); S.quadro(parque, o);
    if (tk === 10) { const a = id < 0 ? 0 : Math.exp(-id / 0.17); if (a > 0.01) { ctx.fillStyle = `rgba(255,248,226,${Math.min(1, a * 1.15)})`; ctx.fillRect(0, 0, W, H); } }
  } else if (tk >= 3 && tk <= 7 && galp) { let c, o = { exp: 0.82, aoRaio: 0.3, brilho: 0.12, limiar: 1.8, sat: 1.12, abre: 22 };
    trena.g.visible = placa8.visible = tk === 4; painel.g.visible = tk === 5; restrita.visible = tk === 7;
    const ab = ease((t - 13.42) / 0.62); bomba.tampa.rotation.x = -2.15 * (tk >= 6 ? ab + 0.03 * Math.sin(clamp((t - 14.04) / 0.3) * Math.PI) : 0); bomba.nucleo.visible = true; bomba.luz.intensity = tk === 7 ? 1.5 : 0.8 * ab; bomba.estagios.forEach((e, i) => { const a = t - [14.19, 14.45, 14.70][i], k = tk < 6 ? 0 : clamp(a / 0.07); e.mc.emissiveIntensity = k * (0.55 + 1.1 * Math.exp(-Math.max(0, a) / 0.14)); e.mc.color.set('#49515c').lerp(new THREE.Color('#ff7a28'), k); e.d.scale.setScalar(1 + 0.22 * Math.exp(-Math.max(0, a) / 0.09) * k); }); const pul = 0.5 + 0.5 * Math.sin((t - 14.9) * 7); bomba.nucleo.userData.mat.emissiveIntensity = 0.55 + 0.35 * pul; bomba.halo.scale.setScalar(0.95 + 0.18 * pul); bomba.halo.material.opacity = 0.42;
    if (tk === 3) c = entre(t, 8.167, 9.9, [5.2, 2.5, 7.2], [0.9, 1.65, 0], [-0.62, 1.98, 7.1], [-0.68, 1.66, 0], 43, 40);
    if (tk === 4) { const e = easeOut((t - 10.44) / 0.62); trena.ext(8 * e); placa8.position.set(3.35, 0.95, 2.6); placa8.rotation.set(0, 0.42, 0); placa8.scale.setScalar(Math.max(0.001, back((t - 10.92) / 0.26))); c = entre(t, 10.433, 11.7, [9.6, 2.9, 6.7], [0.75, 1.2, 0.6], [9.2, 2.7, 6.4], [0.85, 1.2, 0.6], 42); o.foco = 7.6; o.abre = 16; }
    if (tk === 5) { const k = clamp((t - 11.95) / 0.5), mt = 50 * back(k) * (k > 0 ? 1 : 0); painel.set(t < 11.95 ? 0 : k < 1 ? Math.min(52, mt) : 50 + 0.35 * Math.sin(t * 38), t > 12.4 ? 0.35 + 0.65 * (Math.sin(t * 15) > 0 ? 1 : 0) : 0); c = entre(t, 11.7, 13.4, [-0.35, 2.1, 7.5], [-1.0, 1.46, 2.8], [-0.7, 2.0, 6.75], [-1.0, 1.5, 2.8], 36); }
    if (tk === 6) { c = entre(t, 13.4, 14.9, [3.9, 2.55, 7.6], [1.95, 1.85, 0], [3.3, 2.35, 6.7], [2.05, 1.8, 0], 42); }
    if (tk === 7) c = entre(t, 14.9, 16.433, [2.2, 2.35, 4.7], [1.30, 1.72, 0], [1.40, 2.08, 3.45], [1.13, 1.66, 0], 40);
    const d = cam(c.p, c.l, c.f, 0.08, 90); if (!o.foco) o.foco = d - 0.5; galp.updateMatrixWorld(true); S.quadro(galp, o);
  } else if (tk === 8 && ceuS) { const VEL = 95, x0 = VEL * (t - 16.433), pa = V(x0, 0.5 * Math.sin(t * 1.1), 0); aviao.g.position.copy(pa); aviao.g.rotation.set(0.012 * Math.sin(t * 1.7), 0, 0); aviao.abrir(back((t - 16.45) / 0.34)); const TL = 16.8, a = Math.max(0, t - TL); const y = -0.95 - 0.5 * 7.6 * a * a - 2.4 * a; bombaC.g.visible = t > 16.56; bombaC.g.position.set(x0 + 1.0 - 0.9 * a * a, pa.y + y, 0); bombaC.g.rotation.set(0.3 * a, 0, -Math.min(0.95, 0.42 * a * a * 0.6));
    for (const n of tufosC) { let x = ((n.x - x0 * 0.0 - (x0 - 0)) % 900 + 900) % 900 - 450; n.s.position.set(x0 + x, n.y, n.z); n.s.scale.set(n.k * 1.35, n.k, 1); }
    for (const r of rastros) { const id = 0.03 + r.k * 0.045, m = aviao.motores[r.m]; r.s.position.set(pa.x + m.x - VEL * id, pa.y + m.y + id * 0.4, m.z); const k = 1.0 + id * 3.0; r.s.scale.set(k * 5.5, k, 1); r.s.material.opacity = 0.30 * (1 - r.k / 26) * clamp(r.k / 3); }
    const u = ease((t - 16.95) / 1.7), v = ease((t - 16.433) / 0.6); const p = pa.clone().add(V(lerp(lerp(9, 7, v), 15, u), lerp(-7.5, -11, u), lerp(lerp(21, 19.5, v), 98, u))), l = pa.clone().add(V(lerp(1.6, 0.6, u), lerp(-3.1, -11.5, u), 0)); l.lerp(V(l.x, bombaC.g.position.y, 0), 0.5 * u); const d = cam(p, l, lerp(40, 40, u), 0.5, 9000); ceuS.updateMatrixWorld(true); S.quadro(ceuS, { exp: 0.78, ao: 0.8, aoRaio: 0.6, brilho: 0.1, limiar: 1.8, sat: 1.12, foco: d, abre: 0 });
    hud = () => visor(TEXTOS.altitude, fmt(t < 18.06 ? lerp(8100, 11950, ease((t - 17.35) / 0.7)) : lerp(11950, 12000, clamp((t - 18.06) / 0.1))) + ' m', (t - 17.3) / 0.25);
  } else if (tk === 9 && quedaS) { const h = (21.6 - t) * 833 + 12, tr = 0.012 + 0.03 * clamp((t - 20.7) / 0.8); const g = (t - 19.333) * 0.5; bombaQ.g.position.set(0, h, 0); const ang = lerp(0.95, 1.22, suave(t, 19.333, 21.5)); bombaQ.g.rotation.set(0, 0, 0); bombaQ.g.quaternion.setFromEuler(new THREE.Euler(0, -0.55, 0)).multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(0, 0, -ang))).multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(1.15 + g * 0.35, 0, 0)));
    for (const n of tufosQ) { n.s.position.set(n.x, n.y, n.z); n.s.scale.set(n.k * 1.3, n.k, 1); n.s.material.opacity = 0.9 * clamp((camera.position.distanceTo(n.s.position) - 30) / 60); n.s.visible = n.y < h + 60; } for (const r of riscos) { r.m.position.set(r.x, h + (((r.f + (t - 19.333) * 3.1) % 1) - 0.45) * 26, r.z); r.m.scale.set(1, r.l, 1); }
    const p = V(1.8 + tr * Math.sin(t * 61), h + 7.2 + tr * Math.sin(t * 73), 11.4 - 0.8 * suave(t, 19.333, 21.5)), l = V(0.45, h - 1.15, -0.6); const d = cam(p, l, 46, 4, 40000); quedaS.updateMatrixWorld(true); S.quadro(quedaS, { exp: 0.74, ao: 0.7, aoRaio: 0.3, brilho: 0.08, limiar: 2, sat: 1.12, foco: d, abre: 0 });
    hud = () => visor(TEXTOS.velocidade, fmt(lerp(900, 3000, ease((t - 19.36) / 0.42))) + ' km/h', (t - 19.345) / 0.2);
  }
}
/* rastro de movimento: média de quadros vizinhos nos planos rápidos */
const soma = document.createElement('canvas'); soma.width = W; soma.height = H; const sx = soma.getContext('2d');
window.frame = (t) => {
  desenhar(t); const letreiro = hud;
  if (take(t) === 9) { const n = 8; sx.globalAlpha = 1; sx.drawImage(out, 0, 0); for (let i = 1; i < n; i++) { const q = t + i / n / 120; if (take(q) !== 9) break; desenhar(q); sx.globalAlpha = 1 / (i + 1); sx.drawImage(out, 0, 0); } ctx.drawImage(soma, 0, 0); }
  if (letreiro) letreiro(); desenharLegenda(ctx, W, H, BLOCOS, t, LEGENDA); return out.toDataURL('image/jpeg', 0.94);
};
window.READY = true;

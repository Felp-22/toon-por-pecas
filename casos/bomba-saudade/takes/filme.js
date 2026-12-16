/* Caso bomba-saudade: o vídeo inteiro (26,533 s, 14 takes) em cinco cenários próprios
   (parque do Caio, casa da Bia, arsenal, céu do bombardeiro, queda sobre a cidade).
   Cortes nos mesmos instantes da referência; nada é lido da pasta referencia. */
import { THREE, T, B, box, cyl, sph, capsule, grp, plane, ctex, lerp, clamp, ease, easeOut, easeIn, back, camKeys, aplicarEstilo, setSeed, rnd, FONT } from '../../../nucleo/core.js';
import { criarPalco } from '../../../nucleo/palco.js';
import { blocosDeLegenda, desenharLegenda, carregarFonte } from '../../../nucleo/legenda.js';
import * as A from '../pecas.js';
import { PALETA as C, TOON, LEGENDA, FONTE, FONTE_PLACA, CORTES, TEXTOS } from '../estilo.js';

aplicarEstilo(TOON);
await carregarFonte(FONTE_PLACA.nome, FONTE_PLACA.url, FONTE_PLACA.peso);
await carregarFonte(FONTE.nome, FONTE.url, FONTE.peso);
const DUR = 26.533;
const { W, H, renderer, ctx, out, camera } = criarPalco({ fov: 42, perto: 0.04, longe: 1200 });
const legendaTxt = await (await fetch('../narracao/legenda.txt')).text();
const ENV = await (await fetch('../narracao/envelope.json')).json();
const voz = (t) => { const k = Math.floor(t * ENV.fps); return ENV.env[Math.max(0, Math.min(ENV.env.length - 1, k))] || 0; };
const BLOCOS = blocosDeLegenda(legendaTxt, DUR, LEGENDA);
for (const b of BLOCOS) b.text = b.text.replace('12000', '12.000').replace('3000', '3.000'); /* o núcleo tira o ponto do número */
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const P0 = A.POSE_EM_PE, PS = A.POSE_SENTADO;

function luzes(scene, o) {
  scene.add(new THREE.HemisphereLight(o.ceu || '#eaf4ff', o.chao || '#6b7a45', o.hemi ?? 1.45));
  const sol = new THREE.DirectionalLight(o.cor || '#fff3df', o.forca ?? 2.3); sol.position.set(...o.pos); sol.target.position.set(...(o.alvo || [0, 0, 0]));
  if (o.sombra) { sol.castShadow = true; sol.shadow.mapSize.set(4096, 4096); const s = o.sombra; Object.assign(sol.shadow.camera, { left: -s, right: s, top: s, bottom: -s, near: 1, far: o.longe || 120 }); sol.shadow.bias = -0.0005; sol.shadow.normalBias = 0.02; }
  scene.add(sol, sol.target); return sol;
}
/* texturas de fumaça e nuvem (tufos macios em 3 tons) */
const TUF_NUVEM = [1, 2, 3, 4].map((s) => A.texTufo(s, ['#ffffff', '#edf2fa', '#c3d0e2'], { contorno: 'rgba(110,130,165,0.55)' }));
const TUF_FUMO = [11, 12, 13, 14, 15].map((s) => A.texTufo(s));
const TUF_RASTRO = [21, 22].map((s) => A.texTufo(s, ['#ffffff', '#f1f4f8', '#d4dbe6'], { contorno: 'rgba(150,160,180,0.35)', blur: 3 }));

/* ================= PARQUE (Caio) ================= */
setSeed(11);
const parque = new THREE.Scene(); parque.fog = new THREE.Fog('#d6e7f6', 90, 2600);
parque.add(A.ceu());
const solParque = luzes(parque, { pos: [-14, 26, 20], alvo: [0, 0, 0], sombra: 16 });
const brilhoBomba = new THREE.DirectionalLight('#ff8a2a', 0); brilhoBomba.position.set(0, 6, 60); parque.add(brilhoBomba);
parque.add(A.chao(900, C.grama, C.gramaPinta, 150, { n: 2600, rmax: 4 }));
{ const cam1 = ctex(256, 256, (x, w, h) => { x.fillStyle = C.caminho; x.fillRect(0, 0, w, h); for (let i = 0; i < 500; i++) { x.fillStyle = C.caminhoPinta[i % 2]; x.fillRect(rnd() * w, rnd() * h, 3, 3); } }, { rep: [24, 1] });
  plane(70, 1.8, T('#ffffff', { map: cam1 }), { parent: parque, pos: [0, 0.012, 1.6], rot: [-Math.PI / 2, 0, 0] }); }
const bancoG = A.banco(); parque.add(bancoG);
const posteG = A.poste(); posteG.position.set(1.4, 0, 0.3); parque.add(posteG);
for (const [x, z, h, s] of [[-2.6, -1.2, 3, 1.1], [4.5, -2.5, 3.4, 1.2], [-6, 3, 3, 1], [7, 6, 3.3, 1.2], [-9, -6, 3.4, 1.3], [10, -8, 3, 1], [-4, -9, 3.6, 1.3], [3, -12, 3.2, 1.1], [13, 1, 3, 1.1], [-13, 0, 3.2, 1.2]]) { const a = A.arvore(h, s); a.position.set(x, 0, z); a.rotation.y = rnd() * 6; parque.add(a); }
parque.add(A.floresta(260, 28, 95, (x, z) => z > 20 && Math.abs(x) < 70));
/* cidade da Bia no horizonte (+z) */
const cidadeLonge = A.cidade(70, 260); cidadeLonge.position.set(0, 0, 1250); parque.add(cidadeLonge);
for (let i = 0; i < 12; i++) { const n = A.nuvemTufos(TUF_NUVEM, 6, 60); const a = rnd() * Math.PI * 2, r = 900 + rnd() * 900; n.position.set(Math.cos(a) * r, 220 + rnd() * 260, Math.sin(a) * r); parque.add(n); }
const caio = A.caio(); caio.position.set(0, 0.02, 0.08); parque.add(caio);
const PC = caio.userData.p;
const foneCaio = A.celular(); PC.RA.mao.add(foneCaio.g); foneCaio.g.position.set(0, -0.075, 0.045); foneCaio.g.rotation.set(0, Math.PI / 2, 0);
A.desenharTela(foneCaio, 'ligacao', { nome: 'Bia', inicial: 'B', corAvatar: C.biaSueter, tempo: '02:14' });
const COG = A.cogumelo(TUF_FUMO); COG.g.position.set(0, 0, 1150); COG.g.scale.setScalar(1.7); parque.add(COG.g);

/* ================= CASA (Bia) ================= */
setSeed(21);
const casaS = new THREE.Scene(); casaS.fog = new THREE.Fog('#d6e7f6', 60, 600);
casaS.add(A.ceu());
luzes(casaS, { pos: [10, 22, 18], alvo: [0, 0, 0], sombra: 8 });
casaS.add(A.chao(400, C.grama, C.gramaPinta, 70, { n: 2600, rmax: 4 }));
const calcada = box(12, 0.05, 1.6, C.caminho, { pos: [0, 0.02, 2.2], r: 0.01 }); casaS.add(calcada);
const casaG = A.casa(); casaG.scale.setScalar(0.55); casaS.add(casaG);
for (const [x, z] of [[-5.5, -1], [5.2, -1.5], [-8, -4]]) { const a = A.arvore(3, 1.1); a.position.set(x, 0, z); casaS.add(a); }
const biaG = A.bia(); biaG.position.set(-0.25, 0, 0.95); biaG.rotation.y = 0.35; casaS.add(biaG);
const PB = biaG.userData.p;
const foneBia = A.celular(); PB.RA.mao.add(foneBia.g); foneBia.g.position.set(0, -0.075, 0.045); foneBia.g.rotation.set(0, Math.PI / 2, 0);
A.desenharTela(foneBia, 'ligacao', { nome: 'Caio', inicial: 'C', corAvatar: C.caioMoletom, tempo: '02:14' });
const TEX_COR = A.texCoracao();
const coracoes = []; for (let i = 0; i < 5; i++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: TEX_COR, transparent: true, depthWrite: false, fog: false })); s.visible = false; casaS.add(s); coracoes.push({ s, dx: (i - 2) * 0.16 + (rnd() - 0.5) * 0.06, atraso: i * 0.07, k: 0.13 + rnd() * 0.06 }); }

/* ================= ARSENAL ================= */
setSeed(31);
const arsS = new THREE.Scene(); arsS.background = new THREE.Color('#2a3038');
luzes(arsS, { ceu: '#e9eef5', chao: '#4a4f57', hemi: 1.3, cor: '#fff8ea', forca: 1.8, pos: [6, 16, 12], alvo: [0, 0, 0], sombra: 10, longe: 60 });
const ARS = A.arsenal(); arsS.add(ARS.g);
const bercoG = A.berco(); arsS.add(bercoG);
const BOMBA = A.bomba({ aberta: true }); BOMBA.g.position.set(0, 1.6, 0); arsS.add(BOMBA.g);
const TRENA = A.trena(8); TRENA.g.position.set(-4.16, 0.03, 1.35); TRENA.g.scale.setScalar(1); arsS.add(TRENA.g);
TRENA.g.children.forEach(() => {});
const placa8 = A.placa([[TEXTOS.comprimento, 0.5, 0.75]], 0.9, 0.5, { fundo: C.trena }); arsS.add(placa8); placa8.visible = false;
const CONS = A.consolePotencia(); CONS.g.position.set(4.2, 0, 2.6); CONS.g.rotation.y = -0.35; arsS.add(CONS.g);
const placaRad = A.placa([[TEXTOS.perigo, 0.6, 0.32], [TEXTOS.perigo2, 0.86, 0.13, 600]], 0.9, 0.9, { fundo: C.placaPerigo, haste: 0.7, desenho: (x, W2, H2) => { x.fillStyle = '#18181d'; const cx = W2 / 2, cy = H2 * 0.28, r = H2 * 0.18; for (let i = 0; i < 3; i++) { x.beginPath(); x.moveTo(cx, cy); x.arc(cx, cy, r, -Math.PI / 2 + i * 2.094 - 0.52, -Math.PI / 2 + i * 2.094 + 0.52); x.fill(); } x.beginPath(); x.arc(cx, cy, r * 0.22, 0, 7); x.fill(); } });
placaRad.position.set(1.45, 0.95, 1.95); placaRad.rotation.y = -0.25; arsS.add(placaRad);
/* gancho da ponte rolante que tira a tampa */
const cabo = cyl(0.025, 0.025, 1, C.preto, { out: false }); arsS.add(cabo);
const gancho = grp(arsS); box(0.5, 0.25, 0.3, C.ponteEsc, { parent: gancho, r: 0.05 }); cyl(0.04, 0.04, 0.4, C.acoEsc, { parent: gancho, pos: [0, -0.3, 0] });
const ESTAGIO_T = [14.19, 14.45, 14.7];

/* ================= CÉU (bombardeiro) ================= */
setSeed(41);
const ceuS = new THREE.Scene(); ceuS.fog = new THREE.Fog('#cfe2f6', 400, 3200);
const ceuEsfera = A.ceu([C.ceuAlto, C.ceuMeio, C.ceuBaixo]); ceuS.add(ceuEsfera);
luzes(ceuS, { ceu: '#eef6ff', chao: '#9fb3c8', hemi: 1.5, pos: [-30, 60, 40], alvo: [0, 0, 0], sombra: 30, longe: 200 });
const AV = A.bombardeiro(); ceuS.add(AV.g);
const bombaCeu = A.bomba({ inscricoes: false }); bombaCeu.g.scale.setScalar(0.5); ceuS.add(bombaCeu.g);
for (let i = 0; i < 70; i++) { const s = A.tufo(TUF_NUVEM[i % 4], { rot: rnd() }); const k = 160 + rnd() * 220; s.scale.set(k * 1.4, k, 1); s.position.set(-900 + rnd() * 2600, -260 - rnd() * 60, -1400 + rnd() * 2200); ceuS.add(s); }
for (let i = 0; i < 8; i++) { const n = A.nuvemTufos(TUF_NUVEM, 5, 70); n.position.set(-400 + rnd() * 1800, -40 + rnd() * 120, -1500 - rnd() * 500); ceuS.add(n); }
const rastros = []; for (let m = 0; m < 4; m++) for (let k = 0; k < 40; k++) { const s = A.tufo(TUF_RASTRO[k % 2], { rot: rnd() * 6 }); ceuS.add(s); rastros.push({ s, m, k }); }
const VEL_AV = 70;
const posAviao = (t) => V(VEL_AV * (t - 16.433), 0, 0);
const T_LARGA = 16.76;
const MOT = AV.motores.map((p) => p.clone());
function bombaNoCeu(t) {
  const base = posAviao(Math.min(t, T_LARGA)).add(V(-0.5, -1.0, 0));
  if (t <= T_LARGA) return { p: base, inc: 0 };
  const a = t - T_LARGA; return { p: base.add(V(VEL_AV * a - 6 * a * a, -0.5 * 9.8 * a * a, 0)), inc: -Math.min(1.2, a * 0.6) };
}

/* ================= QUEDA (vista de cima) ================= */
setSeed(51);
const quedaS = new THREE.Scene(); quedaS.fog = new THREE.Fog('#d8e6f2', 800, 5200); quedaS.background = new THREE.Color('#d8e6f2');
luzes(quedaS, { ceu: '#eef6ff', chao: '#7a8f5a', hemi: 1.5, pos: [-20, 60, 30] });
const terr = A.terreno(7000); quedaS.add(terr);
const fundoTerra = plane(60000, 60000, new THREE.MeshBasicMaterial({ color: C.camposA }), { pos: [0, -2, 0], rot: [-Math.PI / 2, 0, 0] }); quedaS.add(fundoTerra);
const cidadeAlvo = A.cidadeQuadras(8, 8, 60, 14); cidadeAlvo.position.set(0, 0, 0); quedaS.add(cidadeAlvo);
const bombaQ = A.bomba({ inscricoes: true }); quedaS.add(bombaQ.g); bombaQ.g.rotation.z = -Math.PI / 2; /* ponta para baixo */
const nuvensQ = []; for (let i = 0; i < 34; i++) { const s = A.tufo(TUF_NUVEM[i % 4], { rot: rnd() * 6, fog: false }); const k = 60 + rnd() * 90; s.scale.set(k * 1.3, k, 1); s.position.set((rnd() - 0.5) * 360, 700 + rnd() * 2600, (rnd() - 0.5) * 360); quedaS.add(s); nuvensQ.push(s); }
const altBomba = (t) => { const u = (t - 19.333) / (21.567 - 19.333); return 3600 * Math.pow(1 - clamp(u), 1.6) + 12; };
const altCam = (t) => t < 20.9 ? altBomba(t) + 18 : lerp(altBomba(20.9) + 18, altBomba(20.9) + 18 - 60, easeOut((t - 20.9) / 0.6));

/* ================= atuação ================= */
/* braço com o celular no ouvido (o fone já fica na mão direita) */
const ORELHA = [2.3, 0.45, 1.0, 0];
function atuarBia(t) {
  const pose = { ...P0, ra: ORELHA, la: [0.25, 0.18, 1.0, 0.6], maoD: 0.7, maoE: 0.2, boca: 'sorriso', sob: 0.25, cab: [0.15, 0.05, -0.15], olhar: [0.1, 0.1] };
  /* fala "estou com saudade" (1,87 a 3,10): boca pela voz, olhos semicerrados de carinho */
  if (t > 1.85 && t < 3.15) { pose.boca = 'neutra'; pose.abre = voz(t) * 0.9; }
  if (t > 2.6) { const k = ease((t - 2.6) / 0.3); pose.olhos = 1 - 0.45 * k; pose.cab = [0.15, 0.05, -0.15 - 0.12 * k]; pose.la = [0.25 + 0.6 * k, 0.1, 1.9 * k + 1.0 * (1 - k), 0.6]; }
  biaG.userData.pose(pose);
}
function atuarCaio(t, take) {
  const pose = { ...PS, ra: ORELHA, maoD: 0.7, boca: 'sorriso', sob: 0.1, cab: [0, 0.05, 0.08], olhar: [0.2, 0.1] };
  foneCaio.g.visible = true;
  if (take === 0) { pose.cab = [0, 0.05 + 0.03 * Math.sin(t * 2), 0.1]; pose.olhar = [0.3, 0.2]; if (t > 2.65) { pose.sob = 0.4; pose.olhos = 0.7; } }
  if (take === 1) {
    pose.sob = 0.35; pose.olhar = [0, 0.1]; pose.cab = [0.08, 0.04, 0.12];
    /* responde "eu também" (5,63 a 6,46) */
    if (t > 5.6 && t < 6.5) { pose.boca = 'neutra'; pose.abre = voz(t) * 0.9; }
    if (t > 6.5) { pose.olhos = 0.6; pose.cab = [0.08, 0.08, 0.15]; }
  }
  if (take >= 10) {
    foneCaio.g.visible = take === 13;
    pose.ra = [0.05, 0.12, 0.4]; pose.la = [0.75, 0.15, 0.55];
    if (take === 10) { pose.cab = [0, -0.15, 0]; pose.boca = 'neutra'; pose.sob = 0; pose.ra = [0.75, 0.15, 0.55]; }
    if (take === 11) { const k = ease((t - 22.55) / 0.3); pose.boca = 'triste'; pose.sob = 1; pose.cab = [0, -0.05 - 0.1 * k, 0]; pose.olhar = [0, -0.3 * k]; pose.ra = [0.75, 0.15, 0.55]; }
    if (take === 12) { pose.boca = 'triste'; pose.sob = 1; pose.cab = [0, -0.12, 0.05]; pose.olhar = [0, -0.2]; pose.lagrima = clamp((t - 23.0) / 0.8); pose.ra = [0.75, 0.15, 0.55]; pose.olhos = 0.75; }
    if (take === 13) {
      /* volta a sorrir e mostra o celular para o espectador */
      const k = ease((t - 23.85) / 0.45);
      pose.boca = 'sorriso'; pose.sob = lerp(0.6, 0.2, k); pose.cab = [0, 0, 0.1 * k]; pose.olhar = [0, 0];
      pose.ra = [lerp(0.75, 1.7, k), lerp(0.15, 0.1, k), lerp(0.55, 0.6, k), lerp(0, -1.4, k)]; pose.maoD = 0.75;
      if (t > 25.2) { const a = ease((t - 25.25) / 0.25); pose.la = [lerp(0.75, 1.2, a), 0.05, lerp(0.55, 0.9, a), 0]; }
    }
  }
  caio.userData.pose(pose);
}

/* ================= takes: câmera por plano ================= */
const ck = (a, b, p0, l0, p1, l1, f0 = 42, f1 = f0) => camKeys([[a, p0, l0, f0], [b, p1, l1, f1]]);
const CAM = {
  t1casa: ck(0, 3.967, [0.75, 0.95, 3.0], [-0.25, 0.95, 0.95], [0.6, 0.97, 2.75], [-0.25, 0.97, 0.95], 34),
  t1parque: ck(0, 3.967, [-0.9, 0.95, 2.6], [0.05, 0.78, 0.1], [-0.8, 0.96, 2.4], [0.05, 0.8, 0.1], 34),
  t2: ck(3.967, 7.1, [-0.6, 1.15, 2.4], [0, 1.0, 0.1], [-0.5, 1.13, 2.15], [0, 1.0, 0.1], 30),
  t4: ck(8.167, 10.433, [-3.2, 2.5, 7.8], [-1.0, 1.5, 0], [-1.6, 2.3, 7.0], [-0.9, 1.5, 0], 50),
  t5: ck(10.433, 11.7, [-5.2, 1.6, 4.3], [-1.5, 0.2, 1.3], [1.8, 1.9, 5.2], [3.0, 0.2, 1.3], 50),
  t6: ck(11.7, 13.4, [3.2, 1.75, 5.1], [4.15, 1.2, 2.6], [3.35, 1.7, 4.7], [4.15, 1.2, 2.6], 38),
  t7: ck(13.4, 14.9, [2.2, 2.6, 7.4], [1.7, 2.0, 0], [2.4, 2.3, 6.6], [1.9, 1.8, 0], 52),
  t8: ck(14.9, 16.433, [1.0, 1.85, 4.2], [0.6, 1.45, 0], [0.7, 1.75, 2.5], [0.58, 1.5, 0], 40, 38),
  t11: ck(21.567, 22.533, [-0.32, 1.36, -1.95], [0, 130, 1150], [-0.32, 1.33, -1.8], [0, 150, 1150], 44),
  t12: ck(22.533, 23.0, [0.55, 0.95, 1.9], [0, 0.85, 0.1], [0.5, 0.95, 1.8], [0, 0.85, 0.1], 36),
  t13: ck(23.0, 23.767, [0.05, 1.12, 1.45], [0, 1.08, 0.1], [0.04, 1.12, 1.3], [0, 1.08, 0.1], 30),
  t14: ck(23.767, 26.533, [0.0, 0.95, 2.25], [-0.14, 0.88, 0.1], [-0.04, 0.95, 2.1], [-0.14, 0.88, 0.1], 42),
};
/* T3: ponto de vista do Caio, celular na mão esquerda, dedo da direita aperta ENVIAR em 7,95 s */
const povS = parque; const maoPov = grp(parque); const dedoPov = grp(parque);
const foneP = A.celular(); maoPov.add(foneP.g); foneP.g.scale.setScalar(1);
{ const pele = C.pele; box(0.09, 0.05, 0.03, pele, { parent: maoPov, pos: [0.0, -0.08, -0.012], r: 0.014 }); for (let i = 0; i < 3; i++) capsule(0.009, 0.03, pele, { parent: maoPov, pos: [0.042, -0.04 + i * 0.024, -0.002], rot: [0, 0, Math.PI / 2] }); capsule(0.011, 0.04, pele, { parent: maoPov, pos: [-0.045, -0.05, 0.006], rot: [0, 0, 0.4] });
  box(0.1, 0.2, 0.06, C.caioMoletom, { parent: maoPov, pos: [0, -0.2, -0.03], r: 0.02 });
  box(0.05, 0.06, 0.04, pele, { parent: dedoPov, pos: [0, -0.06, -0.01], r: 0.015 }); capsule(0.0095, 0.045, pele, { parent: dedoPov, pos: [0, 0.0, 0.0] }); for (let i = 0; i < 3; i++) capsule(0.009, 0.02, pele, { parent: dedoPov, pos: [0.01 - i * 0.015, -0.05, 0.02], rot: [1.2, 0, 0] });
  box(0.07, 0.2, 0.06, C.caioMoletom, { parent: dedoPov, pos: [0, -0.18, -0.03], r: 0.02 }); }
maoPov.visible = dedoPov.visible = false;
const BASE_POV = V(0.0, 0.72, 0.55);

/* ================= 2D: HUD e clarão ================= */
function painel(c, w, h, rotulo, valor, u) {
  const k = back(u); if (u <= 0) return;
  c.save(); c.translate(w / 2, h * 0.16); c.scale(k, k);
  const pw = w * 0.62, ph = h * 0.1; c.fillStyle = 'rgba(16,20,28,0.82)'; c.beginPath(); c.roundRect(-pw / 2, -ph / 2, pw, ph, ph * 0.22); c.fill();
  c.lineWidth = w * 0.006; c.strokeStyle = '#f2c21b'; c.stroke();
  c.fillStyle = '#f2c21b'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = `800 ${Math.round(h * 0.022)}px ${FONT}`; c.fillText(rotulo, 0, -ph * 0.26);
  c.fillStyle = '#ffffff'; c.font = `800 ${Math.round(h * 0.042)}px ${FONT}`; c.fillText(valor, 0, ph * 0.16); c.restore();
}
const fmt = (n) => Math.round(n).toLocaleString('pt-BR');

/* ================= quadro ================= */
const take = (t) => Math.max(0, CORTES.findIndex((c, i) => t >= c && t < (CORTES[i + 1] ?? 99)));
function lente(fov, perto, longe, aspecto) { camera.fov = fov ?? camera.fov; camera.near = perto; camera.far = longe; camera.aspect = aspecto; camera.updateProjectionMatrix(); }
function render(scene, x, y, w, h) { renderer.setViewport(x, y, w, h); renderer.setScissor(x, y, w, h); renderer.setScissorTest(true); renderer.render(scene, camera); }

function atualizarArsenal(t, tk) {
  /* tampa da ogiva sobe no gancho (13,4 a 14,0) */
  const sobe = ease((t - 13.45) / 0.6);
  BOMBA.tampa.position.set(0, 3.2 * sobe, 1.4 * sobe); BOMBA.tampa.rotation.x = -0.25 * sobe;
  const topo = V(1.2, 1.6 + 0.85 + 3.2 * sobe, 1.4 * sobe);
  gancho.position.copy(topo).add(V(0, 0.3, 0)); gancho.visible = tk >= 6;
  cabo.visible = tk >= 6; cabo.position.set(1.2, (topo.y + 7.25) / 2, topo.z * 0.5); cabo.scale.y = 7.25 - topo.y; cabo.rotation.x = Math.atan2(topo.z, 7.25 - topo.y) * 0.5;
  ARS.carro.position.set(1.2, 7.25, 0);
  /* estágios acendem um a um */
  BOMBA.estagios.forEach((e, i) => { const on = t >= ESTAGIO_T[i]; e.c.material.color.set(on ? C.estagioAceso : C.estagioApagado); e.c.material.emissive.set(on ? '#ff6a00' : '#000000'); e.c.material.emissiveIntensity = on ? 0.55 + 0.25 * Math.max(0, 1 - (t - ESTAGIO_T[i]) / 0.3) : 0; });
  /* núcleo pulsa */
  const pul = 0.5 + 0.5 * Math.sin(t * 9); BOMBA.nucleo.material.emissiveIntensity = 0.7 + 0.5 * pul; BOMBA.halo.scale.setScalar(1.1 + 0.35 * pul + (tk === 7 ? 0.3 * ease((t - 15.05) / 0.4) : 0));
  /* trena: estica da cauda até a ponta junto com "8 metros" */
  TRENA.ext(8 * easeOut((t - 10.45) / 0.75)); TRENA.g.visible = tk === 4; CONS.g.visible = tk !== 4; /* o painel entra só no plano da potência; no da trena taparia a placa "8 m" */
  placa8.visible = tk === 4 && t > 10.95; placa8.position.set(4.05, 0.75, 1.6); placa8.rotation.y = -0.15; placa8.scale.setScalar(back((t - 10.95) / 0.25) || 0.001);
  /* mostrador: ponteiro vai a 50 MT em "cinquenta" */
  const mt = 50 * back((t - 11.96) / 0.45); CONS.set(t < 11.96 ? 0 : Math.min(55, mt) + (t > 12.5 ? Math.sin(t * 40) * 0.6 : 0));
  CONS.lamp.material.color.set(t > 12.3 && Math.sin(t * 14) > 0 ? '#ff3030' : '#5a1a1a'); CONS.lamp.material.emissive.set(t > 12.3 && Math.sin(t * 14) > 0 ? '#ff2020' : '#000000');
  placaRad.visible = tk === 7;
}
function atualizarCeu(t) {
  const pa = posAviao(t); AV.g.position.copy(pa); AV.g.rotation.set(0, 0, 0);
  AV.abrir(ease((t - 16.45) / 0.3));
  const b = bombaNoCeu(t); bombaCeu.g.position.copy(b.p); bombaCeu.g.rotation.set(0, 0, b.inc);
  ceuEsfera.position.copy(camera.position);
  for (const r of rastros) { const idade = r.k * 0.05 + 0.02; const p = MOT[r.m].clone().add(posAviao(t - idade)); p.x -= 1.2; const k = 1.0 + idade * 5.5; r.s.position.copy(p).add(V(0, idade * 0.6, 0)); r.s.scale.set(k * 1.3, k, 1); r.s.material.opacity = 0.9 * (1 - idade / 2.1); }
}
function atualizarQueda(t) {
  const hb = altBomba(t); bombaQ.g.position.set(0, hb, 0); bombaQ.g.rotation.set(0, (t - 19.3) * 0.8, -Math.PI / 2);
  for (const n of nuvensQ) { const d = Math.abs(n.position.y - camera.position.y); n.visible = d > 25 && n.position.y < camera.position.y + 40; }
}

function atualizar(t) {
  const tk = take(t);
  atuarBia(t); atuarCaio(t, tk);
  /* corações saem da Bia em "saudade" (2,60 s) */
  coracoes.forEach((c, i) => { const a = t - 2.6 - c.atraso; c.s.visible = a > 0 && tk === 0; if (!c.s.visible) return; const cab = PB.cab.getWorldPosition(V(0, 0, 0)); c.s.position.set(cab.x + c.dx + Math.sin(a * 5 + i) * 0.03, cab.y + 0.25 + a * 0.38, cab.z + 0.2); c.s.scale.setScalar(c.k * back(a / 0.25)); c.s.material.opacity = 1 - clamp((a - 1.0) / 0.3); });
  /* tela do celular no POV */
  if (tk === 2) {
    const aperto = clamp(1 - Math.abs(t - 7.95) / 0.06);
    A.desenharTela(foneP, t < 7.98 ? 'app' : 'enviando', { aperto });
  }
  /* último plano: o Caio mostra a tela para quem assiste (tela virada para a câmera, um pouco maior para ler) */
  if (tk === 13) {
    caio.updateMatrixWorld(true);
    const pai = foneCaio.g.parent, alvo = new THREE.Object3D();
    pai.localToWorld(alvo.position.set(0, -0.075, 0.045)); alvo.position.y += 0.05;
    alvo.lookAt(0, 0.95, 2.1);
    const qPai = pai.getWorldQuaternion(new THREE.Quaternion()).invert();
    foneCaio.g.quaternion.copy(qPai.multiply(alvo.quaternion));
    foneCaio.g.position.copy(pai.worldToLocal(alvo.position.clone()));
    foneCaio.g.scale.setScalar(1.5);
  } else { foneCaio.g.position.set(0, -0.075, 0.045); foneCaio.g.rotation.set(0, Math.PI / 2, 0); foneCaio.g.scale.setScalar(1); }
  if (tk === 13) A.desenharTela(foneCaio, 'compartilhar', { aperto: t > 25.3 && t < 25.5 });
  else if (tk < 2) A.desenharTela(foneCaio, 'ligacao', { nome: 'Bia', inicial: 'B', corAvatar: C.biaSueter, tempo: t < 1 ? '02:13' : '02:14' });
  maoPov.visible = dedoPov.visible = tk === 2; caio.visible = tk !== 2;
  if (tk === 2) {
    maoPov.position.copy(BASE_POV).add(V(0, 0.005 * Math.sin(t * 3), 0)); maoPov.rotation.set(0.6, Math.PI, 0);
    const vai = ease((t - 7.6) / 0.33), volta = ease((t - 8.02) / 0.12);
    maoPov.updateMatrixWorld(true); const DIR = V(0, -0.565, 0.825); const alvo = foneP.g.localToWorld(V(0, -0.042, 0.004)).addScaledVector(DIR, -0.032);
    const longe = V(0.09, 0.62, 0.62);
    dedoPov.position.copy(longe).lerp(alvo, vai * (1 - volta * 0.6)); dedoPov.rotation.set(2.17, 0, 0);
  }
  /* brilho laranja da explosão no parque */
  brilhoBomba.intensity = t > 21.62 ? 3.2 * Math.exp(-(t - 21.62) / 1.4) + 0.4 : 0;
  COG.atualizar(t - 21.62);
  if (tk >= 3 && tk <= 7) atualizarArsenal(t, tk);
  if (tk === 8) atualizarCeu(t);
  if (tk === 9) atualizarQueda(t);
}

function cameraDoTake(t, tk) {
  const asp = W / H;
  if (tk === 0) return; /* tela dividida trata a câmera */
  if (tk === 1) { lente(30, 0.04, 3000, asp); CAM.t2(camera, t); return; }
  if (tk === 2) { lente(46, 0.02, 3000, asp); camera.position.set(0.0, 0.98, 0.3); camera.lookAt(0.0, 0.66, 0.66); return; }
  if (tk === 4) { lente(48, 0.05, 200, asp); const p = -4 + 8 * easeOut((t - 10.45) / 0.75); camera.position.set(p - 1.6, 2.1, 5.2); camera.lookAt(p + 0.2, 0.5, 1.3); return; }
  if (tk >= 3 && tk <= 7) { lente(42, 0.05, 200, asp); CAM['t' + (tk + 1)](camera, t, tk === 5 && t > 12.3 ? 0.008 : 0); return; }
  if (tk === 8) {
    lente(44, 0.5, 5000, asp);
    const pa = posAviao(t); const b = bombaNoCeu(t);
    const u = ease((t - 17.1) / 1.6);
    const olhar = pa.clone().add(V(-1.5, -2.5, 0)).lerp(b.p, u * 0.75);
    camera.position.copy(pa).add(V(lerp(-22, -8, ease((t - 16.433) / 2.9)), lerp(-9, -14, u), lerp(46, 52, u))); camera.lookAt(olhar); return;
  }
  if (tk === 9) {
    lente(55, 1, 9000, asp);
    const hc = altCam(t); camera.position.set(1.5, hc, 6.5); camera.lookAt(0, hc - 60, 0);
    return;
  }
  lente(undefined, 0.04, 5000, asp);
  CAM['t' + (tk + 1)](camera, t, tk === 10 ? 0.01 * Math.exp(-(t - 21.62) / 0.4) * (t > 21.62 ? 1 : 0) : 0);
}

window.frame = (t) => {
  atualizar(t);
  const tk = take(t);
  if (tk === 0) {
    /* tela dividida: Bia em cima, Caio embaixo (viewport do WebGL começa embaixo) */
    const h2 = Math.round(H / 2);
    lente(34, 0.04, 3000, W / h2); CAM.t1casa(camera, t); casaS.updateMatrixWorld(true); render(casaS, 0, H - h2, W, h2);
    lente(34, 0.04, 3000, W / (H - h2)); CAM.t1parque(camera, t); parque.updateMatrixWorld(true); render(parque, 0, 0, W, H - h2);
  } else {
    cameraDoTake(t, tk);
    const cena = tk <= 2 || tk >= 10 ? parque : tk <= 7 ? arsS : tk === 8 ? ceuS : quedaS;
    cena.updateMatrixWorld(true); render(cena, 0, 0, W, H);
  }
  ctx.drawImage(renderer.domElement, 0, 0);
  if (tk === 0) { ctx.fillStyle = '#ffffff'; ctx.fillRect(0, Math.round(H / 2) - Math.round(H * 0.003), W, Math.round(H * 0.006)); }
  if (tk === 8) painel(ctx, W, H, TEXTOS.altitude, fmt(t < 17.5 ? 11900 + 50 * ease((t - 16.6) / 0.9) : lerp(11950, 12000, ease((t - 17.5) / 0.54))) + ' m', (t - 16.6) / 0.3);
  if (tk === 9) painel(ctx, W, H, TEXTOS.velocidade, fmt(lerp(1200, 3000, ease((t - 19.38) / 0.4))) + ' km/h', (t - 19.36) / 0.25);
  /* clarão branco da explosão */
  if (tk === 10) { const a = t < 21.62 ? 0 : Math.exp(-(t - 21.62) / 0.22); if (a > 0.01) { ctx.fillStyle = `rgba(255,251,232,${Math.min(1, a * 1.1)})`; ctx.fillRect(0, 0, W, H); } }
  desenharLegenda(ctx, W, H, BLOCOS, t, LEGENDA);
  return out.toDataURL('image/jpeg', 0.92);
};
window.READY = true;

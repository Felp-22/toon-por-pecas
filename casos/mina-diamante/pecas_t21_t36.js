/* Cenários, objetos e gráficos de tela dos takes 21 a 36 do caso mina-diamante (papel Elementos).
   Unidades: 1 = 1 m; o ladrão tem cerca de 2,1 de altura com o capacete. Toda peça nasce com a base em y = 0 e a
   frente virada para +z, salvo quando dito. Cores em t21_PALETA e textos em t21_TEXTOS (estilo.js).
   IMPORTANTE: placas, cartão e lata desenham texto em canvas; chame as funções DEPOIS de carregar a fonte do caso
   (FONTE em estilo.js), senão o texto sai na fonte padrão do navegador.
   Peças que se mexem expõem a interface em userData (documentada no topo de cada função). Toda interface recebe um
   valor u de 0 a 1 (ou um tempo em segundos, quando dito) e é determinística: o mesmo u dá o mesmo quadro.
   Personagens (ladrão, ladrão de macacão, guarda, pombo) NÃO moram aqui: são do papel Elementos (personagens). */
import { THREE, T, B, addOutline, box, cyl, sph, lathe, torus, grp, plane, ctex, fitText, FONT, rnd, setSeed, clamp, ease, easeOut, back, lerp } from '../../nucleo/core.js';
import { PALETA as C0, t21_PALETA as C, t21_TEXTOS as TX } from './estilo.js';
import * as A from './pecas.js';
import { nuvem } from './pecas_cenarios.js';

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const at = (scene, o, x, y, z, ry = 0, s = 1) => { o.position.set(x, y, z); o.rotation.y = ry; o.scale.setScalar(s); scene.add(o); return o; };
const semSombra = (g) => { g.traverse(m => { if (m.isMesh) { m.castShadow = false; m.receiveShadow = false; } }); return g; };
/* material chapado sem sombreamento (efeitos: fumaça, poeira, faíscas, feixe) */
const chapado = (cor, o = {}) => new THREE.MeshBasicMaterial({ color: cor, ...o });

/* ============================== TAKE 21: caminhão que quebra ============================== */

/* Caminhão basculante com roda que solta: o dumpTruck2 (pecas.js) em escala maior (escala 1,7 dá roda de 2,1 m de
   diâmetro). Hoje serve aos caminhões marrons do fundo do take 21 (o.marrom = caçamba e cabine marrons, ver take
   20); o caminhão grande da frente do take 21 é o caminhaoFora, logo abaixo. Os materiais trocados são novos (não mexem no cache de T, que outras peças usam).
   o.lado = 1 (padrão) ou -1: de que lado (x) fica a roda dianteira que se solta.
   Interface: userData.roda (o grupo da própria roda do caminhão; é ELA que cai, não uma cópia);
   userData.soltarRoda(u): u = 0 roda no eixo; 0 a 1 a roda sai para fora, tomba e fica deitada no chão de cubo
   para cima, ao lado da frente do caminhão (com um quique curto no fim); userData.pontoCapo = ponto (local, antes
   da escala) no alto do capô, de onde sai a fumaça. */
export function caminhaoQuebra(o = {}) {
  const s = o.escala ?? 1.7, lado = o.lado ?? 1; const g = A.dumpTruck2(o.carga ?? false);
  if (o.marrom) { const troca = { [C0.yellow.toLowerCase()]: C.marrom, '#d6a10c': '#7e4c1d' }; g.traverse(m => { if (m.isMesh && m.material && m.material.color && m.name !== 'outline') { const h = '#' + m.material.color.getHexString(); if (troca[h]) m.material = T(troca[h], { noCache: true }); } }); }
  g.scale.setScalar(s);
  let roda = null; g.children.forEach(ch => { if (ch.isGroup && Math.abs(ch.position.x - lado * 1.0) < 0.01 && Math.abs(ch.position.z - 1.35) < 0.01) roda = ch; });
  const p0 = roda.position.clone();
  g.userData.roda = roda; g.userData.pontoCapo = V(0, 1.35, 2.1);
  g.userData.soltarRoda = (u) => {
    u = clamp(u); const a = ease(clamp(u / 0.85)); const q = u > 0.85 ? Math.sin((u - 0.85) / 0.15 * Math.PI) * 0.06 : 0;
    /* pivô na borda de baixo do lado de fora: a roda sai 0,35 para fora e tomba 90 graus para fora */
    const R = 0.62, meia = 0.25; const ang = a * Math.PI / 2;
    roda.rotation.set(0, 0, -lado * ang);
    roda.position.set(p0.x + lado * (R * Math.sin(ang) + 0.1 * a), lerp(R, meia, a) + q, p0.z + 0.25 * a);
  };
  g.userData.soltarRoda(0); return g;
}

/* Caminhão fora de estrada do take 21 (o "caminhão grande" da referência, 47,9 a 49,1 s): NÃO é o dumpTruck2.
   Medido na referência: roda de diâmetro ~1,4 vez a altura do ladrão (2,9 m), cubo amarelo com furos quadrados;
   na frente, uma plataforma preta larga (de roda a roda) na altura do alto das rodas; embaixo dela, a grade amarela
   do motor com frisos escuros horizontais e uma escada vertical preta na frente; em cima da plataforma, a cabine
   pequena e alta, num canto, com janela azul; a caçamba avança por cima da cabine como um toldo (pala), com a
   parte de baixo escura à vista. Sem farol redondo.
   Frente = +z, base em y = 0, centrado em x. o.lado = 1 ou -1: lado (x) da roda dianteira que se solta; a cabine
   fica do lado oposto (-lado). o.escala (padrão 1) multiplica tudo.
   Interface (a mesma de caminhaoQuebra): userData.roda (o grupo da roda dianteira do lado o.lado, é ELA que cai);
   userData.soltarRoda(u): 0 roda no eixo; 0 a 1 a roda sai para fora, tomba e fica deitada no chão de cubo para
   cima, um pouco à frente do eixo (quique curto no fim); userData.pontoCapo = ponto (local, antes da escala) em cima
   da plataforma, acima da grade do motor, de onde sai a fumaça; userData.dims = { largura, altura, comprimento, raioRoda }. */
export function caminhaoFora(o = {}) {
  const g = new THREE.Group(); const lado = o.lado ?? 1, Y = C0.yellow, Ye = '#d6a10c', D = '#1d1d22', Dk = '#2a2a30';
  const R = 1.45, LR = 1.0, xr = 2.45, zf = 2.3, zt = -3.3, yD = 3.1; /* raio e largura da roda, x das rodas, z dos eixos, altura da plataforma */
  /* chassi e eixos */
  box(2.4, 1.0, 7.6, D, { parent: g, pos: [0, 1.5, -0.4], r: 0.06 });
  for (const z of [zf, zt]) box(xr * 2 - LR, 0.35, 0.35, D, { parent: g, pos: [0, R, z], r: 0.04, out: false });
  /* rodas: pneu preto e cubo amarelo com 6 furos quadrados e um no meio */
  const roda = (x, z, larg = LR) => { const w = grp(g, [x, R, z]);
    cyl(R, R, larg, '#1b1b1f', { parent: w, rot: [0, 0, Math.PI / 2], seg: 40 });
    cyl(R * 0.52, R * 0.52, larg + 0.04, Y, { parent: w, rot: [0, 0, Math.PI / 2], seg: 32, out: false });
    for (const f of [-1, 1]) for (let k = 0; k < 7; k++) { const a = k * Math.PI / 3, q = k < 6 ? R * 0.3 : 0; box(0.05, 0.16, 0.16, '#1b1b1f', { parent: w, pos: [f * (larg / 2 + 0.03), Math.cos(a) * q, Math.sin(a) * q], r: 0, out: false }); } /* furos nas duas faces: deitada, a face de cima mostra o cubo */
    return w; };
  const rodas = []; for (const s of [-1, 1]) { rodas.push(roda(s * xr, zf)); rodas.push(roda(s * (xr + 0.15), zt, LR * 1.3)); }
  const rd = rodas.find(w => Math.abs(w.position.x - lado * xr) < 0.01 && Math.abs(w.position.z - zf) < 0.01);
  /* grade do motor (amarela) com frisos escuros e escada preta na frente */
  const gw = 2.6, gh = yD - 0.9, gz = zf + 0.6; box(gw, gh, 1.6, Y, { parent: g, pos: [0, 0.9 + gh / 2, gz], r: 0.06 });
  for (let i = 0; i < 7; i++) box(gw * 0.78, 0.07, 0.04, Dk, { parent: g, pos: [-0.05, 1.2 + i * 0.26, gz + 0.81], r: 0, out: false });
  for (const s of [-1, 1]) box(0.06, 0.06, 1.62, Ye, { parent: g, pos: [s * gw * 0.49, 0.9 + gh * 0.5, gz], r: 0, out: false });
  const ex = lado * 0.75, ez = gz + 0.95; for (const dx of [-0.22, 0.22]) box(0.06, yD + 0.15, 0.06, D, { parent: g, pos: [ex + dx, (yD + 0.15) / 2, ez], r: 0.01 });
  for (let i = 0; i < 9; i++) box(0.5, 0.045, 0.05, D, { parent: g, pos: [ex, 0.35 + i * 0.33, ez], r: 0, out: false });
  box(2.9, 0.3, 0.5, D, { parent: g, pos: [0, 0.75, gz + 0.75], r: 0.04 }); /* para-choque baixo */
  /* plataforma preta larga na frente, de roda a roda, com corrimão fino */
  const pz0 = zf - 1.3, pz1 = gz + 0.95; box(xr * 2 + LR + 0.2, 0.16, pz1 - pz0, D, { parent: g, pos: [0, yD, (pz0 + pz1) / 2], r: 0.02 });
  /* cabine pequena e alta no canto oposto ao da roda que cai, com janela azul na frente e no lado de fora */
  const cx = -lado * 1.75, cz = zf + 0.2, ch = 1.25; box(1.6, ch, 1.7, Y, { parent: g, pos: [cx, yD + 0.08 + ch / 2, cz], r: 0.06 });
  box(1.2, 0.75, 0.03, '#2f3d4d', { parent: g, pos: [cx, yD + 0.08 + ch * 0.68, cz + 0.86], r: 0, out: false });
  box(0.03, 0.75, 1.1, '#2f3d4d', { parent: g, pos: [cx + lado * 0.81, yD + 0.08 + ch * 0.68, cz], r: 0, out: false });
  /* caçamba: caixa larga com nervuras e frente alta; a pala avança por cima da cabine */
  const bw = xr * 2 + LR, b0 = yD + 0.2, bh = 1.2, bz0 = zt - 2.2, bz1 = zf - 0.9;
  const cac = grp(g, [0, 0, 0]);
  box(bw, 0.2, bz1 - bz0, Y, { parent: cac, pos: [0, b0, (bz0 + bz1) / 2], r: 0.04 });
  for (const s of [-1, 1]) { box(0.16, bh, bz1 - bz0, Y, { parent: cac, pos: [s * (bw / 2 - 0.08), b0 + bh / 2, (bz0 + bz1) / 2], r: 0.04 });
    for (let i = 0; i < 4; i++) box(0.06, bh * 0.92, 0.1, Ye, { parent: cac, pos: [s * (bw / 2 + 0.01), b0 + bh / 2, bz0 + 0.6 + i * (bz1 - bz0 - 1.2) / 3], r: 0, out: false });
    box(0.06, 0.1, bz1 - bz0, Ye, { parent: cac, pos: [s * (bw / 2 + 0.01), b0 + bh - 0.06, (bz0 + bz1) / 2], r: 0, out: false }); }
  box(bw, bh * 0.75, 0.16, Y, { parent: cac, pos: [0, b0 + bh * 0.375, bz0 + 0.08], r: 0.04 });
  const fh = bh + 0.25; box(bw, fh, 0.2, Y, { parent: cac, pos: [0, b0 + fh / 2, bz1], r: 0.04 }); /* frente da caçamba, mais alta */
  const palaZ = pz1 - 0.1 - bz1;
  box(bw + 0.1, 0.28, palaZ, Y, { parent: cac, pos: [0, b0 + fh - 0.14, bz1 + palaZ / 2], r: 0.04 }); /* pala (toldo) */
  box(bw + 0.14, 0.42, 0.2, Y, { parent: cac, pos: [0, b0 + fh - 0.2, bz1 + palaZ], r: 0.04 }); /* aba da frente da pala */
  for (const s of [-1, 1]) { const tri = new THREE.Shape(); tri.moveTo(0, 0); tri.lineTo(palaZ, 0); tri.lineTo(0, -fh * 0.55); tri.closePath();
    const m = new THREE.Mesh(new THREE.ExtrudeGeometry(tri, { depth: 0.12, bevelEnabled: false }), T(Y)); m.rotation.y = -Math.PI / 2; m.position.set(s * (bw / 2) + (s > 0 ? 0 : 0.12), b0 + fh - 0.28, bz1); m.castShadow = true; addOutline(m); cac.add(m); } /* abas laterais embaixo da pala */
  if (o.escala) g.scale.setScalar(o.escala);
  const p0 = rd.position.clone();
  g.userData.roda = rd; g.userData.pontoCapo = V(lado * 0.6, yD + 0.1, gz + 0.3);
  g.userData.dims = { largura: bw, altura: b0 + fh, comprimento: pz1 - bz0, raioRoda: R };
  g.userData.soltarRoda = (u) => {
    u = clamp(u); const a = ease(clamp(u / 0.85)); const q = u > 0.85 ? Math.sin((u - 0.85) / 0.15 * Math.PI) * 0.12 : 0;
    const ang = a * Math.PI / 2; rd.rotation.set(0, 0, -lado * ang);
    rd.position.set(p0.x + lado * (R * Math.sin(ang) + 0.3 * a), lerp(R, LR / 2, a) + q, p0.z + 0.3 * a);
  };
  g.userData.soltarRoda(0); return g;
}

/* Fumaça do motor: bolas que nascem pretas no ponto de saída, crescem, clareiam para cinza-azulado translúcido e
   sobem (desviando um pouco para +x). Chapada, com contorno, como na referência.
   Interface: userData.t(tempo): tempo em s desde o início da fumaça (< 0 nada aparece). Cada bola vive ~0,9 s;
   nascem o.n bolas, uma a cada o.intervalo s. Coloque o grupo no alto do capô (pontoCapo do caminhão). */
export function fumacaMotor(o = {}) {
  const g = new THREE.Group(); const n = o.n ?? 12, dt = o.intervalo ?? 0.045, vida = o.vida ?? 0.9, sobe = o.sobe ?? 2.4, r0 = o.raio ?? 0.55;
  const cA = new THREE.Color(C.fumaca), cB = new THREE.Color(C.fumacaClara); setSeed(o.semente ?? 21);
  const bolas = []; for (let i = 0; i < n; i++) { const mat = chapado(C.fumaca, { transparent: true, depthWrite: false }); const m = new THREE.Mesh(new THREE.SphereGeometry(1, 20, 14), mat); addOutline(m, true); m.renderOrder = 40; g.add(m); bolas.push({ m, mat, dx: (rnd() - 0.25) * 2.6, dz: (rnd() - 0.5) * 0.8, k: 0.75 + rnd() * 0.6 }); }
  g.userData.t = (tempo) => { bolas.forEach((b, i) => { const v = (tempo - i * dt) / vida; b.m.visible = v > 0 && v < 1; if (!b.m.visible) return;
    const e = easeOut(v); b.m.position.set(b.dx * e, sobe * e * b.k, b.dz * e); b.m.scale.setScalar(r0 * b.k * (0.4 + 1.2 * e)); b.mat.color.copy(cA).lerp(cB, clamp(v * 1.6)); b.mat.opacity = v < 0.5 ? 0.82 : 0.82 * (1 - (v - 0.5) * 1.6);
    b.m.children[0].visible = v < 0.55; }); };
  g.userData.t(-1); return g;
}

/* Arbusto verde baixo: três bolas achatadas. r = raio da maior. */
export function arbusto(r = 0.45) {
  const g = new THREE.Group(); for (const [x, z, k] of [[0, 0, 1], [r * 0.8, 0.1, 0.75], [-r * 0.75, -0.05, 0.7]]) { const m = sph(r * k, C.arbusto, { parent: g, pos: [x, 0, z], seg: 16, seg2: 10, theta: Math.PI / 2, smooth: true }); m.scale.y = 0.75; }
  return g;
}

/* ============================== TAKES 22 a 25: cerca, fios, lâmpada, cartão ============================== */

/* Fios elétricos: n cabos pretos finos entre dois pontos, com barriga (catenária simples), um acima do outro.
   a, b = pontas do cabo de baixo [x, y, z]; o.dy = distância vertical entre cabos; o.barriga = flecha no meio. */
export function fiosEletricos(a = [-15, 6, 0], b = [15, 6.5, 0], o = {}) {
  const g = new THREE.Group(); const n = o.n ?? 3, dy = o.dy ?? 0.45, fl = o.barriga ?? 0.6, r = o.raio ?? 0.022; const mat = T(C.fio);
  for (let i = 0; i < n; i++) { const pts = []; for (let k = 0; k <= 24; k++) { const u = k / 24; pts.push(V(lerp(a[0], b[0], u), lerp(a[1], b[1], u) + i * dy - fl * 4 * u * (1 - u), lerp(a[2], b[2], u) + i * (o.dz ?? 0))); }
    const m = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 48, r, 5, false), mat); m.castShadow = false; g.add(m); }
  return g;
}

/* Lâmpada de ideia: bulbo amarelo-claro chapado com contorno, base cinza e 8 raios amarelos curtos em volta, num
   plano (XY). É desenho, não objeto: a cada quadro copie o quaternion da câmera no grupo (billboard) [I-06].
   Origem = centro do bulbo; altura total ~0,9. Interface: userData.acender(u): 0 invisível; 0 a 1 cresce com uma
   passada (back) e os raios entram depois do bulbo. */
export function lampadaIdeia(o = {}) {
  const g = new THREE.Group(); const R = o.raio ?? 0.26;
  const corpo = new THREE.Group(); g.add(corpo); const bulbo = new THREE.Mesh(new THREE.CircleGeometry(R, 40), chapado(C.lampada)); corpo.add(bulbo);
  const contorno = (geo, esp) => { const m = new THREE.Mesh(geo, chapado('#15151c')); m.position.z = -0.002; m.scale.setScalar(esp); return m; };
  corpo.add(contorno(new THREE.CircleGeometry(R, 40), 1.06));
  const base = new THREE.Group(); base.position.y = -R * 1.12; corpo.add(base);
  const pescoco = new THREE.Shape(); pescoco.moveTo(-R * 0.55, R * 0.35); pescoco.lineTo(R * 0.55, R * 0.35); pescoco.lineTo(R * 0.42, -R * 0.35); pescoco.lineTo(-R * 0.42, -R * 0.35); pescoco.closePath();
  const pg = new THREE.ShapeGeometry(pescoco); base.add(new THREE.Mesh(pg, chapado(C.lampadaBase)));
  const pc = new THREE.Mesh(pg, chapado('#15151c')); pc.scale.setScalar(1.12); pc.position.z = -0.002; base.add(pc);
  const ponta = new THREE.Mesh(new THREE.PlaneGeometry(R * 0.28, R * 0.28), chapado(C.raio)); ponta.position.set(0, -R * 0.5, 0); base.add(ponta);
  const raios = new THREE.Group(); g.add(raios);
  for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4 + Math.PI / 8 * 0; if (Math.abs(Math.sin(a) + 1) < 0.01) continue; const r = new THREE.Group(); r.rotation.z = a; raios.add(r);
    const m = new THREE.Mesh(new THREE.PlaneGeometry(R * 0.55, R * 0.12), chapado(C.raio)); m.position.x = R * 1.75; r.add(m); const c = new THREE.Mesh(new THREE.PlaneGeometry(R * 0.6, R * 0.18), chapado('#15151c')); c.position.set(R * 1.75, 0, -0.002); r.add(c); }
  g.traverse(m => { if (m.isMesh) { m.material.depthWrite = true; m.renderOrder = 55; } });
  g.userData.acender = (u) => { u = clamp(u); g.visible = u > 0; const s = back(clamp(u / 0.7)); corpo.scale.setScalar(Math.max(0.001, s)); raios.scale.setScalar(Math.max(0.001, back(clamp((u - 0.35) / 0.65)))); };
  g.userData.acender(1); return g;
}

/* Cartão "CASA" (HOME da referência): cartão branco retangular em pé, contorno preto, desenho de casa em linha
   preta (telhado triangular e corpo), porta vermelha e a palavra em vermelho embaixo. Tamanho ~ cabeça do ladrão.
   Origem = centro do cartão; face em +z; espessura 0,006. userData.pega = ponto (local) da borda de baixo, onde a
   mão segura (pegada pela borda, polegar na frente). */
export function cartaoCasa(w = 0.27, h = 0.36, texto = TX.cartao) {
  const g = new THREE.Group(); const e = 0.006;
  const W = 512, H = Math.round(512 * h / w);
  const tex = ctex(W, H, (x) => { x.fillStyle = C.cartao; x.fillRect(0, 0, W, H); x.strokeStyle = C.cartaoTraco; x.lineWidth = W * 0.018;
    const cx = W / 2, top = H * 0.12, beiral = H * 0.4, base = H * 0.74, lw = W * 0.31;
    x.beginPath(); x.moveTo(cx - lw * 1.15, beiral); x.lineTo(cx, top); x.lineTo(cx + lw * 1.15, beiral); x.stroke();
    x.strokeRect(cx - lw, beiral, lw * 2, base - beiral);
    x.fillStyle = C.cartaoVermelho; x.fillRect(cx - W * 0.07, base - H * 0.22, W * 0.14, H * 0.22); x.fillRect(cx - lw, base - W * 0.012, lw * 2, W * 0.024);
    x.textAlign = 'center'; x.textBaseline = 'middle'; const fs = fitText(x, texto, W * 0.7, H * 0.12); x.font = `800 ${fs}px ${FONT}`; x.fillText(texto, cx, H * 0.86); });
  box(w, h, e, C.cartao, { parent: g, r: 0.002 });
  plane(w * 0.995, h * 0.995, T('#ffffff', { map: tex }), { parent: g, pos: [0, 0, e / 2 + 0.0008], recv: false });
  plane(w * 0.995, h * 0.995, T(C.cartao), { parent: g, pos: [0, 0, -e / 2 - 0.0008], rot: [0, Math.PI, 0], recv: false });
  g.userData.pega = V(0, -h / 2, 0); return g;
}

/* Balcão de madeira baixo: tampo marrom-escuro um pouco mais largo e frente bege. w (x), h (y), d (z). */
export function balcaoMadeira(w = 1.8, h = 1.0, d = 0.7) {
  const g = new THREE.Group(); box(w, h - 0.07, d, C.balcaoFrente, { parent: g, pos: [0, (h - 0.07) / 2, 0], r: 0.01 });
  box(w + 0.08, 0.07, d + 0.08, C.balcaoTampo, { parent: g, pos: [0, h - 0.035, 0], r: 0.01 });
  g.userData.topo = h; return g;
}

/* Diamante pendurado por um fio curto (takes 24 e 25). Origem = nó do fio (prenda no pé do pombo); o fio desce
   em -y e o diamante fica na ponta, de ponta para baixo. Tamanho do diamante segue o take [CASO.md]: aqui ~ pé do
   pombo. Interface: userData.balancar(ang): inclina o fio (rad, em torno de z); userData.comprimento(c): muda o
   comprimento do fio (o nó amarrado começa curto); userData.diamante = a peça diamond (pecas.js). */
export function diamantePendurado(comp = 0.07, tam = 0.022, o = {}) {
  const g = new THREE.Group(); const piv = new THREE.Group(); g.add(piv);
  const fio = new THREE.Mesh(new THREE.CylinderGeometry(0.0022, 0.0022, 1, 6), T(o.corFio || '#ece6d8')); addOutline(fio, true); piv.add(fio);
  const d = A.diamond(tam); piv.add(d); d.rotation.x = 0;
  const comprimento = (c) => { fio.scale.y = c; fio.position.y = -c / 2; d.position.y = -c - tam * 0.42; };
  comprimento(comp); g.userData.comprimento = comprimento; g.userData.balancar = (a) => { piv.rotation.z = a; }; g.userData.diamante = d; return g;
}

/* ============================== TAKE 26: redoma de vidro ============================== */

/* Redoma de vidro sobre a esteira: caixa de painéis azul-claros translúcidos com perfis cinza (4 montantes, travessas
   em cima e no meio, ripas no teto). Sem fundo (encaixa por cima da esteira e do ladrão). w (x), d (z), h (y).
   O vidro clareia e azula o que está atrás (sem contorno no vidro; contorno só nos perfis).
   Interface: userData.descer(u): u = 0 a redoma fica erguida o.subida acima (fora do quadro); 1 assentada com a
   base em y = 0 (coloque o grupo na altura do corrimão da esteira), com um quique curto no fim. */
export function redomaVidro(w = 3.2, d = 2.4, h = 2.6, o = {}) {
  const g = new THREE.Group(); const corpo = new THREE.Group(); g.add(corpo); const p = o.perfil ?? 0.07, P = C.perfil;
  const vid = new THREE.MeshBasicMaterial({ color: C.vidro, transparent: true, opacity: o.opacidade ?? 0.55, depthWrite: false, side: THREE.DoubleSide });
  const painel = (pw, ph, pos, rot) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(pw, ph), vid); m.position.set(...pos); m.rotation.set(...rot); m.renderOrder = 30; corpo.add(m); };
  painel(w, h, [0, h / 2, d / 2], [0, 0, 0]); painel(w, h, [0, h / 2, -d / 2], [0, 0, 0]); painel(d, h, [w / 2, h / 2, 0], [0, Math.PI / 2, 0]); painel(d, h, [-w / 2, h / 2, 0], [0, Math.PI / 2, 0]); painel(w, d, [0, h, 0], [Math.PI / 2, 0, 0]);
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) box(p, h, p, P, { parent: corpo, pos: [sx * w / 2, h / 2, sz * d / 2], r: 0.008 });
  for (const y of [0, h * 0.5, h]) { for (const sz of [-1, 1]) box(w + p, p, p, P, { parent: corpo, pos: [0, y, sz * d / 2], r: 0.008 }); for (const sx of [-1, 1]) box(p, p, d + p, P, { parent: corpo, pos: [sx * w / 2, y, 0], r: 0.008 }); }
  for (let i = 1; i < 4; i++) box(p * 0.8, p * 0.8, d, P, { parent: corpo, pos: [-w / 2 + i * w / 4, h, 0], r: 0.006 });
  const sub = o.subida ?? 3.5;
  g.userData.descer = (u) => { u = clamp(u); const e = u < 0.85 ? ease(u / 0.85) : 1; const q = u > 0.85 ? Math.sin((u - 0.85) / 0.15 * Math.PI) * 0.05 : 0; corpo.position.y = sub * (1 - e) + q; };
  g.userData.descer(1); g.userData.dims = { w, d, h }; return g;
}

/* ============================== TAKES 27, 30 e 36: galpão de processamento ============================== */

const chapaOnduladaTex = (w, h) => ctex(128, 64, (x, W, H) => { x.fillStyle = C.chapaBege; x.fillRect(0, 0, W, H); x.fillStyle = C.chapaBegeFriso; for (let i = 0; i < 8; i++) x.fillRect(i * 16, 0, 3, H); x.fillStyle = '#efe0cb'; for (let i = 0; i < 8; i++) x.fillRect(i * 16 + 6, 0, 2, H); }, { rep: [w / 1.6, 1] });
/* Galpão de processamento: caixa de chapa ondulada bege (frisos verticais), telhado de uma água cinza com beiral
   na frente, chaminé cinza-clara no fundo. w (x), h (y, pé da frente), d (z). Fachada em +z, centrada em x = 0.
   As aberturas (janelas com persiana, porta de enrolar, placa) são peças à parte, encostadas na fachada pelo
   ambiente (z = d/2). userData.fachadaZ = d/2. */
export function galpaoProcessamento(w = 16, h = 6.5, d = 12, o = {}) {
  const g = new THREE.Group(); const tx = chapaOnduladaTex(w, h); const mf = T('#ffffff', { map: tx }); const tl = chapaOnduladaTex(d, h); const ml = T('#ffffff', { map: tl });
  const corpo = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), [ml, ml, T(C.telhado), T(C.telhado), mf, mf]); corpo.position.y = h / 2; corpo.castShadow = corpo.receiveShadow = true; addOutline(corpo, true); g.add(corpo);
  /* telhado: placa inclinada (sobe para o fundo) com beiral grosso na frente */
  const sobe = o.caimento ?? 0.9; const tel = box(w + 0.5, 0.14, d + 0.6, C.telhado, { parent: g, pos: [0, h + sobe / 2, 0], r: 0.02 }); tel.rotation.x = -Math.atan2(sobe, d);
  box(w + 0.5, 0.3, 0.2, '#6a6d75', { parent: g, pos: [0, h + 0.05, d / 2 + 0.25], r: 0.02 });
  for (const sx of [-1, 1]) { const tri = new THREE.Shape(); tri.moveTo(-d / 2, 0); tri.lineTo(d / 2, 0); tri.lineTo(-d / 2, sobe); tri.closePath(); const m = new THREE.Mesh(new THREE.ShapeGeometry(tri), T(C.chapaBege, { side: THREE.DoubleSide })); m.rotation.y = Math.PI / 2; m.position.set(sx * w / 2, h, 0); g.add(m); }
  if (o.chamine !== false) cyl(0.45, 0.5, h + 9, C.chamine, { parent: g, pos: [-w / 2 + 2.2, (h + 9) / 2, -d / 2 + 2], seg: 20 });
  g.userData.fachadaZ = d / 2; g.userData.dims = { w, h, d }; return g;
}

/* Placa da fachada (PROCESSING PLANT da referência): faixa azul-marinho com borda branca e letras brancas,
   presa alta na parede. Face em +z, espessura 0,08. */
export function placaFachada(texto = TX.fachada, w = 7.5, h = 0.95) {
  const g = new THREE.Group(); box(w, h, 0.08, C.placaAzul, { parent: g, pos: [0, 0, 0.04], r: 0.01 });
  const W = 2048, H = Math.round(2048 * h / w);
  const tex = ctex(W, H, (x) => { x.fillStyle = C.placaAzul; x.fillRect(0, 0, W, H); const b = H * 0.07; x.strokeStyle = '#ffffff'; x.lineWidth = H * 0.06; x.strokeRect(b, b, W - 2 * b, H - 2 * b);
    x.fillStyle = '#ffffff'; x.textAlign = 'center'; x.textBaseline = 'middle'; const fs = fitText(x, texto, W * 0.9, H * 0.58); x.font = `800 ${fs}px ${FONT}`; x.fillText(texto, W / 2, H * 0.54); });
  plane(w * 0.995, h * 0.99, T('#ffffff', { map: tex }), { parent: g, pos: [0, 0, 0.082], recv: false });
  return g;
}

/* Janela com persiana: janela retangular azul com marco cinza e caixa da persiana em cima; a persiana (lâminas
   horizontais cinza) desce de dentro da caixa. Face em +z; origem no centro do vidro.
   Interface: userData.fechar(u): 0 aberta (vidro azul à vista), 1 persiana toda descida. */
export function janelaPersiana(w = 1.3, h = 1.0) {
  const g = new THREE.Group(); box(w + 0.12, h + 0.12, 0.06, '#8c8f97', { parent: g, pos: [0, 0, 0.02], r: 0.01 });
  box(w, h, 0.02, C.janela, { parent: g, pos: [0, 0, 0.05], r: 0, out: false });
  box(w + 0.24, 0.18, 0.2, '#7d8088', { parent: g, pos: [0, h / 2 + 0.14, 0.1], r: 0.015 });
  const tex = ctex(64, 128, (x, W, H) => { x.fillStyle = C.persiana; x.fillRect(0, 0, W, H); x.fillStyle = C.persianaFriso; for (let i = 0; i < 8; i++) x.fillRect(0, i * 16 + 12, W, 4); }, { rep: [1, h / 0.8] });
  const pers = new THREE.Mesh(new THREE.PlaneGeometry(w + 0.04, h + 0.04), T('#ffffff', { map: tex })); pers.position.z = 0.075; addOutline(pers); g.add(pers);
  g.userData.fechar = (u) => { u = clamp(u); pers.visible = u > 0.001; const hh = (h + 0.04) * Math.max(0.001, u); pers.scale.y = Math.max(0.001, u); pers.position.y = h / 2 + 0.02 - hh / 2; tex.repeat.y = (h / 0.8) * Math.max(0.001, u); };
  g.userData.fechar(0); return g;
}

/* Porta de enrolar: vão escuro com caixa cinza em cima; a porta de lâminas cinza desce de dentro da caixa até o
   chão. Face em +z, base em y = 0, centrada em x. Interface: userData.abrir(u): 1 aberta (vão escuro, porta enrolada
   na caixa), 0 fechada (lâminas até o chão). userData.vao = { w, h }. */
export function portaEnrolar(w = 2.6, h = 3.0) {
  const g = new THREE.Group(); box(w, h, 0.04, C.portaVao, { parent: g, pos: [0, h / 2, 0.01], r: 0, out: false });
  for (const s of [-1, 1]) box(0.12, h, 0.14, '#6a6d75', { parent: g, pos: [s * (w / 2 + 0.06), h / 2, 0.07], r: 0.01 });
  box(w + 0.5, 0.45, 0.45, C.caixaPorta, { parent: g, pos: [0, h + 0.22, 0.22], r: 0.02 });
  const tex = ctex(64, 128, (x, W, H) => { x.fillStyle = C.portaLamina; x.fillRect(0, 0, W, H); x.fillStyle = C.portaLaminaFriso; for (let i = 0; i < 8; i++) x.fillRect(0, i * 16 + 11, W, 5); x.fillStyle = '#c4c4c6'; for (let i = 0; i < 8; i++) x.fillRect(0, i * 16 + 2, W, 3); }, { rep: [1, h / 0.9] });
  const lam = new THREE.Mesh(new THREE.PlaneGeometry(w, h), T('#ffffff', { map: tex })); lam.position.z = 0.06; addOutline(lam); lam.castShadow = true; g.add(lam);
  g.userData.abrir = (u) => { u = clamp(u); const f = Math.max(0.001, 1 - u); lam.visible = u < 0.999; lam.scale.y = f; lam.position.y = h - h * f / 2; tex.repeat.y = (h / 0.9) * f; };
  g.userData.abrir(1); g.userData.vao = { w, h }; return g;
}

/* Placa de vagas (HELP WANTED / MACHINE REPAIR / ask inside da referência): placa branca com borda vermelha,
   título vermelho, linha preta em duas linhas e uma linha miúda, em dois postes de madeira. hc = altura do centro
   da placa (na referência fica na altura do peito/cabeça do ladrão). Face em +z. */
export function placaVagas(w = 1.05, h = 0.78, hc = 1.7, o = {}) {
  const g = new THREE.Group(); const e = 0.03;
  for (const s of [-1, 1]) box(0.07, hc + h * 0.1, 0.07, C.poste, { parent: g, pos: [s * w * 0.42, (hc + h * 0.1) / 2, -0.05], r: 0.01 });
  box(w, h, e, C.cartao, { parent: g, pos: [0, hc, 0], r: 0.006 });
  const W = 1024, H = Math.round(1024 * h / w);
  const tex = ctex(W, H, (x) => { x.fillStyle = C.cartao; x.fillRect(0, 0, W, H); const b = W * 0.03; x.strokeStyle = C.placaVagaBorda; x.lineWidth = W * 0.035; x.strokeRect(b, b, W - 2 * b, H - 2 * b);
    x.textAlign = 'center'; x.textBaseline = 'middle';
    x.fillStyle = C.placaVagaBorda; let fs = fitText(x, o.titulo || TX.vagaTitulo, W * 0.84, H * 0.17); x.font = `800 ${fs}px ${FONT}`; x.fillText(o.titulo || TX.vagaTitulo, W / 2, H * 0.2);
    x.fillStyle = '#1c1c22'; const lin = (o.linha || TX.vagaLinha).split(' '); const l1 = lin.slice(0, Math.ceil(lin.length / 2)).join(' '), l2 = lin.slice(Math.ceil(lin.length / 2)).join(' ');
    fs = Math.min(fitText(x, l1, W * 0.8, H * 0.15), fitText(x, l2, W * 0.8, H * 0.15)); x.font = `800 ${fs}px ${FONT}`; x.fillText(l1, W / 2, H * 0.44); x.fillText(l2, W / 2, H * 0.61);
    fs = fitText(x, o.miudo || TX.vagaMiudo, W * 0.6, H * 0.075); x.font = `800 ${fs}px ${FONT}`; x.fillText(o.miudo || TX.vagaMiudo, W / 2, H * 0.79); });
  plane(w * 0.995, h * 0.995, T('#ffffff', { map: tex }), { parent: g, pos: [0, hc, e / 2 + 0.002], recv: false });
  g.rotation.y = o.giro ?? 0; return g;
}

/* Tambor metálico: cilindro com dois aros escuros salientes e tampa um pouco mais escura. Na altura da cintura. */
export function tambor(cor = C.tamborAzul, r = 0.31, h = 0.9) {
  const g = new THREE.Group(); cyl(r, r, h, cor, { parent: g, pos: [0, h / 2, 0], seg: 28 });
  for (const y of [h * 0.33, h * 0.68]) torus(r + 0.006, 0.018, C.tamborAro, { parent: g, pos: [0, y, 0], rot: [Math.PI / 2, 0, 0], seg: 36, out: false });
  cyl(r * 0.96, r * 0.96, 0.012, new THREE.Color(cor).multiplyScalar(0.8).getStyle(), { parent: g, pos: [0, h + 0.006, 0], seg: 28, out: false });
  return g;
}

/* ============================== TAKES 28 a 35: sala da máquina de triagem ============================== */

const pisoTex = (w, d, lado) => ctex(256, 256, (x, W, H) => { x.fillStyle = C.piso; x.fillRect(0, 0, W, H); x.fillStyle = C.pisoRejunte; x.fillRect(0, 0, W, 8); x.fillRect(0, 0, 8, H); }, { rep: [w / lado, d / lado] });
/* Piso de ladrilho grande cinza-azulado (lado 1,2 m), rejunte mais escuro. w (x) × d (z), centrado. */
export function pisoLadrilhoGrande(w = 20, d = 16, lado = 1.2) { const g = new THREE.Group(); const m = plane(w, d, T('#ffffff', { map: pisoTex(w, d, lado) }), { parent: g, rot: [-Math.PI / 2, 0, 0] }); m.receiveShadow = true; return g; }
/* Parede interna cinza-escura (azulada), espessura 0,15; face em +z. */
export function paredeInterna(w = 20, h = 6) { const g = new THREE.Group(); box(w, h, 0.15, C.paredeInterna, { parent: g, pos: [0, h / 2, -0.075], r: 0, cast: false }); return g; }
/* Faixa de advertência listrada amarela e preta (diagonais a 45 graus), plana, ao longo de x; face em +z.
   Cole na parede (z = 0,002) na altura pedida pela ficha. */
export function faixaListrada(len = 20, alt = 0.28) {
  const tex = ctex(128, 64, (x, W, H) => { x.fillStyle = C.listraAmarela; x.fillRect(0, 0, W, H); x.fillStyle = C.listraPreta; for (let i = -2; i < 4; i++) { x.beginPath(); x.moveTo(i * 64, H); x.lineTo(i * 64 + 32, H); x.lineTo(i * 64 + 32 + H, 0); x.lineTo(i * 64 + H, 0); x.fill(); } }, { rep: [len / (alt * 2), 1] }); const g = new THREE.Group(); plane(len, alt, T('#ffffff', { map: tex }), { parent: g, pos: [0, 0, 0.004], recv: false }); return g;
}

/* Calha de despejo: tubo cinza-claro de seção octogonal (poligonal, como na referência), inclinado, saindo de uma
   caixa amarela. Origem = boca da calha (por onde as pedras saem); o tubo sobe para trás em -x com inclinação
   o.ang (rad). userData.boca = ponto (local) da boca. */
export function calhaDespejo(comp = 2.2, r = 0.42, o = {}) {
  const g = new THREE.Group(); const ang = o.ang ?? 0.45; const t = new THREE.Group(); t.rotation.z = -ang; g.add(t);
  const geo = new THREE.CylinderGeometry(r, r, comp, 8, 1, true); const m = new THREE.Mesh(geo, T(C.calha, { flatShading: true, side: THREE.DoubleSide })); m.rotation.z = Math.PI / 2; m.position.x = -comp / 2; m.castShadow = true; addOutline(m); t.add(m);
  const aro = new THREE.Mesh(new THREE.TorusGeometry(r, 0.025, 6, 8), T(C.calhaClara)); aro.rotation.y = Math.PI / 2; aro.rotation.x = Math.PI / 8; t.add(aro);
  const dentro = new THREE.Mesh(new THREE.CircleGeometry(r * 0.98, 8), B('#262934')); dentro.rotation.y = Math.PI / 2; dentro.position.x = -0.35; t.add(dentro);
  box(1.3, 1.3, 1.5, C.amareloMaq, { parent: t, pos: [-comp - 0.5, 0, 0], r: 0.03 });
  g.userData.boca = V(0, 0, 0); return g;
}
/* Feixe de raio X: faixa lilás translúcida horizontal, sem contorno, com uma linha mais clara no meio.
   len ao longo de x; alt (y); prof (z). Interface: userData.ligar(u) muda a opacidade (0 a 1). */
export function feixeRaioX(len = 6, alt = 0.16, prof = 0.9) {
  const g = new THREE.Group(); const mat = chapado(C.feixe, { transparent: true, opacity: 0.72, depthWrite: false }); const m = new THREE.Mesh(new THREE.BoxGeometry(len, alt, prof), mat); m.renderOrder = 35; g.add(m);
  const mat2 = chapado('#b9a6ee', { transparent: true, opacity: 0.6, depthWrite: false }); const l = new THREE.Mesh(new THREE.BoxGeometry(len, alt * 0.18, prof * 1.01), mat2); l.position.y = alt * 0.25; l.renderOrder = 36; g.add(l);
  g.userData.ligar = (u) => { mat.opacity = 0.72 * clamp(u); mat2.opacity = 0.6 * clamp(u); g.visible = u > 0; }; return g;
}
/* Pilar quadrado amarelo da estrutura da máquina. */
export function pilarAmarelo(h = 4, lado = 0.28) { const g = new THREE.Group(); box(lado, h, lado, C.amareloMaq, { parent: g, pos: [0, h / 2, 0], r: 0.01 }); return g; }
/* Bocais de ar: placa cinza com n tubos curtos apontando para +x, empilhados em y. Origem = centro da placa.
   userData.saida = ponto (local) na frente dos bocais, de onde sai o sopro. */
export function bocaisAr(n = 5, o = {}) {
  const g = new THREE.Group(); const dy = o.dy ?? 0.16; box(0.35, n * dy + 0.1, 0.9, C.bocal, { parent: g, r: 0.02 });
  for (let i = 0; i < n; i++) for (const z of [-0.22, 0.12]) cyl(0.06, 0.06, 0.4, C.bocal, { parent: g, pos: [0.35, (i - (n - 1) / 2) * dy, z + (i % 2) * 0.08], rot: [0, 0, Math.PI / 2], seg: 12 });
  g.userData.saida = V(0.6, 0, 0); return g;
}
/* Caixa detectora: caixa cinza-escura com uma faixa de luz ciano na face -x (de onde sai o feixe). */
export function caixaDetectora(w = 1.0, h = 1.1, d = 1.0) { const g = new THREE.Group(); box(w, h, d, C.detector, { parent: g, r: 0.02 }); const l = box(0.04, h * 0.2, d * 0.62, B(C.ciano), { parent: g, pos: [-w / 2 - 0.02, 0, 0], r: 0, out: false }); box(0.05, h * 0.24, d * 0.66, '#15151c', { parent: g, pos: [-w / 2 - 0.01, 0, 0], r: 0, out: false }); g.userData.luz = l; return g; }
/* Painel roxo-escuro com letreiro branco (cortado no quadro da referência). Face em +z. */
export function painelRoxo(texto = TX.painel, w = 2.4, h = 0.9) {
  const g = new THREE.Group(); box(w, h, 0.1, C.painelRoxo, { parent: g, r: 0.01 });
  const tex = ctex(1024, Math.round(1024 * h / w), (x, W, H) => { x.fillStyle = C.painelRoxo; x.fillRect(0, 0, W, H); x.fillStyle = '#f4eef6'; x.textAlign = 'center'; x.textBaseline = 'middle'; const fs = fitText(x, texto, W * 0.86, H * 0.55); x.font = `800 ${fs}px ${FONT}`; x.fillText(texto, W / 2, H * 0.55); });
  plane(w * 0.99, h * 0.98, T('#ffffff', { map: tex }), { parent: g, pos: [0, 0, 0.052], recv: false }); return g;
}
/* Nuvem de ar (sopro): 4 bolas brancas chapadas com contorno, que aparecem crescendo à frente da origem (em +x)
   e somem rápido. Interface: userData.t(tempo): tempo em s desde o sopro (< 0 ou > 0,45 nada aparece). */
export function nuvemAr(o = {}) {
  const g = new THREE.Group(); const R = o.raio ?? 0.16; const P = [[0.15, 0.02, 0, 1], [0.38, 0.1, 0.05, 0.85], [0.33, -0.1, -0.05, 0.8], [0.58, 0.0, 0, 0.7]];
  const bolas = P.map(([x, y, z, k], i) => { const mat = chapado('#ffffff', { transparent: true }); const m = new THREE.Mesh(new THREE.SphereGeometry(1, 18, 12), mat); addOutline(m, true); m.renderOrder = 40; g.add(m); return { m, mat, x, y, z, k, a: i * 0.03 }; });
  g.userData.t = (tempo) => { for (const b of bolas) { const v = (tempo - b.a) / 0.4; b.m.visible = v > 0 && v < 1; if (!b.m.visible) continue; const e = easeOut(clamp(v * 2)); b.m.position.set(b.x * (0.5 + e * 0.7), b.y, b.z); b.m.scale.setScalar(R * b.k * (0.3 + 0.9 * e) * (v > 0.7 ? 1 - (v - 0.7) / 0.3 * 0.6 : 1)); b.mat.opacity = v > 0.6 ? 1 - (v - 0.6) / 0.4 : 1; } };
  g.userData.t(-1); return g;
}
/* Caçamba de rejeito: caixa cinza-escura aberta, cheia de terra marrom até 0,8 da altura, com o monte passando da
   borda (até 1,3 da altura no meio) e pedras em cima. userData.boca = y do topo da caixa; userData.monte(x, z) = y da
   superfície do monte no ponto local (para o sistema da queda saber onde as pedras param). */
export function cacambaRejeito(w = 2.6, d = 1.8, h = 1.0) {
  const g = new THREE.Group(); const e = 0.08, Cc = C.cacamba;
  box(w, e, d, Cc, { parent: g, pos: [0, e / 2, 0], r: 0.01 }); for (const s of [-1, 1]) { box(e, h, d, Cc, { parent: g, pos: [s * (w / 2 - e / 2), h / 2, 0], r: 0.01 }); box(w, h, e, Cc, { parent: g, pos: [0, h / 2, s * (d / 2 - e / 2)], r: 0.01 }); }
  /* terra até 0,8 da altura e o monte passando da borda (na referência o monte sobe acima da caçamba) */
  box(w - 2 * e - 0.01, h * 0.8 - e, d - 2 * e - 0.01, C.terra, { parent: g, pos: [0, e + (h * 0.8 - e) / 2, 0], r: 0, out: false });
  const monte = sph(1, C.terra, { parent: g, pos: [0, h * 0.8, 0], seg: 28, seg2: 12, theta: Math.PI / 2 }); monte.scale.set(w * 0.46, h * 0.5, d * 0.44);
  setSeed(28); for (let i = 0; i < 8; i++) { const a = rnd() * 6.28, q = 0.2 + rnd() * 0.5; const x = Math.cos(a) * q * w * 0.4, z = Math.sin(a) * q * d * 0.4; const k = A.rock(0.1 + rnd() * 0.06, A.C.rock, i + 300); k.position.set(x, h * 0.8 + h * 0.5 * Math.sqrt(Math.max(0, 1 - q * q)) * 0.95, z); g.add(k); }
  g.userData.boca = h; g.userData.monte = (x, z) => { const q = Math.hypot(x / (w * 0.46), z / (d * 0.44)); return q >= 1 ? h * 0.8 : h * 0.8 + h * 0.5 * Math.sqrt(1 - q * q); }; return g;
}
/* Calha inclinada: calha clara (lilás-acinzentada) de duas abas em V sobre pés escuros finos. Começa no alto em
   (0, hTopo, 0) e desce ao longo de +x até (comp, hFim, 0). Interface: userData.ponto(u) = ponto (local) no fundo
   do V, de u = 0 (alto) a 1 (ponta de baixo), para o diamante escorregar; userData.ponta = ponto(1). */
export function calhaInclinada(comp = 2.6, hTopo = 1.45, hFim = 0.85, o = {}) {
  const g = new THREE.Group(); const ang = Math.atan2(hTopo - hFim, comp), L = Math.hypot(comp, hTopo - hFim), aba = o.aba ?? 0.34;
  const v = grp(g, [comp / 2, (hTopo + hFim) / 2, 0], [0, 0, -ang]);
  for (const s of [-1, 1]) { const m = box(L, 0.03, aba, C.calhaClara, { parent: v, pos: [0, aba * 0.35, s * aba * 0.35], r: 0.004 }); m.rotation.x = -s * 0.78; }
  const pes = o.pes ?? [0.12, 0.62]; for (const u of pes) { const x = comp * u, y = lerp(hTopo, hFim, u) - 0.02; box(0.07, y, 0.07, C.perna, { parent: g, pos: [x, y / 2, -aba * 0.5], r: 0.006 }); }
  g.userData.ponto = (u) => V(comp * u, lerp(hTopo, hFim, u) + 0.02, 0); g.userData.ponta = g.userData.ponto(1); return g;
}

/* Cadeado dourado pequeno: corpo retangular amarelo-ouro e arco em U. Origem = ponto de pendura (no alto do arco).
   Interface: userData.abrir(u): 0 fechado; 0 a 0,4 o arco sobe e gira (destrava); 0,4 a 1 o corpo cai e fica
   pendurado de lado, inclinado. */
export function cadeado(s = 0.06) {
  const g = new THREE.Group(); const corpo = new THREE.Group(); g.add(corpo);
  const arco = torus(s * 0.32, s * 0.07, '#b7bcc6', { parent: corpo, pos: [0, -s * 0.32, 0], arc: Math.PI, seg: 16 });
  for (const sx of [-1, 1]) cyl(s * 0.07, s * 0.07, s * 0.35, '#b7bcc6', { parent: arco, pos: [sx * s * 0.32, -s * 0.17, 0], seg: 8, out: false });
  box(s, s * 0.85, s * 0.45, C.ouro, { parent: corpo, pos: [0, -s * 0.32 - s * 0.45 - s * 0.3, 0], r: s * 0.06 });
  g.userData.abrir = (u) => { u = clamp(u); const a = ease(clamp(u / 0.4)), b = ease(clamp((u - 0.4) / 0.6)); arco.position.y = -s * 0.32 + a * s * 0.15; arco.rotation.y = a * 1.2; corpo.rotation.z = b * 0.9; corpo.position.y = -b * s * 0.4; };
  g.userData.abrir(0); return g;
}
/* Caixa azul trancada: caixa azul com tampa um pouco mais larga e mais escura, fenda preta na tampa (por onde a
   calha entra) e cadeado dourado na lateral +x. Tampa com dobradiça atrás (z = -d/2). Base em y = 0.
   Interface: userData.abrirTampa(u): 0 fechada, 1 tampa em pé atrás (~100 graus); userData.afundar(u): 0 no
   lugar, 1 toda abaixo do piso (a caixa some; o piso fica por cima porque a caixa desce no próprio lugar);
   userData.cadeado = peça cadeado(); userData.fenda = ponto (local) da fenda; userData.dentro = fundo interno
   (onde o diamante fica, para o brilho). */
export function caixaAzul(w = 0.95, d = 0.65, h = 0.62, o = {}) {
  const g = new THREE.Group(); const corpo = new THREE.Group(); g.add(corpo); const e = 0.03;
  box(w, e, d, C.caixaAzul, { parent: corpo, pos: [0, e / 2, 0], r: 0.005 });
  for (const s of [-1, 1]) { box(e, h, d, C.caixaAzul, { parent: corpo, pos: [s * (w / 2 - e / 2), h / 2, 0], r: 0.005 }); box(w, h, e, C.caixaAzul, { parent: corpo, pos: [0, h / 2, s * (d / 2 - e / 2)], r: 0.005 }); }
  const dob = grp(corpo, [0, h, -d / 2 - 0.02]); const tampa = new THREE.Group(); tampa.position.z = (d + 0.04) / 2; dob.add(tampa);
  box(w + 0.06, 0.06, d + 0.04, C.caixaAzulTampa, { parent: tampa, pos: [0, 0.03, 0], r: 0.006 });
  box(0.26, 0.012, 0.05, C.fenda, { parent: tampa, pos: [-w * 0.12, 0.062, -d * 0.08], r: 0, out: false });
  const cad = cadeado(o.cadeado ?? 0.07); cad.position.set(w / 2 + 0.035, h - 0.03, d * 0.1); cad.rotation.y = Math.PI / 2; corpo.add(cad);
  g.userData.abrirTampa = (u) => { dob.rotation.x = -ease(clamp(u)) * 1.75; };
  g.userData.afundar = (u) => { corpo.position.y = -ease(clamp(u)) * (h + 0.1); corpo.visible = u < 0.999; };
  g.userData.cadeado = cad; g.userData.fenda = V(-w * 0.12, h + 0.06, -d * 0.08); g.userData.dentro = V(0, 0.08, 0); g.userData.dims = { w, d, h };
  return g;
}

/* Caixa de ferramentas vermelha: caixa retangular com alça preta em cima, do tamanho do antebraço.
   Origem = meio da alça (ponto da pegada: prenda a caixa como filha do grupo da mão, com a alça na palma [I-07]);
   a caixa fica pendurada para baixo. userData.base = y local do fundo. */
export function caixaFerramentas(w = 0.46, h = 0.2, d = 0.2) {
  const g = new THREE.Group(); const al = 0.1; box(w, h, d, C.ferramenta, { parent: g, pos: [0, -al - h / 2, 0], r: 0.015 });
  box(w * 1.01, 0.02, d * 1.01, '#a92a1f', { parent: g, pos: [0, -al - h * 0.25, 0], r: 0, out: false });
  const alca = torus(0.1, 0.014, C.alca, { parent: g, pos: [0, -al, 0], arc: Math.PI, seg: 16 }); alca.scale.set(1.2, 1, 1);
  g.userData.base = -al - h; return g;
}
/* Placa de aviso de parede (AUTHORISED ONLY da referência): vermelha, borda branca, letras brancas. Face em +z. */
export function placaAviso(texto = TX.autorizados, w = 2.2, h = 0.42, o = {}) {
  const g = new THREE.Group(); box(w, h, 0.04, o.bg || C.faixaVermelha, { parent: g, pos: [0, 0, 0.02], r: 0.006 });
  const W = 1024, H = Math.round(1024 * h / w);
  const tex = ctex(W, H, (x) => { x.fillStyle = o.bg || C.faixaVermelha; x.fillRect(0, 0, W, H); const b = H * 0.08; x.strokeStyle = '#ffffff'; x.lineWidth = H * 0.06; x.strokeRect(b, b, W - 2 * b, H - 2 * b); x.fillStyle = '#ffffff'; x.textAlign = 'center'; x.textBaseline = 'middle'; const fs = fitText(x, texto, W * 0.86, H * 0.55); x.font = `800 ${fs}px ${FONT}`; x.fillText(texto, W / 2, H * 0.54); });
  plane(w * 0.995, h * 0.99, T('#ffffff', { map: tex }), { parent: g, pos: [0, 0, 0.042], recv: false }); return g;
}
/* Máquina de triagem (vista de fora): corpo roxo grande com uma fileira de luzes indicadoras retangulares (verde,
   amarela, verde, vermelha) na face da frente (+z), parte de cima cinza-escura com pilares amarelos, e pés
   amarelos baixos que deixam um vão embaixo (o.vao) para o ladrão deitar e mexer por baixo.
   userData.vao = altura do vão; userData.tampaPos = onde fica a tampa de baixo (local) antes de cair. */
export function maquinaTriagem(w = 6, h = 2.4, d = 2.2, o = {}) {
  const g = new THREE.Group(); const vao = o.vao ?? 0.48;
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) box(0.18, vao, 0.18, C.amareloMaq, { parent: g, pos: [sx * (w / 2 - 0.2), vao / 2, sz * (d / 2 - 0.2)], r: 0.01 });
  box(w, h, d, C.maquinaRoxo, { parent: g, pos: [0, vao + h / 2, 0], r: 0.02 });
  const cores = [C.luzVerde, C.luzAmarela, C.luzVerde, C.luzVermelha]; cores.forEach((c, i) => box(0.42, 0.09, 0.05, c, { parent: g, pos: [-w / 2 + 0.6 + i * 0.62, vao + h * 0.78, d / 2 + 0.025], r: 0.01 }));
  box(w * 0.96, 1.6, d * 0.9, C.maquinaTopo, { parent: g, pos: [0, vao + h + 0.8, 0], r: 0.02 });
  for (const x of [-w / 2 + 0.4, -w / 6, w / 6, w / 2 - 0.4]) box(0.24, 2.6, 0.24, C.amareloMaq, { parent: g, pos: [x, vao + h + 1.3, d / 2 - 0.1], r: 0.01 });
  g.userData.vao = vao; g.userData.tampaPos = V(-0.2, vao - 0.03, 0.2); return g;
}
/* Tampa de baixo da máquina: painel cinza que cai depois de solto. Origem no centro. */
export function tampaMaquina(w = 0.8, d = 0.6) { const g = new THREE.Group(); box(w, 0.04, d, C.tampaMaq, { parent: g, r: 0.008 }); return g; }

/* Faíscas (e parafusos que saltam): traços curtos amarelos e brancos que saem da origem num leque, caem com
   gravidade e somem. Chapados, sem contorno. Determinísticas por semente.
   Interface: userData.t(tempo): tempo em s desde o início; nascem o.taxa faíscas por segundo até o.duracao;
   cada uma vive o.vida s. o.dir = direção média [x, y, z] (padrão: para cima); o.abertura em rad. */
export function faiscas(o = {}) {
  const g = new THREE.Group(); const taxa = o.taxa ?? 40, dur = o.duracao ?? 1, vida = o.vida ?? 0.45, vel = o.vel ?? 1.6, grav = o.grav ?? 6, L = o.comp ?? 0.05;
  const dir = V(...(o.dir || [0, 1, 0])).normalize(), ab = o.abertura ?? 1.1; const n = Math.ceil(taxa * dur); setSeed(o.semente ?? 35);
  const geo = new THREE.BoxGeometry(L, L * 0.2, L * 0.2); const mA = chapado(C.faiscaA), mB = chapado(C.faiscaB);
  const fs = []; for (let i = 0; i < n; i++) { const m = new THREE.Mesh(geo, rnd() < 0.7 ? mA : mB); m.renderOrder = 45; g.add(m);
    const a = rnd() * Math.PI * 2, b = rnd() * ab; const perp1 = Math.abs(dir.y) < 0.9 ? V(0, 1, 0).cross(dir).normalize() : V(1, 0, 0).cross(dir).normalize(), perp2 = dir.clone().cross(perp1);
    const v = dir.clone().multiplyScalar(Math.cos(b)).add(perp1.multiplyScalar(Math.sin(b) * Math.cos(a))).add(perp2.multiplyScalar(Math.sin(b) * Math.sin(a))).multiplyScalar(vel * (0.6 + rnd() * 0.7));
    fs.push({ m, t0: i / taxa + rnd() * 0.02, v }); }
  const tmp = V(); g.userData.t = (tempo) => { for (const f of fs) { const s = tempo - f.t0; f.m.visible = s > 0 && s < vida; if (!f.m.visible) continue; f.m.position.set(f.v.x * s, f.v.y * s - grav * s * s / 2, f.v.z * s); tmp.set(f.v.x, f.v.y - grav * s, f.v.z); f.m.lookAt(tmp.add(f.m.position)); f.m.rotateY(Math.PI / 2); } };
  g.userData.t(-1); return g;
}

/* Lata de aço (welded steel can): tambor cilíndrico cinza-lilás claro com dois aros salientes, etiqueta vermelha
   "LACRADO" (letras brancas, borda branca, um pouco torta) curvada na lateral +z, tampa em disco que encaixa em cima
   com fenda para a calha, e a costura de solda na borda da tampa. Base em y = 0.
   Interface: userData.tampa (grupo da tampa: a Atuação desce com userData.fecharTampa(u): 0 a tampa fica 0,9
   acima, 1 encaixada); userData.soldar(u, inicio): costura de solda de 0 a u volta(s) a partir do ângulo inicio
   (rad, em volta de y); os últimos 0,2 da costura ficam brancos-amarelos (quentes) e o resto laranja; com
   u = 1 e esfriar = 1 fica toda laranja. userData.soldar(u, inicio, esfriar). userData.pontoSolda(u, inicio) = onde a
   ponta do braço encosta (em cima do tampo, rente à borda) para a costura estar em u. userData.raio, userData.altura. */
export function lataAco(r = 0.44, h = 1.0, o = {}) {
  const g = new THREE.Group(); cyl(r, r, h, C.lata, { parent: g, pos: [0, h / 2, 0], seg: 40 });
  for (const y of [h * 0.36, h * 0.7]) torus(r + 0.012, 0.024, C.lata, { parent: g, pos: [0, y, 0], rot: [Math.PI / 2, 0, 0], seg: 48 });
  /* etiqueta curvada */
  const W = 512, H = 200; const tex = ctex(W, H, (x) => { x.fillStyle = C.faixaVermelha; x.fillRect(0, 0, W, H); x.strokeStyle = '#ffffff'; x.lineWidth = 14; x.strokeRect(14, 14, W - 28, H - 28); x.fillStyle = '#ffffff'; x.textAlign = 'center'; x.textBaseline = 'middle'; const t = o.texto || TX.lata; const fs = fitText(x, t, W * 0.86, H * 0.62); x.font = `800 ${fs}px ${FONT}`; x.fillText(t, W / 2, H * 0.55); });
  const arc = 1.3; const eg = new THREE.CylinderGeometry(r + 0.004, r + 0.004, h * 0.3, 24, 1, true, -arc / 2, arc);
  const et = new THREE.Mesh(eg, T('#ffffff', { map: tex, side: THREE.DoubleSide })); et.position.y = h * 0.53; et.rotation.set(0, 0, o.torta ?? -0.08); g.add(et);
  /* tampa */
  const tampa = new THREE.Group(); g.add(tampa); cyl(r + 0.02, r + 0.02, 0.05, C.lataTampa, { parent: tampa, pos: [0, 0.025, 0], seg: 40 }); box(0.24, 0.012, 0.06, C.fenda, { parent: tampa, pos: [-r * 0.45, 0.052, 0], r: 0, out: false });
  g.userData.fecharTampa = (u) => { tampa.position.y = h + 0.9 * (1 - ease(clamp(u))); };
  g.userData.fecharTampa(1);
  /* costura de solda */
  const mQ = chapado(C.soldaQuente), mF = chapado(C.soldaFria); const quente = new THREE.Mesh(new THREE.BufferGeometry(), mQ), fria = new THREE.Mesh(new THREE.BufferGeometry(), mF); g.add(quente, fria);
  /* a costura fica POR FORA da borda da tampa (raio da tampa r + 0,02), na metade da espessura dela, como na
     referência (74,0 s): faixa laranja na lateral da borda, visível por cima e de lado. Ângulos na convenção
     (cos a, -sin a) em x e z, os mesmos de pontoSolda. */
  const anel = (m, a0, a1) => { m.geometry.dispose(); m.visible = a1 - a0 > 0.001; if (!m.visible) return; m.geometry = new THREE.TorusGeometry(r + 0.034, 0.02, 6, Math.max(2, Math.ceil((a1 - a0) * 12)), a1 - a0); m.rotation.set(-Math.PI / 2, 0, a0); m.position.y = h + 0.025; };
  g.userData.soldar = (u, inicio = 0, esfriar = 0) => { u = clamp(u); const tot = u * Math.PI * 2, q = Math.min(tot, Math.PI * 2 * 0.2 * (1 - clamp(esfriar))); anel(fria, inicio, inicio + tot - q); anel(quente, inicio + tot - q, inicio + tot); };
  /* pontoSolda(u, inicio): ponto (local) onde a ponta da solda encosta para a costura chegar a u volta(s): em cima do
     tampo, rente à borda (raio r - 0,04, fora da fenda), y = topo da tampa. Passe a alcancar() do braço. */
  g.userData.pontoSolda = (u = 0, inicio = 0) => { const a = inicio + clamp(u) * Math.PI * 2, q = r - 0.04; return V(Math.cos(a) * q, h + 0.05, -Math.sin(a) * q); };
  g.userData.soldar(0); g.userData.tampa = tampa; g.userData.raio = r; g.userData.altura = h; g.userData.fenda = V(-r * 0.45, h + 0.06, 0);
  return g;
}
/* Poeira: bolas bege translúcidas que aparecem em volta da base (raio rb) e somem. Interface: userData.t(tempo):
   tempo em s desde o impacto; some até ~0,4 s. */
export function poeira(rb = 0.5, o = {}) {
  const g = new THREE.Group(); const n = o.n ?? 8; const bs = []; for (let i = 0; i < n; i++) { const mat = chapado(C.poeira, { transparent: true, depthWrite: false }); const m = new THREE.Mesh(new THREE.SphereGeometry(1, 16, 10), mat); m.renderOrder = 41; g.add(m); bs.push({ m, mat, a: i / n * Math.PI * 2 + 0.3, k: 0.8 + (i % 3) * 0.15 }); }
  g.userData.t = (tempo) => { const v = tempo / (o.vida ?? 0.4); for (const b of bs) { b.m.visible = v > 0 && v < 1; if (!b.m.visible) continue; const e = easeOut(v); const rr = rb * (0.9 + 0.5 * e); b.m.position.set(Math.cos(b.a) * rr, 0.12 + 0.15 * e * b.k, Math.sin(b.a) * rr); b.m.scale.setScalar(0.17 * b.k * (0.6 + 0.6 * e)); b.mat.opacity = 0.85 * (1 - v * v); } };
  g.userData.t(-1); return g;
}
/* Braço robô de solda: base cilíndrica laranja, dois segmentos laranja de seção quadrada com juntas redondas e
   ponta de solda preta retangular (sempre apontando para baixo). Base em y = 0.
   Interface: userData.alcancar(alvo): alvo = Vector3 em coordenadas LOCAIS do braço, onde a ponta da solda encosta;
   gira a base (yaw) e resolve os dois segmentos (cotovelo para cima). userData.ponta = Object3D na ponta (para
   prender as faíscas). Alcance: entre ~0,3 e L1 + L2. */
export function bracoRoboSolda(o = {}) {
  const g = new THREE.Group(); const L1 = o.L1 ?? 1.5, L2 = o.L2 ?? 1.25, lado = 0.16, hb = 0.42, pontaL = 0.3; const R = C.robo;
  cyl(0.34, 0.38, hb, R, { parent: g, pos: [0, hb / 2, 0], seg: 24 });
  const gira = grp(g, [0, hb, 0]); sph(0.17, R, { parent: gira, seg: 16, seg2: 12 });
  const omb = grp(gira, [0, 0.05, 0]); box(lado, L1, lado, R, { parent: omb, pos: [0, L1 / 2, 0], r: 0.02 });
  const cot = grp(omb, [0, L1, 0]); sph(0.13, R, { parent: cot, seg: 16, seg2: 12 }); box(lado * 0.9, L2, lado * 0.9, R, { parent: cot, pos: [0, L2 / 2, 0], r: 0.02 });
  const pulso = grp(cot, [0, L2, 0]); sph(0.1, R, { parent: pulso, seg: 14, seg2: 10 });
  const ponta = new THREE.Group(); pulso.add(ponta); box(0.08, pontaL, 0.08, C.roboPonta, { parent: ponta, pos: [0, -pontaL / 2, 0], r: 0.01 });
  const bico = new THREE.Object3D(); bico.position.y = -pontaL; ponta.add(bico);
  g.userData.alcancar = (alvo) => {
    const yaw = Math.atan2(alvo.x, alvo.z); gira.rotation.y = yaw;
    const px = Math.hypot(alvo.x, alvo.z), py = alvo.y + pontaL - hb - 0.05; /* ponto do pulso, no plano do braço */
    const D = Math.min(L1 + L2 - 1e-3, Math.max(Math.abs(L1 - L2) + 1e-3, Math.hypot(px, py)));
    const a2 = Math.acos((L1 * L1 + L2 * L2 - D * D) / (2 * L1 * L2)); const a1 = Math.atan2(px, py) - Math.acos((L1 * L1 + D * D - L2 * L2) / (2 * L1 * D));
    omb.rotation.x = a1; cot.rotation.x = Math.PI - a2; pulso.rotation.x = -(omb.rotation.x + cot.rotation.x); /* ponta sempre para baixo */
  };
  g.userData.alcancar(V(0, 1.0, 1.2)); g.userData.ponta = bico; return g;
}

/* ============================== TAKE 36: carro-forte ============================== */

/* Carro-forte: furgão cinza-escuro de traseira alta e quadrada, cabine na frente (+z), duas portas traseiras (-z)
   de dobradiça nas laterais, interior preto, faixa vermelha na borda de fechamento de cada porta, rodas pretas.
   Interface: userData.abrirPortas(u): 0 fechadas, 1 abertas ~105 graus (folhas viradas para trás). userData.vao =
   ponto (local) do meio do vão traseiro no piso do baú (onde a lata entra). */
export function carroForte(o = {}) {
  const g = new THREE.Group(); const W = 2.3, Hb = 2.7, Lb = 4.2, piso = 0.75, K = C.carroForte;
  const e = 0.06; /* baú oco aberto atrás */
  box(W, e, Lb, K, { parent: g, pos: [0, piso, 0], r: 0.01 }); box(W, e, Lb, K, { parent: g, pos: [0, piso + Hb, 0], r: 0.01 });
  for (const s of [-1, 1]) box(e, Hb, Lb, K, { parent: g, pos: [s * (W / 2 - e / 2), piso + Hb / 2, 0], r: 0.01 });
  box(W, Hb, e, K, { parent: g, pos: [0, piso + Hb / 2, Lb / 2], r: 0.01 });
  box(W - 2 * e - 0.01, Hb - 0.08, Lb - 0.1, T(C.interior, { side: THREE.BackSide }), { parent: g, pos: [0, piso + Hb / 2, 0.02], r: 0, out: false });
  /* cabine */
  box(W, 1.7, 1.6, K, { parent: g, pos: [0, piso + 0.85, Lb / 2 + 0.8], r: 0.08 }); box(W * 0.86, 0.6, 0.03, '#2f3d4d', { parent: g, pos: [0, piso + 1.25, Lb / 2 + 1.6], r: 0, out: false });
  box(W + 0.05, 0.45, Lb + 1.7, C.carroForteEsc, { parent: g, pos: [0, piso - 0.2, 0.8], r: 0.03 });
  for (const [x, z] of [[-1, -1.2], [1, -1.2], [-1, 2.9], [1, 2.9]]) cyl(0.48, 0.48, 0.35, '#141418', { parent: g, pos: [x * (W / 2 - 0.12), 0.48, z], rot: [0, 0, Math.PI / 2], seg: 24 });
  const portas = [-1, 1].map(s => { const dob = grp(g, [s * W / 2, piso + Hb / 2, -Lb / 2]); const f = new THREE.Group(); dob.add(f);
    box(W / 2, Hb, 0.06, K, { parent: f, pos: [-s * W / 4, 0, -0.03], r: 0.01 }); box(0.05, Hb * 0.9, 0.07, C.faixaVermelha, { parent: f, pos: [-s * (W / 2 - 0.04), 0, -0.035], r: 0, out: false });
    box(0.06, 0.3, 0.05, '#9aa0a8', { parent: f, pos: [-s * (W / 2 - 0.2), 0, -0.08], r: 0.01, out: false }); return { dob, s }; });
  g.userData.abrirPortas = (u) => { const a = ease(clamp(u)) * 1.83; portas.forEach(({ dob, s }) => { dob.rotation.y = -s * a; }); };
  g.userData.abrirPortas(o.abertas ?? 1); g.userData.vao = V(0, piso + 0.03, -Lb / 2); return g;
}

/* ============================== AMBIENTES MONTADOS ============================== */
/* Cada função monta o cenário na cena e devolve { pecas, marcas }: pecas = referências (para animar),
   marcas = posições de referência para Câmera e Atuação (onde cada personagem fica, para onde olha) e câmeras
   aproximadas dos quadros da referência (camTNN: pos, alvo, fov). o.luzes = false não cria as luzes. */

function luzesDia(scene, alvo = V(0, 0, 0), o = {}) {
  scene.add(new THREE.HemisphereLight('#ffffff', '#c9a27e', 1.55)); const sun = new THREE.DirectionalLight('#fff4e2', 2.1); sun.position.set(alvo.x + (o.sx ?? 10), 22, alvo.z + (o.sz ?? 12)); sun.target.position.copy(alvo); sun.castShadow = true; sun.shadow.mapSize.set(4096, 4096);
  const L = o.L ?? 22; Object.assign(sun.shadow.camera, { left: -L, right: L, top: L, bottom: -L, near: 1, far: 90 }); sun.shadow.bias = -0.0006; scene.add(sun, sun.target); return sun;
}
function luzesSala(scene, alvo = V(0, 0, 2)) {
  scene.add(new THREE.HemisphereLight('#ffffff', '#8a90a8', 1.45)); const s = new THREE.DirectionalLight('#ffffff', 1.6); s.position.set(alvo.x + 4, 8, alvo.z + 7); s.target.position.copy(alvo); s.castShadow = true; s.shadow.mapSize.set(2048, 2048);
  Object.assign(s.shadow.camera, { left: -10, right: 10, top: 10, bottom: -10, near: 1, far: 30 }); s.shadow.bias = -0.0005; scene.add(s, s.target); return s;
}
const chao = (scene, cor, n = 400) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(n, n), T(cor)); m.rotation.x = -Math.PI / 2; m.receiveShadow = true; scene.add(m); return m; };

/* Take 21: pátio com o caminhão fora de estrada (caminhaoFora). O caminhão fica com a origem em (0, 0, 0), girado
   1,35 rad: a lateral do lado da câmera (com a roda dianteira que cai, local -x) e a frente (grade, escada,
   plataforma) ficam à vista, como na referência, onde a roda aparece quase redonda à esquerda e a grade à direita.
   O ladrão fica em pé à frente da quina da plataforma, entre a câmera e a grade. Ao fundo à direita, caminhões
   marrons em fila e um arbusto. */
export function ambientePatioCaminhao(scene, o = {}) {
  scene.background = new THREE.Color(C0.sky); if (o.luzes !== false) luzesDia(scene, V(1.5, 0, 2), { L: 26 });
  const p = {}; p.chao = chao(scene, C.chaoClaro);
  p.caminhao = at(scene, caminhaoFora({ lado: -1 }), 0, 0, 0, 1.35); p.caminhao.updateMatrixWorld(true);
  p.fumaca = fumacaMotor({ raio: 0.8, sobe: 3.4 }); p.fumaca.position.copy(p.caminhao.localToWorld(p.caminhao.userData.pontoCapo.clone())); scene.add(p.fumaca);
  p.marrons = [[6.2, -5, 1.35], [10.5, -8, 1.4], [14.8, -11, 1.45]].map(([x, z, r]) => at(scene, caminhaoQuebra({ marrom: true, carga: true }), x, 0, z, r));
  p.arbustos = [[6.8, -2.5, 0.55], [11, -5, 0.6], [-9, -12, 0.8]].map(([x, z, r]) => at(scene, arbusto(r), x, 0, z));
  p.terra = at(scene, A.hill2(90, 3, C0.hill), 10, 0, -70);
  const rp = p.caminhao.localToWorld(p.caminhao.userData.roda.position.clone());
  return { pecas: p, marcas: {
    ladrao: { pos: V(3.45, 0, 4.4), olha: '-z no início (de três quartos de costas para a câmera, rotation.y ~ PI + 0,5); vira para +z de 0,5 a 0,7 s' },
    rodaNoEixo: { pos: rp, nota: 'roda no eixo; caminhao.userData.soltarRoda(u) de 0,2 a 0,5 s; deitada, ela fica à esquerda do ladrão, embaixo da plataforma' },
    camT21: { pos: V(2.88, 1.4, 14.4), alvo: V(2.7, 1.4, 4.4), fov: 50, nota: 'aprox. o quadro de 0 s do take 21: olhando reto, horizonte a 50%; roda à esquerda (30 a 65%), grade e escada à direita do centro, caçamba saindo pelo topo' },
  } };
}

/* Takes 22 a 25: cerca de tela com fios elétricos por cima. Cerca ao longo de x em z = 0 (trilho a 2,6 m); o lado do
   ladrão é +z. Atrás da cerca (-z): morro verde-oliva, montes de terra laranja, escritório branco e picape branca
   (take 24), caixa-d'água (take 23). Do lado do ladrão: balcão de madeira (take 23). */
export function ambienteCerca(scene, o = {}) {
  scene.background = new THREE.Color(C0.sky); if (o.luzes !== false) luzesDia(scene, V(0, 0, 0));
  const p = {}; p.chao = chao(scene, C0.sand);
  p.cerca = []; for (let i = -6; i <= 6; i++) p.cerca.push(at(scene, A.meshFence2(4, 2.6), i * 4, 0, 0));
  p.fios = at(scene, fiosEletricos([-30, 4.6, -1.5], [30, 5.6, -1.5], { n: 4, dy: 0.42, barriga: 0.8 }), 0, 0, 0);
  for (const x of [-30, 30]) at(scene, A.lightTower2(5.5), x, 0, -1.5);
  p.morro = [at(scene, A.hill2(60, 7, '#c0ab62'), -6, 0, -48), at(scene, A.hill2(70, 6, '#c0ab62'), 30, 0, -55)];
  p.montes = [[-7, -9, 2.8, 3.0], [3, -14, 3.6, 3.4], [12, -12, 3.0, 2.6], [-15, -16, 4, 3.2]].map(([x, z, r, h]) => at(scene, A.pile2(r, h), x, 0, z));
  p.escritorio = at(scene, A.office2(8, 2.6, 3, 6), 6, 0, -9.5);
  p.picape = at(scene, A.pickup2(), 1.4, 0, -6.5, Math.PI / 2 - 0.2);
  p.caixaDagua = at(scene, A.waterTank2(), 3.5, 0, -3.2);
  p.balcao = at(scene, balcaoMadeira(1.8, 1.0, 0.7), 1.9, 0, 1.5);
  p.lampada = lampadaIdeia(); p.lampada.userData.acender(0); scene.add(p.lampada);
  return { pecas: p, marcas: {
    ladrao: { pos: V(0, 0, 1.6), olha: '+z (de costas para a cerca) nos takes 22 e 24; -z (de frente para a cerca) no take 25; +x no take 23 (balcão à frente, à direita)' },
    lampada: { nota: 'coloque 0,55 acima do topo do pombo (lampada.position) e copie o quaternion da câmera a cada quadro' },
    camT22: { pos: V(0.1, 1.75, 4.7), alvo: V(0, 2.0, 1.6), fov: 44, nota: 'close do rosto, cerca e fios atrás' },
    camT23: { pos: V(1.0, 2.0, 3.8), alvo: V(0.6, 1.55, 1.2), fov: 50, nota: 'lado, balcão em primeiro plano à direita' },
    camT24: { pos: V(0.75, 1.35, 2.5), alvo: V(0.1, 1.15, 1.55), fov: 48, nota: 'close lateral das mãos; escritório e picape atrás da cerca' },
    camT25: { pos: V(0.2, 1.75, 3.6), alvo: V(0, 2.4, 0), fov: 50, nota: 'atrás do ladrão, olhando a cerca; sobe e inclina para cima' },
  } };
}

/* Take 26: esteira com a redoma. Esteira ao longo de x (corrimão amarelo), topo da esteira em y = 1,08; ladrão atrás
   (z < 0) de frente para +z. Ao fundo: picape, caçamba amarela (caminhão), caixa-d'água, cerca, fios e montes. */
export function ambienteEsteiraRedoma(scene, o = {}) {
  scene.background = new THREE.Color(C0.sky); if (o.luzes !== false) luzesDia(scene, V(0, 0, 0));
  const p = {}; p.chao = chao(scene, C0.sand);
  p.esteira = at(scene, A.conveyor2(14, true), 0, 0, 0);
  p.pedras = []; setSeed(26); for (let i = 0; i < 40; i++) { const r = 0.09 + rnd() * 0.06; const k = A.rock(r, A.C.rock, i + 260); k.position.set(-7 + rnd() * 14, 1.08 + r * 0.7, (rnd() - 0.5) * 0.7); k.rotation.set(rnd() * 3, rnd() * 3, 0); scene.add(k); p.pedras.push(k); }
  p.redoma = at(scene, redomaVidro(3.4, 2.6, 2.4), 0, 1.45, -0.5); p.redoma.userData.descer(0);
  p.picape = at(scene, A.pickup2(), -5, 0, -7, Math.PI / 2 + 0.3);
  p.caminhao = at(scene, A.dumpTruck2(false), 6, 0, -9, -0.4);
  p.caixaDagua = at(scene, A.waterTank2(), -1.5, 0, -5.5);
  p.cerca = []; for (let i = -5; i <= 5; i++) p.cerca.push(at(scene, A.meshFence2(4, 2.6), i * 4, 0, -12));
  p.fios = at(scene, fiosEletricos([-30, 5.2, -12.5], [30, 6.0, -12.5], { n: 3, dy: 0.42 }), 0, 0, 0);
  p.montes = [[-8, -20, 4, 3.4], [4, -24, 5, 4], [14, -20, 3.5, 3]].map(([x, z, r, h]) => at(scene, A.pile2(r, h), x, 0, z));
  p.morro = at(scene, A.hill2(80, 8, '#c0ab62'), -10, 0, -60);
  return { pecas: p, marcas: {
    ladrao: { pos: V(0, 0, -1.05), olha: '+z (mãos sobre a esteira); dentro da redoma depois de 0,6 s' },
    esteira: { nota: 'topo em y = 1,08; pedras andam em -x (ficha: do fundo à direita para perto à esquerda)' },
    camT26: { pos: V(-4.2, 2.6, 3.4), alvo: V(0.2, 1.2, -0.6), fov: 50, nota: 'aprox. 0 s: alta, à esquerda, olhando ao longo da esteira' },
    camT26fim: { pos: V(0, 1.55, 2.4), alvo: V(0, 1.6, -1.0), fov: 50, nota: 'aprox. 2,1 s: de frente para o ladrão, atrás do vidro' },
  } };
}

/* Takes 27, 30 e 36: exterior do galpão de processamento. Fachada em z = 6 (face +z), galpão de x = -8 a 8.
   Na fachada: placa alta, 3 janelas com persiana, porta de enrolar (à direita), placa de vagas e tambores ao lado
   da porta. Atrás da câmera do take 36 (lado +x da porta): carro-forte de traseira para a porta. */
export function ambienteGalpao(scene, o = {}) {
  scene.background = new THREE.Color(C0.sky); if (o.luzes !== false) luzesDia(scene, V(2, 0, 6), { sx: 6, sz: 14 });
  const p = {}; p.chao = chao(scene, C0.sand);
  p.galpao = at(scene, galpaoProcessamento(16, 6.5, 12), 0, 0, 0); const F = 6;
  p.placa = at(scene, placaFachada(TX.fachada, 8.2, 1.0), -2.2, 5.2, F);
  p.janelas = [-5.0, -2.2, 0.6].map(x => at(scene, janelaPersiana(1.3, 0.95), x, 3.8, F));
  p.porta = at(scene, portaEnrolar(2.6, 3.1), 4.4, 0, F);
  p.placaVagas = at(scene, placaVagas(1.05, 0.78, 1.7), 2.9, 0, F + 0.35, -0.12);
  p.tambores = [[C.tamborVerde, 0.5, F + 1.5], [C.tamborAzul, 1.3, F + 1.0], [C.tamborVermelho, 2.6, F + 1.2]].map(([c, x, z]) => at(scene, tambor(c), x, 0, z));
  p.nuvens = o.nuvens === false ? [] : [[10, 10.5, -4, 3], [-12, 13, -18, 3.5]].map(([x, y, z, s]) => at(scene, nuvem(), x, y, z, 0, s));
  if (o.carroForte !== false) p.carroForte = at(scene, carroForte(), 9.6, 0, F + 1.9, Math.PI / 2); /* traseira a ~1,8 m da porta: vão por onde o guarda passa com a lata (referência do take 36) */
  return { pecas: p, marcas: {
    ladraoT30: { pos: V(1.3, 0, F + 0.45), olha: '+z; agachado atrás do tambor azul até 1,4 s, depois um passo para (2,0; 0; F + 0,55), entre o azul e o vermelho, ao lado da placa' },
    guardaLata: { pos: V(4.4, 0, F + 0.5), anda: 'até a traseira do carro-forte (carroForte.userData.vao)' },
    guardaEscolta: { pos: V(2.5, 0, F + 1.6), anda: '+x ao lado do guarda da lata' },
    camT27: { pos: V(-8.0, 1.0, F + 6.5), alvo: V(-0.5, 3.8, F), fov: 56, nota: 'aprox. 0 s: baixa, na diagonal, olhando para cima ao longo da parede' },
    camT30: { pos: V(-3.2, 1.0, F + 8.5), alvo: V(2.0, 1.4, F), fov: 46, nota: 'aprox. 0 s: baixa, a ~8 m, parede na diagonal' },
    camT36: { pos: V(4.0, 1.0, F + 9.5), alvo: V(5.9, 1.4, F + 1.0), fov: 48, nota: 'aprox. 0 s: entre a porta (esquerda) e a traseira do carro-forte (direita)' },
  } };
}

/* Takes 28 a 35: sala da máquina de triagem. Parede do fundo em z = 0 (face +z), faixa listrada a 1,7 m.
   Linha de queda em x = 0: calha de despejo no alto (boca em y = 3,1), feixe de raio X em y = 1,95 (da caixa
   detectora em x = 1,4 para a esquerda), bocais de ar à esquerda em y = 1,55, caçamba de rejeito embaixo.
   O sopro joga o diamante para +x, na calha inclinada (alto em x = 0,9, y = 1,35), que desce até a fenda da caixa
   azul (no piso, em x ~ 3,9). Lata de aço e braço robô substituem a caixa nos takes 34 e 35 (mesmo lugar).
   Máquina de triagem (vista de fora, take 32) à esquerda, em x = -8; placa SÓ AUTORIZADOS alta na parede. */
export function ambienteSalaMaquina(scene, o = {}) {
  if (o.luzes !== false) luzesSala(scene, V(1.5, 0, 2)); scene.background = new THREE.Color(C.paredeInterna);
  const p = {}; const ZL = 1.3; /* z da linha de queda */
  p.piso = at(scene, pisoLadrilhoGrande(30, 16, 1.2), 0, 0, 8);
  p.parede = at(scene, paredeInterna(30, 7), 0, 0, 0);
  p.faixa = at(scene, faixaListrada(30, 0.26), 0, 1.75, 0);
  p.calhaDespejo = at(scene, calhaDespejo(2.2, 0.42), 0, 3.1, ZL);
  p.pilares = [-1.7, 1.9].map(x => at(scene, pilarAmarelo(4.6, 0.28), x, 0, ZL - 0.7));
  p.painel = at(scene, painelRoxo(TX.painel, 2.4, 0.9), -2.3, 3.9, ZL - 0.6);
  p.feixe = at(scene, feixeRaioX(3.0, 0.16, 0.9), -0.1, 1.95, ZL);
  p.detector = at(scene, caixaDetectora(1.0, 1.1, 1.0), 1.9, 1.95, ZL);
  p.bocais = at(scene, bocaisAr(5), -1.1, 1.55, ZL);
  p.sopro = nuvemAr(); p.sopro.position.copy(p.bocais.position).add(p.bocais.userData.saida); scene.add(p.sopro);
  p.cacamba = at(scene, cacambaRejeito(2.4, 1.8, 0.9), -0.2, 0, ZL);
  p.calhaInclinada = at(scene, calhaInclinada(2.9, 1.35, 0.75), 0.9, 0, ZL);
  p.caixa = at(scene, caixaAzul(), 0.9 + 2.9 + 0.05, 0, ZL + 0.05);
  p.lata = at(scene, lataAco(), p.caixa.position.x, 0, ZL + 0.05); p.lata.visible = false;
  p.poeira = poeira(0.5); p.poeira.position.copy(p.lata.position); scene.add(p.poeira);
  p.braco = at(scene, bracoRoboSolda(), p.caixa.position.x + 1.25, 0, ZL - 0.6); p.braco.visible = false;
  p.faiscasSolda = faiscas({ taxa: 50, duracao: 0.8, vel: 1.4 }); p.braco.userData.ponta.add(p.faiscasSolda);
  p.maquina = at(scene, maquinaTriagem(6, 2.4, 2.2), -8.0, 0, 1.4);
  p.tampaMaquina = tampaMaquina(); p.tampaMaquina.position.copy(p.maquina.userData.tampaPos).add(p.maquina.position); scene.add(p.tampaMaquina);
  p.faiscasParafuso = faiscas({ taxa: 25, duracao: 0.6, vel: 1.1, comp: 0.04, semente: 32 }); p.faiscasParafuso.position.set(-9.6, 0.45, 2.6); scene.add(p.faiscasParafuso);
  p.placaAutorizados = at(scene, placaAviso(TX.autorizados, 2.2, 0.42), 2.6, 3.4, 0.01);
  p.quina = at(scene, (() => { const g = new THREE.Group(); box(1.2, 7, 2.5, C.paredeInterna, { parent: g, pos: [0, 3.5, 1.25], r: 0 }); return g; })(), -4.2, 0, 0);
  return { pecas: p, marcas: {
    linhaDeQueda: { pos: V(0, 3.1, ZL), nota: 'boca da calha de despejo; pedras caem em -y até a caçamba (topo y = 0,9); feixe em y = 1,95' },
    sopro: { pos: p.sopro.position.clone(), nota: 'nuvemAr.userData.t(tempo); o diamante sai da queda para +x até calhaInclinada.userData.ponto(0)' },
    caixa: { pos: p.caixa.position.clone(), nota: 'fenda = caixa.position + caixa.userData.fenda; lata no mesmo lugar (take 34)' },
    ladraoAndaT31: { de: V(-4.5, 0, 3.2), ate: V(1.2, 0, 3.2), nota: 'de macacão, andando em +x; o guarda passa mais perto da câmera (z ~ 5)' },
    ladraoDeitadoT32: { pos: V(-9.4, 0, 2.7), nota: 'deitado de costas, cabeça em -z (embaixo da máquina, vão de 0,48), botas para +z; faíscas em faiscasParafuso' },
    ladraoAjoelhadoT33: { pos: V(p.caixa.position.x + 0.75, 0, ZL + 0.6), olha: '-x (para a caixa), de joelhos' },
    camT28: { pos: V(1.0, 2.5, ZL + 3.8), alvo: V(-0.3, 2.4, ZL), fov: 50, nota: 'boca da calha, olhando reto' },
    camT29: { pos: V(0.6, 1.9, ZL + 4.2), alvo: V(0.6, 1.6, ZL), fov: 52 },
    camT31: { pos: V(-1.0, 1.4, 7.5), alvo: V(-1.0, 1.5, 3.0), fov: 52 },
    camT32: { pos: V(-9.5, 0.5, 8.5), alvo: V(-9.5, 0.5, 2.5), fov: 55, nota: 'aprox. 0 s: baixa, a 6 m da frente da máquina, olhando reto; linha máquina-piso a ~50%, luzes (verde, amarela, verde, vermelha) a ~22%, pilares amarelos no topo; o ladrão deitado no centro-esquerda' },
    camT33: { pos: V(5.3, 2.4, ZL + 2.4), alvo: V(3.9, 0.6, ZL), fov: 50 },
    camT34: { pos: V(3.9, 1.5, ZL + 2.6), alvo: V(3.9, 0.6, ZL), fov: 50 },
    camT35: { pos: V(3.1, 1.6, ZL + 1.4), alvo: V(3.9, 1.0, ZL), fov: 50 },
  } };
}

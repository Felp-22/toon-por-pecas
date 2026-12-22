/* A cena inteira como função do tempo da fala. Nenhum instante guarda estado: quadro(t) sempre dá o mesmo desenho. */
import * as THREE from 'three';
import './luzdifusa.js';
import { criarPalco } from './palco.js';
import { criarBesouro, GROSSA, FINA, ALTURA, clarear } from './besouro.js';
import { criarMundo, criarMoitas, criarCarro, criarGosma, ambiente, RODA } from './mundo.js';
import { criarPassaro, BICO } from './passaro.js';
import { clamp, lerp, suave, mais, reta, cai, volta, trilha, cor } from './util.js';
import { sobrepor } from './letras.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z);
export const DUR = 19.9;
/* ---- marcos: saem das palavras gravadas ---- */
const w = await (await fetch('narracao/palavras.json')).json();
const limpa = (s) => s.toLowerCase().replace(/[.,!?]/g, '');
const ini = (p, n = 0) => { const l = w.filter(x => limpa(x[0]) === p); if (!l[n]) throw new Error('palavra ' + p); return l[n][1]; };
const T = { pousa: ini('estrada') + .02, esmaga: ini('esmaga') + .06, entao: ini('então'), engrossa: ini('engrossa'), c1: ini('camada') + .16, c2: ini('camada', 1) + .16, comp: ini('compensado'), c3: ini('compensado') + .24, agora: ini('agora'), bica: ini('bica') + .10, bico: ini('bico') + .06, quica: ini('quica') + .04, mas: ini('mas'), tanto: ini('tanto'), asas: ini('asas'), levanta: ini('levantam'), entao2: ini('então', 1), capas: ini('capas'), fecham: ini('fecham'), travam: ini('travam') + .12, quebra: ini('quebra-cabeça') };
const VEL = 34, REB0 = T.esmaga + .60, REB1 = T.entao + .02, VOLTA_A = T.esmaga - 1.0;
export const MARCOS = { ...T, REB0, REB1 };
const mundoT = (t) => t < REB0 ? t : t < REB1 ? lerp(REB0, VOLTA_A, mais((t - REB0) / (REB1 - REB0))) : VOLTA_A + (t - REB1);

const palco = criarPalco(), { renderer } = palco;
const scene = new THREE.Scene(); const ambN = ambiente(renderer), ambT = ambiente(renderer, true); scene.environment = ambN; scene.environmentIntensity = .55; scene.fog = new THREE.Fog('#b4c6c2', 34, 230);
const mundo = criarMundo(); scene.add(mundo.g);
const moitas = criarMoitas(); scene.add(moitas);
const besouro = criarBesouro(); scene.add(besouro.raiz);
const carro = criarCarro(); scene.add(carro.g);
const gosma = criarGosma(); scene.add(gosma.g);
const passaro = criarPassaro(); scene.add(passaro.g);
/* estúdio: plano azul logo abaixo do bicho; degradê preso à tela */
const estudio = new THREE.Mesh(new THREE.PlaneGeometry(60, 60).rotateX(-Math.PI / 2), new THREE.ShaderMaterial({ uniforms: { a: { value: 0 }, tela: { value: new THREE.Vector2(palco.W, palco.H) } }, transparent: true, depthWrite: false, vertexShader: 'void main(){ gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }', fragmentShader: 'uniform float a; uniform vec2 tela; void main(){ vec2 u=gl_FragCoord.xy/tela; float d=length((u-vec2(.47,.60))*vec2(.8,1.)); vec3 c=mix(vec3(.46,.80,.83),vec3(.19,.55,.68),smoothstep(.05,.75,d)); gl_FragColor=vec4(c,a); }' })); estudio.position.y = .03; estudio.renderOrder = 5; scene.add(estudio);
/* setas amarelas */
const matSeta = new THREE.MeshBasicMaterial({ color: new THREE.Color('#ded25a'), transparent: true, depthTest: false });
const seta = () => { const g = new THREE.Group(); const s = new THREE.Shape(); s.moveTo(0, .0); s.lineTo(.088, .20); s.lineTo(.022, .19); s.quadraticCurveTo(.040, .42, 0, .66); s.quadraticCurveTo(-.040, .42, -.022, .19); s.lineTo(-.088, .20); const m = new THREE.Mesh(new THREE.ShapeGeometry(s), matSeta); m.renderOrder = 20; g.add(m); scene.add(g); return g; };
const setas = Array.from({ length: 6 }, seta);

/* luz: sol macio e céu espalhado (cada amostra desloca as duas, o que dá sombra macia e sombra de contato) */
const sol = new THREE.DirectionalLight('#fff6ea', 2.5), abo = new THREE.DirectionalLight('#ecf1fa', 1.35), hemi = new THREE.HemisphereLight('#e6edf5', '#7a6f5a', .60); scene.add(sol, sol.target, abo, abo.target, hemi);
for (const [l, s] of [[sol, 2048], [abo, 1024]]) { l.castShadow = true; l.shadow.mapSize.set(s, s); l.shadow.bias = -.0006; l.shadow.normalBias = .012; l.shadow.camera.near = 1; l.shadow.camera.far = 90; }

/* ---- câmera: giro e altura em graus em volta do bicho ---- */
const K = (t, giro, alt, dist, ax, ay, az, fov, rolo = 0, sobe = 0) => ({ t, giro, alt, dist, ax, ay, az, fov, rolo, sobe });
const CAM = [
  K(0, 24, -22, 8.4, 0, -.10, 0, 44), K(.45, 34, -4, 7.4, 0, -.1, 0, 44), K(T.pousa - .10, 42, 11, 6.8, 0, .25, 0, 44), K(T.pousa + .16, 40, 12, 6.8, .05, .05, 0, 42),
  K(T.pousa + .85, 37, 9, 9.0, 0, .75, 0, 42), K(T.esmaga - .06, 33, 11, 9.0, .1, .60, 0, 42), K(T.esmaga + .22, 30, 25, 11.4, 0, .10, 0, 42), K(REB1 - .06, 31, 21, 9.8, 0, .15, 0, 42),
  K(REB1 + .50, 4, 7, 5.9, -.10, .72, 0, 40), K(T.engrossa + .1, 2, 6, 7.0, -.24, .85, 0, 40), K(T.c1 + .25, -9, 4, 6.5, -.26, .86, 0, 40), K(T.c2 + .1, -27, 13, 6.9, -.44, .85, 0, 40), K(T.c2 + .52, -34, 11, 6.8, -.50, .80, 0, 40),
  K(T.comp - .12, 25, 6, 8.6, -.14, .86, 0, 40), K(T.agora - .30, 33, 4, 8.4, -.12, .74, 0, 40),
  K(T.agora + .30, 6, 6, 10.6, .22, 1.62, 0, 42), K(T.bico, 11, 6, 10.0, .16, 1.55, 0, 42), K(T.quica + .35, 16, 7, 9.6, .12, 1.50, 0, 42),
  K(T.mas + .22, 34, 9, 7.9, -.42, .95, 0, 42), K(T.asas, 41, 9, 7.6, -.44, .98, 0, 42), K(T.levanta + .30, 26, 17, 6.8, -.30, .85, 0, 42), K(T.entao2 - .02, 18, 24, 5.0, -.05, .62, 0, 42),
  K(T.capas + .02, -8, 80, 6.8, .0, .55, 0, 40, 58, .075), K(T.fecham - .1, 0, 86, 6.4, .0, .55, 0, 40, 82, .075), K(T.travam + .15, 0, 86, 6.2, -.02, .55, 0, 40, 96, .072), K(T.quebra - .02, 0, 85, 6.5, .0, .55, 0, 40, 103, .055),
  K(T.quebra + .52, 48, 20, 7.0, -.22, .62, 0, 42, 0), K(T.quebra + .60, 48.6, 19.8, 6.95, -.22, .62, 0, 42, 0), K(DUR, 49.6, 19.2, 6.8, -.22, .68, 0, 42, 0)];
const campo = (n) => trilha(CAM.map(k => [k.t, k[n]]));
const cam = Object.fromEntries(['giro', 'alt', 'dist', 'ax', 'ay', 'az', 'fov', 'rolo', 'sobe'].map(n => [n, campo(n)]));

/* andar: distância percorrida, sempre crescente; pés presos ao chão */
const andar = (t) => { const v = [[T.pousa + .35, T.esmaga - .25, .55]]; let d = 0; for (const [a, b, x] of v) d += x * suave(a, b, Math.min(t, b)); return d; };
const andar2 = (t) => .75 * suave(REB1 + .3, T.engrossa, t) + 1.2 * suave(T.quebra + .3, DUR + .6, t);
const pisc = [T.pousa + .02, T.entao + .55, T.c1 + .02, T.c2 + .02, T.c3 + .02, T.agora + .40, T.bica, T.bico, T.quica, T.asas + .3, T.levanta + .28, T.travam + .02, T.quebra + .9];
const pancada = (t, t0, d = .28) => t < t0 ? 0 : suave(0, .035, t - t0) * Math.exp(-(t - t0) / d * 4.2) * Math.cos((t - t0) / d * 8);

const BICADAS = [T.agora + .42, (T.agora + .42 + T.bica) / 2, T.bica, (T.bica + T.bico) / 2, T.bico, (T.bico + T.quica) / 2, T.quica];
const encolhe = (tau) => tau > T.pousa ? lerp(1, .42, suave(T.esmaga - .150, T.esmaga - .075, tau)) : 1;
let sBes = 0, sombraCarro = 0;
const TOPO = ALTURA + GROSSA.H; // topo da casca grossa
function montar(t) {
  const tau = mundoT(t);
  /* besouro */
  const queda = 1 - reta(0, T.pousa, tau), y = tau < T.pousa ? 33 * (1 - Math.pow(1 - queda, 1.55)) * 1 : 0;
  const alturaQ = tau < T.pousa ? 33 * (1 - Math.pow(tau / T.pousa, 1.7)) : 0;
  const ar = 1 - suave(T.pousa - .17, T.pousa - .005, tau), pendeQ = suave(T.pousa * .55, T.pousa * .85, tau);
  const d = andar(tau) + (t > REB1 ? andar2(t) : 0), x = d;
  let sobe = 0, incl = 0, rola = 0, giro = 0;
  incl += tau < T.pousa ? lerp(-.05, -.78, suave(0, T.pousa * .35, tau)) * (1 - suave(T.pousa * .62, T.pousa, tau)) : 0;
  rola += tau < T.pousa ? .30 * Math.sin(tau * 5.2) * (1 - suave(T.pousa * .7, T.pousa, tau)) : 0;
  sobe -= .18 * pancada(tau, T.pousa, .58);
  for (const [q, f] of [[T.c1, .07], [T.c2, .07], [T.c3, .11], ...BICADAS.map(q => [q, q === T.quica ? .085 : .06])]) sobe -= f * Math.max(0, pancada(t, q, .26));
  // tentativa de voo: sobe pouco, treme e cai duas vezes
  const TENTA = [T.quebra + .50, T.quebra + .80], forca = TENTA.reduce((s, q) => s + suave(q, q + .16, t) * (1 - cai(q + .17, q + .22, t)), 0); sobe += .05 * forca - TENTA.reduce((s, q) => s + .07 * pancada(t, q + .22, .22), 0); incl += .05 * forca;
  const abre = .28 * forca + (1 + .16 * pancada(t, T.asas + .02, .5) + .18 * pancada(t, T.levanta + .16, .5)) * volta(T.mas + .02, T.mas + .36, t, 1.2) * (1 - suave(T.entao2 - .02, T.capas - .05, t)), bate = suave(T.mas + .30, T.mas + .50, t) * (1 - suave(T.levanta + .20, T.levanta + .42, t));
  const voo = (a, b, h) => h * suave(a, a + (b - a) * .55, t) * (1 - cai(b - .19, b, t));
  const v1 = voo(T.tanto - .10, T.asas + .02, .60), v2 = voo(T.asas + .38, T.levanta + .16, .36); const agacha = (q) => suave(q - .17, q - .05, t) * (1 - suave(q - .03, q + .05, t)); sobe += v1 + v2 - .11 * (agacha(T.tanto - .06) + agacha(T.asas + .42)); const arV = clamp((v1 + v2) / .16);
  incl += .16 * arV + .012 * Math.sin(t * 61) * bate; rola += .05 * arV * Math.sin(t * 9);
  sobe -= .14 * pancada(t, T.asas + .02, .46) + .16 * pancada(t, T.levanta + .16, .50);
  const respira = .008 * Math.sin(t * 3.1); sobe += respira;
  /* camadas */
  const g = suave(T.c3, T.c3 + .22, t), some = g >= .999;
  const sai = volta(T.engrossa - .02, T.engrossa + .42, t, .9);
  const a0 = .30 * sai * (1 - cai(T.c1 - .16, T.c1, t)), b1 = .58 * sai * (1 - cai(T.c2 - .18, T.c2, t)), b2 = (.88 * sai - .22 * suave(T.c2, T.c2 + .25, t)) * (1 - cai(T.c3 - .18, T.c3, t));
  const vis = t > T.engrossa - .02 && !some, cresce = suave(T.engrossa - .02, T.engrossa + .26, t);
  /* emenda de quebra-cabeça */
  const dentes = suave(T.capas + .02, T.fecham - .22, t);
  const vao = t < T.entao2 ? 0 : .185 * suave(T.entao2 + .10, T.capas + .04, t) * lerp(1, .42, suave(T.fecham - .05, T.travam - .20, t)) * (1 - cai(T.travam - .16, T.travam, t));
  const creme = suave(T.capas - .1, T.capas + .2, t) * (1 - .45 * suave(T.travam + .05, T.travam + .35, t)) * (1 - suave(T.quebra - .30, T.quebra - .02, t));
  let pisca = 0; for (const p of pisc) pisca = Math.max(pisca, 1 - Math.min(1, Math.abs(t - p - .05) / .085)); pisca = suave(.05, .75, pisca);
  if (tau > T.esmaga - .24 && t < REB1) pisca = suave(T.esmaga - .24, T.esmaga - .16, tau) * (1 - suave(REB1 - .14, REB1 - .02, t));
  const triste = suave(T.levanta + .2, T.levanta + .4, t) * (1 - suave(T.entao2 - .02, T.entao2 + .12, t)); pisca = Math.max(pisca, .30 * triste);
  const susto = suave(T.esmaga - .75, T.esmaga - .5, tau) * (t < REB1 ? 1 : 0) + (tau < T.pousa ? 1 : 0) + suave(T.agora, T.agora + .2, t) * (1 - suave(T.quica + .3, T.mas, t)) + suave(T.capas, T.fecham, t);
  const kPneu = (() => { if (t >= REB1) return 1; const xx = d + (tau - T.esmaga) * VEL + 1.2; let l = 9; for (const e of [0, -26]) { const dx = Math.max(0, Math.abs(xx + e - (d - .1)) - 1.15); if (dx < RODA) l = Math.min(l, RODA - Math.sqrt(RODA * RODA - dx * dx)); } return tau > T.esmaga - .02 ? .13 : Math.min(encolhe(tau), clamp(l / 1.02, .13, 1)); })();
  if (t < REB1) { const meio = kPneu < .999 && kPneu > .131 ? 1 : 0; incl += .20 * meio; sobe -= .12 * suave(T.esmaga - .24, T.esmaga - .15, tau) * (1 - suave(T.esmaga, T.esmaga + .02, tau)); }
  sombraCarro = t < REB1 && tau > T.pousa ? suave(-10.5, -5.5, (tau - T.esmaga) * VEL) * (1 - suave(32, 38, (tau - T.esmaga) * VEL)) : 0;
  besouro.pose({ olhoAlt: Math.min(4.2, 1 / kPneu), tempo: t, x, y: alturaQ, sobe, inclina: incl, rola, giro, dist: d, ar: Math.max(ar, arV), pende: tau < T.pousa ? pendeQ : arV, grossa: g, dentes, creme, abre, vao, asa: suave(.25, .8, abre) * (1 - suave(T.levanta + .5, T.entao2 + .05, t)), bate: bate * .55 * Math.sin(t * 2 * Math.PI * 10.5) + .1,
    camadas: [{ v: vis, a: a0, k: cresce }, { v: vis, a: b1, k: cresce }, { v: vis, a: b2, k: cresce }], pisca, susto: clamp(susto), olhaY: .35 * suave(T.pousa + .5, T.pousa + .8, tau) * (tau < T.esmaga ? -1 : 0), olhaZ: .25 * suave(T.agora, T.agora + .3, t) * (1 - suave(T.quica + .4, T.mas, t)) - .25 * triste, olhaF: .5, cabZ: -.10 * triste + .06 * Math.sin(t * 2.3), cabY: .10 * Math.sin(t * 1.7), ant: .25 * Math.sin(t * 4) + susto * .5 + .9 * suave(T.entao2, T.capas, t) * (1 - suave(T.quebra, T.quebra + .4, t)) });
  /* carro e esmagamento: a altura livre debaixo do pneu manda na altura do bicho */
  const xr = d + (tau - T.esmaga) * VEL + 1.2; carro.g.visible = t < REB1 && tau > T.pousa; carro.pose(xr);
  let livre = 9; for (const e of [0, -26]) { const dx = Math.max(0, Math.abs(xr + e - (d - .1)) - 1.15); if (dx < RODA) livre = Math.min(livre, RODA - Math.sqrt(RODA * RODA - dx * dx)); }
  const alt = 1.02; let k = 1; if (t < REB1) { k = Math.min(encolhe(tau), clamp(livre / alt, .13, 1)); if (tau > T.esmaga - .02) k = .13; }
  const am = 1 - k; besouro.raiz.scale.set(1 + .22 * am, k, 1 + .22 * am); besouro.raiz.position.set(-d * .22 * am, .004 * am, 0);
  gosma.pose(t < REB1 ? tau - T.esmaga + .055 : 0, d);
  /* pássaro */
  passaro.g.visible = t > T.agora - .35 && t < T.mas + .25;
  if (passaro.g.visible) {
    const chega = 1 - suave(T.agora - .35, T.agora + .12, t), foge = suave(T.quica + .42, T.mas + .12, t);
    const alvoB = V(-.36, TOPO, 0), angP = -Math.PI / 2 - .22, HP = [alvoB.x - Math.cos(angP) * (BICO + .55), alvoB.y - Math.sin(angP) * (BICO + .55)];
    const bic = (q, rec) => { const a = cai(q - .10, q, t), r = suave(q + .035, q + rec, t); return a * (1 - r); };
    const p = Math.max(...BICADAS.map(q => bic(q, .17))); const ergue = BICADAS.reduce((s, q) => s + suave(q - .24, q - .13, t) * (1 - suave(q - .11, q - .03, t)), 0), olhada = 0, tonto = t > T.quica ? pancada(t, T.quica + .16, .5) * .5 : 0;
    const H0 = [.55, 3.45], armado = suave(T.agora + .1, T.agora + .4, t);
    passaro.pose({ x: x + 0.0 + foge * 5.5, y: chega * 6 + Math.sin(foge * Math.PI) * 1.0, hx: lerp(H0[0] - .35 * armado, HP[0], p) + .35 * tonto + .10 * Math.sin(t * 3), hy: lerp(H0[1] - .3 * armado, HP[1] + sobe, p) + .60 * ergue - .35 * olhada + .25 * suave(T.quica + .05, T.quica + .25, t), ang: lerp(-Math.PI + .75 + .25 * armado, angP + Math.PI * 0, p) - .16 * ergue + .22 * olhada + tonto * .5, corpo: p, pisca: Math.max(p > .85 ? 1 : 0, 1 - Math.min(1, Math.abs(t - T.quica - .42) / .09)), abre: suave(T.quica + .18, T.quica + .3, t), arrepia: suave(T.quica + .05, T.quica + .2, t) });
  }
  /* setas */
  const s1 = suave(T.engrossa + .30, T.engrossa + .46, t) * (1 - suave(T.c3 - .06, T.c3 + .06, t)), s2 = suave(T.fecham - .42, T.fecham - .22, t) * (1 - suave(T.travam + .04, T.travam + .22, t));
  setas.forEach((s, i) => { s.visible = false; if (s1 > .01 && i < 3) { s.visible = true; s.scale.setScalar(Math.max(.01, s1) * .85); s.position.set(x - .86 + i * .32, 1.42 - .07 * Math.sin(t * 9) - i * .05 - .45 * (.88 - b2), .30); s.rotation.set(0, cam.giro(t) * Math.PI / 180, 0); }
    else if (s2 > .01) { s.visible = true; const l = i < 3 ? 1 : -1, n = i % 3; s.scale.setScalar(Math.max(.01, s2) * .62); s.position.set(x - .26 - n * .44, 1.35, l * (.20 + vao * .9 + .05 * Math.sin(t * 9))); s.rotation.set(-Math.PI / 2, 0, l > 0 ? Math.PI * 0 : Math.PI, 'XYZ'); if (l > 0) s.rotation.set(-Math.PI / 2, 0, Math.PI); else s.rotation.set(-Math.PI / 2, 0, 0); } });
  /* estúdio */
  const az = suave(T.entao2 + .20, T.capas + .02, t) * (1 - suave(T.quebra + .02, T.quebra + .30, t)); estudio.visible = az > .002; estudio.material.uniforms.a.value = az; estudio.position.x = x; clarear(1 + .20 * az); scene.environment = az > .35 ? ambT : ambN;
  moitas.visible = tau < T.pousa && t < REB0;
  /* câmera */
  const gi = cam.giro(t) * Math.PI / 180, al = cam.alt(t) * Math.PI / 180, D = cam.dist(t), ro = cam.rolo(t) * Math.PI / 180;
  const alvo = V(x + cam.ax(t), alturaQ + cam.ay(t), cam.az(t)); let tr = 0; if (tau >= T.pousa && t < REB0) { const s = tau - T.pousa; tr -= 20 * s * Math.exp(-12 * s); } for (const [q, f] of [[T.esmaga, .10], [T.c1, .02], [T.c2, .02], [T.c3, .035], [T.levanta + .16, .03], [T.travam, .03]]) tr += f * pancada(t, q, .3);
  const xd = tau < T.pousa ? 0 : 0; alvo.y += tr + xd;
  const pos = V(alvo.x + Math.sin(gi) * Math.cos(al) * D, alvo.y + Math.sin(al) * D, alvo.z + Math.cos(gi) * Math.cos(al) * D); pos.y = Math.max(pos.y, .28);
  const frente = alvo.clone().sub(pos).normalize(), cima = al > 1.2 ? V(-Math.sin(gi), 0, -Math.cos(gi)) : V(0, 1, 0); const u0 = cima.clone().addScaledVector(frente, -cima.dot(frente)).normalize(); u0.applyAxisAngle(frente, ro);
  sBes = x;
  return { pos, alvo, up: u0, fov: cam.fov(t), lente: .017 * D / 6 * (1 - .8 * az), dx: .035, dy: .045 + cam.sobe(t), x, y: alturaQ, az };
}
function luzes(a, b, c, d, e) {
  sol.intensity = 2.5 * (1 - .72 * sombraCarro);
  const an = a * 6.2832, r = .055 * Math.sqrt(b); sol.target.position.set(e.x, e.y, 0); sol.position.set(e.x + 14 + Math.cos(an) * r * 34, e.y + 27, 15 + Math.sin(an) * r * 34);
  const ph = c * 6.2832, s = Math.sqrt(d) * .92, h = Math.sqrt(1 - s * s); abo.target.position.set(e.x, e.y, 0); abo.position.set(e.x + Math.cos(ph) * s * 30, e.y + h * 30, Math.sin(ph) * s * 30);
  const q = passaro.g.visible || carro.g.visible ? 11 : 4.2; for (const [l, k] of [[sol, 1.25], [abo, 1]]) { const sc = l.shadow.camera; if (sc.right !== q * k) { sc.left = -q * k; sc.right = q * k; sc.top = q * k; sc.bottom = -q * k; sc.updateProjectionMatrix(); } l.target.updateMatrixWorld(); }
}
const efeitos = (t) => ({ vhs: suave(REB0 - .02, REB0 + .06, t) * (1 - suave(REB1 - .06, REB1 + .06, t)), vin: 1 - .8 * suave(T.entao2 + .3, T.capas, t) * (1 - suave(T.quebra, T.quebra + .3, t)), obt: t > REB0 - .02 && t < REB1 + .04 ? .22 : Math.abs(t - T.esmaga) < .3 ? .5 : 1, am: Math.abs(t - T.esmaga) < .3 || t < T.pousa + .1 ? 1.6 : 1, exp: 1.28 });
const letras = await sobrepor(w, { ...T, REB0, REB1 });
const cena = { scene, montar, luzes, efeitos, sobrepor: letras };
window.frame = (t) => palco.quadro(cena, t).toDataURL('image/jpeg', .95);
window.MARCOS = MARCOS; window.READY = true;

/* O vídeo inteiro como UM plano só, função do tempo da fala. Nenhum corte: o bicho segue um caminho contínuo e a câmera gira em volta dele.
   camera.json diz, a cada 0,1 s, onde o bicho fica na tela (x, y, largura, altura) e de que ângulo se olha; enquadrar() acha a distância que cumpre isso.
   Nenhum instante guarda estado: quadro(t) sempre dá o mesmo desenho. */
import * as THREE from 'three';
import './luzdifusa.js';
import { criarPalco } from './palco.js';
import { criarBesouro, FINA, GROSSA, FERRO, ALTURA, clarear } from './besouro.js';
import { criarMundo, criarMoitas, criarCarro, criarGosma, criarCarvalho, ambiente, sombraMole, RODA as RODA0, ESC_CARRO, ROBLE } from './mundo.js';
import { criarPassaro, BICO } from './passaro.js';
import { criarLagarto } from './lagarto.js';
import { clamp, lerp, suave, mais, reta, cai, volta } from './util.js';
import { sobrepor } from './letras.js';

const RODA = RODA0 * ESC_CARRO, EIXO = 26 * ESC_CARRO, V = (x, y, z) => new THREE.Vector3(x, y, z), GR = Math.PI / 180, PI = Math.PI;
export const DUR = 73.9;
/* ---- marcos: saem das palavras gravadas ---- */
const w = await (await fetch('narracao/palavras.json')).json(), CAM = await (await fetch('camera.json')).json();
const limpa = (s) => s.toLowerCase().replace(/[.,!?]/g, '');
const ini = (p, n = 0) => { const l = w.filter(x => limpa(x[0]) === p); if (!l[n]) throw new Error('palavra ' + p); return l[n][1]; };
const T = {
  pousa: .95, esmaga: ini('esmaga') + .06, entao: ini('então'), engrossa: ini('engrossa'), c1: ini('camada') + .10, c2: ini('camada', 1) + .10, comp: ini('compensado'), c3: ini('compensado') + .30, agora: ini('agora'), bica: ini('bica'), quica: ini('quica') + .04,
  mas: ini('mas'), capas: ini('capas'), abrem: ini('abrem'), meio: ini('meio'), ali: ini('ali'), pneu: ini('pneu'), racha: ini('racha') + .05, entao2: ini('então', 1), elas: ini('elas'), fecham: ini('fecham'), travam: ini('travam') + .10, quebra: ini('quebra-cabeça'),
  voce: ini('você'), nunca: ini('nunca'), voa: ini('voa'), mas2: ini('mas', 1), costas: ini('costas') + .06, escudo: ini('escudo') + .06, so1: ini('só', 1),
  mas3: ini('mas', 2), lagarto: ini('lagarto'), fome: ini('fome'), vira: ini('vira'), barriga: ini('barriga'), procura: ini('procurando'), parte: ini('parte'), mole: ini('mole'), entao3: ini('então', 2), encolhe: ini('encolhe'), pernas: ini('pernas'), finge: ini('finge'), morto: ini('morto'), pedrinha: ini('pedrinha'), cutuca: ini('cutuca') + .12, espera: ini('espera'), perde: ini('perde'), paciencia: ini('paciência'), vai: ini('vai'), embora: ini('embora'),
  mas4: ini('mas', 3), asfalto: ini('asfalto'), qualquer: ini('qualquer'), passaro2: ini('pássaro', 1), ve: ini('vê'), longe: ini('longe'), entao4: ini('então', 3), aspera: ini('áspera'), calombos: ini('calombos'), arvore: ini('árvore'), agora2: ini('agora', 1), encosta: ini('encosta'), velho: ini('velho'), some: ini('some'),
  so: ini('só', 2), carro2: ini('carro', 1), voltando: ini('voltando'), uma: ini('uma', 1), quebra2: ini('quebra'), ovo: ini('ovo'), entao5: ini('então', 4), encaixes: ini('encaixes'), cedem: ini('cedem'), aos: ini('aos'), poucos: ini('poucos'), rachar: ini('rachar'), choque: ini('para-choque'),
  agora3: ini('agora', 2), aguenta: ini('aguenta'), trinta: ini('trinta'), mil: ini('mil'), peso: ini('peso'), pneu2: ini('pneu', 1), passa: ini('passa'), cima: ini('cima', 1), sai: ini('sai'), andando: ini('andando'), acabou: ini('acabou'), diabolico: ini('diabólico'), ferro: ini('ferro'), segue: ini('segue'), perfil: ini('perfil'), proximo: ini('próximo') };
const REB0 = T.esmaga + .54, REB1 = 4.02, REB2 = 4.28;           // rebobina: a fita para em REB1, o carro acaba de sair de ré em REB2
const BIC1 = Array.from({ length: 7 }, (_, i) => T.quica - (6 - i) * .34), BIC2 = [T.costas - .36, T.costas, T.costas + .36, T.escudo, T.so1 + .02];
const AZUL = [[14.52, 14.86, 20.22, 20.48], [54.72, 55.04, 59.98, 60.34]]; // entra e sai do fundo azul por fusão
export const MARCOS = { ...T, REB0, REB1, REB2, toque: T.esmaga - .10, ...Object.fromEntries(BIC1.map((q, i) => ['bica1_' + i, q])), ...Object.fromEntries(BIC2.map((q, i) => ['bica2_' + i, q])) };
/* linha suave com inclinação própria em cada ponto (sem ultrapassar): não para nos marcos, como a câmera do original */
const curva = (ks) => { const n = ks.length, h = [], d = [], m = Array(n).fill(0); for (let i = 0; i < n - 1; i++) { h[i] = ks[i + 1][0] - ks[i][0]; d[i] = (ks[i + 1][1] - ks[i][1]) / h[i]; } for (let i = 1; i < n - 1; i++) m[i] = d[i - 1] * d[i] <= 0 ? 0 : (h[i - 1] + h[i]) * 3 / ((2 * h[i] + h[i - 1]) / d[i - 1] + (h[i] + 2 * h[i - 1]) / d[i]);
  return (t) => { if (t <= ks[0][0]) return ks[0][1]; if (t >= ks[n - 1][0]) return ks[n - 1][1]; let i = 0; while (t >= ks[i + 1][0]) i++; const k = (t - ks[i][0]) / h[i], k2 = k * k, k3 = k2 * k; return (2 * k3 - 3 * k2 + 1) * ks[i][1] + (k3 - 2 * k2 + k) * h[i] * m[i] + (-2 * k3 + 3 * k2) * ks[i + 1][1] + (k3 - k2) * h[i] * m[i + 1]; }; };
const alvoCam = (t) => { const q = clamp(t / .1, 0, CAM.length - 1.001), i = Math.floor(q), f = q - i, a = CAM[Math.max(0, i - 1)], b = CAM[i], c = CAM[i + 1], d = CAM[Math.min(CAM.length - 1, i + 2)]; return [1, 2, 3, 4, 5, 6].map(k => .5 * (2 * b[k] + (c[k] - a[k]) * f + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * f * f + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * f * f * f)); };

/* ---- caminho do bicho: velocidade e rumo viram posição; no carvalho ele sobe por um quarto de círculo; depois salta para a areia ---- */
const vel = curva([[0, 0], [1.05, 0], [1.35, 1.7], [2.6, 1.5], [2.84, 0], [4.12, 0], [4.45, 1.9], [8.5, 1.6], [8.95, .30], [11.6, .30], [12.1, 1.3], [12.9, .7], [14.4, .5], [15.2, .25], [16.7, .25], [17.4, .35], [20.3, .5], [20.6, 1.6], [21.0, .7], [22.2, .6], [22.45, .30], [24.4, .35], [24.8, 1.8], [25.9, 1.5], [26.2, 0], [37.95, 0], [38.3, 1.6], [39.1, .8], [39.45, 0], [41.15, 0], [41.5, 1.4], [42.4, 2.4], [46.1, 2.9], [46.9, 5.0], [48.5, 5.0], [49.2, 1.2], [49.5, 0], [50.38, 0], [50.65, 1.25], [54.4, 1.5], [55.1, .35], [60.0, .35], [60.6, .2], [61.0, 0], [65.85, 0], [66.15, 2.0], [69, 1.5], [73.9, 1.3]]);
const rumo = curva([[0, 0], [38.3, 0], [39.25, -82 * GR], [41.15, -82 * GR], [42.2, -4 * GR], [45.3, -90 * GR], [50.0, -90 * GR]]), rumo2 = curva([[50.3, 90 * GR], [53.1, 90 * GR], [55.0, 0], [67.2, 0], [70.0, -30 * GR], [73.9, -30 * GR]]);
const TA = 46.15, SOLTA = 49.90, POUSA2 = 50.38, PASSO = 1 / 240, N_C = Math.ceil(DUR / PASSO) + 4, CX = new Float64Array(N_C), CZ = new Float64Array(N_C), CS = new Float64Array(N_C); let xArv = 0, zArv = 0;
for (let i = 1; i < N_C; i++) { const t = (i - .5) * PASSO, v = vel(t) * PASSO; CS[i] = CS[i - 1] + v; let r = 0, anda = 1; if (t < TA) r = rumo(t); else if (t < POUSA2) anda = 0; else r = rumo2(t); if (Math.abs(i * PASSO - POUSA2) < PASSO / 2) { CX[i] = CX[i - 1]; CZ[i] = zArv - .55; continue; } CX[i] = CX[i - 1] + anda * v * Math.cos(r); CZ[i] = CZ[i - 1] - anda * v * Math.sin(r); if (t < TA) { xArv = CX[i]; zArv = CZ[i]; } }
const tab = (A, t) => { const q = clamp(t / PASSO, 0, N_C - 2), i = Math.floor(q); return lerp(A[i], A[i + 1], q - i); }, sTA = tab(CS, TA), zFim = tab(CZ, 55.2);
const eixoY = V(0, 1, 0), eixoZ = V(0, 0, 1), rotY = (a) => new THREE.Quaternion().setFromAxisAngle(eixoY, a), rotZ = (a) => new THREE.Quaternion().setFromAxisAngle(eixoZ, a);
function onde(t) {
  const d = tab(CS, t); if (t < TA) return { p: V(tab(CX, t), 0, tab(CZ, t)), q: rotY(rumo(t) + 1.12 * suave(31.6, 33.9, t) * (1 - suave(37.05, 38.15, t))), d };
  const tronco = (s) => { const R = ROBLE.RAIZ, th = Math.min(PI / 2, s / R), alem = Math.max(0, s - R * PI / 2); return { p: V(xArv, R * (1 - Math.cos(th)) + alem, zArv + R * Math.sin(th)), q: rotY(-PI / 2).multiply(rotZ(th)) }; };
  if (t < SOLTA) return { ...tronco(d - sTA), d };
  const chao = { p: V(tab(CX, Math.max(t, POUSA2 + .01)), 0, tab(CZ, Math.max(t, POUSA2 + .01))), q: rotY(rumo2(t)) };
  if (t < POUSA2) { // desce escorregando pela casca: a posição acompanha a curva do tronco até a areia, enquanto o corpo se vira
    const s0 = tab(CS, SOLTA) - sTA, a = tronco(s0), k = (t - SOLTA) / (POUSA2 - SOLTA), p = tronco(s0 * (1 - Math.pow(k, 1.25))).p; p.z = lerp(p.z, chao.p.z, suave(.62, 1, k)) - .30 * Math.sin(k * PI); p.y = Math.max(0, p.y * (1 - suave(.80, 1, k)) + .10 * Math.sin(k * PI)); return { p, q: a.q.clone().slerp(chao.q, suave(.0, .92, k)), d, ar: .45 * Math.sin(k * PI) }; }
  chao.p.z -= (zFim + 6) * suave(55.2, 57.5, t); // no fundo azul: para o meio da pista
  return { ...chao, d };
}

const palco = criarPalco(), { renderer } = palco;
const scene = new THREE.Scene(); const ambN = ambiente(renderer), ambT = ambiente(renderer, true); scene.environment = ambN; scene.environmentIntensity = .55; scene.fog = new THREE.Fog('#b9cfdf', 110, 950);
const mundo = criarMundo(); scene.add(mundo.g);
const roble = criarCarvalho(xArv, zArv); scene.add(roble);
const moitas = criarMoitas(); scene.add(moitas);
const besouro = criarBesouro(); scene.add(besouro.raiz);
const carro = criarCarro(); scene.add(carro.g);
const roda = carro.pneu(); scene.add(roda); roda.scale.setScalar(1.25); roda.children[0].material.color.set('#34434c'); roda.children[0].material.emissive.set('#0a1014');
const gosma = criarGosma(); scene.add(gosma.g);
const passaro = criarPassaro(); scene.add(passaro.g);
const lagarto = criarLagarto(); scene.add(lagarto.g);
/* fundo azul por fusão: chão inteiro e uma cúpula logo atrás do bicho, os dois com a mesma cor presa à tela */
const azulFS = 'uniform float a; uniform vec2 tela; void main(){ vec2 u=gl_FragCoord.xy/tela; float d=length((u-vec2(.47,.60))*vec2(.8,1.)); vec3 c=mix(vec3(.52,.86,.88),vec3(.22,.58,.70),smoothstep(.05,.78,d)); gl_FragColor=vec4(c,a); }', azulVS = 'void main(){ gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }';
const uAz = { a: { value: 0 }, tela: { value: new THREE.Vector2(palco.W, palco.H) } }, mAz = (lado) => new THREE.ShaderMaterial({ uniforms: uAz, transparent: true, depthWrite: false, side: lado, vertexShader: azulVS, fragmentShader: azulFS });
const chaoAz = new THREE.Mesh(new THREE.PlaneGeometry(400, 400).rotateX(-PI / 2), mAz(THREE.FrontSide)); chaoAz.renderOrder = 5; const cupula = new THREE.Mesh(new THREE.SphereGeometry(11, 32, 20), mAz(THREE.BackSide)); cupula.renderOrder = 6; cupula.frustumCulled = chaoAz.frustumCulled = false; scene.add(chaoAz, cupula);
const assento = sombraMole(.8); scene.add(assento);
/* setas amarelas, finas e compridas */
const matSeta = new THREE.MeshBasicMaterial({ color: new THREE.Color('#e6d94e'), transparent: true, depthTest: false });
const seta = () => { const g = new THREE.Group(), s = new THREE.Shape(); s.moveTo(0, .0); s.lineTo(.062, .17); s.lineTo(.014, .165); s.quadraticCurveTo(.030, .46, 0, .80); s.quadraticCurveTo(-.030, .46, -.014, .165); s.lineTo(-.062, .17); const m = new THREE.Mesh(new THREE.ShapeGeometry(s), matSeta); m.renderOrder = 20; g.add(m); scene.add(g); return g; };
const setas = Array.from({ length: 6 }, seta);

/* luz: o sol acompanha o giro da câmera, para o brilho e a sombra ficarem sempre do mesmo lado da tela */
const sol = new THREE.DirectionalLight('#fff3e4', 3.35), abo = new THREE.DirectionalLight('#e2ecfc', 1.05), hemi = new THREE.HemisphereLight('#dfe9f6', '#7a6f5a', .52), baixa = new THREE.DirectionalLight('#ffe9cf', 0); scene.add(sol, sol.target, abo, abo.target, hemi, baixa, baixa.target);
for (const [l, s] of [[sol, 2048], [abo, 1024]]) { l.castShadow = true; l.shadow.mapSize.set(s, s); l.shadow.bias = -.0006; l.shadow.normalBias = .012; l.shadow.camera.near = 1; l.shadow.camera.far = 90; }

const pancada = (t, t0, d = .28) => t < t0 ? 0 : suave(0, .035, t - t0) * Math.exp(-(t - t0) / d * 4.2) * Math.cos((t - t0) / d * 8);
const pulso = (t, a, b, s = .12) => suave(a, a + s, t) * (1 - suave(b - s, b, t));
const senta = (s, h = .10, d = .16) => s < 0 ? 0 : -h * (s / d) * Math.exp(1 - s / d);
const pisca = (t, l, d = .085) => { let p = 0; for (const q of l) p = Math.max(p, 1 - Math.min(1, Math.abs(t - q - .05) / d)); return suave(.05, .75, p); };
const TOPO = ALTURA + GROSSA.H;
/* carro do começo: chega, acelera por cima, e na rebobinada faz o mesmo caminho de ré. s = tempo desde o meio do pneu em cima dele */
const carroIni = (s) => ESC_CARRO * (s < 0 ? 19 * (Math.pow(Math.max(0, 1 + s / .95), 1.45) - 1) : 29 * s + 41 * s * s);
const tauCarro = (t) => t < REB0 ? t - T.esmaga : lerp(REB0 - T.esmaga, -.95, Math.pow(reta(REB0, REB2, t), 1.15));
/* quanto a roda precisa subir para não entrar no bicho achatado */
const DORSO = [[-1.85, .24], [-1.55, .45], [-1.1, .62], [-.55, .64], [-.05, .58], [.35, .45], [.80, .30]];
const sobeRoda = (dx) => { let s = 0; for (const [x, h] of DORSO) { const d = Math.abs(x - dx); if (d < RODA) s = Math.max(s, h - (RODA - Math.sqrt(RODA * RODA - d * d))); } return s; };
const deitado = (r, W, H) => Math.sqrt(H * H * Math.cos(r) ** 2 + W * W * Math.sin(r) ** 2) - ALTURA - .05;

/* ---- lagarto: caminho e gestos (sempre rente ao chão) ---- */
const BX = tab(CX, 26.3), LX = BX + 2.36, VIRA0 = T.vira - .06, VIRA1 = T.vira + .46, SAI = T.vai - .28, DESV = T.embora + .30, DESV1 = DESV + .40;
function lagartoEm(t) {
  const e = { tempo: t, x: LX, z: 0, giro: PI, dist: 0, hx: .74, hy: .66, hz: 0, cabX: 0, cabY: 0, cabZ: 0, boca: 0, lingua: 0, pisca: pisca(t, [T.fome - .2, T.procura - .3, T.mole + .1, T.morto - .1, T.pedrinha + .3, T.espera + .1, T.espera + .5, T.paciencia + .4], .10), tedio: 0, brava: 0, olhaY: 0, olhaZ: -.08, olhaF: .6, baixo: 0, rente: 1, curva: 0, cauda: .5 * Math.sin(t * 1.3), mao: null };
  const lado = suave(VIRA1 + .02, T.procura + .15, t) * (1 - suave(30.15, 31.95, t)), phi = .92 * lado, CB = BX - .30; // vai para trás do bicho, cheira, e volta para a frente dele
  const chega = 2.2 + 8.6 * (1 - suave(T.lagarto + .26, T.fome + .32, t)) + .75 * (1 - suave(T.fome + .25, VIRA0 - .02, t));
  let raio = 2.66 + lerp(chega - .58, 0, 0) + 0; raio = lerp(raio, 3.80, lado); raio = lerp(raio, 4.55, suave(T.entao3 + .10, T.pernas, t)); const cuK = suave(T.cutuca - 1.35, T.cutuca - .22, t) * (1 - suave(T.cutuca + .56, T.espera + .2, t)); raio = lerp(raio, 2.52, cuK); raio += .35 * suave(T.espera - .1, T.espera + .5, t);
  e.x = CB + raio * Math.cos(phi); e.z = raio * Math.sin(phi); e.giro = PI - phi; e.dist = -raio + phi * 3;
  const abaixa = suave(T.fome + .20, VIRA0 - .03, t) * (1 - suave(VIRA1, VIRA1 + .4, t)), ergue = suave(VIRA0, VIRA0 + .13, t) * (1 - suave(VIRA1 - .05, VIRA1 + .35, t)); e.hy += -.24 * abaixa + .42 * ergue; e.cabZ += -.03 * abaixa + .44 * ergue; e.olhaZ += .15 * ergue; e.boca += .18 * ergue;
  const ch = suave(T.barriga + .55, T.parte - .10, t) * (1 - suave(T.entao3, T.encolhe + .1, t)), fareja = pulso(t, T.procura, T.entao3, .15); e.hy += .50 * ch + .05 * fareja * Math.sin(t * 17); e.cabZ += -.42 * ch; e.hx += .10 * fareja * Math.sin(t * 5.1); e.hz += .24 * fareja * Math.sin(t * 3.7); e.lingua = pulso(t, T.fome + .02, T.fome + .26, .06);
  const dv = suave(T.pernas + .1, T.finge + .1, t) * (1 - suave(T.cutuca - .3, T.cutuca - .1, t)); e.hy += .30 * dv; e.cabX += .30 * dv * Math.sin((t - T.pernas) * 2.6); e.cabY += .22 * dv * Math.sin((t - T.pernas) * 1.7); e.cabZ += .05 * dv;
  const cu = Math.max(...[T.cutuca, T.cutuca + .42].map(q => suave(q - .17, q, t) * (1 - suave(q + .04, q + .20, t)))), prep = suave(T.cutuca - .34, T.cutuca - .16, t) * (1 - suave(T.cutuca + .56, T.cutuca + .82, t)); if (prep > .001) { e.mao = { s: 1, k: prep, x: lerp(.72, 1.52, cu), y: lerp(.90, .46, cu), z: lerp(1.10, .72, cu) }; e.hz -= .22 * prep; e.cabY += .70 * prep; e.cabX += .12 * prep; e.hy += .34 * prep; e.hx -= .55 * prep; }
  const es = suave(T.espera - .06, T.espera + .16, t) * (1 - suave(T.perde - .05, T.perde + .1, t)); e.cabX += -.34 * es; e.hy += .08 * es;
  const pz = suave(T.perde - .04, T.perde + .24, t) * (1 - suave(SAI, SAI + .3, t)), nega = pulso(t, T.perde + .02, SAI + .05, .12) * (1 - suave(T.paciencia + .25, T.paciencia + .5, t)); e.tedio = suave(T.perde - .1, T.perde + .15, t); e.brava = e.tedio * .8; e.cabY += .28 * nega * Math.sin((t - T.perde) * 17) - .30 * pz; e.boca += .55 * pulso(t, T.paciencia + .18, T.paciencia + .60, .12); e.hy += .22 * pz; e.cabZ += .24 * pz; e.hx -= .12 * pz;
  if (t > SAI) { // recua, vira para o outro lado e some pela direita, para o fundo
    const n = 40, dt = (t - SAI) / n, g = (q) => PI - 2.55 * suave(SAI + .05, SAI + .66, q); let x = e.x + 1.3 * suave(SAI - .02, SAI + .40, t), z = e.z, D = e.dist - 1.3 * suave(SAI - .02, SAI + .40, t); for (let i = 0; i < n; i++) { const q = SAI + (i + .5) * dt, v = 12 * suave(SAI + .20, SAI + .66, q) * .9; x += Math.cos(g(q)) * v * dt; z -= Math.sin(g(q)) * v * dt; D += v * dt; } e.x = x; e.z = z; e.giro = g(t); e.dist = D; e.curva = 2.4 * pulso(t, SAI + .05, SAI + 1.0, .35); }
  return e;
}

/* ---- estado do instante: o bicho no próprio espaço (origem no chão, frente +x) e as coisas em volta, no mundo ---- */
function estado(t) {
  const o = onde(t), bx = o.p.x, v = vel(t), G = t < T.c3 ? 0 : 1;
  const b = { tempo: t, x: 0, y: 0, z: 0, giro: 0, dist: o.d, sobe: .008 * Math.sin(t * 3.1) + .016 * clamp(v) * Math.abs(Math.sin(o.d / .34 * PI)), inclina: .008 * clamp(v) * Math.sin(o.d / .34 * PI * 2), rola: .012 * clamp(v) * Math.sin(o.d / .34 * PI), ar: 0, pende: 0, encolhe: 0, grossa: G, dentes: 0, creme: 0, abre: 0, vao: 0, racha: 0, trinca: 0, asa: 0, bate: .1, camadas: [], tampa: null, pisca: 0, susto: 0, olhaY: 0, olhaZ: 0, olhaF: .5, olhoAlt: 1, cabY: .08 * Math.sin(t * 1.7), cabZ: .04 * Math.sin(t * 2.3), ant: .10 + .14 * Math.sin(t * 4), aspera: 0, chato: 0, cede: 0, virado: 0 };
  const s = { o, b, esc: [1, 1, 1], passaro: null, lagarto: null, carroX: null, carroSobe: 0, roda: null, gosma: 0, setas: null, sombra: 0, assento: 0, baixa: .35, tr: 0, pergunta: null };
  s.az = Math.max(...AZUL.map(([a, c, d, e]) => suave(a, c, t) * (1 - suave(d, e, t))));
  b.chato = curva([[24.7, 0], [25.7, .72], [43.1, .72], [45.0, 1]])(t); b.aspera = mais(reta(T.aspera - .16, T.calombos + .62, t)); b.dentes = suave(T.elas - .10, T.elas + .24, t);
  /* queda e pouso: cai girando, encosta o nariz, afunda e assenta */
  if (t < 1.6) {
    const k = clamp(t / T.pousa), y = 33 * (1 - Math.pow(k, 1.5)), inc = curva([[0, .04], [.22, -.12], [.48, -.46], [.78, -.58], [T.pousa, -.52], [1.12, -.14], [1.34, 0]])(t); b.y = y; b.inclina += inc; b.giro = curva([[0, -.25], [.42, -.42], [.78, -.86], [1.0, -.70], [1.46, 0]])(t); b.rola += .20 * Math.sin(t * 6) * (1 - suave(.7, T.pousa, t));
    b.sobe += Math.abs(Math.sin(inc)) * .62 * suave(.7, T.pousa, t) + senta(t - T.pousa, .16, .10); b.ar = 1 - suave(T.pousa - .06, T.pousa + .22, t); b.pende = .55; b.cabZ += .30 * (1 - suave(.8, 1.1, t)); b.pisca = suave(.90, .97, t) * (1 - suave(1.20, 1.32, t)); b.susto = 1 - suave(1.4, 1.6, t); s.tr = -.20 * pancada(t, T.pousa, .25);
  }
  /* carro, esmagamento e rebobinada */
  if (t > 1.9 && t < REB2 + .02) {
    const u = tauCarro(t), xr = carroIni(u); s.carroX = bx + xr; let livre = 9; for (const e of [0, -EIXO]) { const dx = Math.max(0, Math.abs(xr + e + .1) - 1.15); if (dx < RODA) livre = Math.min(livre, RODA - Math.sqrt(RODA * RODA - dx * dx)); }
    const k = u > -.02 ? .13 : clamp(livre / 1.02, .13, 1), am = 1 - k; s.esc = [1 + .20 * am, k, 1 + .20 * am]; b.olhoAlt = Math.min(4.2, 1 / k); b.pisca = suave(-.24, -.16, u); b.susto = suave(-.85, -.6, u); b.olhaY = -.35 * suave(-.9, -.7, u); s.gosma = u > -.075 ? u + .085 : 0; s.sombra = suave(-16, -9, xr) * (1 - suave(70, 82, xr)); s.tr = t < REB0 ? .10 * pancada(t, T.esmaga - .08, .3) : 0; if (k < .999 && k > .131) b.inclina += .16;
  }
  /* a casca engrossa: uma tampa levanta, ganha lâminas a cada "camada" e fecha em "compensado" */
  if (t > T.engrossa - .1 && t < T.c3 + .3) {
    const a = .50 * suave(T.engrossa, T.c1 + .05, t) + .05 * Math.sin(t * 5) * pulso(t, T.c1, T.comp, .3), f = suave(T.comp - .10, T.c3, t); b.grossa = t < T.c3 ? 0 : 1; if (t < T.c3) b.tampa = { a: a * (1 - f * f), k: .10 + .90 * suave(T.engrossa, T.c2 + .2, t), t: .25 * suave(T.engrossa, T.c1, t) + .35 * volta(T.c1, T.c1 + .25, t) * (t > T.c1) + .40 * volta(T.c2, T.c2 + .25, t) * (t > T.c2) };
    b.sobe -= .05 * Math.max(0, pancada(t, T.c1, .26)) + .05 * Math.max(0, pancada(t, T.c2, .26)) + .10 * Math.max(0, pancada(t, T.c3, .26)); const k = suave(T.c1 - .18, T.c1 + .06, t) * (1 - suave(T.comp - .02, T.comp + .16, t)); if (k > .01) s.setas = { tipo: 'tampa', k: k * .62, a }; s.tr = .03 * pancada(t, T.c3, .3);
  }
  /* pássaro: bica no ritmo, a cabeça some para cima entre uma e outra; na segunda vez para de bico aberto e desiste */
  const bicada = (L, t0, t1, para) => {
    const E = 1.34, chega = 1 - suave(t0, t0 + .34, t), foge = suave(t1, t1 + .34, t), angP = -PI / 2 - .10, alvo = [-.42 / E, (TOPO + .03) / E], HP = [alvo[0] - Math.cos(angP) * (BICO + .62), alvo[1] - Math.sin(angP) * (BICO + .62)], bic = (q) => cai(q - .115, q, t) * (1 - suave(q + .045, q + .16, t));
    let p = Math.max(...L.map(bic)); const fita = para ? pulso(t, para[0], para[1], .10) : 0, bat = Math.max(0, ...L.map(q => pancada(t, q, .24)));
    s.passaro = { esc: E, x: bx + foge * 9, y: chega * 7 + foge * 5, z: 0, hx: lerp(lerp(.42, .02, fita), HP[0], p) + .05 * Math.sin(t * 3), hy: lerp(lerp(4.55, 2.95, fita), HP[1] + (b.sobe - .07 * bat) / E, p), ang: lerp(lerp(-PI + .72, -PI / 2 - .16, fita), angP, p), corpo: Math.max(p, .5 * fita), pisca: Math.max(p > .7 ? 1 : 0, para ? pisca(t, [para[0] + .28]) : 0), abre: .55 * fita, arrepia: .4 * fita };
    b.sobe -= .07 * bat; b.pisca = Math.max(b.pisca, pisca(t, L, .11)); b.susto = Math.max(b.susto, pulso(t, t0 + .1, t1 + .2, .2)); b.olhaZ = .22 * b.susto; s.tr -= .02 * bat;
  };
  if (t > T.agora - .55 && t < T.quica + .52) bicada(BIC1, T.agora - .50, T.quica + .10);
  if (t > T.mas2 - .20 && t < T.mas3 + .30) bicada(BIC2, T.mas2 - .16, T.so1 + .16, [T.costas + .54, T.escudo - .14]);
  /* capas: abrem para os lados, asas batem, sobe pouco, cai; a fenda fica à mostra */
  if (t > T.mas && t < T.elas + .3) {
    const ab = suave(T.mas + .10, T.capas - .02, t), fecha = 1 - suave(T.abrem - .22, T.abrem + .12, t), forca = pulso(t, T.capas + .02, T.capas + .55, .16) + .7 * pulso(t, T.capas + .72, T.abrem - .16, .14); b.abre = .62 * ab * fecha + .05 * forca * Math.sin(t * 60); b.asa = suave(.15, .5, ab * fecha); b.bate = .1 + .62 * clamp(forca) * Math.sin(t * 2 * PI * 13.7); b.sobe += .42 * clamp(forca); b.ar = clamp(forca * 1.6) * .8; b.pende = .7; b.inclina += .10 * forca; b.rola += .04 * forca * Math.sin(t * 31);
    b.sobe += senta(t - T.capas - .57, .12, .11) + senta(t - T.abrem + .14, .10, .11); const v2 = volta(T.abrem - .02, T.abrem + .30, t, 1.4) * (t > T.abrem - .02); if (v2 > 0 && fecha < .02) b.abre = 0; if (fecha < .30) { b.vao = .20 * v2; b.racha = .08 * v2; b.creme = .95 * v2; }
    b.pisca = Math.max(b.pisca, pisca(t, [T.capas - .1, T.meio]), .34 * pulso(t, T.abrem - .1, T.ali, .2)); b.olhaZ = -.2 * pulso(t, T.abrem - .1, T.ali, .2);
  }
  /* o pneu ameaça rachar a emenda; depois as metades ganham dentes, fecham e travam */
  if (t > T.ali - .2 && t < T.voce + .2) {
    const toca = T.pneu + .12, larga = T.racha + .36, ap = (suave(toca, T.racha - .10, t) * .45 + .55 * cai(T.racha - .10, T.racha, t)) * (1 - suave(T.racha + .28, T.entao2 + .05, t)); b.sobe += -.20 * ap + .012 * Math.sin(t * 95) * ap * (1 - suave(T.racha, T.racha + .3, t)); b.racha = lerp(.08, 0, suave(T.entao2, T.elas, t)) + .13 * ap; b.trinca = suave(T.racha - .16, T.racha + .10, t) * (1 - suave(T.entao2 + .05, T.elas, t));
    if (t < T.elas) { const topo = ALTURA + b.sobe + GROSSA.H * Math.cos(b.racha) + GROSSA.W * Math.sin(b.racha) + .02, vem = 1 - mais(clamp((t - T.ali + .12) / (toca - T.ali + .12))), vai = suave(larga - .10, T.entao2 + .22, t); s.roda = { x: bx - .75, y: topo + RODA0 * 1.25 + vem * 7 + vai * 10, g: -t * .8 - vai * 1.2 }; }
    const fechado = 1 - cai(T.travam - .16, T.travam, t); if (t > T.entao2 - .1) b.vao = (.20 + .10 * ap) * lerp(1, .36, suave(T.fecham - .05, T.travam - .20, t)) * fechado; else b.vao = .20 + .10 * ap;
    const acende = pulso(t, T.travam + .04, T.quebra - .12, .20); b.creme = Math.max(.95 * fechado, 1.35 * acende); b.sobe -= .06 * Math.max(0, pancada(t, T.travam, .3)); b.susto = Math.max(b.susto, pulso(t, toca - .3, T.travam + .3, .2)); b.pisca = Math.max(b.pisca, pisca(t, [T.travam + .02, T.quebra + .5]), .9 * suave(T.racha - .12, T.racha - .02, t) * (1 - suave(T.racha + .32, T.racha + .5, t)));
    const k = suave(T.elas + .30, T.elas + .55, t) * (1 - suave(T.travam + .04, T.travam + .24, t)); if (k > .01) s.setas = { tipo: 'lados', k: k * .62, vao: b.vao }; s.tr = .05 * pancada(t, T.racha, .35);
  }
  /* tenta voar com a casca travada: treme, sobe um dedo, cai e baixa o olhar */
  if (t > T.voce - .05 && t < T.mas2 + .3) { const forca = pulso(t, T.nunca, T.nunca + .46, .13) + pulso(t, T.voa - .16, T.voa + .22, .11); b.sobe += .30 * forca + senta(t - T.nunca - .46, .13, .11) + senta(t - T.voa - .22, .18, .12); b.ar = clamp(forca * 1.5) * .8; b.pende = .6; b.rola += .05 * forca * Math.sin(t * 58); b.inclina += .12 * forca; b.vao = .012 * forca * (1 + Math.sin(t * 58)); const tr = pulso(t, T.voa + .22, T.mas2 + .3, .14); b.pisca = Math.max(b.pisca, pisca(t, [T.nunca - .1]), .36 * tr); b.olhaZ = .15 * forca - .28 * tr; b.cabZ -= .14 * tr; b.ant += .4 * forca; }
  /* lagarto */
  if (t > T.mas3 - .05 && t < DESV1 + .6) {
    s.lagarto = lagartoEm(t); const k = reta(VIRA0 + .09, VIRA1, t), volt = reta(DESV, DESV1, t), caido = t > VIRA1; let r = PI * (k * k * (3 - 2 * k)); b.virado = suave(.1, .9, k) * (1 - suave(.1, .8, volt));
    let bal = caido ? .26 * Math.exp(-(t - VIRA1) * 3.4) * Math.sin((t - VIRA1) * 13) + .06 * Math.sin(t * 9) * pulso(t, VIRA1 + .5, T.encolhe + .2, .3) : 0; for (const [q, f] of [[T.cutuca, -.34], [T.cutuca + .42, -.42]]) if (t > q - .02) bal += f * suave(-.02, .07, t - q) * Math.exp(-(t - q) * 4.5) * Math.cos((t - q - .07) * 13); bal += .30 * Math.sin((t - DESV) * 15) * pulso(t, DESV - .42, DESV + .02, .15);
    r += bal; if (volt > 0) r = lerp(PI, 2 * PI, mais(volt)); b.rola = r; const W = lerp(GROSSA.W, FERRO.W, b.chato), H = lerp(GROSSA.H, FERRO.H, b.chato) * (1 - .14 * b.virado); b.sobe = (caido ? 0 : b.sobe) + lerp(0, deitado(r - PI, W, H + .02), t < VIRA1 ? suave(0, 1, k) : 1 - suave(.55, 1, volt)) + .46 * Math.sin(k * PI) + .42 * Math.sin(volt * PI);
    const lev = suave(VIRA0, VIRA0 + .13, t); b.inclina = .30 * lev * (1 - suave(.05, .75, k)); b.encolhe = suave(T.encolhe + .02, T.pernas + .16, t) * (1 - suave(DESV - .40, DESV - .1, t)); b.ar = suave(VIRA0 + .02, VIRA0 + .14, t) * (1 - suave(.6, 1, volt)); b.pende = 0;
    b.susto = suave(T.lagarto, T.lagarto + .3, t) * (1 - suave(T.encolhe, T.pernas, t)); const mort = suave(T.pernas + .10, T.finge + .06, t) * (1 - suave(T.embora + .02, T.embora + .18, t)); b.pisca = Math.max(pisca(t, [T.lagarto + .1, T.vira + .1, T.procura + .4, DESV + .1]), mort); b.cabY *= 1 - mort; b.cabZ = b.cabZ * (1 - mort) + .08 * mort; b.ant = lerp(b.ant + b.susto * .4, -.4, mort); if (mort > .99) b.tempo = T.finge + .2;
    if (t > T.fome - .2 && t < VIRA0) b.sobe += (-.06 + .008 * Math.sin(t * 70)) * suave(T.fome - .2, T.fome + .1, t); s.assento = suave(VIRA1 - .10, VIRA1 + .02, t) * (1 - suave(.02, .22, volt)); s.baixa = .35 + .9 * suave(VIRA0, VIRA1, t) * (1 - suave(.3, 1, volt)); s.tr = .04 * pancada(t, VIRA1, .3);
    const q = suave(T.finge - .04, T.finge + .14, t) * (1 - suave(T.perde - .10, T.perde + .06, t)); if (q > .01) { const l = s.lagarto; s.pergunta = { l, k: q }; }
  }
  if (t > T.mas3 - .4 && t < T.fome) s.carroX = bx - 200;
  /* na estrada, de frente: o pássaro cruza e ele olha */
  if (t > 38.2 && t < 42) { const k = reta(39.80, 40.72, t); if (k > 0 && k < 1) s.passaro = { esc: .95, voo: 1, x: bx + lerp(-13, 10, Math.pow(k, 1.1)), y: lerp(5.2, 4.2, k) + .5 * Math.sin(k * 6), z: o.p.z + lerp(-9, -1.5, k), giro: PI - .32, rolo: -.25 + .2 * Math.sin(k * 5), bate: .20 + .75 * Math.sin(t * 2 * PI * 3.1), dob: .5 + .5 * Math.cos(t * 2 * PI * 3.1), hx: 0, hy: 0, ang: 0 }; b.pisca = Math.max(b.pisca, pisca(t, [39.2, 40.15, 41.1])); b.olhaY = .35 * (suave(39.8, 40.7, t) * 2 - 1) * pulso(t, 39.6, 41.2, .2); b.olhaZ = .16 * pulso(t, 39.6, 41.2, .2); b.susto = .6 * pulso(t, 39.7, 41.2, .2); }
  if (t > 41.5 && t < 46.4) { b.pisca = Math.max(b.pisca, pisca(t, [41.9, 43.1, 44.6, 45.9])); b.sobe += .006 * Math.sin(t * 60) * pulso(t, T.aspera - .1, T.calombos + .6, .2); }
  /* carvalho: sobe, para e some; depois solta e cai na areia */
  if (t > 46.3 && t < 50.9) { const so = suave(T.velho + .55, T.some + .10, t) * (1 - suave(SOLTA - .06, SOLTA + .02, t)); b.sobe += -.08 * so; b.pisca = Math.max(pisca(t, [47.0, 48.2, POUSA2 - .05]), .55 * so); b.ant = lerp(b.ant, -.3, so); b.cabY *= 1 - so; if (o.ar) { b.ar = o.ar * .9; b.pende = .2; } b.sobe += senta(t - POUSA2, .16, .11); b.susto = pulso(t, SOLTA, 50.9, .1); }
  /* o carro volta: nasce pequeno no horizonte e cresce; ele olha e apressa */
  if (t > 49.9 && t < 55.2) { s.carroX = bx - lerp(225, 84, Math.pow(reta(50.2, 54.5, t), .9)); b.pisca = Math.max(b.pisca, pisca(t, [51.2, 52.4, T.quebra2 + .1, 54.5])); b.olhaY = -.30 * pulso(t, T.carro2, T.uma + .3, .3); b.susto = Math.max(b.susto, .7 * suave(T.voltando, T.voltando + .3, t)); }
  /* encaixes cedem: a pressão chega em três passos e o corpo desliza e baixa; volta como mola */
  if (t > 54.9 && t < 60.4) { const P3 = [T.cedem + .04, T.aos + .10, T.poucos + .16], c = P3.reduce((a, q) => a + suave(q, q + .26, t) / 3, 0), so = suave(T.choque + .02, T.choque + .16, t), mola = so - .42 * Math.exp(-(t - T.choque) * 6) * Math.sin((t - T.choque - .05) * 17) * suave(T.choque, T.choque + .08, t); b.cede = 1.05 * clamp(c * (1 - mola), -.3, 1.05); b.sobe += -.085 * b.cede + .003 * Math.sin(t * 80) * pulso(t, T.cedem, T.choque, .1); b.pisca = Math.max(b.pisca, pisca(t, [55.3, ...P3.slice(0, 2), T.rachar, T.choque + .06], .09)); b.cabZ -= .05 * b.cede; const k = suave(T.encaixes + .2, T.encaixes + .5, t) * (1 - suave(T.choque - .06, T.choque + .3, t)); if (k > .01) s.setas = { tipo: 'cima', k: k * .92, y: 1.34 - .20 * c, dx: .84 }; }
  /* o pneu sobe em cima, rola devagar e passa; a roda de trás passa correndo */
  if (t > 59.9 && t < 66.5) {
    const xr = curva([[59.9, -46], [60.3, -27], [60.7, -13], [61.05, -4.2], [61.5, -2.8], [62.5, -1.4], [63.5, -.2], [64.05, 1.7], [64.45, 9], [65.1, 32], [65.62, 57.3], [65.8, 70], [66.4, 140]])(t), l1 = sobeRoda(xr), l2 = sobeRoda(xr - EIXO), p = suave(0, .55, Math.max(l1, l2)); b.cede = p; b.sobe += -.105 * p + .004 * Math.sin(t * 60) * p; s.carroX = bx + xr; s.carroSobe = Math.max(l1, l2); s.sombra = .50 * suave(-18, -10, xr) * (1 - suave(70, 82, xr)); s.baixa = .35 + 1.5 * suave(-10, -4, xr) * (1 - suave(3, 12, xr)); b.pisca = Math.max(b.pisca, pisca(t, [60.6, 61.0, 62.9, 64.9, 65.6, 66.3]), .42 * p); b.susto = .5 * pulso(t, 60.4, 61.4, .15);
    const k = suave(T.trinta + .12, T.trinta + .32, t) * (1 - suave(T.peso - .3, T.peso - .1, t)); if (k > .01) s.setas = { tipo: 'cima', k: k * 1.0, y: 1.05, dx: .62 }; s.tr = .06 * pancada(t, 61.12, .3) + .05 * pancada(t, 65.62, .3) + .004 * Math.sin(t * 60) * p;
  }
  if (t > 66) { b.pisca = Math.max(b.pisca, pisca(t, [66.9, 68.6, 69.9, T.ferro + .3, T.segue + .5, T.proximo + .1])); b.olhaF = lerp(.5, .85, suave(68.2, 69.4, t)); b.cabY -= .34 * suave(68.4, 69.6, t); b.olhaY = .10 * suave(68.4, 69.6, t); b.ant = .05 + .12 * Math.sin(t * 3.2); b.cabZ += .03; }
  return s;
}

/* ---- aplica o estado e acha a câmera ---- */
let eS = null; const lente = (t) => 34 + 9 * suave(.62, .30, Math.max(alvoCam(t)[2], alvoCam(t)[3] * 1.1)) + 15 * suave(38.5, 39.4, t) * (1 - suave(41.2, 42.0, t)) + 10 * (1 - suave(.8, 1.6, t)) - 11 * suave(67.6, 70.2, t), CANTO = Array.from({ length: 8 }, () => V(0, 0, 0));
function montar(t) {
  const s = estado(t); eS = s; const { b, o } = s, base = o.p.clone(), Qb = o.q; besouro.raiz.scale.set(...s.esc); besouro.raiz.position.copy(base); besouro.raiz.quaternion.copy(Qb); const yb = b.y; b.y = 0; besouro.raiz.position.y += yb; besouro.pose(b); b.y = yb;
  carro.g.visible = s.carroX !== null; if (s.carroX !== null) carro.pose(s.carroX, s.carroSobe, t > 59 ? base.z - .95 : 0, /* a borracha fica um pouco atrás: o bicho aparece na frente dela */ Math.abs(s.carroX - base.x) > 60 && s.carroX < base.x); roda.visible = !!s.roda; if (s.roda) { roda.position.set(s.roda.x, s.roda.y, 0); roda.rotation.z = s.roda.g; }
  gosma.pose(s.gosma, base.x); gosma.g.position.z = base.z; passaro.g.visible = !!s.passaro; if (s.passaro) { passaro.pose(s.passaro); passaro.g.scale.setScalar(s.passaro.esc || 1); } lagarto.g.visible = !!s.lagarto && t > T.lagarto + .26 && t < DESV1 + .1; if (s.lagarto) lagarto.pose(s.lagarto); moitas.visible = t < T.pousa + .02;
  /* azul */
  const az = s.az; uAz.a.value = az; chaoAz.visible = cupula.visible = az > .003; chaoAz.position.set(base.x, .022, base.z); cupula.position.set(base.x, 0, base.z); mundo.pedras.visible = az < .5; roble.visible = t > 43.2 && t < 53.6; clarear(1 + .20 * az); scene.environment = az > .98 ? ambT : ambN;
  /* câmera: caixa do bicho -> distância e deslocamento que cumprem o alvo medido */
  const [ax, ay, al, aa, gi, inc0] = alvoCam(t), inc = window.INC ?? inc0, g = gi * GR, i = inc * GR, dir = V(Math.sin(g) * Math.cos(i), Math.sin(i), Math.cos(g) * Math.cos(i)), G = suave(T.engrossa, T.c3 + .1, t), mi = (k) => lerp(lerp(FINA[k], GROSSA[k], G), FERRO[k], b.chato), W = mi('W') * .98, x0 = .10 - mi('L'), x1 = .98, y0 = .10, y1 = ALTURA + mi('H') * (b.virado > .5 ? .55 : 1), f = dir.clone().negate(), dr = V().crossVectors(f, eixoY).normalize(), ci = V().crossVectors(dr, f), tan = Math.tan(lente(t) * GR / 2), asp = palco.W / palco.H;
  CANTO.forEach((c, n) => c.set(n & 1 ? x1 : x0, n & 2 ? y1 : y0, n & 4 ? W : -W).applyQuaternion(Qb)); const C = V((x0 + x1) / 2, (y0 + y1) / 2, 0).applyQuaternion(Qb); let D = 9, cx = 0, cy = 0; const peso = al / (al + aa * 1.78);
  for (let n = 0; n < 6; n++) { let a0 = 9, a1 = -9, b0 = 9, b1 = -9; for (const c of CANTO) { const q = c.clone().sub(C), z = D + q.dot(f), X = q.dot(dr) / z / tan / asp, Y = q.dot(ci) / z / tan; a0 = Math.min(a0, X); a1 = Math.max(a1, X); b0 = Math.min(b0, Y); b1 = Math.max(b1, Y); } const k = Math.pow((a1 - a0) / 2 / al, peso) * Math.pow((b1 - b0) / 2 / aa, 1 - peso); cx = (a0 + a1) / 2; cy = (b0 + b1) / 2; D = clamp(D * k, 2.6, 60); }
  const alvo = C.add(base); alvo.y += yb; const pos = alvo.clone().addScaledVector(dir, D); if (t < TA && t > 1.2 || t > POUSA2) pos.y = Math.max(pos.y, .34);
  mundo.longe.visible = pos.z > -19;
  const ga = g + .66; baixa.intensity = s.baixa; baixa.target.position.copy(alvo); baixa.position.copy(alvo).add(V(Math.sin(g - .5) * 10, 3.6, Math.cos(g - .5) * 10)); baixa.target.updateMatrixWorld(); s.sol = V(Math.sin(ga) * 17, 25, Math.cos(ga) * 17);
  /* setas presas ao bicho */
  setas.forEach((m, n) => { m.visible = false; const q = s.setas; if (!q) return; if (q.tipo !== 'lados') { if (n > 2) return; m.visible = true; m.scale.setScalar(Math.max(.01, q.k)); if (q.tipo === 'tampa') m.position.set(base.x - .92 + n * .34, .92 + .30 * q.a - n * .02 - .05 * Math.sin(t * 9), .45); else m.position.set(base.x - 1.02 + n * q.dx, q.y - .05 * Math.sin(t * 9), .30); m.position.z += base.z; m.rotation.set(0, g, 0); }
    else { m.visible = true; const l = n < 3 ? 1 : -1, c = n % 3; m.scale.setScalar(Math.max(.01, q.k)); m.position.set(base.x - .14 - c * .48, 1.40, l * (.17 + q.vao * .9 + .04 * Math.sin(t * 9))); m.rotation.set(-PI / 2, 0, l > 0 ? PI : 0); } });
  assento.visible = s.assento > .01; assento.material.opacity = .85 * s.assento; assento.position.set(base.x - .75, .012, base.z); assento.scale.set(2.5, 1, 1.45); { const dd = V(-.75, 0, 0).applyQuaternion(Qb); assento.position.set(base.x + dd.x, .012, base.z + dd.z); assento.rotation.set(0, 1.12 * suave(31.6, 33.9, t) * (1 - suave(37.05, 38.15, t)), 0); }
  if (s.pergunta) { const l = s.pergunta.l; const g1 = l.giro, g2 = l.giro + l.cabY; s.pergunta.p = V(l.x + Math.cos(g1) * l.hx + Math.cos(g2) * .6, l.hy + 1.45, l.z - Math.sin(g1) * l.hx - Math.sin(g2) * .6); }
  return { pos, alvo: alvo.clone().add(V(0, s.tr, 0)), up: eixoY.clone(), fov: lente(t), lente: Math.min(.060 * D / 8, .20) * (1 - .75 * az), dx: .5 + cx / 2 - ax, dy: .5 - cy / 2 - ay, x: alvo.x, y: alvo.y, z: alvo.z, az, D };
}
function luzes(a, b, c, d, e) {
  const s = eS; sol.intensity = 3.35 * (1 - .72 * s.sombra); const an = a * 6.2832, r = .055 * Math.sqrt(b) * 34; sol.target.position.set(e.x, e.y, e.z); sol.position.set(e.x + s.sol.x + Math.cos(an) * r, e.y + s.sol.y, e.z + s.sol.z + Math.sin(an) * r);
  const ph = c * 6.2832, q = Math.sqrt(d) * .92, h = Math.sqrt(1 - q * q); abo.target.position.set(e.x, e.y, e.z); abo.position.set(e.x + Math.cos(ph) * q * 30, e.y + h * 30, e.z + Math.sin(ph) * q * 30);
  const g = s.passaro || (s.carroX !== null && Math.abs(s.carroX - e.x) < 60) || s.lagarto || s.roda || e.D > 11 ? 12 : 5.2; for (const [l, k] of [[sol, 1.25], [abo, 1]]) { const sc = l.shadow.camera; if (sc.right !== g * k) { sc.left = -g * k; sc.right = g * k; sc.top = g * k; sc.bottom = -g * k; sc.updateProjectionMatrix(); } l.target.updateMatrixWorld(); }
}
const azEm = (t) => Math.max(...AZUL.map(([a, c, d, e]) => suave(a, c, t) * (1 - suave(d, e, t))));
const efeitos = (t) => ({ vhs: suave(REB0 - .02, REB0 + .06, t) * (1 - suave(REB1 - .06, REB1 + .04, t)), vin: 1 - .8 * azEm(t), obt: t > REB0 - .02 && t < REB1 + .04 ? .22 : 1, am: t < T.pousa + .1 || (t > SOLTA - .1 && t < POUSA2 + .2) || (t > T.esmaga - .2 && t < T.esmaga + .2) || (t > 65.4 && t < 66) ? 1.6 : 1, exp: 1.07 });
const letras = await sobrepor(w, { ...T, REB0, REB1, DUR });
const proj = (p) => { const q = p.clone().project(palco.camera); return [(q.x * .5 + .5) * 1080, (.5 - q.y * .5) * 1920]; };
const cena = { scene, montar, luzes, efeitos, sobrepor: (c, W, H, t) => letras(c, W, H, t, { pergunta: eS.pergunta && { p: proj(eS.pergunta.p), k: eS.pergunta.k } }) };
window.frame = (t) => palco.quadro(cena, t).toDataURL('image/jpeg', .95);
/* medida exata, para análise: caixa do bicho na tela, horizonte e câmera */
window.medir = (t) => { const c = montar(t), k = palco.camera; k.fov = c.fov; k.up.copy(c.up); k.position.copy(c.pos); k.lookAt(c.alvo); k.setViewOffset(palco.W, palco.H, palco.W * c.dx, palco.H * c.dy, palco.W, palco.H); k.updateProjectionMatrix(); k.updateMatrixWorld(true); besouro.raiz.updateMatrixWorld(true); let x0 = 9, x1 = -9, y0 = 9, y1 = -9; const v = V(0, 0, 0);
  besouro.corpo.traverse(o => { if (!o.isMesh || o.isInstancedMesh || !o.visible || o.parent.visible === false) return; const p = o.geometry.attributes.position, d = Math.max(1, Math.floor(p.count / 300)); for (let i = 0; i < p.count; i += d) { v.fromBufferAttribute(p, i).applyMatrix4(o.matrixWorld).project(k); const X = v.x * .5 + .5, Y = .5 - v.y * .5; x0 = Math.min(x0, X); x1 = Math.max(x1, X); y0 = Math.min(y0, Y); y1 = Math.max(y1, Y); } });
  const f = V(c.alvo.x - c.pos.x, 0, c.alvo.z - c.pos.z).normalize(), h = V(c.pos.x + f.x * 5000, c.pos.y, c.pos.z + f.z * 5000).project(k); return [x0, x1, y0, y1, .5 - h.y * .5, c.pos.y, c.D, c.pos.x, c.pos.z, c.fov, 'um'].map(q => typeof q === 'number' ? +q.toFixed(4) : q); };
/* acha a inclinação que põe a beirada de lá da pista na altura pedida da tela */
window.beirada = (t) => { window.medir(t); return .5 - V(palco.camera.position.x + (eS.o.p.x - palco.camera.position.x) * (palco.camera.position.z + 24) / Math.max(.5, palco.camera.position.z - eS.o.p.z), .12, -24).project(palco.camera).y * .5; };
window.achar = (t, alvo) => { let a = -4, b = 30; for (let i = 0; i < 16; i++) { const m = (a + b) / 2; window.INC = m; if (window.beirada(t) > alvo) a = m; else b = m; } window.INC = null; return +((a + b) / 2).toFixed(2); };
window.MARCOS = MARCOS; window.READY = true;

/* O vídeo inteiro como função do tempo da fala. Nenhum instante guarda estado: quadro(t) sempre dá o mesmo desenho.
   Cada ato preenche um estado (bicho, coisas em volta, câmera, luz); no fim, um lugar só aplica tudo. */
import * as THREE from 'three';
import './luzdifusa.js';
import { criarPalco } from './palco.js';
import { criarBesouro, GROSSA, FERRO, ALTURA, clarear } from './besouro.js';
import { criarMundo, criarMoitas, criarCarro, criarGosma, criarOvo, criarBolota, ambiente, sombraMole, RODA, ROBLE } from './mundo.js';
import { criarPassaro, BICO } from './passaro.js';
import { criarLagarto } from './lagarto.js';
import { clamp, lerp, suave, mais, reta, cai, volta, trilha } from './util.js';
import { sobrepor } from './letras.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z), GR = Math.PI / 180, PI = Math.PI;
export const DUR = 73.9;
/* ---- marcos: saem das palavras gravadas ---- */
const w = await (await fetch('narracao/palavras.json')).json();
const limpa = (s) => s.toLowerCase().replace(/[.,!?]/g, '');
const ini = (p, n = 0) => { const l = w.filter(x => limpa(x[0]) === p); if (!l[n]) throw new Error('palavra ' + p); return l[n][1]; };
const T = {
  pousa: ini('estrada') + .10, esmaga: ini('esmaga') + .06, entao: ini('então'), engrossa: ini('engrossa'), c1: ini('camada') + .16, c2: ini('camada', 1) + .16, comp: ini('compensado'), c3: ini('compensado') + .24, agora: ini('agora'), bica: ini('bica') + .10, bico: ini('bico') + .06, quica: ini('quica') + .04,
  mas: ini('mas'), capas: ini('capas'), abrem: ini('abrem'), meio: ini('meio'), pneu: ini('pneu'), racha: ini('racha') + .05, entao2: ini('então', 1), elas: ini('elas'), fecham: ini('fecham'), travam: ini('travam') + .12, quebra: ini('quebra-cabeça'),
  voce: ini('você'), nunca: ini('nunca'), voa: ini('voa'), mas2: ini('mas', 1), costas: ini('costas') + .06, escudo: ini('escudo') + .06,
  mas3: ini('mas', 2), lagarto: ini('lagarto'), fome: ini('fome'), vira: ini('vira') + .06, barriga: ini('barriga'), procura: ini('procurando'), parte: ini('parte'), mole: ini('mole'), entao3: ini('então', 2), encolhe: ini('encolhe'), pernas: ini('pernas'), finge: ini('finge'), morto: ini('morto'), pedrinha: ini('pedrinha'), cutuca: ini('cutuca') + .10, espera: ini('espera'), perde: ini('perde'), paciencia: ini('paciência'), vai: ini('vai'), embora: ini('embora'),
  mas4: ini('mas', 3), asfalto: ini('asfalto'), qualquer: ini('qualquer'), ve: ini('vê'), longe: ini('longe'), entao4: ini('então', 3), aspera: ini('áspera'), calombos: ini('calombos'), arvore: ini('árvore'), agora2: ini('agora', 1), encosta: ini('encosta'), velho: ini('velho'), some: ini('some'),
  so: ini('só', 2), carro2: ini('carro', 1), voltando: ini('voltando'), uma: ini('uma', 1), quebra2: ini('quebra'), ovo: ini('ovo'), entao5: ini('então', 4), encaixes: ini('encaixes'), cedem: ini('cedem'), aos: ini('aos'), poucos: ini('poucos'), rachar: ini('rachar'), choque: ini('para-choque'),
  agora3: ini('agora', 2), aguenta: ini('aguenta'), trinta: ini('trinta'), mil: ini('mil'), peso: ini('peso'), pneu2: ini('pneu', 1), passa: ini('passa'), cima: ini('cima', 1), sai: ini('sai'), andando: ini('andando'), acabou: ini('acabou') - .28, diabolico: ini('diabólico'), ferro: ini('ferro'), segue: ini('segue'), perfil: ini('perfil'), proximo: ini('próximo') };
const VEL = 34, REB0 = T.esmaga + .60, REB1 = T.entao + .10, VOLTA_A = T.esmaga - 1.0;
/* começo de cada ato (troca escondida num chicote de câmera) */
const C = { estudio: T.pneu - .56, volta: T.quebra + .16, voa: T.voce - .04, escudo: T.mas2 - .02, lagarto: T.mas3 - .02, barriga: T.barriga + .12, morto: T.encolhe - .10, cutuca: T.cutuca - .42, embora: T.perde - .06, longe: T.mas4 + .30, alto: T.qualquer + .02, aspera: T.entao4 - .02, roble: T.agora2 + .42, carro: T.so - .02, cede: T.entao5 - .02, peso: T.agora3 - .04, passa: T.pneu2 - .10, fim: T.acabou - .06 };
for (const k in C) C[k] = (Math.floor(C[k] * 30) + .5) / 30; // o corte cai entre dois quadros: nenhum quadro mistura duas cenas
export const MARCOS = { ...T, REB0, REB1, ...Object.fromEntries(Object.entries(C).map(([k, v]) => ['ato_' + k, v])) };
const mundoT = (t) => t < REB0 ? t : t < REB1 ? lerp(REB0, VOLTA_A, mais((t - REB0) / (REB1 - REB0))) : VOLTA_A + (t - REB1);

const palco = criarPalco(), { renderer } = palco;
const scene = new THREE.Scene(); const ambN = ambiente(renderer), ambT = ambiente(renderer, true); scene.environment = ambN; scene.environmentIntensity = .55; scene.fog = new THREE.Fog('#b4c6c2', 34, 230);
const mundo = criarMundo(); scene.add(mundo.g);
const moitas = criarMoitas(); scene.add(moitas);
const besouro = criarBesouro(); scene.add(besouro.raiz);
const outro = criarBesouro(); scene.add(outro.raiz);
const carro = criarCarro(); scene.add(carro.g);
const roda = carro.pneu(); scene.add(roda); roda.children[0].material.color.set('#6b7a82'); roda.children[0].material.emissive.set('#141d22');
const gosma = criarGosma(); scene.add(gosma.g);
const passaro = criarPassaro(); scene.add(passaro.g);
const lagarto = criarLagarto(); scene.add(lagarto.g);
const ovo = criarOvo(); scene.add(ovo.g);
const bolotas = [criarBolota(), criarBolota()]; scene.add(...bolotas);
/* estúdio azul: chão que aparece por transparência (vista de cima) e cúpula inteira (vista de lado) */
const azulFS = 'uniform float a; uniform vec2 tela; void main(){ vec2 u=gl_FragCoord.xy/tela; float d=length((u-vec2(.47,.60))*vec2(.8,1.)); vec3 c=mix(vec3(.46,.80,.83),vec3(.19,.55,.68),smoothstep(.05,.75,d)); gl_FragColor=vec4(c,a); }', azulVS = 'void main(){ gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }';
const uAz = () => ({ a: { value: 0 }, tela: { value: new THREE.Vector2(palco.W, palco.H) } });
const estudio = new THREE.Mesh(new THREE.PlaneGeometry(60, 60).rotateX(-PI / 2), new THREE.ShaderMaterial({ uniforms: uAz(), transparent: true, depthWrite: false, vertexShader: azulVS, fragmentShader: azulFS })); estudio.position.y = .03; estudio.renderOrder = 5; scene.add(estudio);
const cupula = new THREE.Mesh(new THREE.SphereGeometry(60, 24, 16), new THREE.ShaderMaterial({ uniforms: uAz(), side: THREE.BackSide, depthWrite: false, vertexShader: azulVS, fragmentShader: azulFS })); cupula.material.uniforms.a.value = 1; cupula.renderOrder = -20; cupula.frustumCulled = false; scene.add(cupula);
const chaoAzul = new THREE.Mesh(new THREE.PlaneGeometry(40, 40).rotateX(-PI / 2), new THREE.ShadowMaterial({ opacity: .30, color: '#0c3c4c' })); chaoAzul.receiveShadow = true; scene.add(chaoAzul);
const manchas = [sombraMole(.8), sombraMole(.8)]; scene.add(...manchas); const assento = sombraMole(.8); scene.add(assento);
/* setas amarelas */
const matSeta = new THREE.MeshBasicMaterial({ color: new THREE.Color('#ded25a'), transparent: true, depthTest: false });
const seta = () => { const g = new THREE.Group(); const s = new THREE.Shape(); s.moveTo(0, .0); s.lineTo(.088, .20); s.lineTo(.022, .19); s.quadraticCurveTo(.040, .42, 0, .66); s.quadraticCurveTo(-.040, .42, -.022, .19); s.lineTo(-.088, .20); const m = new THREE.Mesh(new THREE.ShapeGeometry(s), matSeta); m.renderOrder = 20; g.add(m); scene.add(g); return g; };
const setas = Array.from({ length: 6 }, seta);

/* luz: sol macio e céu espalhado (cada amostra desloca as duas, o que dá sombra macia e sombra de contato) */
const sol = new THREE.DirectionalLight('#ffeed6', 3.35), abo = new THREE.DirectionalLight('#e2ecfc', 1.05), hemi = new THREE.HemisphereLight('#dfe9f6', '#7a6f5a', .52); const baixa = new THREE.DirectionalLight('#ffe9cf', 0); scene.add(sol, sol.target, abo, abo.target, hemi, baixa, baixa.target);
for (const [l, s] of [[sol, 2048], [abo, 1024]]) { l.castShadow = true; l.shadow.mapSize.set(s, s); l.shadow.bias = -.0006; l.shadow.normalBias = .012; l.shadow.camera.near = 1; l.shadow.camera.far = 90; }

/* ---- câmera: giro e altura em graus em volta de um ponto (o bicho, quase sempre) ---- */
const K = (t, giro, alt, dist, ax, ay, az, fov, rolo = 0, sobe = 0, dx = .035) => ({ t, giro, alt, dist, ax, ay, az, fov, rolo, sobe, dx });
const CAMPOS = ['giro', 'alt', 'dist', 'ax', 'ay', 'az', 'fov', 'rolo', 'sobe', 'dx'];
const filme = (ks) => Object.fromEntries(CAMPOS.map(n => [n, trilha(ks.map(k => [k.t, k[n]]))]));
const F = {
  a: filme([K(0, 24, -22, 8.4, 0, -.10, 0, 44), K(.45, 34, -6, 7.8, 0, .1, 0, 44), K(T.pousa - .16, 41, 8, 7.4, -.05, .30, 0, 44), K(T.pousa + .30, 40, 10, 7.6, -.08, .40, 0, 43),
    K(T.pousa + .95, 37, 9, 9.0, 0, .75, 0, 42), K(T.esmaga - .06, 33, 11, 9.0, .1, .60, 0, 42), K(T.esmaga + .22, 30, 25, 11.4, 0, .10, 0, 42), K(REB1 - .06, 31, 21, 9.8, 0, .15, 0, 42),
    K(REB1 + .50, 4, 7, 6.6, -.20, .74, 0, 40), K(T.engrossa + .1, 2, 6, 7.5, -.30, .88, 0, 40), K(T.c1 + .25, -9, 4, 7.1, -.32, .88, 0, 40), K(T.c2 + .1, -27, 13, 7.3, -.46, .86, 0, 40), K(T.c2 + .52, -34, 11, 7.2, -.52, .82, 0, 40),
    K(T.comp - .12, 25, 6, 8.6, -.14, .86, 0, 40), K(T.agora - .30, 33, 4, 8.4, -.12, .74, 0, 40),
    K(T.agora + .30, 6, 6, 11.0, .35, 1.75, 0, 42), K(T.bico, 11, 6, 10.4, .28, 1.68, 0, 42), K(T.quica + .35, 16, 7, 10.0, .22, 1.62, 0, 42),
    K(T.capas - .10, -48, 22, 8.0, -.42, .70, 0, 42), K(T.abrem + .10, -78, 40, 7.0, -.55, .62, 0, 42), K(C.estudio + .1, -90, 44, 6.7, -.60, .62, 0, 42)]),
  racha: filme([K(C.estudio, -66, 20, 11.0, -.28, 1.20, 0, 40), K(T.pneu + .2, -60, 19, 10.4, -.28, 1.15, 0, 40), K(T.racha + .02, -50, 22, 9.6, -.30, 1.05, 0, 40), K(T.racha + .5, -44, 27, 9.0, -.30, .95, 0, 40),
    K(T.elas + .02, -20, 80, 7.4, -.05, .55, 0, 40, 70, .075), K(T.fecham - .02, 0, 86, 7.0, -.05, .55, 0, 40, 82, .075), K(T.travam + .15, 0, 86, 6.7, -.07, .55, 0, 40, 96, .072), K(T.quebra - .02, 0, 85, 7.1, -.05, .55, 0, 40, 103, .055),
    K(T.quebra + .56, 48, 20, 7.6, -.22, .62, 0, 42, 0), K(T.quebra + .66, 48.6, 19.8, 7.5, -.22, .62, 0, 42, 0), K(C.voa, 50, 19, 7.4, -.22, .66, 0, 42, 0)]),
  voa: filme([K(C.voa, 60, 3, 9.6, 0, 1.75, 0, 46), K(T.voa, 66, 2, 9.2, 0, 1.95, 0, 46), K(C.escudo, 70, 4, 8.4, 0, 1.35, 0, 46)]),
  escudo: filme([K(C.escudo, -34, 27, 8.2, -.45, .95, 0, 40), K(T.costas, -22, 25, 7.7, -.42, .95, 0, 40), K(C.lagarto, 26, 21, 7.4, -.38, .92, 0, 40)]),
  lagarto: filme([K(C.lagarto, 158, 7, 11.6, .7, .95, 0, 42), K(T.fome, 164, 9, 10.9, .72, .92, 0, 42), K(T.vira, 170, 11, 10.2, .6, .85, 0, 42), K(C.barriga, 184, 15, 9.2, .45, .80, 0, 42)]),
  barriga: filme([K(C.barriga, 205, 40, 8.6, .15, .78, 0, 42, 0, 0, .085), K(T.parte, 212, 37, 8.2, .20, .85, 0, 42, 0, 0, .085), K(C.morto, 222, 33, 8.4, .30, .90, 0, 42, 0, 0, .085)]),
  morto: filme([K(C.morto, 224, 18, 11.2, .55, 1.55, 0, 42), K(T.finge, 225, 18, 10.4, .55, 1.55, 0, 42), K(C.cutuca, 230, 19, 9.6, .52, 1.55, 0, 42)]),
  cutuca: filme([K(C.cutuca, 206, 17, 10.0, .30, 1.2, 0, 42), K(T.espera - .1, 200, 14, 10.3, .30, 1.2, 0, 42), K(C.embora, 192, 11, 10.4, .30, 1.25, 0, 42)]),
  embora: filme([K(C.embora, 214, 19, 9.8, .62, 1.42, 0, 42), K(T.vai - .1, 214, 20, 10.0, .80, 1.35, 0, 42), K(T.embora + .16, 216, 21, 10.4, .85, 1.15, .3, 42), K(C.longe, 216, 22, 10.2, .60, 1.0, .2, 42)]),
  longe: filme([K(C.longe, 66, 5, 10.0, 0, 1.6, 0, 46), K(C.longe + .45, 82, 3, 13.5, 0, 2.7, 0, 46), K(C.alto, 84, 3, 13.0, 0, 2.7, 0, 46)]),
  alto: filme([K(C.alto, 40, 54, 42, 0, 0, 0, 36, 0, .02), K(T.ve - .1, 34, 56, 38, 0, 0, 0, 35, 0, .02), K(T.longe + .16, 30, 57, 34, 0, 0, 0, 15.5, 0, .02), K(C.aspera, 29, 57, 33.6, 0, 0, 0, 15, 0, .02)]),
  aspera: filme([K(C.aspera, -74, 11, 9.0, 0, .85, -.42, 40), K(T.aspera, -82, 14, 8.2, 0, .78, -.42, 40), K(T.calombos + .3, -96, 18, 8.0, 0, .74, -.42, 40), K(T.arvore, -128, 13, 9.6, 0, 1.05, .0, 42), K(C.roble, -152, 9, 10.2, 0, 1.6, .8, 44)]),
  roble: filme([K(C.roble, 186, -8, 7.8, 0, -.45, 0, 42), K(T.velho, 178, 2, 8.4, 0, -.65, 0, 42), K(T.velho + .16, 177, 3, 8.8, 0, -.62, 0, 42), K(T.some + .16, 173, 5, 15.8, 0, -.2, 0, 42), K(C.carro, 172, 5, 16.2, 0, -.2, 0, 42)]),
  carro: filme([K(C.carro, 70, 5, 10.6, 0, 1.75, .30, 40), K(T.voltando + .4, 73, 5, 10.4, 0, 1.70, .30, 40), K(T.quebra2 - .55, 78, 8, 12.4, 0, 1.6, 1.10, 40), K(C.cede, 80, 9, 11.8, 0, 1.50, 1.22, 40)]),
  cede: filme([K(C.cede, 30, 10, 10.2, -.42, .72, 0, 40), K(T.cedem, 16, 14, 9.5, -.42, .72, 0, 40), K(T.rachar, -16, 20, 9.3, -.44, .70, 0, 40), K(C.peso, -32, 17, 9.8, -.44, .70, 0, 40)]),
  peso: filme([K(C.peso, 24, 4, 11.4, -.2, 1.55, 0, 42), K(T.trinta, 14, 5, 9.6, -.30, 1.25, 0, 42), K(C.passa, 4, 6, 8.8, -.32, 1.15, 0, 42)]),
  passa: filme([K(C.passa, 62, 5, 10.8, .1, 1.35, 0, 42), K(T.cima + .3, 48, 6, 10.8, .85, 1.25, 0, 42), K(T.andando, 40, 8, 10.8, 1.0, 1.15, 0, 42), K(C.fim, 39, 9, 10.8, 1.0, 1.12, 0, 42)]),
  fim: filme([K(C.fim, 78, 9, 8.0, .0, .80, 0, 40), K(T.diabolico, 68, 8, 6.3, .12, .66, 0, 40), K(T.segue - .1, 62, 8, 6.0, .14, .64, 0, 40), K(T.perfil + .3, 58, 9, 6.0, .16, .64, .05, 41), K(DUR, 49, 10, 4.7, .30, .50, .10, 41)]),
};
const ATOS = [[0, 'a'], [C.estudio, 'racha'], [C.voa, 'voa'], [C.escudo, 'escudo'], [C.lagarto, 'lagarto'], [C.barriga, 'barriga'], [C.morto, 'morto'], [C.cutuca, 'cutuca'], [C.embora, 'embora'], [C.longe, 'longe'], [C.alto, 'alto'], [C.aspera, 'aspera'], [C.roble, 'roble'], [C.carro, 'carro'], [C.cede, 'cede'], [C.peso, 'peso'], [C.passa, 'passa'], [C.fim, 'fim']];
/* chicotes: a câmera dispara para sair e chega freando; o corte some no borrão. [instante, graus de giro] */
const CHIC = [[C.estudio, -46], [C.voa, 60], [C.escudo, -60], [C.lagarto, 66], [C.barriga, 26], [C.morto, 46], [C.cutuca, 58], [C.embora, 54], [C.longe, -58], [C.aspera, -60], [C.roble, 34], [C.carro, -60], [C.cede, 50], [C.peso, -56], [C.passa, 44], [C.fim, 46]];
const chicote = (t) => { let g = 0; for (const [c, a] of CHIC) { if (t >= c - .10 && t < c) g += a * Math.pow((t - c + .10) / .10, 2.4) * .8; else if (t >= c && t < c + .24) g -= a * Math.pow(1 - (t - c) / .24, 3) * .8; } return g; };

/* andar: distância percorrida, sempre crescente; pés presos ao chão */
const andar = (t) => .55 * suave(T.pousa + .45, T.esmaga - .25, t);
const andar2 = (t) => .75 * suave(REB1 + .3, T.engrossa, t);
const X1 = andar(VOLTA_A + 20) + .75; // onde ele para depois das camadas
const pancada = (t, t0, d = .28) => t < t0 ? 0 : suave(0, .035, t - t0) * Math.exp(-(t - t0) / d * 4.2) * Math.cos((t - t0) / d * 8);
const pulso = (t, a, b, s = .12) => suave(a, a + s, t) * (1 - suave(b - s, b, t));
const BICADAS = [T.agora + .42, (T.agora + .42 + T.bica) / 2, T.bica, (T.bica + T.bico) / 2, T.bico, (T.bico + T.quica) / 2, T.quica];
const encolhe = (tau) => tau > T.pousa ? lerp(1, .42, suave(T.esmaga - .150, T.esmaga - .075, tau)) : 1;
const TOPO = ALTURA + GROSSA.H;
/* queda: desce rápido, abre as asas para frear e encosta devagar */
const herm = (a, va, b, vb, d, t) => { const k = clamp(t / d), k2 = k * k, k3 = k2 * k; return (2 * k3 - 3 * k2 + 1) * a + (k3 - 2 * k2 + k) * va * d + (-2 * k3 + 3 * k2) * b + (k3 - k2) * vb * d; };
const QM = .56, queda = (t) => t < QM ? herm(33, -26, 4.6, -30, QM, t) : t < T.pousa ? herm(4.6, -30, 0, -1.5, T.pousa - QM, t - QM) : 0;
const senta = (s, h = .10, d = .16) => s < 0 ? 0 : -h * (s / d) * Math.exp(1 - s / d);

/* altura do bicho de barriga para cima, conforme o quanto rolou (casca é uma elipse) */
const deitado = (r, W, H) => Math.sqrt(H * H * Math.cos(r) ** 2 + W * W * Math.sin(r) ** 2) - ALTURA - .05;
/* quanto a roda precisa subir para não entrar no bicho achatado */
const DORSO = [[-1.55, .34], [-1.25, .60], [-.85, .715], [-.35, .715], [.05, .64], [.35, .50], [.80, .36]];
const sobeRoda = (dx) => { let s = 0; for (const [x, h] of DORSO) { const d = Math.abs(x - dx); if (d < RODA) s = Math.max(s, h - (RODA - Math.sqrt(RODA * RODA - d * d))); } return s; };

/* ---- estado neutro ---- */
const neutro = (t) => ({
  b: { tempo: t, x: X1, y: 0, z: 0, giro: 0, dist: X1, sobe: .008 * Math.sin(t * 3.1), inclina: 0, rola: 0, ar: 0, pende: 0, encolhe: 0, grossa: 1, dentes: 1, creme: 0, abre: 0, vao: 0, racha: 0, trinca: 0, asa: 0, bate: .1, camadas: [{ v: 0 }, { v: 0 }, { v: 0 }], pisca: 0, susto: 0, olhaY: 0, olhaZ: 0, olhaF: .5, olhoAlt: 1, cabY: .10 * Math.sin(t * 1.7), cabZ: .05 * Math.sin(t * 2.3), ant: .25 * Math.sin(t * 4), aspera: 0, chato: 0, cede: 0 },
  esc: [1, 1, 1], pos: [0, 0, 0], arvore: null, passaro: null, lagarto: null, outro: null, carroX: null, carroSobe: 0, carroZ: 0, roda: null, gosma: [0, 0], ovo: null, bolotas: [], setas: null, az: 0, cheio: 0, perto: 0, roble: 0, moitas: 0, sombra: 0, assento: 0, baixa: 0, sol: [14, 27, 15], tr: 0, camx: 0, pergunta: null, mira: null, base: null });
const pisca = (t, l, d = .085) => { let p = 0; for (const q of l) p = Math.max(p, 1 - Math.min(1, Math.abs(t - q - .05) / d)); return suave(.05, .75, p); };

/* ---- atos ---- */
function atoAbertura(t, s) { // queda, atropelamento, rebobina, camadas, bicadas e casca abrindo no meio
  const tau = mundoT(t), b = s.b, y = queda(tau);
  const ar = 1 - suave(T.pousa - .12, T.pousa + .02, tau), pende = suave(T.pousa * .45, T.pousa * .8, tau);
  const d = andar(tau) + (t > REB1 ? andar2(t) : 0); b.x = b.dist = d; b.y = y; b.dentes = 0;
  if (tau < T.pousa + .6) {
    b.inclina += lerp(-.05, -.72, suave(0, T.pousa * .3, tau)) * (1 - suave(QM - .10, QM + .22, tau)) + .16 * suave(QM, QM + .2, tau) * (1 - suave(T.pousa - .14, T.pousa + .10, tau));
    b.rola += .26 * Math.sin(tau * 5.2) * (1 - suave(QM, T.pousa - .05, tau)); b.sobe += senta(tau - T.pousa, .11, .15);
    const freio = suave(QM - .12, QM + .06, tau) * (1 - suave(T.pousa + .06, T.pousa + .36, tau)); b.abre = Math.max(b.abre, .85 * freio); b.asa = suave(.2, .7, freio); b.bate = .1 + .55 * freio * Math.sin(tau * 2 * PI * 13);
  }
  for (const [q, f] of [[T.c1, .07], [T.c2, .07], [T.c3, .11], ...BICADAS.map(q => [q, q === T.quica ? .085 : .06])]) b.sobe -= f * Math.max(0, pancada(t, q, .26));
  const g = suave(T.c3, T.c3 + .22, t); b.grossa = g;
  const sai = volta(T.engrossa - .02, T.engrossa + .42, t, .9), vis = t > T.engrossa - .02 && g < .999, cresce = suave(T.engrossa - .02, T.engrossa + .26, t);
  const a0 = .30 * sai * (1 - cai(T.c1 - .16, T.c1, t)), b1 = .58 * sai * (1 - cai(T.c2 - .18, T.c2, t)), b2 = (.88 * sai - .22 * suave(T.c2, T.c2 + .25, t)) * (1 - cai(T.c3 - .18, T.c3, t));
  b.camadas = [a0, b1, b2].map(a => ({ v: vis, a, k: cresce }));
  b.pisca = pisca(t, [T.pousa + .16, T.entao + .65, T.c1 + .02, T.c2 + .02, T.c3 + .02, T.agora + .40, T.bica, T.bico, T.quica, T.meio]);
  if (tau > T.esmaga - .24 && t < REB1) b.pisca = suave(T.esmaga - .24, T.esmaga - .16, tau) * (1 - suave(REB1 - .14, REB1 - .02, t));
  b.susto = clamp(suave(T.esmaga - .75, T.esmaga - .5, tau) * (t < REB1 ? 1 : 0) + (tau < T.pousa ? 1 : 0) + suave(T.agora, T.agora + .2, t) * (1 - suave(T.quica + .3, T.mas, t)) + suave(T.abrem, T.meio, t));
  /* pneu: a altura livre debaixo dele manda na altura do bicho */
  const xr = d + (tau - T.esmaga) * VEL + 1.2; let livre = 9; for (const e of [0, -26]) { const dx = Math.max(0, Math.abs(xr + e - (d - .1)) - 1.15); if (dx < RODA) livre = Math.min(livre, RODA - Math.sqrt(RODA * RODA - dx * dx)); }
  let k = 1; if (t < REB1) { k = Math.min(encolhe(tau), clamp(livre / 1.02, .13, 1)); if (tau > T.esmaga - .02) k = .13; const meio = k < .999 && k > .131 ? 1 : 0; b.inclina += .20 * meio; b.sobe -= .12 * suave(T.esmaga - .24, T.esmaga - .15, tau) * (1 - suave(T.esmaga, T.esmaga + .02, tau)); }
  const am = 1 - k; s.esc = [1 + .22 * am, k, 1 + .22 * am]; s.pos = [-d * .22 * am, .004 * am, 0]; b.olhoAlt = Math.min(4.2, 1 / k);
  if (t < REB1 && tau > T.pousa) { s.carroX = xr; s.sombra = suave(-10.5, -5.5, (tau - T.esmaga) * VEL) * (1 - suave(32, 38, (tau - T.esmaga) * VEL)); }
  s.gosma = [t < REB1 ? tau - T.esmaga + .055 : 0, d];
  b.olhaY = .35 * suave(T.pousa + .5, T.pousa + .8, tau) * (tau < T.esmaga ? -1 : 0); b.olhaZ = .25 * suave(T.agora, T.agora + .3, t) * (1 - suave(T.quica + .4, T.mas, t)); b.ant += b.susto * .5;
  s.moitas = tau < T.pousa && t < REB0 ? 1 : 0; s.tr = .10 * pancada(t, T.esmaga, .3) + .02 * pancada(t, T.c1, .3) + .02 * pancada(t, T.c2, .3) + .035 * pancada(t, T.c3, .3);
  /* pássaro */
  if (t > T.agora - .35 && t < T.mas + .30) {
    const chega = 1 - suave(T.agora - .35, T.agora + .12, t), foge = suave(T.quica + .42, T.mas + .16, t), angP = -PI / 2 - .24, alvo = [-.30, TOPO + .02], HP = [alvo[0] - Math.cos(angP) * (BICO + .62), alvo[1] - Math.sin(angP) * (BICO + .62)];
    const bic = (q, rec) => cai(q - .10, q, t) * (1 - suave(q + .035, q + rec, t)), p = Math.max(...BICADAS.map(q => bic(q, .17))), ergue = BICADAS.reduce((a, q) => a + suave(q - .24, q - .13, t) * (1 - suave(q - .11, q - .03, t)), 0), tonto = t > T.quica ? pancada(t, T.quica + .16, .5) * .5 : 0, arm = suave(T.agora + .1, T.agora + .4, t);
    s.passaro = { x: d + foge * 5.5, y: chega * 6 + Math.sin(foge * PI) * 1.0, hx: lerp(1.02 - .28 * arm, HP[0], p) + .35 * tonto + .07 * Math.sin(t * 3), hy: lerp(4.02 - .42 * arm, HP[1] + b.sobe, p) + .40 * ergue - .80 * suave(T.quica + .10, T.quica + .34, t), ang: lerp(-PI + .62 + .36 * arm, angP, p) - .14 * ergue + tonto * .5 + .20 * Math.sin((t - T.quica) * 30) * pulso(t, T.quica + .12, T.quica + .5, .08), corpo: Math.max(p, .35 * arm, .55 * suave(T.quica + .1, T.quica + .34, t)), pisca: Math.max(0, 1 - Math.min(1, Math.abs(t - T.quica - .42) / .09)), abre: suave(T.quica + .18, T.quica + .3, t), arrepia: suave(T.quica + .05, T.quica + .2, t) };
  }
  const s1 = suave(T.engrossa + .30, T.engrossa + .46, t) * (1 - suave(T.c3 - .06, T.c3 + .06, t)); if (s1 > .01) s.setas = { tipo: 'cima', k: s1 * .85, y: 1.42 - .45 * (.88 - b2), passo: -.05 };
  /* capas: levantam um pouco e abrem no meio */
  const ab = suave(T.mas + .22, T.capas + .22, t), fecha = 1 - suave(T.ainda ?? T.capas + .34, T.abrem - .30, t); b.abre = Math.max(b.abre, .50 * ab * fecha + .02 * ab); if (t > T.mas) { b.asa = suave(.2, .5, .5 * ab * fecha); b.bate = .1 + .40 * ab * fecha * Math.sin(t * 2 * PI * 11); }
  if (t > T.abrem - .20) { const v = volta(T.abrem - .06, T.abrem + .26, t, 1.6); b.abre = 0; b.vao = .20 * v + .05 * pancada(t, T.meio, .4); b.racha = .10 * v; b.creme = .8 * v; }
}
function atoEstudio(t, s) { // o pneu desce na emenda aberta, a casca racha; depois ganha dentes, fecha e trava
  const b = s.b, noAzul = t < C.volta; s.cheio = noAzul && t < T.elas - .05 ? 1 : 0;
  const toca = T.pneu + .14, larga = T.racha + .42, aperta = suave(toca, T.racha - .10, t) * .45 + .55 * cai(T.racha - .10, T.racha, t), solto = 1 - suave(T.racha + .30, T.entao2 + .10, t), ap = aperta * solto;
  const trem = .012 * Math.sin(t * 95) * suave(toca, toca + .1, t) * (1 - suave(T.racha, T.racha + .3, t)) * aperta;
  b.sobe += -.20 * ap + trem; b.racha = .10 * (1 - suave(T.entao2, T.elas, t)) + .13 * ap; b.trinca = suave(T.racha - .16, T.racha + .10, t) * (1 - suave(T.entao2 + .15, T.elas + .15, t));
  const dentes = suave(T.entao2 + .10, T.fecham - .16, t); b.dentes = dentes;
  const aberto = lerp(.20 + .26 * aperta, .185, suave(T.racha + .35, T.elas - .05, t)); b.vao = aberto * lerp(1, .42, suave(T.fecham - .05, T.travam - .20, t)) * (1 - cai(T.travam - .16, T.travam, t));
  b.creme = lerp(.8, 1, dentes) * (1 - .45 * suave(T.travam + .05, T.travam + .35, t)) * (1 - suave(T.quebra - .30, T.quebra - .02, t)); b.creme = Math.max(0, b.creme);
  b.sobe -= .14 * Math.max(0, pancada(t, T.travam, .3)) * .5; b.susto = clamp(suave(C.estudio, toca, t) * (1 - suave(T.travam, T.travam + .3, t))); b.ant += b.susto * .7 + .4 * suave(T.entao2, T.elas, t);
  b.pisca = Math.max(pisca(t, [T.travam + .02, T.quebra + .9]), .9 * suave(T.racha - .12, T.racha - .02, t) * (1 - suave(T.racha + .32, T.racha + .5, t)));
  /* roda solta: encosta no alto da casca, aperta e sobe */
  if (t < T.elas) { const topo = b.y + ALTURA + b.sobe + GROSSA.H * Math.cos(b.racha) + GROSSA.W * Math.sin(b.racha) + .02, vem = 1 - mais(clamp((t - C.estudio) / (toca - C.estudio))), vai = suave(larga - .12, T.elas - .08, t); s.roda = { x: X1 - .75, y: topo + RODA + vem * 3.4 + vai * 8, g: -t * .5 - vai * 1.2 }; }
  s.az = (t < T.elas - .10 ? 0 : 1) * (1 - suave(T.quebra + .06, T.quebra + .34, t)); if (s.cheio) s.az = 0;
  const s2 = suave(T.fecham - .36, T.fecham - .18, t) * (1 - suave(T.travam + .04, T.travam + .22, t)); if (s2 > .01) s.setas = { tipo: 'lados', k: s2 * .62, vao: b.vao };
  const TENTA = [T.quebra + .54, T.quebra + .84], forca = TENTA.reduce((a, q) => a + suave(q, q + .16, t) * (1 - cai(q + .17, q + .22, t)), 0); b.sobe += .05 * forca - TENTA.reduce((a, q) => a + .07 * pancada(t, q + .22, .22), 0); b.inclina += .05 * forca;
  s.tr = .05 * pancada(t, T.racha, .35) + .03 * pancada(t, T.travam, .3);
}
function atoVoa(t, s) { // outro besouro passa voando; ele pula, não sai do chão e cai de barriga
  const b = s.b, p0 = T.nunca + .10, p1 = T.voa + .26, olha = suave(C.voa + .1, C.voa + .4, t); b.x = X1;
  const voo = (a, z, h) => { const k = (t - a) / (z - a); return k > 0 && k < 1 ? 4 * h * k * (1 - k) : 0; }, h1 = voo(p0, p0 + .44, .72), h2 = voo(T.voa - .16, p1, 1.02); b.sobe += h1 + h2;
  for (const [q, f] of [[p0 + .44, .12], [p1, .20]]) b.sobe += senta(t - q, f, .11); for (const q of [p0, T.voa - .16]) b.sobe -= .12 * suave(q - .16, q - .04, t) * (1 - suave(q - .03, q + .04, t));
  const arV = clamp((h1 + h2) / .16); b.ar = arV * .8; b.inclina = .22 * clamp((h1 + h2) * 2) - .06 * suave(p1, p1 + .06, t) * (1 - suave(p1 + .2, p1 + .4, t)); b.rola = .08 * arV * Math.sin(t * 24); b.dist = X1;
  b.olhaZ = .20 * olha * (1 - suave(p1, p1 + .2, t)); b.cabZ = .24 * olha * (1 - suave(p1, p1 + .15, t)) - .14 * suave(p1, p1 + .2, t); b.olhaY = lerp(-.35, .40, suave(C.voa + .1, T.voa + .1, t)) * olha; b.pisca = Math.max(pisca(t, [C.voa + .3, p1 - .02]), .34 * suave(p1 + .1, p1 + .3, t)); b.ant += .5 * olha;
  const k = reta(C.voa - .1, T.voa + .35, t), q = { ...neutro(t).b, grossa: 0, dentes: 0, x: 0, dist: 0, ar: 1, pende: .8, abre: 1, asa: 1, bate: .12 + .62 * Math.sin(t * 2 * PI * 12.7), inclina: .20 + .06 * Math.sin(t * 7), rola: .10 * Math.sin(t * 5), sobe: 0, y: 0, ant: .5 };
  s.outro = { b: q, p: [X1 + lerp(-5.4, .5, k), 2.45 + .35 * k + .16 * Math.sin(t * 6), lerp(-3.4, -1.0, k)], g: -.42 }; s.tr = .04 * pancada(t, p1, .3);
}
function atoEscudo(t, s) { // duas bolotas caem do carvalho e quicam nas costas
  const b = s.b; [[T.costas, -.55, .10, 2.1, -4.2, 5.4], [T.escudo, -.95, -.20, -2.0, -4.4, 5.0]].forEach(([q, dx, dz, vx, vz, v], i) => {
    b.sobe -= .12 * Math.max(0, pancada(t, q, .26)); const u = t - q, y0 = b.y + ALTURA + GROSSA.H * (i ? .965 : 1) + .33, g = 30; let y, x = X1 + dx, z = dz, r = i * 1.7 + t * 9; if (u < 0) { if (u < -.6) return; y = y0 + 8 * -u + 30 * u * u; }
    else { const tc = (v + Math.sqrt(v * v + 2 * g * (y0 - .24))) / g; if (u < tc) { y = y0 + v * u - g / 2 * u * u; x += vx * u; z += vz * u; } else { const w = u - tc, j = .55 * (1 - Math.exp(-2.6 * w)), k = Math.min(1, w / .34); x += vx * (tc + j); z += vz * (tc + j); y = .24 + .42 * Math.sin(k * PI) * (1 - k * .3) * (w < .34 ? 1 : 0); r = i * 1.7 + (q + tc) * 9 - Math.sign(vx) * j * 7; } } s.bolotas[i] = { x, y, z, r }; });
  b.pisca = pisca(t, [T.costas, T.escudo], .11); b.olhaZ = .30 * pulso(t, C.escudo + .1, T.costas, .1); b.cabZ += .16 * suave(T.escudo + .25, T.escudo + .6, t); b.ant += .4 * suave(T.costas, T.costas + .1, t); s.tr = .03 * pancada(t, T.costas, .25) + .03 * pancada(t, T.escudo, .25); s.perto = 1;
}
/* ---- lagarto: caminho e gestos ---- */
const VIRA0 = T.vira - .06, VIRA1 = T.vira + .58, DESV = C.longe - .26;
const BX = X1 - .85, LX = BX + 2.32; // onde ele para para mexer no besouro
const SAI = T.vai - .22; // começa a dar meia-volta
function lagartoEm(t) {
  const e = { tempo: t, x: LX, z: 0, giro: PI, dist: 0, hx: .74, hy: 1.06, hz: 0, cabX: 0, cabY: 0, cabZ: 0, boca: 0, lingua: 0, pisca: pisca(t, [T.fome - .3, T.mole + .1, T.morto - .1, T.espera + .1, T.espera + .55, T.paciencia + .4], .10), tedio: 0, brava: 0, olhaY: 0, olhaZ: -.12, olhaF: .6, baixo: 0, curva: 0, cauda: .5 * Math.sin(t * 1.3), mao: null };
  const chega = 1.72 + 6.0 * (1 - suave(C.lagarto - .35, T.fome + .02, t)) + .80 * (1 - suave(T.fome + .30, VIRA0 - .02, t)), empurra = suave(VIRA0, VIRA0 + .16, t) * (1 - suave(VIRA0 + .30, VIRA0 + .56, t)), entraP = suave(T.barriga + .45, T.parte - .05, t); const fora = lerp(chega, 0, entraP) - .30 * empurra; e.x += fora; e.dist = -fora;
  /* focinho encosta no queixo, levanta a frente do besouro e joga */
  const abaixa = suave(T.fome + .30, VIRA0 - .04, t) * (1 - suave(VIRA0 + .50, VIRA0 + .85, t)), ergue = suave(VIRA0, VIRA0 + .16, t) * (1 - suave(VIRA0 + .50, VIRA0 + .95, t)), joga = suave(VIRA0 + .13, VIRA0 + .27, t) * (1 - suave(VIRA0 + .50, VIRA0 + .95, t)); e.hy += -.70 * abaixa + .12 * ergue + .42 * joga; e.cabZ += -.04 * abaixa + .22 * ergue + .30 * joga; e.baixo = abaixa * (1 - .5 * joga); e.olhaZ += .2 * joga;
  e.lingua = pulso(t, T.fome + .02, T.fome + .30, .07) + pulso(t, T.procura + .34, T.procura + .62, .07); e.boca = .35 * e.lingua + .28 * pulso(t, T.fome - .12, T.fome + .42, .12);
  /* cheira a barriga por cima */
  const ch = suave(T.barriga + .15, T.procura + .1, t) * (1 - suave(SAI, SAI + .3, t)); e.hy += .78 * ch; e.cabZ += -.50 * ch; e.hx += .02 * ch; const fareja = pulso(t, T.procura, T.entao3, .15); e.hy += .06 * fareja * Math.sin(t * 17); e.hx += .10 * fareja * Math.sin(t * 5.1); e.hz += .26 * fareja * Math.sin(t * 3.7); e.olhaZ -= .15 * ch;
  /* estranha: levanta a cabeça e entorta */
  const dv = suave(T.pernas + .1, T.finge + .1, t) * (1 - suave(T.cutuca - .3, T.cutuca - .1, t)); e.hy += .20 * dv; e.cabX += .34 * dv * Math.sin((t - T.pernas) * 2.6); e.cabY += .16 * dv * Math.sin((t - T.pernas) * 1.7); e.hx -= .16 * dv; e.cabZ += .14 * dv;
  const cu = Math.max(...[T.cutuca, T.cutuca + .42].map(q => suave(q - .17, q, t) * (1 - suave(q + .04, q + .20, t)))), prep = suave(T.cutuca - .34, T.cutuca - .16, t) * (1 - suave(T.cutuca + .56, T.cutuca + .82, t)); if (prep > .001) { e.mao = { s: 1, k: prep, x: lerp(.72, 1.50, cu), y: lerp(1.02, .50, cu), z: lerp(1.10, .80, cu) }; e.hz -= .22 * prep; e.cabY += .12 * prep; e.cabX += .12 * prep; }
  const es = suave(T.espera - .06, T.espera + .16, t) * (1 - suave(T.perde - .05, T.perde + .1, t)); e.cabX += -.38 * es; e.hy += .12 * es; e.hz += .10 * es;
  const ch2 = pulso(t, T.perde + .02, SAI + .05, .12); e.tedio = suave(T.perde - .1, T.perde + .15, t); e.brava = e.tedio * .8; e.cabY += .30 * ch2 * Math.sin((t - T.perde) * 17) * (1 - suave(T.paciencia + .25, T.paciencia + .5, t)); e.boca += .5 * pulso(t, T.paciencia + .18, T.paciencia + .60, .12); const pz = suave(T.perde - .04, T.perde + .24, t) * (1 - suave(SAI, SAI + .3, t)); e.cabZ += .46 * pz; e.cabY += -.42 * pz; e.hx -= .18 * pz; e.hy += .42 * pz + .06 * pulso(t, T.paciencia + .05, T.paciencia + .3, .1);
  if (t > SAI) { const n = 40, dt = (t - SAI) / n; let x = e.x + 2.2 * suave(SAI - .02, SAI + .46, t), z = .45 * suave(SAI + .05, SAI + .5, t), g = PI, D = -2.2 * suave(SAI - .02, SAI + .46, t); for (let i = 0; i < n; i++) { const q = SAI + (i + .5) * dt, v = 9.5 * suave(SAI + .28, SAI + .85, q); g = PI + 1.92 * suave(SAI + .10, SAI + .78, q); x += Math.cos(g) * v * dt * .9; z -= Math.sin(g) * v * dt * .9; D += v * dt * .9; } e.x = x; e.z = z; e.giro = PI + 1.92 * suave(SAI + .10, SAI + .78, t); e.dist = D; e.curva = -2.4 * pulso(t, SAI + .05, SAI + 1.0, .35); e.cabY += .45 * pulso(t, SAI, SAI + .75, .3); }
  return e;
}
function atoLagarto(t, s) {
  const b = s.b; s.perto = 1; s.sol = [11, 27, -17]; s.lagarto = lagartoEm(t);
  const k = reta(VIRA0 + .15, VIRA1, t), volt = reta(DESV, C.longe + .10, t); let r = PI * (k * k * (3 - 2 * k) * .5 + .5 * k); const caido = t > VIRA1;
  let bal = 0; if (caido) bal = .34 * Math.exp(-(t - VIRA1) * 3.2) * Math.sin((t - VIRA1) * 13) + .10 * Math.sin(t * 9) * pulso(t, VIRA1 + .5, T.encolhe + .2, .3); for (const [q, f] of [[T.cutuca, -.36], [T.cutuca + .42, -.44]]) if (t > q - .02) bal += f * suave(-.02, .07, t - q) * Math.exp(-(t - q) * 4.5) * Math.cos((t - q - .07) * 13);
  r += bal; if (volt > 0) r = lerp(PI, 2 * PI, mais(volt)); b.rola = r;
  const chao = lerp(0, deitado(r - PI, GROSSA.W, (GROSSA.H + .02) * (1 - .14 * suave(.1, .9, k) * (1 - suave(.1, .8, volt)))), t < VIRA1 ? suave(0, 1, k) : 1 - suave(.55, 1, volt)); b.sobe = (caido ? 0 : b.sobe) + chao + .95 * Math.sin(k * PI) + .55 * Math.sin(volt * PI); b.z = -.25 * 0;
  const vv = suave(.1, .9, k) * (1 - suave(.1, .8, volt)); b.virado = vv;
  const enc = suave(T.encolhe + .02, T.pernas + .16, t) * (1 - suave(DESV - .22, DESV + .05, t)); b.encolhe = enc; b.ar = suave(VIRA0 + .04, VIRA0 + .20, t) * (1 - suave(.6, 1, volt)); b.pende = 0;
  b.susto = suave(T.lagarto, T.lagarto + .3, t) * (1 - suave(T.encolhe, T.pernas, t)); const mortinho = suave(T.pernas + .10, T.finge + .10, t) * (1 - suave(T.embora + .02, T.embora + .20, t)); b.pisca = Math.max(pisca(t, [T.lagarto + .1, T.vira + .1, T.procura + .4, DESV + .1]), mortinho); if (t > T.embora - .1 && t < DESV) { b.olhaY = .7 * Math.sin((t - T.embora) * 7); }
  b.cabY *= 1 - mortinho; b.cabZ = b.cabZ * (1 - mortinho) + .10 * mortinho; b.ant = lerp(b.ant + b.susto * .5, -.35, mortinho); b.tempo = t; if (mortinho > .99) b.tempo = T.finge + .2;
  const lev = suave(VIRA0, VIRA0 + .16, t); b.inclina = .72 * lev * (1 - suave(.10, .80, k)); b.sobe += .34 * lev * (1 - suave(0, .5, k)) * (caido ? 0 : 1);
  if (t < VIRA0) { const treme = suave(T.fome - .2, T.fome + .1, t); b.sobe += -.07 * treme + .008 * Math.sin(t * 70) * treme; b.olhaF = .8; b.dist = X1 - .30 * suave(T.lagarto + .1, T.fome, t); b.x = b.dist; } else b.x = lerp(X1 - .30, BX, suave(VIRA0 + .06, VIRA1, t));
  const q = suave(T.finge + .12, T.finge + .34, t) * (1 - suave(T.perde - .10, T.perde + .06, t)); if (q > .01) { const h = s.lagarto; const cut = t >= C.cutuca; s.pergunta = { p: V(h.x - .95, h.hy + (cut ? 1.5 : 1.72), -h.hz), k: q, dx: cut ? 60 : 0 }; }
  s.tr = .04 * pancada(t, VIRA1, .3); s.assento = suave(VIRA1 - .12, VIRA1 + .02, t) * (1 - suave(.02, .22, volt)); s.baixa = 1.5 * suave(VIRA0, VIRA1, t) * (1 - suave(.3, 1, volt));
}
function atoLonge(t, s) { // de frente, estrada comprida e céu; o gaio vem planando por cima da estrada
  const b = s.b; s.perto = 1; b.x = b.dist = 0; if (t < C.longe + .10) { const v = reta(DESV, C.longe + .10, t); b.rola = lerp(PI, 2 * PI, mais(v)); b.sobe += deitado(b.rola - PI, GROSSA.W, GROSSA.H + .02) * (1 - suave(.55, 1, v)) + .55 * Math.sin(v * PI); b.ar = 1 - suave(.6, 1, v); }
  b.sobe += senta(t - C.longe - .10, .12, .11); b.olhaZ = .25 * suave(T.asfalto, T.asfalto + .3, t); b.cabY = .32 * Math.sin((t - C.longe) * 4.2); b.pisca = pisca(t, [C.longe + .35, T.asfalto + .45]); b.ant += .3;
  const k = reta(C.longe - .2, C.alto + .15, t); s.passaro = { voo: 1, x: lerp(-46, -9, k), y: lerp(12.5, 7.6, k) + .5 * Math.sin(t * 4), z: lerp(-7, .8, k), giro: PI + .10, rolo: .16 * Math.sin(t * 2.2), bate: .20 + .62 * Math.sin(t * 2 * PI * 2.3), dob: .5 + .5 * Math.cos(t * 2 * PI * 2.3), hx: 0, hy: 0, ang: 0 };
}
function atoAlto(t, s) { // do alto, por cima do ombro do gaio: o besouro liso brilha no asfalto
  const b = s.b; b.x = b.dist = .9 * (t - C.alto); b.pisca = pisca(t, [T.ve]); b.cabY = .3 * Math.sin(t * 3); const k = reta(C.alto, C.aspera, t);
  const gi = F.alto.giro(t) * GR, al = F.alto.alt(t) * GR, D = F.alto.dist(t), tg = Math.tan(F.alto.fov(t) * GR / 2), dd = D - lerp(12, 9, k), nx = lerp(-.95, 2.3, suave(C.alto - .4, T.ve + .02, t)) + .06 * Math.sin(t * 5), ny = .64 + .05 * Math.sin(t * 2.6), H = tg * dd, W = H * .5625;
  const olho = V(b.x + Math.sin(gi) * Math.cos(al) * D, Math.sin(al) * D, Math.cos(gi) * Math.cos(al) * D), fr = V(-Math.sin(gi) * Math.cos(al), -Math.sin(al), -Math.cos(gi) * Math.cos(al)), ld = V(Math.cos(gi), 0, -Math.sin(gi)), cm = V().crossVectors(ld, fr), p = olho.addScaledVector(fr, dd).addScaledVector(ld, nx * W).addScaledVector(cm, ny * H);
  if (t < T.ve + .04) s.passaro = { voo: 1, x: p.x, y: p.y, z: p.z, giro: gi + PI - .22, rolo: .18 * Math.sin(t * 1.9), bate: .16 + .46 * Math.sin(t * 2 * PI * 1.7), dob: .5, olha: .30, hx: 0, hy: 0, ang: 0 };
  s.perto = 1; const m = suave(T.ve + .05, T.longe + .05, t); if (m > .01) s.mira = { p: V(b.x - .3, .5, 0), k: m };
}
const ASP = (t) => reta(T.aspera - .12, T.calombos + .55, t);
function atoAspera(t, s) { // atravessa a faixa até a areia e a casca vira casca de árvore, de trás para a frente
  const b = s.b; s.perto = 1; s.roble = 1; const z = -1.2 + 1.42 * (t - C.aspera); b.x = 0; b.z = z; b.giro = -PI / 2; b.dist = z + 20; b.sobe += .014 * Math.abs(Math.sin(b.dist / .34 * PI)); b.inclina = .010 * Math.sin(b.dist / .34 * PI * 2); s.sol = [-13, 27, -8];
  const a = ASP(t); b.aspera = a; b.chato = suave(.25, 1, a); b.creme = 0; b.sobe += .02 * Math.sin(t * 60) * pulso(a, .02, .98, .12) * .4; b.pisca = pisca(t, [C.aspera + .4, T.aspera + .5, T.arvore + .1]); b.cabZ += -.06; b.olhaY = -.3 * pulso(t, T.aspera, T.calombos + .5, .2); b.ant += .3 * pulso(a, 0, 1, .2);
}
const YA = 5.6;
function atoRoble(t, s) { // sobe no tronco, para, encolhe e some
  const b = s.b; s.perto = 1; s.roble = 1; s.sol = [9, 21, -19]; const sobe = 2.9 * suave(C.roble - .5, T.velho + .30, t); b.x = 0; b.dist = sobe + 10; b.aspera = 1; b.chato = 1; b.giro = 0; const some = suave(T.velho + .20, T.velho + .60, t); b.sobe += -.13 * some + .012 * Math.abs(Math.sin(b.dist / .34 * PI)); b.rola = .03 * Math.sin(b.dist / .34 * PI);
  b.pisca = Math.max(pisca(t, [C.roble + .3]), suave(T.velho + .40, T.velho + .54, t) * (1 - .62 * pulso(t, T.some + .30, T.some + .52, .06))); b.ant = lerp(b.ant, -.5, some); b.cabY *= 1 - some; b.cabZ = b.cabZ * (1 - some) - .08 * some; s.arvore = YA - 2.9 + sobe;
}
const atoCarro = (t, s) => { // de volta à beira da estrada; o carro cresce no fundo; um ovo cai e quebra
  const b = s.b; s.perto = 1; s.sol = [15, 27, 6]; const z = 5.4 - 1.05 * suave(C.carro - .4, T.voltando + .3, t) - .45 * suave(T.uma, T.quebra2 + .1, t) - .55 * suave(T.quebra2 - .24, T.quebra2 + .0, t); b.x = 0; b.z = z; b.giro = PI / 2; b.dist = 30 - z; b.aspera = 1; b.chato = 1;
  const q = T.quebra2 - .22; s.ovo = t > q - .8 ? { t: t - q, x: .10, z: 6.2 } : null; b.sobe += .16 * Math.sin(PI * reta(q + .02, q + .24, t)) + senta(t - q - .24, .07, .1); const med = suave(T.voltando, T.voltando + .16, t); b.sobe += senta(t - T.voltando - .22, .10, .10) + .20 * Math.sin(PI * reta(T.voltando, T.voltando + .22, t)) - .07 * suave(T.voltando + .3, T.voltando + .6, t) + .012 * Math.sin(t * 62) * med; b.rola += .02 * Math.sin(t * 57) * med; b.susto = med; b.pisca = pisca(t, [C.carro + .5, T.voltando + .5, q]); b.olhaY = -.9 * pulso(t, T.carro2, T.uma, .2) + .0; b.cabY = .55 * pulso(t, T.carro2 - .05, T.uma + .1, .22) + .60 * suave(q, q + .16, t); b.ant += .6 * b.susto;
  s.carroX = lerp(-104, -19, Math.pow(reta(C.carro - .5, C.cede + .25, t), .80)); s.carroZ = 0; s.tr = .03 * pancada(t, q, .3);
};
function atoCede(t, s) { // estúdio: a pressão chega em três passos e os encaixes cedem; depois volta como mola
  const b = s.b; s.cheio = 1; b.x = 0; b.dist = 0; b.aspera = 1; b.chato = 1; const passos = [T.cedem + .04, T.aos + .10, T.poucos + .16], c = passos.reduce((a, q) => a + volta(q, q + .20, t, 1.4) / 3, 0), solta = suave(T.choque + .02, T.choque + .12, t), mola = solta * (1 + .0) - .85 * Math.exp(-(t - T.choque) * 4.6) * Math.sin((t - T.choque - .05) * 19) * suave(T.choque, T.choque + .08, t);
  b.cede = 1.55 * clamp(c * (1 - mola), -.35, 1.05); b.sobe += -.085 * b.cede + .004 * Math.sin(t * 80) * pulso(t, T.cedem, T.choque, .1); b.solta = 1; b.vao = .048 * Math.max(0, b.cede); b.creme = .85 * suave(T.encaixes - .1, T.encaixes + .2, t) * (1 - suave(T.choque + .3, T.choque + .7, t));
  b.susto = .3 * pulso(t, T.cedem, T.poucos + .3, .2); b.pisca = pisca(t, [C.cede + .4, ...passos, T.choque + .06], .09); b.cabZ += -.06 * b.cede; b.ant += .5 * Math.max(0, b.cede);
  const k = suave(T.encaixes + .2, T.encaixes + .4, t) * (1 - suave(T.choque - .06, T.choque + .08, t)); if (k > .01) s.setas = { tipo: 'aperta', k: k * 1.05, y: 1.30 - .50 * c, passo: 0, x: 0 }; s.tr = passos.reduce((a, q) => a + .012 * pancada(t, q + .1, .2), 0);
}
const chegaRoda = trilha([[C.peso - .2, -20], [T.aguenta + .30, -2.6], [T.trinta + .10, -.75], [T.mil, -.45], [T.peso + .1, -.15]]);
function carroPeso(t) { const x0 = chegaRoda(Math.min(t, T.peso + .1)); const u = Math.max(0, t - T.peso - .1), dt = T.cima - .02 - (T.peso + .1), v = 25.8 / (dt * dt); return x0 + (u < dt ? v * u * u : 25.8 + 2 * v * dt * (u - dt)); }
function atoPeso(t, s) { // a roda sobe em cima dele, para, e depois o carro passa inteiro por cima
  const b = s.b, xr = carroPeso(t), l1 = sobeRoda(xr), l2 = sobeRoda(xr - 26), p = suave(0, .55, Math.max(l1, l2)); const anda = 2.9 * suave(T.sai - .42, C.fim + .30, t); s.camx = -.74 * anda; if (t > C.passa) { b.passo = .60; b.alto = .19; } b.x = b.dist = anda; b.sobe += .035 * Math.abs(Math.sin(anda / .60 * PI)); b.aspera = 1; b.chato = 1; b.cede = p; b.sobe += -.105 * p; b.solta = 1;
  s.carroX = xr < 60 ? xr : null; s.carroSobe = Math.max(l1, l2); s.sombra = suave(-11, -6, xr) * (1 - suave(31, 38, xr)); b.pisca = Math.max(pisca(t, [C.peso + .3, T.trinta - .1, T.mil + .2, T.cima, T.sai]), .42 * p); b.susto = .5 * pulso(t, T.aguenta - .1, T.trinta + .1, .15); b.cabZ += -.05 * p + .10 * suave(T.sai, T.andando, t); b.ant += .3 * p + .4 * suave(T.sai - .2, T.sai, t);
  const k = suave(T.trinta + .16, T.trinta + .34, t) * (1 - suave(T.peso - .2, T.peso, t)); if (k > .01) s.setas = { tipo: 'aperta', k: k * .80, y: .92, passo: 0, x: 0 }; s.tr = .035 * pancada(t, T.trinta + .05, .3) + .05 * pancada(t, T.cima, .3) + .004 * Math.sin(t * 60) * p;
}
const XF = .95 * 1.6;
function atoFim(t, s) { // pose final e chamada: levanta o peito, acena e segue andando
  const b = s.b, pose = suave(C.fim + .15, T.diabolico, t) * (1 - suave(T.perfil + .1, T.perfil + .5, t)), D = XF * 0 + .35 * suave(C.fim - .2, C.fim + .5, t); b.x = b.dist = D; b.aspera = 1; b.chato = 1; b.creme = 0;
  b.sobe += .07 * pose + .05 * Math.sin(PI * reta(T.diabolico, T.diabolico + .3, t)) + .012 * Math.abs(Math.sin(b.dist / .34 * PI)) * suave(T.segue, T.segue + .4, t); b.inclina = .10 * pose; b.cabZ = -.03 + .04 * Math.sin(t * 2.3); b.cabY = .30 * suave(C.fim, C.fim + .5, t) + .08 * Math.sin(t * 1.9); b.olhaF = .75; b.pisca = pisca(t, [C.fim + .45, T.diabolico + .12, T.ferro + .35, T.segue + .62, T.proximo + .1]); b.ant = 1.0 + .22 * Math.sin(t * 4);
  /* vira para a câmera e vem andando; o caminho é somado em passinhos para os pés baterem com o chão */
  const vira = (q) => .62 * suave(T.segue + .02, T.perfil + .55, q), n = 48, dt = Math.max(0, t - T.segue) / n; let x = 0, z = 0; for (let i = 0; i < n; i++) { const q = T.segue + (i + .5) * dt, v = 1.25 * suave(T.segue, T.segue + .5, q); x += Math.cos(vira(q)) * v * dt; z += Math.sin(vira(q)) * v * dt; }
  b.x = D + x; b.z = z; b.giro = -vira(t); b.dist = D + Math.hypot(x, z); b.ant += .7 * pulso(t, T.segue, T.perfil + .3, .12);
}
const FUNC = { a: atoAbertura, racha: atoEstudio, voa: atoVoa, escudo: atoEscudo, lagarto: atoLagarto, barriga: atoLagarto, morto: atoLagarto, cutuca: atoLagarto, embora: atoLagarto, longe: atoLonge, alto: atoAlto, aspera: atoAspera, roble: atoRoble, carro: atoCarro, cede: atoCede, peso: atoPeso, passa: atoPeso, fim: atoFim };
const atoEm = (t) => { let n = 'a'; for (const [a, k] of ATOS) if (t >= a) n = k; return n; };

/* ---- aplica o estado ---- */
let eS = null; const baseRoble = new THREE.Matrix4().makeBasis(V(0, 1, 0), V(0, 0, -1), V(-1, 0, 0)), QR = new THREE.Quaternion().setFromRotationMatrix(baseRoble), Q0 = new THREE.Quaternion();
function montar(t) {
  const nome = atoEm(t), s = neutro(t); FUNC[nome](t, s); eS = s; const b = s.b;
  besouro.raiz.scale.set(...s.esc); besouro.raiz.position.set(...s.pos); besouro.raiz.quaternion.copy(Q0); besouro.pose(b); let bx = b.x, by = b.y, bz = b.z;
  if (s.arvore !== null) { const rz = ROBLE.z - ROBLE.R + .012 * s.arvore * ROBLE.R + .02; besouro.raiz.quaternion.copy(QR); besouro.raiz.position.set(ROBLE.x, s.arvore - b.x, rz); bx = ROBLE.x; by = s.arvore; bz = rz - .4; }
  outro.raiz.visible = !!s.outro; if (s.outro) { outro.pose(s.outro.b); outro.raiz.position.set(...s.outro.p); outro.raiz.rotation.set(0, s.outro.g, 0); }
  carro.g.visible = s.carroX !== null; if (s.carroX !== null) carro.pose(s.carroX, s.carroSobe, s.carroZ);
  roda.visible = !!s.roda; if (s.roda) { roda.position.set(s.roda.x, s.roda.y, 0); roda.rotation.z = s.roda.g; }
  gosma.pose(s.gosma[0], s.gosma[1]); passaro.g.visible = !!s.passaro; if (s.passaro) passaro.pose(s.passaro);
  lagarto.g.visible = !!s.lagarto; if (s.lagarto) lagarto.pose(s.lagarto); ovo.g.visible = !!s.ovo; if (s.ovo) ovo.pose(s.ovo.t, s.ovo.x, s.ovo.z);
  bolotas.forEach((o, i) => { const q = s.bolotas[i], m = manchas[i]; o.visible = !!q; m.visible = !!q; if (q) { m.position.set(q.x, .014, q.z); m.material.opacity = .85 * (1 - suave(.24, 2.2, q.y)); m.scale.setScalar(.85 + .35 * q.y); o.position.set(q.x, q.y, q.z); o.rotation.set(.35, .3, q.r); } });
  /* setas */
  const gir = (F[nome].giro(t) + chicote(t)) * GR;
  setas.forEach((o, i) => { o.visible = false; const q = s.setas; if (!q) return; if (q.tipo !== 'lados' && i < 3) { o.visible = true; o.scale.setScalar(Math.max(.01, q.k)); o.position.set(bx - .86 + i * (q.tipo === 'aperta' ? .55 : .32), q.y - .07 * Math.sin(t * 9) + i * q.passo, .30); o.rotation.set(0, gir, 0); }
    else if (q.tipo === 'lados') { o.visible = true; const l = i < 3 ? 1 : -1, n = i % 3; o.scale.setScalar(Math.max(.01, q.k)); o.position.set(bx - .26 - n * .44, 1.35, l * (.20 + q.vao * .9 + .05 * Math.sin(t * 9))); o.rotation.set(-PI / 2, 0, l > 0 ? PI : 0); } });
  /* fundo */
  mundo.g.visible = !s.cheio; cupula.visible = chaoAzul.visible = !!s.cheio; chaoAzul.material.opacity = .30 * (nome === 'racha' ? 1 - suave(T.entao2, T.elas - .08, t) : 1); cupula.position.set(bx, 0, 0); chaoAzul.position.set(bx, 0, 0); estudio.visible = s.az > .002; estudio.material.uniforms.a.value = s.az; estudio.position.x = bx; const az = Math.max(s.az, s.cheio); clarear(1 + .20 * az); scene.environment = az > .35 ? ambT : ambN; mundo.perto.visible = !!s.perto; mundo.roble.visible = !!s.roble; moitas.visible = !!s.moitas;
  assento.visible = s.assento > .01; assento.material.opacity = .85 * s.assento; assento.position.set(bx - .75, .012, bz); assento.scale.set(2.3, 1, 1.75);
  /* câmera */
  const f = F[nome], al = f.alt(t) * GR, D = f.dist(t), alvo = V(bx + f.ax(t) + s.camx, by + f.ay(t) + s.tr, bz + f.az(t));
  const pos = V(alvo.x + Math.sin(gir) * Math.cos(al) * D, alvo.y + Math.sin(al) * D, alvo.z + Math.cos(gir) * Math.cos(al) * D); if (s.arvore === null) pos.y = Math.max(pos.y, .28);
  const frente = alvo.clone().sub(pos).normalize(), cima = al > 1.2 ? V(-Math.sin(gir), 0, -Math.cos(gir)) : V(0, 1, 0), u0 = cima.clone().addScaledVector(frente, -cima.dot(frente)).normalize(); u0.applyAxisAngle(frente, f.rolo(t) * GR);
  baixa.intensity = s.baixa; baixa.target.position.copy(alvo); baixa.position.set(alvo.x + Math.sin(gir + .5) * 10, 3.2, alvo.z + Math.cos(gir + .5) * 10); baixa.target.updateMatrixWorld();
  return { pos, alvo, up: u0, fov: f.fov(t), lente: Math.min(.017 * D / 6, .034) * (1 - .8 * az), dx: f.dx(t), dy: .045 + f.sobe(t), x: bx, y: by, z: bz, az, nome };
}
function luzes(a, b, c, d, e) {
  const s = eS, [lx, ly, lz] = s.sol; sol.intensity = 3.35 * (1 - .72 * s.sombra);
  const an = a * 6.2832, r = .055 * Math.sqrt(b); sol.target.position.set(e.x, e.y, e.z); sol.position.set(e.x + lx + Math.cos(an) * r * 34, e.y + ly, e.z + lz + Math.sin(an) * r * 34);
  const ph = c * 6.2832, q = Math.sqrt(d) * .92, h = Math.sqrt(1 - q * q); abo.target.position.set(e.x, e.y, e.z); if (s.arvore !== null) abo.position.set(e.x + Math.cos(ph) * q * 30, e.y + Math.abs(Math.sin(ph)) * q * 30, e.z - h * 30); else abo.position.set(e.x + Math.cos(ph) * q * 30, e.y + h * 30, e.z + Math.sin(ph) * q * 30);
  const g = s.passaro || s.carroX !== null || s.lagarto || s.roda || s.roble ? (e.nome === 'alto' ? 9 : 11) : 4.6; for (const [l, k] of [[sol, 1.25], [abo, 1]]) { const sc = l.shadow.camera; if (sc.right !== g * k) { sc.left = -g * k; sc.right = g * k; sc.top = g * k; sc.bottom = -g * k; sc.updateProjectionMatrix(); } l.target.updateMatrixWorld(); }
}
const pertoCh = (t) => CHIC.some(([c]) => t > c - .10 && t < c + .16);
const noAzul = (t) => { const s = neutro(t); FUNC[atoEm(t)](t, s); return 1 - .8 * Math.max(s.az, s.cheio); };
const efeitos = (t) => ({ vhs: suave(REB0 - .02, REB0 + .06, t) * (1 - suave(REB1 - .06, REB1 + .06, t)), vin: noAzul(t), obt: t > REB0 - .02 && t < REB1 + .04 ? .22 : Math.abs(t - T.esmaga) < .3 || (t > T.nunca && t < T.voa + .3) ? .45 : 1, am: Math.abs(t - T.esmaga) < .3 || t < T.pousa + .1 || pertoCh(t) || (t > T.cima - .25 && t < T.cima + .4) ? 1.6 : 1, exp: 1.28 });
const letras = await sobrepor(w, { ...T, REB0, REB1, C, DUR });
const proj = (p) => { const q = p.clone().project(palco.camera); return [(q.x * .5 + .5) * 1080, (.5 - q.y * .5) * 1920]; };
const cena = { scene, montar, luzes, efeitos, sobrepor: (c, W, H, t) => letras(c, W, H, t, { pergunta: eS.pergunta && { p: proj(eS.pergunta.p), k: eS.pergunta.k, dx: eS.pergunta.dx }, mira: eS.mira && { p: proj(eS.mira.p), k: eS.mira.k } }) };
window.frame = (t) => palco.quadro(cena, t).toDataURL('image/jpeg', .95);
window.MARCOS = MARCOS; window.READY = true;

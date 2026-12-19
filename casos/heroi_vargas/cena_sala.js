/* A sua sala, montada UMA vez: papel de parede, taco em espinha de peixe, sofá com a sua esposa e a sua filha,
   o avô na poltrona com a manta, você em pé do lado do rádio de capela (0,42 m x 0,57 m, na mesinha de 0,70 m),
   o retrato do Vargas em cima do sofá, a luminária pendurada (luz forte com halo) e a porta à esquerda.
   Todos ficam sempre nos mesmos lugares; só a câmera muda.
   Planos: S3, S10–S13, S21, S24–S26. */
import * as THREE from 'three';
import * as T from './texturas.js';
import { plano, suave, clamp } from './luz.js';
import { ator, POSE } from './atores.js';
import { bracoAte } from './recortes.js';
import { VOCE, ESPOSA, FILHA, AVO, POLICIA } from './elenco.js';
import { retratoVargas, painelRadio, notas, balao, papelParede, tela, textura } from './desenhos.js';

const PAREDE = -2.2, X0 = -2.8, X1 = 2.8, ALTO = 2.8;
const RADIO = [1.25, 0.7, -1.9], PORTA = { x: -2.05, w: 0.85, h: 2.05 };
/* você fica fora do braço do sofá (x 0,70–0,86, z até -1,43): antes as pernas sumiam dentro dele */
const P = { voce: [0.98, -1.38], esposa: [-0.55, -1.7], filha: [0.2, -1.7], avo: [-1.3, -0.95], policia: [-2.05, -2.55] };

function caixa(scene, w, h, d, mat, x, y, z) { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat); m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; scene.add(m); return m; }
/* material com textura de canvas repetida pelo tamanho da peça */
function papel(cv, w, h, passo = 0.75, extra = {}) { const t = textura(cv); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(w / passo, h / passo); return new THREE.MeshStandardMaterial({ map: t, roughness: 0.85, ...extra }); }
/* pernas 3D de quem está sentado (o recorte sentado não tem pernas): coxa para a frente, canela até o chão, sapato */
function pernas(scene, [x, z], { assento = 0.44, cor, pele, escala = 1, sapato = '#1e1612' }) {
  const mc = new THREE.MeshStandardMaterial({ color: cor, roughness: 0.8 }), mp = new THREE.MeshStandardMaterial({ color: pele, roughness: 0.7 }), ms = new THREE.MeshStandardMaterial({ color: sapato, roughness: 0.5 });
  const L = 0.42 * escala, W = 0.13 * escala;
  for (const s of [-1, 1]) { const xx = x + s * 0.075 * escala;
    caixa(scene, W, 0.12 * escala, L, mc, xx, assento + 0.06 * escala, z + L / 2);
    caixa(scene, W * 0.8, assento, W * 0.8, pele ? mp : mc, xx, assento / 2, z + L - 0.02);
    caixa(scene, W * 0.9, 0.06, 0.2 * escala, ms, xx, 0.03, z + L + 0.04); }
}

let B = null;
function montar() {
  if (B) return B;
  const scene = new THREE.Scene(); scene.background = new THREE.Color('#1a1210'); scene.fog = new THREE.FogExp2('#1a1210', 0.02);
  const mats = {
    papel: (w, h) => papel(papelParede('#d6e4c4', '#8fb27e', '#c8402a'), w, h),
    lado: T.material(T.repetir(T.rebocoClaro(13, '#d0b07a'), 2, 1)),
    piso: T.material(T.repetir(T.espinhaDePeixe(17, [1, 0.62, 0.32]), 4, 4), { roughness: 0.6 }),
    madeira: T.material(T.repetir(T.madeira(23, [120, 66, 30]), 1, 1), { roughness: 0.45 }),
    escura: T.material(T.repetir(T.madeira(29, [70, 38, 20]), 1, 2), { roughness: 0.6 }),
    veludo: T.material(T.repetir(T.veludo(19, [150, 30, 34], 10), 2, 1), { roughness: 0.9 }),
    sofa: T.material(T.repetir(T.veludo(21, [46, 92, 120], 8), 2, 1), { roughness: 0.9 }),
    xadrez: T.material(T.repetir(T.xadrez(13), 2, 2), { roughness: 0.9 }),
    latao: new THREE.MeshStandardMaterial({ color: '#b8902a', metalness: 0.8, roughness: 0.3 }),
  };
  /* chão, teto, paredes (a de trás com o vão da porta) */
  const chao = new THREE.Mesh(new THREE.PlaneGeometry(X1 - X0, 6), mats.piso); chao.rotation.x = -Math.PI / 2; chao.position.z = 0.8; chao.receiveShadow = true; scene.add(chao);
  caixa(scene, X1 - X0, 0.1, 6, mats.escura, 0, ALTO + 0.05, 0.8);
  const xa = PORTA.x - PORTA.w / 2, xb = PORTA.x + PORTA.w / 2;
  caixa(scene, xa - X0, ALTO, 0.1, mats.papel(xa - X0, ALTO), (X0 + xa) / 2, ALTO / 2, PAREDE - 0.05);
  caixa(scene, X1 - xb, ALTO, 0.1, mats.papel(X1 - xb, ALTO), (xb + X1) / 2, ALTO / 2, PAREDE - 0.05);
  caixa(scene, PORTA.w, ALTO - PORTA.h, 0.1, mats.papel(PORTA.w, ALTO - PORTA.h), PORTA.x, (ALTO + PORTA.h) / 2, PAREDE - 0.05);
  for (const s of [-1, 1]) caixa(scene, 0.1, ALTO, 6, mats.lado, s * (X1 + 0.05), ALTO / 2, 0.8);
  caixa(scene, X1 - X0, 0.14, 0.03, mats.escura, 0, 0.07, PAREDE + 0.015);
  /* batente e folha da porta (abre para dentro, dobradiça à esquerda) */
  for (const dx of [-1, 1]) caixa(scene, 0.07, PORTA.h + 0.07, 0.06, mats.escura, PORTA.x + dx * (PORTA.w / 2 + 0.035), PORTA.h / 2, PAREDE + 0.01);
  caixa(scene, PORTA.w + 0.14, 0.07, 0.06, mats.escura, PORTA.x, PORTA.h + 0.035, PAREDE + 0.01);
  const porta = new THREE.Group(); porta.position.set(xa, 0, PAREDE + 0.03); scene.add(porta);
  const folha = new THREE.Mesh(new THREE.BoxGeometry(PORTA.w, PORTA.h, 0.045), mats.madeira); folha.position.set(PORTA.w / 2, PORTA.h / 2, 0); folha.castShadow = folha.receiveShadow = true; porta.add(folha);
  for (const y of [0.55, 1.45]) { const q = new THREE.Mesh(new THREE.BoxGeometry(PORTA.w * 0.7, 0.6, 0.06), mats.escura); q.position.set(PORTA.w / 2, y, 0); porta.add(q); }
  const mac = new THREE.Mesh(new THREE.SphereGeometry(0.03, 12, 8), mats.latao); mac.position.set(PORTA.w - 0.1, 1.0, 0.05); porta.add(mac);
  /* corredor atrás da porta (aceso só quando a porta abre) */
  const corr = new THREE.Mesh(new THREE.PlaneGeometry(2.4, ALTO), T.material(T.repetir(T.rebocoClaro(5, '#b8a27a'), 1, 1))); corr.position.set(PORTA.x, ALTO / 2, PAREDE - 0.9); scene.add(corr);
  const luzCorr = new THREE.PointLight('#ffd9a0', 0, 4, 1.5); luzCorr.position.set(PORTA.x, 2.2, PAREDE - 0.4); scene.add(luzCorr);
  /* sofá, mesa de centro com toalha, poltrona do avô com manta */
  caixa(scene, 1.7, 0.42, 0.62, mats.sofa, -0.15, 0.21, -1.76);
  caixa(scene, 1.7, 0.55, 0.18, mats.sofa, -0.15, 0.64, -2.02);
  for (const s of [-1, 1]) caixa(scene, 0.16, 0.62, 0.7, mats.sofa, -0.15 + s * 0.93, 0.31, -1.78);
  caixa(scene, 0.95, 0.04, 0.5, mats.madeira, -0.15, 0.45, -0.98);
  caixa(scene, 0.97, 0.36, 0.52, mats.xadrez, -0.15, 0.25, -0.98);
  const xic = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.032, 0.07, 16), new THREE.MeshStandardMaterial({ color: '#f4f0e6', roughness: 0.3 })); xic.position.set(-0.35, 0.505, -0.95); xic.castShadow = true; scene.add(xic);
  caixa(scene, 0.72, 0.42, 0.62, mats.veludo, P.avo[0], 0.21, P.avo[1] - 0.05);
  caixa(scene, 0.72, 0.72, 0.16, mats.veludo, P.avo[0], 0.78, P.avo[1] - 0.32);
  for (const s of [-1, 1]) caixa(scene, 0.12, 0.6, 0.66, mats.veludo, P.avo[0] + s * 0.36, 0.3, P.avo[1] - 0.04);
  caixa(scene, 0.5, 0.46, 0.05, mats.xadrez, P.avo[0], 0.23, P.avo[1] + 0.32);
  caixa(scene, 0.5, 0.05, 0.36, mats.xadrez, P.avo[0], 0.47, P.avo[1] + 0.15);
  pernas(scene, P.esposa, { assento: 0.43, cor: '#2f6a9a', pele: '#e8b48e', sapato: '#5a1a14' });
  pernas(scene, P.filha, { assento: 0.43, cor: '#e0a82a', pele: '#c98e66', escala: 0.78 });
  /* retrato do Vargas em cima do sofá */
  const ret = new THREE.Mesh(new THREE.PlaneGeometry(0.6, 0.8), new THREE.MeshStandardMaterial({ map: textura(retratoVargas()), roughness: 0.45, emissive: new THREE.Color('#ffffff'), emissiveIntensity: 0.08 }));
  ret.material.emissiveMap = ret.material.map; ret.position.set(-0.15, 1.72, PAREDE + 0.012); scene.add(ret);
  /* mesinha e rádio de capela */
  const rg = new THREE.Group(); rg.position.set(...RADIO); scene.add(rg);
  caixa(scene, 0.82, 0.04, 0.42, mats.madeira, RADIO[0] + 0.12, RADIO[1] - 0.02, RADIO[2]);
  for (const [dx, dz] of [[-0.36, -0.17], [0.36, -0.17], [-0.36, 0.17], [0.36, 0.17]]) caixa(scene, 0.04, RADIO[1] - 0.04, 0.04, mats.escura, RADIO[0] + 0.12 + dx, (RADIO[1] - 0.04) / 2, RADIO[2] + dz);
  const caixaR = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.36, 0.26), mats.madeira); caixaR.position.y = 0.18; caixaR.castShadow = caixaR.receiveShadow = true; rg.add(caixaR);
  const arco = new THREE.Mesh(new THREE.CylinderGeometry(0.21, 0.21, 0.26, 32, 1, false, -Math.PI / 2, Math.PI), mats.madeira); arco.rotation.x = Math.PI / 2; arco.rotation.y = Math.PI / 2; arco.position.y = 0.36; arco.castShadow = true; rg.add(arco);
  /* tela do alto-falante: pano dourado com ripas de madeira; brilha de leve quando fala */
  const cvG = tela(256, 256), cg = cvG.getContext('2d'); cg.fillStyle = '#d8b060'; cg.fillRect(0, 0, 256, 256); for (let i = 0; i < 256; i += 4) { cg.fillStyle = 'rgba(90,50,10,0.25)'; cg.fillRect(i, 0, 1, 256); cg.fillRect(0, i, 256, 1); }
  cg.fillStyle = '#6a3414'; for (const x of [60, 128, 196]) cg.fillRect(x - 9, 0, 18, 256);
  const grade = new THREE.Mesh(new THREE.CircleGeometry(0.15, 32, 0, Math.PI), new THREE.MeshStandardMaterial({ map: textura(cvG), emissive: new THREE.Color('#ffb040'), emissiveIntensity: 0, roughness: 0.9 }));
  grade.position.set(0, 0.34, 0.132); rg.add(grade);
  const grade2 = new THREE.Mesh(new THREE.PlaneGeometry(0.3, 0.1), grade.material); grade2.position.set(0, 0.29, 0.132); rg.add(grade2);
  /* painel: escala iluminada, ponteiro e o letreiro */
  const cvP = tela(512, 256), cp = cvP.getContext('2d'), texP = textura(cvP);
  const painel = new THREE.Mesh(new THREE.PlaneGeometry(0.32, 0.16), new THREE.MeshStandardMaterial({ map: texP, emissiveMap: texP, emissive: new THREE.Color('#ffffff'), emissiveIntensity: 1.2, roughness: 0.3 }));
  painel.position.set(0, 0.14, 0.133); rg.add(painel);
  for (const s of [-1, 1]) { const k = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.03, 0.03, 20), mats.escura); k.rotation.x = Math.PI / 2; k.position.set(s * 0.175, 0.04, 0.14); k.castShadow = true; rg.add(k); }
  const botao = rg.children[rg.children.length - 2];
  const luzRadio = new THREE.PointLight('#ffb050', 0, 2.6, 1.5); luzRadio.position.set(0, 0.3, 0.7); rg.add(luzRadio);
  /* celular de hoje (15,5 cm) num suporte ao lado do rádio, para dar a escala de hoje */
  const cvC = tela(160, 320), cc = cvC.getContext('2d'); cc.fillStyle = '#0b2a1a'; cc.fillRect(0, 0, 160, 320); cc.fillStyle = '#1fae5a'; cc.fillRect(10, 40, 140, 140);
  cc.fillStyle = '#ffd23a'; cc.font = '900 26px Poppins'; cc.textAlign = 'center'; cc.fillText('A VOZ', 80, 100); cc.fillText('DO BRASIL', 80, 132); cc.fillStyle = '#fff'; for (let i = 0; i < 16; i++) cc.fillRect(14 + i * 8.4, 250 - 20 * Math.abs(Math.sin(i * 1.7)), 5, 40 * Math.abs(Math.sin(i * 1.7)) + 4);
  const cel = new THREE.Group(); cel.position.set(RADIO[0] + 0.38, RADIO[1], RADIO[2] + 0.05); cel.rotation.set(-0.25, -0.35, 0); scene.add(cel);
  const corpoC = new THREE.Mesh(new THREE.BoxGeometry(0.075, 0.155, 0.008), new THREE.MeshStandardMaterial({ color: '#16181c', metalness: 0.6, roughness: 0.3 })); corpoC.position.y = 0.085; corpoC.castShadow = true; cel.add(corpoC);
  const telaC = new THREE.Mesh(new THREE.PlaneGeometry(0.068, 0.146), new THREE.MeshBasicMaterial({ map: textura(cvC), color: new THREE.Color(1.6, 1.6, 1.6) })); telaC.position.set(0, 0.085, 0.0045); cel.add(telaC);
  /* luminária pendurada: cúpula de vidro com lâmpada forte (halo pelo bloom) */
  const lamp = new THREE.Group(); lamp.position.set(-0.15, 2.25, -1.0); scene.add(lamp);
  const cup = new THREE.Mesh(new THREE.SphereGeometry(0.2, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2), new THREE.MeshStandardMaterial({ color: '#f6e2b0', emissive: new THREE.Color('#ffc070'), emissiveIntensity: 1.6, side: THREE.DoubleSide, roughness: 0.4 })); cup.scale.y = 0.7; lamp.add(cup);
  const bulbo = new THREE.Mesh(new THREE.SphereGeometry(0.06, 16, 10), new THREE.MeshBasicMaterial({ color: new THREE.Color(5, 4, 2.6) })); bulbo.position.y = 0.02; lamp.add(bulbo);
  const fio = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.006, 0.5, 4), mats.latao); fio.position.y = 0.38; lamp.add(fio);
  const luz = new THREE.PointLight('#ffcf8a', 9, 10, 1.3); luz.castShadow = true; luz.shadow.mapSize.set(1024, 1024); luz.shadow.bias = -0.002; luz.position.y = -0.08; lamp.add(luz);
  const hemi = new THREE.HemisphereLight('#c8b090', '#4a3020', 0.95); scene.add(hemi);
  const verm = new THREE.SpotLight('#ff2a1a', 0, 5, 0.4, 0.6, 1.2); verm.position.set(RADIO[0], 2.3, 0.2); verm.target = rg; scene.add(verm);
  /* notas de samba e o balão do discurso que saem do rádio */
  const sNotas = [0, 1, 2].map(() => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: textura(notas()), transparent: true, depthWrite: false, color: new THREE.Color(0.8, 0.8, 0.8) })); s.scale.set(0.16, 0.16, 1); scene.add(s); return s; });
  const sBalao = new THREE.Sprite(new THREE.SpriteMaterial({ map: textura(balao()), transparent: true, depthWrite: false, color: new THREE.Color(0.78, 0.78, 0.78) })); scene.add(sBalao);
  /* elenco */
  const atores = {
    voce: ator(scene, VOCE, P.voce, { altura: 1.72, res: 1.3 }),
    esposa: ator(scene, { ...ESPOSA, sentado: true }, P.esposa, { altura: 1.64, res: 1.2, y: 0.43 - 1.64 * 0.36 }),
    filha: ator(scene, { ...FILHA, sentado: true }, P.filha, { altura: 1.3, res: 1.2, y: 0.43 - 1.3 * 0.36 }),
    avo: ator(scene, { ...AVO, sentado: true }, P.avo, { altura: 1.66, res: 1.2, y: 0.42 - 1.66 * 0.36 }),
    policia: ator(scene, POLICIA[0], P.policia, { altura: 1.76, res: 1.2 }),
  };
  B = { scene, mats, porta, luzCorr, ret, rg, grade, painel, cp, texP, botao, luzRadio, cel, telaC, cup, bulbo, luz, hemi, verm, sNotas, sBalao, atores, chave: '',
    visual: { bloom: { forca: 0.75, raio: 0.55, limiar: 0.88 }, vinheta: 0.45 },
    atualizar(cam) { for (const a of Object.values(atores)) a.atualizar(cam); } };
  return B;
}

/* painel do rádio (só redesenha quando muda) */
function radio(b, { p = 0.3, letreiro = 'HORA DO BRASIL', aceso = 1, verm = 0 } = {}) {
  const k = [p.toFixed(3), letreiro, aceso.toFixed(2), verm.toFixed(2)].join('|');
  if (k !== b.chave) { b.chave = k; painelRadio(b.cp, { p, letreiro, aceso, verm }); b.texP.needsUpdate = true; }
  b.painel.material.emissiveIntensity = 0.12 + 0.55 * aceso; b.luzRadio.intensity = 0.5 * aceso;
}
/* estado da sala a cada quadro: tudo que não é do plano volta ao normal */
function estado(b, t, { falando = 1 } = {}) {
  b.scene.userData.exposicao = 1.3;
  b.luz.intensity = 9; b.cup.material.emissiveIntensity = 1.6; b.bulbo.material.color.setRGB(5, 4, 2.6); b.hemi.intensity = 0.95; b.verm.intensity = 0;
  b.ret.material.emissive.set('#ffffff'); b.ret.material.emissiveIntensity = 0.08;
  b.porta.rotation.y = 0; b.luzCorr.intensity = 0; b.cel.visible = false;
  b.grade.material.emissive.set('#ffb040'); b.grade.material.emissiveIntensity = falando * (0.1 + 0.15 * Math.abs(Math.sin(t * 9)) * Math.abs(Math.sin(t * 3.3)));
  b.sNotas.forEach(s => s.visible = false); b.sBalao.visible = false;
  const A = b.atores; A.policia.g.visible = false; A.voce.g.visible = true; A.voce.g.position.set(...[P.voce[0], 0, P.voce[1]]);
  A.voce.pose(POSE.solto({ olhar: 0.6 })); A.esposa.pose(POSE.colo({ olhar: 0.6 })); A.filha.pose(POSE.colo({ olhar: 0.7 })); A.avo.pose(POSE.colo({ olhar: 0.8 }));
  radio(b, {});
}
/* balão do discurso saindo do rádio (u 0..1 = cresce) */
function balaoSobe(b, u, t) { const s = suave(clamp(u)); b.sBalao.visible = u > 0; b.sBalao.position.set(RADIO[0] - 0.05, RADIO[1] + 0.66 + 0.03 * Math.sin(t * 3), RADIO[2] + 0.2); b.sBalao.scale.set(0.56 * s, 0.42 * s, 1); }
/* mão no botão do rádio (o botão da esquerda fica a 0,25 m do seu ombro) */
const giraBotao = (f) => ({ braco: [...bracoAte(-1, 150, 600), ...bracoAte(1, 400, 556 + 5 * Math.sin(f * 14))], olhar: 0.9 });

const pk = (nome, ini, fim, cam, animar, op) => plano(nome, ini, fim, montar, cam, animar, op);
const GERAL = { pos: [0.1, 1.45, 3.0], alvo: [0.1, 1.12, -1.8], mm: 24 };
export const salaPlanos = [
  /* S3 "E toda noite, o seu rádio é dele": a família na sala; o rádio acende sozinho e o retrato do Vargas brilha */
  pk('S3', 4.3, 6.5, { ...GERAL, molde: 3, zoom: 7 }, (b, t, tl) => { estado(b, t, { falando: 0 });
    const u = clamp((tl - 0.35) / 0.6); radio(b, { aceso: u, letreiro: u > 0.5 ? 'HORA DO BRASIL' : '' }); b.grade.material.emissiveIntensity = u * (0.3 + 0.25 * Math.abs(Math.sin(t * 9)));
    b.ret.material.emissiveIntensity = 0.08 + 0.25 * suave(clamp((tl - 0.9) / 0.8));
    for (const k of ['esposa', 'filha', 'avo']) b.atores[k].pose(POSE.colo({ olhar: 0.9 })); }),
  /* S10 "Você liga o rádio pra ouvir samba": você gira o botão; saem notas de samba */
  pk('S10', 22.2, 24.0, { pos: [1.3, 1.15, 0.6], alvo: [1.15, 0.92, -1.75], mm: 28, molde: 10, pivo: [505, 900] }, (b, t, tl) => { estado(b, t);
    b.atores.voce.pose(giraBotao(tl)); b.botao.rotation.z = -tl * 2.2; radio(b, { p: 0.25 + 0.08 * clamp(tl / 0.8), letreiro: 'SAMBA' });
    b.sNotas.forEach((s, i) => { const u = ((tl * 0.9 + i * 0.33) % 1); s.visible = tl > 0.5; s.position.set(RADIO[0] - 0.12 + i * 0.12 + 0.05 * Math.sin(t * 4 + i), RADIO[1] + 0.6 + u * 0.55, RADIO[2] + 0.2); s.material.opacity = 1 - u * u; s.material.rotation = 0.3 * Math.sin(t * 5 + i); });
    b.atores.esposa.pose(POSE.colo({ olhar: 0.9, humor: 'alegre' })); b.atores.filha.pose(POSE.colo({ olhar: 0.9, humor: 'alegre' })); }),
  /* S11 "Entra o discurso do governo": as notas viram o balão do Vargas falando */
  pk('S11', 24.0, 25.75, { pos: [1.35, 1.08, -0.4], alvo: [1.25, 0.9, -1.9], mm: 28, molde: 11, pivo: [505, 800] }, (b, t, tl) => { estado(b, t);
    const u = clamp((tl - 0.25) / 0.5); radio(b, { p: 0.33, letreiro: u > 0.3 ? 'HORA DO BRASIL' : 'SAMBA' });
    b.sNotas.forEach((s, i) => { s.visible = u < 1; s.position.set(RADIO[0] - 0.12 + i * 0.12, RADIO[1] + 0.75, RADIO[2] + 0.2); s.scale.set(0.16 * (1 - u), 0.16 * (1 - u), 1); s.material.opacity = 1; s.material.rotation = 0; });
    balaoSobe(b, u, t); }),
  /* S12 "Você troca de estação. Mesmo discurso.": o ponteiro corre, o balão some e volta igual */
  pk('S12', 25.75, 28.35, { pos: [1.4, 1.08, -0.35], alvo: [1.2, 0.9, -1.9], mm: 28, molde: 12, pivo: [505, 800] }, (b, t, tl) => { estado(b, t);
    const u = suave(clamp((tl - 0.1) / 1.0)); b.atores.voce.pose(giraBotao(tl)); b.botao.rotation.z = -2 - u * 4;
    radio(b, { p: 0.33 + 0.45 * u, letreiro: u > 0.05 && u < 0.95 ? '' : 'HORA DO BRASIL' });
    balaoSobe(b, u < 0.05 ? 1 : u > 0.95 ? clamp((tl - 1.1) / 0.35) : 0, t); }),
  /* S13 "O povo apelidou o programa de 'fala sozinho'": todos cochilam, você sai pela porta; o rádio segue falando */
  pk('S13', 28.35, 31.45, { pos: [-0.35, 1.5, 2.8], alvo: [-0.2, 1.12, -1.8], mm: 24, molde: 13, zoom: -6 }, (b, t, tl) => { estado(b, t);
    for (const k of ['esposa', 'filha', 'avo']) b.atores[k].pose(POSE.dormir()); balaoSobe(b, 1, t);
    const u = clamp((tl - 0.2) / 2.0), x = P.voce[0] + (PORTA.x - P.voce[0]) * u, z = P.voce[1] + 0.2 * Math.sin(u * Math.PI) - (u > 0.9 ? (u - 0.9) * 8 : 0);
    b.atores.voce.g.position.set(x, 0, Math.min(z, P.voce[1] + 0.2)); b.atores.voce.pose(POSE.andar(tl * 1.6)); b.atores.voce.g.visible = u < 1;
    b.porta.rotation.y = 1.3 * clamp((u - 0.75) / 0.15) * (1 - clamp((tl - 2.5) / 0.35)); }),
  /* S21 "Quem critica o governo pode ser preso pela polícia política": o avô reclama do rádio; a porta abre e entra a polícia */
  pk('S21', 52.65, 56.0, { pos: [0.9, 1.5, 2.6], alvo: [-1.2, 1.15, -1.8], mm: 22, molde: 21, zoom: 4 }, (b, t, tl) => { estado(b, t);
    const ab = clamp((tl - 1.25) / 0.5);
    b.atores.avo.pose(ab > 0 ? POSE.susto(-1) : { braco: [...bracoAte(-1, 200, 600), ...bracoAte(1, 470, 330 + 10 * Math.sin(tl * 9))], boca: 0.3 + 0.3 * Math.abs(Math.sin(tl * 11)), humor: 'brava', olhar: 1 });
    b.porta.rotation.y = 1.4 * suave(ab); b.luzCorr.intensity = 4 * ab; b.atores.policia.g.visible = ab > 0.2;
    { const w = suave(clamp((tl - 1.6) / 0.9)); b.atores.policia.g.position.set(P.policia[0] + 0.25 * w, 0, P.policia[1] + 1.0 * w); } b.atores.policia.pose(POSE.apontar(tl));
    if (ab > 0) { b.atores.esposa.pose(POSE.susto(-1)); b.atores.filha.pose(POSE.susto(-1)); b.atores.voce.pose(POSE.susto(-1)); } }),
  /* S24 "Mas o programa ficou": a sala, o rádio ainda aceso e falando */
  pk('S24', 61.85, 64.8, { pos: [0.6, 1.35, 2.5], alvo: [0.75, 1.05, -1.8], mm: 26, molde: 24, zoom: 8 }, (b, t) => { estado(b, t); balaoSobe(b, 1, t); }),
  /* S25 "Hoje se chama A Voz do Brasil, e as rádios ainda são obrigadas a tocar": o letreiro muda e aparece o celular de hoje do lado */
  pk('S25', 64.8, 67.9, { pos: [1.45, 1.05, -0.65], alvo: [1.38, 0.9, -1.9], mm: 30, molde: 25, pivo: [505, 800] }, (b, t, tl) => { estado(b, t);
    b.atores.voce.g.visible = false; const u = clamp((tl - 0.45) / 0.3); radio(b, { p: 0.33, letreiro: u < 0.5 ? 'HORA DO BRASIL' : 'A VOZ DO BRASIL' });
    b.painel.material.emissiveIntensity *= 1 + 0.6 * Math.sin(u * Math.PI); b.cel.visible = tl > 1.2; b.cel.scale.setScalar(suave(clamp((tl - 1.2) / 0.3))); }),
  /* S26 "Você sobreviveria?": o rádio fica vermelho; o resto da sala apaga */
  pk('S26', 67.9, 70.63, { pos: [1.28, 1.05, -0.8], alvo: [1.27, 0.92, -1.9], mm: 32, molde: 37, pivo: [505, 800] }, (b, t, tl) => { estado(b, t);
    b.atores.voce.g.visible = false; const v = suave(tl / 0.9); radio(b, { p: 0.33, letreiro: 'A VOZ DO BRASIL', verm: v });
    b.luz.intensity = 9 * (1 - 0.8 * v); b.cup.material.emissiveIntensity = 1.6 * (1 - 0.7 * v); b.hemi.intensity = 0.95 * (1 - 0.6 * v);
    b.verm.intensity = 14 * v; b.grade.material.emissive.set(v > 0.5 ? '#ff3020' : '#ffb040'); }),
];

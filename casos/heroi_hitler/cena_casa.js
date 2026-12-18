/* Casa da família (sala com cozinha): P4 folheto do carro, P9-P10 desenho do carro na parede, P13-P16 domingo do ensopado
   e a piada, P18 janela escurecida, P30-P31 a gaveta com o cartão.
   O cômodo é montado UMA vez; as pessoas ficam sempre no quadro. Muda só a hora (momento) e a câmera.
   Momentos: '38' (folheto), 'giz' (desenho na parede), 'sopa' (domingo), 'blecaute' (1939), '44' (filhos fora, pai na milícia). */
import * as THREE from 'three';
import * as T from './texturas.js';
import { recorte, bracoAte, desenharPessoa } from './recortes.js';
import { plano, bocaNarracao, suave } from './luz.js';
import * as E from './elenco.js';
import { caixaEm, emissor, piscar, lerp, pendente, cartazCarro, cartaoSelos, perfilCarro, tela, texDe } from './objetos.js';

const TETO = 3.0;
let K = null;
function montarCasa() {
  if (K) return K;
  const scene = new THREE.Scene(); scene.background = new THREE.Color('#050403');
  const caixa = caixaEm(scene);
  /* piso de tacos, papel de parede florido com rodapé de madeira, teto de reboco */
  const piso = new THREE.Mesh(new THREE.PlaneGeometry(7, 7), T.material(T.repetir(T.espinhaDePeixe(43, [0.9, 0.55, 0.32]), 3, 3), { roughness: 0.55 }));
  piso.rotation.x = -Math.PI / 2; piso.position.set(0, 0, 0.3); piso.receiveShadow = true; scene.add(piso);
  const papel = T.material(T.repetir(T.papelParede(101), 2.5, 1.3), { roughness: 0.85 });
  const papelLado = T.material(T.repetir(T.papelParede(102), 2.5, 1.3), { roughness: 0.85 });
  const rodape = T.material(T.madeira(29, [70, 42, 24]));
  caixa(6.2, TETO, 0.1, papel, 0, TETO / 2, -2.5); caixa(6.2, 0.16, 0.12, rodape, 0, 0.08, -2.44);
  for (const s of [-1, 1]) { caixa(0.1, TETO, 6.4, papelLado, s * 3.0, TETO / 2, 0.3); caixa(0.12, 0.16, 6.4, rodape, s * 2.94, 0.08, 0.3); }
  caixa(6.2, TETO, 0.1, papelLado, 0, TETO / 2, 3.4);
  caixa(6.2, 0.1, 6.4, T.material(T.repetir(T.rebocoClaro(47, '#a89a80'), 2, 2)), 0, TETO, 0.3);
  /* janela no fundo à esquerda: rua de noite com lampião (antes do blecaute) e papel preto que sobe no P18 */
  const jan = new THREE.Group(); jan.position.set(-1.7, 0, -2.44); scene.add(jan);
  const rua = tela(512, 512), rc = rua.getContext('2d'); { const g = rc.createLinearGradient(0, 0, 0, 512); g.addColorStop(0, '#1a2a4a'); g.addColorStop(1, '#3a4a6a'); rc.fillStyle = g; rc.fillRect(0, 0, 512, 512);
    rc.fillStyle = '#141820'; rc.fillRect(0, 260, 512, 252); for (let i = 0; i < 12; i++) { rc.fillStyle = i % 3 ? '#f0b765' : '#1b2230'; rc.fillRect(30 + (i % 6) * 80, 300 + Math.floor(i / 6) * 90, 40, 50); }
    const l = rc.createRadialGradient(140, 200, 4, 140, 200, 90); l.addColorStop(0, 'rgba(255,230,170,1)'); l.addColorStop(1, 'rgba(255,230,170,0)'); rc.fillStyle = l; rc.fillRect(40, 100, 200, 200); }
  const vidro = new THREE.Mesh(new THREE.PlaneGeometry(1.3, 1.45), new THREE.MeshBasicMaterial({ map: texDe(rua), color: new THREE.Color(1.3, 1.3, 1.3) })); vidro.position.set(0, 1.7, 0.01); jan.add(vidro);
  const branco = new THREE.MeshStandardMaterial({ color: '#e2dacb', roughness: 0.6 });
  for (const x of [-0.66, 0, 0.66]) caixa(0.07, 1.55, 0.08, branco, x, 1.7, 0.05, jan);
  for (const y of [0.94, 1.7, 2.45]) caixa(1.4, 0.07, 0.08, branco, 0, y, 0.05, jan);
  caixa(1.6, 0.05, 0.22, branco, 0, 0.92, 0.1, jan);
  const cortinaMat = T.material(T.repetir(T.veludo(63, [150, 40, 34], 10), 1, 1), { roughness: 0.9 });
  for (const s of [-1, 1]) caixa(0.32, 1.8, 0.05, cortinaMat, s * 0.88, 1.75, 0.12, jan);
  const preto = new THREE.Mesh(new THREE.PlaneGeometry(1.34, 1.5), new THREE.MeshStandardMaterial({ color: '#0c0c0e', roughness: 0.9 })); preto.position.set(0, 1.7, 0.1); jan.add(preto);
  const fita = new THREE.MeshStandardMaterial({ color: '#d8c89a', roughness: 0.8 }); const fitas = [];
  for (const [x, y] of [[-0.62, 2.4], [0.62, 2.4], [-0.62, 1.0], [0.62, 1.0]]) { const f = new THREE.Mesh(new THREE.PlaneGeometry(0.16, 0.05), fita); f.position.set(x, y, 0.105); f.rotation.z = 0.6; jan.add(f); fitas.push(f); }
  /* desenho de giz do carro na parede do fundo, à direita (revela aos poucos no P9) */
  const gizCv = tela(1024, 512), gizC = gizCv.getContext('2d'), gizT = texDe(gizCv);
  const giz = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 0.75), new THREE.MeshStandardMaterial({ map: gizT, transparent: true, roughness: 0.9, depthWrite: false })); giz.position.set(1.15, 1.18, -2.44); scene.add(giz);
  const desenharGiz = (u) => { gizC.clearRect(0, 0, 1024, 512); gizC.save(); gizC.beginPath(); gizC.rect(0, 0, 1024 * u, 512); gizC.clip(); perfilCarro(gizC, 512, 400, 820, null, 'rgba(250,250,245,0.95)'); gizC.restore(); gizT.needsUpdate = true; };
  /* cômoda com gaveta na parede direita */
  const mad = T.material(T.madeira(31, [96, 56, 30]));
  caixa(0.5, 0.9, 1.1, mad, 2.7, 0.45, -1.3);
  const gaveta = new THREE.Group(); gaveta.position.set(2.42, 0.72, -1.3); scene.add(gaveta);
  const gcx = caixaEm(gaveta); gcx(0.04, 0.2, 0.95, mad, 0, 0, 0); gcx(0.46, 0.02, 0.92, mad, 0.23, -0.09, 0); for (const z of [-0.46, 0.46]) gcx(0.46, 0.18, 0.02, mad, 0.23, 0, z);
  const puxador = new THREE.Mesh(new THREE.SphereGeometry(0.03, 10, 8), new THREE.MeshStandardMaterial({ color: '#c9a23a', metalness: 0.8, roughness: 0.3 })); puxador.position.set(-0.04, 0, 0); gaveta.add(puxador);
  const cartaoGaveta = new THREE.Mesh(new THREE.PlaneGeometry(0.32, 0.205), new THREE.MeshStandardMaterial({ map: cartaoSelos(40, { velho: true }), roughness: 0.8 })); cartaoGaveta.rotation.x = -Math.PI / 2; cartaoGaveta.rotation.z = Math.PI / 2 + 0.12; cartaoGaveta.position.set(0.22, -0.075, 0.05); gaveta.add(cartaoGaveta);
  const rp = new THREE.Mesh(new THREE.PlaneGeometry(0.4, 0.3), new THREE.MeshStandardMaterial({ map: cartazCarro(5), roughness: 0.6 })); /* (sem uso fixo) */
  /* porta de madeira na parede direita (a família olha para ela na piada) */
  caixa(0.08, 2.1, 0.95, T.material(T.madeira(33, [80, 48, 26])), 2.94, 1.05, 1.3);
  caixa(0.04, 0.05, 0.05, new THREE.MeshStandardMaterial({ color: '#c9a23a', metalness: 0.8, roughness: 0.3 }), 2.88, 1.0, 0.95);
  /* mesa com toalha xadrez, 5 lugares; panela no meio */
  const toalha = T.material(T.repetir(T.xadrez(13), 2.6, 1.6), { roughness: 0.85 });
  caixa(1.7, 0.04, 0.95, toalha, 0, 0.76, -0.6); caixa(1.72, 0.16, 0.97, toalha, 0, 0.67, -0.6);
  for (const [x, z] of [[-0.78, -1.0], [0.78, -1.0], [-0.78, -0.2], [0.78, -0.2]]) caixa(0.06, 0.6, 0.06, mad, x, 0.3, z);
  const pratoMat = new THREE.MeshStandardMaterial({ color: '#e6e0d2', roughness: 0.35 });
  const sopaMat = new THREE.MeshStandardMaterial({ color: '#8a5a2a', roughness: 0.3 });
  const pratos = [], sopas = [];
  for (const [x, z] of [[-0.55, -0.88], [0.0, -0.88], [0.55, -0.88], [-0.72, -0.5], [0.72, -0.5]]) {
    const p = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.1, 0.03, 28), pratoMat); p.position.set(x, 0.795, z); p.castShadow = p.receiveShadow = true; scene.add(p); pratos.push(p);
    const s = new THREE.Mesh(new THREE.CircleGeometry(0.095, 24), sopaMat); s.rotation.x = -Math.PI / 2; s.position.set(x, 0.812, z); scene.add(s); sopas.push(s); }
  const panela = new THREE.Group(); panela.position.set(0, 0.78, -0.48); scene.add(panela);
  const pm = new THREE.MeshStandardMaterial({ color: '#7b7f86', roughness: 0.3, metalness: 0.8 });
  const pc = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.15, 0.2, 28, 1, true), pm); pc.position.y = 0.1; pc.castShadow = true; panela.add(pc);
  const pf = new THREE.Mesh(new THREE.CircleGeometry(0.16, 24), sopaMat); pf.rotation.x = -Math.PI / 2; pf.position.y = 0.17; panela.add(pf);
  for (const s of [-1, 1]) { const al = new THREE.Mesh(new THREE.TorusGeometry(0.04, 0.012, 6, 12, Math.PI), pm); al.position.set(s * 0.18, 0.16, 0); al.rotation.y = s * Math.PI / 2; panela.add(al); }
  /* vapor do ensopado */
  const vapor = []; for (let i = 0; i < 6; i++) { const v = new THREE.Mesh(new THREE.SphereGeometry(0.05, 10, 8), new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.12, depthWrite: false })); scene.add(v); vapor.push(v); }
  /* cadeiras de frente para o desenho (P10) */
  const cadeiras = []; for (const x of [0.85, 1.45]) { const g = new THREE.Group(); g.position.set(x, 0, -1.75); scene.add(g); const cc = caixaEm(g); cc(0.42, 0.04, 0.42, mad, 0, 0.45, 0); for (const [a, b] of [[-0.18, -0.18], [0.18, -0.18], [-0.18, 0.18], [0.18, 0.18]]) cc(0.04, 0.45, 0.04, mad, a, 0.225, b); cc(0.42, 0.45, 0.04, mad, 0, 0.7, 0.19); cadeiras.push(g); }
  /* banquinhos dos filhos nas pontas da mesa (o corte do recorte assenta no assento) */
  for (const s of [-1, 1]) { const g = new THREE.Group(); g.position.set(s * 1.04, 0, -0.62); scene.add(g); const cc = caixaEm(g); cc(0.4, 0.05, 0.4, mad, 0, 0.45, 0); for (const [a, b] of [[-0.16, -0.16], [0.16, -0.16], [-0.16, 0.16], [0.16, 0.16]]) cc(0.04, 0.45, 0.04, mad, a, 0.225, b); }
  /* folheto do carro (P4), nas mãos de você */
  const folheto = new THREE.Mesh(new THREE.PlaneGeometry(0.34, 0.48), new THREE.MeshStandardMaterial({ map: cartazCarro(3), roughness: 0.7, emissive: '#ffffff', emissiveIntensity: 0.12 }));
  folheto.material.emissiveMap = folheto.material.map; scene.add(folheto);
  /* luz: pendente forte sobre a mesa, arandela perto da porta, janela fria */
  const luz = pendente(scene, 0, 2.3, -0.6, TETO, { k: 8 });
  const arandela = new THREE.Mesh(new THREE.SphereGeometry(0.06, 12, 8), emissor('#ffe2b0', 8)); arandela.position.set(2.9, 2.0, 0.3); scene.add(arandela);
  const ar = new THREE.PointLight('#ffcf98', 3, 5, 1.6); ar.position.set(2.75, 2.0, 0.3); scene.add(ar);
  const enche = new THREE.PointLight('#ffcf98', 3.2, 8, 1.6); enche.position.set(0.3, 2.0, 1.6); scene.add(enche);
  const fria = new THREE.PointLight('#7d97d8', 1.6, 4, 2); fria.position.set(-1.7, 1.7, -2.0); scene.add(fria);
  const hemi = new THREE.HemisphereLight('#5a5040', '#1c140c', 0.8); scene.add(hemi);
  /* gente: atrás da mesa (de frente) seu pai, você e sua esposa; filha na ponta esquerda, filho na direita */
  const sent = (o, h = 1.7) => recorte({ ...o, sentado: true }, { altura: h, corte: 0.66, res: 1.8, largura: 900 });
  const avo = { o: { ...E.AVO, sentado: true } }, voce = { o: { ...E.VOCE, sentado: true } }, esposa = { o: { ...E.ESPOSA, sentado: true } };
  for (const p of [avo, voce, esposa]) { p.r = recorte(p.o, { altura: 1.7, corte: 0.66, res: 1.8, largura: 900 }); scene.add(p.r.mesh); }
  const filha = { o: { ...E.FILHA, sentado: true } }; filha.r = recorte(filha.o, { altura: 1.3, corte: 0.66, res: 1.6, largura: 900 }); scene.add(filha.r.mesh);
  /* o filho tem dois desenhos: sentado à mesa e de pé/de costas na parede (o mesmo menino, a mesma roupa) */
  const filho = { o: { ...E.FILHO, sentado: true } }; filho.r = recorte(filho.o, { altura: 1.3, corte: 0.66, res: 1.6, largura: 900 }); scene.add(filho.r.mesh);
  const filhoPe = { o: { ...E.FILHO, costas: true }, tampa: 0 };
  filhoPe.r = recorte({ desenho: (c, a) => desenharFilhoCostas(c, filhoPe, a) }, { altura: 1.3, res: 1.6, largura: 700 }); scene.add(filhoPe.r.mesh);
  /* você de pé (janela, gaveta, cadeira do carro): o mesmo você, de costas ou de frente */
  const vocePe = { o: { ...E.VOCE } }; vocePe.r = recorte(vocePe.o, { altura: 1.72, res: 1.6, largura: 700 }); scene.add(vocePe.r.mesh);
  const voceCostas = { o: { ...E.VOCE, costas: true } }; voceCostas.r = recorte(voceCostas.o, { altura: 1.72, res: 1.6, largura: 700 }); scene.add(voceCostas.r.mesh);
  K = { scene, jan, preto, fitas, giz, desenharGiz, gaveta, panela, vapor, pratos, sopas, cadeiras, folheto, luz, hemi, fria, vidro,
    avo, voce, esposa, filha, filho, filhoPe, vocePe, voceCostas, _giz: -1,
    visual: { exposicao: 0.95, bloom: { forca: 0.6, raio: 0.5, limiar: 1.05 }, vinheta: 0.5 } };
  return K;
}
/* filho de costas: no P9 com o giz, no P10 sentado segurando a tampa da panela como volante (as bordas aparecem dos lados) */
function desenharFilhoCostas(c, F, a) {
  if (F.volante !== undefined) {
    c.save(); c.translate(250, 400); c.rotate(F.volante); c.fillStyle = '#9aa0a8'; c.beginPath(); c.ellipse(0, 0, 210, 52, 0, 0, 7); c.fill(); c.lineWidth = 5; c.strokeStyle = '#2a1b14'; c.stroke();
    c.fillStyle = 'rgba(255,255,255,0.4)'; c.beginPath(); c.ellipse(-90, -14, 50, 8, 0, 0, 7); c.fill(); c.restore();
  }
  desenharPessoa(c, { ...F.o, sentado: F.volante !== undefined }, a);
}

/* posições por momento: todos sempre no quadro */
function arrumar(K, m) {
  const P = (r, x, y, z, ry = 0) => { r.mesh.position.set(x, y, z); r.mesh.rotation.set(0, ry, 0); r.mesh.visible = true; };
  P(K.voce.r, 0.0, 0.5, -1.18); P(K.esposa.r, 0.58, 0.5, -1.16); P(K.avo.r, -0.58, 0.5, -1.16);
  P(K.filha.r, -1.02, 0.47, -0.62, 0.55); P(K.filho.r, 1.02, 0.47, -0.62, -0.55);
  K.filhoPe.r.mesh.visible = false; K.vocePe.r.mesh.visible = false; K.voceCostas.r.mesh.visible = false;
  K.folheto.visible = m === '38'; K.panela.visible = m === 'sopa'; K.vapor.forEach(v => v.visible = m === 'sopa');
  K.sopas.forEach((s, i) => s.visible = m === 'sopa');
  K.cadeiras.forEach(c => c.visible = m === 'giz');
  K.preto.visible = m === 'blecaute' || m === '44'; K.fitas.forEach(f => f.visible = K.preto.visible);
  K.vidro.visible = true; K.giz.visible = m !== '38';
  if (m !== '38' && m !== 'giz' && K._giz !== 1) { K.desenharGiz(1); K._giz = 1; }
  if (m === 'giz') { /* o filho sai da mesa e vai para a parede; a cadeira dele na mesa fica vazia */
    K.filho.r.mesh.visible = false; K.filhoPe.r.mesh.visible = true; }
  if (m === 'blecaute') { K.voce.r.mesh.visible = false; K.voceCostas.r.mesh.visible = true; P(K.voceCostas.r, -1.7, 0, -1.95); }
  if (m === '44') { /* 1944: os filhos foram para o campo e seu pai está na milícia; só você e sua esposa */
    K.filho.r.mesh.visible = false; K.filha.r.mesh.visible = false; K.avo.r.mesh.visible = false; K.voce.r.mesh.visible = false;
    K.vocePe.r.mesh.visible = true; P(K.vocePe.r, 2.05, 0, -1.0, -0.75); }
  K.luz.sp.intensity = m === '44' ? 6 : 8; K.fria.intensity = K.preto.visible ? 0 : 1.6;
}
/* comer de colher (mesmo ciclo do Stálin rodada 4): pontos na figura 500x1000, mesa ~ 495, boca (250, 245) */
function comer(t, fase = 0) {
  const P = 2.4, u = (((t + fase) % P) + P) % P / P;
  const sobe = suave((u - 0.28) / 0.2) * (1 - suave((u - 0.64) / 0.2));
  const [a1, a2] = bracoAte(1, lerp(300, 296, sobe), lerp(468, 318, sobe));
  const cheia = u > 0.26 && u < 0.6, naBoca = u > 0.5 && u < 0.64, mastiga = u > 0.66 || u < 0.2;
  const boca = naBoca ? 0.55 : mastiga ? 0.08 + 0.18 * Math.abs(Math.sin((t + fase) * 9)) : 0;
  return { braco: [...bracoAte(-1, 196, 478), a1, a2], maoD: cheia ? 'colherCheia' : 'colher', frente: true, boca };
}
const MAOS_MESA = [...bracoAte(-1, 196, 478), ...bracoAte(1, 304, 478)];
function rede(K, p, a, t, f = 0) { const q = Math.floor(t * 15); if (p._q === q && !a.forcar) return; p._q = q; p.r.redesenhar({ piscar: piscar(t, f), ...a }); }

/* cada plano: arruma o momento e anima quem está no quadro */
function animar(K, m, t, tl, extra) {
  arrumar(K, m);
  if (m === 'sopa') { K.vapor.forEach((v, i) => { const u = ((t * 0.35 + i / 6) % 1); v.position.set(Math.sin(i * 2.1) * 0.06, 1.0 + u * 0.6, -0.48 + Math.cos(i * 1.7) * 0.05); v.scale.setScalar(1 + u * 2); v.material.opacity = 0.14 * (1 - u); }); }
  extra && extra(K, t, tl);
}
const ESTADOS = {
  /* P4: você mostra o folheto; o filho aponta, a filha sorri, seu pai e sua esposa olham */
  folheto(K, t, tl) {
    K.folheto.position.set(0.0, 0.93, -0.85); K.folheto.rotation.set(-0.7, 0, 0);
    rede(K, K.voce, { braco: [...bracoAte(-1, 168, 430), ...bracoAte(1, 332, 430)], frente: true, olhar: 0 }, t);
    rede(K, K.esposa, { braco: MAOS_MESA, olhar: -0.8, boca: 0 }, t, 0.7); K.esposa.o.humor = 'alegre';
    rede(K, K.avo, { braco: MAOS_MESA, olhar: 0.8 }, t, 1.3);
    rede(K, K.filho, { braco: [...bracoAte(-1, 196, 478), ...bracoAte(1, 420, 300)], frente: true, olhar: -0.6, boca: 0.3 + 0.2 * Math.abs(Math.sin(t * 6)) }, t, 0.2); K.filho.o.humor = 'alegre';
    rede(K, K.filha, { braco: MAOS_MESA, olhar: 0.7 }, t, 2.1); K.filha.o.humor = 'alegre';
  },
  /* P9: o filho de costas desenha com giz; a linha aparece conforme a mão anda */
  giz(K, t, tl, D) {
    const u = Math.min(1, Math.max(0, tl / (D * 0.92)));
    K.filhoPe.volante = undefined; K.filhoPe.r.mesh.position.set(0.62, 0, -2.1); K.filhoPe.r.mesh.rotation.set(0, 0, 0);
    if (K._giz !== Math.round(u * 60)) { K._giz = Math.round(u * 60); K.desenharGiz(u); }
    /* a mão acompanha a ponta do desenho (de costas, braço direito erguido para a parede) */
    const hx = lerp(360, 560, u), hy = 190 + Math.sin(u * Math.PI * 3) * 50;
    const q = Math.floor(t * 15); if (K.filhoPe._q !== q) { K.filhoPe._q = q; K.filhoPe.r.redesenhar({ braco: [0.12, 0.05, ...bracoAte(1, hx, hy)], mao: 'colher' }); }
    rede(K, K.voce, { braco: MAOS_MESA, olhar: 0.9 }, t); rede(K, K.esposa, { braco: MAOS_MESA, olhar: 0.9 }, t, 0.7); rede(K, K.avo, { braco: MAOS_MESA, olhar: 0.9 }, t, 1.3); rede(K, K.filha, { braco: MAOS_MESA, olhar: 0.9 }, t, 2.1);
  },
  /* P10: o filho e você sentados na frente do desenho; o filho gira a tampa como volante; a família ri na mesa */
  carro(K, t, tl) {
    if (K._giz !== 60) { K._giz = 60; K.desenharGiz(1); }
    K.filhoPe.volante = Math.sin(tl * 5) * 0.35; K.filhoPe.r.mesh.position.set(0.85, 0.05 + 0.015 * Math.abs(Math.sin(tl * 10)), -1.62);
    const q = Math.floor(t * 15); if (K.filhoPe._q !== q) { K.filhoPe._q = q; K.filhoPe.r.redesenhar({ braco: [0.5 + K.filhoPe.volante * 0.4, 0.9, 0.5 - K.filhoPe.volante * 0.4, 0.9] }); }
    K.voce.r.mesh.visible = false; K.voceCostas.r.mesh.visible = true; K.voceCostas.r.mesh.position.set(1.45, -0.15, -1.62); K.voceCostas.r.mesh.rotation.set(0, 0, 0);
    if (K.voceCostas._q !== q) { K.voceCostas._q = q; K.voceCostas.r.redesenhar({ braco: [0.12, 0.05, 0.3 + 0.05 * Math.sin(tl * 3), 0.6] }); }
    for (const [p, f] of [[K.esposa, 0.7], [K.avo, 1.3], [K.filha, 2.1]]) { p.o.humor = 'alegre'; rede(K, p, { braco: MAOS_MESA, olhar: 0.9, boca: 0.4 + 0.3 * Math.abs(Math.sin(t * 9 + f)), piscar: 0.7 }, t, f); }
  },
  /* P13: domingo do ensopado: sua esposa serve com a concha; todos com o mesmo prato */
  serve(K, t, tl) {
    const u = (tl % 1.6) / 1.6, vai = Math.sin(u * Math.PI);
    rede(K, K.esposa, { braco: [...bracoAte(-1, lerp(150, 210, vai), lerp(470, 400, vai)), ...bracoAte(1, 304, 478)], maoE: 'colherCheia', frente: true, olhar: -0.5 }, t, 0.7);
    rede(K, K.voce, comer(t, 0.4), t); rede(K, K.avo, comer(t, 1.5), t); rede(K, K.filho, comer(t, 0.9), t); rede(K, K.filha, comer(t, 2.0), t);
  },
  /* P14: comer de perto (você e seu pai) */
  come(K, t) { rede(K, K.voce, comer(t, 0.4), t); rede(K, K.avo, comer(t, 1.5), t); rede(K, K.esposa, comer(t, 1.0), t); rede(K, K.filho, comer(t, 0.9), t); rede(K, K.filha, comer(t, 2.0), t); },
  /* P15: sua esposa cochicha uma piada no seu ouvido; você segura o riso */
  piada(K, t) {
    K.esposa.o.humor = 'alegre'; K.voce.o.humor = 'alegre';
    K.esposa.r.mesh.position.x = 0.5; K.esposa.r.mesh.rotation.z = 0.06;
    rede(K, K.esposa, { braco: [...bracoAte(-1, 166, 262), ...bracoAte(1, 304, 478)], frente: true, olhar: -1, boca: bocaNarracao(t, 28.5, 29.75) * 0.5 }, t, 0.7);
    rede(K, K.voce, { braco: MAOS_MESA, olhar: 0.8, piscar: 0.5, boca: 0 }, t);
    rede(K, K.avo, comer(t, 1.5), t); rede(K, K.filho, comer(t, 0.9), t); rede(K, K.filha, comer(t, 2.0), t);
  },
  /* P16: você põe o dedo na boca dela ("psiu") e os dois olham para a porta */
  psiu(K, t, tl) {
    K.esposa.o.humor = 'preocupada'; K.voce.o.humor = 'preocupada'; K.avo.o.humor = 'preocupada';
    const u = suave(tl / 0.35);
    rede(K, K.voce, { braco: [...bracoAte(-1, 196, 478), ...bracoAte(1, lerp(304, 380, u), lerp(478, 262, u))], frente: true, olhar: u > 0.5 ? 1 : 0.8 }, t);
    rede(K, K.esposa, { braco: MAOS_MESA, olhar: u > 0.5 ? 1 : -1, boca: 0 }, t, 0.7);
    rede(K, K.avo, { braco: MAOS_MESA, olhar: 1 }, t, 1.3); rede(K, K.filho, { braco: MAOS_MESA, olhar: -1 }, t, 0.9); rede(K, K.filha, { braco: MAOS_MESA, olhar: 1 }, t, 2.0);
  },
  /* P18: você cola o papel preto na janela; o papel sobe e cobre a rua */
  blecaute(K, t, tl, D) {
    const u = suave(tl / (D * 0.7));
    K.preto.scale.y = Math.max(0.01, u); K.preto.position.y = 0.95 + 1.5 * u / 2 + 0.0; K.fitas.forEach((f, i) => f.visible = u > 0.98);
    const q = Math.floor(t * 15); if (K.voceCostas._q !== q) { K.voceCostas._q = q; K.voceCostas.r.redesenhar({ braco: [...bracoAte(-1, 150, lerp(420, 200, u)), ...bracoAte(1, 350, lerp(420, 200, u))] }); }
    for (const [p, f] of [[K.esposa, 0.7], [K.avo, 1.3], [K.filho, 0.9], [K.filha, 2.0]]) { p.o.humor = 'preocupada'; rede(K, p, { braco: MAOS_MESA, olhar: -0.9 }, t, f); }
  },
  /* P30: 1944, você abre a gaveta */
  gaveta(K, t, tl, D) {
    const u = suave((tl - 0.2) / 0.8); K.gaveta.position.x = 2.42 - 0.34 * u;
    K.vocePe.o.humor = 'preocupada';
    const q = Math.floor(t * 15); if (K.vocePe._q !== q) { K.vocePe._q = q; K.vocePe.r.redesenhar({ braco: [0.12, 0.05, ...bracoAte(1, lerp(440, 470, u), 560)], olhar: 0.6, piscar: piscar(t) }); }
    K.esposa.o.humor = 'preocupada'; rede(K, K.esposa, { braco: MAOS_MESA, olhar: 0.9 }, t, 0.7);
  },
  /* P31: o cartão cheio de selos dentro da gaveta */
  cartao(K, t) { K.gaveta.position.x = 2.08; rede(K, K.esposa, { braco: MAOS_MESA, olhar: 0.9 }, t, 0.7); },
};
const casa = () => montarCasa();
const P = (n, m, est, cam, op) => plano(n, casa, cam, (K, t, tl) => animar(K, m, t, tl, (K, t, tl) => ESTADOS[est](K, t, tl, (op && op.D) || 2)), op);
export const planos = [
  P(4, '38', 'folheto', { pos: [0.25, 1.5, 1.25], alvo: [0.0, 1.05, -1.1], mm: 28 }),
  P(9, 'giz', 'giz', { pos: [2.3, 1.3, -0.5], alvo: [0.9, 1.1, -2.44], mm: 26 }, { D: 2.55 }),
  P(10, 'giz', 'carro', { pos: [1.15, 1.35, 0.4], alvo: [1.15, 1.05, -2.4], mm: 30 }),
  P(13, 'sopa', 'serve', { pos: [0.9, 2.05, 1.6], alvo: [0.0, 0.9, -0.9], mm: 26 }),
  P(14, 'sopa', 'come', { pos: [-0.35, 1.35, -0.1], alvo: [-0.3, 1.1, -1.16], mm: 30 }),
  P(15, 'sopa', 'piada', { pos: [0.3, 1.35, -0.1], alvo: [0.3, 1.12, -1.16], mm: 30 }),
  P(16, 'sopa', 'psiu', { pos: [0.3, 1.35, 0.25], alvo: [0.4, 1.12, -1.16], mm: 28 }),
  P(18, 'blecaute', 'blecaute', { pos: [-0.9, 1.6, -0.95], alvo: [-1.7, 1.4, -2.4], mm: 24 }, { D: 2.05 }),
  P(30, '44', 'gaveta', { pos: [0.5, 1.45, 0.9], alvo: [2.2, 0.9, -1.2], mm: 30 }, { D: 1.35 }),
  P(31, '44', 'cartao', { pos: [1.95, 1.45, -1.25], alvo: [2.12, 0.65, -1.27], mm: 35, up: [1, 0, 0] }),
];

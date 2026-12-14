/* Galeria dos cenários, objetos e gráficos de tela dos takes 6 a 20: cada peça isolada (fundo neutro, sombra no chão),
   cada gráfico de tela e cada ambiente montado, sempre AO LADO do recorte da referência (esquerda = referência,
   direita = nosso) [I-05, I-06]. Personagens só entram para dar escala (são do papel Elementos/personagens).
   node nucleo/quadro.mjs pagina=casos/mina-diamante/galeria_t06_t20.html w=1 h=1 t=0 saida=casos/mina-diamante/saida/galeria_t06_t20 */
import { THREE, aplicarEstilo } from '../../nucleo/core.js';
import * as A from './pecas.js';
import { TOON, FONTE, PALETA as C } from './estilo.js';
aplicarEstilo(TOON);
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const PW = 400, PH = 400, AW = 396, AH = 704, LH = 46, COLS_P = 3, COLS_A = 3;

(async () => {
  const f = new FontFace(FONTE.nome, `url(${FONTE.url})`, { weight: String(FONTE.peso) }); await f.load(); document.fonts.add(f);
  const N = await import('./pecas_t06_t20.js'); const S = await import('./pecas_cenarios.js'); /* depois da fonte: placas e telas desenham texto */
  const ref = (n) => new Promise(r => { const im = new Image(); im.onload = () => r(im); im.onerror = () => { console.error('recorte ausente', n); r(null); }; im.src = `./referencia/recortes/${n}.png`; });
  /* personagens só para escala; sem substituto: se não carregar, o erro aparece no console */
  let P = {}; try { P = await import('./pecas_personagens.js'); } catch (e) { console.error('personagens indisponíveis', e.message); }
  const pessoa = (scene, tipo, pos, ry) => { try { const w = P[tipo](); w.position.copy(pos); w.rotation.y = ry; scene.add(w); return w; } catch (e) { console.error(`personagem ${tipo} indisponível`, e.message); return null; } };

  const dia = (s = 0.06) => A.diamond(s);
  /* peças isoladas: [rótulo, recorte, construtor, opções de câmera] */
  const pecas = [
    ['porta da mina e placa MINA', 't06_porta_mina', () => { const g = new THREE.Group(); g.add(N.paredeLisa(3.2, 4.2)); const pm = N.portaMina(); g.add(pm); const pl = N.placaMina(); pl.position.y = 3.6; g.add(pl); return g; }, { bg: '#c9ced2', dir: V(0.05, 0.05, 1), k: 1.9, alvo: V(0, 2.2, 0) }],
    ['luminária de teto (vista de baixo)', 't07_luminaria', () => { const g = new THREE.Group(); const t = S.teto(3, 2); t.position.y = 2; g.add(t); const l = N.luminariaTeto(); l.position.y = 2; g.add(l); return g; }, { bg: '#d3d5cc', dir: V(0.3, -0.45, 1), k: 0.95, alvo: V(0, 1.95, 0), semChao: true }],
    ['placa DIAMANTES ALÉM DESTE PONTO', 't07_placa_diamantes', () => N.placaDiamantes(), { bg: '#d3d5cc', dir: V(0.15, 0, 1), k: 2.6, semChao: true }],
    ['balcão do guarda e monitor', 't07_balcao_monitor', () => { const g = new THREE.Group(); const b = N.balcaoGuarda(); g.add(b); const m = N.monitorRaioX(); m.position.copy(b.userData.pontoMonitor); m.userData.tela({ pessoas: [] }); g.add(m); pessoa(g, 'guarda', b.userData.guarda, 0); return g; }, { bg: '#d3d5cc', dir: V(0.35, 0.3, 1), k: 1.7 }],
    ['pórtico de raio-X e poeira (1,5 s)', 't07_portico', () => { const g = new THREE.Group(); g.add(N.porticoRaioX()); for (const x of [-1.0, 1.1]) { const p = N.poeira({ tempo: 0.15, semente: x > 0 ? 3 : 8, raio: 0.45 }); p.position.set(x, 0, 0.5); g.add(p); } return g; }, { bg: '#d3d5cc', dir: V(-0.55, 0.12, 1), k: 2.0 }],
    ['tela do monitor (take 7, 2,9 s)', 't07_monitor_tela', () => { const m = N.monitorRaioX(); m.userData.tela({ pessoas: [{ x: 0.5, fase: 0.3, capacete: true }] }); return m; }, { bg: '#d3d5cc', dir: V(0, 0, 1), k: 2.1, alvo: V(0, 0.64, 0), semChao: true }],
    ['portas de vidro fechadas (take 9)', 't09_portas', () => { const g = new THREE.Group(); g.add(N.portasVidro(2.1, 1.12, { fechada: 1 })); pessoa(g, 'ladrao', V(0, 0, -0.6), 0); return g; }, { bg: '#d3d5cc', dir: V(0.15, 0.08, 1), k: 1.35, alvo: V(0, 1.1, 0) }],
    ['estilingue puxado com o diamante', 't12_estilingue', () => { const g = new THREE.Group(); const e = N.estilingue(); e.userData.puxar(V(0.0, 0.2, -0.32)); const d = dia(0.05); e.userData.bolsa.add(d); g.add(e); e.position.y = 0.3; e.rotation.y = 0.5; return g; }, { bg: A.C.sky, dir: V(0.8, 0.2, 1), k: 2.2, semChao: true }],
    ['carrinho de mão azul', 't12_carrinho', () => N.carrinhoDeMao(), { bg: '#f2b778', dir: V(-0.9, 0.35, 1), k: 2.0 }],
    ['guarita alta de madeira', 't12_guarita', () => N.guaritaAlta(), { bg: A.C.sky, dir: V(0.4, 0.05, 1), k: 2.0 }],
    /* vista de costas, como no recorte (disco com os dois pespontos); o diamante continua no bolso, do outro lado */
    ['luva de beisebol (costas, diamante no bolso)', 't12_luva', () => { const l = N.luvaBeisebol(); const d = dia(0.045); d.position.copy(l.userData.bolso); l.add(d); l.rotation.set(0.15, Math.PI + 0.25, -0.15); l.position.y = 0.3; return l; }, { bg: '#f2b778', dir: V(0.15, 0.1, 1), k: 3.2, semChao: true }],
    ['cerca de tela e placa ENTRADA PROIBIDA', 't14_cerca_placa', () => { const g = new THREE.Group(); const c = N.cercaTela(9); c.position.x = -4.5; g.add(c); const p = N.placaProibida(); p.position.set(-2.2, 1.5, 0.07); g.add(p); return g; }, { bg: A.C.sky, dir: V(0.75, 0.12, 1), k: 0.85, alvo: V(-0.5, 1.5, 0) }],
    ['veículo de rastelar e faixa rastelada', 't13_rastelo', () => { const g = new THREE.Group(); const fx = N.faixaRastelada(5, [[0, -9], [0, -1.6]]); g.add(fx); g.add(N.veiculoRastelo()); return g; }, { bg: '#f2b778', dir: V(0.1, 0.9, -1), k: 1.1, alvo: V(0, 0.8, -1.5) }],
    /* plano geral baixo do início do take 13: chão de 400 m (cobre todo o campo), câmera a 0,6 m; morro oliva grande à
       esquerda (60 m), amigo pequeno à direita do centro e picape cortada na borda direita (a 24 m) */
    ['morro oliva e picape vermelha', 't13_deserto', () => { const g = new THREE.Group(); g.add(N.chaoAreia(400, 400)); const h = A.hill2(60, 9, C.t06_morroOliva); h.position.set(-30.7, 0, -60); g.add(h); const p = N.picapeVermelha(); p.position.set(6.6, 0, -24); p.rotation.y = -Math.PI / 2; g.add(p); pessoa(g, 'amigo', V(3.5, 0, -24), -0.35); return g; }, { bg: A.C.sky, semChao: true, cam: { pos: V(0, 0.6, 0), alvo: V(0, -0.43, -24), fov: 30 } }],
    ['caminhão de mina (grade fechada)', 't16_caminhao', () => { const g = new THREE.Group(); g.add(N.caminhaoMina()); pessoa(g, 'ladrao', V(3.0, 0, 5.4), 0); return g; }, { bg: A.C.sky, dir: V(0.6, 0.05, 1), k: 1.8, alvo: V(0.5, 3.0, 0) }],
    ['grade aberta e motor', 't17_motor', () => { const c = N.caminhaoMina({ grade: 1 }); c.userData.ventilador.rotation.z = 0.25; const d = dia(0.05); d.position.copy(c.userData.pontoDiamante); d.position.y += 0.05; c.add(d); return c; }, { bg: A.C.sky, dir: V(-0.3, 0.05, 1), k: 0.3, alvo: V(0, 2.85, 3.4), semChao: true }],
    ['tambor verde', 't16_tambor', () => N.tamborVerde(), { bg: '#cdbfa9', dir: V(0.3, 0.3, 1), k: 2.4 }],
    ['fumaça do escapamento (0,9 s)', 't18_fumaca', () => { const g = new THREE.Group(); const t = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 1, 12), new THREE.MeshBasicMaterial({ color: '#1d1d22' })); t.position.y = 0.5; g.add(t); const f = N.fumacaEscape({ tempo: 0.9 }); f.position.y = 1; g.add(f); return g; }, { bg: A.C.sky, dir: V(0, 0.1, 1), k: 2.0, semChao: true }],
    ['pórtico SAÍDA DE VEÍCULOS e cancela', 't19_saida', () => { const g = new THREE.Group(); g.add(N.porticoSaidaVeiculos()); const c = N.cancela(4); c.position.set(-3.5, 0, -1); g.add(c); return g; }, { bg: A.C.sky, dir: V(0.25, -0.05, 1), k: 1.6, alvo: V(0, 3.4, 0) }],
    ['placa NENHUM VEÍCULO JAMAIS SAI', 't19_placa_nenhum', () => N.placaNenhumVeiculo(), { bg: A.C.sky, dir: V(0.1, 0.0, 1), k: 2.0 }],
    ['placa CAMINHÃO APOSENTADO', 't19_aposentado', () => N.placaAposentado(), { bg: '#f2b778', dir: V(-0.2, 0.05, 1), k: 2.8 }],
    ['caminhão aposentado (novo)', 't20_caminhao', () => N.caminhaoAposentado({ idade: 0 }), { bg: '#f2b778', dir: V(-0.6, 0.75, -1), k: 2.2 }],
    ['caminhões envelhecidos (idade 0,4 e 1) e mato', 't20_enferrujados', () => { const g = new THREE.Group(); const a = N.caminhaoAposentado({ idade: 0.4, semente: 3 }); a.position.x = -1.6; const b = N.caminhaoAposentado({ idade: 1, mato: 1, semente: 5 }); b.position.set(1.6, 0, -0.8); g.add(a, b); return g; }, { bg: '#f2b778', dir: V(-0.5, 0.9, -1), k: 1.8 }],
  ];
  /* gráficos de tela (2D): [rótulo, recorte, desenho(ctx, w, h)] */
  const telas = [
    ['tela do raio-X, 3,0 s (zoom, alarme, detectado)', 't08_tela', (x, w, h) => N.desenharTelaRaioX(x, w, h, { pessoas: [{ x: 0.5, fase: 0.62, capacete: true, diamante: true }], zoom: { s: 1.45, cx: 0.5, cy: 0.62 }, alarme: 1, detectado: 1 })],
    ['tela do raio-X, 0,6 s', 't08_esqueletos', (x, w, h) => N.desenharTelaRaioX(x, w, h, { pessoas: [{ x: 0.5, fase: 0.15, capacete: true }] })],
    ['contador de anos e rótulo (take 20)', 't20_contador', (x, w, h) => { x.fillStyle = C.t06_areia; x.fillRect(0, 0, w, h); N.desenharContadorAnos(x, w, h, 8, { y: 0.4 }); N.desenharRotulo(x, w, h, N.ROTULOS_T06_T20.t20.texto, 1, { x: 0.5, y: 0.6 }); }],
    ['rótulos novos (mesma caixa de REVISTA)', 't13_rastelo', (x, w, h) => { x.fillStyle = '#d3d5cc'; x.fillRect(0, 0, w, h); const R = N.ROTULOS_T06_T20; [R.t07, R.t13_cerca, R.t13_faixa, R.t20].forEach((r, i) => N.desenharRotulo(x, w, h, r.texto, 1, { x: 0.5, y: 0.2 + i * 0.2, altura: 0.035 })); }],
  ];
  /* ambientes: [rótulo, recorte, montagem, marca da câmera, pessoas, desenho 2D por cima] */
  const ambientes = [
    ['t06 porta da mina (0,6 s)', 't06_ambiente', (sc) => N.ambienteSaidaPosto(sc), 'camT06', (sc, m) => { pessoa(sc, 'ladrao', m.ladraoT06.pos, Math.PI); pessoa(sc, 'guarda', m.guardaT06.pos, 0); }],
    ['t07 balcão, antes do pórtico (0,3 s)', 't07_ambiente', (sc) => N.ambienteSaidaPosto(sc, { portico: false }), 'camT07', (sc, m) => { pessoa(sc, 'guarda', m.guarda.pos, 0); }],
    ['t09 portas fechadas e alarme (0,2 s)', 't09_portas', (sc) => N.ambienteSaidaPosto(sc, { portas: 1 }), 'camT09', (sc, m) => { pessoa(sc, 'ladrao', m.ladraoT09.pos, Math.PI); }, (x, w, h) => N.desenharAlarme(x, w, h, 1)],
    ['t10 pórtico ao fundo (0,3 s)', 't10_ambiente', (sc) => N.ambienteSaidaPosto(sc, { arranjo: 't10' }), 'camT10', (sc, m) => { pessoa(sc, 'guarda', m.guarda.pos, 0); pessoa(sc, 'trabalhadorBranco', V(0.5, 0, 4.78), Math.PI);
      const L = m.ladraoSentadoT10.pos; const b = S.banco(1.5); b.position.set(L.x, 0, L.z + 0.12); sc.add(b);
      try { const l = P.ladraoFigurino(); l.position.copy(L); l.rotation.y = Math.PI; sc.add(l); P.sentar(l, 0.48, { frente: 0.5 }); } catch (e) { console.error('ladrão sentado indisponível', e.message); } }],
    ['t12 deserto, lado de dentro (0 s)', 't12_ambiente', (sc) => N.ambienteCercas(sc, { segunda: false }), 'camT12', (sc, m) => { pessoa(sc, 'ladrao', m.ladraoAtira.pos, Math.PI + 0.5); }],
    ['t14 cerca e faixa (0 s)', 't14_ambiente', (sc) => N.ambienteCercas(sc), 'camT14', (sc, m) => { pessoa(sc, 'ladrao', m.ladraoAtira.pos, Math.PI); }],
    /* diamante deitado onde o take 14 o deixa: mesma conta de fimDoVooT14 (Atuação, takes/t14_t20_atuacao.js): pouso
       quedaT14 + 2,4 m na direção do arremesso (do ladrão para o pouso) */
    ['t15 faixa de manhã (0,2 s)', 't15_ambiente', (sc) => N.ambienteCercas(sc, { manha: true }), 'camT15', (sc, m) => { 
      const Q = m.quedaT14.pos, Lp = m.ladraoAtira.pos, dir = V(Q.x - Lp.x, 0, Q.z - Lp.z).normalize(); const d = A.diamond(0.06); d.position.set(Q.x, 0, Q.z).addScaledVector(dir, 2.4); d.quaternion.setFromUnitVectors(V(0, 1, 0), dir); d.position.y = 0.012 + 0.06; /* deitado: o raio maior (1,0 × tamanho) encosta na faixa */ sc.add(d);
      /* guarda andando para -x pela faixa rumo ao diamante (mesma linha do take 15 da Atuação), ~1 m antes da parada */
      pessoa(sc, 'guarda', d.position.clone().setY(0).add(V(1.5, 0, -0.1)), -Math.PI / 2); }],
    ['t16 pátio do caminhão (0 s)', 't16_ambiente', (sc) => N.ambientePatioCaminhao(sc), 'camT16', (sc, m) => { pessoa(sc, 'ladrao', m.ladraoSentado.pos.clone().add(V(0.7, 0, 0.3)), 0); }],
    ['t17 frente do caminhão (grade aberta)', 't17_ambiente', (sc) => { const a = N.ambientePatioCaminhao(sc); a.pecas.caminhao.userData.grade(1); return a; }, 'camT17', (sc, m) => { pessoa(sc, 'ladrao', m.ladraoNoCaixote.pos, Math.PI); }],
    ['t18 tchau ao caminhão (1,2 s)', 't18_ambiente', (sc) => { const a = N.ambientePatioCaminhao(sc, { caixote: false }); const f = N.fumacaEscape({ tempo: 0.9 }); f.position.copy(a.marcas.escapamento.pos); sc.add(f); return a; }, 'camT18', (sc, m, amb) => { pessoa(sc, 'ladrao', m.ladraoT18.pos, Math.PI); amb.pecas.tambor.position.copy(m.tamborT18.pos); }],
    ['t19 saída de veículos (2,6 s)', 't19_ambiente', (sc) => { const a = N.ambienteSaidaVeiculos(sc); const f = N.fumacaEscape({ tempo: 0.9 }); f.position.copy(a.marcas.escapamento.pos); sc.add(f); return a; }, 'camT19', (sc, m) => { pessoa(sc, 'guarda', m.guardaAte.pos, 0); }],
    ['t20 pátio dos aposentados (fim)', 't20_ambiente', (sc) => N.ambientePatioAposentados(sc, { idade: 0.85 }), 'camT20Fim', () => {}, (x, w, h) => { N.desenharContadorAnos(x, w, h, 30); N.desenharRotulo(x, w, h, N.ROTULOS_T06_T20.t20.texto, 1, { x: 0.5, y: 0.365 }); }],
  ];

  const tiles = [];
  const luzGaleria = (scene) => { scene.add(new THREE.HemisphereLight('#ffffff', '#b9a48e', 1.5)); const sun = new THREE.DirectionalLight('#fff4e2', 2.0); sun.position.set(5, 9, 6); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -10, right: 10, top: 10, bottom: -10 }); scene.add(sun); };
  const isol = [...pecas.map(p => ({ tipo: '3d', p })), ...telas.map(p => ({ tipo: '2d', p }))];
  for (let i = 0; i < isol.length; i++) {
    const col = i % COLS_P, row = Math.floor(i / COLS_P); const x0 = col * PW * 2, y0 = row * (PH + LH); const it = isol[i];
    if (it.tipo === '2d') { const [nome, rn, desenho] = it.p; tiles.push({ nome, img: await ref(rn), x: x0, y: y0, w: PW, h: PH, desenho2d: desenho }); continue; }
    const [nome, rn, mk, op] = it.p; const t = { nome, img: await ref(rn), x: x0, y: y0, w: PW, h: PH };
    try { const scene = new THREE.Scene(); scene.background = new THREE.Color(op.bg || '#e9eef2'); const obj = mk(); scene.add(obj); luzGaleria(scene);
      if (!op.semChao) { const g = new THREE.Mesh(new THREE.PlaneGeometry(80, 80), new THREE.ShadowMaterial({ opacity: 0.18 })); g.rotation.x = -Math.PI / 2; g.receiveShadow = true; scene.add(g); }
      const bb = new THREE.Box3().setFromObject(obj); const c = op.alvo || bb.getCenter(new THREE.Vector3()), s = bb.getSize(new THREE.Vector3());
      const cam = new THREE.PerspectiveCamera(30, PW / PH, 0.05, 500); const R = Math.max(s.x, s.y, s.z, s.length() * 0.62, 0.5);
      if (op.cam) { cam.fov = op.cam.fov; cam.updateProjectionMatrix(); cam.position.copy(op.cam.pos); cam.lookAt(op.cam.alvo); } /* enquadramento medido no recorte */
      else { cam.position.copy(c).add(op.dir.clone().normalize().multiplyScalar(R * op.k)); cam.lookAt(c); }
      t.scene = scene; t.cam = cam;
    } catch (e) { console.error('peça', nome, e.stack); t.erro = e.message; }
    tiles.push(t);
  }
  const y = Math.ceil(isol.length / COLS_P) * (PH + LH);
  for (let i = 0; i < ambientes.length; i++) {
    const [nome, rn, monta, cm, gente, por2d] = ambientes[i]; const col = i % COLS_A, row = Math.floor(i / COLS_A);
    const t = { nome, img: await ref(rn), x: col * AW * 2, y: y + row * (AH + LH), w: AW, h: AH, por2d };
    try { const scene = new THREE.Scene(); const amb = monta(scene); gente(scene, amb.marcas, amb);
      const k = amb.marcas[cm]; const cam = new THREE.PerspectiveCamera(k.fov, AW / AH, 0.05, 600); cam.position.copy(k.pos); cam.lookAt(k.alvo); t.scene = scene; t.cam = cam;
    } catch (e) { console.error('ambiente', nome, e.stack); t.erro = e.message; }
    tiles.push(t);
  }
  const W = Math.max(COLS_P * PW * 2, COLS_A * AW * 2), H = y + Math.ceil(ambientes.length / COLS_A) * (AH + LH);
  const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true }); renderer.setPixelRatio(1); renderer.setSize(W, H);
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap; renderer.outputColorSpace = THREE.SRGBColorSpace; renderer.setScissorTest(true);
  const out = document.createElement('canvas'); out.width = W; out.height = H; document.body.appendChild(out); const ctx = out.getContext('2d');

  window.frame = () => {
    renderer.setScissor(0, 0, W, H); renderer.setViewport(0, 0, W, H); renderer.setClearColor('#16161a'); renderer.clear();
    for (const t of tiles) { if (!t.scene) continue; const X = t.x + t.w, Y = H - t.y - t.h; renderer.setViewport(X, Y, t.w, t.h); renderer.setScissor(X, Y, t.w, t.h); renderer.render(t.scene, t.cam); }
    ctx.fillStyle = '#16161a'; ctx.fillRect(0, 0, W, H); ctx.drawImage(renderer.domElement, 0, 0);
    for (const t of tiles) {
      ctx.fillStyle = '#2a2a30'; ctx.fillRect(t.x, t.y, t.w, t.h);
      if (t.img) { const s = Math.min(t.w / t.img.width, t.h / t.img.height); const iw = t.img.width * s, ih = t.img.height * s; ctx.drawImage(t.img, t.x + (t.w - iw) / 2, t.y + (t.h - ih) / 2, iw, ih); }
      const X = t.x + t.w; const sub = (fn) => { ctx.save(); ctx.beginPath(); ctx.rect(X, t.y, t.w, t.h); ctx.clip(); ctx.translate(X, t.y); fn(ctx, t.w, t.h); ctx.restore(); };
      if (t.desenho2d) { /* gráfico de tela: mesma proporção 9:16 do quadro, encaixado no quadrado */ const hh = t.h, ww = hh * 9 / 16; ctx.fillStyle = '#2a2a30'; ctx.fillRect(X, t.y, t.w, t.h); ctx.save(); ctx.translate(X + (t.w - ww) / 2, t.y); ctx.beginPath(); ctx.rect(0, 0, ww, hh); ctx.clip(); t.desenho2d(ctx, ww, hh); ctx.restore(); }
      if (t.por2d) sub(t.por2d);
      if (t.erro) { ctx.fillStyle = '#c33'; ctx.font = '800 16px Poppins'; ctx.textAlign = 'left'; ctx.fillText('ERRO: ' + t.erro.slice(0, 40), X + 8, t.y + t.h / 2); }
      ctx.fillStyle = '#9aa0aa'; ctx.font = '800 15px Poppins'; ctx.textAlign = 'left'; ctx.textBaseline = 'top'; ctx.fillText('referência', t.x + 8, t.y + 6); ctx.fillText('nosso', t.x + t.w + 8, t.y + 6);
      ctx.fillStyle = '#16161a'; ctx.fillRect(t.x, t.y + t.h, t.w * 2, LH); ctx.fillStyle = '#fff'; ctx.font = '800 19px Poppins'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(t.nome, t.x + t.w, t.y + t.h + LH / 2);
      ctx.strokeStyle = '#16161a'; ctx.lineWidth = 4; ctx.strokeRect(t.x, t.y, t.w * 2, t.h);
    }
    return out.toDataURL('image/jpeg', 0.9);
  };
  window.READY = true;
})();

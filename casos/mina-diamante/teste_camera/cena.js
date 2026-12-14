/* Cena de teste do papel Câmera (takes 29 a 52): monta o ambiente do take com as peças nas marcas e os personagens
   em poses simples (de pé, sentado, deitado, andando em linha reta), aplica as teclas de takes/tNN_camera.js e expõe
   window.frame(t). Serve só para a tira de teste da câmera (8 quadros 540x960 contra a referência); a atuação de
   verdade é da página do take (papel Atuação). O número do take vem do nome da página (tNN.html). */
import { THREE, aplicarEstilo, clamp, lerp } from '../../../nucleo/core.js';
import { criarPalco } from '../../../nucleo/palco.js';
import { caminhoDeCamera } from '../../../nucleo/camera.js';
import { carregarFonte } from '../../../nucleo/legenda.js';
import { TOON, FONTE, PALETA } from '../estilo.js';
aplicarEstilo(TOON);
await carregarFonte(FONTE.nome, FONTE.url, FONTE.peso);
const S2 = await import('../pecas_t21_t36.js'); const S3 = await import('../pecas_t37_t52.js'); const P = await import('../pecas_personagens.js');
const A = await import('../pecas.js');
const N = +location.pathname.match(/t(\d+)\.html/)[1]; const NN = String(N).padStart(2, '0');
const CAM = await import(`../takes/t${NN}_camera.js?v=${Date.now()}`);
const { camera, quadro } = criarPalco({ fov: CAM.FOV[0] });
const caminho = caminhoDeCamera(CAM.TECLAS, { duracao: CAM.DURACAO, fov: CAM.FOV });
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const scene = new THREE.Scene(); const anim = []; /* funções (t) => void */
const por = (o, pos, ry = 0) => { o.position.copy(pos); o.rotation.y = ry; scene.add(o); return o; };
const ladrao = (fig = 'listrado') => P.ladraoFigurino({ figurino: fig });
const andar = (m, de, ate, t0, t1, ry) => anim.push(t => { const u = clamp((t - t0) / (t1 - t0)); m.position.lerpVectors(de, ate, u); if (ry !== undefined) m.rotation.y = ry; const ps = P.passada(u * (t1 - t0) * 1.6); if (t > t0 && t < t1) { m.userData.legs(ps.pe, ps.pd); } });
const deitar = (m) => { m.rotation.x = -Math.PI / 2; m.position.y += 0.2; };
let M;
const sala = () => (M = S2.ambienteSalaMaquina(scene));
if ([29, 31, 32, 33, 34, 35].includes(N)) sala();
if (N === 31) { const l = ladrao('macacao'); const mk = M.marcas.ladraoAndaT31; por(l, mk.de, Math.PI / 2); andar(l, mk.de, mk.ate, 0.2, 1.767, Math.PI / 2);
  const g = P.guarda(); por(g, V(-3.0, 0, 5.0), Math.PI / 2); andar(g, V(-3.0, 0, 5.0), V(0.6, 0, 5.0), 0, 0.8, Math.PI / 2); }
if (N === 32) { const l = ladrao('macacao'); por(l, M.marcas.ladraoDeitadoT32.pos, 0); deitar(l); }
if (N === 33) { const l = ladrao('macacao'); por(l, M.marcas.ladraoAjoelhadoT33.pos, -Math.PI / 2); l.position.y -= 0.42; }
if (N === 34) { const c = M.pecas.caixa, la = M.pecas.lata; anim.push(t => { c.userData.afundar(clamp((t - 1.3) / 0.15)); la.visible = t > 1.45; la.position.y = -1.0 * (1 - clamp((t - 1.45) / 0.15)); la.userData.fecharTampa(clamp((t - 2.3) / 0.2)); }); }
if (N === 35) { M.pecas.caixa.visible = false; M.pecas.lata.visible = true; M.pecas.braco.visible = true; const b = M.pecas.braco, la = M.pecas.lata;
  anim.push(t => { const a = -2.2 + t * 7.5; const r = la.userData.raio + 0.01; const pw = V(la.position.x + Math.cos(a) * r, la.userData.altura + 0.01, la.position.z + Math.sin(a) * r); b.updateMatrixWorld(true); b.userData.alcancar(b.worldToLocal(pw)); la.userData.soldar(clamp(t / 0.78), -2.2, 0); }); }
if ([30, 36].includes(N)) { M = S2.ambienteGalpao(scene); const F = 6;
  if (N === 30) { const l = ladrao(); por(l, M.marcas.ladraoT30.pos, 0); anim.push(t => { const u = clamp((t - 1.4) / 0.6); l.position.lerpVectors(V(1.3, -0.75, F + 0.45), V(2.0, 0, F + 0.55), u); }); }
  if (N === 36) { M.pecas.porta.userData.abrir(1); const cf = M.pecas.carroForte; cf.userData.abrirPortas?.(1);
    const g = P.guarda(); const la = S2.lataAco(); la.userData.soldar(1, 0, 1); la.scale.setScalar(0.62); g.add(la); la.position.set(0, 0.85, 0.42);
    const vao = cf.localToWorld(cf.userData.vao.clone()); por(g, M.marcas.guardaLata.pos, Math.PI / 2); andar(g, M.marcas.guardaLata.pos, V(vao.x - 1.3, 0, vao.z), 0, 1.367, Math.PI / 2 - 0.3);
    const e = P.guarda(); por(e, V(1.0, 0, F + 1.9), Math.PI / 2); andar(e, V(1.0, 0, F + 1.9), V(4.6, 0, F + 2.2), 0.3, 1.367, Math.PI / 2); } }
if ([37, 51].includes(N)) { M = S3.ambienteMapa(scene, { carroForte: N === 37 ? S2.carroForte : null, lojas: N === 51 }); const p = M.pecas;
  if (N === 37) { const r = p.rotaAmarela.userData, cf = p.carroForte; anim.push(t => { const s = t < 0.3 ? 14.5 * t / 0.3 : t < 0.7 ? 14.5 + 18.8 * (t - 0.3) / 0.4 : 33.3 + 46.7 * clamp((t - 0.7) / 0.55); const q = r.ponto(s); cf.position.set(q.pos.x, 0, q.pos.z); cf.rotation.y = q.ang; r.ate(Math.max(0, s - 2)); cf.visible = t < 1.3; }); }
  if (N === 51) { const r = p.rastro.userData, mk = p.marcador; anim.push(t => { const s = r.comprimento * clamp(t / 4.5); const q = r.ponto(s); mk.position.set(q.pos.x, 0.05, q.pos.z); r.ate(s); }); window.MARC = mk; } }
if ([38, 39, 40, 41, 52].includes(N)) { M = S3.ambienteCava(scene, N === 52 ? { ceu: PALETA.sky } : {}); const u = M.pecas.cava.userData; const d1 = u.degrau(1), d5 = u.degrau(5);
  const l = ladrao();
  if (N === 38) { por(l, M.marcas.ladraoSentado38.pos, Math.PI); P.sentar(l, 0.3); l.position.y -= 0.3; }
  if (N === 39) { por(l, V(-1.5, d1.y, d1.r), -Math.PI / 2); P.sentar(l, 0.3); l.position.y -= 0.3; }
  if (N === 40) { por(l, V(-1.5, d1.y, d1.r), -Math.PI / 2); P.sentar(l, 0.3); l.position.y -= 0.3; anim.push(t => { if (t > 0.3) { P.levantar(l); l.userData.descanso(); l.position.y = d1.y; } }); andar(l, V(-1.5, d1.y, d1.r), V(-1.75, d1.y, d1.r - 1.0), 0.45, 1.383, Math.PI); }
  if (N === 41) { const p0 = V(0, d1.y, 31.7); por(l, p0.clone().add(V(0, 0, 0.6)), Math.PI); andar(l, p0.clone().add(V(0, 0, 0.6)), p0, 0, 0.3, Math.PI); anim.push(t => { l.rotation.y = lerp(Math.PI, 0, clamp((t - 0.3) / 0.2)); }); window.L41 = p0; }
  if (N === 52) { const ri = u.R - u.largura * 0.6; por(l, V(0, 0, ri + 0.35), Math.PI); P.sentar(l, 0.0); } window.LAD = l; }
if ([42, 43, 45, 46, 50].includes(N)) { M = S3.ambienteSalaCompra(scene); const mk = M.marcas;
  const id = P.compradorIdoso(); por(id, mk.compradorIdoso.pos, Math.PI); P.sentar(id, 0.54);
  if (N === 42 || N === 43) { const c = P.compradorCoco(); por(c, mk.compradorChapeu.pos, -0.34); P.sentar(c, 0.54); window.COCO = c; }
  if (N >= 45) { const l = ladrao('terno'); por(l, mk.ladraoSentado.pos, 0); P.sentar(l, 0.54); window.LAD = l; const g = P.guarda(); por(g, mk.guardaEmPe.pos, 0.5); } }
if (N === 44) { M = S3.ambienteCorredor(scene); const l = ladrao('terno'); const a = M.marcas.ladraoNaPorta.pos, b = M.marcas.ladraoParado.pos; por(l, a, 0); andar(l, a, b, 0, 0.7, 0); }
if ([47, 48, 49].includes(N)) { M = S3.ambienteScanner(scene); if (N !== 49) { const id = P.compradorIdoso(); por(id, M.marcas.compradorIdoso.pos, 0); }
  const sc = M.pecas.scanner, mo = M.pecas.monitor; anim.push(t => { sc.userData.varrer(0.5 + 0.4 * Math.sin(t * 6)); if (N === 47) mo.userData.tela({ modo: t < 3.3 ? 'scan' : 'confere', progresso: clamp(0.79 + (t - 2.6) * 0.3, 0, 0.99), giro: t }); if (N === 49) mo.userData.tela({ modo: 'reprovado', giro: t }); }); }
scene.updateMatrixWorld(true); const cab = (m) => m ? m.userData.head.getWorldPosition(V()).toArray().map(x => +x.toFixed(3)) : null;
console.error('CABECAS ' + JSON.stringify({ coco: cab(window.COCO), ladrao: cab(window.LAD) }));
console.error('MARCAS ' + JSON.stringify(Object.fromEntries(Object.entries(M?.marcas || {}).map(([k, v]) => [k, v.pos ? [v.pos.x, v.pos.y, v.pos.z].map(x => +x.toFixed(3)) : v])), null, 0));
window.frame = (t) => { for (const f of anim) f(t); caminho(camera, t); scene.updateMatrixWorld(true); scene.traverse(o => { if (o.userData?.billboard) o.quaternion.copy(camera.quaternion); });
  return quadro(scene, (ctx, W, H) => { ctx.fillStyle = 'rgba(0,0,0,0.6)'; ctx.fillRect(0, 0, W * 0.2, H * 0.03); ctx.fillStyle = '#ffff00'; ctx.font = `${H * 0.022}px sans-serif`; ctx.fillText(t.toFixed(2) + 's', 4, H * 0.024);
    ctx.fillStyle = '#ff0000'; for (let k = 1; k < 10; k++) ctx.fillRect(0, H * k / 10 - 1, W * 0.02, 2); }); };
window.READY = true;
